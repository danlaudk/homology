<script lang="ts">
	// Figure B1.5: build a braid word with the generators and their inverses,
	// then turn it into another word for the same braid using only the
	// relation moves (commute, braid move, cancel, insert a cancelling pair).
	// "Same braid?" is checked against Garside's normal form, so the figure is
	// an honest witness: appending a letter (rather than applying a move)
	// genuinely changes the braid, and the readout says so.
	import Controls from '$lib/components/ui/Controls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { UndoIcon, ClearIcon } from '$lib/icons';
	import { normalForm, nfEqual, permOfWord, type Word } from '$lib/braids/normalform';
	import { LABEL_CSS } from '../draw';
	import BraidDiagram from './BraidDiagram.svelte';

	interface Challenge {
		id: string;
		label: string;
		n: number;
		start: Word;
		target: Word | null;
	}
	const CHALLENGES: Challenge[] = [
		{ id: 'c1', label: '1 · a braid move', n: 3, start: [1, 2, 1], target: [2, 1, 2] },
		{ id: 'c2', label: '2 · a commutation', n: 4, start: [1, 2, 3, 1], target: [1, 2, 1, 3] },
		{ id: 'c3', label: '3 · insert, braid, cancel', n: 3, start: [2, 1, -2], target: [-1, 2, 1] },
		{ id: 'free', label: 'Free play', n: 4, start: [], target: null }
	];
	const STRAND_PALETTE = [...LABEL_CSS, 'var(--green)'];
	const MAX = 16;

	let challengeId = $state('c1');
	const challenge = $derived(CHALLENGES.find((c) => c.id === challengeId)!);

	let n = $state(3);
	let word = $state<Word>([1, 2, 1]);
	let history = $state<Word[]>([]);
	let selected = $state<number | null>(null);
	let insertGen = $state(1);
	let flashed = $state<Set<number>>(new Set());

	function flash(indices: number[]) {
		flashed = new Set(indices);
		if (typeof window !== 'undefined') setTimeout(() => (flashed = new Set()), 650);
	}

	function chooseChallenge(id: string) {
		challengeId = id;
		const c = CHALLENGES.find((x) => x.id === id)!;
		n = c.n;
		word = [...c.start];
		history = [];
		selected = null;
		insertGen = 1;
	}

	function setN(v: number) {
		n = v;
		word = word.filter((l) => Math.abs(l) < n);
		selected = null;
	}

	function pushHistory() {
		history = [...history, word];
	}

	function press(l: number) {
		if (word.length >= MAX) return;
		pushHistory();
		word = [...word, l];
		selected = null;
	}

	function undo() {
		if (!history.length) return;
		word = history[history.length - 1];
		history = history.slice(0, -1);
		selected = null;
	}

	function clear() {
		pushHistory();
		word = [];
		selected = null;
	}

	function select(i: number) {
		selected = selected === i ? null : i;
	}

	const genOf = (l: number): number => Math.abs(l);

	const canCommute = $derived.by(() => {
		const k = selected;
		if (k === null || k + 1 >= word.length) return false;
		return Math.abs(genOf(word[k]) - genOf(word[k + 1])) >= 2;
	});
	const canBraid = $derived.by(() => {
		const k = selected;
		if (k === null || k + 2 >= word.length) return false;
		const [a, b, c] = [word[k], word[k + 1], word[k + 2]];
		const ga = genOf(a);
		const gb = genOf(b);
		const gc = genOf(c);
		const sameSign = Math.sign(a) === Math.sign(b) && Math.sign(b) === Math.sign(c);
		return sameSign && ga === gc && Math.abs(ga - gb) === 1;
	});
	const canCancel = $derived.by(() => {
		const k = selected;
		if (k === null || k + 1 >= word.length) return false;
		return word[k] === -word[k + 1];
	});

	function doCommute() {
		const k = selected!;
		pushHistory();
		const w = [...word];
		[w[k], w[k + 1]] = [w[k + 1], w[k]];
		word = w;
		flash([k, k + 1]);
	}
	function doBraid() {
		const k = selected!;
		pushHistory();
		const w = [...word];
		[w[k], w[k + 1], w[k + 2]] = [w[k + 1], w[k], w[k + 1]];
		word = w;
		flash([k, k + 1, k + 2]);
	}
	function doCancel() {
		const k = selected!;
		pushHistory();
		word = [...word.slice(0, k), ...word.slice(k + 2)];
		selected = null;
	}
	function doInsert(order: 'pos-first' | 'neg-first') {
		const k = selected;
		if (k === null) return;
		pushHistory();
		const pair = order === 'pos-first' ? [insertGen, -insertGen] : [-insertGen, insertGen];
		word = [...word.slice(0, k), ...pair, ...word.slice(k)];
		selected = k + 2;
		flash([k, k + 1]);
	}

	const perm = $derived(permOfWord(n, word));
	const expSum = $derived(word.reduce((s, l) => s + Math.sign(l), 0));
	const startNF = $derived(normalForm(n, challenge.start));
	const curNF = $derived(normalForm(n, word));
	const sameAsStart = $derived(nfEqual(curNF, startNF));
	const atTarget = $derived(challenge.target !== null && word.length === challenge.target.length && word.every((l, i) => l === challenge.target![i]));

	function letterTeX(l: number): string {
		return l > 0 ? `\\sigma_{${l}}` : `\\sigma_{${-l}}^{-1}`;
	}
	function permTeX(p: number[]): string {
		return `\\begin{pmatrix}${p.map((_, i) => i + 1).join('&')}\\\\${p.map((v) => v + 1).join('&')}\\end{pmatrix}`;
	}
</script>

<div class="wb">
	<div class="top ui">
		<Segmented value={challengeId} options={CHALLENGES.map((c) => ({ value: c.id, label: c.label }))} label="Challenge" onchange={chooseChallenge} />
		{#if challengeId === 'free'}
			<Segmented value={n} options={[3, 4, 5].map((v) => ({ value: v, label: `n = ${v}` }))} label="Strand count" onchange={setN} />
		{/if}
	</div>

	<div class="grid">
		<div class="pic">
			<BraidDiagram
				{n}
				{word}
				colW={38}
				rowH={32}
				endLabels
				strandColors={STRAND_PALETTE.slice(0, n)}
				highlights={selected !== null ? [{ from: selected, to: selected + 1, color: 'var(--gold-bright)' }] : []}
				label="The current braid word, drawn as crossing strands"
			/>
		</div>

		<div class="read">
			<div class="row words">
				<span class="k">your word</span>
				<span class="v mono">
					{#if word.length}
						{#each word as l, i (i)}
							<button
								type="button"
								class="lt"
								class:on={selected === i}
								class:flash={flashed.has(i)}
								style="color: {STRAND_PALETTE[genOf(l) - 1]}"
								onclick={() => select(i)}
								title="Click for the moves that apply here"
							>
								<TeX tex={letterTeX(l)} />
							</button>
						{/each}
					{:else}
						<span class="dim">nothing yet: press a generator below</span>
					{/if}
				</span>
			</div>
			<div class="row">
				<span class="k">length</span>
				<span class="v"><TeX tex={`${word.length}`} /></span>
			</div>
			<div class="row">
				<span class="k">exponent sum <small>(never changes under a move)</small></span>
				<span class="v"><TeX tex={`${expSum}`} /></span>
			</div>
			<div class="row">
				<span class="k">permutation</span>
				<span class="v"><TeX tex={permTeX(perm)} /></span>
			</div>
			<div class="row">
				<span class="k">same braid as the starting word?</span>
				<span class="v">
					{#if sameAsStart}<span class="ok">✓ yes</span>{:else}<span class="rose">✗ no</span>{/if}
				</span>
			</div>
			{#if atTarget}<p class="target">Target reached</p>{/if}
		</div>
	</div>

	<Controls>
		<span class="lbl">Add a letter:</span>
		{#each Array(n - 1) as _, i (i)}
			{@const g = i + 1}
			<Button onclick={() => press(g)} disabled={word.length >= MAX}><TeX tex={`\\sigma_{${g}}`} /></Button>
			<Button onclick={() => press(-g)} disabled={word.length >= MAX}><TeX tex={`\\sigma_{${g}}^{-1}`} /></Button>
		{/each}
		<Button variant="subtle" icon={UndoIcon} onclick={undo} disabled={!history.length}>Undo</Button>
		<Button variant="subtle" icon={ClearIcon} onclick={clear} disabled={!word.length}>Clear</Button>
	</Controls>

	<Controls>
		<span class="lbl">Moves at the selected letter:</span>
		<Button onclick={doCommute} disabled={!canCommute}>Commute with next</Button>
		<Button onclick={doBraid} disabled={!canBraid}>Braid move</Button>
		<Button onclick={doCancel} disabled={!canCancel}>Cancel</Button>
		<span class="lbl">Insert before it:</span>
		<Segmented value={insertGen} options={Array.from({ length: n - 1 }, (_, i) => ({ value: i + 1, label: `${i + 1}` }))} label="Which generator to insert" onchange={(v) => (insertGen = v)} />
		<Button onclick={() => doInsert('pos-first')} disabled={selected === null}><TeX tex={`\\sigma_{${insertGen}}\\sigma_{${insertGen}}^{-1}`} /></Button>
		<Button onclick={() => doInsert('neg-first')} disabled={selected === null}><TeX tex={`\\sigma_{${insertGen}}^{-1}\\sigma_{${insertGen}}`} /></Button>
	</Controls>
</div>

<style>
	.wb {
		display: grid;
	}
	.top {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem;
		padding: 0.4rem 1.1rem 0;
	}
	.grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr);
		align-items: center;
		gap: 0.6rem 1.4rem;
		padding: 0.6rem 1.1rem;
	}
	.pic {
		display: flex;
		justify-content: center;
	}
	.read {
		display: grid;
		gap: 0.45rem;
		font-size: 0.92rem;
	}
	.row {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 0.6rem;
		flex-wrap: wrap;
	}
	.k {
		color: var(--ink-faint);
	}
	.k small {
		opacity: 0.8;
	}
	.v.mono {
		font-family: var(--font-mono, monospace);
	}
	.words .v {
		display: flex;
		flex-wrap: wrap;
		gap: 0.15rem;
	}
	.lt {
		border: 1px solid transparent;
		border-radius: 0.35rem;
		background: none;
		padding: 0.1rem 0.25rem;
		min-height: 32px;
		min-width: 32px;
		cursor: pointer;
		font-size: 1.05rem;
	}
	.lt:hover,
	.lt:focus-visible {
		border-color: var(--line);
	}
	.lt.on {
		border-color: var(--gold-bright);
		background: rgba(244, 213, 156, 0.12);
	}
	.lt.flash {
		animation: flash-gold 0.65s ease;
	}
	@keyframes flash-gold {
		0% {
			background: rgba(244, 213, 156, 0.55);
		}
		100% {
			background: transparent;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.lt.flash {
			animation: none;
			background: rgba(244, 213, 156, 0.3);
		}
	}
	.dim {
		color: var(--ink-faint);
		font-size: 0.85rem;
	}
	.ok {
		color: var(--green);
	}
	.rose {
		color: var(--rose);
	}
	.target {
		grid-column: 1 / -1;
		color: var(--green);
		font-weight: 600;
		margin: 0;
	}
	.lbl {
		color: var(--ink-faint);
		font-size: 0.85rem;
	}
	@container figure (max-width: 30rem) {
		.grid {
			grid-template-columns: 1fr;
		}
	}
</style>
