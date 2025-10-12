"use server";
import Stripe from 'stripe';
import { createClientSupabaseServer } from '@/lib/supabaseServer';

export async function createCheckoutSession(priceId: string, plan: 'STANDARD' | 'PREMIUM'): Promise<string> {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error('Stripe not configured');
  const supabaseConfigured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  let userId: string | undefined;
  if (supabaseConfigured) {
    const supabase = await createClientSupabaseServer();
    const { data } = await supabase.auth.getUser();
    userId = data.user?.id;
  }
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-10-28.acacia' as unknown as Stripe.LatestApiVersion });
  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/pricing`,
    phone_number_collection: { enabled: true },
    automatic_tax: { enabled: true },
    payment_method_types: ['card', 'link'],
    // Stripe Checkout will offer cards globally; Link supports many regions
    metadata: {
      plan,
      ...(userId ? { userId } : {}),
    },
  });
  return session.url ?? '';
}
