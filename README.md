# ServiceNow Location Time

Load the `extension` folder in Chrome via **chrome://extensions → Developer mode → Load unpacked**. Reload your standard ServiceNow ticket form, click the Location reference preview icon, then open the extension. Inspect the selected zone and use **Copy time pair** to copy today's local 9 AM and its India equivalent. Select a zone manually when the preview is ambiguous.

The extension works on HTTPS subdomains of service-now.com. Time conversion uses Chrome's time zone data, including daylight-saving transitions. Ticket fields are processed locally.

## Browser test

Install Python Playwright, run `python -m playwright install chromium`, then run `python tests/e2e.py`. The test uses a synthetic ticket inside an iframe.
