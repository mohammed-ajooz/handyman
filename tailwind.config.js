/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      keyframes: {
        float: {
          "0%":   { transform: "translateY(0px)",   opacity: "0.45" },
          "50%":  { transform: "translateY(-60px)", opacity: "1"     },
          "100%": { transform: "translateY(0px)",   opacity: "0.45" },
        },
      },
      animation: {
        float: "float 12s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
