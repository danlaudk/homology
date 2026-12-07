<script lang="ts">
	// The 24 simple braids of B₄, one vertex each, joined when they differ by
	// one crossing. Pick one: its diagram, its permutation, and where that
	// permutation falls, which is its right descent set.
	import Svg from '$lib/components/svg/Svg.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { canonicalWord, descentsOf, inversions, permutohedron, SIMPLES, spelledEndingWith, wordTeX } from '$lib/braids/descent';
	import { permWord, type Perm, type Pt } from '$lib/braids/config';
	import { braidStrands, LABEL_CSS, strandPieces } from './draw';

	const layout = permutohedron();
	const N = 4;
	/** position of a simple braid on the map */
	const at = (p: Perm): [number, number] => [layout.pos[permWord(p)][0], layout.pos[permWord(p)][1]];
	const where = (q: Record<string, Pt>, p: Perm): [number, number] => [q[permWord(p)][0], q[permWord(p)][1]];

	let chosen = $state('3214');
	const cur = $derived(SIMPLES.find((p) => permWord(p) === chosen)!);
	const word = $derived(canonicalWord(cur));
	const isDelta = $derived(word.length === 6);
	const set = $derived(descentsOf(cur));
	const strands = $derived(braidStrands(word, N));
	/** a spelling ending in σᵢ, for each generator that is a descent */
	const endings = $derived([1, 2, 3].map((i) => spelledEndingWith(cur, i)));

	const U = 50; // px between strands
	const V = 34; // px between crossings
	const X0 = 20;
	const Y0 = 22;
</script>

<div class="sb">
	<div class="grid">
		<div class="map">
			<Svg viewBox="0 0 560 560" maxHeight={520} label="The 24 simple braids of B₄, each labelled by its permutation. Click one.">
				<g transform="translate(280 280)">
					{#each layout.edges as [a, b] (permWord(a) + permWord(b))}
						{@const p = at(a)}
						{@const q = at(b)}
						<line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="rgba(160,180,255,0.34)" stroke-width="1.3" />
					{/each}
					{#each SIMPLES as p (permWord(p))}
						{@const [x, y] = at(p)}
						{@const on = permWord(p) === chosen}
						{@const kin = !on && descentsOf(p).join('') === set.join('')}
						<circle cx={x} cy={y} r="19" fill="transparent" class="hit" role="button" tabindex="0" aria-label={`Simple braid with permutation ${permWord(p)}`} aria-pressed={on} onclick={() => (chosen = permWord(p))} onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), (chosen = permWord(p)))} />
						<circle cx={x} cy={y} r="10.5" fill={`rgba(164,147,255,${0.14 + 0.085 * inversions(p)})`} stroke={on ? 'var(--gold-bright)' : kin ? 'var(--teal)' : 'rgba(164,147,255,0.75)'} stroke-width={on || kin ? 2.4 : 1.4} pointer-events="none" />
					{/each}
					{#each SIMPLES as p (permWord(p))}
						{@const [lx, ly] = where(layout.label, p)}
						{@const on = permWord(p) === chosen}
						{@const kin = !on && descentsOf(p).join('') === set.join('')}
						<text x={lx} y={ly + 4.5} text-anchor="middle" class="lbl" fill={on ? 'var(--gold-bright)' : kin ? 'var(--teal)' : 'var(--ink-dim)'} pointer-events="none">{permWord(p)}</text>
					{/each}
				</g>
				<text x="12" y="548" class="key" fill="var(--ink-faint)">each label is the permutation, read 1 2 3 4 · teal: the same descent set as the one chosen</text>
			</Svg>
		</div>

		<div class="detail">
			<div class="pic">
				<Svg viewBox="0 0 190 250" maxHeight={250} label="The chosen simple braid drawn with four strands: two strands cross at most once">
					<g transform={`translate(${X0} ${Y0}) scale(${U} ${V})`}>
						{#each strands as st, i (i)}
							{#each strandPieces(st, 0.42) as d, k (k)}
								<path d={d} fill="none" stroke={LABEL_CSS[i]} stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
							{/each}
						{/each}
					</g>
					{#each [0, 1, 2, 3] as i (i)}
						<text x={X0 + U * i} y="13" text-anchor="middle" class="num" fill={LABEL_CSS[i]}>{i + 1}</text>
						<text x={X0 + U * i} y={Y0 + V * word.length + 23} text-anchor="middle" class="num" fill={LABEL_CSS[cur[i] - 1]}>{cur[i]}</text>
					{/each}
				</Svg>
			</div>
			<div class="read">
				<div class="row">
					<span class="k">the braid</span>
					<span class="v big"><TeX tex={isDelta ? '\\Delta' : wordTeX(word)} /></span>
				</div>
				<div class="row">
					<span class="k">letters</span>
					<span class="v">{word.length} of 6</span>
				</div>
				<div class="row">
					<span class="k">its permutation</span>
					<span class="v perm">
						{#each cur as digit, i (i)}
							{#if i > 0}
								<span class="fall" class:yes={set.includes(i)}>{set.includes(i) ? 'falls' : ''}</span>
							{/if}
							<span class="digit" style="color: {LABEL_CSS[digit - 1]}">{digit}</span>
						{/each}
					</span>
				</div>
				<div class="row">
					<span class="k">right descent set</span>
					<span class="v lamps">
						{#each [1, 2, 3] as i (i)}
							<span class="lamp" class:on={set.includes(i)}><TeX tex={`\\sigma_{${i}}`} /></span>
						{/each}
					</span>
				</div>
				<div class="row">
					<span class="k">spelled to end in</span>
					<span class="v ends">
						{#each endings as w, i (i)}
							{#if w}<span class="end"><TeX tex={`\\sigma_{${i + 1}}:`} /> <TeX tex={wordTeX(w)} /></span>{/if}
						{/each}
					</span>
				</div>
			</div>
		</div>
	</div>
</div>

<style>
	.sb {
		display: grid;
	}
	.grid {
		display: grid;
		grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
		align-items: center;
		gap: 0 1.6rem;
		padding: 0.3rem 1.3rem 0.6rem;
	}
	@container figure (max-width: 46rem) {
		.grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.map,
	.detail,
	.pic,
	.read {
		min-width: 0;
	}
	.map :global(svg),
	.pic :global(svg) {
		width: 100%;
	}
	.lbl {
		font-family: var(--font-ui);
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.04em;
	}
	.key {
		font-family: var(--font-ui);
		font-size: 11px;
	}
	.hit {
		cursor: pointer;
	}
	.hit:focus-visible {
		outline: none;
		stroke: var(--gold-bright);
		stroke-width: 1.5;
		stroke-dasharray: 3 3;
	}
	.detail {
		display: grid;
		grid-template-columns: minmax(0, 0.72fr) minmax(0, 1.28fr);
		align-items: center;
		gap: 0 1rem;
	}
	@container figure (max-width: 30rem) {
		.detail {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.num {
		font-family: var(--font-ui);
		font-size: 13px;
		font-weight: 650;
	}
	.read {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	.row {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: 0.05rem;
		padding: 0.38rem 0;
		border-bottom: 1px solid var(--line-faint);
	}
	.row:last-child {
		border-bottom: 0;
	}
	.k {
		font-size: 0.64rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--ink-faint);
	}
	.v {
		min-width: 0;
		font-size: 0.9rem;
		color: var(--ink-bright);
	}
	.v :global(.katex) {
		font-size: 1.04rem;
	}
	.big :global(.katex) {
		font-size: 1.45rem;
	}
	.perm {
		display: flex;
		align-items: baseline;
		gap: 0.1rem;
	}
	.digit {
		font-family: var(--font-ui);
		font-size: 1.15rem;
		font-weight: 650;
	}
	.fall {
		width: 2.5rem;
		font-family: var(--font-ui);
		font-size: 0.64rem;
		text-align: center;
	}
	.fall.yes {
		color: var(--gold-bright);
	}
	.lamps {
		display: flex;
		gap: 0.45rem;
	}
	.lamp {
		padding: 0.05rem 0.5rem;
		border-radius: 999px;
		border: 1px solid var(--line-faint);
		color: var(--ink-faint);
	}
	.lamp.on {
		border-color: var(--gold);
		background: rgba(216, 178, 110, 0.12);
		color: var(--gold-bright);
	}
	.ends {
		display: grid;
		gap: 0.1rem;
	}
</style>
