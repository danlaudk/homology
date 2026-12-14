<script lang="ts">
	// Figure B3.2: divisibility of a central braid A spreads along the row of
	// generators σ₁ – σ₂ – σ₃ – σ₄ – σ₅ one neighbour at a time, until the lcm
	// Δ of all of them divides A — contradicting Δ ⋠ A.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';

	const m = 5; // σ₁ .. σ₅
	const x0 = 150;
	const dx = 70;
	const nodeY = { s1: 50, s2: 230, s3: 400 };
	const filled: Record<'s1' | 's2' | 's3', boolean[]> = {
		s1: [false, false, true, false, false],
		s2: [false, true, true, true, false],
		s3: [true, true, true, true, true]
	};
	const nx = (i: number) => x0 + i * dx;
	const stages: { key: 's1' | 's2' | 's3'; cy: number; stepLabel: string }[] = [
		{ key: 's1', cy: nodeY.s1, stepLabel: 'step 1' },
		{ key: 's2', cy: nodeY.s2, stepLabel: 'step 2' },
		{ key: 's3', cy: nodeY.s3, stepLabel: 'step 3' }
	];
</script>

<Svg viewBox="0 0 560 470" maxHeight={520} label="Divisibility spreading along the row of generators">
	{#each stages as { key, cy, stepLabel } (key)}
		<text x="16" y={cy + 5} class="steplabel">{stepLabel}</text>
		<!-- the links of the path graph -->
		{#each Array(m - 1) as _, i (i)}
			<line x1={nx(i)} y1={cy} x2={nx(i + 1)} y2={cy} class="link" />
		{/each}
		<!-- filled (solid) vs not-yet-known (hollow) nodes: shape carries the meaning, not just colour -->
		{#each Array(m) as _, i (i)}
			<circle cx={nx(i)} cy={cy} r="20" class="node" fill={filled[key][i] ? 'var(--teal)' : 'none'} />
			<SvgTeX x={nx(i)} y={cy} tex={`\\sigma_{${i + 1}}`} size={13} color={filled[key][i] ? '#06201c' : 'var(--ink-faint)'} w={40} />
			{#if filled[key][i]}
				<SvgTeX x={nx(i)} y={cy + 32} tex="\preccurlyeq A" size={10} color="var(--teal)" w={46} />
			{/if}
		{/each}
	{/each}

	<SvgTeX x={nx(1.5)} y={nodeY.s1 + 56} tex="\sigma_3\preccurlyeq A" size={13} color="var(--teal)" w={160} />

	<!-- step 2: two curved arrows carry the rule from σ₃ to its neighbours -->
	<SvgTeX
		x={nx(2)}
		y={nodeY.s2 - 70}
		tex="\sigma_j\sigma_i\sigma_j\preccurlyeq\sigma_j\sigma_iA\Rightarrow\sigma_j\preccurlyeq A"
		size={13}
		color="var(--ink-faint)"
		w={440}
	/>
	<path d="M{nx(2)} {nodeY.s2 - 24} Q{nx(1.5)} {nodeY.s2 - 52} {nx(1)} {nodeY.s2 - 24}" class="step-arrow" marker-end="url(#arrow-teal)" />
	<path d="M{nx(2)} {nodeY.s2 - 24} Q{nx(2.5)} {nodeY.s2 - 52} {nx(3)} {nodeY.s2 - 24}" class="step-arrow" marker-end="url(#arrow-teal)" />

	<path
		d="M{x0 - 24} {nodeY.s3 - 36} L{nx(m - 1) + 24} {nodeY.s3 - 36}"
		fill="none"
		stroke="var(--gold-bright)"
		stroke-width="1.6"
	/>
	<SvgTeX x={nx(2)} y={nodeY.s3 - 52} tex="\Delta=\sigma_1\vee\cdots\vee\sigma_5\preccurlyeq A" size={13} color="var(--gold-bright)" w={320} />
	<text x={nx(2) - 6} y={nodeY.s3 + 60} text-anchor="end" class="rose-note">contradicts</text>
	<SvgTeX x={nx(2) + 6} y={nodeY.s3 + 56} tex="\Delta\not\preccurlyeq A" size={14} color="var(--rose)" w={120} anchor="start" />
</Svg>

<style>
	.link {
		stroke: var(--line);
		stroke-width: 2;
	}
	.node {
		stroke: var(--teal);
		stroke-width: 2;
	}
	.steplabel {
		fill: var(--ink-faint);
		font-size: 12px;
		font-family: var(--font-body);
	}
	.step-arrow {
		stroke: var(--teal);
		stroke-width: 1.6;
		fill: none;
	}
	.rose-note {
		fill: var(--rose);
		font-size: 14px;
		font-family: var(--font-body);
	}
</style>
