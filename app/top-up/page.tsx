'use client';

import { useState } from 'react';
import PaystackCheckout from '@/components/PaystackCheckout';
import StripeCheckout from '@/components/StripeCheckout';
import { Check } from 'lucide-react';

const creditPackages = [
  {
    credits: 50,
    price: 5,
    naira: 2500,
    popular: false,
    description: "Perfect for trying out",
  },
  {
    credits: 150,
    price: 12,
    naira: 6500,
    popular: true,
    description: "Best Value",
  },
  {
    credits: 500,
    price: 35,
    naira: 18000,
    popular: false,
    description: "Heavy Creator Pack",
  },
];

export default function TopUpPage() {
  const [selectedPackage, setSelectedPackage] = useState(1); // Default to best value

  const handleSuccess = () => {
    alert("✅ Credits added successfully! Thank you for your purchase.");
    // In production: Refresh user credits from Supabase
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-zinc-950 py-20 text-white">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-16">
          <h1 className="text-6xl font-bold mb-4">Buy More Credits</h1>
          <p className="text-2xl text-zinc-400">1 Credit = 1 Video Generation</p>
          <p className="text-zinc-500 mt-2">Top up anytime • Instant delivery</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {creditPackages.map((pkg, index) => (
            <div
              key={index}
              onClick={() => setSelectedPackage(index)}
              className={`relative bg-zinc-900 border rounded-3xl p-10 cursor-pointer transition-all hover:scale-105 ${
                selectedPackage === index 
                  ? 'border-violet-500 scale-105 shadow-2xl' 
                  : 'border-white/10'
              }`}
            >
              {pkg.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-violet-600 text-white text-sm font-medium px-6 py-1 rounded-full">
                  BEST VALUE
                </div>
              )}

              <div className="text-center">
                <div className="text-6xl font-bold text-violet-400 mb-2">
                  {pkg.credits}
                </div>
                <p className="text-2xl font-semibold">Credits</p>
                <p className="text-sm text-zinc-500 mt-1">{pkg.description}</p>
              </div>

              <div className="my-10 text-center">
                <span className="text-5xl font-bold">${pkg.price}</span>
                <span className="text-zinc-400"> USD</span>
                <p className="text-emerald-400 text-sm mt-1">or ₦{pkg.naira.toLocaleString()}</p>
              </div>

              <div className="space-y-4">
                <PaystackCheckout 
                  amount={pkg.naira} 
                  email="user@example.com" 
                  onSuccess={handleSuccess} 
                />
                <StripeCheckout 
                  priceId={`price_${pkg.credits}credits`} 
                  email="user@example.com" 
                />
              </div>

              <div className="mt-8 flex items-center justify-center gap-2 text-xs text-zinc-500">
                <Check size={16} className="text-green-400" />
                Instant Credit Delivery
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-16 text-zinc-500 text-sm">
          Credits are non-refundable. Pro subscribers get unlimited generations.<br />
          Need help? <span className="text-violet-400 hover:underline cursor-pointer">Contact Support</span>
        </div>
      </div>
    </div>
  );
}