import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ["var(--font-serif)", "Cormorant Garamond", "serif"],
        script: ["var(--font-script)", "Caveat", "cursive"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      colors: {
        pastel: {
          blush: "#e8c5be",
          terracotta: "#d99787",
          sage: "#b5c4ae",
          ochre: "#dfc79b",
          cream: "#f7f4ee",
          bone: "#eae5dc",
          lavender: "#cfc6db",
          dust: "#948f99",
        },
      },
    },
  },
  plugins: [],
};

export default config;
