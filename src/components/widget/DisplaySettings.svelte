<script lang="ts">
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import Icon from "@iconify/svelte";
import { getDefaultHue, getHue, setHue } from "@utils/setting-utils";
import { SURFACE_CARD_OPTICS } from "@/lib/liquid-glass";
import GlassCard from "../liquid-glass/GlassCard.svelte";

interface Props {
	class?: string;
}
let _props: Props = $props();

let hue = $state(getHue());
const defaultHue = getDefaultHue();

const shioriPresets = [
	{ name: "Shiori 莓粉", hue: 350, color: "#b85073" },
	{ name: "晴空冰蓝", hue: 225, color: "#4d95c9" },
	{ name: "贴纸丁香", hue: 285, color: "#8565b8" },
	{ name: "微风鼠尾草", hue: 155, color: "#4f8f72" },
];

function resetHue() {
	hue = defaultHue;
}

$effect(() => {
	if (hue || hue === 0) {
		setHue(hue);
	}
});
</script>

<GlassCard
	id="display-setting"
	tint={0.8}
	blur={10.25}
	optics={SURFACE_CARD_OPTICS}
	class="float-panel float-panel-closed absolute w-80 right-0 px-4 py-4 z-50"
>
	<div class="flex flex-row gap-2 mb-3 items-center justify-between">
		<div class="flex items-center gap-2 font-bold text-[15px] text-90">
			<span>{i18n(I18nKey.themeColor)}</span>
			<button
				type="button"
				aria-label="重置为默认主题色"
				class="btn-regular w-7 h-7 rounded-full active:scale-90 transition-[opacity,transform,background-color] duration-150"
				class:opacity-0={hue === defaultHue}
				class:pointer-events-none={hue === defaultHue}
				onclick={resetHue}
			>
				<Icon icon="fa6-solid:arrow-rotate-left" class="text-[0.8rem]" />
			</button>
		</div>
		<div
			id="hueValue"
			class="shiori-mono bg-[var(--btn-regular-bg)] px-2.5 h-7 rounded-full flex justify-center font-bold text-xs items-center text-[var(--btn-content)]"
		>
			{hue}°
		</div>
	</div>

	<div class="hue-slider-track w-full h-5 px-0.5 rounded-full select-none flex items-center ring-1 ring-black/10 dark:ring-white/15">
		<input
			aria-label={i18n(I18nKey.themeColor)}
			type="range"
			min="0"
			max="360"
			bind:value={hue}
			class="hue-slider w-full"
			id="colorSlider"
			step="5"
		/>
	</div>

	<!-- Shiori palette quick presets -->
	<div class="flex items-center justify-between gap-1.5 mt-3 pt-2.5 border-t border-[var(--line-divider)]">
		<span class="text-xs text-50 font-medium">Shiori 预设</span>
		<div class="flex items-center gap-2">
			{#each shioriPresets as preset (preset.hue)}
				<button
					type="button"
					title={preset.name}
					aria-label={`切换到 ${preset.name}`}
					aria-pressed={hue === preset.hue}
					onclick={() => {
						hue = preset.hue;
					}}
					class="w-5 h-5 rounded-full transition-transform duration-150 active:scale-90 ring-2 ring-offset-2 ring-offset-[var(--card-bg)]"
					class:ring-[var(--ink)]={hue === preset.hue}
					class:ring-transparent={hue !== preset.hue}
					style={`background-color: ${preset.color};`}
				></button>
			{/each}
		</div>
	</div>
</GlassCard>

<style>
	.hue-slider-track {
		background-image: var(--color-selection-bar);
		background-size: 100% 100%;
		background-repeat: no-repeat;
	}

	.hue-slider {
		-webkit-appearance: none;
		appearance: none;
		height: 1.25rem;
		border-radius: 999px;
		background: transparent;
		cursor: pointer;
		margin: 0;
	}

	.hue-slider::-webkit-slider-runnable-track {
		height: 1.25rem;
		border-radius: 999px;
		background: transparent;
	}

	.hue-slider::-moz-range-track {
		height: 1.25rem;
		border-radius: 999px;
		background: transparent;
	}

	.hue-slider::-webkit-slider-thumb {
		-webkit-appearance: none;
		appearance: none;
		height: 1.125rem;
		width: 1.125rem;
		margin-top: 0.0625rem;
		border-radius: 999px;
		background: #ffffff;
		border: 1.5px solid rgba(37, 36, 46, 0.28);
		box-shadow: 0 1px 5px rgba(0, 0, 0, 0.24);
		transition: transform 150ms cubic-bezier(0.23, 1, 0.32, 1);
	}

	.hue-slider:active::-webkit-slider-thumb {
		transform: scale(1.08);
	}

	.hue-slider::-moz-range-thumb {
		height: 1.125rem;
		width: 1.125rem;
		border-radius: 999px;
		background: #ffffff;
		border: 1.5px solid rgba(37, 36, 46, 0.28);
		box-shadow: 0 1px 5px rgba(0, 0, 0, 0.24);
		transition: transform 150ms cubic-bezier(0.23, 1, 0.32, 1);
	}
</style>
