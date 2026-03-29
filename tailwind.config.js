/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{ts,tsx,js,jsx}",
  ],
  theme: {
    extend: {
      backgroundImage: {
        payment: "url('/payment.jpg')",
        cashless: "url('/cashless_payment_is_more_hygienic.jpg')",
      },
      colors: {
        brand: {
          blue: "#0B2D71", 
          light: "#1e3a8a",
        }
      }
    },
  },
  plugins: [],
}
