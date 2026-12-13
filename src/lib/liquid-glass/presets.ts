// Optical presets adapted directly from bilalgursen/liquid-glass
// (glass-card.tsx and glass-popup.tsx) for Astro + Svelte 5. MIT License.

export type GlassMaterial = "clear" | "tinted";
export type GlassDroplet = "none" | "apart" | "merged";

export type GlassOptics = {
	tintColor?: string;
	borderColor?: string;
	borderAlpha?: number;
	borderWidth?: number;
	outlineColor?: string;
	outlineAlpha?: number;
	outlineWidth?: number;
	frostMix?: number;
	frostEdge?: number;
	saturation?: number;
	clearBlur?: number;
	clearBlurEdge?: number;
	refraction?: number;
	bendMode?: "edge" | "radial" | "bezel";
	bendDepth?: number;
	bendCurve?: number;
	dispersion?: number;
	magnify?: number;
	zoom?: number;
	rimShine?: number;
	light?: number;
	rim?: number;
	rimWidth?: number;
	bevel?: number;
	fresnel?: number;
	inner?: number;
	reflection?: number;
	caustic?: number;
	mirror?: number;
	cursorLight?: boolean;
	shadow?: number;
	shadowSoftness?: number;
	shadowOffset?: number;
	shadowFlush?: boolean;
	dark?: {
		tint?: number;
		tintColor?: string;
		borderColor?: string;
		borderAlpha?: number;
		outlineColor?: string;
		outlineAlpha?: number;
	};
};

export type GlassSlack =
	| number
	| { x?: number; y?: number; fixedWidth?: boolean };

/** Exact GlassCard optics from bilalgursen/liquid-glass/glass-card.tsx */
export const CARD_OPTICS: GlassOptics = {
	bendMode: "radial",
	borderColor: "#000000",
	borderAlpha: 0,
	borderWidth: 0.95,
	outlineColor: "#000000",
	outlineAlpha: 0,
	outlineWidth: 0.1,
	frostMix: 1,
	frostEdge: 1,
	saturation: 1.5,
	refraction: 1,
	bendDepth: 0.7,
	bendCurve: 12,
	dispersion: 0,
	magnify: 0,
	light: 0,
	cursorLight: false,
	shadow: 0,
};

export const CARD_DARK = {
	tintColor: "#282828",
	tint: 0.62,
	borderColor: "#ffffff",
	borderAlpha: 0.45,
	outlineColor: "#000000",
	outlineAlpha: 0.17,
} as const;

export const CARD_SHADOW =
	"0 12px 32px rgba(28, 25, 38, 0.08), 0 2px 8px rgba(28, 25, 38, 0.05)";

export const CARD_SHADOW_DARK =
	"0 14px 36px rgba(0, 0, 0, 0.42), 0 2px 10px rgba(0, 0, 0, 0.28)";

/**
 * Floating surface / popover glass preset derived from SURFACE_CARD in glass-popup.tsx.
 * Tuned for readable text over scrolling pages, with subtle edge refraction and crisp rim line.
 */
export const SURFACE_CARD_OPTICS: GlassOptics = {
	tintColor: "#fcfbf8",
	borderColor: "#25242e",
	borderAlpha: 0.09,
	borderWidth: 0.65,
	outlineColor: "#000000",
	outlineAlpha: 0.04,
	outlineWidth: 0.25,
	frostMix: 0.9,
	frostEdge: 1.12,
	saturation: 1.45,
	bendMode: "radial",
	refraction: 1.05,
	bendDepth: 0.72,
	bendCurve: 10,
	dispersion: 0.08,
	magnify: 0,
	light: 0.55,
	rim: 0.75,
	cursorLight: true,
	shadow: 0,
	dark: {
		tintColor: "#201e29",
		tint: 0.64,
		borderColor: "#ffffff",
		borderAlpha: 0.34,
		outlineColor: "#000000",
		outlineAlpha: 0.24,
	},
};

/**
 * Floating rounded glass top navigation capsule preset.
 * Balances clear WebGL2 refraction + subtle chromatic edge specular with high text contrast.
 */
export const FLOATING_NAV_OPTICS: GlassOptics = {
	tintColor: "#fcfbf8",
	borderColor: "#25242e",
	borderAlpha: 0.08,
	borderWidth: 0.7,
	outlineColor: "#ffffff",
	outlineAlpha: 0.45,
	outlineWidth: 0.5,
	frostMix: 0.86,
	frostEdge: 1.15,
	saturation: 1.5,
	bendMode: "edge",
	refraction: 0.95,
	bendDepth: 0.85,
	bendCurve: 2.2,
	dispersion: 0.14,
	magnify: 0,
	light: 0.72,
	rim: 0.85,
	fresnel: 0.85,
	inner: 0.75,
	reflection: 0.85,
	caustic: 0.6,
	mirror: 0.9,
	cursorLight: true,
	shadow: 0,
	dark: {
		tintColor: "#201e29",
		tint: 0.62,
		borderColor: "#ffffff",
		borderAlpha: 0.32,
		outlineColor: "#000000",
		outlineAlpha: 0.22,
	},
};

export function mergeCardOptics(
	tint?: number,
	optics?: GlassOptics,
): GlassOptics {
	return {
		...CARD_OPTICS,
		...optics,
		dark: {
			tintColor: CARD_DARK.tintColor,
			tint: tint ?? CARD_DARK.tint,
			borderColor: optics?.borderColor ?? CARD_DARK.borderColor,
			borderAlpha: optics?.borderAlpha ?? CARD_DARK.borderAlpha,
			outlineColor: optics?.outlineColor ?? CARD_DARK.outlineColor,
			outlineAlpha: optics?.outlineAlpha ?? CARD_DARK.outlineAlpha,
			...optics?.dark,
		},
	};
}
