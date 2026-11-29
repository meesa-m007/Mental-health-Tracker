/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: '#F9FAFB', // Calm, soft background
        text: '#1F2937',     // Readable dark gray
        primary: '#3B82F6',  // Calm, standard blue
      },
    },
  },
  plugins: [],
}
