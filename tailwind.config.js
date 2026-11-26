/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: "#FAF9F7",
          subtle: "#F1F5F9",
          pearl: "#F4F6FB",
          mint: "#F5FBF9",
        },
        studio: {
          DEFAULT: "#0B1120",
          deep: "#0A1622",
          plum: "#131126",
          slate: "#10172A",
        },
        ink: {
          DEFAULT: "#0F172A",
          muted: "#334155",
          light: "#F8FAFC",
          soft: "#CBD5E1",
        },
        accent: {
          cobalt: "#2563EB",
          coral: "#EA580C",
          emerald: "#10B981",
          indigo: "#4F46E5",
          violet: "#8B5CF6",
          teal: "#0F766E",
          rose: "#F43F5E",
        },
      },
      fontFamily: {
        editorial: ["'Instrument Sans'", "system-ui", "-apple-system", "sans-serif"],
        sans: ["'DM Sans'", "system-ui", "-apple-system", "sans-serif"],
        mono: ["'IBM Plex Mono'", "ui-monospace", "monospace"],
      },
      boxShadow: {
        editorial: "0 20px 40px -15px rgba(15, 23, 42, 0.12)",
        card: "0 10px 30px -8px rgba(15, 23, 42, 0.08)",
        hologram: "0 0 40px rgba(37, 99, 235, 0.25)",
      },
    },
  },
  plugins: [],
};
