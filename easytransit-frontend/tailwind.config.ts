import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Deep green-black used for sidebars, dark bands and headings
        night: {
          DEFAULT: "#0D1B17",
          900: "#08120F",
          800: "#0D1B17",
          700: "#19302A",
          600: "#264438",
          300: "#8DA89C",
          200: "#BED0C7",
        },
        // Road green: buttons, links and focus states (white text passes AA)
        brand: {
          DEFAULT: "#0B6E4F",
          700: "#085640",
          600: "#0B6E4F",
          100: "#D4EADF",
          50: "#EBF5EF",
        },
        // Green sampled from the EasyTransit logo, used on dark backgrounds and graphics
        leaf: {
          DEFAULT: "#10995F",
          700: "#0C7A4C",
        },
        paper: {
          DEFAULT: "#F6F7F4",
          100: "#FBFCFA",
          200: "#ECEEE8",
          300: "#DCE0D6",
          400: "#C2C8BB",
        },
        // Reserved for the "pending review" status
        amber: {
          DEFAULT: "#E9B65A",
          700: "#8a5f12",
          100: "#faefd5",
          50: "#fdf7e8",
        },
        ink: {
          DEFAULT: "#16221C",
          soft: "#4A5851",
          faint: "#6B7972",
        },
        danger: {
          DEFAULT: "#b3261e",
          100: "#f8e1de",
          50: "#fcf0ee",
        },
        success: {
          DEFAULT: "#1f7a4d",
          100: "#dcefe4",
        },
      },
      fontFamily: {
        heading: ["'Manrope Variable'", "Manrope", "system-ui", "sans-serif"],
        sans: ["'Inter Variable'", "Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        sm: "3px",
        DEFAULT: "4px",
        md: "6px",
      },
    },
  },
  plugins: [],
};

export default config;
