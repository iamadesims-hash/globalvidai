'use client';

import { useState, useEffect, useRef } from 'react';
import { createClient } from '@/lib/supabase';
import { fal } from '@fal-ai/client';
import VideoPreview from '@/components/VideoPreview';
import { useApp } from '@/lib/i18n';

fal.config({ credentials: process.env.NEXT_PUBLIC_FAL_KEY! });

const supabase = createClient();

export default function Dashboard() {
  const { lang, setLang, theme, toggleTheme } = useApp();

  const [user, setUser] = useState<any>(null);
  const [prompt, setPrompt] = useState('');
  const [duration, setDuration] = useState(15);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isMerging, setIsMerging] = useState(false);

  const [videoUrl, setVideoUrl] = useState('');
  const [voiceUrl, setVoiceUrl] = useState('');
  const [finalUrl, setFinalUrl] = useState('');

  const workerRef = useRef<Worker | null>(null);

  // Load user
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
  }, []);

  // FFmpeg Worker
  useEffect(() => {
    workerRef.current = new Worker(new URL('../lib/ffmpegWorker.ts', import.meta.url));
    workerRef.current.onmessage = (e) => {
      const { success, output } = e.data;
      if (success && output) {
        const blob = new Blob([output], { type: 'video/mp4' });
        setFinalUrl(URL.createObjectURL(blob));
      }
      setIsMerging(false);
    };
    return () => workerRef.current?.terminate();
  }, []);

  const generateContent = async () => { /* same as before */ };

  const mergeWithMusic = async (musicFile?: File) => { /* same as before */ };

  return (
    <div className="min-h-screen bg-zinc-950 dark:bg-zinc-950 text-white p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-5xl font-bold">GlobalVidAI Studio</h1>
            <p className="text-zinc-400">Create • Merge • Download</p>
          </div>

          <div className="flex items-center gap-4">
            {/* Language Selector */}
            <select 
              value={lang} 
              onChange={(e) => setLang(e.target.value as any)}
              className="bg-zinc-900 border border-white/20 rounded-xl px-4 py-2"
            >
              <option value="en">🇬🇧 EN</option>
              <option value="es">🇪🇸 ES</option>
              <option value="fr">🇫🇷 FR</option>
              <option value="pt">🇧🇷 PT</option>
              <option value="hi">🇮🇳 हिंदी</option>
            </select>

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              className="w-10 h-10 flex items-center justify-center bg-zinc-900 border border-white/20 rounded-xl hover:bg-zinc-800 transition"
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>

            <span className="text-sm text-zinc-500">Hi, {user?.email?.split('@')[0]}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Controls Panel */}
          <div className="space-y-8">
            {/* Prompt, Duration, Generate Button — same as before */}
            {/* ... */}
          </div>

          {/* Video Preview */}
          <VideoPreview
            videoUrl={finalUrl || videoUrl}
            voiceUrl={voiceUrl}
            prompt={prompt}
            onDownload={() => window.open(finalUrl || videoUrl, '_blank')}
          />
        </div>
      </div>
    </div>
  );
}