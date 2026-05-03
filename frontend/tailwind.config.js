/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,ts}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: "#0df259",
        "background-light": "#f5f8f6",
        "background-dark": "#0a110c",
        "card-dark": "#0c180f",
        "border-dark": "#1d3824",
        surface: "#142118",
        "surface-accent": "#1c3224",
      },
      fontFamily: {
        display: ["Lexend", "sans-serif"],
      },
      borderRadius: {
        DEFAULT: "0.5rem",
        lg: "1rem",
        xl: "1.5rem",
        full: "9999px",
      },
    },
  },
  plugins: [],
};
