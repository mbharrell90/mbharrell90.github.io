# Household Receipt Hub

## Folder Structure
- `index.html`: Single-page PWA dashboard, multi-account filters, itemized search, and mobile camera upload modal.
- `manifest.json` & `sw.js`: Progressive Web App manifest and service worker for mobile home-screen installation.
- `netlify/functions/parse-receipt.js`: Serverless Gemini multimodal OCR endpoint for paper receipts.
- `apps-script/Code.gs`: Google Apps Script worker (includes both ongoing `processLabeledReceipts` and `backfillHistoricalReceipts`).
- `firestore.rules`: Firestore security rules supporting both authenticated PWA sessions and shared-secret Apps Script ingestion.

## Quick Deployment Checklist
1. **Firebase:** Create a Firestore database, paste your web config into `index.html`, and deploy `firestore.rules`.
2. **Netlify:** Push the root folder (excluding `apps-script/`) to GitHub and link it to Netlify (or deploy via Netlify CLI). Set `GEMINI_API_KEY` in Netlify Environment Variables.
3. **Gmail Workers:** Open `script.google.com` in each Gmail account you want to link, paste `apps-script/Code.gs`, configure Script Properties (`GEMINI_API_KEY`, `FIREBASE_PROJECT_ID`, `ACCOUNT_LABEL`, `INGEST_SECRET`), and add time-driven triggers.
