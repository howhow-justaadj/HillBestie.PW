/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Noto Sans TC"', 'system-ui', '-apple-system', 'sans-serif'],
        handwriting: ['"LXGW WenKai TC"', '"Zhi Mang Xing"', '"Long Cang"', 'cursive'],
        gossip: ['"Zhi Mang Xing"', '"Long Cang"', '"LXGW WenKai TC"', 'cursive'],
      },
    },
  },
  plugins: [],
};
