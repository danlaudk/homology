<script lang="ts">
	// Why ab ≃ ba on the torus. The gluing square on the left, the torus on the
	// right; a point (x, y) of the square lands at u = y (round the hole, b) and
	// v = x (round the tube, a). "Swap the order": the frame at stage t climbs
	// the left edge to height t, crosses the square, and climbs the rest of the
	// right edge, so at t = 0 it is ab and at t = 1 it is ba; on the torus a
	// copy of a rides once round b. Both ends sit at corners, which are x0, for
	// the whole film: a homotopy of loops with the basepoint held still.
	// "Shrink the commutator": the boundary aba⁻¹b⁻¹ of the square scaled
	// towards the corner x0. With the square punctured, both films get stuck.
	import { onMount } from 'svelte';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import { glowPoint } from '$lib/three/materials';
	import { torus, surfaceGeometry, surfaceNormal } from '$lib/three/surfaces';
	import { DynTube } from '$lib/three/dynTube';
	import { tex } from '$lib/katex/render';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import GluingSquare from '$lib/components/svg/GluingSquare.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { PauseIcon, PlayIcon, ResetIcon } from '$lib/icons';
	import { glass } from './glass';

	type Mode = 'swap' | 'shrink';
	type P = [number, number];
	type Seg = { from: P; to: P; color: 'gold' | 'teal' };

	let mode = $state<Mode>('swap');
	let t = $state(0);
	let punctured = $state(false);
	let playing = $state(false);
	let raf = 0;

	// the puncture: a small disk in the middle of the square. Both films reach
	// its rim at stage 0.4 (the crossing segment, or the shrinking square's top
	// edge, at height 0.6 or 0.4), and stop just short of it.
	const HR = 0.1;
	const T_STUCK = 0.5 - HR - 0.012;
	const stuck = $derived(punctured && t >= T_STUCK - 1e-6);
	$effect(() => {
		if (punctured && t > T_STUCK) t = T_STUCK;
	});

	/** the stage-t loop as segments in the square, in the order they are travelled */
	function segments(m: Mode, tv: number): Seg[] {
		if (m === 'swap')
			return [
				{ from: [0, 0], to: [0, tv], color: 'teal' },
				{ from: [0, tv], to: [1, tv], color: 'gold' },
				{ from: [1, tv], to: [1, 1], color: 'teal' }
			];
		const k = 1 - tv;
		return [
			{ from: [0, 0], to: [k, 0], color: 'gold' },
			{ from: [k, 0], to: [k, k], color: 'teal' },
			{ from: [k, k], to: [0, k], color: 'gold' },
			{ from: [0, k], to: [0, 0], color: 'teal' }
		];
	}
	const segs = $derived(segments(mode, t));
	const len = (s: Seg) => Math.hypot(s.to[0] - s.from[0], s.to[1] - s.from[1]);

	// ── the square (SVG) ──────────────────────────────────────────────
	const X0 = 56;
	const Y0 = 34;
	const SZ = 220;
	const sx = (x: number) => X0 + x * SZ;
	const sy = (y: number) => Y0 + (1 - y) * SZ;
	const swept = $derived.by(() => {
		if (mode === 'swap') return `M${sx(0)} ${sy(0)} H${sx(1)} V${sy(t)} H${sx(0)} Z`;
		const k = 1 - t;
		return `M${sx(0)} ${sy(0)} H${sx(1)} V${sy(1)} H${sx(0)} Z M${sx(0)} ${sy(0)} V${sy(k)} H${sx(k)} V${sy(0)} Z`;
	});

	// ── the torus (3D) ────────────────────────────────────────────────
	let api: { set(m: Mode, tv: number, punct: boolean): void } | null = null;
	const N = 160;

	function setup(ctx: SceneContext) {
		const { scene, THREE } = ctx;
		ctx.camera.near = 0.5;
		ctx.camera.far = 60;
		ctx.camera.updateProjectionMatrix();
		const f = torus(1.25, 0.55);
		const g = new THREE.Group();
		// basepoint (u = 0) at the front right; b then runs across the front
		g.rotation.set(0.78, -Math.PI / 4, 0);
		scene.add(g);
		g.add(glass(surfaceGeometry(f, 128, 48), { opacity: 0.8, grid: [36, 14], gridStrength: 0.3 }));

		const p = new THREE.Vector3();
		const n = new THREE.Vector3();
		const LIFT = -0.035;
		function put(tube: DynTube, path: (x: number) => P, closed = false) {
			const M = tube.samples;
			for (let i = 0; i < M; i++) {
				const [x, y] = path(closed ? i / M : i / (M - 1));
				const uu = ((y % 1) + 1) % 1;
				const vv = ((x % 1) + 1) % 1;
				f(uu, vv, p);
				surfaceNormal(f, Math.min(uu, 0.9998), Math.min(vv, 0.9998), n);
				p.addScaledVector(n, LIFT);
				tube.points.set([p.x, p.y, p.z], i * 3);
				tube.refs.set([n.x, n.y, n.z], i * 3);
			}
			tube.update(true);
		}
		const along = (s: Seg) => (x: number): P => [s.from[0] + (s.to[0] - s.from[0]) * x, s.from[1] + (s.to[1] - s.from[1]) * x];

		// faint references: a and b themselves, through x0
		const refA = new DynTube(N, { color: 'gold', closed: true, radius: 0.012, intensity: 0.35, halo: false });
		const refB = new DynTube(N, { color: 'teal', closed: true, radius: 0.012, intensity: 0.35, halo: false });
		put(refA, (x) => [x, 0], true);
		put(refB, (x) => [0, x], true);
		g.add(refA.group, refB.group);

		const tubes = {
			gold: [0, 1].map(() => new DynTube(N, { color: 'gold', radius: 0.03 })),
			teal: [0, 1].map(() => new DynTube(N, { color: 'teal', radius: 0.03 }))
		};
		for (const tb of [...tubes.gold, ...tubes.teal]) g.add(tb.group);

		const rim = new DynTube(N, { color: 'rose', closed: true, radius: 0.026 });
		put(rim, (x) => [0.5 + HR * Math.cos(2 * Math.PI * x), 0.5 + HR * Math.sin(2 * Math.PI * x)], true);
		g.add(rim.group);

		f(0, 0, p);
		surfaceNormal(f, 0, 0, n);
		p.addScaledVector(n, 2 * LIFT);
		g.add(glowPoint(p.clone(), { color: 'ivory', size: 0.07 }));
		g.updateMatrixWorld();
		const lblPos = p.clone().addScaledVector(n, -0.42).applyMatrix4(g.matrixWorld);
		ctx.label(lblPos, tex('x_0'), { className: 'small' });

		api = {
			set(m, tv, punct) {
				const used = { gold: 0, teal: 0 };
				for (const s of segments(m, tv)) {
					const tb = tubes[s.color][used[s.color]++];
					if (len(s) < 1e-3) {
						tb.visible = false;
						continue;
					}
					tb.visible = true;
					put(tb, along(s));
				}
				for (const c of ['gold', 'teal'] as const) for (let i = used[c]; i < 2; i++) tubes[c][i].visible = false;
				rim.visible = punct;
				ctx.invalidate();
			}
		};
		api.set(mode, t, punctured);
		return { dispose: () => (api = null) };
	}

	$effect(() => {
		const m = mode;
		const tv = t;
		const pu = punctured;
		api?.set(m, tv, pu);
	});

	// ── playing the film ──────────────────────────────────────────────
	const end = $derived(punctured ? T_STUCK : 1);
	const atEnd = $derived(t >= end - 1e-6);
	const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
	function stop() {
		cancelAnimationFrame(raf);
		playing = false;
	}
	function play() {
		if (playing) return stop();
		const from = atEnd ? 0 : t;
		const to = end;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			t = atEnd ? 0 : to;
			return;
		}
		if (atEnd) {
			t = 0;
		}
		playing = true;
		const start = performance.now();
		const dur = 3600 * Math.max(0.2, to - from);
		const tick = (now: number) => {
			const x = Math.min(1, (now - start) / dur);
			t = from + (to - from) * ease(x);
			if (x < 1) raf = requestAnimationFrame(tick);
			else playing = false;
		};
		raf = requestAnimationFrame(tick);
	}
	onMount(() => stop);

	let ww = $state(800);
	const narrow = $derived(ww < 620);
	const pct = $derived(Math.round(t * 100));
	const side = $derived((1 - t).toFixed(2));
</script>

<div class="wrap" class:narrow bind:clientWidth={ww}>
	<div class="panes">
		<div class="square">
			<Svg viewBox="0 0 330 300" maxHeight={narrow ? 300 : 340} label="The gluing square of the torus: bottom and top edges are the loop a, left and right edges are the loop b, and all four corners are the basepoint. A loop from the bottom-left corner to the top-right corner is drawn on it.">
				<GluingSquare preset="torus" x={X0} y={Y0} size={SZ} corners />
				<path d={swept} fill="rgba(164,147,255,0.16)" fill-rule="evenodd" />
				{#if mode === 'swap'}
					<!-- the target route, b then a -->
					<path d="M{sx(0)} {sy(0)} V{sy(1)} H{sx(1)}" fill="none" stroke="rgba(235,229,213,0.35)" stroke-width="1.4" stroke-dasharray="4 5" />
				{/if}
				{#if punctured}
					<circle cx={sx(0.5)} cy={sy(0.5)} r={HR * SZ} fill="#060912" stroke="var(--rose)" stroke-width="2" />
				{/if}
				{#each segs as s, k (k)}
					{#if len(s) > 1e-3}
						<line
							x1={sx(s.from[0])}
							y1={sy(s.from[1])}
							x2={sx(s.to[0])}
							y2={sy(s.to[1])}
							stroke={s.color === 'gold' ? 'var(--gold-bright)' : 'var(--teal)'}
							stroke-width="4"
							stroke-linecap="round"
							filter="url(#glow)"
						/>
						{#if len(s) > 0.12}
							{@const mx = sx((s.from[0] + s.to[0]) / 2)}
							{@const my = sy((s.from[1] + s.to[1]) / 2)}
							{@const dx = (s.to[0] - s.from[0]) / len(s)}
							{@const dy = -(s.to[1] - s.from[1]) / len(s)}
							<path
								d="M{mx - 8 * dx - 6 * dy} {my - 8 * dy + 6 * dx} L{mx + 4 * dx} {my + 4 * dy} L{mx - 8 * dx + 6 * dy} {my - 8 * dy - 6 * dx}"
								fill="none"
								stroke="#fbf6e8"
								stroke-width="2.2"
								stroke-linecap="round"
								stroke-linejoin="round"
							/>
						{/if}
					{/if}
				{/each}
				<!-- the ends of the loop, pinned at x0 -->
				<circle cx={sx(0)} cy={sy(0)} r="7" fill="#fbf6e8" stroke="#060912" stroke-width="1.6" />
				{#if mode === 'swap'}
					<circle cx={sx(1)} cy={sy(1)} r="7" fill="#fbf6e8" stroke="#060912" stroke-width="1.6" />
				{/if}
				<SvgTeX x={sx(0) - 20} y={sy(0) + 18} tex="x_0" size={14} w={30} h={22} color="var(--ink-dim)" />
				<SvgTeX x={sx(1) + 20} y={sy(1) - 16} tex="x_0" size={14} w={30} h={22} color="var(--ink-dim)" />
			</Svg>
		</div>
		<div class="torus">
			<Scene3D
				{setup}
				height={narrow ? 300 : 340}
				camera={{ position: [0, 0.6, 6.4], fov: 40 }}
				controls={{ autoRotate: false }}
				label="A torus with the same loop drawn on it: part of the way round the hole along b, once round the tube, then the rest of b, all starting and ending at the basepoint."
			/>
		</div>
	</div>

	<p class="readout ui" aria-live="polite">
		{#if stuck}
			<span class="stuck">Stuck.</span> The next frame would cross the puncture, and every frame must be a loop in the space. This
			film cannot go on.
		{:else if mode === 'swap'}
			{#if t < 0.005}
				Stage <b class="nums">t = 0</b>: first <span class="a">a</span> along the bottom, then <span class="b">b</span> up the right
				edge. This is the loop <b><span class="a">a</span><span class="b">b</span></b>.
			{:else if t > 0.995}
				Stage <b class="nums">t = 1</b>: first <span class="b">b</span> up the left edge, then <span class="a">a</span> along the top.
				This is the loop <b><span class="b">b</span><span class="a">a</span></b>, and both ends never left x₀.
			{:else}
				Stage <b class="nums">t = {t.toFixed(2)}</b>: go {pct}% of the way round <span class="b">b</span>, once round the tube (a copy
				of <span class="a">a</span>), then the rest of <span class="b">b</span>. Both ends stay at x₀.
			{/if}
		{:else if t < 0.005}
			Stage <b class="nums">t = 0</b>: the whole boundary, <span class="a">a</span>, <span class="b">b</span>,
			<span class="a">a</span> backwards, <span class="b">b</span> backwards: the loop
			<b><span class="a">a</span><span class="b">b</span><span class="a">a</span>⁻¹<span class="b">b</span>⁻¹</b>.
		{:else if t > 0.995}
			Stage <b class="nums">t = 1</b>: the constant loop at x₀. The commutator has shrunk to nothing, with x₀ held still.
		{:else}
			Stage <b class="nums">t = {t.toFixed(2)}</b>: the same four moves round a square of side
			<span class="nums">{side}</span>, still starting and ending at the corner x₀.
		{/if}
	</p>

	<Controls>
		<Segmented
			bind:value={mode}
			onchange={() => {
				stop();
				t = 0;
			}}
			options={[
				{ value: 'swap', label: 'Swap the order' },
				{ value: 'shrink', label: 'Shrink the commutator' }
			]}
			label="Which film"
		/>
		<Slider bind:value={t} min={0} max={1} step={0.01} label="Stage t" oninput={stop} />
		<Toggle bind:checked={punctured} label="Puncture the square" />
		<Button variant="gold" icon={playing ? PauseIcon : atEnd ? ResetIcon : PlayIcon} onclick={play}
			>{playing ? 'Pause' : atEnd ? 'Again' : 'Run the film'}</Button
		>
	</Controls>
</div>

<style>
	.panes {
		display: grid;
		grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
		align-items: center;
		gap: 0.5rem;
	}
	.narrow .panes {
		grid-template-columns: minmax(0, 1fr);
	}
	.readout {
		margin: 0;
		padding: 0.3rem 1.25rem 0.8rem;
		min-height: 2.6rem;
		font-size: 0.84rem;
		line-height: 1.55;
		color: var(--ink-dim);
	}
	.readout b {
		color: var(--ink-bright);
		font-weight: 600;
	}
	.a {
		color: var(--gold-bright);
	}
	.b {
		color: var(--teal);
	}
	.stuck {
		color: var(--rose);
		font-weight: 600;
	}
	.wrap :global(.lbl3d.small) {
		color: var(--ink-dim);
	}
</style>
