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
            ?.document.querySelector('#zone')?.value === zone""", arg=zone, timeout=6000)
        popup = inspector.evaluate_handle("chrome.extension.getViews({type:'popup'})[0]")
        assert popup.evaluate("(w, place) => w.document.querySelector('#place').textContent.includes(place)", f"{city}, {state}, US")
        for field in ['local','indian']:
            assert popup.evaluate("(w,id) => w.document.getElementById(id).innerText", field)
        for day, suffix in [
            ("01-12", "cst/  8:30pm"), ("07-12", "cdt/  7:30pm"),
            ("03-08", "cdt/  7:30pm"), ("11-01", "cst/  8:30pm"),
        ]:
            actual = popup.evaluate(
                '(w,day) => w.schedule(new Date("2026-"+day+"T12:00Z"), "America/Chicago").text', day)
            assert actual == f"9 am {suffix} ist", (day, actual)

        expected = popup.evaluate("w => w.document.querySelector('#pair').innerText")
        assert expected in pairs, expected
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
    run("POTOMAC", "MARYLAND", "America/New_York", {"9 am est/  7:30pm ist", "9 am edt/  6:30pm ist"})
    run("DALLAS", "TX", "America/Chicago", {"9 am cst/  8:30pm ist", "9 am cdt/  7:30pm ist"})
    run("EL PASO", "Texas", "America/Denver", {"9 am mst/  9:30pm ist", "9 am mdt/  8:30pm ist"})
