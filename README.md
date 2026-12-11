# Drop Cart

Track product prices and get instant price-drop alerts. Paste a product link, watch the price history, and get notified when it drops to your target.

## Features

- Real-time price tracking across online stores
- Price history chart for every tracked product
- Price-drop alerts
- Google sign-in with Supabase Auth

## Tech stack

- [Next.js](https://nextjs.org/) (App Router)
- [Supabase](https://supabase.com/) for auth and database
- [Tailwind CSS v4](https://tailwindcss.com/) with [shadcn/ui](https://ui.shadcn.com/)
- [Recharts](https://recharts.org/) for price history charts
- [Sonner](https://sonner.emilkowal.ski/) for toasts
- [Lucide](https://lucide.dev/) for icons

## Getting started

### 1. Prerequisites

- Node.js 18.18 or newer
- A [Supabase](https://supabase.com/) project
- A Google OAuth client (for sign-in)

### 2. Install

```bash
git clone <your-repo-url>
cd <your-project-folder>
npm install
```

### 3. Environment variables

Create a `.env.local` file in the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

Add any other keys your server actions need (for example, a price scraping API key or a secret for the daily update job). Check `app/actions.js` for the exact names.

### 4. Set up Google sign-in

1. In the Google Cloud Console, create an OAuth client ID (Web application).
2. Add your Supabase callback URL as an authorized redirect URI. You can find it in Supabase under **Authentication → Providers → Google**.
3. Paste the client ID and secret into that same Supabase provider page and enable it.
4. In Supabase under **Authentication → URL Configuration**, add these redirect URLs:
   - `http://localhost:3000/auth/callback`
   - Your production URL followed by `/auth/callback`

### 5. Database

Create the tables the app reads from in your Supabase project, then enable Row Level Security so users can only see their own data. At minimum you need:

- `products`: `id`, `user_id`, `name`, `url`, `image_url`, `current_price`, `currency`
- A price history table with `product_id`, `price` and `checked_at` (used by the price chart)

Match the column names to what `app/actions.js` queries.

### 6. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project structure

```
app/
  actions.js            Server actions (add/delete product, price history, sign out)
  auth/callback/        OAuth redirect handler
  globals.css           Theme, fonts and custom components
  layout.tsx            Root layout and font setup
  page.tsx              Home page
components/
  AddProductForm.jsx    Product URL input
  AuthButton.jsx        Sign in / sign out
  AuthModal.jsx         Google sign-in dialog
  PriceChart.jsx        Price history chart
  ProductCard.jsx       Tracked product card
  ui/                   shadcn/ui components
utils/supabase/         Supabase client helpers (browser and server)
public/
  logo.png              Logo shown in the header
```

## Design notes

- **Fonts:** Archivo (condensed headlines and prices) and Schibsted Grotesk (body), loaded with `next/font/google` in `layout.tsx`.
- **Colours and tokens:** defined as CSS variables in `globals.css`. Brand colours are `signal` (orange) and `drop` (green), usable as `bg-signal`, `text-drop` and so on.
- **Motion:** one page-load animation on the hero price tag. It's disabled for users who prefer reduced motion.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Run the production build |
| `npm run lint` | Run the linter |

## Deploying

1. Push the project to GitHub.
2. Import it into [Vercel](https://vercel.com/) (or any Next.js host).
3. Add the same environment variables from `.env.local`.
4. Add your production URL to the Supabase redirect URLs and the Google OAuth settings.