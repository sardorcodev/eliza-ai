import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",            // we add `class="dark"` on <html>
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
    "./types/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      colors: {
        background:   "#0d0d0d",
        sidebar:      "#111111",
        "bubble-user":  "#1e3a5c",
        "bubble-eliza": "#1f1f1f",
        "input-bg":     "#1a1a1a",
      },
      borderColor: {
        DEFAULT: "rgba(255,255,255,0.07)",
      },
      keyframes: {
        blink: {
          "0%, 100%": { opacity: "1" },
          "50%":       { opacity: "0" },
        },
        "fade-in": {
          "0%":   { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "200% center" },
          "100%": { backgroundPosition: "-200% center" },
        },
      },
      animation: {
        blink:   "blink 0.8s step-end infinite",
        "fade-in": "fade-in 0.25s ease-out forwards",
        shimmer: "shimmer 2s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
