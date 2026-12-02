# Flat Expense Manager

React + Vite + TypeScript + Tailwind. Data lives in **your Google Sheet**, reached through a small **Google Apps Script** web app. No database, no backend server.

## Run it now (demo mode)
```bash
npm install
npm run dev
```
With `VITE_GOOGLE_SHEETS_API_URL` empty, the app loads 11 sample members and sample transactions. A banner says so. Add/edit/delete works in memory only and is lost on refresh.

## Connect Google Sheets
1. Create (or open) your Google Sheet. In Sheets, go to **Extensions > Apps Script**.
2. Replace the editor contents with `google-apps-script/Code.gs`.
3. Optional: run `seedSampleData` once. It creates the Members, RentPayments, Expenses and Settings sheets with headers and sample members/settings. It only fills sheets that are empty and never overwrites rows.
   If you already have those sheets, make sure the header names match the columns in the brief exactly. Settings keys used: `monthly_rent`, `opening_balance`, `public_dashboard_enabled` (TRUE/FALSE).
4. **Project Settings > Script properties > Add** two properties: `ADMIN_ID` (e.g. `admin`) and `ADMIN_PASSWORD` (8+ chars). Ye fixed admin login hai. Ye sirf Google me rehta hai, code me nahi.
5. **Deploy > New deployment > Web app**. Execute as: **Me**. Who has access: **Anyone**. Authorize when asked. Copy the `/exec` URL.
   (The URL is public, so the key check in `doPost` is what protects writes. After editing the script, use Deploy > Manage deployments > Edit > New version.)
6. Copy `.env.example` to `.env` and set `VITE_GOOGLE_SHEETS_API_URL=<your /exec URL>`. Restart `npm run dev`.
7. Open `/admin/login` and enter your Admin ID and password.

### How security works
- Public `/dashboard` calls `GET ?action=public`. The script returns only aggregate-ready data: no member names, no member ids on payments, no notes, no paid-by, no bill links.
- Everything else (full reads, add, update, delete) is `POST` and is rejected by the script unless `id` and `key` (password) match `ADMIN_ID` / `ADMIN_PASSWORD`. There is no frontend-only password check.
- The ID/password are kept in `sessionStorage` for the tab session and sent over HTTPS with each admin request. Anyone with them has full admin access, so treat it like a password and change them in Script properties if it leaks.
- This is a shared-secret scheme, not per-user login. It suits a flat of 11, not a high-stakes system.

## Money and calculations
Done in integer paise on the frontend. Expected = active members in the month × their rent. Pending = expected − collected (never below zero). Balance = opening balance + collected − expenses, where the month's opening balance carries forward all earlier months' collections and expenses on top of the `opening_balance` setting.

## Deploy to Vercel
1. Push to GitHub: `git init && git add . && git commit -m "init" && git remote add origin <repo> && git push -u origin main`.
2. vercel.com > **Add New > Project** > import the repo. Framework preset: Vite (build `npm run build`, output `dist`).
3. **Settings > Environment Variables**: add `VITE_GOOGLE_SHEETS_API_URL`. Redeploy.
4. `vercel.json` rewrites every path to `index.html`, so `/dashboard`, `/admin/login`, `/admin/expenses` and `/admin/reports` work when opened directly.
5. Test: open `/dashboard` logged out, then `/admin/login` with a wrong password (should fail) and the right key (should load names). Add an expense and confirm a new row appears in the Sheet.

## Notes
- PDF reports use jsPDF and print amounts as "Rs." because the built-in PDF fonts lack the ₹ glyph.
- Dark mode preference is the only thing stored in localStorage.
- Members cannot be deleted; deactivate them and set a leaving date.

## Month-end settlement
`/admin/settlement` shows, for the selected month, what each member gets back for expenses paid from their own pocket. Rent is kept separate. Result = expenses paid from own pocket (returned in full at month end). Choose **Common fund** as "Paid by" for expenses paid out of the collected rent (e.g. landlord rent). Member names must be unique, since "Paid by" matches on name.

## Sheet columns
- **Members**: id, name, monthly_rent, joining_date, leaving_date, is_active
- **RentPayments**: id, member_id, amount, payment_date, payment_month, payment_year, payment_method, notes
- **Expenses**: id, title, category, amount, paid_by, expense_date, notes, bill_url, payment_mode, split_among
- **Settings**: setting_name, setting_value (monthly_rent, opening_balance, public_dashboard_enabled)

If your sheet already exists, the script adds any missing columns (e.g. payment_mode, split_among) at the end of the header row and never overwrites your data.
