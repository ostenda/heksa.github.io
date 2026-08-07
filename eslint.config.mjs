import nextCoreWebVitals from 'eslint-config-next/core-web-vitals'

// Flat config for ESLint 9 (Next 16 removed `next lint`; run via `eslint .`).
const config = [
  {
    ignores: ['.next/**', 'node_modules/**', 'out/**'],
  },
  ...nextCoreWebVitals,
]

export default config
