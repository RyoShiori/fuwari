<script lang="ts">
import type { Snippet } from "svelte";
import {
	type GlassMaterial,
	type GlassOptics,
	mergeCardOptics,
} from "@/lib/liquid-glass";
import GlassLayer from "./GlassLayer.svelte";

interface Props {
	material?: GlassMaterial;
	tint?: number;
	blur?: number;
	live?: boolean;
	optics?: GlassOptics;
	id?: string;
	class?: string;
	children?: Snippet;
}

let {
	material = "clear",
	tint = 0.82,
	blur = 3,
	live = false,
	optics,
	id,
	class: className = "",
	children,
}: Props = $props();

const corners = $derived(
	/(^|\s)!?rounded-/.test(className) ? "" : "rounded-[24px]",
);
const mergedOptics = $derived(mergeCardOptics(tint, optics));
const fallback = $derived(material === "clear" ? "glass-fallback-surface" : "");
</script>

<div
	{id}
	data-glass-host=""
	class={`${corners} ${fallback} ${className}`}
>
	<GlassLayer
		{material}
		{tint}
		{blur}
		{live}
		swell={false}
		pull={false}
		optics={mergedOptics}
	/>
	<span aria-hidden="true" class="glass-ambient-shadow"></span>
	{@render children?.()}
</div>
