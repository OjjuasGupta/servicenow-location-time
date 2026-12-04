"""Exercise the installed extension on a synthetic, locally routed ticket."""
import tempfile
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

EXTENSION = Path(__file__).resolve().parents[1] / "extension"
ORIGIN = "https://fixture.service-now.com"
TICKET = """
<div class="form-group">
  <label>Location</label><input id="sys_display.incident.location" value="Example store">
  <button id="viewr.incident.location">i</button>
</div>
<textarea id="incident.work_notes">Existing draft</textarea>
<textarea id="incident.comments">Public draft</textarea>
<script>
document.querySelector("button").onclick = () => setTimeout(() => {
  document.body.insertAdjacentHTML("beforeend",
    '<div role="dialog"><table><tr><th>City</th><td>POTOMAC</td></tr>' +
    '<tr><th>State / Province</th><td>MARYLAND</td></tr>' +
    '<tr><th>Country</th><td>US</td></tr></table></div>' );
}, 100);
</script>
"""


def run(city, state, zone, pairs):
    with sync_playwright() as pw, tempfile.TemporaryDirectory() as profile:
        context = pw.chromium.launch_persistent_context(
            profile, channel="chromium", headless=True,
            ignore_default_args=["--disable-extensions"],
            args=[f"--disable-extensions-except={EXTENSION}", f"--load-extension={EXTENSION}"],
        )
        errors = []
        context.on("weberror", lambda error: errors.append(str(error.error)))
        context.route(ORIGIN + "/**", lambda route: route.fulfill(
            content_type="text/html",
            body='<iframe src="/ticket"></iframe>' if route.request.url.endswith("/home") else TICKET.replace("POTOMAC", city).replace("MARYLAND", state),
        ))
        ticket = context.pages[0]
        ticket.goto(ORIGIN + "/home")
        frame = ticket.frame_locator("iframe")
        worker = next(iter(context.service_workers), None) or context.wait_for_event("serviceworker")
        # Action popups are extension views, not ordinary Playwright pages.
        inspector = context.new_page()
        inspector.goto(worker.url.rsplit("/", 1)[0] + "/manifest.json")
        ticket.bring_to_front()
        frame.get_by_role("button", name="i").click()
        frame.get_by_text(city).wait_for()

        inspector.wait_for_function("""zone => chrome.extension.getViews({type:'popup'})[0]
            ?.document.querySelector('#controls')?.hidden === false && chrome.extension.getViews({type:'popup'})[0].document.querySelector('#zone').value === zone""", arg=("" if state in ("TX", "Texas") else zone), timeout=6000)
        popup = inspector.evaluate_handle("chrome.extension.getViews({type:'popup'})[0]")
        assert popup.evaluate("(w, place) => w.document.querySelector('#place').textContent.includes(place)", f"{state}, US")
        if state in ("TX", "Texas"):
            assert popup.evaluate("w => w.document.querySelector('#result').hidden")
            popup.evaluate("""(w,zone) => {
                const select = w.document.querySelector('#zone');
                select.value = zone;
                select.dispatchEvent(new w.Event('change'));
            }""", zone)
        for field in ['local','indian']:
            assert popup.evaluate("(w,id) => w.document.getElementById(id).innerText", field)
        for day, suffix in [
            ("01-12", "CST/ 8:30PM"), ("07-12", "CDT/ 7:30PM"),
            ("03-08", "CDT/ 7:30PM"), ("11-01", "CST/ 8:30PM"),
        ]:
            actual = popup.evaluate(
                '(w,day) => w.schedule(new Date("2026-"+day+"T12:00Z"), "America/Chicago").text', day)
            assert actual == f"[9AM {suffix} IST]", (day, actual)

        expected = popup.evaluate("w => w.document.querySelector('#pair').innerText")
        assert expected in pairs, expected
        for _ in range(2):
            popup.evaluate("w => w.document.querySelector('#insert').click()")
            expect(frame.locator('[id="incident.work_notes"]')).to_have_value("Existing draft\n" + expected)
        assert frame.locator('[id="incident.comments"]').input_value() == "Public draft"
        popup.evaluate("w => w.document.querySelector('#copy').click()")
        inspector.wait_for_function("""() => chrome.extension.getViews({type:'popup'})[0]
            ?.document.querySelector('#feedback')?.textContent === 'Copied'""", timeout=5000)
        context.grant_permissions(["clipboard-read"], origin=ORIGIN)
        ticket.bring_to_front()
        assert ticket.evaluate("navigator.clipboard.readText()") == expected
        assert not errors, errors
        context.close()
        print("PASS: installed extension, iframe, preview, toolbar popup, clocks, DST and clipboard")


if __name__ == "__main__":
    run("POTOMAC", "MARYLAND", "America/New_York", {"[9AM EST/ 7:30PM IST]", "[9AM EDT/ 6:30PM IST]"})
    run("DALLAS", "TX", "America/Chicago", {"[9AM CST/ 8:30PM IST]", "[9AM CDT/ 7:30PM IST]"})
    run("EL PASO", "Texas", "America/Denver", {"[9AM MST/ 9:30PM IST]", "[9AM MDT/ 8:30PM IST]"})
