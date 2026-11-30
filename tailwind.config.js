/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        navy: { 950: "#08142A", 900: "#0B1B33", 800: "#122443", 700: "#1E3558" },
        surface: "#F6F7F9",
        line: "#DDE2EA",
        muted: "#4A5568",
        brand: { DEFAULT: "#2563EB", dark: "#1D4ED8", tint: "#EAF1FE" },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};
