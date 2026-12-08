/** @type {import('tailwindcss').Config} */
export default {
	content: ["./index.html", "./src/**/*.{js,jsx}"],
	darkMode: "class",
	theme: {
		extend: {
			fontFamily: {
				display: ['"Instrument Serif"', "serif"],
				body: ['"DM Sans"', "sans-serif"],
			},
			colors: {
				accent: {
					DEFAULT: "#c8502a",
					dim: "#c8502a22",
					hover: "#b04422",
				},
				dark: {
					bg: "#161513",
					bg2: "#1e1c19",
					surface: "#242220",
					border: "#2e2c28",
				},
				light: {
					bg: "#f7f6f3",
					bg2: "#eeecea",
					surface: "#ffffff",
					border: "#e2dfd8",
				},
			},
			typography: (theme) => ({
				DEFAULT: {
					css: {
						maxWidth: "100%",
						color: theme("colors.zinc.700"),
					},
				},
				invert: {
					css: {
						color: theme("colors.zinc.300"),
					},
				},
			}),
			keyframes: {
				fadeUp: {
					"0%": { opacity: "0", transform: "translateY(20px)" },
					"100%": { opacity: "1", transform: "translateY(0)" },
				},
				pulseRing: {
					"0%, 100%": { opacity: "1", transform: "scale(1)" },
					"50%": { opacity: "0.4", transform: "scale(0.8)" },
				},
			},
			animation: {
				fadeUp: "fadeUp 0.6s ease forwards",
				pulse: "pulseRing 2s ease-in-out infinite",
			},
		},
	},
	plugins: [require("@tailwindcss/typography")],
};
