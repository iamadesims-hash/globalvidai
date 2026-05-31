'use client';

import { loadStripe } from '@stripe/stripe-js';
import { useState } from 'react';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

interface StripeCheckoutProps {
  priceId: string;
  email: string;
  mode?: 'payment' | 'subscription';
  onSuccess?: () => void;
}

export default function StripeCheckout({ priceId, email, mode = 'payment', onSuccess }: StripeCheckoutProps) {
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    setLoading(true);
    const stripe = await stripePromise;

    const response = await fetch('/api/stripe/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        priceId, 
        email, 
        mode 
      }),
    });

    const { sessionId } = await response.json();

    if (sessionId) {
      await stripe?.redirectToCheckout({ sessionId });
      onSuccess?.();
    } else {
      alert("Checkout failed. Please try again.");
    }
    setLoading(false);
  };

  return (
    <button
      onClick={handleCheckout}
      disabled={loading}
      className="w-full border border-white/30 hover:bg-white/5 py-4 rounded-2xl font-semibold text-lg transition"
    >
      {loading ? "Redirecting to Stripe..." : "Pay with Stripe"}
    </button>
  );
}