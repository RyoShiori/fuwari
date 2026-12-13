/** @type {import('tailwindcss').Config} */
const defaultTheme = require("tailwindcss/defaultTheme");
module.exports = {
	content: ["./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue,mjs}"],
	darkMode: "class",
	theme: {
		extend: {
			fontFamily: {
				sans: [
					"-apple-system",
					"BlinkMacSystemFont",
					'"PingFang SC"',
					'"Hiragino Sans GB"',
					'"Microsoft YaHei"',
					...defaultTheme.fontFamily.sans,
				],
				display: [
					"Bricolage",
					'"PingFang SC"',
					'"Hiragino Sans GB"',
					...defaultTheme.fontFamily.sans,
				],
				mono: [
					'"Space Mono"',
					'"JetBrains Mono Variable"',
					...defaultTheme.fontFamily.mono,
				],
			},
		},
	},
	plugins: [require("@tailwindcss/typography")],
};
