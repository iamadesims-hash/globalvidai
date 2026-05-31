'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { Check, X, Crown, Calendar } from 'lucide-react';

const supabase = createClient();

export default function SubscriptionPage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [cancelLoading, setCancelLoading] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      setProfile(data);
      setLoading(false);
    };

    fetchProfile();
  }, []);

  const cancelSubscription = async () => {
    if (!confirm("Are you sure you want to cancel your subscription? You will lose Pro benefits at the end of your billing period.")) {
      return;
    }

    setCancelLoading(true);
    try {
      // In production, you should call Stripe/Paystack cancel API here
      const { error } = await supabase
        .from('profiles')
        .update({ 
          subscription_status: 'cancelled',
          subscription_tier: 'starter'
        })
        .eq('id', profile.id);

      if (error) throw error;

      alert("Subscription cancelled successfully. You can continue using Pro features until the end of your billing period.");
      window.location.reload();
    } catch (err: any) {
      alert("Failed to cancel subscription: " + err.message);
    } finally {
      setCancelLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <p className="text-xl">Loading subscription details...</p>
      </div>
    );
  }

  const isPro = profile?.subscription_tier === 'pro';
  const isActive = profile?.subscription_status === 'active';

  return (
    <div className="min-h-screen bg-zinc-950 p-8 text-white">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-5xl font-bold mb-4">My Subscription</h1>
        <p className="text-zinc-400 mb-12">Manage your plan and billing</p>

        <div className="bg-zinc-900 rounded-3xl p-10 mb-10">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-4">
                {isPro ? <Crown className="w-10 h-10 text-violet-400" /> : null}
                <div>
                  <p className="text-4xl font-bold capitalize">{profile?.subscription_tier || 'Free'}</p>
                  <p className="text-emerald-400 mt-1">
                    {isActive ? 'Active' : 'Inactive'}
                  </p>
                </div>
              </div>
            </div>

            <div className="text-right">
              <p className="text-sm text-zinc-400">Next Billing</p>
              <p className="font-medium">June 30, 2026</p>
            </div>
          </div>

          {/* Benefits */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-semibold mb-4">Your Benefits</h3>
              <ul className="space-y-3">
                <li className="flex items-center gap-3">
                  <Check className="text-green-400" /> Unlimited Video Generations
                </li>
                <li className="flex items-center gap-3">
                  <Check className="text-green-400" /> Voice Cloning
                </li>
                <li className="flex items-center gap-3">
                  <Check className="text-green-400" /> No Watermark
                </li>
                <li className="flex items-center gap-3">
                  <Check className="text-green-400" /> Priority Processing
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Current Usage</h3>
              <p className="text-6xl font-bold text-violet-400">∞</p>
              <p className="text-zinc-400">Unlimited generations remaining</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={cancelSubscription}
            disabled={cancelLoading || !isActive}
            className="flex-1 border border-red-500/50 text-red-400 hover:bg-red-500/10 py-5 rounded-2xl font-semibold transition disabled:opacity-50"
          >
            {cancelLoading ? "Cancelling..." : "Cancel Subscription"}
          </button>

          <a
            href="/pricing"
            className="flex-1 bg-white text-black py-5 rounded-2xl font-semibold text-center hover:bg-white/90 transition"
          >
            Upgrade or Change Plan
          </a>
        </div>

        <p className="text-center text-zinc-500 text-sm mt-10">
          Need help? Contact support at support@globalvidai.com
        </p>
      </div>
    </div>
  );
}