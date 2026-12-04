import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Caminhos absolutos: funciona mesmo se o Vite for iniciado de outra pasta.
const here = dirname(fileURLToPath(import.meta.url));

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    join(here, 'index.html'),
    join(here, 'src/**/*.{js,ts,jsx,tsx}'),
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
