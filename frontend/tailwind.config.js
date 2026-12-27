/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "#080A0D",
        foreground: "#F0F1EB",
        card: {
          DEFAULT: "#111619",
          foreground: "#F0F1EB",
          border: "rgba(255, 255, 255, 0.13)",
        },
        popover: {
          DEFAULT: "#151D16",
          foreground: "#F0F1EB",
        },
        border: "rgba(255, 255, 255, 0.13)",
        input: "#0B0E10",
        astra: {
          bg: "#080A0D",
          secondary: "#0B0E10",
          card: "#111619",
          elevated: "#151D16",
          accent: "#D4FF4F",
          ink: "#F0F1EB",
          muted: "#969B9B",
          line: "rgba(255, 255, 255, 0.13)",
          lineSubtle: "rgba(255, 255, 255, 0.08)",
        },
        cyber: {
          primary: "#D4FF4F",
          critical: "#EF4444",
          high: "#F59E0B",
          medium: "#EAB308",
          low: "#4ADE80",
          neutral: "#969B9B",
          muted: "#6B7272",
          purple: "#A78BFA",
        },
        brand: {
          primary: "#F0F1EB",
          secondary: "#969B9B",
          accent: "#D4FF4F",
          accentHover: "#C2EE3B",
          darkBlue: "rgba(212, 255, 79, 0.10)",
        },
      },
      fontFamily: {
        sans: ["Manrope", "Inter", "system-ui", "sans-serif"],
        mono: ["DM Mono", "JetBrains Mono", "monospace"],
      },
      boxShadow: {
        premium: "0 12px 32px -18px rgba(0, 0, 0, 0.72), 0 0 0 1px rgba(255, 255, 255, 0.06)",
        card: "0 8px 28px -16px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(255, 255, 255, 0.04)",
        lime: "0 0 24px rgba(212, 255, 79, 0.16)",
      },
      backgroundImage: {
        "cyber-grid":
          "linear-gradient(to right, rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.03) 1px, transparent 1px)",
      },
      backgroundSize: {
        "cyber-grid-size": "48px 48px",
      },
    },
  },
  plugins: [],
};
