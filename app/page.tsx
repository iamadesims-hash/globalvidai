'use client';

import Link from 'next/link';
import { useState } from 'react';

// Translations
const translations = {
  en: {
    heroTitle: "Turn Ideas Into Viral 15-30s Videos",
    heroSubtitle: "AI Video • Voiceovers in 70+ Languages • Royalty-free Music • Earn 30% Commission",
    startFree: "Start Free — 50 Credits",
    viewPricing: "View Pricing",
    featuresTitle: "Everything You Need to Go Viral",
  },
  es: {
    heroTitle: "Convierte Ideas en Videos Virales de 15-30s",
    heroSubtitle: "Video IA • Voces en 70+ Idiomas • Música Libre • Gana 30% de Comisión",
    startFree: "Comenzar Gratis — 50 Créditos",
    viewPricing: "Ver Precios",
    featuresTitle: "Todo lo que Necesitas para Volverte Viral",
  },
  fr: {
    heroTitle: "Transformez des Idées en Vidéos Virales de 15-30s",
    heroSubtitle: "Vidéo IA • Voix dans 70+ Langues • Musique Libre • Gagnez 30% de Commission",
    startFree: "Commencer Gratuitement — 50 Crédits",
    viewPricing: "Voir les Prix",
    featuresTitle: "Tout ce dont Vous Avez Besoin pour Devenir Viral",
  },
  pt: {
    heroTitle: "Transforme Ideias em Vídeos Virais de 15-30s",
    heroSubtitle: "Vídeo IA • Vozes em 70+ Idiomas • Música Royalty-Free • Ganhe 30% de Comissão",
    startFree: "Começar Grátis — 50 Créditos",
    viewPricing: "Ver Preços",
    featuresTitle: "Tudo que Você Precisa para Viralizar",
  },
  hi: {
    heroTitle: "आइडिया को 15-30 सेकंड के वायरल वीडियो में बदलें",
    heroSubtitle: "AI वीडियो • 70+ भाषाओं में वॉइसओवर • रॉयल्टी-फ्री म्यूजिक • 30% कमीशन कमाएं",
    startFree: "मुफ्त शुरू करें — 50 क्रेडिट",
    viewPricing: "मूल्य देखें",
    featuresTitle: "वायरल होने के लिए सब कुछ",
  },
};

export default function MarketingLanding() {
  const [lang, setLang] = useState<'en' | 'es' | 'fr' | 'pt' | 'hi'>('en');
  const t = translations[lang];

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/10 bg-black/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 py-5 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-2xl flex items-center justify-center text-3xl">🎬</div>
            <h1 className="text-3xl font-bold tracking-tighter">GlobalVidAI</h1>
          </div>

          <div className="flex items-center gap-8">
            <select 
              value={lang} 
              onChange={(e) => setLang(e.target.value as any)}
              className="bg-zinc-900 border border-white/20 rounded-xl px-5 py-2.5 text-sm focus:outline-none focus:border-violet-500"
            >
              <option value="en">🇬🇧 English</option>
              <option value="es">🇪🇸 Español</option>
              <option value="fr">🇫🇷 Français</option>
              <option value="pt">🇧🇷 Português</option>
              <option value="hi">🇮🇳 हिंदी</option>
            </select>

            <Link href="/login" className="hover:text-violet-400 transition">Log in</Link>
            <Link 
              href="/signup" 
              className="bg-white text-black px-8 py-3 rounded-2xl font-semibold hover:bg-white/90 transition"
            >
              {t.startFree}
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-24 px-6 text-center max-w-6xl mx-auto">
        <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-6 py-2 mb-8 text-sm">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
          Kling v3 + ElevenLabs + 30% Affiliate Program
        </div>

        <h1 className="text-6xl md:text-7xl font-bold tracking-tighter leading-none mb-6">
          {t.heroTitle}
        </h1>

        <p className="text-2xl text-zinc-400 max-w-3xl mx-auto mb-10">
          {t.heroSubtitle}
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link 
            href="/signup" 
            className="bg-white text-black px-10 py-5 rounded-2xl text-xl font-semibold hover:bg-white/90 transition"
          >
            {t.startFree}
          </Link>
          <Link 
            href="/pricing" 
            className="border border-white/30 hover:bg-white/5 px-10 py-5 rounded-2xl text-xl font-semibold transition"
          >
            {t.viewPricing}
          </Link>
        </div>

        <p className="text-sm text-zinc-500 mt-8">No credit card required • Cancel anytime</p>
      </section>

      {/* Trust Bar */}
      <div className="border-t border-b border-white/10 py-5">
        <div className="max-w-6xl mx-auto px-6 flex flex-wrap justify-center gap-x-12 gap-y-3 text-sm text-zinc-400">
          <div>Powered by Fal.ai Kling • ElevenLabs</div>
          <div>2,847+ Creators</div>
          <div>4.9/5 Rating</div>
          <div>Paystack &amp; Stripe</div>
        </div>
      </div>

      {/* Features Section */}
      <section className="py-24 bg-black">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-5xl font-bold text-center mb-16">{t.featuresTitle}</h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-zinc-900 rounded-3xl p-10 border border-white/10 hover:border-violet-500/50 transition">
              <div className="text-5xl mb-6">🎥</div>
              <h3 className="text-2xl font-semibold mb-3">15-30s AI Videos</h3>
              <p className="text-zinc-400">High-quality videos powered by Kling v3 with natural motion.</p>
            </div>

            <div className="bg-zinc-900 rounded-3xl p-10 border border-white/10 hover:border-violet-500/50 transition">
              <div className="text-5xl mb-6">🎤</div>
              <h3 className="text-2xl font-semibold mb-3">Voiceovers + Cloning</h3>
              <p className="text-zinc-400">Natural voices in multiple languages with ElevenLabs.</p>
            </div>

            <div className="bg-zinc-900 rounded-3xl p-10 border border-white/10 hover:border-violet-500/50 transition">
              <div className="text-5xl mb-6">🎵</div>
              <h3 className="text-2xl font-semibold mb-3">Music + Auto Merge</h3>
              <p className="text-zinc-400">Add royalty-free music and merge using FFmpeg in browser.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-gradient-to-b from-black to-zinc-950 text-center">
        <div className="max-w-2xl mx-auto px-6">
          <h2 className="text-5xl font-bold mb-6">Ready to Create and Earn?</h2>
          <p className="text-xl text-zinc-400 mb-10">Join creators making money with AI video content and referrals.</p>
          <Link 
            href="/signup" 
            className="inline-block bg-gradient-to-r from-violet-500 to-fuchsia-500 px-12 py-6 rounded-3xl text-2xl font-semibold hover:brightness-110 transition"
          >
            Get Started Free Now →
          </Link>
        </div>
      </section>
    </div>
  );
}