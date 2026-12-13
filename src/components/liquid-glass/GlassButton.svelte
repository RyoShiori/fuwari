<script lang="ts">
import type { Snippet } from "svelte";
import type { GlassMaterial, GlassOptics } from "@/lib/liquid-glass";
import GlassLayer from "./GlassLayer.svelte";

export type GlassButtonSize = "sm" | "md" | "lg" | "xl";

interface Props {
	material?: GlassMaterial;
	size?: GlassButtonSize;
	tint?: number;
	blur?: number;
	pull?: boolean;
	swell?: boolean;
	optics?: GlassOptics;
	href?: string;
	target?: string;
	rel?: string;
	type?: "button" | "submit" | "reset";
	disabled?: boolean;
	id?: string;
	ariaLabel?: string;
	class?: string;
	onclick?: (event: MouseEvent) => void;
	onmouseenter?: (event: MouseEvent) => void;
	children?: Snippet;
}

let {
	material = "clear",
	size = "md",
	tint,
	blur = 0,
	pull = true,
	swell = true,
	optics,
	href,
	target,
	rel,
	type = "button",
	disabled = false,
	id,
	ariaLabel,
	class: className = "",
	onclick,
	onmouseenter,
	children,
}: Props = $props();

const sizes: Record<GlassButtonSize, string> = {
	sm: "h-8 gap-1.5 px-4 text-[13px]",
	md: "h-10 gap-2 px-5 text-sm",
	lg: "h-12 gap-2 px-6 text-[15px]",
	xl: "h-14 gap-2.5 px-7 text-base",
};

const corners = $derived(
	/(^|\s)!?rounded-/.test(className) ? "" : "rounded-full",
);
const fallback = $derived(material === "clear" ? "glass-fallback-clear" : "");
const classes = $derived(
	`inline-flex shrink-0 cursor-pointer items-center justify-center ${corners} font-semibold whitespace-nowrap select-none outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] disabled:cursor-not-allowed disabled:opacity-40 ${sizes[size]} ${fallback} ${className}`,
);
</script>

{#if href}
	<a
		{id}
		{href}
		{target}
		rel={rel ?? (target === "_blank" ? "noopener noreferrer" : undefined)}
		aria-label={ariaLabel}
		data-glass-host=""
		class={classes}
		draggable="false"
		{onclick}
		{onmouseenter}
	>
		<GlassLayer {material} {tint} {blur} {pull} {swell} {optics} />
		<span class="relative z-10 inline-flex items-center justify-center gap-[inherit] pointer-events-none">
			{@render children?.()}
		</span>
	</a>
{:else}
	<button
		{id}
		{type}
		{disabled}
		aria-label={ariaLabel}
		data-glass-host=""
		class={classes}
		{onclick}
		{onmouseenter}
	>
		<GlassLayer {material} {tint} {blur} {pull} {swell} {optics} />
		<span class="relative z-10 inline-flex items-center justify-center gap-[inherit] pointer-events-none">
			{@render children?.()}
		</span>
	</button>
{/if}
