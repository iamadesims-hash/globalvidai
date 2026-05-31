'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { Calendar, CreditCard, TrendingUp } from 'lucide-react';

const supabase = createClient();

export default function UsageDashboard() {
  const [profile, setProfile] = useState<any>(null);
  const [usageLogs, setUsageLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsageData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get user profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      setProfile(profileData);

      // Get usage history
      const { data: logs } = await supabase
        .from('usage_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      setUsageLogs(logs || []);
      setLoading(false);
    };

    fetchUsageData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <p className="text-xl">Loading your usage data...</p>
      </div>
    );
  }

  const isPro = profile?.subscription_tier === 'pro';

  return (
    <div className="min-h-screen bg-zinc-950 p-8 text-white">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-5xl font-bold">Usage Dashboard</h1>
            <p className="text-zinc-400 mt-2">Track your credits and activity</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-zinc-400">Current Plan</p>
            <p className="text-3xl font-semibold capitalize">{profile?.subscription_tier || 'Free'}</p>
          </div>
        </div>

        {/* Credit Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-zinc-900 rounded-3xl p-8">
            <div className="flex items-center gap-4">
              <CreditCard className="w-10 h-10 text-violet-400" />
              <div>
                <p className="text-zinc-400 text-sm">Remaining Credits</p>
                <p className="text-5xl font-bold mt-1">
                  {isPro ? '∞' : profile?.credits || 0}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-zinc-900 rounded-3xl p-8">
            <div className="flex items-center gap-4">
              <TrendingUp className="w-10 h-10 text-emerald-400" />
              <div>
                <p className="text-zinc-400 text-sm">Total Used This Month</p>
                <p className="text-5xl font-bold mt-1">
                  {usageLogs.reduce((sum, log) => sum + (log.credits_used || 0), 0)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-zinc-900 rounded-3xl p-8">
            <div className="flex items-center gap-4">
              <Calendar className="w-10 h-10 text-amber-400" />
              <div>
                <p className="text-zinc-400 text-sm">Next Reset</p>
                <p className="text-2xl font-semibold mt-1">30 days</p>
              </div>
            </div>
          </div>
        </div>

        {/* Usage History */}
        <div className="bg-zinc-900 rounded-3xl p-8">
          <h2 className="text-2xl font-semibold mb-8">Recent Activity</h2>

          {usageLogs.length === 0 ? (
            <p className="text-center py-20 text-zinc-500">No activity yet. Start generating videos!</p>
          ) : (
            <div className="space-y-4">
              {usageLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between p-6 bg-zinc-950 rounded-2xl border border-white/10"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-zinc-800 rounded-xl flex items-center justify-center">
                      {log.action.includes('video') ? '🎥' : '💰'}
                    </div>
                    <div>
                      <p className="font-medium capitalize">
                        {log.action.replace('_', ' ')}
                      </p>
                      <p className="text-sm text-zinc-500">
                        {new Date(log.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: 'numeric',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>

                  <div className={`font-semibold ${log.credits_used < 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {log.credits_used > 0 ? '-' : '+'}{Math.abs(log.credits_used)} credits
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