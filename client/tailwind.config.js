/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#2B6F9F",
          dark: "#1F3A5F",
          navy: "#1F3A5F",
          light: "#E8EFF6",
        },
        surface: "#F7F9FC",
        ink: "#263238",
        success: "#2F6B52",
        danger: "#B34D43",
      },
    },
  },
  plugins: [],
};
