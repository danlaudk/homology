<script lang="ts">
	// The condition z_i ≠ z_j, seen inside the configuration space. For two
	// points the space is described by their difference (plus a free choice of
	// centre), so it can be drawn. On the real line the difference cannot pass
	// 0: the space falls into two pieces and the order of the points never
	// changes. In the plane 0 is an isolated hole: the difference can walk
	// round it, and the number of turns counts.
	import { onMount } from 'svelte';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Handle from '$lib/components/svg/Handle.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { PauseIcon, PlayIcon } from '$lib/icons';
	import { difference, dist, winding, type Pt } from '$lib/braids/config';
	import { LABEL_CSS, pathD } from './draw';

	type Z = [Pt, Pt];
	/** the difference line and disc are drawn at half the scale of the configuration: |x₁ − x₂|, |z₁ − z₂| ≤ 3 */
	const LIM = 1.5;
	/** two points in the plane may not come closer than this: the difference may not reach 0 */
	const APART = 0.4;
	const APART_LINE = 0.5;
	const uid = $props.id();

	// two compositions of the same drawing: side by side when the plate is wide, stacked on a phone
	const WIDE = {
		W: 680,
		H: 486,
		lineA: { x0: 36, x1: 300, y: 82, S: 66 },
		lineB: { x0: 366, x1: 654, cx: 510, y: 82, S: 36 },
		discA: { cx: 168, cy: 308, r: LIM * 60, S: 60 },
		discB: { cx: 510, cy: 308, r: 3 * 50, S: 50 }
	};
	const NARROW = {
		W: 360,
		H: 730,
		lineA: { x0: 20, x1: 340, y: 52, S: 80 },
		lineB: { x0: 20, x1: 340, cx: 180, y: 168, S: 40 },
		discA: { cx: 180, cy: 298, r: LIM * 48, S: 48 },
		discB: { cx: 180, cy: 556, r: 3 * 50, S: 50 }
	};
	let width = $state(800);
	const wide = $derived(width >= 600);
	const G = $derived(wide ? WIDE : NARROW);

	// ── the line ─────────────────────────────────────────────────────────────
	let order = $state<'lt' | 'gt'>('lt');
	let x = $state<[number, number]>([-0.9, 0.8]);
	const dx = $derived(x[0] - x[1]);
	const lineX = (v: number) => G.lineA.x0 + (G.lineA.x1 - G.lineA.x0) * ((v + 2) / 4);
	const diffX = (v: number) => G.lineB.x0 + (G.lineB.x1 - G.lineB.x0) * ((v + 4) / 8);
	function setOrder(o: 'lt' | 'gt') {
		order = o;
		x = o === 'lt' ? [-0.9, 0.8] : [0.8, -0.9];
	}
	/** along the line, and never past the other point */
	function moveX(i: 0 | 1, px: number) {
		const v = Math.max(-2, Math.min(2, ((px - G.lineA.x0) / (G.lineA.x1 - G.lineA.x0)) * 4 - 2));
		const other = x[1 - i];
		x[i] = order === 'lt' ? (i === 0 ? Math.min(v, other - APART_LINE) : Math.max(v, other + APART_LINE)) : i === 0 ? Math.max(v, other + APART_LINE) : Math.min(v, other - APART_LINE);
	}

	// ── the plane ────────────────────────────────────────────────────────────
	let z = $state<Z>([
		[-0.75, 0.3],
		[0.7, -0.25]
	]);
	const w = $derived(difference(z[0], z[1]));
	/** the path the difference has taken, in units of the difference disc */
	let trail = $state<Pt[]>([]);
	// the turns the difference has made round 0 so far (fractional while it is on its way)
	const turns = $derived.by(() => {
		const v = winding([...trail, w], [0, 0]);
		return Number.isFinite(v) ? v : 0;
	});
	const planePx = (p: Pt): Pt => [G.discA.cx + G.discA.S * p[0], G.discA.cy - G.discA.S * p[1]];
	const diffPx = (p: Pt): Pt => [G.discB.cx + G.discB.S * p[0], G.discB.cy - G.discB.S * p[1]];
	/** back to plane units: inside the disc, and not on top of the other point */
	function fromPlanePx(px: Pt, i: 0 | 1): [number, number] {
		let u = (px[0] - G.discA.cx) / G.discA.S;
		let v = (G.discA.cy - px[1]) / G.discA.S;
		const r = Math.hypot(u, v);
		if (r > LIM) {
			u *= LIM / r;
			v *= LIM / r;
		}
		const other = z[1 - i];
		const d = Math.hypot(u - other[0], v - other[1]);
		if (d < APART) {
			// slide along the circle round the other point instead of into it
			const k = APART / (d || 1e-9);
			u = other[0] + (u - other[0]) * k;
			v = other[1] + (v - other[1]) * k;
		}
		return [u, v];
	}
	function remember(q: Pt) {
		const last = trail[trail.length - 1];
		if (!last || Math.hypot(last[0] - q[0], last[1] - q[1]) > 0.02) trail = [...trail.slice(-399), q];
	}
	function moveZ(i: 0 | 1, px: Pt) {
		stop();
		z[i] = fromPlanePx(px, i);
		remember(difference(z[0], z[1]));
	}
	const nudgeZ = (i: 0 | 1, dx: number, dy: number) => {
		const q = planePx(z[i]);
		moveZ(i, [q[0] + dx, q[1] + dy]);
	};

	// once round: the second point travels a full circle round the first
	let playing = $state(false);
	let raf = 0;
	let timer: ReturnType<typeof setTimeout> | undefined;
	function stop() {
		cancelAnimationFrame(raf);
		clearTimeout(timer);
		playing = false;
	}
	function play() {
		if (playing) return stop();
		const c = z[0];
		const th0 = Math.atan2(z[1][1] - c[1], z[1][0] - c[0]);
		const rho = Math.max(APART, Math.hypot(z[1][0] - c[0], z[1][1] - c[1]));
		/** the configuration when the circle is s-th part travelled (at rest at both ends) */
		const at = (s: number): Z => {
			const e = s * s * s * (10 + s * (6 * s - 15));
			const th = th0 + 2 * Math.PI * e;
			return [c, [c[0] + rho * Math.cos(th), c[1] + rho * Math.sin(th)]];
		};
		// the trail is filled in a step at a time, so it comes out whole whatever the frame rate
		let filled = 0;
		const advance = (s: number) => {
			for (let u = filled + 1 / 240; u < s; u += 1 / 240) remember(difference(...at(u)));
			filled = Math.max(filled, s - 1 / 240);
			z = at(s);
			remember(difference(z[0], z[1]));
		};
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			advance(1);
			return;
		}
		playing = true;
		const t0 = performance.now();
		const dur = 3600;
		const tick = (now: number) => {
			const s = Math.min(1, (now - t0) / dur);
			advance(s);
			if (s < 1) raf = requestAnimationFrame(tick);
			else stop();
		};
		raf = requestAnimationFrame(tick);
		// a tab in the background gets no animation frames: the end must arrive all the same
		timer = setTimeout(() => {
			advance(1);
			stop();
		}, dur + 120);
	}
	onMount(stop);

	const clearTrail = () => (trail = []);

	const fmtTurns = (v: number) => `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(2)}`;
</script>

<div class="cl" bind:clientWidth={width}>
	<Svg viewBox="0 0 {G.W} {G.H}" maxHeight={560} label="Two points on a line and two points in the plane, each draggable, with their difference drawn beside them: on the line it cannot pass 0, in the plane it can travel round 0.">
		<defs>
			<pattern id="{uid}-grid" width={G.discA.S / 2} height={G.discA.S / 2} patternUnits="userSpaceOnUse" x={G.discA.cx} y={G.discA.cy}>
				<path d="M {G.discA.S / 2} 0 L 0 0 0 {G.discA.S / 2}" fill="none" stroke="rgba(160,180,255,0.09)" stroke-width="1" />
			</pattern>
			<pattern id="{uid}-grid2" width={G.discB.S / 2} height={G.discB.S / 2} patternUnits="userSpaceOnUse" x={G.discB.cx} y={G.discB.cy}>
				<path d="M {G.discB.S / 2} 0 L 0 0 0 {G.discB.S / 2}" fill="none" stroke="rgba(160,180,255,0.09)" stroke-width="1" />
			</pattern>
		</defs>

		<!-- ── the real line ── -->
		<SvgTeX x={wide ? 36 : 20} y={wide ? 38 : 22} tex={String.raw`\text{two points on the line: } (x_1, x_2)`} size={13} color="var(--ink-dim)" w={300} h={22} anchor="start" />
		<line x1={G.lineA.x0} x2={G.lineA.x1} y1={G.lineA.y} y2={G.lineA.y} stroke="rgba(235,229,213,0.4)" marker-end="url(#arrow-dim)" />
		{#each [-2, -1, 0, 1, 2] as t (t)}
			<line x1={lineX(t)} x2={lineX(t)} y1={G.lineA.y - 4} y2={G.lineA.y + 4} stroke="rgba(235,229,213,0.3)" />
		{/each}
		{#each x as v, i (i)}
			<Handle
				x={lineX(v)}
				y={G.lineA.y}
				r={11}
				color={LABEL_CSS[i]}
				label="The point x_{i + 1} on the line: drag it sideways, or use the arrow keys"
				valuetext={`x_${i + 1} = ${v.toFixed(2)}`}
				ondrag={(px) => moveX(i as 0 | 1, px[0])}
				onkey={(dk) => moveX(i as 0 | 1, lineX(x[i]) + dk)}
			/>
			<circle cx={lineX(v)} cy={G.lineA.y} r="7.5" fill="#0b1120" pointer-events="none" />
			<text x={lineX(v)} y={G.lineA.y + 4} text-anchor="middle" class="lbl" fill={LABEL_CSS[i]} pointer-events="none">{i + 1}</text>
			<SvgTeX x={lineX(v)} y={G.lineA.y + 28} tex={`x_{${i + 1}}`} size={13} color={LABEL_CSS[i]} w={40} h={20} />
		{/each}

		<!-- the difference on the line: 0 is missing, so there are two pieces -->
		{#if wide}
			<line x1={312} x2={352} y1={G.lineA.y} y2={G.lineA.y} stroke="var(--blue)" stroke-width="1.6" marker-end="url(#arrow-blue)" />
			<SvgTeX x={332} y={G.lineA.y - 16} tex="x_1 - x_2" size={13} color="var(--blue)" w={60} h={20} />
			<SvgTeX x={366} y={38} tex={String.raw`\text{their difference } x_1 - x_2 \text{, which may not be } 0`} size={13} color="var(--ink-dim)" w={320} h={22} anchor="start" />
		{:else}
			<line x1={180} x2={180} y1={82} y2={118} stroke="var(--blue)" stroke-width="1.6" marker-end="url(#arrow-blue)" />
			<SvgTeX x={196} y={100} tex={String.raw`x_1 - x_2\text{, which may not be } 0`} size={12} color="var(--blue)" w={200} h={20} anchor="start" />
		{/if}
		<line x1={G.lineB.x0} x2={G.lineB.cx - 10} y1={G.lineB.y} y2={G.lineB.y} stroke="rgba(235,229,213,0.4)" />
		<line x1={G.lineB.cx + 10} x2={G.lineB.x1} y1={G.lineB.y} y2={G.lineB.y} stroke="rgba(235,229,213,0.4)" marker-end="url(#arrow-dim)" />
		{#each [-4, -3, -2, -1, 1, 2, 3, 4] as t (t)}
			<line x1={diffX(t)} x2={diffX(t)} y1={G.lineB.y - 4} y2={G.lineB.y + 4} stroke="rgba(235,229,213,0.3)" />
		{/each}
		<circle cx={G.lineB.cx} cy={G.lineB.y} r="9" fill="rgba(242,141,182,0.18)" />
		<circle cx={G.lineB.cx} cy={G.lineB.y} r="4.5" fill="#04060c" stroke="var(--rose)" stroke-width="2" />
		<SvgTeX x={G.lineB.cx} y={G.lineB.y - 20} tex="0" size={13} color="var(--rose)" w={20} h={18} />
		<SvgTeX x={G.lineB.x0 + 2} y={G.lineB.y + 24} tex="x_1 < x_2" size={12} color="var(--ink-faint)" w={80} h={18} anchor="start" />
		<SvgTeX x={G.lineB.x1 - 2} y={G.lineB.y + 24} tex="x_1 > x_2" size={12} color="var(--ink-faint)" w={80} h={18} anchor="end" />
		<circle cx={diffX(dx)} cy={G.lineB.y} r="7" fill="#0b1120" stroke="var(--gold-bright)" stroke-width="2.5" filter="url(#glow)" />
		<SvgTeX x={diffX(dx)} y={G.lineB.y - 20} tex={`${dx.toFixed(2)}`} size={12} color="var(--gold-bright)" w={60} h={18} />

		<!-- ── the plane ── -->
		<SvgTeX x={20} y={wide ? 204 : 216} tex={String.raw`\text{two points in the plane: } (z_1, z_2)`} size={13} color="var(--ink-dim)" w={300} h={22} anchor="start" />
		<circle cx={G.discA.cx} cy={G.discA.cy} r={G.discA.r} fill="url(#{uid}-grid)" stroke="rgba(160,180,255,0.24)" />
		<!-- the difference as an arrow, from z₂ to z₁ -->
		{@const a = planePx(z[0])}
		{@const b = planePx(z[1])}
		{@const L = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1}
		<line x1={b[0]} x2={a[0] - ((a[0] - b[0]) / L) * 15} y1={b[1]} y2={a[1] - ((a[1] - b[1]) / L) * 15} stroke="var(--blue)" stroke-width="1.8" marker-end="url(#arrow-blue)" />
		{#each z as p, i (i)}
			{@const q = planePx(p)}
			<Handle
				x={q[0]}
				y={q[1]}
				r={11}
				color={LABEL_CSS[i]}
				label="The point z_{i + 1} in the plane: drag it, or use the arrow keys"
				valuetext={`z_${i + 1} at (${p[0].toFixed(2)}, ${p[1].toFixed(2)})`}
				ondrag={(px) => moveZ(i as 0 | 1, px)}
				onkey={(dkx, dky) => nudgeZ(i as 0 | 1, dkx, dky)}
			/>
			<circle cx={q[0]} cy={q[1]} r="7.5" fill="#0b1120" pointer-events="none" />
			<text x={q[0]} y={q[1] + 4} text-anchor="middle" class="lbl" fill={LABEL_CSS[i]} pointer-events="none">{i + 1}</text>
		{/each}
		<SvgTeX x={G.discA.cx + G.discA.r - 8} y={G.discA.cy + G.discA.r - 6} tex={String.raw`\mathbb{C}`} size={15} color="var(--ink-dim)" w={26} h={20} />

		{#if wide}
			<line x1={262} x2={352} y1={G.discA.cy} y2={G.discA.cy} stroke="var(--blue)" stroke-width="1.6" marker-end="url(#arrow-blue)" />
			<SvgTeX x={307} y={G.discA.cy - 16} tex="z_1 - z_2" size={13} color="var(--blue)" w={60} h={20} />
			<SvgTeX x={356} y={142} tex={String.raw`\text{their difference } z_1 - z_2 \text{, which may not be } 0`} size={13} color="var(--ink-dim)" w={330} h={22} anchor="start" />
		{:else}
			<line x1={180} x2={180} y1={378} y2={400} stroke="var(--blue)" stroke-width="1.6" marker-end="url(#arrow-blue)" />
			<SvgTeX x={196} y={392} tex="z_1 - z_2" size={13} color="var(--blue)" w={60} h={20} anchor="start" />
		{/if}
		<!-- the difference in the plane: 0 is a hole -->
		<circle cx={G.discB.cx} cy={G.discB.cy} r={G.discB.r} fill="url(#{uid}-grid2)" stroke="rgba(160,180,255,0.24)" />
		<line x1={G.discB.cx - G.discB.r} x2={G.discB.cx + G.discB.r} y1={G.discB.cy} y2={G.discB.cy} stroke="rgba(235,229,213,0.16)" />
		<line x1={G.discB.cx} x2={G.discB.cx} y1={G.discB.cy - G.discB.r} y2={G.discB.cy + G.discB.r} stroke="rgba(235,229,213,0.16)" />
		<path d={pathD(trail.map(diffPx))} fill="none" stroke="var(--gold-bright)" stroke-width="2.2" stroke-linejoin="round" stroke-opacity="0.9" />
		{@const wp = diffPx(w)}
		{@const L2 = Math.hypot(wp[0] - G.discB.cx, wp[1] - G.discB.cy) || 1}
		<line x1={G.discB.cx} x2={wp[0] - ((wp[0] - G.discB.cx) / L2) * 14} y1={G.discB.cy} y2={wp[1] - ((wp[1] - G.discB.cy) / L2) * 14} stroke="var(--blue)" stroke-width="1.6" marker-end="url(#arrow-blue)" />
		<circle cx={G.discB.cx} cy={G.discB.cy} r="18" fill="rgba(242,141,182,0.12)" />
		<circle cx={G.discB.cx} cy={G.discB.cy} r="7" fill="#04060c" stroke="var(--rose)" stroke-width="2" />
		<SvgTeX x={G.discB.cx} y={G.discB.cy + 24} tex={String.raw`0\;\; (z_1 = z_2)`} size={13} color="var(--rose)" w={120} h={18} />
		<circle cx={wp[0]} cy={wp[1]} r="7" fill="#0b1120" stroke="var(--gold-bright)" stroke-width="2.5" filter="url(#glow)" />
	</Svg>

	<div class="read ui" aria-live="polite">
		<span class="row">On the line <TeX tex={`x_1 - x_2 = ${dx.toFixed(2)} ${order === 'lt' ? '<' : '>'} 0`} /> <span class="dim">always: the order of the two points can never change</span></span>
		<span class="row">In the plane <TeX tex={`z_1 - z_2`} /> has gone <strong class="nums">{fmtTurns(turns)}</strong> <span>turns round 0</span></span>
	</div>

	<Controls>
		<Button variant="gold" icon={playing ? PauseIcon : PlayIcon} onclick={play}>{playing ? 'Pause' : 'Once round'}</Button>
		<Button onclick={clearTrail} disabled={!trail.length}>Clear the trail</Button>
		<Segmented
			value={order}
			label="Order on the line"
			onchange={(v) => v && setOrder(v)}
			options={[
				{ value: 'lt', label: 'start with x₁ < x₂' },
				{ value: 'gt', label: 'start with x₁ > x₂' }
			]}
		/>
	</Controls>
</div>

<style>
	.cl {
		display: grid;
	}
	.lbl {
		font-family: var(--font-ui);
		font-size: 12px;
		font-weight: 650;
	}
	.read {
		display: grid;
		gap: 0.25rem;
		padding: 0.4rem 1.25rem 0.7rem;
		font-size: 0.86rem;
		color: var(--ink-dim);
	}
	.read strong {
		margin-left: 0.3rem;
		color: var(--gold-bright);
	}
	.dim {
		color: var(--ink-faint);
	}
</style>
