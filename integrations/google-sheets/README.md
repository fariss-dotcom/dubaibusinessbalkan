# Google Sheets lead receiver

Destination: the private **Dubai Business Balkan — Leadovi** spreadsheet, tab `Leadovi`, columns A:V. Set the sheet ID only in Apps Script properties. Keep the spreadsheet private; the web app exposes no read endpoint.

## Activation

1. Open the destination spreadsheet > Extensions > Apps Script. Paste `Code.gs` and save.
2. In Project Settings > Script properties, set `SPREADSHEET_ID` to the destination ID and `WEBHOOK_SECRET` to a cryptographically random secret of at least 32 characters. Generate locally with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Do not commit the secret.
3. Deploy a new Web app, execute as the spreadsheet owner, access Anyone. Approve the Google permission request as the owner. The receiver verifies an HMAC signature before accessing the sheet; public callers cannot read lead data or write unsigned requests.
4. Set Vercel production environment variables `GOOGLE_SHEETS_WEBHOOK_URL` to the deployed `/exec` URL, `GOOGLE_SHEETS_WEBHOOK_SECRET` to the same secret, and `LEADS_ENABLED=true`. Redeploy.
5. Submit one explicitly labelled test through the live form. Confirm every field in the Sheet, including phone's leading +, attribution, receipt date, consent and `Novi` status. Retry the same event ID and verify only one row exists. Remove the test only after identifying it precisely.

## Behaviour

The API validates origin, content type, body size, required fields and consent. Browser success appears only after the receiver confirms a row. Retries keep the event ID until form contents change. The receiver serializes writes with a script lock and checks durable IDs before inserting. Spreadsheet formula characters are escaped. Incoming rows do not overwrite the team's status or notes. Only an HMAC of the incoming IP is used for hourly rate limiting (5 submissions/IP/hour and 200 total/hour); expired counters are pruned. There is no Supabase dependency and no marketing event is sent.

If config is absent, the form is visibly unavailable and the API returns 503. If Google is unavailable, the form retains values and offers a retry. This is not an offline queue: a visitor must retry an unconfirmed submission. Monitor Google Apps Script executions and quotas as volume grows. Never log payloads or secrets.

Automated validation and receiver tests: `node --experimental-strip-types --test tests/leads.test.mjs`. Deployment activation and a real Google write still require an end-to-end check.
