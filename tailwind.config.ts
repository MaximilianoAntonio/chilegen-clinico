import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        minsal: {
          azul: '#003865',
          acento: '#004B87',
          celeste: '#0072CE',
          rojo: '#C8102E',
          fondo: '#F8FAFC',
          borde: '#E2E8F0',
          texto: '#0F172A',
          textoMuted: '#64748B',
        },
      },
    },
  },
  plugins: [],
}
export default config

