<script lang="ts">
	// The machine that computes the right descent set, at work on a word you
	// type. It reads a letter at a time and remembers one simple braid: the
	// largest that is a suffix of what it has read. The graph is the number of
	// letters in that braid after each letter. The descent set is read off the
	// last one, and the spellings of the word show the same set by hand.
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { ClearIcon, UndoIcon } from '$lib/icons';
	import { canonicalWord, DELTA_WORD, descentsOf, endings, inversions, leftNormalForm, normalTeX, OMEGA, rewriteClass, run, wordTeX, type PosWord } from '$lib/braids/descent';
	import { permWord } from '$lib/braids/config';
	import { LABEL_CSS } from './draw';

	const MAX = 14;
	/** two spellings of one braid, a fall, Δ, Δ kept, and a word whose last letter is not its only descent */
	const PRESETS: PosWord[] = [[1, 2, 1, 2], [1, 1, 2, 1], [1, 3, 2, 2, 1], DELTA_WORD, [...DELTA_WORD, 1], [1, 2, 1, 2, 3]];

	let word = $state<PosWord>([1, 2, 1, 2, 3]);

	const states = $derived(run(word));
	const heights = $derived(states.map(inversions));
	const last = $derived(states.at(-1)!);
	const isDelta = $derived(permWord(last) === permWord(OMEGA));
	/** the state in TeX: 1, a word, or Δ */
	const suffix = $derived(isDelta ? '\\Delta' : word.length === 0 ? '1' : wordTeX(canonicalWord(last)));
	const set = $derived(descentsOf(last));
	const normal = $derived(normalTeX(leftNormalForm(word)));
	const found = $derived(rewriteClass(word));
	const end = $derived(endings(found.words));
	const shown = $derived(found.words.slice(0, 6));
	const presetOn = $derived(PRESETS.findIndex((p) => p.length === word.length && p.every((l, k) => l === word[k])));

	const add = (i: number) => {
		if (word.length < MAX) word = [...word, i];
	};
	const load = (w: PosWord) => (word = [...w]);

	// the graph: after each letter, the number of letters in the state
	const X0 = 56;
	const X1 = 512;
	const x = (k: number): number => X0 + ((X1 - X0) * k) / Math.max(1, word.length);
	const y = (h: number): number => 188 - 26 * h;
</script>

<div class="dm">
	<div class="grid">
		<div class="chart">
			<Svg viewBox="0 0 540 250" maxHeight={300} label="A graph with one point per letter read: the number of letters in the simple braid the machine is holding">
				<line x1="30" x2="524" y1={y(6)} y2={y(6)} stroke="rgba(216,178,110,0.45)" stroke-dasharray="4 4" />
				<text x="26" y={y(6) + 4} text-anchor="end" class="tick" fill="var(--gold-bright)">Δ</text>
				{#each [0, 1, 2, 3, 4, 5] as h (h)}
					<line x1="30" x2="524" y1={y(h)} y2={y(h)} stroke="rgba(160,180,255,0.08)" />
					<text x="26" y={y(h) + 4} text-anchor="end" class="tick" fill="var(--ink-faint)">{h}</text>
				{/each}
				{#each heights.slice(1) as h, k (k)}
					<line x1={x(k)} y1={y(heights[k])} x2={x(k + 1)} y2={y(h)} stroke={h > heights[k] ? 'var(--gold-bright)' : h < heights[k] ? 'var(--rose)' : 'rgba(235,229,213,0.55)'} stroke-width="2.6" stroke-linecap="round" />
				{/each}
				{#each states as st, k (k)}
					{@const final = k === states.length - 1}
					<circle cx={x(k)} cy={y(heights[k])} r={final ? 8 : 5.5} fill={final ? 'var(--gold-bright)' : '#0b1120'} stroke={final ? 'var(--gold-bright)' : 'rgba(235,229,213,0.85)'} stroke-width="2" />
					<text x={x(k)} y={y(heights[k]) - 11} text-anchor="middle" class="st" fill={final ? 'var(--gold-bright)' : 'var(--ink-dim)'}>{permWord(st)}</text>
					{#if k > 0}
						<circle cx={x(k)} cy="216" r="10.5" fill={LABEL_CSS[word[k - 1] - 1]} />
						<text x={x(k)} y="220" text-anchor="middle" class="lt">{word[k - 1]}</text>
					{/if}
				{/each}
				<text x={X0} y="220" text-anchor="middle" class="tick" fill="var(--ink-faint)">start</text>
				<text x="30" y="244" class="tick" fill="var(--ink-faint)" text-anchor="start">letters in the state, after each letter of the word</text>
			</Svg>
		</div>

		<div class="read">
			<div class="row">
				<span class="k">largest simple suffix</span>
				<span class="v big"><TeX tex={suffix} /></span>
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
				<span class="k">left greedy normal form</span>
				<span class="v"><TeX tex={normal} /></span>
			</div>
			<div class="row">
				<span class="k">spellings with {word.length} letters</span>
				<span class="v">
					{#if word.length === 0}
						the empty word
					{:else}
						{found.complete ? `${found.words.length} in all` : `more than ${found.words.length}`}
						<div class="sps">
							{#each shown as w, si (si)}
								<span class="sp">
									{#each w as l, k (k)}
										<span class="sl" class:end={k === w.length - 1} style={k === w.length - 1 ? `color:${LABEL_CSS[l - 1]}` : ''}><TeX tex={`\\sigma_{${l}}`} /></span>
									{/each}
								</span>
							{/each}
							{#if found.words.length > shown.length}<span class="more">… {found.words.length - shown.length} more</span>{/if}
						</div>
					{/if}
				</span>
			</div>
			<div class="row">
				<span class="k">their last letters</span>
				<span class="v counts">
					{#each end as e, i (i)}
						<span class="cnt" class:none={e.count === 0}><TeX tex={`\\sigma_{${i + 1}}:`} /> {e.count === 0 ? 'never' : `${e.count} ${e.count === 1 ? 'time' : 'times'}`}</span>
					{/each}
				</span>
			</div>
		</div>
	</div>

	<Controls>
		<span class="lbl">Read a letter:</span>
		{#each [1, 2, 3] as i (i)}
			<button type="button" class="key" style={`color:${LABEL_CSS[i - 1]};border-color:${LABEL_CSS[i - 1]}`} onclick={() => add(i)} disabled={word.length >= MAX}><TeX tex={`\\sigma_{${i}}`} /></button>
		{/each}
		<Button variant="subtle" icon={UndoIcon} onclick={() => (word = word.slice(0, -1))} disabled={!word.length}>Remove the last letter</Button>
		<Button variant="subtle" icon={ClearIcon} onclick={() => (word = [])} disabled={!word.length}>Clear</Button>
	</Controls>
	<Controls>
		<span class="lbl">Or start from:</span>
		{#each PRESETS as p, k (k)}
			<button type="button" class="chip" class:on={presetOn === k} onclick={() => load(p)}><TeX tex={wordTeX(p)} /></button>
		{/each}
		{#if word.length >= MAX}<span class="note">That is {MAX} letters, as many as this figure takes.</span>{/if}
	</Controls>
</div>

<style>
	.dm {
		display: grid;
	}
	.grid {
		display: grid;
		grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
		align-items: center;
		gap: 0 1.6rem;
		padding: 0.3rem 1.3rem 0.7rem;
	}
	@container figure (max-width: 46rem) {
		.grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.chart :global(svg) {
		width: 100%;
	}
	.tick {
		font-family: var(--font-ui);
		font-size: 11px;
	}
	.st {
		font-family: var(--font-ui);
		font-size: 10.5px;
		font-weight: 600;
		letter-spacing: 0.03em;
	}
	.lt {
		font-family: var(--font-ui);
		font-size: 11.5px;
		font-weight: 700;
		fill: #0a0f1c;
	}
	.read {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	.row {
		display: grid;
		grid-template-columns: 9.6rem minmax(0, 1fr);
		align-items: baseline;
		column-gap: 0.8rem;
		padding: 0.5rem 0;
		border-bottom: 1px solid var(--line-faint);
	}
	.row:last-child {
		border-bottom: 0;
	}
	@container figure (max-width: 24rem) {
		.row {
			grid-template-columns: minmax(0, 1fr);
			row-gap: 0.1rem;
		}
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
		font-size: 1.4rem;
	}
	.lamps {
		display: flex;
		gap: 0.5rem;
	}
	.lamp {
		padding: 0.05rem 0.55rem;
		border-radius: 999px;
		border: 1px solid var(--line-faint);
		color: var(--ink-faint);
	}
	.lamp.on {
		border-color: var(--gold);
		background: rgba(216, 178, 110, 0.12);
		color: var(--gold-bright);
	}
	.sps {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.1rem 0.9rem;
		margin-top: 0.15rem;
	}
	.sp {
		white-space: nowrap;
	}
	.sl.end :global(.katex) {
		font-weight: 700;
	}
	.more {
		color: var(--ink-faint);
	}
	.counts {
		display: flex;
		flex-wrap: wrap;
		gap: 0.1rem 1rem;
	}
	.cnt {
		white-space: nowrap;
	}
	.cnt.none {
		color: var(--ink-faint);
	}
	.lbl {
		font-size: 0.78rem;
		color: var(--ink-dim);
	}
	.key {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 2.9rem;
		min-height: 2rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--line);
		background: rgba(255, 255, 255, 0.02);
		cursor: pointer;
	}
	.key:hover {
		background: rgba(255, 255, 255, 0.06);
	}
	.chip {
		display: inline-flex;
		align-items: center;
		font-size: 0.8rem;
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
	.note {
		font-size: 0.78rem;
		color: var(--amber);
	}
</style>
