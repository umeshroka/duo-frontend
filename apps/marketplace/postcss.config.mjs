// Tells Next.js to run every CSS file through Tailwind, which turns class
// names such as "text-sm" into real CSS. Same Tailwind version as the current site.
const config = {
  plugins: {
    '@tailwindcss/postcss': {},
  },
}

export default config
