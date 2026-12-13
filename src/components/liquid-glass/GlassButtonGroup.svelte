<script lang="ts">
import type { Snippet } from "svelte";
import {
	FLOATING_NAV_OPTICS,
	type GlassMaterial,
	type GlassOptics,
} from "@/lib/liquid-glass";
import GlassLayer from "./GlassLayer.svelte";

export type GlassButtonGroupSize = "sm" | "md" | "lg";

interface Props {
	ariaLabel: string;
	material?: GlassMaterial;
	size?: GlassButtonGroupSize;
	orientation?: "horizontal" | "vertical";
	tint?: number;
	blur?: number;
	swell?: boolean;
	pull?: boolean;
	optics?: GlassOptics;
	class?: string;
	children?: Snippet;
}

let {
	ariaLabel,
	material = "clear",
	size = "md",
	orientation = "horizontal",
	tint = 0.68,
	blur = 10,
	swell = false,
	pull = false,
	optics = FLOATING_NAV_OPTICS,
	class: className = "",
	children,
}: Props = $props();

const pads: Record<GlassButtonGroupSize, string> = {
	sm: "p-0.5",
	md: "p-1",
	lg: "p-1.5",
};

const vertical = $derived(orientation === "vertical");
const corners = $derived(
	/(^|\s)!?rounded-/.test(className)
		? ""
		: vertical
			? "rounded-[20px]"
			: "rounded-full",
);
const fallback = $derived(material === "clear" ? "glass-fallback-clear" : "");
</script>

<div
	role="toolbar"
	aria-label={ariaLabel}
	aria-orientation={orientation}
	data-glass-host=""
	class={`inline-flex shrink-0 ${vertical ? "flex-col items-stretch" : "items-center"} ${corners} ${pads[size]} select-none ${fallback} ${className}`}
>
	<GlassLayer
		{material}
		{tint}
		{blur}
		{swell}
		{pull}
		optics={material === "clear" ? optics : undefined}
	/>
	<span aria-hidden="true" class="glass-ambient-shadow"></span>
	{@render children?.()}
</div>
