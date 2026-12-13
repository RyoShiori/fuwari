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

let mode: LIGHT_DARK_MODE = $state(AUTO_MODE);
let rootEl: HTMLDivElement | undefined = $state();
let panelEl: HTMLDivElement | undefined = $state();
let hideTimer: ReturnType<typeof setTimeout> | null = null;
let hoverOpenedAt = 0;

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

function cancelHide() {
	if (hideTimer !== null) {
		clearTimeout(hideTimer);
		hideTimer = null;
	}
}

function showPanel(fromHover = false) {
	cancelHide();
	for (const id of ["nav-menu-panel", "search-panel"]) {
		document.getElementById(id)?.classList.add("float-panel-closed");
	}
	if (panelEl?.classList.contains("float-panel-closed")) {
		if (fromHover) hoverOpenedAt = performance.now();
		panelEl.classList.remove("float-panel-closed");
	}
}

function hidePanelNow() {
	cancelHide();
	panelEl?.classList.add("float-panel-closed");
}

function scheduleHide() {
	cancelHide();
	hideTimer = setTimeout(() => {
		panelEl?.classList.add("float-panel-closed");
		hideTimer = null;
	}, 180);
}

function handlePointerEnter(event: PointerEvent) {
	if (event.pointerType !== "mouse") return;
	showPanel(true);
}

function handlePointerLeave(event: PointerEvent) {
	if (event.pointerType !== "mouse") return;
	scheduleHide();
}

function handleButtonClick() {
	cancelHide();
	if (!panelEl) return;
	const isClosed = panelEl.classList.contains("float-panel-closed");
	if (isClosed) {
		showPanel(false);
		return;
	}
	// If hovering just opened the popover right before the user clicked, keep it open instead of immediately dismissing it.
	if (performance.now() - hoverOpenedAt < 350) {
		hoverOpenedAt = 0;
		return;
	}
	hidePanelNow();
}

function switchScheme(newMode: string) {
	const next = newMode as LIGHT_DARK_MODE;
	mode = next;
	setTheme(next);
}

onMount(() => {
	mode = getStoredTheme();
	const darkModePreference = window.matchMedia("(prefers-color-scheme: dark)");
	const onChange = () => {
		applyThemeToDocument(mode);
	};
	darkModePreference.addEventListener("change", onChange);

	return () => {
		cancelHide();
		darkModePreference.removeEventListener("change", onChange);
	};
});
</script>

<div
	bind:this={rootEl}
	class="relative z-50"
	role="presentation"
	onpointerenter={handlePointerEnter}
	onpointerleave={handlePointerLeave}
	onfocusout={(e) => {
		const next = e.relatedTarget;
		if (!(next instanceof Node) || !rootEl?.contains(next)) {
			hidePanelNow();
		}
	}}
>
	<button
		type="button"
		aria-label="切换明暗主题"
		aria-controls="light-dark-panel"
		class="relative btn-plain scale-animation rounded-lg h-9 w-9 active:scale-[0.95]"
		id="scheme-switch"
		onclick={handleButtonClick}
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

	<!-- Positioned directly at top-full with pt-2.5 invisible hover bridge (zero dead gap!) -->
	<div
		bind:this={panelEl}
		id="light-dark-panel"
		role="presentation"
		onpointerenter={handlePointerEnter}
		class="light-dark-popover float-panel-closed absolute top-full -right-1 pt-2.5 z-50"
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

<style>
	.light-dark-popover {
		transform-origin: top right;
		transition:
			opacity 180ms var(--ease-out),
			transform 200ms var(--ease-out);
	}
</style>
