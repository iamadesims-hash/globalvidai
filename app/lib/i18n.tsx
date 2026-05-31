// lib/i18n.tsx
'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Language = 'en' | 'es' | 'fr' | 'pt' | 'hi';
type Theme = 'dark' | 'light';

const translations = {
  en: {
    heroTitle: "Turn Ideas Into Viral 15-30s Videos",
    heroSubtitle: "AI Video • Voiceovers • Music • Earn with Affiliates",
    startFree: "Start Free — 50 Credits",
    viewPricing: "View Pricing",
  },
  // ... add other languages as before
} as const;

interface ContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  theme: Theme;
  toggleTheme: () => void;
  t: typeof translations['en'];
}

const AppContext = createContext<ContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Language>('en');
  const [theme, setTheme] = useState<Theme>('dark');

  // Load saved preferences + System Theme Detection
  useEffect(() => {
    // Language
    const savedLang = localStorage.getItem('preferredLanguage') as Language | null;
    if (savedLang) setLang(savedLang);

    // Theme with System Preference Fallback
    const savedTheme = localStorage.getItem('theme') as Theme | null;

    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    } else {
      // Detect system preference
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const initialTheme = systemPrefersDark ? 'dark' : 'light';
      setTheme(initialTheme);
      document.documentElement.classList.toggle('dark', systemPrefersDark);
    }
  }, []);

  // Persist Language
  useEffect(() => {
    localStorage.setItem('preferredLanguage', lang);
  }, [lang]);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };

  return (
    <AppContext.Provider value={{
      lang,
      setLang,
      theme,
      toggleTheme,
      t: translations[lang]
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};