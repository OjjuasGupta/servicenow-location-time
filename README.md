# ServiceNow Location Time

Load the `extension` folder in Chrome via **chrome://extensions → Developer mode → Load unpacked**. Use Chrome 127 or later. Reload your standard ServiceNow ticket form and click the Location ⓘ icon. The extension popup opens automatically and updates when the location preview loads. The State / Province field determines the time zone, with Country used to identify the region. Select **Insert into Work notes** to append today's time pair (for example, `[9AM EST/ 7:30PM IST]`) to the visible Work notes draft. Review and post it using ServiceNow. **Copy time pair** is also available. Select a zone manually when the preview is ambiguous.

The extension works on HTTPS subdomains of service-now.com. Time conversion uses Chrome's time zone data, including daylight-saving transitions. Ticket fields are processed locally.

## Browser test

Install Python Playwright, run `python -m playwright install chromium`, then run `python tests/e2e.py`. The test uses a synthetic ticket inside an iframe.
