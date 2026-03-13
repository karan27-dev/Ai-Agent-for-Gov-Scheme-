import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                bg: {
                    primary: "#050C1A",
                    secondary: "#0A1628",
                    card: "#0D1F35",
                    border: "#1A3050",
                },
                accent: {
                    teal: "#00D4AA",
                    blue: "#0EA5E9",
                    violet: "#7C3AED",
                    amber: "#F59E0B",
                    rose: "#F43F5E",
                    green: "#10B981",
                },
                text: {
                    primary: "#E2EBF6",
                    secondary: "#7A96B8",
                    muted: "#3D5A7A",
                },
            },
            fontFamily: {
                sans: ["Inter", "system-ui", "sans-serif"],
                mono: ["JetBrains Mono", "monospace"],
            },
            backgroundImage: {
                "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
                "hero-glow":
                    "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(0,212,170,0.15), transparent)",
                "card-glow":
                    "linear-gradient(135deg, rgba(0,212,170,0.05) 0%, rgba(14,165,233,0.05) 100%)",
            },
            boxShadow: {
                card: "0 0 0 1px rgba(0,212,170,0.1), 0 4px 24px rgba(0,0,0,0.4)",
                "card-hover":
                    "0 0 0 1px rgba(0,212,170,0.3), 0 8px 32px rgba(0,212,170,0.1)",
                glow: "0 0 20px rgba(0,212,170,0.3)",
                "glow-blue": "0 0 20px rgba(14,165,233,0.3)",
            },
            animation: {
                "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
                "fade-in": "fadeIn 0.5s ease-in-out",
                "slide-up": "slideUp 0.4s ease-out",
                shimmer: "shimmer 2s linear infinite",
            },
            keyframes: {
                fadeIn: {
                    "0%": { opacity: "0" },
                    "100%": { opacity: "1" },
                },
                slideUp: {
                    "0%": { transform: "translateY(16px)", opacity: "0" },
                    "100%": { transform: "translateY(0)", opacity: "1" },
                },
                shimmer: {
                    "0%": { backgroundPosition: "-200% 0" },
                    "100%": { backgroundPosition: "200% 0" },
                },
            },
        },
    },
    plugins: [],
};
export default config;
