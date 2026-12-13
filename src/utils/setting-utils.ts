import {
	AUTO_MODE,
	DARK_MODE,
	DEFAULT_THEME,
	LIGHT_MODE,
} from "@constants/constants.ts";
import { expressiveCodeConfig } from "@/config";
import { notifyGlassThemeChange } from "@/lib/liquid-glass";
import type { LIGHT_DARK_MODE } from "@/types/config";

export function applyThemeToDocument(theme: LIGHT_DARK_MODE) {
	let isDark = false;
	switch (theme) {
		case LIGHT_MODE:
			isDark = false;
			break;
		case DARK_MODE:
			isDark = true;
			break;
		case AUTO_MODE:
			isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
			break;
	}

	document.documentElement.classList.toggle("dark", isDark);
	document.documentElement.style.colorScheme = isDark ? "dark" : "light";

	// Set the theme for Expressive Code
	document.documentElement.setAttribute(
		"data-theme",
		expressiveCodeConfig.theme,
	);
	notifyGlassThemeChange();
}

export function setTheme(theme: LIGHT_DARK_MODE): void {
	localStorage.setItem("theme", theme);
	applyThemeToDocument(theme);
}

export function getStoredTheme(): LIGHT_DARK_MODE {
	return (localStorage.getItem("theme") as LIGHT_DARK_MODE) || DEFAULT_THEME;
}
