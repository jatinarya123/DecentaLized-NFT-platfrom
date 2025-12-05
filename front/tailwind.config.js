/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      keyframes: {
        tail: {
          '0%': { transform: 'translate(100vw, -20vh) rotate(45deg)', opacity: '1' },
          '100%': { transform: 'translate(-10vw, 110vh) rotate(45deg)', opacity: '0' },
        },
      },
      animation: {
        tail: 'tail 3s linear infinite',
      },
    },
  },
  plugins: [],
};
