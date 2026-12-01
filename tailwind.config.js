/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        // Paleta real del projecte. NO afegir tons que no existeixin aquí:
        // text-brand-500 es va inventar un cop i va pintar el <span> del dia
        // de la setmana d'un blau que no era el de la resta de la fitxa.
        brand: {
          50:  '#eef6ff',
          100: '#d9eaff',
          600: '#1a5fd0',
          700: '#164ea8',
        },
      },
      boxShadow: {
        card: '0 6px 20px rgba(16, 42, 80, .08)',
      },
    },
  },
  plugins: [],
};
