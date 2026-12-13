// Declarative Astro/Swup auto-mounter for static liquid-glass hosts.
// Mounts WebGL2 GlassLayer canvases on elements carrying `data-liquid-glass`,
// disposes removed elements cleanly on Swup swaps, and repaints on theme/hue changes.

import {
	type GlassLayerHandle,
	type GlassLayerOptions,
	mountGlassLayer,
	notifyGlassPageChange,
} from "./glass-layer";
import {
	FLOATING_NAV_OPTICS,
	type GlassMaterial,
	mergeCardOptics,
	SURFACE_CARD_OPTICS,
} from "./presets";

type GlassPreset = "button" | "group" | "nav" | "surface" | "card";

const mounted = new Map<
	HTMLElement,
	{ handle: GlassLayerHandle; canvas: HTMLCanvasElement }
>();

function optionsFor(el: HTMLElement): GlassLayerOptions {
	const preset = (el.dataset.liquidGlass || "button") as GlassPreset;
	const material = (el.dataset.glassMaterial ||
		(preset === "group" ? "clear" : "clear")) as GlassMaterial;
	const blurAttr = el.dataset.glassBlur;
	const tintAttr = el.dataset.glassTint;
	const pullAttr = el.dataset.glassPull;
	const swellAttr = el.dataset.glassSwell;

	if (preset === "nav") {
		return {
			material,
			blur: blurAttr !== undefined ? Number(blurAttr) : 10,
			tint: tintAttr !== undefined ? Number(tintAttr) : 0.68,
			swell: swellAttr === "true",
			pull: pullAttr === "true",
			optics: FLOATING_NAV_OPTICS,
		};
	}

	if (preset === "surface") {
		return {
			material,
			blur: blurAttr !== undefined ? Number(blurAttr) : 10.25,
			tint: tintAttr !== undefined ? Number(tintAttr) : 0.72,
			swell: false,
			pull: false,
			optics: SURFACE_CARD_OPTICS,
		};
	}

	if (preset === "card") {
		const tint = tintAttr !== undefined ? Number(tintAttr) : 0.82;
		return {
			material,
			blur: blurAttr !== undefined ? Number(blurAttr) : 3,
			tint,
			swell: false,
			pull: false,
			optics: mergeCardOptics(tint),
		};
	}

	if (preset === "group") {
		return {
			material,
			blur: blurAttr !== undefined ? Number(blurAttr) : 8,
			tint: tintAttr !== undefined ? Number(tintAttr) : 0.66,
			swell: swellAttr !== "false",
			pull: pullAttr === "true",
			optics: material === "clear" ? FLOATING_NAV_OPTICS : undefined,
		};
	}

	// Default: GlassButton (exact bilalgursen/liquid-glass button optics)
	return {
		material,
		blur: blurAttr !== undefined ? Number(blurAttr) : 0,
		tint: tintAttr !== undefined ? Number(tintAttr) : 0.6,
		swell: swellAttr !== "false",
		pull: pullAttr !== "false",
	};
}

function createGlassCanvas(): HTMLCanvasElement {
	const canvas = document.createElement("canvas");
	canvas.setAttribute("aria-hidden", "true");
	canvas.dataset.glassCanvas = "";
	canvas.style.position = "absolute";
	canvas.style.zIndex = "-1";
	canvas.style.maxWidth = "none";
	canvas.style.pointerEvents = "none";
	canvas.style.width = "0";
	canvas.style.height = "0";
	return canvas;
}

export function syncLiquidGlassHosts(): void {
	if (typeof window === "undefined") return;

	// Dispose any hosts disconnected by Swup navigation or DOM updates.
	for (const [el, entry] of mounted) {
		if (!el.isConnected) {
			entry.handle.dispose();
			entry.canvas.remove();
			mounted.delete(el);
		}
	}

	// Mount any newly connected declarative hosts.
	const hosts = document.querySelectorAll<HTMLElement>("[data-liquid-glass]");
	for (const el of hosts) {
		if (mounted.has(el)) continue;
		el.dataset.glassHost = "";
		const existing = el.querySelector<HTMLCanvasElement>(
			":scope > canvas[data-glass-canvas]",
		);
		const canvas = existing ?? createGlassCanvas();
		if (!existing) el.prepend(canvas);
		const handle = mountGlassLayer(el, canvas, optionsFor(el));
		mounted.set(el, { handle, canvas });
	}
}

export function repaintAllLiquidGlass(): void {
	for (const entry of mounted.values()) {
		entry.handle.repaint();
	}
	notifyGlassPageChange();
}

let initialized = false;

export function initLiquidGlassRuntime(): void {
	if (typeof window === "undefined" || initialized) return;
	initialized = true;

	const solid = window.matchMedia(
		"(forced-colors: active), (prefers-contrast: more), (prefers-reduced-transparency: reduce)",
	);
	const remountAll = () => {
		for (const [el, entry] of mounted) {
			entry.handle.dispose();
			entry.canvas.remove();
			mounted.delete(el);
		}
		syncLiquidGlassHosts();
	};
	solid.addEventListener("change", remountAll);

	syncLiquidGlassHosts();

	const bindSwup = () => {
		window.swup?.hooks?.on("content:replace", () => {
			syncLiquidGlassHosts();
		});
		window.swup?.hooks?.on("page:view", () => {
			syncLiquidGlassHosts();
			requestAnimationFrame(() => repaintAllLiquidGlass());
		});
	};

	if (window.swup?.hooks) {
		bindSwup();
	} else {
		document.addEventListener("swup:enable", bindSwup, { once: true });
	}
}
