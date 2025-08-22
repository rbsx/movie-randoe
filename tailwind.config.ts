import { type Config } from "tailwindcss";

export default {
  content: ["{routes,islands,components}/**/*.{ts,tsx,js,jsx}"],
  theme: {
    extend: {
      colors: {
        "app-bg": "#fefefe",
        "app-panel": "#ffffff",
        "app-muted": "#6b7280",
        "app-text": "#111827",
        "app-accent": "#2563eb",
        "app-success": "#059669",
        "app-danger": "#dc2626",
        "app-border": "#e5e7eb",
        "app-border-light": "#f3f4f6",
      },
      fontFamily: {
        serif: ["Georgia", "Times New Roman", "serif"],
        sans: [
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
      },
      fontSize: {
        xs: ["0.75rem", { lineHeight: "1rem" }],
        sm: ["0.875rem", { lineHeight: "1.25rem" }],
        base: ["1rem", { lineHeight: "1.5rem" }],
        lg: ["1.125rem", { lineHeight: "1.75rem" }],
        xl: ["1.25rem", { lineHeight: "1.75rem" }],
        "2xl": ["1.5rem", { lineHeight: "2rem" }],
        "3xl": ["1.875rem", { lineHeight: "2.25rem" }],
        "4xl": ["2.25rem", { lineHeight: "2.5rem" }],
      },
      boxShadow: {
        minimal: "0 1px 3px 0 rgb(0 0 0 / 0.1)",
        card: "0 1px 6px 0 rgb(0 0 0 / 0.05)",
        button: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
      },
    },
  },
  plugins: [
    function ({ addUtilities }: any) {
      addUtilities({
        ".btn-primary": {
          backgroundColor: "#111827",
          color: "white",
          border: "1px solid #111827",
          "&:hover": {
            backgroundColor: "#374151",
            borderColor: "#374151",
          },
          "&:active": {
            backgroundColor: "#1f2937",
          },
        },
        ".btn-secondary": {
          backgroundColor: "white",
          color: "#374151",
          border: "1px solid #d1d5db",
          "&:hover": {
            backgroundColor: "#f9fafb",
            borderColor: "#9ca3af",
          },
          "&:active": {
            backgroundColor: "#f3f4f6",
          },
        },
        ".btn-success": {
          backgroundColor: "#059669",
          color: "white",
          border: "1px solid #059669",
          "&:hover": {
            backgroundColor: "#047857",
            borderColor: "#047857",
          },
          "&:active": {
            backgroundColor: "#065f46",
          },
        },
        ".btn-danger": {
          backgroundColor: "#dc2626",
          color: "white",
          border: "1px solid #dc2626",
          "&:hover": {
            backgroundColor: "#b91c1c",
            borderColor: "#b91c1c",
          },
          "&:active": {
            backgroundColor: "#991b1b",
          },
        },
        ".btn-base": {
          appearance: "none",
          borderRadius: "0.25rem",
          padding: "0.5rem 1rem",
          fontSize: "0.875rem",
          fontWeight: "500",
          cursor: "pointer",
          transition: "all 0.15s ease",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "0.5rem",
          boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
          "&:disabled": {
            opacity: "0.5",
            cursor: "not-allowed",
          },
          "&:focus": {
            outline: "2px solid transparent",
            outlineOffset: "2px",
            boxShadow: "0 0 0 3px rgb(59 130 246 / 0.15)",
          },
        },
        ".icon": {
          width: "1rem",
          height: "1rem",
          display: "inline-block",
          verticalAlign: "middle",
        },
        ".icon-sm": {
          width: "0.875rem",
          height: "0.875rem",
        },
        ".icon-lg": {
          width: "1.25rem",
          height: "1.25rem",
        },
      });
    },
  ],
} satisfies Config;
