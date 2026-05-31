// app/affiliate/withdraw/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase';

const supabase = createClient();

export default function WithdrawPage() {
  const [earnings, setEarnings] = useState(0);
  const [amount, setAmount] = useState(5000);
  const [loading, setLoading] = useState(false);
  const [bankDetails, setBankDetails] = useState({
    accountNumber: '',
    bankName: '',
    accountName: ''
  });

  useEffect(() => {
    const fetchEarnings = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase.from('profiles').select('total_earnings').eq('id', user.id).single();
        setEarnings(data?.total_earnings || 0);
      }
    };
    fetchEarnings();
  }, []);

  const handleWithdraw = async () => {
    if (amount < 5000) return alert("Minimum withdrawal is ₦5,000");
    if (amount > earnings) return alert("Insufficient balance");

    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();

      // Create Paystack Recipient (if not exists)
      const recipientRes = await fetch('https://api.paystack.co/transferrecipient', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.NEXT_PUBLIC_PAYSTACK_SECRET_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: "nuban",
          name: bankDetails.accountName,
          account_number: bankDetails.accountNumber,
          bank_code: "044", // Example GTBank code - change dynamically
          currency: "NGN"
        }),
      });

      const recipientData = await recipientRes.json();

      // Initiate Transfer
      const transferRes = await fetch('https://api.paystack.co/transfer', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.NEXT_PUBLIC_PAYSTACK_SECRET_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          source: "balance",
          amount: amount * 100,
          recipient: recipientData.data.recipient_code,
          reason: "Affiliate Commission Withdrawal"
        }),
      });

      const result = await transferRes.json();

      if (result.status) {
        await supabase.from('profiles').update({
          total_earnings: earnings - amount
        }).eq('id', user?.id);

        alert("✅ Withdrawal initiated successfully!");
        setEarnings(earnings - amount);
      } else {
        alert("Transfer failed: " + result.message);
      }
    } catch (err) {
      alert("Error processing withdrawal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 p-8">
      <div className="max-w-lg mx-auto bg-zinc-900 rounded-3xl p-10">
        <h1 className="text-4xl font-bold mb-8">Withdraw Earnings</h1>

        <div className="bg-zinc-950 rounded-2xl p-6 mb-8">
          <p className="text-zinc-400">Available Balance</p>
          <p className="text-5xl font-bold">₦{earnings}</p>
        </div>

        <div className="space-y-6">
          <input
            type="text"
            placeholder="Account Number"
            value={bankDetails.accountNumber}
            onChange={(e) => setBankDetails({...bankDetails, accountNumber: e.target.value})}
            className="w-full bg-zinc-950 border border-white/10 rounded-2xl px-6 py-4"
          />
          <input
            type="text"
            placeholder="Bank Name"
            value={bankDetails.bankName}
            onChange={(e) => setBankDetails({...bankDetails, bankName: e.target.value})}
            className="w-full bg-zinc-950 border border-white/10 rounded-2xl px-6 py-4"
          />
          <input
            type="text"
            placeholder="Account Name"
            value={bankDetails.accountName}
            onChange={(e) => setBankDetails({...bankDetails, accountName: e.target.value})}
            className="w-full bg-zinc-950 border border-white/10 rounded-2xl px-6 py-4"
          />

          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="w-full bg-zinc-950 border border-white/10 rounded-2xl px-6 py-5 text-3xl"
            min={5000}
          />

          <button
            onClick={handleWithdraw}
            disabled={loading}
            className="w-full bg-emerald-600 py-5 rounded-2xl font-bold text-xl"
          >
            {loading ? "Processing Transfer..." : `Withdraw ₦${amount}`}
          </button>
        </div>
      </div>
    </div>
  );
}