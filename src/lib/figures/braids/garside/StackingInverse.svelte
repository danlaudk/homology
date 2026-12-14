<script lang="ts">
	// Figure B1.2: multiplication is stacking (panel A), and the inverse is
	// the mirror image, pulling straight to the identity (panel B). n = 3
	// throughout: α = σ₁σ₂, β = σ₂⁻¹σ₁.
	import TeX from '$lib/components/prose/TeX.svelte';
	import BraidDiagram from './BraidDiagram.svelte';

	const n = 3;
	const alpha = [1, 2];
	const beta = [-2, 1];
	const product = [...alpha, ...beta];
	const betaInv = [-1, 2]; // mirror of β: reverse the word and negate every letter
	const roundTrip = [...beta, ...betaInv];
</script>

<div class="panels">
	<div class="panel">
		<p class="head">multiplying braids is stacking them</p>
		<div class="row">
			<div class="piece">
				<BraidDiagram {n} word={alpha} colW={34} rowH={30} label="alpha, the braid sigma-1 sigma-2" />
				<TeX tex="\alpha=\sigma_1\sigma_2" />
			</div>
			<TeX tex="\cdot" />
			<div class="piece">
				<BraidDiagram {n} word={beta} colW={34} rowH={30} label="beta, the braid sigma-2-inverse sigma-1" />
				<TeX tex={'\\beta=\\sigma_2^{-1}\\sigma_1'} />
			</div>
			<TeX tex="=" />
			<div class="piece">
				<BraidDiagram
					{n}
					word={product}
					colW={34}
					rowH={30}
					endLabels
					groups={[
						{ from: 0, to: alpha.length, label: '\\alpha', color: 'var(--gold-bright)' },
						{ from: alpha.length, to: product.length, label: '\\beta', color: 'var(--teal)' }
					]}
					label="alpha beta, stacked with alpha on top"
				/>
				<TeX tex="\alpha\beta" />
			</div>
		</div>
	</div>

	<div class="panel">
		<p class="head">the inverse is the mirror image, and pulls straight</p>
		<div class="row">
			<div class="piece mirrored">
				<BraidDiagram {n} word={beta} colW={34} rowH={30} label="beta again" />
				<div class="mirror-line" aria-hidden="true"></div>
				<TeX tex="\beta" />
			</div>
			<TeX tex="\longrightarrow" />
			<div class="piece">
				<BraidDiagram {n} word={betaInv} colW={34} rowH={30} label="beta-inverse, the mirror image of beta" />
				<TeX tex={'\\beta^{-1}'} />
			</div>
			<TeX tex="\Rightarrow" />
			<div class="piece">
				<BraidDiagram
					{n}
					word={roundTrip}
					colW={34}
					rowH={30}
					groups={[{ from: 0, to: roundTrip.length, label: '\\beta\\beta^{-1}', color: 'var(--violet)' }]}
					label="beta beta-inverse, stacked"
				/>
				<TeX tex={'\\beta\\beta^{-1}'} />
			</div>
			<div class="pull">
				<span class="t-ui">pull tight</span>
				<TeX tex="\longrightarrow" />
			</div>
			<div class="piece">
				<svg viewBox="0 0 120 92" width="90" height="70" role="img" aria-label="three straight strands: the identity braid">
					<line x1="20" y1="8" x2="20" y2="84" stroke="var(--blue)" stroke-width="3" />
					<line x1="60" y1="8" x2="60" y2="84" stroke="var(--blue)" stroke-width="3" />
					<line x1="100" y1="8" x2="100" y2="84" stroke="var(--blue)" stroke-width="3" />
				</svg>
				<TeX tex="1" />
			</div>
		</div>
	</div>
</div>

<style>
	.panels {
		display: grid;
		gap: 1.6rem;
	}
	.panel {
		display: grid;
		gap: 0.5rem;
	}
	.head {
		margin: 0;
		font-size: 0.85rem;
		color: var(--ink-faint);
		text-align: center;
	}
	.row {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-wrap: wrap;
		gap: 0.7rem;
	}
	.piece {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.3rem;
		width: 104px;
		flex: 0 0 auto;
	}
	.pull {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.1rem;
		font-size: 0.8rem;
		color: var(--ink-faint);
	}
	.mirrored {
		position: relative;
		padding-bottom: 0.6rem;
	}
	.mirror-line {
		position: absolute;
		left: -0.4rem;
		right: -0.4rem;
		bottom: 1.3rem;
		height: 0;
		border-top: 1px dashed var(--line);
	}
	@container figure (max-width: 34rem) {
		.row {
			flex-direction: column;
		}
	}
</style>
