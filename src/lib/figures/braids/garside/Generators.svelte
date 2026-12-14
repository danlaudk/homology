<script lang="ts">
	// Figure B1.3: the six Artin generators of B4 and their inverses. In
	// σᵢ the strand moving left (to position i) is gold, the one moving
	// right (to position i+1) is teal; the others are neutral blue.
	import TeX from '$lib/components/prose/TeX.svelte';
	import BraidDiagram from './BraidDiagram.svelte';

	const n = 4;
	const GENS = [1, 2, 3];

	function strandColors(k: number): string[] {
		// 0-indexed columns: column k-1 moves right (teal), column k moves left (gold)
		const cols = Array.from({ length: n }, () => 'var(--blue)');
		cols[k - 1] = 'var(--teal)';
		cols[k] = 'var(--gold-bright)';
		return cols;
	}
</script>

<div class="grid">
	{#each GENS as k (k)}
		<div class="cell">
			<BraidDiagram {n} word={[k]} colW={30} rowH={46} endLabels strandColors={strandColors(k)} label={`sigma-${k}`} />
			<TeX tex={`\\sigma_{${k}}`} />
			<TeX tex={`(${k}\\ \\ ${k + 1})`} />
		</div>
	{/each}
	{#each GENS as k (k)}
		<div class="cell">
			<BraidDiagram {n} word={[-k]} colW={30} rowH={46} endLabels strandColors={strandColors(k)} label={`sigma-${k} inverse`} />
			<TeX tex={`\\sigma_{${k}}^{-1}`} />
			<TeX tex={`(${k}\\ \\ ${k + 1})`} />
		</div>
	{/each}
</div>

<style>
	.grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 1.2rem 0.8rem;
		justify-items: center;
	}
	.cell {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
	}
	@container figure (max-width: 30rem) {
		.grid {
			grid-template-columns: repeat(2, 1fr);
		}
	}
</style>
