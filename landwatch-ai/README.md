# Landwatch AI

MVP for soil and land health analysis using Next.js, Supabase, OpenAI/Anthropic, Stripe, and Leaflet.

## Setup

1. Copy `.env.example` to `.env.local` and fill keys:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `OPENAI_API_KEY` or `ANTHROPIC_API_KEY` and `AI_PROVIDER`
   - `STRIPE_SECRET_KEY`, `STRIPE_PRICE_STANDARD`, `STRIPE_PRICE_PREMIUM`, `STRIPE_WEBHOOK_SECRET`
   - `NEXT_PUBLIC_MAPBOX_TOKEN` (optional for Mapbox)
2. Run:
```bash
npm install
npm run dev
```
3. Configure Supabase Auth URL and redirect to `/api/auth/callback`.
4. Configure Stripe products/prices and webhook to `/api/stripe/webhook`.

## Notes
- Image analysis: `POST /api/analyze` with `file` (FormData) and optional `lat`, `lon`.
- Insight assistant: `POST /api/insights` with soil data JSON.
- NDVI route is mocked; integrate Sentinel Hub later.
