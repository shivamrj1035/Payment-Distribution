# Water Stall Manager — Setup Guide

## 1. Google Sheet Setup

1. Go to [Google Sheets](https://sheets.google.com) and create a new spreadsheet
2. Name it **"Water Stall Transactions"**
3. The headers will be auto-created by the script (see step 2d), but for reference the columns are:

| Column | Name |
|--------|------|
| A | Transaction ID |
| B | Timestamp |
| C | Customer Name |
| D | Payment Mode |
| E | Amount Paid |
| F | Bottles Purchased |
| G | Bottles Given |
| H | Status |
| I | Marked By |
| J | Last Updated |

---

## 2. Google Apps Script Setup

1. In your Google Sheet, go to **Extensions → Apps Script**
2. Delete any default code in the editor
3. Copy and paste the entire contents of [`docs/google-apps-script.js`](docs/google-apps-script.js) into the editor
4. **Run the `setupHeaders` function** first:
   - Select `setupHeaders` from the function dropdown at the top
   - Click ▶ Run
   - Authorize the script when prompted
   - This will create column headers automatically
5. **Deploy as Web App**:
   - Click **Deploy → New Deployment**
   - Click ⚙ gear icon → Select **Web app**
   - Set **Execute as**: Me
   - Set **Who has access**: Anyone
   - Click **Deploy**
   - **Copy the Web App URL** — you'll need this for the next step

> **Note**: If you make changes to the script, you must create a **new deployment** (not update the existing one) for changes to take effect.

---

## 3. Environment Variables

Create a `.env.local` file in the project root (or copy `.env.example`):

```env
NEXT_PUBLIC_GOOGLE_SCRIPT_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
COLLECTOR_PASSWORD=your_collector_password
DISTRIBUTOR_PASSWORD=your_distributor_password
```

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_GOOGLE_SCRIPT_URL` | The Web App URL from Google Apps Script deployment |
| `COLLECTOR_PASSWORD` | Password for Payment Collector access |
| `DISTRIBUTOR_PASSWORD` | Password for Distributor access |

---

## 4. Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 5. Vercel Deployment

### Option A: Vercel CLI

```bash
npm i -g vercel
vercel
```

### Option B: Vercel Dashboard

1. Push your code to a GitHub repository
2. Go to [vercel.com](https://vercel.com) → **Import Project**
3. Select your repository
4. Add environment variables in the Vercel dashboard:
   - `NEXT_PUBLIC_GOOGLE_SCRIPT_URL`
   - `COLLECTOR_PASSWORD`
   - `DISTRIBUTOR_PASSWORD`
5. Click **Deploy**

> **Important**: `NEXT_PUBLIC_GOOGLE_SCRIPT_URL` must be added as an environment variable in Vercel's project settings for the app to work in production.

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Failed to fetch transactions" | Verify `NEXT_PUBLIC_GOOGLE_SCRIPT_URL` is set and the Apps Script is deployed |
| CORS errors | Ensure Apps Script is deployed with "Anyone" access |
| Password not working | Check that `COLLECTOR_PASSWORD` / `DISTRIBUTOR_PASSWORD` are set in `.env.local` (or Vercel env vars) |
| Changes to Apps Script not reflecting | Create a new deployment in Apps Script (don't just edit the existing one) |
| Google Sheets quota exceeded | Free accounts have ~20,000 API calls/day — sufficient for one-day events |
