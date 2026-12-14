<script lang="ts">
	// Figure B2.3: the half twist Δ of B₄ reverses the order of the strands;
	// pushing a crossing σ₁ down through Δ turns it into σ₃ (σ₁Δ = Δσ₃); two
	// half twists make the full twist Δ², after which every strand returns home.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import BraidDiagram from './BraidDiagram.svelte';
	import { LABEL_CSS } from '../draw';

	const n = 4;
	const colors = LABEL_CSS; // gold, teal, violet, blue — by starting column
	// one small row height for all three panels, so Δ² (twice the length of Δ) reads as about twice as tall
	const colW = 26;
	const rowH = 16;
	const DELTA = [1, 2, 1, 3, 2, 1];
</script>

<div class="panels">
	<!-- (a) Δ itself: every pair crosses once, order reversed -->
	<figure>
		<Svg viewBox="0 0 140 195" maxHeight={230} label="The half twist Δ of B₄">
			<SvgTeX x={65} y={14} tex="\Delta" size={15} color="var(--gold-bright)" w={50} />
			<BraidDiagram n={n} word={DELTA} x={10} y={10} {colW} {rowH} strandColors={colors} endLabels embed />
			<SvgTeX x={65} y={178} tex="k\mapsto 5-k" size={11} color="var(--ink-faint)" w={120} />
		</Svg>
		<p class="cap">(a) Δ reverses the strand order</p>
	</figure>

	<!-- (b) σ₁Δ = Δσ₃: the same braid, two factorisations -->
	<figure>
		<Svg viewBox="0 0 380 170" maxHeight={210} label="σ₁Δ equals Δσ₃">
			<SvgTeX x={105} y={8} tex="\sigma_1\Delta" size={12} color="var(--gold-bright)" w={90} />
			<BraidDiagram
				n={n}
				word={[1, ...DELTA]}
				x={50}
				y={10}
				{colW}
				{rowH}
				strandColors={colors}
				highlights={[{ from: 0, to: 1, color: 'var(--gold-bright)' }]}
				groups={[{ from: 1, to: 7, color: 'var(--violet)' }]}
				embed
			/>
			<SvgTeX x={58} y={34} tex="\sigma_1" size={11} color="var(--gold-bright)" w={40} anchor="end" />
			<SvgTeX x={165} y={90} tex="\Delta" size={12} color="var(--violet)" w={26} anchor="start" />

			<SvgTeX x={203} y={82} tex="=" size={18} />

			<SvgTeX x={265} y={8} tex="\Delta\sigma_3" size={12} color="var(--gold-bright)" w={90} />
			<BraidDiagram
				n={n}
				word={[...DELTA, 3]}
				x={210}
				y={10}
				{colW}
				{rowH}
				strandColors={colors}
				highlights={[{ from: 6, to: 7, color: 'var(--gold-bright)' }]}
				groups={[{ from: 0, to: 6, color: 'var(--violet)' }]}
				embed
			/>
			<SvgTeX x={314} y={74} tex="\Delta" size={12} color="var(--violet)" w={30} anchor="start" />
			<SvgTeX x={314} y={130} tex="\sigma_3" size={11} color="var(--gold-bright)" w={40} anchor="start" />
		</Svg>
		<p class="cap">(b) a crossing pushed through Δ comes out on the other side</p>
	</figure>

	<!-- (c) the full twist -->
	<figure>
		<Svg viewBox="0 0 140 276" maxHeight={310} label="The full twist Δ² of B₄">
			<SvgTeX x={65} y={14} tex="\Delta^2" size={15} color="var(--gold-bright)" w={60} />
			<BraidDiagram n={n} word={[...DELTA, ...DELTA]} x={10} y={10} {colW} {rowH} strandColors={colors} endLabels embed />
		</Svg>
		<p class="cap">(c) Δ² is the full twist: every strand comes home</p>
	</figure>
</div>

<style>
	.panels {
		display: flex;
		flex-wrap: wrap;
		gap: 1.5rem;
		justify-content: center;
		align-items: flex-end;
	}
	figure {
		margin: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.4rem;
	}
	.cap {
		margin: 0;
		font-size: 0.8rem;
		color: var(--ink-faint);
		text-align: center;
		max-width: 16rem;
	}
</style>
