/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Taken from the onion itself: dry skin, inner rings, a red onion and the sprout
        ink: "#2A1F17",
        paper: "#F7F1E6",
        card: "#FFFBF4",
        copper: "#C8782F",
        peel: "#E3A453",
        flesh: "#F4CE87",
        redonion: "#9B3354",
        sprout: "#4F7A30",
      },
      fontFamily: {
        // Rubik covers Hebrew and Latin with the same soft, rounded shapes as the mascot
        sans: ["Rubik", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
