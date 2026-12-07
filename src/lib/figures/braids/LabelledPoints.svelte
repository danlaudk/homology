<script lang="ts">
	// A point of the ordered configuration space is a whole labelled
	// configuration. Drag the labels: the tuple z⃗ is written out as it changes,
	// and it leaves the space the moment two labels coincide.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Handle from '$lib/components/svg/Handle.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { dist, type Pt } from '$lib/braids/config';
	import { LABEL_CSS, complexTeX } from './draw';

	const S = 88; // px per unit
	const CX = 208;
	const CY = 190;
	const R = 1.8; // the disc of the plane on show
	/** two labels closer than this are drawn as one point: the tuple has left the space */
	const TOUCHING = 0.16;
	const uid = $props.id();

	type Z = [number, number][];
	const START: Record<number, Z> = {
		2: [
			[-0.9, 0.35],
			[0.85, -0.4]
		],
		3: [
			[-1, -0.6],
			[1, -0.55],
			[0.05, 1]
		],
		4: [
			[-1.05, -0.55],
			[1, -0.7],
			[1.05, 0.75],
			[-0.95, 0.65]
		]
	};

	let n = $state(3);
	let z = $state<Z>(START[3].map((p) => [...p]));

	const toPx = (p: Pt): Pt => [CX + S * p[0], CY - S * p[1]];
	/** back to plane units, kept inside the disc */
	function fromPx([x, y]: Pt): [number, number] {
		let u = (x - CX) / S;
		let v = (CY - y) / S;
		const r = Math.hypot(u, v);
		if (r > R - 0.12) {
			u *= (R - 0.12) / r;
			v *= (R - 0.12) / r;
		}
		return [u, v];
	}

	/** the pairs of labels that sit on one point */
	const coincident = $derived.by(() => {
		const out: [number, number][] = [];
		for (let i = 0; i < z.length; i++) for (let j = i + 1; j < z.length; j++) if (dist(z[i], z[j]) < TOUCHING) out.push([i, j]);
		return out;
	});
	const inSpace = $derived(coincident.length === 0);
	const spaceTeX = $derived(`\\mathcal{C}_{0,\\hat{${n}}}`);
	const clashTeX = $derived(coincident.map(([i, j]) => `z_{${i + 1}} = z_{${j + 1}}`).join(',\\; '));

	function reset(count = n) {
		z = START[count].map((p) => [...p]);
	}
	function setCount(count: number) {
		n = count;
		reset(count);
	}
	const nudge = (i: number, dx: number, dy: number) => (z[i] = fromPx([CX + S * z[i][0] + dx, CY - S * z[i][1] + dy]));
</script>

<div class="lp">
	<div class="grid">
		<div class="plane">
			<Svg viewBox="0 0 416 380" maxHeight={460} label="Three labelled points in the complex plane, which can be dragged. The tuple of their positions is written out beside the picture.">
				<defs>
					<pattern id="{uid}-grid" width={S / 2} height={S / 2} patternUnits="userSpaceOnUse" x={CX} y={CY}>
						<path d="M {S / 2} 0 L 0 0 0 {S / 2}" fill="none" stroke="rgba(160,180,255,0.09)" stroke-width="1" />
					</pattern>
				</defs>
				<circle cx={CX} cy={CY} r={R * S} fill="url(#{uid}-grid)" stroke="rgba(160,180,255,0.22)" />
				<!-- the axes -->
				<line x1={CX - R * S} x2={CX + R * S} y1={CY} y2={CY} stroke="rgba(235,229,213,0.2)" />
				<line x1={CX} x2={CX} y1={CY - R * S} y2={CY + R * S} stroke="rgba(235,229,213,0.2)" />
				<SvgTeX x={CX + R * S - 14} y={CY + 15} tex={String.raw`\mathbb{C}`} size={17} color="var(--ink-dim)" w={30} h={22} />
				<SvgTeX x={CX + R * S - 10} y={CY - 12} tex={String.raw`\mathrm{Re}`} size={11} color="var(--ink-faint)" w={30} h={16} />
				<SvgTeX x={CX + 18} y={CY - R * S + 10} tex={String.raw`\mathrm{Im}`} size={11} color="var(--ink-faint)" w={30} h={16} />
				<!-- two labels on one point: the clash, in rose -->
				{#each coincident as [i], k (k)}
					{@const q = toPx(z[i])}
					<circle cx={q[0]} cy={q[1]} r="24" fill="rgba(242,141,182,0.16)" stroke="var(--rose)" stroke-width="1.5" stroke-dasharray="3 3" />
				{/each}
				{#each z as p, i (i)}
					{@const q = toPx(p)}
					<Handle
						x={q[0]}
						y={q[1]}
						r={12}
						color={LABEL_CSS[i]}
						label="The point labelled {i + 1}: drag it, or use the arrow keys"
						valuetext={`at ${complexTeX(p)}`}
						ondrag={(pt) => (z[i] = fromPx(pt))}
						onkey={(dx, dy) => nudge(i, dx, dy)}
					/>
					<circle cx={q[0]} cy={q[1]} r="8" fill="#0b1120" pointer-events="none" />
					<text x={q[0]} y={q[1] + 4.5} text-anchor="middle" class="lbl" fill={LABEL_CSS[i]} pointer-events="none">{i + 1}</text>
				{/each}
			</Svg>
		</div>

		<div class="read ui" aria-live="polite">
			<span class="k">the tuple <span class="zk"><TeX tex={'\\vec z'} /> =</span></span>
			<!-- the commas belong to the numbers; the spaces after them are where the tuple may wrap -->
			<div class="v tex">
				<span class="paren">(</span>{#each z as p, i (i)}<TeX tex={complexTeX(p) + (i < z.length - 1 ? ',' : '')} />{#if i < z.length - 1}{' '}{/if}{/each}<span class="paren">)</span>
			</div>
			<span class="k">in the space?</span>
			<div class="v">
				{#if inSpace}
					<span class="tex"><TeX tex={`\\vec z \\in ${spaceTeX}`} /></span>
					<span class="why ok">yes: no two labels share a point</span>
				{:else}
					<span class="tex"><TeX tex={`\\vec z \\notin ${spaceTeX}`} /></span>
					<span class="why bad"><TeX tex={clashTeX} />: two labels share a point</span>
				{/if}
			</div>
			<span class="k">how many numbers?</span>
			<div class="v"><TeX tex={`2n = ${2 * n}`} /> <span class="why">real coordinates: two for each label</span></div>
		</div>
	</div>

	<Controls>
		<Segmented
			value={n}
			label="Number of points"
			onchange={setCount}
			options={[
				{ value: 2, label: '2 points' },
				{ value: 3, label: '3 points' },
				{ value: 4, label: '4 points' }
			]}
		/>
		<Button onclick={() => reset()}>Put them back</Button>
		<span class="hint">Drag one label onto another and watch the second row.</span>
	</Controls>
</div>

<style>
	.lp {
		display: grid;
	}
	.grid {
		display: grid;
		grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
		align-items: center;
		gap: 0.4rem 0.6rem;
		padding: 0.5rem 0.9rem 0.2rem;
	}
	@container figure (max-width: 40rem) {
		.grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.lbl {
		font-family: var(--font-ui);
		font-size: 12px;
		font-weight: 650;
	}
	.read {
		display: grid;
		grid-template-columns: 7.2rem minmax(0, 1fr);
		align-items: baseline;
		gap: 0.7rem 0.8rem;
		padding: 0.6rem 0.9rem 0.8rem;
		border-left: 1px solid var(--line-faint);
		font-size: 0.9rem;
		color: var(--ink-bright);
	}
	@container figure (max-width: 40rem) {
		.read {
			border-left: 0;
			border-top: 1px solid var(--line-faint);
			margin: 0 0.9rem;
			padding: 0.7rem 0 0.5rem;
		}
	}
	@container figure (max-width: 24rem) {
		.read {
			grid-template-columns: minmax(0, 1fr);
			gap: 0.15rem;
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
	.v.tex {
		min-width: 0;
	}
	/* the numbers wrap between coordinates, never inside one */
	.paren {
		font-size: 1.08rem;
	}
	.v.tex :global(.katex) {
		font-size: 1.08rem;
		white-space: nowrap;
	}
	.zk {
		text-transform: none;
		letter-spacing: 0;
	}
	.zk :global(.katex) {
		font-size: 1.05rem;
		color: var(--ink-bright);
	}
	.why {
		display: block;
		font-size: 0.8rem;
		color: var(--ink-faint);
	}
	.why :global(.katex) {
		font-size: 1em;
	}
	.why.ok {
		color: var(--green);
	}
	.why.bad {
		color: var(--rose);
	}
	.hint {
		font-size: 0.78rem;
		color: var(--ink-faint);
	}
</style>
