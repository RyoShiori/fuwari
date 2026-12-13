<script lang="ts">
import { AUTO_MODE, DARK_MODE, LIGHT_MODE } from "@constants/constants.ts";
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import Icon from "@iconify/svelte";
import {
	applyThemeToDocument,
	getStoredTheme,
	setTheme,
} from "@utils/setting-utils.ts";
import { onMount } from "svelte";
import type { LIGHT_DARK_MODE } from "@/types/config.ts";
import GlassTabs, {
	type GlassTabOption,
} from "./liquid-glass/GlassTabs.svelte";

interface Props {
	class?: string;
}
let _props: Props = $props();

const seq: LIGHT_DARK_MODE[] = [LIGHT_MODE, DARK_MODE, AUTO_MODE];
let mode: LIGHT_DARK_MODE = $state(AUTO_MODE);

const modeOptions: GlassTabOption<LIGHT_DARK_MODE>[] = [
	{ value: LIGHT_MODE, label: i18n(I18nKey.lightMode) },
	{ value: DARK_MODE, label: i18n(I18nKey.darkMode) },
	{ value: AUTO_MODE, label: i18n(I18nKey.systemMode) },
];

const iconMap: Record<string, string> = {
	[LIGHT_MODE]: "material-symbols:wb-sunny-outline-rounded",
	[DARK_MODE]: "material-symbols:dark-mode-outline-rounded",
	[AUTO_MODE]: "material-symbols:radio-button-partial-outline",
};

onMount(() => {
	mode = getStoredTheme();
	const darkModePreference = window.matchMedia("(prefers-color-scheme: dark)");
	const onChange = () => {
		applyThemeToDocument(mode);
	};
	darkModePreference.addEventListener("change", onChange);
	return () => {
		darkModePreference.removeEventListener("change", onChange);
	};
});

function switchScheme(newMode: string) {
	const next = newMode as LIGHT_DARK_MODE;
	mode = next;
	setTheme(next);
}

function toggleScheme() {
	const idx = seq.indexOf(mode);
	const next = seq[(idx + 1) % seq.length];
	switchScheme(next);
}

function showPanel() {
	for (const id of ["display-setting", "nav-menu-panel", "search-panel"]) {
		document.getElementById(id)?.classList.add("float-panel-closed");
	}
	document
		.getElementById("light-dark-panel")
		?.classList.remove("float-panel-closed");
}

function hidePanel() {
	document
		.getElementById("light-dark-panel")
		?.classList.add("float-panel-closed");
}
</script>

<div class="relative z-50" onmouseleave={hidePanel}>
	<button
		type="button"
		aria-label="切换明暗主题"
		aria-controls="light-dark-panel"
		class="relative btn-plain scale-animation rounded-full h-9 w-9 active:scale-[0.94]"
		id="scheme-switch"
		onclick={toggleScheme}
		onmouseenter={showPanel}
	>
		<div class="absolute transition-opacity duration-150" class:opacity-0={mode !== LIGHT_MODE}>
			<Icon icon="material-symbols:wb-sunny-outline-rounded" class="text-[1.2rem]" />
		</div>
		<div class="absolute transition-opacity duration-150" class:opacity-0={mode !== DARK_MODE}>
			<Icon icon="material-symbols:dark-mode-outline-rounded" class="text-[1.2rem]" />
		</div>
		<div class="absolute transition-opacity duration-150" class:opacity-0={mode !== AUTO_MODE}>
			<Icon icon="material-symbols:radio-button-partial-outline" class="text-[1.2rem]" />
		</div>
	</button>

	<div
		id="light-dark-panel"
		class="hidden lg:block absolute float-panel float-panel-closed top-11 -right-1.5 pt-3"
	>
		<GlassTabs
			ariaLabel="明暗外观"
			surface="glass"
			options={modeOptions}
			value={mode}
			onValueChange={switchScheme}
			size="sm"
		>
			{#snippet icon(opt)}
				<Icon icon={iconMap[opt.value]} class="text-[1rem]" />
			{/snippet}
		</GlassTabs>
	</div>
</div>
