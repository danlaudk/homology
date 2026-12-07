<script lang="ts">
	// The two halves of the short proof. Left: in an ordered group the powers
	// of g > 1 form a strictly increasing chain, so none of them is 1. Right:
	// in ℤ/5 multiplication by g permutes the elements in a cycle, and
	// whichever linear order you choose, some pair of elements swaps places:
	// a group with torsion cannot be ordered. ℤ stands in for "ordered group"
	// because its order is the one everybody knows.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { orderedBy, powersInZ, reversals } from '$lib/braids/order';

	const K = 3; // powers shown: g^{-K}, …, g^{K}
	const X0 = 160; // centre of the number line
	const UNIT = 14; // px per unit
	const x = (v: number) => X0 + UNIT * v;

	let g = $state(2);
	let pretend = $state(false);
	const flipped = $derived(g < 0);
	/** the element the proof uses: g if 1 < g, else g^{-1} */
	const use = $derived(flipped ? -g : g);
	const chain = $derived(powersInZ(use, -K, K));

	// ── right: an attempt at ordering ℤ/5 ────────────────────────────────────
	const M = 5;
	const SX = (i: number) => 36 + 57 * i;
	let rank = $state<number[]>([0, 1, 2, 3, 4]);
	let mul = $state(1);
	let picked = $state<number | null>(null);

	const before = $derived(orderedBy(rank));
	const after = $derived(before.map((v) => (v + mul) % M));
	const n = $derived(reversals(rank, mul));
	/** neighbouring slots that read "bigger, then smaller" after the multiplication */
	const descents = $derived(after.slice(0, -1).map((v, i) => rank[after[i + 1]] < rank[v]));
	/** the slot each bead of the top row lands in */

	function click(value: number) {
		if (picked === null) {
			picked = value;
			return;
		}
		if (picked !== value) {
			const next = [...rank];
			next[picked] = rank[value];
			next[value] = rank[picked];
			rank = next;
		}
		picked = null;
	}
	const reset = () => {
		rank = [0, 1, 2, 3, 4];
		picked = null;
	};
	const sup = (k: number) => (k === 0 ? '' : k === -1 ? '^{-1}' : k < 0 ? `^{${k}}` : `^{${k}}`);
</script>

<div class="ol">
	<div class="grid">
		<div class="panel">
			<p class="ptitle ui">Left: the powers of one element</p>
			<Svg viewBox="0 0 320 196" maxHeight={250} label="The powers of g on the number line: a strictly increasing chain through 1">
				<line x1="8" y1="118" x2="312" y2="118" stroke="rgba(235,229,213,0.25)" stroke-width="1.2" />
				{#each [-12, -8, -4, 4, 8, 12] as t (t)}
					<line x1={x(t)} y1="114" x2={x(t)} y2="122" stroke="rgba(235,229,213,0.25)" />
				{/each}
				<!-- the part the proof uses: 1 < g < g² < g³ -->
				{#if !pretend}
					<line x1={x(0)} y1="118" x2={x(chain[chain.length - 1])} y2="118" stroke="var(--gold-bright)" stroke-width="2.6" stroke-opacity="0.75" stroke-linecap="round" />
				{/if}
				{#each chain as v, i (i)}
					{@const k = i - K}
					<circle cx={x(v)} cy="118" r="6.5" fill={k >= 0 ? 'var(--gold-bright)' : 'var(--teal)'} stroke="#04060c" stroke-width="1.5" />
					<SvgTeX x={x(v)} y={150} tex={k === 0 ? '1' : `g${sup(k)}`} size={13} color={k >= 0 ? 'var(--gold-bright)' : 'var(--teal)'} w={34} h={20} />
					<SvgTeX x={x(v)} y={88} tex={String(v)} size={11} color="var(--ink-faint)" w={34} h={18} />
				{/each}
				{#each chain.slice(0, -1) as v, i (i)}
					<text x={(x(v) + x(chain[i + 1])) / 2} y="122" text-anchor="middle" class="lt" fill="var(--ink-dim)">&lt;</text>
				{/each}
				{#if pretend}
					<path d={`M ${x(chain[chain.length - 1])} 112 Q ${(x(chain[chain.length - 1]) + x(0)) / 2} 34 ${x(0)} 112`} fill="none" stroke="var(--rose)" stroke-width="2" stroke-dasharray="5 4" />
					<SvgTeX x={(x(chain[chain.length - 1]) + x(0)) / 2} y={34} tex={String.raw`g^{${K}}=1\,?`} size={14} color="var(--rose)" w={60} h={22} />
				{/if}
			</Svg>
			<div class="bar">
				<Segmented value={g} options={[-3, -2, 2, 3].map((v) => ({ value: v, label: `g = ${v}` }))} label="The element g" />
				<Toggle bind:checked={pretend} label="Pretend g³ = 1" />
			</div>
			<p class="note" aria-live="polite">
				{#if flipped}
					Here g itself is below 1, so the proof swaps it for <TeX tex={'g^{-1} = ' + use} />, which is above. A power of g is 1 exactly when the same power of its inverse is.
				{:else if pretend}
					<span class="rose">A power of g that equals 1 would have to sit on 1. But it sits on the end of the chain, above <TeX tex={'1<g<g^2'} />.</span>
				{:else}
					<TeX tex={'1<g<g^2<g^3'} />, and so on for ever: all powers are different and none of them is 1.
				{/if}
			</p>
		</div>

		<div class="panel">
			<p class="ptitle ui">Right: trying to order ℤ/5</p>
			<Svg viewBox="0 0 300 226" maxHeight={250} label="Five beads in the order you chose, and where multiplying by g on the left moves each one">
				{#each before as v, i (i)}
					<line x1={SX(i)} y1="72" x2={SX(after.indexOf((v + mul) % M))} y2="150" stroke="rgba(235,229,213,0.3)" stroke-width="1.4" />
				{/each}
				{#each descents as d, i (i)}
					{#if d}
						<line x1={SX(i) + 20} y1="194" x2={SX(i + 1) - 20} y2="194" stroke="var(--rose)" stroke-width="2.4" stroke-linecap="round" />
					{/if}
				{/each}
				{#each before as v, i (i)}
					<circle cx={SX(i)} cy="56" r={picked === v ? 21 : 16} fill="rgba(216,178,110,0.16)" stroke={picked === v ? 'var(--gold-bright)' : 'var(--gold)'} stroke-width={picked === v ? 2.4 : 1.4} class="bead" onclick={() => click(v)} role="button" tabindex="0" aria-label={`Residue ${v}, position ${i + 1} of 5`} onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), click(v))} />
					<text x={SX(i)} y="61" text-anchor="middle" class="num" fill="var(--gold-bright)">{v}</text>
				{/each}
				{#each after as v, i (i)}
					<circle cx={SX(i)} cy="166" r="16" fill={descents[i] || descents[i - 1] ? 'rgba(244,140,150,0.14)' : 'rgba(164,147,255,0.12)'} stroke={descents[i] || descents[i - 1] ? 'var(--rose)' : 'var(--violet)'} stroke-width={descents[i] || descents[i - 1] ? 2 : 1.3} />
					<text x={SX(i)} y="171" text-anchor="middle" class="num" fill={descents[i] || descents[i - 1] ? 'var(--rose)' : 'var(--violet)'}>{v}</text>
				{/each}
				<SvgTeX x={8} y={28} tex={String.raw`\text{your order, small to large}`} size={12} color="var(--ink-faint)" w={200} h={20} anchor="start" />
				<SvgTeX x={8} y={136} tex={String.raw`\text{after } g\cdot(-) \text{, in the same places}`} size={12} color="var(--ink-faint)" w={200} h={20} anchor="start" />
			</Svg>
			<div class="bar">
				<Segmented value={mul} options={[0, 1, 2, 3, 4].map((v) => ({ value: v, label: `g = ${v}` }))} label="Multiply by" />
			</div>
			<p class="note" aria-live="polite">
				{#if mul === 0}
					Multiplying by 0 moves nothing: the order survives, but that tells you nothing.
				{:else if n === 0}
					<span class="ok">No pair changed places: this order survives multiplication by {mul}.</span>
				{:else}
					<span class="rose">{n} {n === 1 ? 'pair' : 'pairs'} of elements {n === 1 ? 'has' : 'have'} swapped places.</span>
					A left-invariant order allows none. Swap two beads in the top row and try again: with g ≠ 0 some pair always swaps.
				{/if}
			</p>
		</div>
	</div>
	<Controls>
		<span class="lbl">Right panel: click two beads to swap them.</span>
		<button type="button" class="chip" onclick={reset}>Put ℤ/5 back in its usual order, 0 first and 4 last</button>
	</Controls>
</div>

<style>
	.ol {
		display: grid;
	}
	.grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: 0 1.6rem;
		padding: 0.3rem 1.2rem 0.4rem;
	}
	@container figure (max-width: 46rem) {
		.grid {
			grid-template-columns: minmax(0, 1fr);
			gap: 0.6rem;
		}
	}
	.panel {
		min-width: 0;
	}
	.ptitle {
		margin: 0;
		padding: 0.5rem 0 0.2rem;
		font-size: 0.68rem;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--gold);
	}
	.panel :global(svg) {
		width: 100%;
	}
	.lt {
		font-family: var(--font-ui);
		font-size: 13px;
	}
	.num {
		font-family: var(--font-ui);
		font-weight: 650;
		font-size: 13px;
		pointer-events: none;
	}
	.bead {
		cursor: pointer;
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem 1.2rem;
		padding: 0.2rem 0 0.5rem;
	}
	.note {
		margin: 0;
		padding-bottom: 0.6rem;
		font-size: 0.84rem;
		line-height: 1.5;
		color: var(--ink);
		min-height: 3.6rem;
	}
	@container figure (max-width: 46rem) {
		.note {
			min-height: 0;
		}
	}
	.rose {
		color: var(--rose);
	}
	.ok {
		color: var(--green);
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
	@media (pointer: coarse) {
		.chip {
			min-height: 2.5rem;
		}
	}
</style>
