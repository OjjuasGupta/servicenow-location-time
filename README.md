# ServiceNow Location Time

Load the `extension` folder in Chrome via **chrome://extensions → Developer mode → Load unpacked**. Use Chrome 127 or later. Reload your standard ServiceNow ticket form and click the Location ⓘ icon. The extension popup opens automatically and updates when the location preview loads. Inspect the selected zone and use **Copy time pair** to copy today's local 9 AM and its India equivalent. Select a zone manually when the preview is ambiguous.

The extension works on HTTPS subdomains of service-now.com. Time conversion uses Chrome's time zone data, including daylight-saving transitions. Ticket fields are processed locally.

## Browser test

Install Python Playwright, run `python -m playwright install chromium`, then run `python tests/e2e.py`. The test uses a synthetic ticket inside an iframe.
