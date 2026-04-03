import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#04070f",
          900: "#080d1a",
          800: "#0d1526",
          700: "#111e33",
          600: "#162440",
          500: "#1e3055",
        },
        neon: {
          green:  "#00ff88",
          blue:   "#00c8ff",
          purple: "#b06fff",
          red:    "#ff4d6d",
          amber:  "#ffb347",
        },
      },
      fontFamily: {
        sans:  ["var(--font-inter)", "system-ui", "sans-serif"],
        mono:  ["var(--font-jetbrains)", "monospace"],
        serif: ["var(--font-playfair)", "serif"],
      },
      boxShadow: {
        "neon-green":  "0 0 16px rgba(0,255,136,0.35)",
        "neon-blue":   "0 0 16px rgba(0,200,255,0.35)",
        "neon-purple": "0 0 16px rgba(176,111,255,0.35)",
        "neon-red":    "0 0 16px rgba(255,77,109,0.35)",
      },
      animation: {
        "fade-up":    "fadeUp 0.5s ease forwards",
        "fade-in":    "fadeIn 0.4s ease forwards",
        "pulse-neon": "pulseNeon 2s ease-in-out infinite",
        "slide-up":   "slideUp 0.45s cubic-bezier(0.16,1,0.3,1) forwards",
      },
      keyframes: {
        fadeUp: {
          "0%":   { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%":   { opacity: "0" },
          "100%": { opacity: "1" },
        },
        pulseNeon: {
          "0%,100%": { boxShadow: "0 0 8px rgba(0,200,255,0.3)" },
          "50%":     { boxShadow: "0 0 24px rgba(0,200,255,0.7)" },
        },
        slideUp: {
          "0%":   { opacity: "0", transform: "translateY(32px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
