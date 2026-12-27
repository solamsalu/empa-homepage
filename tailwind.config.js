// /** @type {import('tailwindcss').Config} */
// module.exports = {
//   content: [
//     "./src/**/*.{js,jsx,ts,tsx}",
//   ],
//   theme: {
//     extend: {
//       colors: {
//         // ...keep any existing custom colors you already have...
//         enmo: {
//           navy: '#0B2545',
//           blue: '#134074',
//           'blue-hover': '#0F315A',
//           gold: '#C69214',
//           'gold-text': '#8A6508',
//           'gold-soft': '#FEF9EC',
//           bg: '#F8FAFC',
//           border: '#CBD5E1',
//           muted: '#475569',
//           qualified: { fg: '#0F766E', bg: '#F0FDFA', bd: '#99F6E4' },
//           pending:   { fg: '#9A3412', bg: '#FFF7ED', bd: '#FED7AA' },
//           danger:    { fg: '#991B1B', bg: '#FEF2F2', bd: '#FECACA' },
//           'medal-gold':   { fg: '#78350F', bg: '#FEF3C7', bd: '#D97706' },
//           'medal-silver': { fg: '#334155', bg: '#F1F5F9', bd: '#94A3B8' },
//           'medal-bronze': { fg: '#7C2D12', bg: '#FFEDD5', bd: '#C2410C' },
//           'medal-hm':     { fg: '#1E3A8A', bg: '#EFF6FF', bd: '#93C5FD' },
//         },
//       },
//       fontFamily: {
//         sans: ['Inter', 'sans-serif'],
//         'enmo-sans': [
//           'system-ui', '-apple-system', '"Segoe UI"', 'Roboto',
//           '"Helvetica Neue"', 'Arial', 'sans-serif',
//         ],
//         'enmo-mono': ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
//       },
//     },
//   },
//   plugins: [
//     // Add these two plugins:
//     require('@tailwindcss/forms'),
//     require('@tailwindcss/typography'),
//   ],
// }


/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        enmo: {
          navy: '#0B2545',
          blue: '#134074',
          'blue-hover': '#0F315A',
          gold: '#C69214',
          'gold-text': '#8A6508',
          'gold-soft': '#FEF9EC',
          bg: '#F8FAFC',
          border: '#CBD5E1',
          muted: '#475569',
          qualified: { fg: '#0F766E', bg: '#F0FDFA', bd: '#99F6E4' },
          pending:   { fg: '#9A3412', bg: '#FFF7ED', bd: '#FED7AA' },
          danger:    { fg: '#991B1B', bg: '#FEF2F2', bd: '#FECACA' },
          'medal-gold':   { fg: '#78350F', bg: '#FEF3C7', bd: '#D97706' },
          'medal-silver': { fg: '#334155', bg: '#F1F5F9', bd: '#94A3B8' },
          'medal-bronze': { fg: '#7C2D12', bg: '#FFEDD5', bd: '#C2410C' },
          'medal-hm':     { fg: '#1E3A8A', bg: '#EFF6FF', bd: '#93C5FD' },
        },
      },
      // === PUT IT RIGHT HERE ===
      fontFamily: {
        sans: ['Inter', '"Noto Sans Ethiopic"', 'sans-serif'],
        ethiopic: ['"Noto Sans Ethiopic"', 'Nyala', 'sans-serif'],
        'enmo-sans': [
          'Inter', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto',
          '"Noto Sans Ethiopic"', 'sans-serif',
        ],
        'enmo-mono': ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
};