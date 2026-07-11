/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0f172a",
        campus: {
          50: "#eef6ff",
          100: "#d9ebff",
          500: "#2364aa",
          600: "#1d4f91",
          700: "#193f75",
          900: "#0b1b33"
        },
        safety: {
          red: "#b42318",
          green: "#067647",
          amber: "#b54708"
        }
      },
      boxShadow: {
        soft: "0 16px 40px rgba(15, 23, 42, 0.10)"
      }
    }
  },
  plugins: []
};
