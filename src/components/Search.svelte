<script lang="ts">
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import Icon from "@iconify/svelte";
import { url } from "@utils/url-utils.ts";
import { onMount } from "svelte";
import type { SearchResult } from "@/global";
import { SURFACE_CARD_OPTICS } from "@/lib/liquid-glass";
import GlassCard from "./liquid-glass/GlassCard.svelte";

interface Props {
	class?: string;
}
let _props: Props = $props();

let keywordDesktop = $state("");
let keywordMobile = $state("");
let result = $state<SearchResult[]>([]);
let isSearching = $state(false);
let pagefindLoaded = $state(false);
let initialized = $state(false);

const fakeResult: SearchResult[] = [
	{
		url: url("/posts/hello/"),
		meta: {
			title: "Hello",
		},
		excerpt: "Hello World，开发模式下展示示例 <mark>搜索</mark> 结果。",
	},
	{
		url: url("/posts/guide/"),
		meta: {
			title: "Simple Guides for Fuwari",
		},
		excerpt:
			"运行 <mark>pnpm build && pnpm preview</mark> 可体验完整 Pagefind 检索。",
	},
];

const togglePanel = () => {
	for (const id of ["display-setting", "nav-menu-panel", "light-dark-panel"]) {
		document.getElementById(id)?.classList.add("float-panel-closed");
	}
	const panel = document.getElementById("search-panel");
	panel?.classList.toggle("float-panel-closed");
	if (panel && !panel.classList.contains("float-panel-closed")) {
		requestAnimationFrame(() => {
			panel.querySelector<HTMLInputElement>("input")?.focus();
		});
	}
};

const setPanelVisibility = (show: boolean, isDesktop: boolean): void => {
	const panel = document.getElementById("search-panel");
	if (!panel || !isDesktop) return;

	if (show) {
		for (const id of [
			"display-setting",
			"nav-menu-panel",
			"light-dark-panel",
		]) {
			document.getElementById(id)?.classList.add("float-panel-closed");
		}
		panel.classList.remove("float-panel-closed");
	} else {
		panel.classList.add("float-panel-closed");
	}
};

const runSearch = async (
	keyword: string,
	isDesktop: boolean,
): Promise<void> => {
	if (!keyword.trim()) {
		setPanelVisibility(false, isDesktop);
		result = [];
		return;
	}

	if (!initialized) return;

	isSearching = true;
	try {
		let searchResults: SearchResult[] = [];

		if (import.meta.env.PROD && pagefindLoaded && window.pagefind) {
			const response = await window.pagefind.search(keyword);
			searchResults = await Promise.all(
				response.results.map((item) => item.data()),
			);
		} else if (import.meta.env.DEV) {
			searchResults = fakeResult;
		} else {
			searchResults = [];
		}

		result = searchResults;
		setPanelVisibility(true, isDesktop);
	} catch (error) {
		console.error("Search error:", error);
		result = [];
		setPanelVisibility(false, isDesktop);
	} finally {
		isSearching = false;
	}
};

onMount(() => {
	const initializeSearch = () => {
		initialized = true;
		pagefindLoaded =
			typeof window !== "undefined" &&
			!!window.pagefind &&
			typeof window.pagefind.search === "function";
		if (keywordDesktop) runSearch(keywordDesktop, true);
		if (keywordMobile) runSearch(keywordMobile, false);
	};

	if (import.meta.env.DEV) {
		initializeSearch();
	} else {
		document.addEventListener("pagefindready", initializeSearch);
		document.addEventListener("pagefindloaderror", initializeSearch);
		setTimeout(() => {
			if (!initialized) initializeSearch();
		}, 2000);
	}
});

$effect(() => {
	if (initialized) {
		runSearch(keywordDesktop, true);
	}
});

$effect(() => {
	if (initialized && keywordMobile !== undefined) {
		if (keywordMobile) runSearch(keywordMobile, false);
		else if (!keywordDesktop) result = [];
	}
});
</script>

<!-- Compact pill search field on wide desktops -->
<div
	id="search-bar"
	class="hidden xl:flex relative items-center h-9 mr-1 rounded-full bg-black/[0.045] hover:bg-black/[0.07] focus-within:bg-white/80 dark:bg-white/[0.07] dark:hover:bg-white/[0.11] dark:focus-within:bg-white/[0.12] transition-[background-color,box-shadow] duration-150 focus-within:ring-1 focus-within:ring-[var(--primary)]/40"
>
	<Icon
		icon="material-symbols:search"
		class="absolute text-[1.15rem] pointer-events-none left-3 text-[var(--muted)]"
	/>
	<input
		type="search"
		aria-label={i18n(I18nKey.search)}
		placeholder={i18n(I18nKey.search)}
		bind:value={keywordDesktop}
		onfocus={() => keywordDesktop && runSearch(keywordDesktop, true)}
		class="pl-9 pr-7 text-[13.5px] bg-transparent outline-0 h-full w-32 focus:w-48 text-[var(--ink)] dark:text-white placeholder:text-[var(--muted)] transition-[width] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
	/>
	{#if keywordDesktop}
		<button
			type="button"
			aria-label="清空搜索"
			onclick={() => {
				keywordDesktop = "";
				result = [];
				setPanelVisibility(false, true);
			}}
			class="absolute right-1.5 w-5 h-5 rounded-full inline-flex items-center justify-center text-[var(--muted)] hover:text-[var(--ink)] dark:hover:text-white hover:bg-black/[0.06] dark:hover:bg-white/[0.12] transition-colors duration-150"
		>
			<Icon icon="material-symbols:close-rounded" class="text-[0.95rem]" />
		</button>
	{/if}
</div>

<!-- Search icon button on mobile / tablet / medium desktop -->
<button
	type="button"
	onclick={togglePanel}
	aria-label={i18n(I18nKey.search)}
	aria-controls="search-panel"
	id="search-switch"
	class="btn-plain scale-animation xl:!hidden rounded-full w-9 h-9 active:scale-[0.94]"
>
	<Icon icon="material-symbols:search" class="text-[1.2rem]" />
</button>

<!-- Floating liquid-glass search results panel -->
<GlassCard
	id="search-panel"
	tint={0.78}
	blur={10.25}
	optics={SURFACE_CARD_OPTICS}
	class="float-panel float-panel-closed search-panel absolute w-[min(30rem,calc(100vw-1.5rem))] right-0 p-2.5 z-50"
>
	<div
		id="search-bar-inside"
		class="flex relative xl:hidden items-center h-10 rounded-full bg-black/[0.05] hover:bg-black/[0.07] focus-within:bg-white/85 dark:bg-white/[0.08] dark:focus-within:bg-white/[0.13] transition-colors duration-150"
	>
		<Icon
			icon="material-symbols:search"
			class="absolute text-[1.15rem] pointer-events-none left-3.5 text-[var(--muted)]"
		/>
		<input
			type="search"
			aria-label={i18n(I18nKey.search)}
			placeholder={i18n(I18nKey.search)}
			bind:value={keywordMobile}
			class="pl-10 pr-8 w-full h-full text-sm bg-transparent outline-0 text-[var(--ink)] dark:text-white placeholder:text-[var(--muted)]"
		/>
		{#if keywordMobile}
			<button
				type="button"
				aria-label="清空搜索"
				onclick={() => {
					keywordMobile = "";
					result = [];
				}}
				class="absolute right-2 w-6 h-6 rounded-full inline-flex items-center justify-center text-[var(--muted)] hover:text-[var(--ink)] dark:hover:text-white hover:bg-black/[0.06] dark:hover:bg-white/[0.12] transition-colors duration-150"
			>
				<Icon icon="material-symbols:close-rounded" class="text-[1rem]" />
			</button>
		{/if}
	</div>

	<div class="max-h-[min(60vh,26rem)] overflow-y-auto mt-1 xl:mt-0">
		{#if isSearching}
			<div class="px-3 py-4 text-sm text-[var(--muted)] text-center">检索中…</div>
		{:else if result.length === 0 && (keywordDesktop.trim() || keywordMobile.trim())}
			<div class="px-3 py-4 text-sm text-[var(--muted)] text-center">没有找到匹配的文章</div>
		{:else}
			{#each result as item (item.url)}
				<a
					href={item.url}
					onclick={() => {
						document
							.getElementById("search-panel")
							?.classList.add("float-panel-closed");
					}}
					class="group block rounded-xl px-3 py-2.5 hover:bg-[var(--btn-plain-bg-hover)] active:bg-[var(--btn-plain-bg-active)] transition-colors duration-150"
				>
					<div class="text-90 inline-flex items-center font-semibold text-[15px] group-hover:text-[var(--primary)] transition-colors duration-150">
						{item.meta.title}
						<Icon
							icon="fa6-solid:chevron-right"
							class="text-[0.7rem] translate-x-1 text-[var(--primary)] opacity-80"
						/>
					</div>
					<div class="text-sm text-50 mt-0.5 line-clamp-2">
						{@html item.excerpt}
					</div>
				</a>
			{/each}
		{/if}
	</div>
</GlassCard>

<style>
	input:focus {
		outline: 0;
	}
	input[type="search"]::-webkit-search-cancel-button,
	input[type="search"]::-webkit-search-decoration {
		-webkit-appearance: none;
		appearance: none;
		display: none;
	}
</style>
