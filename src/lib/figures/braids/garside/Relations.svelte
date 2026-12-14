<script lang="ts">
	// Figure B1.4: the two defining relations of Artin's presentation, each
	// shown as two words for the same braid.
	import TeX from '$lib/components/prose/TeX.svelte';
	import BraidDiagram from './BraidDiagram.svelte';

	// far commutation, B4: the σ1 crossing (columns 0,1) gold, the σ3
	// crossing (columns 2,3) teal
	const n4 = 4;
	const far = ['var(--gold-bright)', 'var(--gold-bright)', 'var(--teal)', 'var(--teal)'];
	const wordA = [1, 3];
	const wordB = [3, 1];

	// the braid relation, B3: the strand that starts (and ends) in the
	// middle position is gold, the other two are neutral
	const n3 = 3;
	const mid = ['var(--blue)', 'var(--gold-bright)', 'var(--blue)'];
	const wordC = [1, 2, 1];
	const wordD = [2, 1, 2];
</script>

<div class="halves">
	<div class="half">
		<div class="row">
			<div class="dsize" style="width: 122px">
				<BraidDiagram n={n4} word={wordA} colW={30} rowH={32} strandColors={far} label="sigma-1 sigma-3" />
			</div>
			<span class="eq"><TeX tex="=" /></span>
			<div class="dsize" style="width: 122px">
				<BraidDiagram n={n4} word={wordB} colW={30} rowH={32} strandColors={far} label="sigma-3 sigma-1" />
			</div>
		</div>
		<TeX tex="\sigma_1\sigma_3=\sigma_3\sigma_1" />
		<p class="tag">far commutation</p>
	</div>

	<div class="half">
		<div class="row">
			<div class="dsize" style="width: 100px">
				<BraidDiagram n={n3} word={wordC} colW={34} rowH={32} strandColors={mid} label="sigma-1 sigma-2 sigma-1" />
			</div>
			<span class="eq"><TeX tex="=" /></span>
			<div class="dsize" style="width: 100px">
				<BraidDiagram n={n3} word={wordD} colW={34} rowH={32} strandColors={mid} label="sigma-2 sigma-1 sigma-2" />
			</div>
		</div>
		<TeX tex="\sigma_1\sigma_2\sigma_1=\sigma_2\sigma_1\sigma_2" />
		<p class="tag">the braid relation</p>
	</div>
</div>

<style>
	.halves {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1.4rem;
		align-items: start;
	}
	.half {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.4rem;
	}
	.row {
		display: flex;
		align-items: flex-end;
		justify-content: center;
		gap: 0.6rem;
		height: 140px;
	}
	.dsize {
		flex: 0 0 auto;
	}
	.eq {
		align-self: center;
	}
	.tag {
		margin: 0;
		font-size: 0.78rem;
		color: var(--ink-faint);
	}
	@container figure (max-width: 34rem) {
		.halves {
			grid-template-columns: 1fr;
		}
	}
</style>
