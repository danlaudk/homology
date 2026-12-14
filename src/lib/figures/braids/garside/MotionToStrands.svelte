<script lang="ts">
	// Figure B1.1: the same motion of three points, first as paths in the
	// plane (with a vertical wobble standing in for "nearer/farther", per
	// the book's convention), then as strands with time running down the
	// page. Both realise the braid word σ₁σ₂.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import { strandPieces, type Strand } from './braidGeom';

	const COLORS = ['var(--gold-bright)', 'var(--teal)', 'var(--violet)'];
	const NAMES = ['gold', 'teal', 'violet'];

	// ── left panel: three trajectories in the plane ──────────────────────
	const colW = 70;
	const x0 = 46;
	const baseline = 108;
	const amp = 34;
	const BREAKS = [0, 1 / 3, 2 / 3, 1];

	// each point's column at the four breakpoints, and the "wobble" sign per
	// segment (+1 dips down/nearer/over, -1 dips up/farther/under, 0 = no crossing there)
	const SCHEDULE: { cols: number[]; bump: number[] }[] = [
		{ cols: [0, 1, 1, 2], bump: [-1, 0, -1] }, // point 1: under both crossings
		{ cols: [1, 0, 0, 0], bump: [1, 0, 0] }, // point 2: over the first crossing, then still
		{ cols: [2, 2, 2, 1], bump: [0, 0, 1] } // point 3: still, then over the second crossing
	];

	function segOf(t: number): { seg: number; local: number } {
		for (let s = 0; s < 3; s++) {
			if (t <= BREAKS[s + 1] + 1e-9) {
				const span = BREAKS[s + 1] - BREAKS[s];
				return { seg: s, local: span > 0 ? (t - BREAKS[s]) / span : 0 };
			}
		}
		return { seg: 2, local: 1 };
	}

	function posOf(p: number, t: number): [number, number] {
		const { cols, bump } = SCHEDULE[p];
		const { seg, local } = segOf(t);
		const col = cols[seg] + (cols[seg + 1] - cols[seg]) * local;
		const y = baseline + bump[seg] * amp * Math.sin(Math.PI * local);
		return [x0 + col * colW, y];
	}

	const SAMPLES = 48;
	function trajD(p: number): string {
		let d = '';
		for (let k = 0; k <= SAMPLES; k++) {
			const t = k / SAMPLES;
			const [x, y] = posOf(p, t);
			d += (k === 0 ? 'M' : 'L') + x.toFixed(2) + ' ' + y.toFixed(2);
		}
		return d;
	}

	const ghostTs = [0, 1 / 3, 2 / 3, 1];

	// a short arrow stub centred on each moving segment, pointing the way the
	// point travels, so the direction of motion reads at a glance
	function midArrows(p: number): string[] {
		const { cols } = SCHEDULE[p];
		const out: string[] = [];
		for (let s = 0; s < 3; s++) {
			if (cols[s] === cols[s + 1]) continue;
			const mid = BREAKS[s] + (BREAKS[s + 1] - BREAKS[s]) * 0.5;
			const half = (BREAKS[s + 1] - BREAKS[s]) * 0.08;
			const [xa, ya] = posOf(p, mid - half);
			const [xb, yb] = posOf(p, mid + half);
			out.push(`M${xa.toFixed(2)} ${ya.toFixed(2)}L${xb.toFixed(2)} ${yb.toFixed(2)}`);
		}
		return out;
	}

	// ── right panel: the same motion as strands, time running down ──────
	const rColW = 72;
	const rRowH = 58;
	const rx0 = 430;
	const ry0 = 28;
	const STRANDS: Strand[] = [
		{ start: 0, x: [0, 1, 1, 2], under: [0, 2] },
		{ start: 1, x: [1, 0, 0, 0], under: [] },
		{ start: 2, x: [2, 2, 2, 1], under: [] }
	];
	const rightWidth = 2 * rColW;
</script>

<Svg viewBox="0 0 700 250" maxHeight={340} label="A motion of three points in the plane, redrawn as three strands with time running downward">
	<!-- left panel: the plane -->
	<rect x="14" y="14" width="300" height="200" rx="10" fill="rgba(255,255,255,0.025)" stroke="var(--line)" />
	<SvgTeX x={70} y={30} tex="\mathbb C" size={14} color="var(--ink-faint)" w={60} anchor="start" />
	<line x1="36" y1={baseline} x2="296" y2={baseline} stroke="var(--ink-faint)" stroke-width="1" opacity="0.4" />
	<text x="300" y={baseline + 4} class="t-ui" text-anchor="end">ℝ</text>

	{#each [0, 1, 2] as p (p)}
		<path d={trajD(p)} fill="none" stroke={COLORS[p]} stroke-width="2.2" opacity="0.95" />
	{/each}
	{#each [0, 1, 2] as p (p)}
		{#each midArrows(p) as d (d)}
			<path {d} stroke={COLORS[p]} stroke-width="2.2" marker-end="url(#arrow-{NAMES[p]})" opacity="0.95" />
		{/each}
	{/each}

	{#each [0, 1, 2] as p (p)}
		{#each ghostTs as t (t)}
			{@const [gx, gy] = posOf(p, t)}
			{#if t === 0}
				<circle cx={gx} cy={gy} r="5" fill={COLORS[p]} />
			{:else if t === 1}
				<circle cx={gx} cy={gy} r="5" fill="none" stroke={COLORS[p]} stroke-width="2" />
			{:else}
				<circle cx={gx} cy={gy} r="4" fill={COLORS[p]} opacity="0.45" />
			{/if}
		{/each}
	{/each}
	{#each [0, 1, 2] as p (p)}
		<SvgTeX x={x0 + p * colW} y={baseline + 22} tex={`${p + 1}`} size={13} color={COLORS[p]} w={22} h={22} />
	{/each}

	<text x="28" y="190" class="t-ui"><tspan>lower in the plane = nearer you</tspan><tspan x="28" dy="13">= drawn over</tspan></text>

	<!-- arrow between the panels -->
	<SvgTeX x={360} y={baseline} tex="\longmapsto" size={22} color="var(--ink-faint)" w={60} h={30} />

	<!-- right panel: the same motion as strands -->
	<g transform="translate({rx0}, {ry0})">
		{#each ghostTs as t, i (t)}
			<line x1={-34} y1={i * rRowH} x2={rightWidth + 10} y2={i * rRowH} stroke="var(--ink-faint)" stroke-width="1" stroke-dasharray="3 4" opacity="0.5" />
			<text x={-42} y={i * rRowH + 4} class="t-ui" text-anchor="end">
				t={i === 0 ? '0' : i === 1 ? '1/3' : i === 2 ? '2/3' : '1'}
			</text>
		{/each}
		{#each STRANDS as st, p (p)}
			{#each strandPieces(st, rColW, rRowH) as d, k (k)}
				<path {d} fill="none" stroke={COLORS[p]} stroke-width="3" stroke-linecap="round" />
			{/each}
		{/each}
		{#each STRANDS as st, p (p)}
			<circle cx={st.x[0] * rColW} cy={0} r="4" fill={COLORS[p]} />
			<circle cx={st.x[3] * rColW} cy={3 * rRowH} r="4" fill={COLORS[p]} />
		{/each}
	</g>
</Svg>

<style>
</style>
