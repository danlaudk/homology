<script lang="ts">
	// Figure B3.1: the torsion-free argument as a necklace. If xᵏ = 1, the
	// powers 1, x, …, xᵏ⁻¹ sit on a circle, and left-multiplying by x turns
	// the necklace one bead round. Their gcd d is a property of the necklace
	// itself, not of where the labelling starts, so x·d = d and then x = 1.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';

	const k = 6;
	const cx = 220;
	const cy = 190;
	const R = 130;
	const beadLabels = ['1', 'x', 'x^2', 'x^3', 'x^4', 'x^5'];
	// bead i at angle starting from the top, going clockwise
	const angle = (i: number) => -Math.PI / 2 + (2 * Math.PI * i) / k;
	const beads = Array.from({ length: k }, (_, i) => ({
		x: cx + R * Math.cos(angle(i)),
		y: cy + R * Math.sin(angle(i)),
		tex: beadLabels[i]
	}));

	/** a curved path from bead i to bead i+1 (mod k), bowed slightly outward */
	function arc(i: number): string {
		const a = beads[i];
		const b = beads[(i + 1) % k];
		const mx = (a.x + b.x) / 2;
		const my = (a.y + b.y) / 2;
		const dx = mx - cx;
		const dy = my - cy;
		const len = Math.hypot(dx, dy) || 1;
		const bow = 1.14;
		const cxp = cx + (dx / len) * len * bow;
		const cyp = cy + (dy / len) * len * bow;
		return `M${a.x.toFixed(1)} ${a.y.toFixed(1)} Q${cxp.toFixed(1)} ${cyp.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
	}
</script>

<Svg viewBox="0 0 440 400" maxHeight={460} label="A necklace of the powers of x, turned one bead by left multiplication">
	<!-- a faint rotate glyph around the ring -->
	<circle cx={cx} cy={cy} r={R + 26} fill="none" stroke="var(--line)" stroke-width="1" stroke-dasharray="2 5" opacity="0.5" />
	<path
		d="M{cx - 14} {cy - R - 26} A{R + 26} {R + 26} 0 0 1 {cx + 14} {cy - R - 26}"
		fill="none"
		stroke="var(--ink-faint)"
		stroke-width="1.6"
		marker-end="url(#arrow-dim)"
		opacity="0.8"
	/>

	{#each Array(k) as _, i (i)}
		{@const isHyp = i === k - 1}
		<path d={arc(i)} fill="none" stroke={isHyp ? 'var(--rose)' : 'var(--blue)'} stroke-width="1.8" marker-end={isHyp ? 'url(#arrow-rose)' : 'url(#arrow-blue)'} opacity="0.85" />
	{/each}

	<!-- the arrow labels: "·x" on each step, and the hypothesis on the last -->
	{#each Array(k) as _, i (i)}
		{@const a = beads[i]}
		{@const b = beads[(i + 1) % k]}
		{@const mx = (a.x + b.x) / 2 + (((a.x + b.x) / 2 - cx) / R) * 20}
		{@const my = (a.y + b.y) / 2 + (((a.y + b.y) / 2 - cy) / R) * 20}
		{#if i === k - 1}
			<SvgTeX x={mx} y={my} tex="x^6=1" size={12} color="var(--rose)" w={70} h={18} />
		{:else}
			<SvgTeX x={mx} y={my} tex="\cdot x" size={12} color="var(--blue)" w={44} h={18} />
		{/if}
	{/each}

	{#each beads as bd, i (i)}
		<circle cx={bd.x} cy={bd.y} r="9" fill="var(--gold-bright)" filter="url(#glow)" />
		<SvgTeX x={bd.x} y={bd.y - 26} tex={bd.tex} size={15} color="var(--ivory)" w={50} />
	{/each}

	<SvgTeX x={cx} y={cy - 14} tex="d=1\wedge x\wedge\cdots\wedge x^5" size={13} color="var(--gold-bright)" w={220} />
	<SvgTeX x={cx} y={cy + 14} tex="x\cdot d=x\wedge x^2\wedge\cdots\wedge x^6=d" size={13} color="var(--ink-faint)" w={260} />
</Svg>
