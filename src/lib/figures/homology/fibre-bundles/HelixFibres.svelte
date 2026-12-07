<script lang="ts">
	// The covering p: ℝ → S¹ drawn as a helix over its base circle. Over a point b
	// sits a whole copy of ℤ (gold); over a small arc U sits a stack of separate
	// copies of U (teal) — until U grows to the whole circle and the copies merge.
	import * as THREE from 'three';
	import Scene3D, { type SceneContext, type LabelHandle } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { glowTube, glowPoint, disposeTree } from '$lib/three/materials';
	import { tex } from '$lib/katex/render';
	import { helixPoint, basePoint, fibrePoints, arcPieces } from './helix';
	import { BaseCircleCurve, HelixAllCurve, DropCurve, ArcCurve, PieceCurve } from './curves';

	let beta = $state(0.25);
	let eps = $state(0.08);

	let api: { set(beta: number, eps: number): void } | null = null;

	function setup(ctx: SceneContext) {
		const { scene, invalidate, label } = ctx;

		// the base circle (blue, glowing)
		scene.add(glowTube(new BaseCircleCurve(), { color: 'blue', radius: 0.02, closed: true, segments: 180 }));

		// the full helix, faint, as context
		scene.add(glowTube(new HelixAllCurve(), { color: 'violet', radius: 0.012, intensity: 0.4, segments: 400, halo: false }));

		let dynamic = new THREE.Group();
		scene.add(dynamic);
		let labels: LabelHandle[] = [];

		function clear() {
			scene.remove(dynamic);
			disposeTree(dynamic);
			dynamic = new THREE.Group();
			scene.add(dynamic);
			labels.forEach((l) => l.remove());
			labels = [];
		}

		function rebuild(b: number, e: number) {
			clear();

			// the chosen point b, gold, on the base circle
			const bPos = basePoint(b);
			dynamic.add(glowPoint(bPos, { color: 'gold', size: 0.07 }));
			labels.push(label([bPos[0] * 1.18, bPos[1] - 0.08, bPos[2] * 1.18], tex('b'), { className: 'gold small' }));

			// the fibre over b: gold points at t = β + k, with drop lines to b
			for (const t of fibrePoints(b)) {
				const p = helixPoint(t);
				dynamic.add(glowPoint(p, { color: 'gold', size: 0.055 }));
				dynamic.add(
					glowTube(new DropCurve(p, bPos[1]), {
						color: 'ivory',
						radius: 0.004,
						intensity: 0.3,
						segments: 2,
						halo: false,
						xray: 0
					})
				);
				labels.push(label([p[0] * 1.2, p[1], p[2] * 1.2], tex(t.toFixed(2).replace('-', '\\text{−}')), { className: 'gold small' }));
			}

			// the arc U on the base, teal, and its preimage p⁻¹(U), teal tube pieces
			const arcSegs = 48;
			dynamic.add(glowTube(new ArcCurve(b, e), { color: 'teal', radius: 0.028, segments: arcSegs, halo: false }));

			for (const [lo, hi] of arcPieces(b, e)) {
				dynamic.add(glowTube(new PieceCurve(lo, hi), { color: 'teal', radius: 0.02, segments: 60 }));
			}

			invalidate();
		}

		api = {
			set(b, e) {
				rebuild(b, e);
			}
		};
		rebuild(beta, eps);
		return {
			dispose() {
				api = null;
			}
		};
	}

	$effect(() => {
		const b = beta;
		const e = eps;
		api?.set(b, e);
	});

	const fibreTex = $derived(
		fibrePoints(beta)
			.map((t) => t.toFixed(2))
			.join(', ')
	);
	const pieceTex = $derived(
		arcPieces(beta, eps)
			.map(([lo, hi]) => String.raw`(${lo.toFixed(2)},\,${hi.toFixed(2)})`)
			.join(' \\cup ')
	);
	const merged = $derived(eps >= 0.5 - 1e-9);
</script>

<div class="hf">
	<Scene3D
		{setup}
		height={480}
		controls={{ autoRotate: true, autoRotateSpeed: 0.35, minPolarAngle: 0.3, maxPolarAngle: 1.75 }}
		camera={{ position: [0, 0.2, 8.4], target: [0, -2.3, 0] }}
		animate
		label="A helix climbing over a base circle; a gold point b on the circle, its fibre of gold points on the helix, and a teal arc with its preimage of teal tube pieces"
	/>
	<div class="readout" aria-live="polite">
		<p><TeX tex={String.raw`p^{-1}(b) = \{\,${beta.toFixed(2)} + k : k \in \Z\,\} = \{\dots, ${fibreTex}, \dots\}`} /></p>
		{#if merged}
			<p class="rose">U is the whole circle: the pieces join into one helix — not a pile of copies.</p>
		{:else}
			<p><TeX tex={String.raw`p^{-1}(U) = \cdots \cup ${pieceTex} \cup \cdots`} /></p>
		{/if}
	</div>
	<Controls>
		<div class="sl"><Slider bind:value={beta} min={0} max={0.99} step={0.01} label="point b (turns)" /></div>
		<div class="sl"><Slider bind:value={eps} min={0.02} max={0.5} step={0.01} label="arc half-width ε" /></div>
	</Controls>
</div>

<style>
	.readout {
		margin: 0.2rem 1.3rem 0.9rem !important;
		text-align: center;
		font-size: 0.95rem;
		color: var(--ink-dim);
		min-height: 3.2em;
	}
	.readout p {
		margin: 0.15rem 0;
	}
	.readout .rose {
		color: var(--rose);
	}
	.sl {
		flex: 1 1 11rem;
	}
</style>
