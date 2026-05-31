'use client';

import { usePaystackPayment } from 'react-paystack';

interface PaystackCheckoutProps {
  amount: number;        // in Naira
  email: string;
  onSuccess?: () => void;
  metadata?: any;
}

export default function PaystackCheckout({ amount, email, onSuccess, metadata }: PaystackCheckoutProps) {
  const config = {
    reference: `GV-${Date.now()}`,
    email,
    amount: amount * 100, // Convert to kobo
    publicKey: process.env.NEXT_PUBLIC_PAYSTACK_KEY!,
    currency: 'NGN',
    metadata: {
      ...metadata,
      source: 'credit_topup',
    },
  };

  const initializePayment = usePaystackPayment(config);

  return (
    <button
      onClick={() => initializePayment(onSuccess)}
      className="w-full bg-emerald-600 hover:bg-emerald-700 py-4 rounded-2xl font-semibold text-lg transition flex items-center justify-center gap-2"
    >
      Pay ₦{amount.toLocaleString()} with Paystack
    </button>
  );
}