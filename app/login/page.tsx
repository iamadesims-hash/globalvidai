'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase';
import { useApp } from '@/lib/i18n';
import { Eye, EyeOff, Loader2, Github, Chrome, Apple } from 'lucide-react';

const supabase = createClient();

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthLogin = async (provider: 'google' | 'github' | 'apple') => {
    await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    });
  };

  const handleForgotPassword = async () => {
    if (!email) return setError("Enter your email first");
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) setError(error.message);
    else alert("Password reset link sent!");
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
          <h2 className="text-3xl font-semibold text-center mb-8">Welcome Back</h2>

          <form onSubmit={handleLogin} className="space-y-6">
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
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {error && <p className="text-red-500 text-sm text-center">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-white text-black py-4 rounded-2xl font-semibold text-lg hover:bg-white/90 disabled:opacity-70 flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 size={20} className="animate-spin" /> : null}
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <button
            onClick={handleForgotPassword}
            className="text-sm text-violet-400 hover:underline mt-4 block w-full text-center"
          >
            Forgot Password?
          </button>

          {/* Social Logins */}
          <div className="mt-8">
            <div className="relative text-center text-sm text-zinc-500 mb-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/10" />
              </div>
              <div className="relative bg-zinc-900 px-4">Or continue with</div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <button
                onClick={() => handleOAuthLogin('google')}
                className="flex items-center justify-center gap-3 border border-white/20 hover:bg-white/5 py-4 rounded-2xl transition"
              >
                <Chrome size={22} />
                <span>Google</span>
              </button>

              <button
                onClick={() => handleOAuthLogin('github')}
                className="flex items-center justify-center gap-3 border border-white/20 hover:bg-white/5 py-4 rounded-2xl transition"
              >
                <Github size={22} />
                <span>GitHub</span>
              </button>

              <button
                onClick={() => handleOAuthLogin('apple')}
                className="flex items-center justify-center gap-3 border border-white/20 hover:bg-white/5 py-4 rounded-2xl transition"
              >
                <Apple size={22} />
                <span>Apple</span>
              </button>
            </div>
          </div>

          <p className="text-center text-zinc-500 mt-8">
            Don&apos;t have an account?{' '}
            <Link href="/signup" className="text-violet-400 hover:underline font-medium">
              Sign up here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}