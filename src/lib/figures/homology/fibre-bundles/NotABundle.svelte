<script lang="ts">
	// Three maps p: E → B with the same-looking fibres (two points, or a shrinking
	// segment), only one of which is actually locally trivial. "Two-turn spiral":
	// E = [0,2) wound twice around the circle, p(t) = e^{2πit}; near t = 0 the
	// preimage of a small arc of B falls into three pieces, two of them half-arcs.
	// "Double cover": E is the honest circle, p(z) = z² — p⁻¹(U) is always two
	// clean copies of U. "Shadow of a disc": E is a disc, p(x,y) = x — the fibres
	// are segments that change length, so it fails for a different reason.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { isBoundaryCase, spiralPreimage } from './notabundle';

	type Mode = 'spiral' | 'cover' | 'disc';
	let mode = $state<Mode>('spiral');
	let beta = $state(0.3); // turns, position of the handle on B
	let eps = $state(0.06); // arc half-width, in turns
	let bDisc = $state(0.3); // position of the handle on the interval [-1, 1]

	const mod1 = (x: number) => ((x % 1) + 1) % 1;
	const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

	// shared layout for the two circle modes, so spiral and cover are visually comparable
	const cx = 300;
	const cy = 240;
	const S = 104; // pixels per unit radius

	const toXY = (turn: number, r: number): [number, number] => {
		const a = 2 * Math.PI * turn;
		return [cx + S * r * Math.cos(a), cy - S * r * Math.sin(a)];
	};
	const arcPoints = (r: number, t0: number, t1: number, n = 28) =>
		Array.from({ length: n + 1 }, (_, i) => toXY(t0 + ((t1 - t0) * i) / n, r));
	const pathOf = (pts: [number, number][]) => pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join(' ');

	// ---- two-turn spiral: E = [0, 2), r(t) = 1.55 + 0.45 t/2, angle = 2πt ----
	const spiralXY = (t: number): [number, number] => {
		const phi = 2 * Math.PI * t;
		const r = 1.55 + (0.45 * t) / 2;
		return [cx + S * r * Math.cos(phi), cy - S * r * Math.sin(phi)];
	};
	const spiralPath = $derived(pathOf(Array.from({ length: 401 }, (_, i) => spiralXY((2 * i) / 400))));
	const spiralPieces = $derived(spiralPreimage(beta, eps));
	const spiralBoundary = $derived(isBoundaryCase(beta, eps));
	const spiralTealPaths = $derived(spiralPieces.map((p) => pathOf(Array.from({ length: 41 }, (_, i) => spiralXY(p.lo + ((p.hi - p.lo) * i) / 40)))));
	const spiralFibreT = $derived([beta, beta + 1]);
	const spiralDot0 = $derived(spiralXY(0));
	const spiralDot2 = $derived(spiralXY(1.998));

	// ---- double cover: E = circle, r(φ) = 1.75 + 0.25 cos(φ/2), φ ∈ [0, 4π) ----
	const coverXY = (phi: number): [number, number] => {
		const r = 1.75 + 0.25 * Math.cos(phi / 2);
		return [cx + S * r * Math.cos(phi), cy - S * r * Math.sin(phi)];
	};
	const GAP = 0.18; // half-width of the drawn gap at the self-crossing, in φ
	const coverPathA = $derived(pathOf(Array.from({ length: 300 }, (_, i) => coverXY((3 * Math.PI - GAP) * (i / 299)))));
	const coverPathB = $derived(
		pathOf(Array.from({ length: 120 }, (_, i) => coverXY(3 * Math.PI + GAP + (Math.PI - GAP) * (i / 119))))
	);
	const coverPhi1 = $derived(2 * Math.PI * beta);
	const coverPhi2 = $derived(coverPhi1 + 2 * Math.PI);
	const coverTealPaths = $derived(
		[coverPhi1, coverPhi2].map((phi) => pathOf(Array.from({ length: 24 }, (_, i) => coverXY(phi - 2 * Math.PI * eps + (4 * Math.PI * eps * i) / 23))))
	);

	// ---- shadow of a disc: E = closed disc radius 1, B = [-1, 1], p(x, y) = x ----
	const dcx = 300;
	const dcy = 180;
	const Rd = 130;
	const intervalY = 420;
	const fibreHalfLen = $derived(Math.sqrt(Math.max(0, 1 - bDisc * bDisc)));
	const discEnd = $derived(Math.abs(bDisc) > 0.995);

	// ---- the draggable handle on B (circle modes) ----
	let draggingB = false;
	function angleFromPointer(e: PointerEvent) {
		const svg = (e.currentTarget as SVGElement).ownerSVGElement ?? (e.currentTarget as SVGSVGElement);
		const pt = svg.createSVGPoint();
		pt.x = e.clientX;
		pt.y = e.clientY;
		const p = pt.matrixTransform(svg.getScreenCTM()!.inverse());
		return Math.atan2(-(p.y - cy), p.x - cx);
	}
	function handleDown(e: PointerEvent) {
		draggingB = true;
		(e.currentTarget as Element).setPointerCapture(e.pointerId);
		e.preventDefault();
	}
	function handleMove(e: PointerEvent) {
		if (!draggingB) return;
		beta = mod1(angleFromPointer(e) / (2 * Math.PI));
	}
	function handleUp() {
		draggingB = false;
	}
	function handleKey(e: KeyboardEvent) {
		if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') beta = mod1(beta - 0.01);
		else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') beta = mod1(beta + 0.01);
	}

	// ---- the draggable handle on the interval (disc mode) ----
	let draggingDisc = false;
	function discFromPointer(e: PointerEvent) {
		const svg = (e.currentTarget as SVGElement).ownerSVGElement ?? (e.currentTarget as SVGSVGElement);
		const pt = svg.createSVGPoint();
		pt.x = e.clientX;
		pt.y = e.clientY;
		const p = pt.matrixTransform(svg.getScreenCTM()!.inverse());
		return clamp((p.x - dcx) / Rd, -1, 1);
	}
	function discDown(e: PointerEvent) {
		draggingDisc = true;
		(e.currentTarget as Element).setPointerCapture(e.pointerId);
		e.preventDefault();
	}
	function discMove(e: PointerEvent) {
		if (!draggingDisc) return;
		bDisc = discFromPointer(e);
	}
	function discUp() {
		draggingDisc = false;
	}
	function discKey(e: KeyboardEvent) {
		if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') bDisc = clamp(bDisc - 0.02, -1, 1);
		else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') bDisc = clamp(bDisc + 0.02, -1, 1);
	}

	// On a narrow plate the drawing is scaled down; scale its labels up (ks ≥ 1) so they stay readable.
	let width = $state(600);
	const ks = $derived(Math.min(1.5, Math.max(1, (0.85 * 600) / (width || 600))));

	const label = $derived(
		mode === 'spiral'
			? 'The two-turn spiral over the circle, with a draggable point and a small arc'
			: mode === 'cover'
				? 'The double cover z ↦ z² of the circle, with a draggable point and a small arc'
				: 'A disc projected onto an interval, with a draggable point'
	);
</script>

<div class="plate" bind:clientWidth={width}>
	<Svg viewBox="0 0 600 500" maxHeight={420} {label}>
		{#if mode === 'spiral' || mode === 'cover'}
			<!-- base circle B -->
			<circle cx={cx} cy={cy} r={S} class="base" />
			{@const onePt = toXY(0, 1)}
			<circle cx={onePt[0]} cy={onePt[1]} r="3.5" class="onept" />
			<SvgTeX x={onePt[0] + 18} y={onePt[1] + 18} tex="1" size={14 * ks} color="var(--ink-dim)" w={26 * ks} h={22 * ks} />

			<!-- teal arc U on B -->
			<path d={pathOf(arcPoints(S, beta - eps, beta + eps))} class="arcU" />

			{#if mode === 'spiral'}
				<path d={spiralPath} class="spiral" />
				<circle cx={spiralDot0[0]} cy={spiralDot0[1]} r="5" class="dot0" />
				<circle cx={spiralDot2[0]} cy={spiralDot2[1]} r="5" class="dot2" />
				{#each spiralTealPaths as d (d)}
					<path {d} class="teal-piece" />
				{/each}
				{#each spiralFibreT as t (t)}
					{@const p = spiralXY(t)}
					<circle cx={p[0]} cy={p[1]} r="6" class="fibre" />
					<SvgTeX x={p[0]} y={p[1] - 16} tex={t.toFixed(2)} size={12 * ks} color="var(--gold-bright)" w={44 * ks} h={18 * ks} />
				{/each}
			{:else}
				<path d={coverPathA} class="spiral" />
				<path d={coverPathB} class="spiral" />
				{#each coverTealPaths as d (d)}
					<path {d} class="teal-piece" />
				{/each}
				{#each [coverPhi1, coverPhi2] as phi (phi)}
					{@const p = coverXY(phi)}
					<circle cx={p[0]} cy={p[1]} r="6" class="fibre" />
				{/each}
			{/if}

			<!-- the draggable handle b on B -->
			{@const hp = toXY(beta, 1)}
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<circle
				cx={hp[0]}
				cy={hp[1]}
				r="11"
				class="handle"
				role="slider"
				tabindex="0"
				aria-label="Point b on the base circle"
				aria-valuemin="0"
				aria-valuemax="1"
				aria-valuenow={Number(beta.toFixed(2))}
				onpointerdown={handleDown}
				onpointermove={handleMove}
				onpointerup={handleUp}
				onpointercancel={handleUp}
				onkeydown={handleKey}
			/>
			<SvgTeX x={hp[0]} y={hp[1] + 22} tex="b" size={14 * ks} color="var(--gold-bright)" w={26 * ks} h={20 * ks} />
		{:else}
			<!-- shadow of a disc: E is the disc, B is the interval below it -->
			<circle cx={dcx} cy={dcy} r={Rd} class="discE" />
			<SvgTeX x={dcx - Rd - 14} y={dcy} tex="E" size={16 * ks} color="var(--ink-dim)" w={28 * ks} h={24 * ks} anchor="end" />

			<line x1={dcx - Rd} y1={intervalY} x2={dcx + Rd} y2={intervalY} class="base" />
			<SvgTeX x={dcx + Rd + 20} y={intervalY} tex="B = [-1,1]" size={14 * ks} color="var(--ink-dim)" w={100 * ks} h={22 * ks} anchor="start" />

			<!-- projection lines from the disc down to the interval -->
			<line x1={dcx + Rd * bDisc} y1={dcy - Rd * fibreHalfLen} x2={dcx + Rd * bDisc} y2={intervalY} class="drop" />

			<!-- the fibre: a vertical segment inside the disc -->
			<line
				x1={dcx + Rd * bDisc}
				y1={dcy - Rd * fibreHalfLen}
				x2={dcx + Rd * bDisc}
				y2={dcy + Rd * fibreHalfLen}
				class="fibreline"
				class:collapsed={discEnd}
			/>

			<!-- the draggable handle b on the interval -->
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<circle
				cx={dcx + Rd * bDisc}
				cy={intervalY}
				r="11"
				class="handle"
				role="slider"
				tabindex="0"
				aria-label="Point b on the interval"
				aria-valuemin="-1"
				aria-valuemax="1"
				aria-valuenow={Number(bDisc.toFixed(2))}
				onpointerdown={discDown}
				onpointermove={discMove}
				onpointerup={discUp}
				onpointercancel={discUp}
				onkeydown={discKey}
			/>
			<SvgTeX x={dcx + Rd * bDisc} y={intervalY + 24} tex="b" size={14 * ks} color="var(--gold-bright)" w={26 * ks} h={20 * ks} />
		{/if}
	</Svg>

	<div class="read ui">
		{#if mode === 'spiral'}
			<div><TeX tex={`p^{-1}(b) = \\{${beta.toFixed(2)},\\ ${(beta + 1).toFixed(2)}\\}`} /></div>
			{#if spiralBoundary}
				{@const pcs = spiralPieces}
				<div class="verdict bad">
					<TeX
						tex={`p^{-1}(U) = [0,\\,${pcs[0].hi.toFixed(2)}) \\cup (${pcs[1].lo.toFixed(2)},\\,${pcs[1].hi.toFixed(2)}) \\cup (${pcs[2].lo.toFixed(2)},\\,2)`}
					/>
					— 3 pieces, the end pieces are only half-arcs ✗
				</div>
			{:else}
				<div class="verdict good">fibre: 2 points · p⁻¹(U): 2 pieces, each a copy of U ✓</div>
			{/if}
		{:else if mode === 'cover'}
			<div><TeX tex={`p^{-1}(b) = \\{${beta.toFixed(2)},\\ ${(beta + 1).toFixed(2)} \\bmod 2\\}`} /></div>
			<div class="verdict good">fibre: 2 points · p⁻¹(U): 2 pieces, each a copy of U ✓</div>
		{:else}
			<div><TeX tex={`p^{-1}(b) = \\{(x,y) : x = ${bDisc.toFixed(2)}\\}`} /></div>
			{#if discEnd}
				<div class="verdict bad">fibre: a single point — fibres change shape, so not a bundle ✗</div>
			{:else}
				<div class="verdict">fibre: a segment of length {(2 * fibreHalfLen).toFixed(2)}</div>
			{/if}
		{/if}
	</div>
</div>

<Controls>
	<Segmented
		bind:value={mode}
		options={[
			{ value: 'spiral', label: 'Two-turn spiral' },
			{ value: 'cover', label: 'Double cover' },
			{ value: 'disc', label: 'Shadow of a disc' }
		]}
		label="Which map p"
	/>
	{#if mode === 'spiral' || mode === 'cover'}
		<Slider bind:value={eps} min={0.02} max={0.15} step={0.01} label="arc half-width ε" />
	{/if}
</Controls>

<style>
	.plate {
		padding: 0.2rem 0.4rem;
	}
	.base {
		fill: none;
		stroke: var(--blue);
		stroke-width: 2.4;
	}
	.onept {
		fill: var(--blue);
	}
	.arcU {
		fill: none;
		stroke: var(--teal);
		stroke-width: 6;
		stroke-linecap: round;
		opacity: 0.55;
	}
	.spiral {
		fill: none;
		stroke: var(--ink-dim);
		stroke-width: 2;
	}
	.teal-piece {
		fill: none;
		stroke: var(--teal);
		stroke-width: 4.5;
		stroke-linecap: round;
	}
	.dot0 {
		fill: var(--ink-bright);
	}
	.dot2 {
		fill: none;
		stroke: var(--ink-bright);
		stroke-width: 2;
	}
	.fibre {
		fill: var(--gold-bright);
		filter: drop-shadow(0 0 5px rgba(242, 208, 143, 0.8));
	}
	.handle {
		fill: rgba(242, 208, 143, 0.25);
		stroke: var(--gold-bright);
		stroke-width: 1.5;
		cursor: grab;
		touch-action: none;
	}
	.handle:focus-visible {
		outline: none;
		stroke-width: 3;
	}
	.discE {
		fill: rgba(95, 143, 214, 0.08);
		stroke: var(--blue);
		stroke-width: 2.4;
	}
	.drop {
		stroke: var(--ink-faint);
		stroke-width: 1.2;
		stroke-dasharray: 3 4;
	}
	.fibreline {
		stroke: var(--gold-bright);
		stroke-width: 5;
		stroke-linecap: round;
		filter: drop-shadow(0 0 5px rgba(242, 208, 143, 0.8));
	}
	.fibreline.collapsed {
		stroke: var(--rose);
		filter: drop-shadow(0 0 6px rgba(242, 141, 182, 0.9));
	}
	.read {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.4rem;
		padding: 0.4rem 1rem 0.2rem;
		text-align: center;
		color: var(--ink-dim);
		font-size: 0.9rem;
	}
	.verdict {
		color: var(--ink-bright);
	}
	.verdict.good {
		color: var(--green);
	}
	.verdict.bad {
		color: var(--rose);
	}
</style>
