<script lang="ts">
	// Figure B3.3: cyclic sliding and the sliding circuits set SC(x). Three
	// panels: slide a braid x step by step until it falls into a circuit;
	// compute SC(x), the union of every circuit in x's conjugacy class; then
	// decide whether a second braid y is conjugate to x by sliding y and
	// checking whether its first repeat lands in SC(x).
	import Controls from '$lib/components/ui/Controls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { UndoIcon, ClearIcon } from '$lib/icons';
	import {
		normalForm,
		nfTeX,
		nfKey,
		nfEqual,
		preferredPrefix,
		rightComplement,
		tau,
		identityPerm,
		delta,
		wordOfSimple,
		slide,
		slidingOrbit,
		slidingCircuitsSet,
		areConjugate,
		conjugate,
		fromSimple,
		type Word,
		type NF
	} from '$lib/braids/normalform';
	import BraidDiagram from './BraidDiagram.svelte';

	const MAX = 20;

	interface XPreset {
		id: string;
		label: string;
		n: number;
		word: Word;
	}
	const X_PRESETS: XPreset[] = [
		{ id: 'b3a', label: 'σ₂σ₁² (B₃)', n: 3, word: [2, 1, 1] },
		{ id: 'b3b', label: 'σ₁ (B₃)', n: 3, word: [1] },
		{ id: 'b4', label: 'a tail-then-circuit braid (B₄)', n: 4, word: [-1, -2, 1, -2, -1, -3, -2, -3] }
	];

	interface YOption {
		id: string;
		label: string;
		word: Word;
	}
	const Y_OPTIONS: Record<string, YOption[]> = {
		b3a: [
			{ id: 'y0', label: 'σ₁σ₁σ₂', word: [1, 1, 2] },
			{ id: 'y1', label: 'σ₁σ₂σ₁ (= Δ)', word: [1, 2, 1] },
			{ id: 'y2', label: 'σ₁σ₂', word: [1, 2] }
		],
		b3b: [
			{ id: 'y0', label: 'σ₂', word: [2] },
			{ id: 'y1', label: 'σ₁⁻¹', word: [-1] },
			{ id: 'y2', label: 'σ₂σ₁σ₂⁻¹', word: [2, 1, -2] }
		],
		b4: [
			{ id: 'y0', label: 'σ₁⁻¹xσ₁', word: [-1, -1, -2, 1, -2, -1, -3, -2, -3, 1] },
			{ id: 'y1', label: 'σ₁', word: [1] },
			{ id: 'y2', label: 'Δ', word: [1, 2, 1, 3, 2, 1] }
		]
	};

	let xPresetId = $state('b3a');
	let n = $state(3);
	let xWord = $state<Word>([2, 1, 1]);
	let xHistory = $state<Word[]>([]);

	let yWord = $state<Word>([1, 1, 2]);
	let yHistory = $state<Word[]>([]);
	let yPresetId = $state('y0');

	function choosePresetX(id: string) {
		const preset = X_PRESETS.find((p) => p.id === id)!;
		xPresetId = id;
		n = preset.n;
		xWord = [...preset.word];
		xHistory = [];
		const yOpts = Y_OPTIONS[id];
		yWord = yOpts ? [...yOpts[0].word] : [];
		yPresetId = yOpts ? yOpts[0].id : '';
		yHistory = [];
	}

	function setN(v: number) {
		n = v;
		xWord = xWord.filter((l) => Math.abs(l) < n);
		yWord = yWord.filter((l) => Math.abs(l) < n);
	}

	function pressX(l: number) {
		if (xWord.length >= MAX) return;
		xHistory = [...xHistory, xWord];
		xWord = [...xWord, l];
	}
	function undoX() {
		if (!xHistory.length) return;
		xWord = xHistory[xHistory.length - 1];
		xHistory = xHistory.slice(0, -1);
	}
	function clearX() {
		xHistory = [...xHistory, xWord];
		xWord = [];
	}

	function pressY(l: number) {
		if (yWord.length >= MAX) return;
		yHistory = [...yHistory, yWord];
		yWord = [...yWord, l];
	}
	function undoY() {
		if (!yHistory.length) return;
		yWord = yHistory[yHistory.length - 1];
		yHistory = yHistory.slice(0, -1);
	}
	function clearY() {
		yHistory = [...yHistory, yWord];
		yWord = [];
	}
	function chooseY(id: string) {
		const opt = (Y_OPTIONS[xPresetId] ?? []).find((o) => o.id === id);
		if (!opt) return;
		yPresetId = id;
		yHistory = [...yHistory, yWord];
		yWord = [...opt.word];
	}

	const yOptions = $derived(Y_OPTIONS[xPresetId] ?? []);

	// ── x, its normal form and preferred prefix ────────────────────────────

	const xNF = $derived(normalForm(n, xWord));
	const r = $derived(xNF.factors.length);
	const lastFactor = $derived(r > 0 ? xNF.factors[r - 1] : identityPerm(n));
	const xrInvDelta = $derived(r > 0 ? rightComplement(lastFactor) : identityPerm(n));
	const firstFlipped = $derived(r > 0 ? tau(xNF.factors[0], xNF.p) : identityPerm(n));
	const prefPerm = $derived(preferredPrefix(xNF));
	const prefTeX = $derived(nfTeX(fromSimple(n, prefPerm)));
	const xrInvDeltaTeX = $derived(nfTeX(fromSimple(n, xrInvDelta)));
	const firstFlippedTeX = $derived(nfTeX(fromSimple(n, firstFlipped)));

	const xNfWord = $derived(wordOfSimple(delta(n)).length);
	const xDiagramWord = $derived(
		(() => {
			const w: Word = [];
			const dWord = wordOfSimple(delta(n));
			for (let i = 0; i < Math.abs(xNF.p); i++) w.push(...(xNF.p > 0 ? dWord : [...dWord].reverse().map((g) => -g)));
			for (const f of xNF.factors) w.push(...wordOfSimple(f));
			return w;
		})()
	);
	const xDiagramGroups = $derived(
		(() => {
			const groups: { from: number; to: number; label?: string; color?: string }[] = [];
			let off = 0;
			if (xNF.p !== 0) {
				const len = Math.abs(xNF.p) * xNfWord;
				groups.push({ from: 0, to: len, label: `\\Delta^{${xNF.p}}`, color: 'var(--blue)' });
				off = len;
			}
			xNF.factors.forEach((f, i) => {
				const len = wordOfSimple(f).length;
				groups.push({
					from: off,
					to: off + len,
					label: `x_{${i + 1}}`,
					color: i === 0 ? 'var(--gold-bright)' : i === r - 1 ? 'var(--teal)' : 'var(--blue)'
				});
				off += len;
			});
			return groups;
		})()
	);

	// ── sliding orbit of x ──────────────────────────────────────────────────

	const orbitData = $derived(slidingOrbit(xNF));

	let revealed = $state(1);
	$effect(() => {
		xWord;
		n;
		revealed = 1;
	});

	function slideOnce() {
		revealed = Math.min(revealed + 1, orbitData.orbit.length);
	}
	function slideUntilRepeat() {
		revealed = orbitData.orbit.length;
	}

	// ── SC(x) ────────────────────────────────────────────────────────────────

	let scResult = $state<{ elements: NF[]; truncated: boolean } | null>(null);
	let scComputing = $state(false);

	function computeSC() {
		scComputing = true;
		scResult = null;
		setTimeout(() => {
			const res = slidingCircuitsSet(xNF, 40);
			scResult = { elements: res.elements, truncated: res.truncated };
			scComputing = false;
		}, 0);
	}

	function groupCircuits(elements: NF[]): number[][] {
		const idx = new Map(elements.map((e, i) => [nfKey(e), i]));
		const assigned = new Array(elements.length).fill(false);
		const groups: number[][] = [];
		for (let i = 0; i < elements.length; i++) {
			if (assigned[i]) continue;
			const group: number[] = [];
			let cur = i;
			while (!assigned[cur]) {
				assigned[cur] = true;
				group.push(cur);
				const nxt = idx.get(nfKey(slide(elements[cur])));
				if (nxt === undefined) break;
				cur = nxt;
			}
			groups.push(group);
		}
		return groups;
	}
	const scGroups = $derived(scResult ? groupCircuits(scResult.elements) : []);

	// reset SC(x) whenever x changes
	$effect(() => {
		xWord;
		n;
		scResult = null;
	});

	// ── is y conjugate to x? ─────────────────────────────────────────────────

	const yNF = $derived(normalForm(n, yWord));
	const conjResult = $derived(areConjugate(xNF, yNF));
	const checkOk = $derived(
		conjResult.conjugate && conjResult.conjugator ? nfEqual(conjugate(xNF, conjResult.conjugator), yNF) : false
	);

	function letterTeX(l: number): string {
		return l > 0 ? `\\sigma_{${l}}` : `\\sigma_{${-l}}^{-1}`;
	}
</script>

<div class="sc">
	<section class="panel">
		<h4>1 · slide x</h4>
		<div class="row-ctl">
			<Segmented value={xPresetId} options={X_PRESETS.map((p) => ({ value: p.id, label: p.label }))} label="Preset for x" onchange={choosePresetX} />
			<Segmented value={n} options={[3, 4].map((v) => ({ value: v, label: `n = ${v}` }))} label="Strand count" onchange={setN} />
		</div>

		<div class="pic" style="max-width: {(n - 1) * 32 + 32}px">
			<BraidDiagram {n} word={xDiagramWord} groups={xDiagramGroups} colW={32} rowH={26} label="The current braid x, with Δ and each canonical factor boxed" />
		</div>

		<div class="read">
			<div class="row">
				<span class="k">left normal form</span>
				<span class="v"><TeX tex={nfTeX(xNF)} /></span>
			</div>
			<div class="row">
				<span class="k">Δᵖx₁Δ⁻ᵖ</span>
				<span class="v"><TeX tex={firstFlippedTeX} /></span>
			</div>
			<div class="row">
				<span class="k">x_r⁻¹Δ <small>(room left in x_r)</small></span>
				<span class="v"><TeX tex={xrInvDeltaTeX} /></span>
			</div>
			<div class="row">
				<span class="k">𝔭(x) = Δᵖx₁Δ⁻ᵖ ∧ x_r⁻¹Δ</span>
				<span class="v gold"><TeX tex={prefTeX} /></span>
			</div>
		</div>

		<Controls>
			<span class="lbl">Build x:</span>
			{#each Array(n - 1) as _, i (i)}
				{@const g = i + 1}
				<Button onclick={() => pressX(g)} disabled={xWord.length >= MAX}><TeX tex={`\\sigma_{${g}}`} /></Button>
				<Button onclick={() => pressX(-g)} disabled={xWord.length >= MAX}><TeX tex={`\\sigma_{${g}}^{-1}`} /></Button>
			{/each}
			<Button variant="subtle" icon={UndoIcon} onclick={undoX} disabled={!xHistory.length}>Undo</Button>
			<Button variant="subtle" icon={ClearIcon} onclick={clearX} disabled={!xWord.length}>Clear</Button>
		</Controls>

		<Controls>
			<Button variant="gold" onclick={slideOnce} disabled={revealed >= orbitData.orbit.length}>Slide once</Button>
			<Button onclick={slideUntilRepeat} disabled={revealed >= orbitData.orbit.length}>Slide until it repeats</Button>
		</Controls>

		<div class="trajectory" aria-label="The sliding orbit of x">
			{#each orbitData.orbit.slice(0, revealed) as o, i (i)}
				<span class="chip" class:tail={i < orbitData.circuitStart} class:circuit={i >= orbitData.circuitStart}>
					<TeX tex={`\\mathfrak{s}^{${i}}(x)=${nfTeX(o)}`} />
				</span>
			{/each}
			{#if revealed >= orbitData.orbit.length && orbitData.orbit.length > orbitData.circuitStart}
				<span class="loop" title="sliding again returns to the circuit's first element">↻ back to step {orbitData.circuitStart}</span>
			{/if}
		</div>
		<p class="note">
			tail length {orbitData.circuitStart}, circuit length {orbitData.orbit.length - orbitData.circuitStart}
		</p>
	</section>

	<div class="lower">
		<section class="panel">
			<h4>2 · SC(x)</h4>
			<Controls>
				<Button variant="gold" onclick={computeSC} disabled={scComputing}>Compute SC(x)</Button>
			</Controls>
			{#if scComputing}
				<p class="note">computing…</p>
			{:else if scResult}
				<p class="note">
					|SC(x)| = {scResult.elements.length}{scResult.truncated ? ' (capped)' : ''}, found by conjugating every known
					element by all {n}! simple elements and keeping those that lie on a circuit.
				</p>
				<div class="sc-groups">
					{#each scGroups as group, gi (gi)}
						<div class="circuit-ring">
							{#each group as idx (idx)}
								<span class="chip circuit"><TeX tex={nfTeX(scResult.elements[idx])} /></span>
							{/each}
						</div>
					{/each}
				</div>
			{:else}
				<p class="note">not computed yet</p>
			{/if}
		</section>

		<section class="panel">
			<h4>3 · is y conjugate to x?</h4>
			<Segmented value={yPresetId} options={yOptions.map((o) => ({ value: o.id, label: o.label }))} label="Preset for y" onchange={chooseY} />
			<Controls>
				<span class="lbl">Build y:</span>
				{#each Array(n - 1) as _, i (i)}
					{@const g = i + 1}
					<Button onclick={() => pressY(g)} disabled={yWord.length >= MAX}><TeX tex={`\\sigma_{${g}}`} /></Button>
					<Button onclick={() => pressY(-g)} disabled={yWord.length >= MAX}><TeX tex={`\\sigma_{${g}}^{-1}`} /></Button>
				{/each}
				<Button variant="subtle" icon={UndoIcon} onclick={undoY} disabled={!yHistory.length}>Undo</Button>
				<Button variant="subtle" icon={ClearIcon} onclick={clearY} disabled={!yWord.length}>Clear</Button>
			</Controls>

			<div class="read">
				<div class="row">
					<span class="k">y</span>
					<span class="v mono">
						{#if yWord.length}
							{#each yWord as l, i (i)}<span class="lt"><TeX tex={letterTeX(l)} /></span>{/each}
						{:else}
							<span class="dim">nothing yet</span>
						{/if}
					</span>
				</div>
				<div class="row">
					<span class="k">ỹ <small>(first repeat when sliding y)</small></span>
					<span class="v"><TeX tex={nfTeX(conjResult.yTilde)} /></span>
				</div>
				<div class="row verdict">
					<span class="k">verdict</span>
					<span class="v">
						{#if conjResult.conjugate}
							<span class="ok">✓ conjugate</span>
						{:else}
							<span class="rose">✗ not conjugate</span>
						{/if}
					</span>
				</div>
				{#if conjResult.conjugate && conjResult.conjugator}
					<div class="row">
						<span class="k">conjugator c</span>
						<span class="v"><TeX tex={nfTeX(conjResult.conjugator)} /></span>
					</div>
					<div class="row">
						<span class="k">c⁻¹xc = y?</span>
						<span class="v">{#if checkOk}<span class="ok">✓</span>{:else}<span class="rose">✗</span>{/if}</span>
					</div>
				{/if}
			</div>
		</section>
	</div>
</div>

<style>
	.sc {
		display: grid;
		gap: 0.8rem;
	}
	.lower {
		display: grid;
		gap: 0.8rem;
	}
	@container figure (min-width: 42rem) {
		.lower {
			grid-template-columns: 1fr 1fr;
			align-items: start;
		}
	}
	.panel {
		display: grid;
		gap: 0.55rem;
	}
	h4 {
		margin: 0;
		font-size: 0.95rem;
		color: var(--ink-faint);
		font-weight: 600;
		letter-spacing: 0.01em;
	}
	.row-ctl {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem;
	}
	.pic {
		display: flex;
		justify-content: center;
		overflow-x: auto;
		margin: 0 auto;
		width: 100%;
		padding-top: 1.1rem;
	}
	.read {
		display: grid;
		gap: 0.4rem;
		font-size: 0.9rem;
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
	.v.gold {
		color: var(--gold-bright);
	}
	.v.mono {
		font-family: var(--font-mono, monospace);
	}
	.lt {
		display: inline-block;
		padding: 0.05rem 0.2rem;
	}
	.lbl {
		color: var(--ink-faint);
		font-size: 0.85rem;
	}
	.dim {
		color: var(--ink-faint);
		font-size: 0.85rem;
	}
	.ok {
		color: var(--green);
		font-weight: 600;
	}
	.rose {
		color: var(--rose);
		font-weight: 600;
	}
	.trajectory {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
	}
	.chip {
		display: inline-block;
		border: 1px solid var(--line);
		border-radius: 0.4rem;
		padding: 0.25rem 0.5rem;
		font-size: 0.85rem;
	}
	.chip.tail {
		border-color: var(--violet);
		color: var(--violet);
	}
	.chip.circuit {
		border-color: var(--gold-bright);
		color: var(--gold-bright);
		background: rgba(244, 213, 156, 0.08);
	}
	.loop {
		font-size: 0.8rem;
		color: var(--gold-bright);
	}
	.note {
		margin: 0;
		font-size: 0.85rem;
		color: var(--ink-faint);
	}
	.sc-groups {
		display: grid;
		gap: 0.5rem;
	}
	.circuit-ring {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
		padding: 0.4rem;
		border: 1px dashed var(--gold-bright);
		border-radius: 0.5rem;
	}
	.verdict .v {
		font-size: 1rem;
	}
</style>
