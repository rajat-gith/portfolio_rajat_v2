import colors from "tailwindcss/colors";
import typography from "@tailwindcss/typography";

/** @type {import('tailwindcss').Config} */

// Colours that change between the light "drafting paper" and the dark
// "workshop at night" themes are CSS variables (see index.css), so one class
// like text-accent works in both.
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
	content: ["./index.html", "./src/**/*.{js,jsx}"],
	darkMode: "class",
	theme: {
		extend: {
			// Drafted, crisp corners everywhere (games, chat, skeletons included).
			borderRadius: {
				lg: "3px",
				xl: "4px",
				"2xl": "5px",
			},
			fontFamily: {
				display: ['"Instrument Serif"', "serif"],
				body: ['"DM Sans"', "sans-serif"],
				mono: ['"IBM Plex Mono"', "ui-monospace", "monospace"],
				hand: ["Kalam", "cursive"],
			},
			colors: {
				// Warm greys instead of the cool zinc scale, so every existing
				// text-zinc-* sits naturally on paper.
				zinc: colors.stone,
				accent: {
					DEFAULT: v("accent"),
					hover: v("accent-hover"),
				},
				gold: v("gold"),
				reactor: v("reactor"),
				turquoise: v("turquoise"),
				ink: v("ink"),
				dark: {
					bg: "#12110f",
					bg2: "#1a1815",
					surface: "#1f1d19",
					border: "#363129",
				},
				light: {
					bg: "#f3efe6",
					bg2: "#ebe5d8",
					surface: "#fbf8f2",
					border: "#d8cfbe",
				},
			},
			typography: (theme) => ({
				DEFAULT: {
					css: {
						maxWidth: "100%",
						color: theme("colors.stone.700"),
					},
				},
				invert: {
					css: {
						color: theme("colors.stone.300"),
					},
				},
			}),
			keyframes: {
				fadeUp: {
					"0%": { opacity: "0", transform: "translateY(10px)" },
					"100%": { opacity: "1", transform: "translateY(0)" },
				},
			},
			animation: {
				fadeUp: "fadeUp 0.35s ease forwards",
			},
		},
	},
	plugins: [typography],
};
