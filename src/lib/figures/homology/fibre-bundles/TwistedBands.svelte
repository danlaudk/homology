<script lang="ts">
	// The cylinder and the Möbius band as circle-fibred line bundles over S¹.
	// Over an arc U the band is painted gold (w = +1) to violet (w = −1): the
	// trivialization p⁻¹(U) ≅ U × [−1, 1]. Only the Möbius band, only when U
	// closes up into the whole circle, refuses: the painting meets itself
	// reversed along a seam.
	import * as THREE from 'three';
	import Scene3D, { type SceneContext, type LabelHandle } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { tex } from '$lib/katex/render';
	import { color, disposeTree, glassMesh, glowPoint, glowTube } from '$lib/three/materials';
	import { surfaceGeometry, type SurfaceFn } from '$lib/three/surfaces';
	import { bandPoint, hasSeam, isWholeCircle, type Kind, uDomain } from './bands';
	import { ArcCurve, BaseCircle } from './bandCurves';
	import { fitCamera } from './three-fit';

	// the turn-angle (of bandPoint's s) that faces the default camera most
	// directly — used only to park the Möbius seam somewhere visible
	const FRONT_TURN = 0.236;

	let kind = $state<Kind>('mobius');
	let L = $state(0.35);

	const domain = $derived(uDomain(L));
	const whole = $derived(isWholeCircle(L));
	const seam = $derived(hasSeam(kind, L));

	let api: { update(kind: Kind, s0: number, s1: number): void } | null = null;

	function setup(ctx: SceneContext) {
		const { scene, invalidate, label } = ctx;
		const stopFit = fitCamera(ctx, 1.7);

		// the base circle the bundle sits over
		scene.add(glowTube(new BaseCircle(), { color: 'blue', radius: 0.02, closed: true, segments: 180, halo: false }));

		let bandGroup = new THREE.Group();
		let dyn = new THREE.Group();
		scene.add(bandGroup, dyn);
		let builtKind: Kind | null = null;
		let labels: LabelHandle[] = [];

		function clearDyn() {
			scene.remove(dyn);
			disposeTree(dyn);
			dyn = new THREE.Group();
			scene.add(dyn);
			labels.forEach((l) => l.remove());
			labels = [];
		}

		function buildBand(k: Kind) {
			scene.remove(bandGroup);
			disposeTree(bandGroup);
			bandGroup = new THREE.Group();
			scene.add(bandGroup);
			const fn: SurfaceFn = (u, v, t) => t.set(...bandPoint(k, u, 2 * v - 1));
			bandGroup.add(
				glassMesh(surfaceGeometry(fn, 180, 8), {
					opacity: 0.32,
					tint: 'violet',
					tintMix: 0.2,
					grid: [36, 3],
					gridStrength: 0.14
				})
			);
			// ~24 thin blue fibres, drawn across the whole band for context
			for (let i = 0; i < 24; i++) {
				const s = i / 24;
				const a = new THREE.Vector3(...bandPoint(k, s, -1));
				const b = new THREE.Vector3(...bandPoint(k, s, 1));
				bandGroup.add(glowTube(new THREE.LineCurve3(a, b), { color: 'blue', radius: 0.013, segments: 1, intensity: 0.9, xray: 0.55, halo: false }));
			}
			builtKind = k;
		}

		function update(k: Kind, s0in: number, s1in: number) {
			if (builtKind !== k) buildBand(k);
			clearDyn();

			// when U is the whole circle, its "centre" no longer shows anywhere in
			// particular — so rotate the domain to park the seam (the one point that
			// matters) facing the camera instead of directly away from it
			const phase = isWholeCircle(L) ? FRONT_TURN - 0.5 : 0;
			const s0 = s0in + phase;
			const s1 = s1in + phase;

			// the teal arc U on the base circle
			dyn.add(glowTube(new ArcCurve(s0, s1), { color: 'teal', radius: 0.028, segments: 60, halo: false }));

			// the painted trivialization over U: gold (w = +1) to violet (w = −1)
			const violet = color('violet');
			const gold = color('gold');
			const fn: SurfaceFn = (u, v, t) => t.set(...bandPoint(k, s0 + u * (s1 - s0), 2 * v - 1));
			const geo = surfaceGeometry(fn, 140, 10);
			const uv = geo.attributes.uv;
			const cols = new Float32Array(uv.count * 3);
			for (let i = 0; i < uv.count; i++) {
				const w = 2 * uv.getY(i) - 1;
				const c = violet.clone().lerp(gold, (w + 1) / 2);
				cols.set([c.r, c.g, c.b], i * 3);
			}
			geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
			const mat = new THREE.MeshBasicMaterial({
				vertexColors: true,
				transparent: true,
				opacity: 0.92,
				side: THREE.DoubleSide,
				depthWrite: false,
				polygonOffset: true,
				polygonOffsetFactor: -4,
				polygonOffsetUnits: -4
			});
			const paint = new THREE.Mesh(geo, mat);
			paint.renderOrder = 4;
			dyn.add(paint);

			// label the two painted edges at the near end of U — colour alone
			// should not carry w = ±1 (skipped where the seam's own labels already do this)
			if (!hasSeam(k, L)) {
				const edgeS = whole ? s0 + 0.25 : s1;
				const goldEdge = new THREE.Vector3(...bandPoint(k, edgeS, 1));
				const violetEdge = new THREE.Vector3(...bandPoint(k, edgeS, -1));
				labels.push(label([goldEdge.x * 1.18, goldEdge.y + 0.18, goldEdge.z * 1.18], tex('w = +1'), { className: 'gold small' }));
				labels.push(label([violetEdge.x * 1.18, violetEdge.y - 0.18, violetEdge.z * 1.18], tex('w = -1'), { className: 'violet small' }));
			}

			// the seam: only the Möbius band, only when U is the whole circle
			if (hasSeam(k, L)) {
				const a = new THREE.Vector3(...bandPoint(k, s1, -1));
				const b = new THREE.Vector3(...bandPoint(k, s1, 1));
				dyn.add(glowTube(new THREE.LineCurve3(a, b), { color: 'rose', radius: 0.04, segments: 1, intensity: 1.5, xray: 0.9, haloScale: 4.5 }));
				labels.push(label([a.x * 1.55, a.y * 1.02, a.z * 1.55], tex('w = -1'), { className: 'rose' }));
				labels.push(label([b.x * 1.22, b.y * 1.22 + 0.22, b.z * 1.22], tex('w = +1'), { className: 'rose' }));
			}

			invalidate();
		}

		api = { update };
		update(kind, domain.s0, domain.s1);
		return {
			dispose() {
				api = null;
				stopFit();
			}
		};
	}

	$effect(() => {
		const k = kind;
		const { s0, s1 } = domain;
		api?.update(k, s0, s1);
	});
</script>

<div class="tb">
	<Scene3D
		{setup}
		height={420}
		controls={{ autoRotate: true, autoRotateSpeed: 0.3, minPolarAngle: 0.3, maxPolarAngle: 1.75 }}
		camera={{ position: [0.6, 1.5, 6.9], target: [0, -0.3, 0] }}
		animate
		label="A glass band around a circle — a cylinder or a Möbius band. Over a teal arc U the band is painted from gold at one edge to violet at the other; a rose line marks the seam where the painting meets itself reversed, which appears only on the Möbius band when U is the whole circle."
	/>
	<div class="readout" aria-live="polite">
		{#if !whole}
			<p class="ok"><TeX tex={String.raw`p^{-1}(U) \cong U \times [-1, 1]`} /> ✓</p>
		{:else if kind === 'cylinder'}
			<p class="ok">the whole band is S¹ × [−1, 1] — a product bundle ✓</p>
		{:else}
			<p class="bad">✗ once round, w ↦ −w: no consistent painting — locally a product, globally twisted</p>
		{/if}
	</div>
	<Controls>
		<Segmented
			bind:value={kind}
			options={[
				{ value: 'cylinder', label: 'Cylinder' },
				{ value: 'mobius', label: 'Möbius band' }
			]}
			label="Band"
		/>
		<div class="sl"><Slider bind:value={L} min={0.1} max={1} step={0.01} label="arc U length L (turns)" /></div>
	</Controls>
</div>

<style>
	.readout {
		margin: 0.2rem 1.3rem 0.9rem !important;
		text-align: center;
		font-size: 0.95rem;
		color: var(--ink-dim);
		min-height: 1.6em;
	}
	.readout p {
		margin: 0.15rem 0;
	}
	.readout .ok {
		color: var(--green);
	}
	.readout .bad {
		color: var(--rose);
	}
	.sl {
		flex: 1 1 14rem;
	}
</style>
