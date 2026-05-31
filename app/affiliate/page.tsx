'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { Copy, Users, TrendingUp, DollarSign } from 'lucide-react';

const supabase = createClient();

export default function AffiliateDashboard() {
  const [referralCode, setReferralCode] = useState('');
  const [totalReferrals, setTotalReferrals] = useState(0);
  const [successfulReferrals, setSuccessfulReferrals] = useState(0);
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [referrals, setReferrals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAffiliateData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get profile with referral code
      const { data: profile } = await supabase
        .from('profiles')
        .select('referral_code, total_earnings')
        .eq('id', user.id)
        .single();

      if (profile) {
        setReferralCode(profile.referral_code || '');
        setTotalEarnings(profile.total_earnings || 0);
      }

      // Get referrals
      const { data: referralData } = await supabase
        .from('referrals')
        .select(`
          *,
          referred:referred_id (email, full_name)
        `)
        .eq('referrer_id', user.id)
        .order('created_at', { ascending: false });

      setReferrals(referralData || []);
      setTotalReferrals(referralData?.length || 0);
      setSuccessfulReferrals(referralData?.filter(r => r.status === 'successful').length || 0);
      setLoading(false);
    };

    fetchAffiliateData();
  }, []);

  const referralLink = `https://yourapp.vercel.app/signup?ref=${referralCode}`;

  const copyLink = () => {
    navigator.clipboard.writeText(referralLink);
    alert("✅ Referral link copied to clipboard!");
  };

  return (
    <div className="min-h-screen bg-zinc-950 p-8 text-white">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-5xl font-bold mb-2">Affiliate Dashboard</h1>
        <p className="text-zinc-400 mb-10">Earn 30% recurring commission on every paid referral</p>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="bg-zinc-900 rounded-3xl p-8">
            <Users className="w-8 h-8 text-violet-400 mb-4" />
            <p className="text-5xl font-bold">{totalReferrals}</p>
            <p className="text-zinc-400">Total Referrals</p>
          </div>
          <div className="bg-zinc-900 rounded-3xl p-8">
            <TrendingUp className="w-8 h-8 text-emerald-400 mb-4" />
            <p className="text-5xl font-bold text-emerald-400">{successfulReferrals}</p>
            <p className="text-zinc-400">Successful Conversions</p>
          </div>
          <div className="bg-zinc-900 rounded-3xl p-8">
            <DollarSign className="w-8 h-8 text-amber-400 mb-4" />
            <p className="text-5xl font-bold">₦{totalEarnings}</p>
            <p className="text-zinc-400">Total Earnings</p>
          </div>
          <div className="bg-zinc-900 rounded-3xl p-8">
            <p className="text-5xl font-bold text-violet-400">30%</p>
            <p className="text-zinc-400">Recurring Commission</p>
          </div>
        </div>

        {/* Referral Link */}
        <div className="bg-zinc-900 rounded-3xl p-8 mb-12">
          <h3 className="font-semibold mb-4">Your Referral Link</h3>
          <div className="flex gap-4">
            <input
              value={referralLink}
              readOnly
              className="flex-1 bg-zinc-950 border border-white/20 rounded-2xl px-6 py-4 text-sm"
            />
            <button
              onClick={copyLink}
              className="bg-white text-black px-8 rounded-2xl font-semibold hover:bg-white/90 transition"
            >
              Copy
            </button>
          </div>
          <p className="text-sm text-zinc-500 mt-3">
            Share this link and earn 30% of every payment your referrals make
          </p>
        </div>

        {/* Recent Referrals */}
        <div className="bg-zinc-900 rounded-3xl p-8">
          <h3 className="font-semibold mb-6">Recent Referrals</h3>
          {referrals.length === 0 ? (
            <p className="text-center py-12 text-zinc-500">No referrals yet. Share your link!</p>
          ) : (
            <div className="space-y-4">
              {referrals.map((ref) => (
                <div key={ref.id} className="flex justify-between items-center p-6 bg-zinc-950 rounded-2xl">
                  <div>
                    <p className="font-medium">{ref.referred?.full_name || 'New User'}</p>
                    <p className="text-sm text-zinc-500">{ref.referred?.email}</p>
                  </div>
                  <div className={`font-semibold ${ref.status === 'successful' ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {ref.status === 'successful' ? '✅ Paid' : '⏳ Pending'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}