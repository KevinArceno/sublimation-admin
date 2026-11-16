# CIAGARS Admin UI Upgrade

## What's new
- Consistent CIAGARS branding throughout the login, dashboard, orders, new-order, and details views.
- Uploaded CIAGARS image added under `public/brand/ciagars-logo.png` and as the app icon.
- Responsive admin navigation and cleaner dashboard metrics and production workflow panels.
- Per-order Copy Number and Copy Code buttons in All Orders.
- Copy buttons for both order number and private tracking code in Order Details.
- Copy confirmation and fallback handling when the browser Clipboard API isn't available.
- More legible order table, status pills, step-by-step production progress, and clearer form hierarchy.
- Existing Supabase queries, authentication, and server actions are retained. Order details read `tracking_code` from the existing orders table.

## Run locally
1. Copy your original `.env.local` from your existing `sublimation-admin` project into the new project's root folder. This archive intentionally does **not** include credentials.
2. Run `npm install` or `npm ci` then `npm run dev`.
3. Open the URL shown in the terminal and sign in as your existing authorized admin/staff user.
4. Go to All Orders to copy credentials, or open an individual order to copy either code.

## Validation
- TypeScript: `tsc --noEmit` passed.
- ESLint: `eslint src` passed.
- Live Supabase integration / production build were not performed in the offline workspace.

## Security
- Private tracking codes are displayed only on authenticated admin/staff pages.
- The copy functionality does not submit the code to a server or third party.
- Share a tracking code only with the corresponding customer.
