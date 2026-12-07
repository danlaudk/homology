<script lang="ts">
	// The conjugacy class of one braid of B₃, laid out as a landscape. Each
	// conjugate found sits in the cell for its infimum (height) and its
	// canonical length (distance to the right). The summit set is the top row,
	// the super summit set its left end, and cycling runs round the ultra
	// summit set. All of it is computed, none of it is drawn by hand.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { braid, classBounds, conjugates, cycling, decycling, exponentSum, inf, key, normalTeX, superSummitOf, summitOf, sup, ultraSummit, type Found, type Nf } from '$lib/braids/garside';
	import { wordTeX, type Word } from '$lib/braids/words';

	const MAX_REACH = 7;

	/** braids whose classes look different from each other */
	const PRESETS: { word: Word }[] = [
		{ word: [0, -2] },
		{ word: [0, 1, 1, -2] },
		{ word: [0, 0, 0, -1, -1, -1, -1] },
		{ word: [0, 0, 1, -1, -1, -2, -2, 1] },
		{ word: [0, 1, 0, 0, -2] }
	];

	let preset = $state(0);
	let reach = $state(5);
	let picked = $state<string | null>(null);

	const word = $derived(PRESETS[preset].word);
	const omega = $derived(braid(word));
	const found = $derived(conjugates(omega, reach));
	const bounds = $derived(classBounds(omega));
	const S = $derived(summitOf(found));
	const SS = $derived(superSummitOf(found));
	const USS = $derived(ultraSummit(omega));

	/** cells by "infimum:length" */
	const cells = $derived.by(() => {
		const m = new Map<string, Found[]>();
		for (const o of found) {
			const k = `${inf(o.x)}:${o.x.s.length}`;
			if (!m.has(k)) m.set(k, []);
			m.get(k)!.push(o);
		}
		return m;
	});
	const top = $derived(bounds.inf);
	const floor = $derived(Math.min(...found.map((o) => inf(o.x))));
	const right = $derived(Math.max(...found.map((o) => o.x.s.length)));
	/** the rows of the grid, top first, and its columns */
	const rows = $derived(Array.from({ length: top - floor + 1 }, (_, r) => top - r));
	const cols = $derived(Array.from({ length: right }, (_, c) => c + 1));
	const at = (i: number, l: number) => cells.get(`${i}:${l}`) ?? [];
	const isSummit = (i: number) => i === top;
	const isSuper = (i: number, l: number) => i === top && top + l === bounds.sup;
	const startCell = $derived(`${inf(omega)}:${omega.s.length}`);
	const pickedList = $derived(picked ? at(Number(picked.split(':')[0]), Number(picked.split(':')[1])) : []);

	/** the closed circuits of cycling inside the ultra summit set */
	const circuits = $derived.by(() => {
		const seen = new Set<string>();
		const out: Nf[][] = [];
		for (const y of USS) {
			if (seen.has(key(y))) continue;
			const path: Nf[] = [];
			let z = y;
			while (!seen.has(key(z))) {
				seen.add(key(z));
				path.push(z);
				z = cycling(z);
			}
			out.push(path);
		}
		return out;
	});

	/** from the braid itself up to the top: repeated cycling, then decycling */
	const climb = $derived.by(() => {
		const out: { x: Nf; how: string }[] = [{ x: omega, how: 'ω' }];
		let y = omega;
		for (let k = 0; k < 12; k++) {
			const up = inf(cycling(y)) > inf(y);
			const down = sup(decycling(y)) < sup(y);
			if (!up && !down) break;
			y = up ? cycling(y) : decycling(y);
			out.push({ x: y, how: up ? 'cycle' : 'decycle' });
		}
		return out;
	});

</script>

<div class="sl">
	<div class="grid ui">
		<div class="pic">
			<Svg viewBox="0 0 440 330" maxHeight={360} label="The conjugacy class as a landscape: each cell holds the conjugates with that infimum and that canonical length">
				{#if right > 0}
					{@const cw = Math.min(40, 400 / right)}
					{@const ch = Math.min(34, 250 / (top - floor + 1))}
					{@const x0 = 52}
					{@const y0 = 18}
					<!-- the grid: a cell for each (infimum, length) -->
					{#each rows as i, r (i)}
						<SvgTeX x={x0 - 8} y={y0 + r * ch + ch / 2} tex={`${i}`} size={12} color={i === top ? 'var(--gold-bright)' : 'var(--ink-dim)'} w={30} h={18} anchor="end" />
						{#each cols as l (l)}
							{@const list = at(i, l)}
							{@const k = `${i}:${l}`}
							<g class="cell" class:on={picked === k} onclick={() => list.length && (picked = picked === k ? null : k)} role="button" tabindex={list.length ? 0 : -1} aria-disabled={!list.length}>
								<rect x={x0 + (l - 1) * cw + 1.5} y={y0 + r * ch + 1.5} width={cw - 3} height={ch - 3} rx={5} fill={list.length ? (isSummit(i) ? 'rgba(216,178,110,0.22)' : 'rgba(120,150,255,0.13)') : 'rgba(255,255,255,0.025)'} stroke={isSuper(i, l) && list.length ? 'var(--teal)' : isSummit(i) ? 'var(--gold)' : 'rgba(160,180,255,0.14)'} stroke-width={isSuper(i, l) && list.length ? 2 : 1} />
								{#if list.length}
									<text x={x0 + (l - 1) * cw + cw / 2 - (k === startCell ? 5 : 0)} y={y0 + r * ch + ch / 2 + 4} text-anchor="middle" class="n" fill={isSummit(i) ? 'var(--gold-bright)' : 'var(--ink)'}>{list.length}</text>
								{/if}
								{#if k === startCell}
									<circle cx={x0 + (l - 1) * cw + cw - 8} cy={y0 + r * ch + ch - 8} r={6.5} fill="#0a0f1c" stroke="var(--ink-bright)" stroke-width={1.2} />
									<text x={x0 + (l - 1) * cw + cw - 8} y={y0 + r * ch + ch - 5.5} text-anchor="middle" class="w" fill="var(--ink-bright)">ω</text>
								{/if}
							</g>
						{/each}
					{/each}
					<!-- axis titles -->
					<SvgTeX x={x0 - 8} y={y0 - 6} tex={String.raw`\text{infimum}`} size={11} color="var(--ink-faint)" w={70} h={16} anchor="end" />
					<SvgTeX x={x0 + (right * cw) / 2} y={y0 + (top - floor + 1) * ch + 16} tex={String.raw`\text{canonical length } \ell = \sup - \inf`} size={12} color="var(--ink-faint)" w={280} h={18} />
				{/if}
			</Svg>
			<div class="legend ui">
				<span><i class="sw gold"></i>summit set: inf = Inf</span>
				<span><i class="sw teal"></i>super summit set: also sup = Sup</span>
				<span><i class="sw ring"></i>ω, the braid you started from</span>
			</div>
		</div>

		<div class="side">
			<div class="row">
				<span class="k">the exponent sum e</span>
				<span class="v">{exponentSum(omega)}, the same for every conjugate</span>
			</div>
			<div class="row">
				<span class="k">Inf and Sup of its class</span>
				<span class="v"><TeX tex={`(${bounds.inf},\\; ${bounds.sup})`} /></span>
			</div>
			<div class="row">
				<span class="k">the summit set</span>
				<span class="v"><b>{S.length}</b> braids, all with inf = {top}. No conjugate has a larger infimum.</span>
			</div>
			<div class="row">
				<span class="k">the super summit set</span>
				<span class="v"><b>{SS.length}</b> braids, with sup = {bounds.sup} too.</span>
			</div>
			<div class="row">
				<span class="k">the ultra summit set</span>
				<span class="v"><b>{USS.length}</b> braids{USS.length === SS.length ? ', the same ones' : ''}: the super summit set's closed circuits of cycling, {circuits.length} of them, of {circuits.map((c) => c.length).join(', ')} braid{circuits.some((c) => c.length > 1) ? 's' : ''} each.</span>
			</div>
			<div class="row">
				<span class="k">found by conjugating with</span>
				<span class="v">every word of at most {reach} letters ({found.length} conjugates)</span>
			</div>
		</div>
	</div>

	<div class="climb ui">
		<span class="k">the climb</span>
		<div class="chain">
			{#each climb as step, i (i)}
				{#if i}<span class="arrow">{step.how === 'cycle' ? 'cycling' : 'decycling'} →</span>{/if}
				<span class="step" class:top={inf(step.x) === top && sup(step.x) === bounds.sup}><TeX tex={normalTeX(step.x)} /></span>
			{/each}
			{#if climb.length === 1}<span class="dim">ω already sits at the top.</span>{/if}
		</div>
	</div>

	{#if picked}
		<div class="cellinfo ui">
			<span class="k">in the cell (inf = {picked.split(':')[0]}, ℓ = {picked.split(':')[1]})</span>
			<div class="chain">
				{#each pickedList.slice(0, 8) as o, i (i)}
					<span class="step"><TeX tex={normalTeX(o.x)} /></span>
					{#if o.alpha.length}<span class="dim">by <TeX tex={wordTeX(o.alpha)} /></span>{:else}<span class="dim">ω itself</span>{/if}
				{/each}
				{#if pickedList.length > 8}<span class="dim">and {pickedList.length - 8} more</span>{/if}
			</div>
		</div>
	{/if}

	<Controls>
		<span class="lbl">Start from ω =</span>
		{#each PRESETS as p, k (k)}
			<button type="button" class="chip" class:on={preset === k} onclick={() => { preset = k; picked = null; }}><TeX tex={wordTeX(p.word)} /></button>
		{/each}
		<Button variant="subtle" disabled={reach >= MAX_REACH} onclick={() => (reach += 1)}>Search wider (reach {reach})</Button>
	</Controls>
	{#if reach < MAX_REACH}<p class="note">The counts come from a bounded search. Widening it never changes the top row for these braids.</p>{/if}
</div>

<style>
	.sl {
		display: grid;
	}
	.grid {
		display: grid;
		grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
		align-items: center;
		gap: 0 1.4rem;
		padding: 0.5rem 1.2rem 0.4rem;
	}
	@container figure (max-width: 46rem) {
		.grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.pic :global(svg) {
		width: 100%;
	}
	.n {
		font-family: var(--font-ui);
		font-weight: 650;
		font-size: 12px;
		pointer-events: none;
	}
	.w {
		font-family: var(--font-elegant);
		font-style: italic;
		font-size: 9px;
		pointer-events: none;
	}
	.cell {
		cursor: default;
	}
	.cell:global(.on) rect {
		stroke: var(--ink-bright) !important;
		stroke-width: 2 !important;
	}
	.cell[role='button'] {
		cursor: pointer;
	}
	.cell[role='button']:hover rect {
		filter: brightness(1.35);
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 0.2rem 1.1rem;
		padding: 0 0.4rem;
		font-size: 0.74rem;
		color: var(--ink-dim);
	}
	.sw {
		display: inline-block;
		width: 11px;
		height: 11px;
		margin-right: 0.35rem;
		border-radius: 3px;
		vertical-align: -1px;
	}
	.gold {
		background: rgba(216, 178, 110, 0.3);
		border: 1px solid var(--gold);
	}
	.teal {
		background: rgba(120, 200, 190, 0.2);
		border: 2px solid var(--teal);
	}
	.ring {
		background: #0a0f1c;
		border: 1.5px solid var(--ink-bright);
		border-radius: 50%;
	}
	.side {
		display: grid;
		grid-template-columns: 8.6rem minmax(0, 1fr);
		align-items: baseline;
		column-gap: 0.9rem;
		font-size: 0.86rem;
		color: var(--ink-bright);
	}
	.row {
		display: contents;
	}
	.k {
		font-size: 0.64rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--ink-faint);
	}
	.v {
		min-width: 0;
		padding: 0.3rem 0;
	}
	.v :global(.katex) {
		font-size: 1.02rem;
	}
	.v b {
		color: var(--gold-bright);
		font-weight: 650;
	}
	@container figure (max-width: 26rem) {
		.side {
			grid-template-columns: minmax(0, 1fr);
		}
		.row {
			margin-bottom: 0.3rem;
		}
	}
	.climb,
	.cellinfo {
		display: grid;
		grid-template-columns: 5.6rem minmax(0, 1fr);
		align-items: baseline;
		column-gap: 0.9rem;
		padding: 0.5rem 1.3rem;
		border-top: 1px solid var(--line-faint);
		font-size: 0.86rem;
		color: var(--ink-bright);
	}
	@container figure (max-width: 26rem) {
		.climb,
		.cellinfo {
			grid-template-columns: minmax(0, 1fr);
			row-gap: 0.15rem;
		}
	}
	.chain {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.3rem 0.5rem;
	}
	.step {
		padding: 0.1rem 0.45rem;
		border-radius: 6px;
		border: 1px solid var(--line-faint);
		color: var(--ink);
	}
	.step.top {
		border-color: var(--teal);
		color: var(--teal);
	}
	.arrow {
		color: var(--ink-dim);
		font-size: 0.78rem;
	}
	.dim {
		color: var(--ink-faint);
		font-size: 0.8rem;
	}
	.lbl {
		font: inherit;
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
	.chip :global(.katex) {
		font-size: 0.95rem;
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
		color: var(--amber);
	}
</style>
