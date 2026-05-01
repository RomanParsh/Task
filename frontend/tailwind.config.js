/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                rubik: ['Rubik', 'sans-serif'],
            },
            colors: {
                primary: '#324c62',
                secondary: '#5699da',
                borders: '#d8e2ea',
            }
        },
    },
    plugins: [],
}
