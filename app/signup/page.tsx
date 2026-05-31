'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase';
import { Eye, EyeOff, Loader2, Check, X } from 'lucide-react';
import { useApp } from '@/lib/i18n';

const supabase = createClient();

export default function Signup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [businessType, setBusinessType] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [referralCode, setReferralCode] = useState<string | null>(null);

  // Password Strength
  const [strength, setStrength] = useState(0);

  const calculateStrength = (pass: string) => {
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    setStrength(score);
  };

  useEffect(() => {
    calculateStrength(password);
  }, [password]);

  // Get referral code from URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref');
    if (ref) setReferralCode(ref);
  }, []);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (strength < 3) return setError("Password is too weak");

    setLoading(true);
    setError('');

    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName, business_type: businessType },
        },
      });

      if (authError) throw authError;

      const userId = authData.user?.id;
      if (!userId) throw new Error("Signup failed");

      const myReferralCode = `GV-${userId.slice(0, 8).toUpperCase()}`;

      await supabase.from('profiles').insert({
        id: userId,
        full_name: fullName,
        business_type: businessType || 'Individual',
        referral_code: myReferralCode,
        referred_by: referralCode || null,
      });

      if (referralCode) {
        const { data: referrer } = await supabase
          .from('profiles')
          .select('id')
          .eq('referral_code', referralCode)
          .single();

        if (referrer) {
          await supabase.from('referrals').insert({
            referrer_id: referrer.id,
            referred_id: userId,
            referral_code: referralCode,
            status: 'pending'
          });
        }
      }

      alert('Account created successfully! Please check your email to verify.');
      window.location.href = '/login';
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getStrengthColor = () => {
    if (strength === 0) return 'bg-red-500';
    if (strength === 1) return 'bg-orange-500';
    if (strength === 2) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-10">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-3xl flex items-center justify-center text-4xl">🎬</div>
            <h1 className="text-4xl font-bold tracking-tighter">GlobalVidAI</h1>
          </div>
        </div>

        <div className="bg-zinc-900 border border-white/10 rounded-3xl p-10 shadow-2xl">
          <h2 className="text-3xl font-semibold text-center mb-8">Create Your Account</h2>

          <form onSubmit={handleSignup} className="space-y-6">
            <div>
              <label className="block text-sm text-zinc-400 mb-2">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-zinc-950 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:border-violet-500"
                placeholder="John Doe"
                required
              />
            </div>

            <div>
              <label className="block text-sm text-zinc-400 mb-2">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-zinc-950 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:border-violet-500"
                placeholder="you@example.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm text-zinc-400 mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-zinc-950 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:border-violet-500"
                  placeholder="Create a strong password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-zinc-400"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>

              {/* Password Strength Indicator */}
              {password && (
                <div className="mt-3">
                  <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                    <div className={`h-full transition-all ${getStrengthColor()}`} style={{ width: `${(strength / 4) * 100}%` }} />
                  </div>
                  <p className="text-xs mt-1 text-zinc-500">
                    {strength === 4 ? "Strong password ✓" : "Password strength: " + strength + "/4"}
                  </p>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm text-zinc-400 mb-2">Business Type (Optional)</label>
              <input
                type="text"
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value)}
                className="w-full bg-zinc-950 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:border-violet-500"
                placeholder="Fashion Store, Coach, etc."
              />
            </div>

            {error && <p className="text-red-500 text-sm text-center">{error}</p>}

            <button
              type="submit"
              disabled={loading || strength < 3}
              className="w-full bg-white text-black py-4 rounded-2xl font-semibold text-lg hover:bg-white/90 disabled:opacity-70 flex items-center justify-center gap-2 transition"
            >
              {loading ? <Loader2 size={20} className="animate-spin" /> : null}
              {loading ? "Creating account..." : "Create Free Account"}
            </button>
          </form>

          <p className="text-center text-zinc-500 mt-8">
            Already have an account?{' '}
            <Link href="/login" className="text-violet-400 hover:underline font-medium">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}