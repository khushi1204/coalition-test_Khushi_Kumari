# Coalition Test - Plain HTML/CSS/JS (Styled) - Jessica Taylor Dashboard

## What this is
A plain HTML/CSS/JS implementation of the Coalition Technologies FED Skills Test dashboard for **Jessica Taylor**.
It includes:
- API call (GET) to `https://fedskillstest.coalitiontechnologies.workers.dev/` using Basic Auth
- Chart.js line chart for blood pressure (systolic & diastolic)
- Profile panel and metric cards
- A fallback dataset if the API request fails (CORS/network)

## How to run locally
1. Unzip the folder.
2. Run a local HTTP server in the project folder. Examples:
   - Python 3:
     ```
     python -m http.server 8080
     ```
     then open http://localhost:8080 in your browser.
   - Or using `serve` (npm):
     ```
     npm install -g serve
     serve .
     ```

3. When the page loads it will prompt for credentials. For the test use:
   - Username: coalition
   - Password: skills-test

4. If API fetch fails due to CORS or network, the page will use fallback data and still render.

## Files
- index.html
- css/style.css
- js/app.js

## Notes
- Do not publish credentials publicly.
- To clear stored credentials for the session, press the `c` key on the page to clear them and reload.
