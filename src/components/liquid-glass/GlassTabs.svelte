<script lang="ts">
import type { Snippet } from "svelte";
import { FLOATING_NAV_OPTICS } from "@/lib/liquid-glass";
import GlassLayer from "./GlassLayer.svelte";
import GlassLens from "./GlassLens.svelte";

export type GlassTabOption<T extends string = string> = {
	value: T;
	label: string;
	ariaLabel?: string;
};

interface Props {
	options: readonly GlassTabOption[];
	value: string | null;
	onValueChange: (value: string) => void;
	ariaLabel: string;
	orientation?: "horizontal" | "vertical";
	size?: "sm" | "md" | "lg";
	surface?: "recessed" | "glass";
	highlightClassName?: string;
	class?: string;
	icon?: Snippet<[GlassTabOption]>;
}

let {
	options,
	value,
	onValueChange,
	ariaLabel,
	orientation = "horizontal",
	size = "md",
	surface = "recessed",
	highlightClassName = "bg-white dark:bg-[#353244] shadow-[0_1px_4px_rgba(37,36,46,0.1)] dark:shadow-[0_1px_6px_rgba(0,0,0,0.34)] ring-1 ring-black/[0.05] dark:ring-white/[0.12]",
	class: className = "",
	icon,
}: Props = $props();

let containerEl: HTMLDivElement | undefined = $state();

const sizes = {
	sm: "h-8 px-3 text-xs gap-1.5",
	md: "h-9 px-3.5 text-[13px] gap-1.5",
	lg: "h-10 px-4 text-sm gap-2",
};

const stacked = {
	sm: "rounded-[18px]",
	md: "rounded-[20px]",
	lg: "rounded-[24px]",
};

const vertical = $derived(orientation === "vertical");
const corners = $derived(
	/(^|\s)!?rounded-/.test(className)
		? ""
		: vertical
			? stacked[size]
			: "rounded-full",
);

function handleKeyDown(event: KeyboardEvent, index: number) {
	const prevKey = vertical ? "ArrowUp" : "ArrowLeft";
	const nextKey = vertical ? "ArrowDown" : "ArrowRight";
	let nextIdx = -1;
	if (event.key === nextKey) nextIdx = (index + 1) % options.length;
	else if (event.key === prevKey)
		nextIdx = (index - 1 + options.length) % options.length;
	else if (event.key === "Home") nextIdx = 0;
	else if (event.key === "End") nextIdx = options.length - 1;
	else return;

	event.preventDefault();
	const next = options[nextIdx];
	if (!next) return;
	onValueChange(next.value);
	const buttons =
		containerEl?.querySelectorAll<HTMLButtonElement>('[role="radio"]');
	buttons?.[nextIdx]?.focus();
}
</script>

{#if surface === "glass"}
	<div
		data-glass-host=""
		class={`glass-nav-dock glass-fallback-clear ${corners} p-1.5 inline-flex items-center ${className}`}
	>
		<GlassLayer
			material="clear"
			blur={10}
			tint={0.76}
			swell={false}
			pull={false}
			optics={FLOATING_NAV_OPTICS}
		/>
		<span aria-hidden="true" class="glass-ambient-shadow"></span>
		<div
			bind:this={containerEl}
			role="radiogroup"
			aria-label={ariaLabel}
			aria-orientation={orientation}
			class={`relative isolate inline-flex ${vertical ? "flex-col items-stretch" : "items-center"} gap-0.5 ${corners}`}
		>
			<GlassLens {value} {orientation} />
			{#each options as opt, index (opt.value)}
				{@const selected = opt.value === value}
				<button
					type="button"
					role="radio"
					aria-checked={selected}
					aria-label={opt.ariaLabel ?? opt.label}
					tabindex={selected || (value === null && index === 0) ? 0 : -1}
					onclick={() => onValueChange(opt.value)}
					onkeydown={(e) => handleKeyDown(e, index)}
					class={`relative inline-flex cursor-pointer items-center justify-center rounded-full font-semibold whitespace-nowrap transition-colors duration-200 outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] ${sizes[size]} ${
						selected
							? "text-[var(--ink)] dark:text-white"
							: "text-[var(--muted)] hover:text-[var(--ink)] dark:text-[#b4b1c2] dark:hover:text-white"
					}`}
				>
					{#if selected}
						<span
							aria-hidden="true"
							data-glass-highlight=""
							class={`absolute inset-0 rounded-full ${highlightClassName}`}
						></span>
					{/if}
					{#if icon}
						<span class="relative z-20 flex shrink-0">{@render icon(opt)}</span>
					{/if}
					{#if opt.label}
						<span class="relative z-20">{opt.label}</span>
					{/if}
				</button>
			{/each}
		</div>
	</div>
{:else}
	<div
		bind:this={containerEl}
		role="radiogroup"
		aria-label={ariaLabel}
		aria-orientation={orientation}
		class={`relative isolate inline-flex ${vertical ? "flex-col items-stretch" : "items-center"} gap-1 ${corners} bg-black/[0.05] p-1 dark:bg-white/[0.08] ${className}`}
	>
		<GlassLens {value} {orientation} />
		{#each options as opt, index (opt.value)}
			{@const selected = opt.value === value}
			<button
				type="button"
				role="radio"
				aria-checked={selected}
				aria-label={opt.ariaLabel ?? opt.label}
				tabindex={selected || (value === null && index === 0) ? 0 : -1}
				onclick={() => onValueChange(opt.value)}
				onkeydown={(e) => handleKeyDown(e, index)}
				class={`relative inline-flex cursor-pointer items-center justify-center rounded-full font-semibold whitespace-nowrap transition-colors duration-200 outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] ${sizes[size]} ${
					selected
						? "text-[var(--ink)] dark:text-white"
						: "text-[var(--muted)] hover:text-[var(--ink)] dark:text-[#a6a4b3] dark:hover:text-white"
				}`}
			>
				{#if selected}
					<span
						aria-hidden="true"
						data-glass-highlight=""
						class={`absolute inset-0 rounded-full ${highlightClassName}`}
					></span>
				{/if}
				{#if icon}
					<span class="relative z-20 flex shrink-0">{@render icon(opt)}</span>
				{/if}
				{#if opt.label}
					<span class="relative z-20">{opt.label}</span>
				{/if}
			</button>
		{/each}
	</div>
{/if}
