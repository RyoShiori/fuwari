<script lang="ts">
import { onMount } from "svelte";
import { FLOATING_NAV_OPTICS } from "@/lib/liquid-glass";
import GlassLayer from "./GlassLayer.svelte";
import GlassLens from "./GlassLens.svelte";

export interface FloatingNavItem {
	name: string;
	url: string;
	external?: boolean;
}

interface Props {
	links: FloatingNavItem[];
	initialPath: string;
	ariaLabel?: string;
}

let { links, initialPath, ariaLabel = "主导航" }: Props = $props();

function normalizePath(path: string): string {
	const clean = path.split("?")[0].split("#")[0];
	return clean.endsWith("/") ? clean : `${clean}/`;
}

const internalLinks = $derived(links.filter((l) => !l.external));
const externalLinks = $derived(links.filter((l) => l.external));

function resolveActiveTab(pathname: string): string {
	const current = normalizePath(pathname);
	for (const link of internalLinks) {
		const target = normalizePath(link.url);
		if (target !== "/" && current.startsWith(target)) {
			return link.url;
		}
	}
	return internalLinks[0]?.url ?? "/";
}

let currentPath = $state(normalizePath(initialPath));
let activeUrl = $state(resolveActiveTab(initialPath));

function syncFromLocation(targetPath?: string) {
	const raw =
		targetPath ??
		(typeof window !== "undefined" ? window.location.pathname : initialPath);
	currentPath = normalizePath(raw);
	activeUrl = resolveActiveTab(currentPath);
}

onMount(() => {
	syncFromLocation();

	const onPopState = () => syncFromLocation();
	window.addEventListener("popstate", onPopState);

	const bindSwup = () => {
		window.swup?.hooks?.on("visit:start", (visit: { to: { url: string } }) => {
			if (visit?.to?.url) {
				try {
					const parsed = new URL(visit.to.url, window.location.origin);
					syncFromLocation(parsed.pathname);
				} catch {
					syncFromLocation(visit.to.url);
				}
			}
		});
		window.swup?.hooks?.on("page:view", () => {
			syncFromLocation();
		});
	};

	if (window.swup?.hooks) {
		bindSwup();
	} else {
		document.addEventListener("swup:enable", bindSwup, { once: true });
	}

	return () => {
		window.removeEventListener("popstate", onPopState);
	};
});

function handleTabClick(item: FloatingNavItem) {
	if (item.external) return;
	currentPath = normalizePath(item.url);
	activeUrl = item.url;
}
</script>

<div
	data-glass-host=""
	class="glass-nav-dock glass-fallback-clear rounded-full h-12 px-1.5 inline-flex items-center"
>
	<GlassLayer
		material="clear"
		blur={10}
		tint={0.68}
		swell={false}
		pull={false}
		optics={FLOATING_NAV_OPTICS}
	/>
	<span aria-hidden="true" class="glass-ambient-shadow"></span>

	<nav
		aria-label={ariaLabel}
		class="relative isolate inline-flex items-center gap-0.5 rounded-full"
	>
		<GlassLens value={activeUrl} orientation="horizontal" />
		{#each internalLinks as item (item.url)}
			{@const isSelected = activeUrl === item.url}
			{@const isExact = currentPath === normalizePath(item.url)}
			<a
				href={item.url}
				data-glass-tab=""
				aria-current={isExact ? "page" : undefined}
				onclick={() => handleTabClick(item)}
				class={`relative inline-flex h-9 items-center justify-center rounded-full px-4 text-[14px] font-semibold whitespace-nowrap select-none outline-none transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] ${
					isSelected
						? "text-[var(--ink)] dark:text-white"
						: "text-[var(--muted)] hover:text-[var(--ink)] dark:text-[#b4b1c2] dark:hover:text-white"
				}`}
			>
				{#if isSelected}
					<span
						aria-hidden="true"
						data-glass-highlight=""
						class="absolute inset-0 rounded-full bg-white dark:bg-[#343143] shadow-[0_1px_4px_rgba(37,36,46,0.1)] dark:shadow-[0_1px_6px_rgba(0,0,0,0.34)] ring-1 ring-black/[0.05] dark:ring-white/[0.12]"
					></span>
				{/if}
				<span class="relative z-20">{item.name}</span>
			</a>
		{/each}
	</nav>

	{#if externalLinks.length > 0}
		<span
			aria-hidden="true"
			class="mx-1.5 h-4 w-px bg-black/10 dark:bg-white/15 shrink-0"
		></span>
		<div class="inline-flex items-center gap-0.5 pr-0.5">
			{#each externalLinks as ext (ext.url)}
				<a
					href={ext.url}
					target="_blank"
					rel="noopener noreferrer"
					class="relative inline-flex h-9 items-center justify-center gap-1 rounded-full px-3.5 text-[13.5px] font-semibold whitespace-nowrap select-none text-[var(--primary)] hover:bg-[var(--btn-plain-bg-hover)] active:scale-[0.97] transition-[color,background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
				>
					<span class="font-display tracking-[-0.02em]">{ext.name}</span>
					<svg
						class="w-3.5 h-3.5 shrink-0 opacity-80"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2.1"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<path d="M7 17 17 7M9 7h8v8" />
					</svg>
				</a>
			{/each}
		</div>
	{/if}
</div>
