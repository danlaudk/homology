<script lang="ts">
	// What the two fundamental groups are made of: paths in the two spaces
	// that return to where they started. Build a motion of the three labelled
	// points out of moves and scrub through it. At the end, read off whether
	// the set of positions is back (a loop in the unordered space) and whether
	// every label is back at its own point (a loop in the ordered one).
	import { onMount } from 'svelte';
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { PauseIcon, PlayIcon } from '$lib/icons';
	import { TRADES, baseConfiguration, build, endLabels, returnsHome, sample, type Move } from '$lib/braids/motion';
	import type { Pt } from '$lib/braids/config';
	import { LABEL_CSS, pathD } from './draw';

	const S = 98; // px per unit
	const CX = 186;
	const CY = 186;
	const R = 1.78; // the disc of the plane on show
	const N = 360; // samples along a motion
	const MAX = 8; // moves in one motion
	const uid = $props.id();

	const BASE = baseConfiguration(3);
	const px = (p: Pt): Pt => [CX + S * p[0], CY - S * p[1]];

	/** the moves on offer: three pairs that may trade places, and two moves for everybody */
	const TRADE_MOVES: { label: string; move: Move }[] = TRADES(3).map(([i, j]) => ({ label: `${i} and ${j} trade`, move: { kind: 'trade', i, j } }));
	const ALL: { label: string; move: Move }[] = [
		...TRADE_MOVES,
		{ label: 'Everyone wanders', move: { kind: 'wander' } },
		{ label: 'Everyone drifts', move: { kind: 'drift' } }
	];
	const PRESETS: { label: string; moves: Move[] }[] = [
		{ label: 'Stand still', moves: [] },
		{ label: 'Everyone wanders home', moves: [{ kind: 'wander' }] },
		{ label: '1 and 2 trade places', moves: [{ kind: 'trade', i: 1, j: 2 }] },
		{ label: 'Trade, then trade back', moves: [{ kind: 'trade', i: 1, j: 2 }, { kind: 'trade', i: 1, j: 2 }] },
		{ label: 'Two trades, three labels moved', moves: [{ kind: 'trade', i: 1, j: 2 }, { kind: 'trade', i: 1, j: 3 }] },
		{ label: 'Everyone drifts', moves: [{ kind: 'drift' }] }
	];

	let moves = $state<Move[]>([{ kind: 'trade', i: 1, j: 2 }]);
	let tau = $state(1);
	let showLabels = $state(true);

	const motion = $derived(build(BASE, moves));
	const samples = $derived(sample(motion, N));
	const idx = $derived(Math.round(Math.min(1, Math.max(0, tau)) * N));
	const now = $derived(samples[idx]);
	const home = $derived(returnsHome(motion));
	/** which label sits at each starting point at the end; null when the end is another set of points */
	const end = $derived(endLabels(motion));
	const sameSet = $derived(end !== null);
	/** the labels that finish somewhere else */
	const moved = $derived(end ? end.flatMap((label, slot) => (label === slot + 1 ? [] : [label])) : []);
	/** one of: a loop in the ordered space, a loop in the unordered space only, no loop at all */
	const kind = $derived(home ? 'pure' : sameSet ? 'braid' : 'none');
	/** the moves in words, in the order they happen */
	const described = $derived(moves.length ? moves.map((m) => (m.kind === 'trade' ? `${m.i} and ${m.j} trade` : m.kind === 'wander' ? 'everyone wanders' : 'everyone drifts')).join(' · ') : 'nothing: the points stand still');
	const presetOn = $derived(PRESETS.findIndex((p) => p.moves.length === moves.length && p.moves.every((m, k) => JSON.stringify(m) === JSON.stringify(moves[k]))));

	function load(list: Move[]) {
		stop();
		moves = list.map((m) => ({ ...m }));
		tau = list.length ? 1 : 0;
	}
	function add(move: Move) {
		stop();
		if (moves.length >= MAX) return;
		moves = [...moves, move];
		tau = 1;
	}
	const undo = () => load(moves.slice(0, -1));

	// ── playing ──────────────────────────────────────────────────────────────
	let playing = $state(false);
	let raf = 0;
	let timer: ReturnType<typeof setTimeout> | undefined;
	function stop() {
		cancelAnimationFrame(raf);
		clearTimeout(timer);
		playing = false;
	}
	function play() {
		if (playing) return stop();
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduced) {
			tau = tau >= 0.999 ? 0 : 1;
			return;
		}
		const from = tau >= 0.999 ? 0 : tau;
		playing = true;
		const t0 = performance.now();
		const dur = 900 + 2200 * moves.length;
		const tick = (now: number) => {
			const s = Math.min(1, (now - t0) / (dur * (1 - from)));
			// steady, and at rest at both ends
			const x = s * s * (3 - 2 * s);
			tau = from + (1 - from) * x;
			if (s < 1) raf = requestAnimationFrame(tick);
			else stop();
		};
		raf = requestAnimationFrame(tick);
		// a tab in the background gets no animation frames: the end must arrive all the same
		timer = setTimeout(() => {
			tau = 1;
			stop();
		}, dur * (1 - from) + 120);
	}
	onMount(stop);
</script>

<div class="lp">
	<div class="grid">
		<div class="plane">
			<Svg viewBox="0 0 372 372" maxHeight={450} label="Three labelled points moving in the plane: their paths so far are drawn, and the dashed circles mark where each one started.">
				<defs>
					<pattern id="{uid}-grid" width={S / 2} height={S / 2} patternUnits="userSpaceOnUse" x={CX} y={CY}>
						<path d="M {S / 2} 0 L 0 0 0 {S / 2}" fill="none" stroke="rgba(160,180,255,0.09)" stroke-width="1" />
					</pattern>
				</defs>
				<circle cx={CX} cy={CY} r={R * S} fill="url(#{uid}-grid)" stroke="rgba(160,180,255,0.22)" />
				<!-- home: where each label started -->
				{#each BASE as p, k (k)}
					{@const q = px(p)}
					<circle cx={q[0]} cy={q[1]} r="13" fill="none" stroke={showLabels ? LABEL_CSS[k] : 'rgba(235,229,213,0.6)'} stroke-width="1.3" stroke-dasharray="3 3" opacity="0.75" />
					{#if showLabels}
						<text x={q[0]} y={q[1] + 4.5} text-anchor="middle" class="num" fill={LABEL_CSS[k]} opacity="0.55" pointer-events="none">{k + 1}</text>
					{/if}
				{/each}
				<!-- the paths: what is still to come faintly, what has happened brightly -->
				{#each [0, 1, 2] as k (k)}
					<path d={pathD(samples.slice(idx).map((z) => px(z[k])))} fill="none" stroke={LABEL_CSS[k]} stroke-width="1.6" stroke-opacity="0.2" stroke-linejoin="round" />
					<path d={pathD(samples.slice(0, idx + 1).map((z) => px(z[k])))} fill="none" stroke={LABEL_CSS[k]} stroke-width="2.4" stroke-opacity="0.9" stroke-linejoin="round" />
				{/each}
				<!-- where the points are now -->
				{#each now as p, k (k)}
					{@const q = px(p)}
					<circle cx={q[0]} cy={q[1]} r="14" fill="#070b15" fill-opacity="0.85" />
					<circle cx={q[0]} cy={q[1]} r="10" fill={showLabels ? LABEL_CSS[k] : '#ebe5d5'} stroke="#04060c" stroke-width="1.5" />
					<text x={q[0]} y={q[1] + 4.5} text-anchor="middle" class="big" pointer-events="none">{showLabels ? k + 1 : ''}</text>
				{/each}
				<SvgTeX x={CX + R * S - 12} y={CY + R * S - 8} tex={String.raw`\mathbb{C}`} size={15} color="var(--ink-dim)" w={26} h={20} />
				<SvgTeX x={20} y={22} tex={String.raw`\text{time } t = ${tau.toFixed(2)}`} size={13} color="var(--ink-dim)" w={150} h={22} anchor="start" />
			</Svg>
		</div>

		<div class="side">
			<div class="moves ui" aria-live="polite">
				<span class="k">the motion</span>
				<div class="v words">{described}</div>
				<span class="k">where the labels are at t = 1</span>
				<div class="v">
					{#if !sameSet}
						<span class="bad">at other points: the end is a different configuration</span>
					{:else if home}
						<span class="ok">each at its own starting point</span>
					{:else}
						<span>at the starting points, but <TeX tex={moved.map((k) => `z_{${k}}`).join(',\\; ')} /> have changed places</span>
					{/if}
				</div>
			</div>

			<div class="asks ui">
				<div class="q">
					<span class="ask">At <TeX tex={'t = 1'} />, the same set of positions?</span>
					<span class="ans" class:yes={sameSet} class:no={!sameSet}>{sameSet ? 'yes' : 'no'}</span>
					<span class="so">
						{#if sameSet}a loop in <TeX tex={String.raw`\mathcal{C}_{0,3}`} /> at <TeX tex={String.raw`\tau(\vec p)`} />{:else}no loop in <TeX tex={String.raw`\mathcal{C}_{0,3}`} />{/if}
					</span>
				</div>
				<div class="q">
					<span class="ask">Every label back at its own point?</span>
					<span class="ans" class:yes={home} class:no={!home}>{home ? 'yes' : 'no'}</span>
					<span class="so">
						{#if home}a loop in <TeX tex={String.raw`\mathcal{C}_{0,\hat 3}`} /> at <TeX tex={String.raw`\vec p`} />{:else}no loop in <TeX tex={String.raw`\mathcal{C}_{0,\hat 3}`} />{/if}
					</span>
				</div>
			</div>

			<p class="verdict {kind}" aria-live="polite">
				{#if kind === 'pure'}
					A loop in both spaces: it represents an element of <TeX tex={'P_3'} />.
				{:else if kind === 'braid'}
					A loop in the unordered space only: it represents an element of <TeX tex={'B_3'} />, not a loop in the ordered one.
				{:else}
					Not a loop in either space: it gets nowhere it started from, so it is an element of neither group.
				{/if}
			</p>
		</div>
	</div>

	<div class="bar ui">
		<Button variant="gold" icon={playing ? PauseIcon : PlayIcon} onclick={play} disabled={!moves.length}>{playing ? 'Pause' : 'Play'}</Button>
		<Slider bind:value={tau} min={0} max={1} step={0.001} label="Time" format={(v) => `t = ${v.toFixed(2)}`} oninput={stop} />
		<Toggle bind:checked={showLabels} label="Show labels" />
	</div>

	<Controls>
		<span class="lbl">Add a move:</span>
		{#each ALL as a (a.label)}
			<Button onclick={() => add(a.move)} disabled={moves.length >= MAX}>{a.label}</Button>
		{/each}
		<Button variant="subtle" onclick={undo} disabled={!moves.length}>Undo</Button>
		<Button variant="subtle" onclick={() => load([])} disabled={!moves.length}>Clear</Button>
	</Controls>
	<Controls>
		<span class="lbl">Or start from:</span>
		{#each PRESETS as p, k (p.label)}
			<button type="button" class="chip" class:on={presetOn === k} onclick={() => load(p.moves)}>{p.label}</button>
		{/each}
		{#if moves.length >= MAX}<span class="note">That is {MAX} moves, as many as this figure takes.</span>{/if}
	</Controls>
</div>

<style>
	.lp {
		display: grid;
	}
	.grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		align-items: center;
		gap: 0.4rem 1.2rem;
		padding: 0.5rem 1.1rem 0.2rem;
	}
	@container figure (max-width: 44rem) {
		.grid {
			grid-template-columns: minmax(0, 1fr);
		}
		.plane :global(svg) {
			max-height: 380px;
		}
	}
	.num,
	.big {
		font-family: var(--font-ui);
		font-weight: 650;
	}
	.num {
		font-size: 12px;
	}
	.big {
		font-size: 13px;
		fill: #0a0f1c;
	}
	.moves {
		display: grid;
		grid-template-columns: 9.4rem minmax(0, 1fr);
		align-items: baseline;
		gap: 0.45rem 0.8rem;
		font-size: 0.9rem;
		color: var(--ink-bright);
		margin-bottom: 0.9rem;
	}
	@container figure (max-width: 24rem) {
		.moves {
			grid-template-columns: minmax(0, 1fr);
			gap: 0.1rem;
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
	}
	.v :global(.katex) {
		font-size: 1.06rem;
	}
	.words {
		font-size: 0.86rem;
		color: var(--ink);
	}
	.ok {
		color: var(--green);
	}
	.bad {
		color: var(--rose);
	}
	.asks {
		font-size: 0.86rem;
		color: var(--ink-bright);
	}
	.q {
		display: grid;
		grid-template-columns: minmax(0, 1.15fr) 2.2rem minmax(0, 1fr);
		align-items: baseline;
		column-gap: 0.7rem;
		padding: 0.5rem 0;
		border-bottom: 1px solid var(--line-faint);
	}
	.q:last-child {
		border-bottom: 0;
	}
	@container figure (max-width: 24rem) {
		.q {
			grid-template-columns: 2.2rem minmax(0, 1fr);
			row-gap: 0.15rem;
		}
		.ask {
			grid-column: 1 / -1;
		}
	}
	.ask {
		color: var(--ink);
	}
	.ask :global(.katex),
	.so :global(.katex) {
		font-size: 0.98rem;
	}
	.ans {
		font-weight: 650;
	}
	.so {
		color: var(--ink-dim);
	}
	.yes {
		color: var(--green);
	}
	.no {
		color: var(--rose);
	}
	.verdict {
		margin: 0.9rem 0 0;
		padding: 0.6rem 0.85rem;
		border-radius: var(--radius-sm);
		font-size: 0.92rem;
		line-height: 1.5;
		border: 1px solid var(--line-faint);
	}
	.verdict :global(.katex) {
		font-size: 1.08rem;
	}
	.verdict.pure {
		border-color: rgba(216, 178, 110, 0.45);
		background: rgba(216, 178, 110, 0.08);
	}
	.verdict.braid {
		border-color: rgba(164, 147, 255, 0.4);
		background: rgba(164, 147, 255, 0.08);
	}
	.verdict.none {
		border-color: rgba(244, 181, 95, 0.35);
		background: rgba(244, 181, 95, 0.07);
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem 1.4rem;
		padding: 0.5rem 1.25rem 0.6rem;
		border-top: 1px solid var(--line-faint);
	}
	.bar :global(.slider) {
		flex: 1 1 16rem;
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
		font-size: 0.78rem;
		color: var(--amber);
	}
</style>
