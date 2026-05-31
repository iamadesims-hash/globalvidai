import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',        // Important: Enables class-based dark mode
  theme: {
    extend: {
      colors: {
        // Optional: Custom dark colors
      },
    },
  },
  plugins: [],
};

export default config;