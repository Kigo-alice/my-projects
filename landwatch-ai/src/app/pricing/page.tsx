import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createCheckoutSession } from '../(marketing)/pricing/actions';

export default function PricingPage() {
  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-semibold">Pricing</h1>
      <div className="grid md:grid-cols-3 gap-4">
        <div className="p-4 border rounded-lg dark:border-neutral-800">
          <div className="text-sm text-neutral-500">Free</div>
          <div className="text-3xl font-semibold">$0</div>
          <ul className="mt-2 text-sm list-disc pl-5">
            <li>5 scans/day</li>
            <li>Basic dashboard</li>
          </ul>
          <Link href="/sign-up" className="inline-block mt-3 px-3 py-2 rounded bg-neutral-900 text-white">Get started</Link>
        </div>
        <div className="p-4 border rounded-lg dark:border-neutral-800">
          <div className="text-sm text-neutral-500">Standard</div>
          <div className="text-3xl font-semibold">$7/mo</div>
          <ul className="mt-2 text-sm list-disc pl-5">
            <li>Unlimited scans</li>
            <li>Full dashboard features</li>
            <li>Global payments (card or supported wallets)</li>
          </ul>
          <form action={async () => {
            'use server';
            const url = await createCheckoutSession(process.env.STRIPE_PRICE_STANDARD || '', 'STANDARD');
            redirect(url || '/pricing');
          }}>
            <button className="mt-3 px-3 py-2 rounded bg-neutral-900 text-white">Subscribe</button>
          </form>
        </div>
        <div className="p-4 border rounded-lg dark:border-neutral-800">
          <div className="text-sm text-neutral-500">Premium</div>
          <div className="text-3xl font-semibold">$80/yr</div>
          <ul className="mt-2 text-sm list-disc pl-5">
            <li>Unlimited use</li>
            <li>Advanced analytics</li>
            <li>Premium support</li>
            <li>Priority data refresh</li>
          </ul>
          <form action={async () => {
            'use server';
            const url = await createCheckoutSession(process.env.STRIPE_PRICE_PREMIUM || '', 'PREMIUM');
            redirect(url || '/pricing');
          }}>
            <button className="mt-3 px-3 py-2 rounded bg-neutral-900 text-white">Subscribe</button>
          </form>
        </div>
      </div>
    </div>
  );
}
