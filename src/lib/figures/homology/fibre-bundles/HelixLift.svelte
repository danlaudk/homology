<script lang="ts">
	// Lifting a loop of the base circle to the helix: a walker drags a lift along
	// ℝ, and however much the loop is deformed, the lift ends at the same point of
	// the fibre — the winding number.
	import * as THREE from 'three';
	import Scene3D, { type SceneContext, type LabelHandle } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { glowTube, glowPoint, disposeTree } from '$lib/three/materials';
	import { tex } from '$lib/katex/render';
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';
	import { WINDOW, helixPoint, basePoint, lift, baseLoopPoint } from './helix';
	import { BaseCircleCurve, HelixAllCurve, LoopCurve, LiftCurve } from './curves';

	let n = $state(2);
	let w = $state(0);
	let walking = $state(false);
	const walk = new Tween(0, { duration: 0, easing: cubicInOut });

	let api: {
		set(n: number, w: number): void;
		setWalk(s: number): void;
	} | null = null;

	function setup(ctx: SceneContext) {
		const { scene, invalidate, label } = ctx;

		scene.add(glowTube(new BaseCircleCurve(), { color: 'blue', radius: 0.02, closed: true, segments: 180 }));
		scene.add(glowTube(new HelixAllCurve(), { color: 'violet', radius: 0.012, intensity: 0.4, segments: 400, halo: false }));

		// basepoint 1 = p(0), marked once
		const base1 = basePoint(0);
		scene.add(glowPoint(base1, { color: 'ivory', size: 0.05 }));

		let dynamic = new THREE.Group();
		scene.add(dynamic);
		let labels: LabelHandle[] = [];
		let walker: THREE.Group | null = null;
		let liftWalker: THREE.Group | null = null;
		let current = { n: 2, w: 0 };

		function clear() {
			scene.remove(dynamic);
			disposeTree(dynamic);
			dynamic = new THREE.Group();
			scene.add(dynamic);
			labels.forEach((l) => l.remove());
			labels = [];
			walker = null;
			liftWalker = null;
		}

		function rebuild(nn: number, ww: number) {
			current = { n: nn, w: ww };
			clear();

			// fibre over the basepoint: gold dots at every integer t in the window
			for (let t = Math.ceil(WINDOW[0]); t <= Math.floor(WINDOW[1]); t++) {
				const p = helixPoint(t);
				dynamic.add(glowPoint(p, { color: 'gold', size: 0.05 }));
				labels.push(label([p[0] * 1.2, p[1], p[2] * 1.2], tex(String(t)), { className: 'gold small' }));
			}

			// the loop on the base, drawn slightly above/outside the circle
			const loopSegs = 240;
			dynamic.add(
				glowTube(new LoopCurve(nn, ww), {
					color: 'violet',
					radius: 0.018,
					segments: loopSegs,
					halo: false,
					closed: nn !== 0 || ww !== 0 ? false : true
				})
			);

			// the lift, gold, from t = 0 to t = n
			dynamic.add(glowTube(new LiftCurve(nn, ww), { color: 'gold', radius: 0.022, segments: 200 }));

			// the end point of the lift, ringed
			const end = helixPoint(nn);
			dynamic.add(glowPoint(end, { color: 'gold', size: 0.085, halo: 13 }));

			// the walker: a bright point moving along both the loop and the lift
			walker = glowPoint(baseLoopPoint(nn, ww, 0), { color: 'rose', size: 0.06 });
			dynamic.add(walker);
			liftWalker = glowPoint(helixPoint(lift(nn, ww, 0)), { color: 'rose', size: 0.06 });
			dynamic.add(liftWalker);

			invalidate();
		}

		function placeWalker(s: number) {
			const { n: nn, w: ww } = current;
			if (walker) walker.position.set(...baseLoopPoint(nn, ww, s));
			if (liftWalker) liftWalker.position.set(...helixPoint(lift(nn, ww, s)));
			invalidate();
		}

		api = {
			set: rebuild,
			setWalk: placeWalker
		};
		rebuild(n, w);
		return {
			dispose() {
				api = null;
			}
		};
	}

	$effect(() => {
		const nn = n;
		const ww = w;
		api?.set(nn, ww);
		api?.setWalk(walk.current);
	});
	$effect(() => {
		const s = walk.current;
		api?.setWalk(s);
	});

	function runWalk() {
		if (walking) return;
		walking = true;
		walk.set(0, { duration: 0 });
		const reduced = prefersReducedMotion.current;
		walk.set(1, { duration: reduced ? 0 : 3000, easing: cubicInOut }).then(() => {
			walking = false;
		});
	}

	const endTex = $derived(n.toFixed(0));
</script>

<div class="hl">
	<Scene3D
		{setup}
		height={480}
		controls={{ autoRotate: !walking, autoRotateSpeed: 0.3, minPolarAngle: 0.3, maxPolarAngle: 1.75 }}
		camera={{ position: [0, 0.2, 8.4], target: [0, -2.3, 0] }}
		animate
		label="A loop on the base circle and its lift along the helix, with a walker tracing both at once"
	/>
	<div class="readout" aria-live="polite">
		<p><TeX tex={String.raw`\tilde\gamma(0) = 0,\quad \tilde\gamma(1) = ${endTex}`} /> — winding number {n}.</p>
		{#if w > 0}
			<p class="dim">deformed loop, same end point</p>
		{/if}
	</div>
	<Controls>
		<Segmented
			bind:value={n}
			options={[
				{ value: -1, label: '−1' },
				{ value: 0, label: '0' },
				{ value: 1, label: '1' },
				{ value: 2, label: '2' }
			]}
			label="winding number n"
		/>
		<div class="sl"><Slider bind:value={w} min={0} max={1} step={0.01} label="deform w" /></div>
		<Button variant="gold" onclick={runWalk} disabled={walking}>{walking ? 'Walking…' : 'Walk'}</Button>
	</Controls>
</div>

<style>
	.readout {
		margin: 0.2rem 1.3rem 0.9rem !important;
		text-align: center;
		font-size: 0.95rem;
		color: var(--ink-dim);
		min-height: 3em;
	}
	.readout p {
		margin: 0.15rem 0;
	}
	.readout .dim {
		color: var(--ink-dim);
		font-style: italic;
	}
	.sl {
		flex: 1 1 11rem;
	}
</style>
