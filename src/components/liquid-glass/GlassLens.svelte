<script lang="ts">
import { type GlassLensHandle, mountGlassLens } from "@/lib/liquid-glass";

interface Props {
	value: string | number | null;
	orientation?: "horizontal" | "vertical";
	disabled?: boolean;
}

let { value, orientation, disabled = false }: Props = $props();
let canvasEl: HTMLCanvasElement | undefined = $state();
let handle: GlassLensHandle | null = null;

$effect(() => {
	const canvas = canvasEl;
	const root = canvas?.parentElement;
	if (!canvas || !root) return;

	const instance = mountGlassLens(root, canvas, { orientation, disabled });
	handle = instance;

	return () => {
		instance.dispose();
		if (handle === instance) handle = null;
	};
});

$effect(() => {
	// Re-sync and slide the refractive WebGL2 lens whenever the active value changes.
	const _current = value;
	if (_current === undefined) return;
	requestAnimationFrame(() => {
		handle?.sync(true);
	});
});
</script>

<canvas
	bind:this={canvasEl}
	aria-hidden="true"
	style="position: absolute; z-index: 30; max-width: none; pointer-events: none; width: 0; height: 0;"
></canvas>
