<script lang="ts">
import {
	type GlassLayerHandle,
	type GlassLayerOptions,
	mountGlassLayer,
} from "@/lib/liquid-glass";

interface Props extends GlassLayerOptions {}

let props: Props = $props();
let canvasEl: HTMLCanvasElement | undefined = $state();
let handle: GlassLayerHandle | null = null;

$effect(() => {
	const canvas = canvasEl;
	const host = canvas?.parentElement;
	if (!canvas || !host) return;

	const instance = mountGlassLayer(host, canvas, {
		material: props.material,
		droplet: props.droplet,
		tint: props.tint,
		blur: props.blur,
		backdrop: props.backdrop,
		live: props.live,
		slack: props.slack,
		except: props.except,
		trigger: props.trigger,
		disabled: props.disabled,
		swell: props.swell,
		pulseHold: props.pulseHold,
		pull: props.pull,
		restHeight: props.restHeight,
		optics: props.optics,
	});
	handle = instance;

	return () => {
		instance.dispose();
		if (handle === instance) handle = null;
	};
});

$effect(() => {
	handle?.update({
		droplet: props.droplet,
		tint: props.tint,
		blur: props.blur,
		optics: props.optics,
		restHeight: props.restHeight,
	});
});
</script>

<canvas
	bind:this={canvasEl}
	aria-hidden="true"
	style="position: absolute; z-index: -1; max-width: none; pointer-events: none; width: 0; height: 0;"
></canvas>
