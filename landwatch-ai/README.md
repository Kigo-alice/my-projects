# Landwatch AI (TerraMind AI)

MVP with Next.js frontend and FastAPI backend.

## Running locally

1. Backend (FastAPI)

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn backend.main:APP --reload --port 8000
```

2. Frontend (Next.js)

```bash
cd ../
export NEXT_PUBLIC_APP_URL=http://localhost:3000
export NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
# Configure Supabase and Stripe if available
npm install
npm run dev
```

### Environment variables

Set these in your deployment environment:

- `NEXT_PUBLIC_APP_URL` – public URL of the frontend (e.g. https://landwatch.ai)
- `NEXT_PUBLIC_BACKEND_URL` – publicly reachable FastAPI URL
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `OPENAI_API_KEY` (optional: for natural-language insights)
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_STANDARD`, `STRIPE_PRICE_PREMIUM`
- `OPEN_METEO_API_BASE` (optional override)
- `OPEN_API_KEY` (optional: to protect open API)

### Deployment

- Frontend: Vercel recommended
- Backend: Render/Railway/Fly.io (expose port 8000)
- Stripe: configure Checkout prices and webhook to `/api/stripe/webhook`

