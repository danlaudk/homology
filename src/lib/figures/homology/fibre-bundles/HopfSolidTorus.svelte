<script lang="ts">
	// Figure 3.7.8: the Hopf fibration S³ → S² is locally a product. Fibres over
	// a small cap U of the base sphere fill a solid torus p⁻¹(U) ≅ U × S¹; grow
	// the cap until only a point is left out, and what remains over that point
	// is the core of a second solid torus — S³ is the union of the two.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { glowTube, glassMesh, disposeTree } from '$lib/three/materials';
	import { surfaceGeometry } from '$lib/three/surfaces';
	import { fibreCurve, fibrePoint, basePoint, capBoundaryPoint, antipode, clamp3 } from './hopf';
	import type * as THREE_NS from 'three';

	let rho = $state(0.6); // cap radius, radians
	let thetaB = $state(Math.PI / 2); // centre latitude of the cap

	const SCALE = 0.95;
	const MAXR = 6;
	const BOUNDARY_N = 20;

	const phiB = 0; // longitude fixed, as in the spec
	const antip = $derived(antipode(thetaB, phiB));

	let api: { rebuild(rho: number, thetaB: number): void } | null = null;

	function setup({ THREE, scene, invalidate }: SceneContext) {
		const curveOf = (theta: number, phi: number) => fibreCurve(THREE, theta, phi, SCALE, MAXR);

		let group = new THREE.Group();
		scene.add(group);

		function rebuild(rhoV: number, thetaBV: number) {
			scene.remove(group);
			disposeTree(group);
			group = new THREE.Group();

			const [thetaA, phiA] = antipode(thetaBV, phiB);

			// gold fibre over the centre b
			group.add(glowTube(curveOf(thetaBV, phiB), { color: 'gold', radius: 0.03, closed: true, segments: 220, haloScale: 3 }));

			// teal fibres over the boundary circle of the cap
			for (let j = 0; j < BOUNDARY_N; j++) {
				const alpha = (2 * Math.PI * j) / BOUNDARY_N;
				const [theta, phi] = capBoundaryPoint(thetaBV, phiB, rhoV, alpha);
				group.add(
					glowTube(curveOf(theta, phi), {
						color: 'teal',
						radius: 0.01,
						closed: true,
						halo: false,
						segments: 150,
						radialSegments: 6,
						intensity: 0.8
					})
				);
			}

			// rose fibre over the antipode −b, added (and drawn) last: as ρ → π the
			// cap's boundary circle shrinks onto −b, so the teal fibres crowd right
			// up against this one and would bury it: keep it always on top (it is
			// the figure's second key curve, the core of the second solid torus)
			const rose = glowTube(curveOf(thetaA, phiA), { color: 'rose', radius: 0.03, closed: true, segments: 220, haloScale: 3 });
			rose.traverse((o) => {
				const m = (o as THREE_NS.Mesh).material as THREE_NS.Material | undefined;
				if (m) {
					m.depthTest = false;
					o.renderOrder = 20;
				}
			});
			group.add(rose);

			// the faint torus in S³ that the boundary fibres fill
			const torusFn = (u: number, v: number, t: THREE_NS.Vector3) => {
				const [theta, phi] = capBoundaryPoint(thetaBV, phiB, rhoV, 2 * Math.PI * u);
				const [x, y, z] = fibrePoint(theta, phi, 2 * Math.PI * v);
				const [cx, cy, cz] = clamp3([x * SCALE, z * SCALE, y * SCALE], MAXR);
				t.set(cx, cy, cz);
			};
			// 'all' (no opaque depth pre-pass): as ρ grows this shell can wrap around
			// and enclose the rose core fibre, and a 'nearest'-layer pre-pass would
			// then hide it behind the shell's near side
			group.add(
				glassMesh(surfaceGeometry(torusFn, 72, 36), {
					opacity: 0.08,
					grid: [24, 12],
					gridStrength: 0.1,
					rim: 0.3,
					film: 1.1,
					hue: 0.47,
					layers: 'all'
				})
			);

			scene.add(group);
			invalidate();
		}
		api = { rebuild };
		rebuild(rho, thetaB);
		return {
			dispose() {
				api = null;
			}
		};
	}

	$effect(() => {
		const r = rho;
		const t = thetaB;
		api?.rebuild(r, t);
	});

	// base-sphere inset (small orthographic projection, like horizons/HopfFibration)
	const R = 42;
	function project(theta: number, phi: number) {
		const [x, y, z] = basePoint(theta, phi);
		const tilt = 0.45;
		const Y = z * Math.cos(tilt) + y * Math.sin(tilt);
		const towards = z * Math.sin(tilt) - y * Math.cos(tilt);
		return { x: 54 + R * x, y: 52 - R * Y, front: towards > -0.08 };
	}
	const capDots = $derived(
		Array.from({ length: 40 }, (_, j) => {
			const alpha = (2 * Math.PI * j) / 40;
			const [theta, phi] = capBoundaryPoint(thetaB, phiB, rho, alpha);
			return project(theta, phi);
		})
	);
	const bDot = $derived(project(thetaB, phiB));
	const antiDot = $derived(project(...antip));
	const capPath = $derived(capDots.map((d) => `${d.x.toFixed(1)},${d.y.toFixed(1)}`).join(' '));

	const nearlyWhole = $derived(rho >= Math.PI - 0.1);
</script>

<div class="hopf">
	<Scene3D
		{setup}
		height={440}
		animate
		camera={{ position: [0, 4.2, 6.6], fov: 38 }}
		controls={{ autoRotate: true, autoRotateSpeed: 0.5, zoom: true, minDistance: 3.5, maxDistance: 16 }}
		label="The Hopf bundle over a cap of the 2-sphere: the gold fibre over the cap's centre, teal fibres over its boundary filling a solid torus, and the rose fibre over the antipodal point"
	>
		<div class="inset" aria-hidden="true">
			<svg viewBox="0 0 108 112" width="108" height="112">
				<circle cx="54" cy="52" r={R} class="sph" />
				<ellipse cx="54" cy="52" rx={R} ry={R * 0.43} class="eq" />
				<polygon points={capPath} class="cap" />
				<circle cx={bDot.x} cy={bDot.y} r="4" fill="#f2d08f" stroke="#0b1122" stroke-width="1" opacity={bDot.front ? 1 : 0.4} />
				<circle cx={antiDot.x} cy={antiDot.y} r="4" fill="#e78fa8" stroke="#0b1122" stroke-width="1" opacity={antiDot.front ? 1 : 0.4} />
				<text x="54" y="108" text-anchor="middle" class="caplbl">the base S²</text>
			</svg>
		</div>
	</Scene3D>
	<Controls>
		<Slider bind:value={rho} min={0.1} max={Math.PI - 0.05} step={0.01} label="cap radius ρ" format={(v) => v.toFixed(2)} />
		<Slider bind:value={thetaB} min={0} max={Math.PI} step={0.01} label="centre latitude θ_b" format={(v) => v.toFixed(2)} />
	</Controls>
	<div class="readout ui" aria-live="polite">
		{#if !nearlyWhole}
			<div class="line green">
				<TeX tex={String.raw`p^{-1}(U) \cong U \times S^1`} /> <span class="note">— a solid torus (ρ = {rho.toFixed(2)})</span>
			</div>
		{:else}
			<div class="line green">
				<span class="note"
					>U is the sphere minus a small disc around −b: still a solid torus. What is left over, around the rose fibre, is a
					second solid torus.</span
				>
			</div>
		{/if}
		<div class="line">
			<span class="note">the gold and rose fibres link once — <TeX tex={String.raw`\mathrm{lk} = \pm 1`} /></span>
		</div>
	</div>
</div>

<style>
	.hopf {
		position: relative;
	}
	.inset {
		position: absolute;
		right: 0.8rem;
		top: 0.6rem;
		padding: 0.3rem;
		border-radius: 12px;
		background: rgba(6, 10, 20, 0.55);
		border: 1px solid var(--line-faint);
		backdrop-filter: blur(4px);
		pointer-events: none !important;
	}
	.sph {
		fill: rgba(116, 169, 255, 0.08);
		stroke: rgba(191, 228, 255, 0.4);
		stroke-width: 1;
	}
	.eq {
		fill: none;
		stroke: rgba(191, 228, 255, 0.2);
		stroke-dasharray: 2 3;
	}
	.cap {
		fill: rgba(95, 214, 207, 0.28);
		stroke: rgba(95, 214, 207, 0.75);
		stroke-width: 1;
	}
	.caplbl {
		font-family: var(--font-ui);
		font-size: 10.5px;
		fill: var(--ink-faint);
		letter-spacing: 0.05em;
	}
	.readout {
		display: grid;
		gap: 0.3rem;
		padding: 0.4rem 1.2rem 0.8rem;
		font-size: 0.84rem;
		color: var(--ink-dim);
	}
	.line {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.2rem 0.6rem;
		font-size: 1rem;
		color: var(--ink-bright);
	}
	.line.green {
		color: var(--green);
	}
	.note {
		font-size: 0.84rem;
		color: var(--ink-dim);
	}
</style>
