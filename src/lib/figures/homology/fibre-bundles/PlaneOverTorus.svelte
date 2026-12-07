<script lang="ts">
	// The universal cover p: ℝ² → T² = ℝ²/ℤ², (x,y) ↦ (x mod 1, y mod 1). Left: the loop of
	// class (p,q) drawn on the gluing square. Right: its straight lift in the plane, from
	// (0,0) to the lattice point (p,q) = p⁻¹(x₀) ∩ … . Toggle "lift a sphere" shows that a
	// 2-sphere (simply connected) always lifts, and shrinks to a point in the plane: π₂(T²)=0.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import GluingSquare from '$lib/components/svg/GluingSquare.svelte';
	import Stepper from '$lib/components/ui/Stepper.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import {
		liftSegmentsModOne,
		pathDFromPoints,
		shrunkBlob,
		tileOffsetsForBlob,
		type Point
	} from './torusCover';

	let p = $state(2);
	let q = $state(1);
	let showSphere = $state(false);
	let sigma = $state(1);

	// ── left panel: the square ──
	const SQ = 220;
	const SX = 50;
	const SY = 30;
	// square coords: x grows right, y grows down (SVG), matching GluingSquare
	const toSquare = (pt: Point) => [SX + pt.x * SQ, SY + (1 - pt.y) * SQ] as const;

	const squarePieces = $derived(liftSegmentsModOne(p, q));
	// the lift is a closed loop in the plane itself (not just back at x0 in the torus,
	// which every integer (p,q) does) only when (p,q) = (0,0): it is then nullhomotopic.
	const closed = $derived(p === 0 && q === 0);

	// ── the "sphere" blob (schematic), in square/plane units ──
	const BLOB_CX = 1.6;
	const BLOB_CY = 1.2;
	const BLOB_R = 0.9;
	const blob = $derived(shrunkBlob(BLOB_CX, BLOB_CY, BLOB_R, sigma));

	// the blob cut along the gluing square's edges: draw a translated copy for every lattice
	// period it straddles, all clipped to the unit square by an SVG <clipPath> — exact, so the
	// outlines stay smooth (no polygon-splitting artefacts).
	const blobOffsets = $derived(showSphere ? tileOffsetsForBlob(blob.outline) : []);
	function squareBlobPath(i: number, j: number): string {
		return pathDFromPoints(blob.outline.map((pt) => {
			const [x, y] = toSquare({ x: pt.x - i, y: pt.y - j });
			return { x, y };
		}));
	}

	// ── right panel: the plane, scaled to be comparable in size to the square panel (a
	// content box about as big as the square itself) and framed around whatever the loop
	// (and, if shown, the sphere) needs ──
	const PX = 30;
	const PY = 30;
	const CONTENT = SQ + 40;
	const blobBoxX0 = $derived(BLOB_CX - BLOB_R * 1.2);
	const blobBoxX1 = $derived(BLOB_CX + BLOB_R * 1.2);
	const blobBoxY0 = $derived(BLOB_CY - BLOB_R * 1.2);
	const blobBoxY1 = $derived(BLOB_CY + BLOB_R * 1.2);
	const gridXMin = $derived(Math.floor(Math.min(0, p, showSphere ? blobBoxX0 : 0)) - 1);
	const gridXMax = $derived(Math.ceil(Math.max(0, p, showSphere ? blobBoxX1 : 0)) + 1);
	const gridYMin = $derived(Math.floor(Math.min(0, q, showSphere ? blobBoxY0 : 0)) - 1);
	const gridYMax = $derived(Math.ceil(Math.max(0, q, showSphere ? blobBoxY1 : 0)) + 1);
	// a single uniform scale (so tiles stay square), fit to the content box
	const scale = $derived(Math.min(CONTENT / (gridXMax - gridXMin), CONTENT / (gridYMax - gridYMin)));
	const PW = $derived((gridXMax - gridXMin) * scale);
	const PH = $derived((gridYMax - gridYMin) * scale);
	const planeViewBox = $derived(`0 0 ${PW + 2 * PX} ${PH + 2 * PY}`);
	const toPlane = (x: number, y: number) =>
		[PX + (x - gridXMin) * scale, PY + PH - (y - gridYMin) * scale] as const;

	const planeLiftEnd = $derived(toPlane(p, q));
	const planeLiftStart = $derived(toPlane(0, 0));
	const blobOutlinePlane = $derived(blob.outline.map((pt) => toPlane(pt.x, pt.y)));

	function chevron(ax: number, ay: number, bx: number, by: number): string {
		const dx = bx - ax;
		const dy = by - ay;
		const len = Math.hypot(dx, dy) || 1;
		const ux = dx / len;
		const uy = dy / len;
		const mx = (ax + bx) / 2;
		const my = (ay + by) / 2;
		return `M ${mx - ux * 7 - uy * 7} ${my - uy * 7 + ux * 7} L ${mx + ux * 3} ${my + uy * 3} L ${mx - ux * 7 + uy * 7} ${my - uy * 7 - ux * 7}`;
	}
</script>

<div class="pot">
	<div class="panels">
		<div class="pane">
			<div class="ptitle ui">on the torus</div>
			<Svg viewBox="0 0 320 320" maxHeight={340} label="The unit square with torus gluing, showing the loop of class (p,q) as segments reduced into the square">
				<defs>
					<clipPath id="pot-square-clip">
						<rect x={SX} y={SY} width={SQ} height={SQ} />
					</clipPath>
				</defs>
				<GluingSquare preset="torus" x={SX} y={SY} size={SQ} corners />
				{#each squarePieces as seg, i (i)}
					{@const [ax, ay] = toSquare(seg.a)}
					{@const [bx, by] = toSquare(seg.b)}
					<line x1={ax} y1={ay} x2={bx} y2={by} stroke="var(--gold-bright)" stroke-width="2.6" stroke-linecap="round" filter="url(#glow)" />
					<path d={chevron(ax, ay, bx, by)} fill="none" stroke="var(--gold-bright)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
				{/each}
				<circle cx={SX} cy={SY + SQ} r="5.5" fill="url(#vertex-fill)" stroke="#060912" stroke-width="1.2" />
				<SvgTeX x={SX - 14} y={SY + SQ + 18} tex="x_0" size={13} w={28} h={20} />
				{#if showSphere}
					<g clip-path="url(#pot-square-clip)">
						{#each blobOffsets as { i, j } (i + ',' + j)}
							<path d={squareBlobPath(i, j)} fill="var(--violet-soft)" stroke="var(--violet)" stroke-width="1.6" />
						{/each}
					</g>
				{/if}
			</Svg>
		</div>
		<div class="pane">
			<div class="ptitle ui">lifted to the plane</div>
			<Svg viewBox={planeViewBox} maxHeight={340} label="The plane with the integer lattice, the unit square outlined, and the lift of the loop as a straight segment from (0,0) to (p,q)">
				<!-- faint tile grid -->
				{#each Array(gridXMax - gridXMin + 1) as _, i (i)}
					{@const [x1, y1] = toPlane(gridXMin + i, gridYMin)}
					{@const [x2, y2] = toPlane(gridXMin + i, gridYMax)}
					<line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--blue)" stroke-opacity="0.18" stroke-width="1" />
				{/each}
				{#each Array(gridYMax - gridYMin + 1) as _, j (j)}
					{@const [x1, y1] = toPlane(gridXMin, gridYMin + j)}
					{@const [x2, y2] = toPlane(gridXMax, gridYMin + j)}
					<line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--blue)" stroke-opacity="0.18" stroke-width="1" />
				{/each}
				<!-- unit tile outline -->
				{@const [tx0, ty0] = toPlane(0, 0)}
				{@const [tx1, ty1] = toPlane(1, 1)}
				<rect x={Math.min(tx0, tx1)} y={Math.min(ty0, ty1)} width={Math.abs(tx1 - tx0)} height={Math.abs(ty1 - ty0)} fill="none" stroke="var(--blue)" stroke-width="2" />
				<!-- lattice points p^{-1}(x_0) -->
				{#each Array(gridXMax - gridXMin + 1) as _, i (i)}
					{#each Array(gridYMax - gridYMin + 1) as _, j (j)}
						{@const [lx, ly] = toPlane(gridXMin + i, gridYMin + j)}
						<circle cx={lx} cy={ly} r="3.4" fill="var(--gold-bright)" />
					{/each}
				{/each}
				{#if showSphere}
					<polygon
						points={blobOutlinePlane.map((pt) => pt.join(',')).join(' ')}
						fill="var(--violet-soft)"
						stroke="var(--violet)"
						stroke-width="1.8"
					/>
				{/if}
				<!-- the lift -->
				<line x1={planeLiftStart[0]} y1={planeLiftStart[1]} x2={planeLiftEnd[0]} y2={planeLiftEnd[1]} stroke="var(--gold-bright)" stroke-width="2.8" stroke-linecap="round" filter="url(#glow)" />
				<path d={chevron((planeLiftStart[0] + planeLiftEnd[0]) / 2, (planeLiftStart[1] + planeLiftEnd[1]) / 2, planeLiftEnd[0], planeLiftEnd[1])} fill="none" stroke="var(--gold-bright)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
				<circle cx={planeLiftStart[0]} cy={planeLiftStart[1]} r="5" fill="url(#vertex-fill)" stroke="#060912" stroke-width="1.2" />
				<circle cx={planeLiftEnd[0]} cy={planeLiftEnd[1]} r="7" fill="none" stroke="var(--gold-bright)" stroke-width="2" />
				<circle cx={planeLiftEnd[0]} cy={planeLiftEnd[1]} r="4" fill="var(--gold-bright)" />
			</Svg>
		</div>
	</div>

	<div class="note ui">
		<TeX tex={String.raw`\tilde\gamma(1) = (${p}, ${q})\ \Rightarrow\ [\gamma] = (${p},${q}) \in \Z^2`} />
		{#if closed}
			<span class="sub rose">closed lift: the loop shrinks</span>
		{/if}
		{#if showSphere}
			<span class="sub violet"><TeX tex={String.raw`\pi_2(T^2) = 0`} />: every sphere lifts to the plane, where it shrinks</span>
		{/if}
	</div>

	<Controls>
		<Stepper bind:value={p} min={-1} max={3} label="p" color="var(--gold-bright)" />
		<Stepper bind:value={q} min={-1} max={2} label="q" color="var(--gold-bright)" />
		<Toggle bind:checked={showSphere} label="Lift a sphere" />
		{#if showSphere}
			<Slider bind:value={sigma} min={0} max={1} step={0.02} label="shrink σ" />
		{/if}
	</Controls>
</div>

<style>
	.pot {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
	}
	.panels {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: center;
		gap: 1rem 1.4rem;
		padding: 0.6rem 0.8rem 0;
	}
	.pane {
		flex: 1 1 280px;
		max-width: 420px;
		min-width: 260px;
	}
	.ptitle {
		font-size: 0.72rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--ink-dim);
		margin-bottom: 0.25rem;
		text-align: center;
	}
	.note {
		text-align: center;
		font-size: 0.95rem;
		color: var(--ink);
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		padding: 0.2rem 1rem;
	}
	.sub {
		font-size: 0.82rem;
	}
	.sub.rose {
		color: var(--rose);
	}
	.sub.violet {
		color: var(--violet);
	}
	@container figure (max-width: 30rem) {
		.panels {
			flex-direction: column;
			align-items: center;
		}
	}
</style>
