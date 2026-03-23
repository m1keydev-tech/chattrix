// tailwind.config.js (ở root)
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontSize: {
        10: "10px",
      },
      colors: {
        dark: {
          900: "#121212",
          800: "#1E1E1E",
          700: "#252525",
          600: "#ECECEC",
        },
        light: {
          100: "#F5F5F5",
          200: "#E0E0E0",
          300: "#C2C2C2",
        },
        primary: {
          main: "#4F46E5",
        },
        secondary: {
          main: "#E0E3FF",
        },
      },
    },
  },
  plugins: [],
};
