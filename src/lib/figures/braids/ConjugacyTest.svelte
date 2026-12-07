<script lang="ts">
	// The two decision problems of the paper's section 5, on two braids of B₃
	// that you choose: are they the same braid, and are they conjugate? Each
	// answer is computed. On the way the readout shows which invariant settles
	// the question, and how cheap it was.
	import Controls from '$lib/components/ui/Controls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { UndoIcon } from '$lib/icons';
	import { braid, classBounds, conjugateQ, exponentSum, findConjugator, inf, key, normalTeX, sup, ultraSummit, type Nf } from '$lib/braids/garside';
	import { letter, letterTeX, wordTeX, type Letter, type Word } from '$lib/braids/words';

	const MAX = 8;
	const SIDES = ['omega', 'beta'] as const;
	const REACH = 6;

	/** the fourth pair is ab⁻¹ and its conjugate by baa; the last pair shares Inf and Sup and is conjugate all the same */
	const PAIRS: { label: string; omega: Word; beta: Word }[] = [
		{ label: 'The relation', omega: [0, 1, 0], beta: [1, 0, 1] },
		{ label: 'Undo, then redo', omega: [0, -2, -1], beta: [0, -1, 0, -2, -1] },
		{ label: 'Conjugate', omega: [0, -2], beta: [-2, 0] },
		{ label: 'Conjugate, far apart', omega: [0, -2], beta: [-1, -1, -2, 0, -2, 1, 0, 0] },
		{ label: 'Another exponent sum', omega: [0, -2], beta: [0, 1] },
		{ label: 'Same exponent sum, other Inf', omega: [0, -2], beta: [0, 0, -2, -2] },
		{ label: 'Same Inf and Sup, conjugate', omega: [0, 0, -2, -2], beta: [0, 0, 1, -1, -1, -2, -2, 1] }
	];

	let omega = $state<Word>(PAIRS[2].omega);
	let beta = $state<Word>(PAIRS[2].beta);

	const x = $derived(braid(omega));
	const y = $derived(braid(beta));
	const same = $derived(key(x) === key(y));
	const conjugates_ = $derived(same || conjugateQ(x, y));
	const bx = $derived(classBounds(x));
	const by = $derived(classBounds(y));
	const ux = $derived(ultraSummit(x));
	const uy = $derived(ultraSummit(y));
	/** the first invariant on which the two braids disagree, or null if none did before the summit sets */
	const stoppedBy = $derived.by(() => {
		if (exponentSum(x) !== exponentSum(y)) return 'the exponent sum';
		if (bx.inf !== by.inf || bx.sup !== by.sup) return 'Inf and Sup, the extreme infimum and supremum of the class';
		if (!conjugates_) return 'only the summit sets: every number agreed, the sets did not';
		return null;
	});
	const alpha = $derived.by(() => {
		if (!conjugates_ || same) return null;
		return findConjugator(x, y, REACH);
	});
	/** the conjugator as TeX */
	const alphaTeX = $derived(alpha ? `\\alpha = ${wordTeX(alpha)}` : '');
	const pairOn = $derived(PAIRS.findIndex((p) => key(braid(p.omega)) === key(x) && key(braid(p.beta)) === key(y)));

	function press(which: 'omega' | 'beta', l: Letter) {
		if (which === 'omega') omega = omega.length >= MAX ? omega : [...omega, l];
		else beta = beta.length >= MAX ? beta : [...beta, l];
	}
	function load(k: number) {
		omega = [...PAIRS[k].omega];
		beta = [...PAIRS[k].beta];
	}

	/** one line per invariant, cheapest first: a difference in any one of them settles the question */
	const rows = $derived.by(() => {
		const list = [
			{ name: 'exponent sum e', kind: 'e', vx: `${exponentSum(x)}`, vy: `${exponentSum(y)}`, tex: false },
			{ name: 'inf and sup', kind: '', vx: `(${inf(x)}, ${sup(x)})`, vy: `(${inf(y)}, ${sup(y)})`, tex: false },
			{ name: 'normal form', kind: '', vx: normalTeX(x), vy: normalTeX(y), tex: true },
			{ name: 'Inf and Sup of the class', kind: 'Inf', vx: `(${bx.inf}, ${bx.sup})`, vy: `(${by.inf}, ${by.sup})`, tex: false },
			{ name: 'the ultra summit set', kind: 'U', vx: `${ux.length} braid${ux.length === 1 ? '' : 's'}`, vy: `${uy.length} braid${uy.length === 1 ? '' : 's'}`, tex: false }
		];
		return list;
	});
</script>

<div class="ct">
	<div class="pair ui">
		{#each SIDES as which (which)}
			{@const word = which === 'omega' ? omega : beta}
			<div class="builder" class:diff={!same && which === 'beta'}>
				<span class="k">{which === 'omega' ? 'the first braid ω' : 'the second braid β'}</span>
				<div class="word">
					{#if word.length}
						{#each word as l, i (i)}<span class="lt" style="color: {l === 0 || l === -1 ? 'var(--gold-bright)' : 'var(--teal)'}"><TeX tex={letterTeX(l)} /></span>{/each}
					{:else}<span class="dim">the identity: press a letter</span>{/if}
				</div>
				<div class="keys">
					<Button onclick={() => press(which, letter(0))} disabled={word.length >= MAX}>a</Button>
					<Button onclick={() => press(which, letter(0, false))} disabled={word.length >= MAX}>a⁻¹</Button>
					<Button onclick={() => press(which, letter(1))} disabled={word.length >= MAX}>b</Button>
					<Button onclick={() => press(which, letter(1, false))} disabled={word.length >= MAX}>b⁻¹</Button>
					<Button variant="subtle" icon={UndoIcon} onclick={() => (which === 'omega' ? (omega = omega.slice(0, -1)) : (beta = beta.slice(0, -1)))} disabled={!word.length}>Remove</Button>
				</div>
			</div>
		{/each}
	</div>

	<table class="inv ui">
		<thead>
			<tr><th>invariant</th><th>ω</th><th>β</th></tr>
		</thead>
		<tbody>
			{#each rows as row, i (row.name)}
				<tr class:stop={!conjugates_ && row.kind && row.vx !== row.vy && !rows.slice(0, i).some((r) => r.kind && r.vx !== r.vy)}>
					<td>{row.name}</td>
					<td>
						{#if row.tex}<TeX tex={row.vx} />{:else}{row.vx}{/if}
					</td>
					<td>
						{#if row.tex}<TeX tex={row.vy} />{:else}{row.vy}{/if}
					</td>
				</tr>
			{/each}
		</tbody>
	</table>

	<div class="verdicts ui">
		<p class="verdict" class:yes={same}>
			<span class="q">Same braid?</span>
			{#if same}<span class="ans ok">yes</span> the normal forms agree, so the words spell the same element of <TeX tex={'B_3'} />.{:else}<span class="ans no">no</span> the normal forms differ.{/if}
		</p>
		<p class="verdict" class:yes={conjugates_}>
			<span class="q">Conjugate?</span>
			{#if conjugates_}
				{#if same}<span class="ans ok">yes</span> trivially: any braid conjugates itself.
				{:else if alpha !== null}<span class="ans ok">yes</span> with <TeX tex={String.raw`\beta = \alpha^{-1}\omega\alpha`} /> for <TeX tex={alphaTeX} />, a word of {alpha.length} letter{alpha.length === 1 ? '' : 's'}.
				{:else}<span class="ans ok">yes</span> the summit sets agree. No conjugator of at most {REACH} letters turned up, so none is shown.{/if}
			{:else}
				<span class="ans no">no</span> settled by <b>{stoppedBy}</b>.
			{/if}
		</p>
	</div>

	<Controls>
		<span class="lbl">Try a pair:</span>
		{#each PAIRS as p, k (p.label)}
			<button type="button" class="chip" class:on={pairOn === k} onclick={() => load(k)}>{p.label}</button>
		{/each}
	</Controls>
	<p class="note">The ultra summit set is computed in full. The conjugator comes from a search over words of at most {REACH} letters.</p>
</div>

<style>
	.ct {
		display: grid;
	}
	.pair {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: 0 1.4rem;
		padding: 0.6rem 1.3rem 0.3rem;
	}
	@container figure (max-width: 30rem) {
		.pair {
			grid-template-columns: minmax(0, 1fr);
			gap: 0.6rem 0;
		}
	}
	.k {
		font-size: 0.64rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--ink-faint);
	}
	.word {
		min-height: 2.2rem;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.15rem;
		padding: 0.25rem 0 0.35rem;
	}
	.lt :global(.katex) {
		font-size: 1.35rem;
	}
	.dim {
		color: var(--ink-faint);
		font-size: 0.86rem;
	}
	.keys {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
	}
	.inv {
		width: calc(100% - 2.6rem);
		margin: 0.5rem 1.3rem 0.2rem;
		border-collapse: collapse;
		font-size: 0.86rem;
		color: var(--ink-bright);
	}
	.inv th {
		text-align: left;
		font-size: 0.64rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--ink-faint);
		font-weight: 600;
		padding: 0.3rem 0.5rem 0.3rem 0;
		border-bottom: 1px solid var(--line);
	}
	.inv td {
		padding: 0.32rem 0.5rem 0.32rem 0;
		border-bottom: 1px solid var(--line-faint);
	}
	.inv td:first-child {
		color: var(--ink-dim);
	}
	.inv :global(.katex) {
		font-size: 1rem;
	}
	.inv tr.stop td {
		color: var(--gold-bright);
	}
	.verdicts {
		padding: 0.2rem 1.3rem 0.4rem;
	}
	.verdict {
		margin: 0.35rem 0;
		padding: 0.5rem 0.8rem;
		border-radius: var(--radius-sm);
		font-size: 0.9rem;
		line-height: 1.5;
		color: var(--ink-bright);
		border: 1px solid var(--line-faint);
	}
	.verdict.yes {
		border-color: rgba(120, 200, 190, 0.35);
		background: rgba(120, 200, 190, 0.06);
	}
	.q {
		font-weight: 650;
		color: var(--ink);
		margin-right: 0.4rem;
	}
	.ans {
		font-weight: 650;
		margin-right: 0.4rem;
	}
	.ok {
		color: var(--green);
	}
	.no {
		color: var(--rose);
	}
	.verdict :global(.katex) {
		font-size: 1.02rem;
	}
	.lbl {
		font-size: 0.78rem;
		color: var(--ink-dim);
	}
	.chip {
		font: inherit;
		font-size: 0.78rem;
		min-height: 2rem;
		padding: 0.28rem 0.7rem;
		border-radius: 999px;
		border: 1px solid var(--line-faint);
		background: rgba(255, 255, 255, 0.02);
		color: var(--ink-dim);
		cursor: pointer;
	}
	.chip:hover {
		color: var(--ink-bright);
		border-color: var(--line);
	}
	.chip.on {
		color: var(--gold-bright);
		border-color: var(--line-strong);
		background: rgba(216, 178, 110, 0.12);
	}
	@media (pointer: coarse) {
		.chip {
			min-height: 2.5rem;
		}
	}
	.note {
		margin: 0;
		padding: 0 0.6rem 0.5rem 1.1rem;
		font-size: 0.78rem;
		color: var(--ink-faint);
	}
</style>
