'use client';

import Link from 'next/link';
import PaystackCheckout from '@/components/PaystackCheckout';
import StripeCheckout from '@/components/StripeCheckout';

const plans = [
  {
    name: "Free",
    price: 0,
    naira: 0,
    credits: 50,
    features: [
      "50 Video Generations/month",
      "Basic Voiceovers",
      "Watermarked Videos",
      "Community Support"
    ],
    popular: false,
  },
  {
    name: "Starter",
    price: 9,
    naira: 4500,
    credits: "Unlimited",
    features: [
      "Unlimited Video Generations",
      "Premium Voiceovers",
      "No Watermark",
      "Basic Music Library",
      "Email Support"
    ],
    popular: false,
  },
  {
    name: "Pro",
    price: 29,
    naira: 15000,
    credits: "Unlimited",
    features: [
      "Everything in Starter",
      "Voice Cloning",
      "Priority Generation",
      "Full Music Library",
      "Commercial License",
      "Dedicated Support"
    ],
    popular: true,
  },
];

export default function Pricing() {
  return (
    <div className="min-h-screen bg-zinc-950 py-20 text-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <h1 className="text-6xl font-bold mb-4">Simple, Powerful Pricing</h1>
          <p className="text-2xl text-zinc-400">Start free. Scale with confidence.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan) => (
            <div 
              key={plan.name}
              className={`relative bg-zinc-900 border rounded-3xl p-10 transition-all ${plan.popular ? 'border-violet-500 scale-105' : 'border-white/10'}`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-violet-600 text-white text-sm px-6 py-1 rounded-full font-medium">
                  MOST POPULAR
                </div>
              )}

              <h3 className="text-3xl font-bold mb-2">{plan.name}</h3>
              <div className="mb-8">
                <span className="text-6xl font-bold">${plan.price}</span>
                <span className="text-zinc-400">/month</span>
              </div>

              <ul className="space-y-4 mb-10">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="text-green-400 mt-1">✓</span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="space-y-4">
                <PaystackCheckout 
                  amount={plan.naira} 
                  email="user@example.com" 
                  onSuccess={() => alert('Payment successful! Redirecting to dashboard...')} 
                />
                <StripeCheckout 
                  priceId={`price_${plan.name.toLowerCase()}`} 
                  email="user@example.com" 
                />
              </div>
            </div>
          ))}
        </div>

        <p className="text-center text-zinc-500 mt-12">
          All plans include access to AI video, voice, and music tools.<br />
          Cancel anytime. No hidden fees.
        </p>
      </div>
    </div>
  );
}