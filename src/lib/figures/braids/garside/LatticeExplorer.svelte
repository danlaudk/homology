<script lang="ts">
	// Figure B2.2: two Hasse diagrams drawn the same way — the divisors of 60
	// under divisibility, and the simple elements (prefixes of Δ) of B₃⁺/B₄⁺
	// under ≼ — so the reader can click a pair and watch their meet ∧ and
	// join ∨ appear, and compare the two worlds.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import BraidDiagram from './BraidDiagram.svelte';
	import {
		buildBraidLattice,
		buildNumberLattice,
		braidId,
		gcdNum,
		lcmNum,
		meetJoinBraid,
		numberId,
		permKey,
		type LatticeGraph,
		type LatticeNode
	} from './latticeData';
	import { delta, permOfWord, wordOfSimple, type Perm } from '$lib/braids/normalform';

	type SetId = 'div60' | 'b3' | 'b4';
	const SETS: { value: SetId; label: string }[] = [
		{ value: 'div60', label: 'divisors of 60' },
		{ value: 'b3', label: 'B₃⁺ (6 simple braids)' },
		{ value: 'b4', label: 'B₄⁺ (24 simple braids)' }
	];

	const num60 = buildNumberLattice();
	const braid3 = buildBraidLattice(3);
	const braid4 = buildBraidLattice(4);

	function defaultsFor(id: SetId): [string, string] {
		if (id === 'div60') return [numberId(12), numberId(20)];
		if (id === 'b3') return [braidId(permOfWord(3, [1])), braidId(permOfWord(3, [2]))];
		return [braidId(permOfWord(4, [1])), braidId(permOfWord(4, [3]))];
	}

	// default state: B₃⁺ with σ₁ and σ₂ already chosen
	let setId = $state<SetId>('b3');
	let [initA, initB] = defaultsFor('b3');
	let a = $state<string | null>(initA);
	let b = $state<string | null>(initB);

	const graph = $derived<LatticeGraph>(setId === 'div60' ? num60 : setId === 'b3' ? braid3 : braid4);

	function choose(id: string) {
		if (a === null || b !== null) {
			a = id;
			b = null;
			return;
		}
		if (id === a) {
			a = null;
			return;
		}
		b = id;
	}

	function clear() {
		a = null;
		b = null;
	}

	function changeSet(id: SetId) {
		setId = id;
		[a, b] = defaultsFor(id);
	}

	const nodeA = $derived(a ? graph.byId.get(a) : undefined);
	const nodeB = $derived(b ? graph.byId.get(b) : undefined);

	// B₄⁺ has 24 nodes: labelling all of them at once is unreadable, so only
	// a, b, their meet/join, and whichever node the reader is pointed at or
	// has focused get a word label — everyone else is identified by the
	// (now bigger) mini braid picture alone
	let hoverId = $state<string | null>(null);
	let focusId = $state<string | null>(null);

	function texOfSimple(n: number, p: Perm): string {
		const w = wordOfSimple(p);
		if (w.length === 0) return '1';
		if (permKey(p) === permKey(delta(n))) return '\\Delta';
		return w.map((i) => `\\sigma_{${i}}`).join('');
	}

	interface Result {
		meetId: string;
		joinId: string;
		meetTex: string;
		joinTex: string;
		aPrecedesB: boolean;
		bPrecedesA: boolean;
	}

	const result = $derived.by((): Result | undefined => {
		if (!nodeA || !nodeB) return undefined;
		if (nodeA.kind === 'number' && nodeB.kind === 'number') {
			const va = nodeA.value;
			const vb = nodeB.value;
			const g = gcdNum(va, vb);
			const l = lcmNum(va, vb);
			return {
				meetId: numberId(g),
				joinId: numberId(l),
				meetTex: String(g),
				joinTex: String(l),
				aPrecedesB: vb % va === 0,
				bPrecedesA: va % vb === 0
			};
		}
		if (nodeA.kind === 'braid' && nodeB.kind === 'braid') {
			const n = nodeA.perm.length;
			const { meet, join, aPrecedesB, bPrecedesA } = meetJoinBraid(nodeA.perm, nodeB.perm);
			return {
				meetId: braidId(meet),
				joinId: braidId(join),
				meetTex: resultTex(n, meet),
				joinTex: resultTex(n, join),
				aPrecedesB,
				bPrecedesA
			};
		}
		return undefined;
	});

	// every node on some monotone edge-path from `from` to `to`; the graph is
	// small and graded (edges only go up a level), so a plain DFS is enough
	function onSomePath(from: string, to: string, forward: Map<string, string[]>): Set<string> {
		const onPath = new Set<string>();
		function dfs(id: string, path: string[]): void {
			if (id === to) {
				for (const p of path) onPath.add(p);
				return;
			}
			for (const next of forward.get(id) ?? []) {
				if (path.includes(next)) continue;
				dfs(next, [...path, next]);
			}
		}
		dfs(from, [from]);
		return onPath;
	}

	const shaded = $derived.by((): Set<string> => {
		if (!result || !a || !b) return new Set();
		const forward = new Map<string, string[]>();
		for (const e of graph.edges) {
			if (!forward.has(e.from)) forward.set(e.from, []);
			forward.get(e.from)!.push(e.to);
		}
		return new Set([
			...onSomePath(result.meetId, a, forward),
			...onSomePath(result.meetId, b, forward),
			...onSomePath(a, result.joinId, forward),
			...onSomePath(b, result.joinId, forward)
		]);
	});

	function classify(id: string): 'a' | 'b' | 'meet' | 'join' | 'path' | 'plain' {
		if (id === a) return 'a';
		if (id === b) return 'b';
		if (result?.meetId === id) return 'meet';
		if (result?.joinId === id) return 'join';
		if (shaded.has(id)) return 'path';
		return 'plain';
	}

	const bounds = $derived.by(() => {
		const xs = graph.nodes.map((n) => n.x);
		const ys = graph.nodes.map((n) => n.y);
		return { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
	});

	const isNumbers = $derived(setId === 'div60');
	const isB4 = $derived(setId === 'b4');

	// a figure this wide (~830px plate) still shrinks to a phone's column; below
	// that the B₄⁺ permutohedron switches from mini-braid tiles to plain
	// labelled pills (point (1) of the phone fix) — measured from a wrapper div
	// around the <Svg>, since the component only knows its own viewBox, not the
	// pixels it ends up rendered at
	let containerWidth = $state(0);
	const isPillMode = $derived(isB4 && containerWidth > 0 && containerWidth < 560);

	// B₄⁺'s permutohedron gets its own (asymmetric) scale: wide, to fill the
	// plate's width with its bigger mini braids, but less tall per level than
	// that would suggest, so the whole diagram doesn't need to shrink to fit
	// under a height cap (which would shrink the labels right along with it).
	// In pill mode there's no mini braid to make room for, so the grid is much
	// tighter — just enough per pill for a ≥32px touch target and a legible word.
	const scaleX = $derived(isNumbers ? 150 : !isB4 ? 150 : isPillMode ? 72 : 190);
	const scaleY = $derived(isNumbers ? 150 : !isB4 ? 150 : isPillMode ? 58 : 150);
	const padX = $derived(isNumbers ? 70 : !isB4 ? 90 : isPillMode ? 24 : 60);
	const padY = $derived(isNumbers ? 70 : !isB4 ? 90 : isPillMode ? 24 : 60);
	const viewW = $derived((bounds.maxX - bounds.minX) * scaleX + padX * 2);
	const viewH = $derived((bounds.maxY - bounds.minY) * scaleY + padY * 2);
	const viewBox = $derived(`${-viewW / 2} ${-padY} ${viewW} ${viewH}`);
	// B₃⁺ and the divisors of 60 are tall-and-narrow by design (height-capped at
	// 520, centred, not stretched to the plate's full width — that's fine for a
	// small lattice). B₄⁺'s permutohedron (desktop) is capped a bit higher, at
	// ~820, which the asymmetric scale above already fits under without
	// shrinking; pill mode gets its own small cap, generous enough to never bind
	const svgMaxHeight = $derived(isNumbers || !isB4 ? 520 : isPillMode ? 460 : 820);

	function px(n: LatticeNode): { cx: number; cy: number } {
		return { cx: n.x * scaleX, cy: n.y * scaleY };
	}

	const legend = [
		{ tag: 2, color: 'var(--blue)' },
		{ tag: 3, color: 'var(--violet)' },
		{ tag: 5, color: 'var(--rose)' }
	];

	function edgeColor(tag: number): string {
		return isNumbers ? legend.find((l) => l.tag === tag)?.color ?? 'var(--line)' : 'var(--line)';
	}

	const radius = 24;
	const BPAD = 16;
	// B₄⁺'s mini braids are drawn bigger than B₃⁺'s (still ≈1.3×), to use the
	// bigger canvas the permutohedron gets on desktop — a touch smaller than
	// the first pass so the whole lattice fits under the 820px height cap
	const bColW = $derived(isB4 ? 18 : 16);
	const bRowH = $derived(isB4 ? 15 : 13);
	const VIOLET_STRANDS = (n: number) => Array.from({ length: n }, () => 'var(--violet)');

	/** the box a braid node needs: wide/tall enough for its own picture plus the TeX word below it */
	function braidBox(rows: number, n: number) {
		const picW = (n - 1) * bColW + BPAD * 2;
		const picH = rows * bRowH + BPAD * 2;
		return { picW, picH, boxW: Math.max(70, picW + 10), boxH: Math.max(72, picH + 24) };
	}

	/** pill mode (phone, B₄⁺): no mini braid, just a rounded, always-labelled
	 * pill — sized for a ≥32px touch target, and wide enough for its own word
	 * (up to 5 letters) not to run into its neighbour's, at the scale above */
	const PILL_H = 40;
	function pillWidth(wordLen: number): number {
		return Math.max(38, 14 + wordLen * 11);
	}

	/** show this node's word label? always for a/b/meet/join and anything hovered or
	 * focused; in the crowded B₄⁺ lattice the rest rely on the picture alone */
	function showLabel(id: string, cls: string): boolean {
		if (cls !== 'plain') return true;
		if (id === hoverId || id === focusId) return true;
		return !isB4;
	}

	/** the readout's word for a ∧ b / a ∨ b: the word, and "= Δ" too when it is the top element */
	function resultTex(n: number, p: Perm): string {
		const w = wordOfSimple(p);
		if (w.length === 0) return '1';
		const word = w.map((i) => `\\sigma_{${i}}`).join('');
		return permKey(p) === permKey(delta(n)) ? `${word}=\\Delta` : word;
	}
</script>

<div bind:clientWidth={containerWidth}>
<Svg
	{viewBox}
	maxHeight={svgMaxHeight}
	label="A Hasse diagram of divisors of 60, or simple braids under the prefix order, with a clickable pair showing their meet and join"
>
	{#each graph.edges as e (e.from + e.to)}
		{@const from = graph.byId.get(e.from)}
		{@const to = graph.byId.get(e.to)}
		{#if from && to}
			{@const p1 = px(from)}
			{@const p2 = px(to)}
			<line x1={p1.cx} y1={p1.cy} x2={p2.cx} y2={p2.cy} stroke={edgeColor(e.tag)} stroke-width="1.5" opacity="0.45" />
		{/if}
	{/each}

	{#each graph.nodes as node (node.id)}
		{@const p = px(node)}
		{@const cls = classify(node.id)}
		<g
			role="button"
			tabindex="0"
			aria-label={node.kind === 'number' ? `${node.value}` : `braid ${texOfSimple(node.perm.length, node.perm)}`}
			style="cursor:pointer"
			onclick={() => choose(node.id)}
			onkeydown={(ev) => {
				if (ev.key === 'Enter' || ev.key === ' ') {
					ev.preventDefault();
					choose(node.id);
				}
			}}
			onmouseenter={() => (hoverId = node.id)}
			onmouseleave={() => (hoverId = hoverId === node.id ? null : hoverId)}
			onfocus={() => (focusId = node.id)}
			onblur={() => (focusId = focusId === node.id ? null : focusId)}
		>
			{#if node.kind === 'number'}
				<circle
					cx={p.cx}
					cy={p.cy}
					r={radius}
					fill={cls === 'meet' ? 'var(--teal)' : cls === 'join' ? 'var(--gold)' : 'var(--bg-raised)'}
					stroke={cls === 'a' ? 'var(--gold)' : cls === 'b' ? 'var(--violet)' : 'var(--line)'}
					stroke-width={cls === 'a' || cls === 'b' ? 3.5 : 1.5}
					opacity={cls === 'plain' && shaded.size > 0 ? 0.55 : 1}
				/>
				<SvgTeX
					x={p.cx}
					y={p.cy}
					tex={String(node.value)}
					size={15}
					color={cls === 'meet' || cls === 'join' ? '#111' : 'var(--ink)'}
					w={48}
					h={28}
				/>
			{:else if isPillMode}
				{@const pw = pillWidth(node.word.length)}
				<rect
					x={p.cx - pw / 2}
					y={p.cy - PILL_H / 2}
					width={pw}
					height={PILL_H}
					rx={PILL_H / 2}
					fill={cls === 'meet' ? 'var(--teal)' : cls === 'join' ? 'var(--gold)' : 'rgba(255,255,255,0.045)'}
					stroke={cls === 'a' ? 'var(--gold)' : cls === 'b' ? 'var(--violet)' : 'var(--line-faint)'}
					stroke-width={cls === 'a' || cls === 'b' ? 2.5 : 1.2}
				/>
				<SvgTeX
					x={p.cx}
					y={p.cy}
					tex={texOfSimple(node.perm.length, node.perm)}
					size={11}
					color={cls === 'meet' || cls === 'join' ? '#14100a' : 'var(--ink)'}
					w={pw + 24}
					h={PILL_H - 4}
				/>
			{:else}
				{@const box = braidBox(node.word.length, node.perm.length)}
				<rect
					x={p.cx - box.boxW / 2}
					y={p.cy - box.boxH / 2}
					width={box.boxW}
					height={box.boxH}
					rx={10}
					fill={cls === 'meet' ? 'rgba(90,200,190,0.22)' : cls === 'join' ? 'rgba(216,178,110,0.22)' : 'rgba(255,255,255,0.03)'}
					stroke={cls === 'a'
						? 'var(--gold)'
						: cls === 'b'
							? 'var(--violet)'
							: cls === 'meet'
								? 'var(--teal)'
								: cls === 'join'
									? 'var(--gold)'
									: 'var(--line-faint)'}
					stroke-width={cls === 'a' || cls === 'b' ? 3 : cls === 'meet' || cls === 'join' ? 2 : 1}
					opacity={cls === 'plain' && shaded.size > 0 ? 0.5 : 1}
				/>
				<g transform="translate({p.cx - box.picW / 2},{p.cy - box.boxH / 2 + 6})">
					<BraidDiagram
						n={node.perm.length}
						word={node.word}
						embed
						colW={bColW}
						rowH={bRowH}
						strandColors={VIOLET_STRANDS(node.perm.length)}
						label=""
					/>
				</g>
				{#if showLabel(node.id, cls)}
					<SvgTeX
						x={p.cx}
						y={p.cy + box.boxH / 2 + 16}
						tex={texOfSimple(node.perm.length, node.perm)}
						size={19}
						w={box.boxW + 40}
						h={26}
					/>
				{/if}
			{/if}
		</g>
	{/each}
</Svg>
</div>

<div class="readout ui">
	{#if nodeA && nodeB && result}
		<p>
			{#if nodeA.kind === 'number' && nodeB.kind === 'number'}
				<TeX
					tex={`a = ${nodeA.value},\\quad b = ${nodeB.value},\\quad a\\wedge b = \\gcd(${nodeA.value},${nodeB.value}) = ${result.meetTex},\\quad a\\vee b = \\operatorname{lcm}(${nodeA.value},${nodeB.value}) = ${result.joinTex}`}
				/>
			{:else if nodeA.kind === 'braid' && nodeB.kind === 'braid'}
				<TeX
					tex={`a = ${texOfSimple(nodeA.perm.length, nodeA.perm)},\\quad b = ${texOfSimple(nodeB.perm.length, nodeB.perm)},\\quad a\\wedge b = ${result.meetTex},\\quad a\\vee b = ${result.joinTex}`}
				/>
			{/if}
		</p>
		<p class="precedes">
			<TeX tex={`a\\preccurlyeq b?`} />
			<strong>{result.aPrecedesB ? 'yes' : 'no'}</strong>
			&nbsp;·&nbsp;
			<TeX tex={`b\\preccurlyeq a?`} />
			<strong>{result.bPrecedesA ? 'yes' : 'no'}</strong>
		</p>
	{:else if nodeA}
		<p>Pick a second element to see the meet and join.</p>
	{:else}
		<p>Click two elements to see their meet and join.</p>
	{/if}
</div>

<Controls align="between">
	<Segmented value={setId} options={SETS} label="choose a set" onchange={(v) => changeSet(v as SetId)} />
	{#if isNumbers}
		<div class="legend ui">
			{#each legend as l (l.tag)}
				<span class="chip"><span class="swatch" style="background:{l.color}"></span>×{l.tag}</span>
			{/each}
		</div>
	{/if}
	<Button variant="ghost" onclick={clear}>Clear</Button>
</Controls>

<style>
	.readout {
		padding: 0.6rem 1.25rem 1rem;
		color: var(--ink);
	}
	.readout p {
		margin: 0.2rem 0;
	}
	.precedes {
		color: var(--ink-faint);
		font-size: 0.85rem;
	}
	.precedes strong {
		color: var(--ink);
	}
	.legend {
		display: flex;
		gap: 0.75rem;
		font-size: 0.75rem;
		color: var(--ink-faint);
	}
	.chip {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
	}
	.swatch {
		width: 9px;
		height: 9px;
		border-radius: 3px;
		display: inline-block;
	}
</style>
