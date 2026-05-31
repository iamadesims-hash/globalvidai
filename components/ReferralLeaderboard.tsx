// components/ReferralLeaderboard.tsx
'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { Trophy, Medal } from 'lucide-react';

const supabase = createClient();

export default function ReferralLeaderboard() {
  const [leaders, setLeaders] = useState<any[]>([]);

  useEffect(() => {
    const fetchLeaders = async () => {
      const { data } = await supabase
        .from('profiles')
        .select('full_name, total_earnings, referral_code')
        .gt('total_earnings', 0)
        .order('total_earnings', { ascending: false })
        .limit(10);

      setLeaders(data || []);
    };

    fetchLeaders();
  }, []);

  return (
    <div className="bg-zinc-900 rounded-3xl p-8">
      <div className="flex items-center gap-3 mb-8">
        <Trophy className="w-8 h-8 text-amber-400" />
        <h3 className="text-2xl font-bold">Top Earners</h3>
      </div>

      <div className="space-y-4">
        {leaders.map((user, index) => (
          <div key={user.referral_code} className="flex items-center justify-between p-4 bg-zinc-950 rounded-2xl">
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 bg-zinc-800 rounded-full flex items-center justify-center font-bold text-sm">
                {index + 1}
              </div>
              <div>
                <p className="font-medium">{user.full_name}</p>
                <p className="text-xs text-zinc-500">@{user.referral_code}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-semibold text-emerald-400">₦{user.total_earnings}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}