/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#e7f8f5",
          100: "#c8f0e8",
          500: "#0f766e",
          600: "#0d5f59",
          900: "#0b2e2b"
        }
      },
      boxShadow: {
        soft: "0 10px 30px rgba(15, 118, 110, 0.12)"
      }
    }
  },
  plugins: []
};
