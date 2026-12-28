const plugin = require('tailwindcss/plugin');

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      screens: {
        'xs': '480px',
      },
    },
  },
  plugins: [
    // Computador: hay ratón y cabe el menú fijo. Celulares y tabletas usan el botón de menú.
    plugin(({ addVariant }) => addVariant('desk', '@media (min-width: 768px) and (hover: hover) and (pointer: fine)')),
  ],
};
