import { headers } from 'next/headers';
import Stripe from 'stripe';
import { NextResponse } from 'next/server';
import { createClientSupabaseService, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } from '@/lib/supabaseServer';

export async function POST(req: Request) {
  const body = await req.text();
  const sig = (await headers()).get('stripe-signature') as string;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-10-28.acacia' as unknown as Stripe.LatestApiVersion });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret!);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: `Webhook Error: ${message}` }, { status: 400 });
  }

  switch (event.type) {
    case 'checkout.session.completed':
      try {
        const session = event.data.object as Stripe.Checkout.Session;
        const plan = session.metadata?.plan as 'STANDARD' | 'PREMIUM' | undefined;
        const userId = session.metadata?.userId as string | undefined;
        if (plan && userId && SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
          const svc = createClientSupabaseService();
          await svc.from('subscriptions').upsert({ user_id: userId, plan, active: true, checkout_session_id: session.id });
        }
      } catch {}
      break;
    case 'customer.subscription.deleted':
      try {
        const sub = event.data.object as Stripe.Subscription;
        const userId = (sub.metadata?.userId as string | undefined) || undefined;
        if (userId && SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
          const svc = createClientSupabaseService();
          await svc.from('subscriptions').update({ active: false }).eq('user_id', userId);
        }
      } catch {}
      break;
  }

  return NextResponse.json({ received: true });
}
