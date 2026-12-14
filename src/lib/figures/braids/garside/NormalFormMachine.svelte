<script lang="ts">
	// Figure B2.4: Garside's conversion of a word into Δᵖa₁⋯a_r, shown step by
	// step. Every step draws the SAME braid (its underlying permutation never
	// changes), just a different word for it — σᵢ⁻¹ ↦ Xᵢ·Δ⁻¹, the Δ⁻¹'s
	// gather at the front (flipping what they pass), whole Δ's are pulled out,
	// and what remains is cut greedily into left-weighted simple factors.
	import Controls from '$lib/components/ui/Controls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { UndoIcon, ClearIcon } from '$lib/icons';
	import { LABEL_CSS } from '../draw';
	import {
		garsideSteps,
		normalForm,
		wordOfSimple,
		delta,
		startingSet,
		finishingSet,
		type Word,
		type GarsideStep
	} from '$lib/braids/normalform';
	import BraidDiagram from './BraidDiagram.svelte';

	interface Preset {
		id: string;
		label: string;
		n: number;
		word: Word;
	}
	const PRESETS: Preset[] = [
		{ id: 'd1', label: 'σ₁σ₂⁻¹ (B₃)', n: 3, word: [1, -2] },
		{ id: 'd2', label: 'σ₁⁻¹ (B₃)', n: 3, word: [-1] },
		{ id: 'd3', label: 'σ₁⁻¹σ₂⁻¹ (B₃)', n: 3, word: [-1, -2] },
		{ id: 'd4', label: 'Δ² (B₃)', n: 3, word: [1, 2, 1, 1, 2, 1] }
	];
	const STRAND_PALETTE = [...LABEL_CSS, 'var(--green)'];
	const MAX = 16;

	let n = $state(3);
	let word = $state<Word>([1, -2]);
	let presetId = $state('d1');
	let history = $state<Word[]>([]);

	function randomWord(nn: number, len: number): Word {
		const out: number[] = [];
		for (let i = 0; i < len; i++) {
			const g = 1 + Math.floor(Math.random() * (nn - 1));
			out.push(Math.random() < 0.5 ? g : -g);
		}
		return out;
	}

	function choosePreset(id: string) {
		presetId = id;
		const p = PRESETS.find((x) => x.id === id)!;
		n = p.n;
		word = [...p.word];
		history = [];
		step = 0;
	}

	function rollRandom() {
		presetId = 'random';
		n = 4;
		word = randomWord(4, 10);
		history = [];
		step = 0;
	}

	function setN(v: number) {
		n = v;
		word = word.filter((l) => Math.abs(l) < n);
		presetId = 'custom';
		history = [];
		step = 0;
	}

	function pushHistory() {
		history = [...history, word];
	}
	function press(l: number) {
		if (word.length >= MAX) return;
		pushHistory();
		word = [...word, l];
		presetId = 'custom';
		step = 0;
	}
	function undo() {
		if (!history.length) return;
		word = history[history.length - 1];
		history = history.slice(0, -1);
		presetId = 'custom';
		step = 0;
	}
	function clear() {
		pushHistory();
		word = [];
		presetId = 'custom';
		step = 0;
	}

	let step = $state(0);

	const steps = $derived(garsideSteps(n, word));
	const stepLabels = $derived(steps.map((s) => s.label));
	const nf = $derived(normalForm(n, word));

	function sigmaTeX(l: number): string {
		return l > 0 ? `\\sigma_{${l}}` : `\\sigma_{${-l}}^{-1}`;
	}
	function wordTeX(w: Word): string {
		return w.length ? w.map(sigmaTeX).join('\\,') : '1';
	}

	type Group = { from: number; to: number; color: string };
	type Legend = { tex: string; color: string };

	/**
	 * Turn a GarsideStep's blocks into an actual signed word (Δ's spelled out)
	 * plus the boxes to draw around it, and a legend for them. (BraidDiagram's
	 * own TeX box labels are sized in real CSS pixels inside a foreignObject,
	 * so they balloon once the diagram is stretched to fill the figure's
	 * width; a plain-HTML legend under the picture avoids that and renders at
	 * the right size.)
	 */
	function diagramOf(s: GarsideStep, nn: number, originalWord: Word): { word: Word; groups: Group[]; legend: Legend[] } {
		const outWord: number[] = [];
		const groups: Group[] = [];
		const legend: Legend[] = [];
		const push = (letters: number[], color: string, tex?: string) => {
			if (!letters.length) return;
			const from = outWord.length;
			outWord.push(...letters);
			// a plain input letter, with no tex, gets no box: boxes mark the
			// pieces the step's procedure has singled out
			if (!tex) return;
			groups.push({ from, to: outWord.length, color });
			if (!legend.some((l) => l.tex === tex)) legend.push({ tex, color });
		};
		const dWord = wordOfSimple(delta(nn));
		const dInvWord = [...dWord].reverse().map((g) => -g);

		const hasInlineDelta = s.blocks.some((b) => b.tag === 'deltaInv');
		if (!hasInlineDelta && s.deltaPower !== 0) {
			const unit = s.deltaPower > 0 ? dWord : dInvWord;
			const letters = Array.from({ length: Math.abs(s.deltaPower) }).flatMap(() => unit);
			push(letters, 'var(--rose)', `\\Delta^{${s.deltaPower}}`);
		}

		let wi = 0; // pointer into originalWord, to recover which generator an X block came from
		let factorIdx = 0;
		for (const b of s.blocks) {
			if (b.tag === 'input') {
				push(b.word, 'var(--blue)');
				wi++;
			} else if (b.tag === 'X') {
				const g = -originalWord[wi];
				push(b.word, 'var(--violet)', `X_{${g}}`);
			} else if (b.tag === 'deltaInv') {
				push(dInvWord, 'var(--rose)', '\\Delta^{-1}');
				wi++;
			} else if (b.tag === 'A') {
				push(b.word, 'var(--blue)', 'A');
			} else if (b.tag === 'factor') {
				factorIdx++;
				push(b.word, factorIdx % 2 ? 'var(--gold-bright)' : 'var(--teal)', `a_{${factorIdx}}`);
			}
		}
		return { word: outWord, groups, legend };
	}

	const shown = $derived(steps[Math.min(step, steps.length - 1)]);
	const diagram = $derived(diagramOf(shown, n, word));

	const checks = $derived.by(() => {
		const out: { i: number; sTex: string; fTex: string; ok: boolean }[] = [];
		for (let i = 0; i < nf.factors.length - 1; i++) {
			const S = startingSet(nf.factors[i + 1]);
			const F = finishingSet(nf.factors[i]);
			const ok = S.every((x) => F.includes(x));
			out.push({
				i,
				sTex: `S(a_{${i + 2}})=\\{${S.join(',')}\\}`,
				fTex: `F(a_{${i + 1}})=\\{${F.join(',')}\\}`,
				ok
			});
		}
		return out;
	});
</script>

<div class="nfm">
	<div class="top ui">
		<Segmented value={presetId} options={[...PRESETS.map((p) => ({ value: p.id, label: p.label })), { value: 'random', label: 'random (B₄)' }]} label="Preset word" onchange={(v) => (v === 'random' ? rollRandom() : choosePreset(v))} />
		<Segmented value={n} options={[3, 4, 5].map((v) => ({ value: v, label: `n = ${v}` }))} label="Strand count" onchange={setN} />
	</div>

	<div class="word-row">
		<span class="k">word</span>
		<span class="v"><TeX tex={wordTeX(word)} /></span>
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

	<div class="stage">
		<div class="step-nav ui">
			<StepControls bind:step count={steps.length} labels={stepLabels} />
		</div>

		<p class="formula"><TeX tex={shown.tex} display /></p>

		<div class="pic" style="max-width: {(n - 1) * 34 + 60}px">
			<BraidDiagram
				{n}
				word={diagram.word}
				colW={34}
				rowH={28}
				endLabels
				strandColors={STRAND_PALETTE.slice(0, n)}
				groups={diagram.groups}
				label={`Step ${step + 1}: ${shown.label}, drawn as a braid diagram`}
			/>
		</div>
		{#if diagram.legend.length}
			<div class="legend" aria-hidden="true">
				{#each diagram.legend as l (l.tex)}
					<span class="chip"><span class="dot" style="background:{l.color}"></span><TeX tex={l.tex} /></span>
				{/each}
			</div>
		{/if}
		<p class="note">Same braid, different word — only the way it is spelled out changes from step to step.</p>

		{#if step === steps.length - 1}
			<div class="readout">
				<div class="row">
					<span class="k">\(p\)</span>
					<span class="v"><TeX tex={`${nf.p}`} /></span>
				</div>
				<div class="row">
					<span class="k">\(r\)</span>
					<span class="v"><TeX tex={`${nf.factors.length}`} /></span>
				</div>
				{#if nf.factors.length}
					<div class="row">
						<span class="k">factors</span>
						<span class="v"><TeX tex={nf.factors.map((f, i) => `a_{${i + 1}}=${wordTeX(wordOfSimple(f))}`).join('\\ \\ ')} /></span>
					</div>
				{:else}
					<p class="dim">No factors: the normal form is \(\Delta^{p}\) alone.</p>
				{/if}
				{#each checks as c (c.i)}
					<div class="row check">
						<span class="v"><TeX tex={`${c.sTex}\\subseteq ${c.fTex}`} /></span>
						{#if c.ok}<span class="ok">✓ left-weighted</span>{:else}<span class="rose">✗ not left-weighted</span>{/if}
					</div>
				{/each}
			</div>
		{/if}
	</div>
</div>

<style>
	.nfm {
		display: grid;
	}
	.top {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem;
		padding: 0.6rem 1.1rem 0;
	}
	.word-row {
		display: flex;
		align-items: baseline;
		gap: 0.6rem;
		padding: 0.5rem 1.1rem 0;
		font-size: 0.92rem;
	}
	.lbl {
		color: var(--ink-faint);
		font-size: 0.85rem;
	}
	.stage {
		display: grid;
		gap: 0.5rem;
		padding: 0.6rem 1.1rem 0.9rem;
	}
	.step-nav {
		display: flex;
		justify-content: center;
	}
	.formula {
		text-align: center;
		font-size: 1.1rem;
		margin: 0.2rem 0;
		min-height: 1.6rem;
	}
	.pic {
		display: flex;
		justify-content: center;
		overflow-x: auto;
		margin: 0 auto;
	}
	.note {
		text-align: center;
		color: var(--ink-faint);
		font-size: 0.82rem;
		margin: 0;
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.4rem 0.9rem;
		font-size: 0.85rem;
	}
	.chip {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		color: var(--ink-dim);
	}
	.dot {
		width: 9px;
		height: 9px;
		border-radius: 50%;
		flex: none;
	}
	.readout {
		display: grid;
		gap: 0.4rem;
		font-size: 0.92rem;
		margin-top: 0.3rem;
		padding-top: 0.5rem;
		border-top: 1px solid var(--line-faint);
	}
	.row {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 0.6rem;
		flex-wrap: wrap;
	}
	.row.check {
		justify-content: flex-start;
		gap: 0.8rem;
	}
	.k {
		color: var(--ink-faint);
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
	@container figure (max-width: 30rem) {
		.formula {
			font-size: 0.95rem;
		}
	}
</style>
