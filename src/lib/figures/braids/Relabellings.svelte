<script lang="ts">
	// The symmetric group permutes the labels of a configuration. On the left
	// the tuple z⃗, to be dragged; round it the orbit, the six relabellings of
	// the same three points, joined by single exchanges of labels; in the
	// middle the one unlabelled configuration they all map to under τ. Put two
	// points on top of each other and the orbit shrinks: an exchange can then
	// fix a tuple. The action is free because the points are distinct.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Handle from '$lib/components/svg/Handle.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { act, allPermutations, compose, cycleTeX, inverse, orbit, permWord, sameConf, stabilizer, transposition, type Conf, type Perm, type Pt } from '$lib/braids/config';
	import { baseConfiguration } from '$lib/braids/motion';
	import { LABEL_CSS } from './draw';

	/** the six relabellings, round the ring: neighbours differ by one exchange of labels, (1 2) and (2 3) in turn */
	const RING = ['123', '213', '312', '321', '231', '132'];
	const SIGMAS: Perm[] = RING.map((word) => {
		const sigma = allPermutations(3).find((s) => permWord(s) === word);
		if (!sigma) throw new Error(word);
		return sigma;
	});
	const SWAPS: { label: string; tex: string; perm: Perm }[] = [
		{ label: '(1 2)', tex: '(1\\,2)', perm: transposition(3, 1, 2) },
		{ label: '(1 3)', tex: '(1\\,3)', perm: transposition(3, 1, 3) },
		{ label: '(2 3)', tex: '(2\\,3)', perm: transposition(3, 2, 3) }
	];
	/** two different points may not come closer than this */
	const APART = 0.75;
	/** how far a point may sit from the middle of the left disc */
	const REACH = 1.5;
	const uid = $props.id();

	// two compositions of the same drawing: a ring when the plate is wide, a 3 × 2 grid on a phone
	const WIDE = {
		W: 620,
		H: 456,
		cur: { cx: 118, cy: 228, r: 100, S: 48 },
		ring: { cx: 400, cy: 228, rho: 152, r: 50, S: 24 },
		target: { cx: 400, cy: 228, r: 66, S: 33 }
	};
	const NARROW = {
		W: 360,
		H: 746,
		cur: { cx: 180, cy: 112, r: 96, S: 46 },
		ring: { r: 44, S: 21 },
		target: { cx: 180, cy: 634, r: 78, S: 39 }
	};
	let width = $state(800);
	const wide = $derived(width >= 620);
	const G = $derived(wide ? WIDE : NARROW);
	/** where the six relabellings sit: clockwise round the ring from the top; in the grid the ring is folded, 123 above 132 */
	const spots = $derived.by((): Pt[] => {
		if (wide) {
			const { cx, cy, rho } = WIDE.ring;
			return RING.map((_, k) => {
				const a = (Math.PI / 180) * (90 - 60 * k);
				return [cx + rho * Math.cos(a), cy - rho * Math.sin(a)];
			});
		}
		return [
			[66, 302],
			[180, 302],
			[294, 302],
			[294, 432],
			[180, 432],
			[66, 432]
		];
	});

	// ── state ────────────────────────────────────────────────────────────────
	/** the three positions, named z₁, z₂, z₃ in the left disc when it shows the tuple (z₁, z₂, z₃) */
	let q = $state<[number, number][]>(baseConfiguration(3).map((p) => [...p]));
	/** whether the first two points are drawn on top of each other */
	let clash = $state(false);
	/** which member of the orbit the left disc shows */
	let current = $state(0);

	/** the coordinates of (z₁, z₂, z₃), the first two the same when they clash */
	const coords = $derived<Conf>(clash ? [q[1], q[1], q[2]] : q);
	const sigma = $derived(SIGMAS[current]);
	const inv = $derived(inverse(sigma));
	/** the tuple z⃗ in the left disc */
	const tuple = $derived(act(sigma, coords));
	/** the distinct tuples the group produces from z⃗ */
	const classes = $derived(orbit(tuple));
	const fixed = $derived(stabilizer(tuple));
	/** which member of the orbit each panel round the ring shows */
	const classOf = $derived(SIGMAS.map((s) => classes.findIndex((c) => sameConf(c.point, act(s, coords)))));
	const fixedTeX = $derived(fixed.map(cycleTeX).join(',\\; '));
	const tupleTeX = $derived(`\\vec z = \\left(${inv.map((k) => `z_{${k}}`).join(',\\; ')}\\right)`);
	/** the exchange pressed last, to say what it did */
	let lastSwap = $state<{ label: string; tex: string; perm: Perm } | null>(null);

	function apply(swap: { label: string; tex: string; perm: Perm }) {
		current = RING.indexOf(permWord(compose(swap.perm, sigma)));
		lastSwap = swap;
	}
	function drag(j: number, px: Pt) {
		let u = (px[0] - G.cur.cx) / G.cur.S;
		let v = (G.cur.cy - px[1]) / G.cur.S;
		const r = Math.hypot(u, v);
		if (r > REACH) {
			u *= REACH / r;
			v *= REACH / r;
		}
		// the other points are in the way: slide round them instead of into them
		for (const k of [0, 1, 2]) {
			if (k === j || (clash && (k === 0 || j === 0))) continue;
			const d = Math.hypot(u - q[k][0], v - q[k][1]);
			if (d < APART) {
				const s = APART / (d || 1e-9);
				u = q[k][0] + (u - q[k][0]) * s;
				v = q[k][1] + (v - q[k][1]) * s;
			}
		}
		q[j] = [u, v];
	}
	function reset() {
		q = baseConfiguration(3).map((p) => [...p]);
		current = 0;
		clash = false;
		lastSwap = null;
	}

	// ── drawing ──────────────────────────────────────────────────────────────
	const curPx = (p: Pt): Pt => [G.cur.cx + G.cur.S * p[0], G.cur.cy - G.cur.S * p[1]];
	/** the connectors between neighbouring panels, each named by the exchange it stands for */
	const edges = $derived.by(() =>
		RING.map((_, k) => {
			const a = spots[k];
			const b = spots[(k + 1) % 6];
			const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
			const ux = (b[0] - a[0]) / L;
			const uy = (b[1] - a[1]) / L;
			const g = G.ring.r + 9;
			const mx = (a[0] + b[0]) / 2;
			const my = (a[1] + b[1]) / 2;
			// the label sits beside the connector: away from the ring's middle, or above and inward in the grid
			let nx = -uy;
			let ny = ux;
			let lift = 0;
			if (wide) {
				if (nx * (mx - WIDE.ring.cx) + ny * (my - WIDE.ring.cy) < 0) {
					nx = -nx;
					ny = -ny;
				}
			} else if (Math.abs(ux) > 0.5) {
				nx = 0;
				ny = -1;
				lift = 4;
			} else {
				nx = mx < NARROW.W / 2 ? 1 : -1;
				ny = 0;
			}
			return {
				x1: a[0] + ux * g,
				y1: a[1] + uy * g,
				x2: b[0] - ux * g,
				y2: b[1] - uy * g,
				lx: mx + nx * 25,
				ly: my + ny * 25 + lift,
				anchor: Math.abs(ux) > 0.5 || wide ? 'middle' : nx > 0 ? 'start' : 'end',
				label: k % 2 === 0 ? '(1 2)' : '(2 3)'
			};
		})
	);
	/** τ, from the panels to the unlabelled configuration: from all six in the ring, from the near row in the grid */
	const arrows = $derived.by(() =>
		spots
			.map((s, k) => ({ s, k }))
			.filter(({ k }) => wide || k >= 3)
			.map(({ s, k }) => {
				const dx = G.target.cx - s[0];
				const dy = G.target.cy - s[1];
				const L = Math.hypot(dx, dy);
				const ux = dx / L;
				const uy = dy / L;
				return {
					k,
					x1: s[0] + ux * (G.ring.r + 5),
					y1: s[1] + uy * (G.ring.r + 5),
					x2: G.target.cx - ux * (G.target.r + 8),
					y2: G.target.cy - uy * (G.target.r + 8)
				};
			})
	);
	const tgtPx = (p: Pt): Pt => [G.target.cx + G.target.S * p[0], G.target.cy - G.target.S * p[1]];
	const ringPx = (k: number, p: Pt): Pt => [spots[k][0] + G.ring.S * p[0], spots[k][1] - G.ring.S * p[1]];
	/** panels showing the same tuple get the same rose letter, once the orbit has fewer than six members */
	const twin = $derived(classes.length === 6 ? RING.map(() => '') : classOf.map((c) => 'abc'[c]));
	const free = $derived(fixed.length === 1);
</script>

<div class="rl" bind:clientWidth={width}>
	<Svg viewBox="0 0 {G.W} {G.H}" maxHeight={600} label="The tuple z in a disc on the left, its six relabellings round it, joined in a ring by exchanges of labels, and the same three points without labels in the middle, reached from every relabelling by the map tau.">
		<defs>
			<pattern id="{uid}-grid" width={G.cur.S / 2} height={G.cur.S / 2} patternUnits="userSpaceOnUse" x={G.cur.cx} y={G.cur.cy}>
				<path d="M {G.cur.S / 2} 0 L 0 0 0 {G.cur.S / 2}" fill="none" stroke="rgba(160,180,255,0.09)" stroke-width="1" />
			</pattern>
		</defs>

		<!-- the connectors lie under the panels, so each shows only in the gap between two of them -->
		{#each edges as e, k (k)}
			<line x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} stroke="rgba(235,229,213,0.6)" stroke-width="1.4" marker-start="url(#arrow-ivory)" marker-end="url(#arrow-ivory)" />
			<text x={e.lx} y={e.ly} text-anchor={e.anchor} class="swap">{e.label}</text>
		{/each}
		{#each arrows as a (a.k)}
			<line x1={a.x1} y1={a.y1} x2={a.x2} y2={a.y2} stroke={a.k === current ? 'var(--gold-bright)' : 'var(--blue)'} stroke-width={a.k === current ? 2 : 1.2} marker-end={a.k === current ? 'url(#arrow-gold)' : 'url(#arrow-blue)'} />
		{/each}

		<!-- z⃗, the tuple, to be dragged -->
		<circle cx={G.cur.cx} cy={G.cur.cy} r={G.cur.r} fill="url(#{uid}-grid)" stroke="var(--gold-bright)" stroke-width="1.6" />
		{#each q as p, j (j)}
			{#if !(clash && j === 0)}
				{@const px = curPx(p)}
				<Handle
					x={px[0]}
					y={px[1]}
					r={12}
					color={LABEL_CSS[sigma[j] - 1]}
					label="The point z_{j + 1}: drag it, or use the arrow keys"
					ondrag={(pt) => drag(j, pt)}
					onkey={(dx, dy) => drag(j, [px[0] + dx, px[1] + dy])}
				/>
				<circle cx={px[0]} cy={px[1]} r="8" fill="#0b1120" pointer-events="none" />
				<text x={px[0]} y={px[1] + 4.5} text-anchor="middle" class="num" fill={LABEL_CSS[sigma[j] - 1]} pointer-events="none">{sigma[j]}</text>
				{#if clash && j === 1}
					<circle cx={px[0] + 22} cy={px[1]} r="8" fill="#0b1120" pointer-events="none" />
					<text x={px[0] + 22} y={px[1] + 4.5} text-anchor="middle" class="num" fill={LABEL_CSS[sigma[0] - 1]} pointer-events="none">{sigma[0]}</text>
					<text x={px[0] + 11} y={px[1] + 4} text-anchor="middle" class="eq" pointer-events="none">=</text>
					<circle cx={px[0] + 11} cy={px[1]} r="27" fill="none" stroke="var(--rose)" stroke-width="1.5" stroke-dasharray="3 3" pointer-events="none" />
				{/if}
			{/if}
		{/each}
		<SvgTeX x={G.cur.cx} y={wide ? 352 : 228} tex={tupleTeX} size={16} color="var(--ink-bright)" w={200} h={26} />

		<!-- the orbit: the same three points, labelled in every way -->
		{#each RING as word, k (k)}
			{@const cx = spots[k][0]}
			{@const cy = spots[k][1]}
			{@const s = SIGMAS[k]}
			<circle cx={cx} cy={cy} r={G.ring.r} fill="#10172a" stroke={k === current ? 'var(--gold-bright)' : 'rgba(160,180,255,0.26)'} stroke-width={k === current ? 2 : 1} />
			{#each coords as p, j (j)}
				{#if !(clash && j === 0)}
				{#if clash && j === 1}
					{@const px = ringPx(k, p)}
					<circle cx={px[0] - 6} cy={px[1]} r="6.5" fill={LABEL_CSS[s[0] - 1]} />
					<text x={px[0] - 6} y={px[1] + 3.6} text-anchor="middle" class="small">{s[0]}</text>
					<circle cx={px[0] + 6} cy={px[1]} r="6.5" fill={LABEL_CSS[s[1] - 1]} />
					<text x={px[0] + 6} y={px[1] + 3.6} text-anchor="middle" class="small">{s[1]}</text>
					<circle cx={px[0]} cy={px[1]} r="19" fill="none" stroke="var(--rose)" stroke-width="1.2" stroke-dasharray="2.5 2.5" />
				{:else}
					{@const px = ringPx(k, p)}
					<circle cx={px[0]} cy={px[1]} r="7" fill={LABEL_CSS[s[j] - 1]} />
					<text x={px[0]} y={px[1] + 3.8} text-anchor="middle" class="small">{s[j]}</text>
				{/if}
				{/if}
			{/each}
			<text x={cx} y={cy + G.ring.r - 5} text-anchor="middle" class="word" class:on={k === current}>{word}</text>
			{#if twin[k]}
				<circle cx={cx + G.ring.r - 4} cy={cy - G.ring.r + 4} r="10" fill="#1b0f1c" stroke="var(--rose)" stroke-width="1.2" />
				<text x={cx + G.ring.r - 4} y={cy - G.ring.r + 8} text-anchor="middle" class="twin">{twin[k]}</text>
			{/if}
		{/each}

		<!-- τ(z⃗): the points, no labels -->
		<circle cx={G.target.cx} cy={G.target.cy} r={G.target.r} fill="#10172a" stroke="var(--blue)" stroke-width="1.4" />
		{#each coords as p, j (j)}
			{#if !(clash && j === 0)}
				{@const px = tgtPx(p)}
				<circle cx={px[0]} cy={px[1]} r="6" fill="#ebe5d5" stroke="#070b15" stroke-width="1" />
			{/if}
		{/each}
		<SvgTeX x={G.target.cx} y={G.target.cy + (wide ? 46 : 54)} tex={String.raw`\tau(\vec z)`} size={15} color="var(--blue)" w={60} h={22} />
		<SvgTeX x={wide ? 22 : 20} y={wide ? 26 : 22} tex={String.raw`\text{the tuple }\vec z`} size={13} color="var(--ink-dim)" w={wide ? 220 : 220} h={22} anchor="start" />
		<SvgTeX
			x={wide ? WIDE.ring.cx : 20}
			y={wide ? 444 : 250}
			tex={`\\text{${wide ? 'its orbit' : 'the orbit of z'}: ${classes.length === 6 ? 'the six relabellings' : `only ${classes.length} distinct tuples`}}`}
			size={13}
			color="var(--ink-dim)"
			w={wide ? 280 : 320}
			h={22}
			anchor={wide ? 'middle' : 'start'}
		/>
	</Svg>

	<div class="read ui" aria-live="polite">
		<div class="row">
			<span class="k">fixing z⃗</span>
			<span class="v"><TeX tex={`\\{${fixedTeX}\\}`} /></span>
			<span class="why">{free ? 'only the identity: the action is free at z⃗' : 'this exchange fixes z⃗: the action is not free here'}</span>
		</div>
		<div class="row">
			<span class="k">orbit of z⃗</span>
			<span class="v"><strong class="nums">{classes.length}</strong> <span>distinct tuples</span></span>
			<span class="why">{free ? `3! = 6: one for each permutation, all different` : `not 3! = 6: two labels share a point, and z⃗ lies outside the space`}</span>
		</div>
		{#if lastSwap}
			<div class="row">
				<span class="k">last move</span>
				<span class="v"><TeX tex={`\\vec z \\mapsto ${lastSwap.tex}\\cdot\\vec z`} /></span>
				<span class="why">the two labels changed places in every panel</span>
			</div>
		{/if}
	</div>

	<Controls>
		<span class="lbl">Exchange two labels:</span>
		{#each SWAPS as s (s.label)}
			<Button onclick={() => apply(s)}>{s.label}</Button>
		{/each}
		<Segmented
			value={clash ? 'clash' : 'apart'}
			label="The first two points"
			onchange={(v) => v && ((clash = v === 'clash'), (lastSwap = null))}
			options={[
				{ value: 'apart', label: 'z₁ and z₂ apart' },
				{ value: 'clash', label: 'z₁ = z₂ (outside the space)' }
			]}
		/>
		<Button variant="subtle" onclick={reset}>Start again</Button>
	</Controls>
</div>

<style>
	.rl {
		display: grid;
	}
	.num {
		font-family: var(--font-ui);
		font-size: 12px;
		font-weight: 650;
	}
	.eq {
		font-family: var(--font-ui);
		font-size: 11px;
		font-weight: 650;
		fill: var(--rose);
	}
	.small {
		font-family: var(--font-ui);
		font-size: 10px;
		font-weight: 700;
		fill: #0a0f1c;
	}
	.word {
		font-family: var(--font-mono);
		font-size: 11px;
		fill: var(--ink-faint);
	}
	.word.on {
		fill: var(--gold-bright);
		font-weight: 600;
	}
	.swap {
		font-family: var(--font-ui);
		font-size: 11px;
		fill: var(--ink-dim);
	}
	.twin {
		font-family: var(--font-ui);
		font-size: 11px;
		font-weight: 700;
		fill: var(--rose);
	}
	.read {
		display: grid;
		gap: 0.3rem;
		padding: 0.5rem 1.25rem 0.75rem;
		font-size: 0.86rem;
		color: var(--ink-bright);
	}
	@container figure (max-width: 26rem) {
		.read {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.row {
		display: grid;
		grid-template-columns: 6.6rem 12.5rem minmax(0, 1fr);
		align-items: baseline;
		column-gap: 0.8rem;
	}
	@container figure (max-width: 40rem) {
		.row {
			grid-template-columns: 6.6rem minmax(0, 1fr);
		}
	}
	.k {
		font-size: 0.64rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--ink-faint);
	}
	.v :global(.katex) {
		font-size: 1.02rem;
	}
	.v strong {
		color: var(--gold-bright);
		font-size: 1.05rem;
	}
	.why {
		font-size: 0.8rem;
		color: var(--ink-faint);
	}
	@container figure (max-width: 40rem) {
		.why {
			grid-column: 2;
		}
	}
	.lbl {
		font-size: 0.78rem;
		color: var(--ink-dim);
	}
</style>
