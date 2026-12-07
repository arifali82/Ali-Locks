# Ali Locks

Ali Locks is a shop billing and inventory dashboard built with Next.js, MongoDB, and Tailwind CSS.

The Hishab ledger tracks stock separately for each customer. Record remaining quantities from the
ledger popup and prepare a customer-specific sold-items bill PDF. Hishab bills do not create or
modify invoices; invoices are managed independently in the Invoice tab.

## Requirements

- Node.js 20.9 or later
- A MongoDB database (MongoDB Atlas is suitable for Vercel deployments)

## Run locally

1. Install dependencies with `npm ci`.
2. Copy `.env.example` to `.env.local`.
3. Set `MONGODB_URI` to your MongoDB connection string and `SHOP_PASSWORD` to a strong, unique password.
4. Start the development server with `npm run dev`.

Run `npm run lint` and `npm run build` before deploying.

## Deploy on Vercel

1. Push this project to a Git provider and import the repository in Vercel. Vercel will detect Next.js; keep the default build command (`npm run build`) and output settings.
2. Add `MONGODB_URI` and `SHOP_PASSWORD` in the Vercel project's **Settings → Environment Variables** for each environment you deploy (Production, Preview, and Development as needed).
3. Configure MongoDB network access so Vercel's deployments can reach the database. Use a fixed egress IP where available, or another access-list arrangement appropriate to your MongoDB plan; do not expose the database with an unrestricted network rule unless you have deliberately accepted that risk.
4. Redeploy after adding or changing environment variables.

The app requires both variables at runtime. Keep their values private and do not commit `.env.local`.
