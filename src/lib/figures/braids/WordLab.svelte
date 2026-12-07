<script lang="ts">
	// One word, read in four groups. Pick a space: its loops a and b are drawn,
	// and the group of loops in it comes with its law. Press letters to build a
	// word; the figure spells it again the shortest way the law allows, and
	// says whether an integer (or a vector of them) is enough to name it.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { CloseIcon, UndoIcon } from '$lib/icons';
	import { abEqualsBa, C2C3, FREE2, letter, letterTeX, normalise, normalTeX, wordTeX, Z1, Z2, type Law, type Letter } from '$lib/braids/words';
	import { LABEL_CSS } from './draw';

	const MAX = 12;

	interface Space {
		id: string;
		label: string;
		name: string;
		law: Law;
		/** what one element is */
		element: string;
		/** a familiar name, when there is one */
		famous: string;
		loops: number;
	}
	const SPACES: Space[] = [
		{ id: 'circle', label: 'Circle', name: String.raw`\pi_1(S^1)`, law: Z1, element: 'a whole number of turns', famous: String.raw`\mathbb{Z}`, loops: 1 },
		{ id: 'torus', label: 'Torus', name: String.raw`\pi_1(T^2)`, law: Z2, element: 'a pair of numbers of turns', famous: String.raw`\mathbb{Z}^2`, loops: 2 },
		{ id: 'fig8', label: 'Figure of eight', name: String.raw`\pi_1(S^1\vee S^1)`, law: FREE2, element: 'a reduced word in the two loops and their inverses', famous: String.raw`F_2`, loops: 2 },
		{ id: 'c23', label: 'a² = b³ = 1', name: String.raw`\langle a,b\mid a^2=1,\ b^3=1\rangle`, law: C2C3, element: 'a reduced word: never two a’s, never three b’s in a row', famous: String.raw`C_2*C_3`, loops: 2 }
	];
	/** the law written on the ID card */
	const CARD: Record<string, string> = {
		circle: String.raw`\langle a\ \mid\ \rangle`,
		torus: String.raw`\langle a,b\ \mid\ ab=ba\ \rangle`,
		fig8: String.raw`\langle a,b\ \mid\ \rangle`,
		c23: String.raw`\langle a,b\ \mid\ a^2=1,\ b^3=1\ \rangle`
	};

	let space = $state('fig8');
	let word = $state<Letter[]>([letter(0), letter(1), -1, -2]);
	let last = $state<number | null>(null);

	const cur = $derived(SPACES.find((s) => s.id === space)!);
	const law = $derived(cur.law);
	const shown = $derived.by(() => {
		// letters of a generator this space does not have are dropped
		const keep = word.filter((l) => (l >= 0 ? l : -l - 1) < law.gens);
		return keep.length === word.length ? word : keep;
	});
	const normal = $derived(normalise(shown, law));
	const abelian = $derived(abEqualsBa(law));
	const full = $derived(shown.length >= MAX);

	function press(l: Letter) {
		if (full) return;
		word = [...shown, l];
		last = l >= 0 ? l : -l - 1;
	}
	function choose(id: string) {
		space = id;
		last = null;
	}
	const undo = () => (word = shown.slice(0, -1));
	const clear = () => (word = []);

	/** each loop: its path, the generator it is, where its name sits, and the point its bead sits on */
	interface Loop {
		d: string;
		g: number;
		text: string;
		tx: number;
		ty: number;
		mid: [number, number];
	}
	/** where every loop starts and ends */
	const BASE: Record<string, [number, number]> = { circle: [212, 150], torus: [150, 195], fig8: [150, 150], c23: [150, 150] };
	/** a closed curve through the two opposite points (x, y) and (x + 2rx, y) of an ellipse */
	const round = (x: number, y: number, rx: number, ry: number) => `M ${x} ${y} A ${rx} ${ry} 0 1 1 ${x + 2 * rx} ${y} A ${rx} ${ry} 0 1 1 ${x} ${y}`;
	const LOOPS: Record<string, Loop[]> = {
		circle: [{ d: round(88, 150, 62, 62), g: 0, text: 'a', tx: 150, ty: 80, mid: [212, 150] }],
		torus: [
			{ d: round(136, 173, 14, 22), g: 0, text: 'a', tx: 150, ty: 236, mid: [164, 173] },
			{ d: round(70, 150, 80, 45), g: 1, text: 'b', tx: 150, ty: 96, mid: [230, 150] }
		],
		fig8: [
			{ d: round(58, 150, 46, 46), g: 0, text: 'a', tx: 104, ty: 156, mid: [58, 150] },
			{ d: round(150, 150, 46, 46), g: 1, text: 'b', tx: 196, ty: 156, mid: [242, 150] }
		],
		c23: [
			{ d: round(58, 150, 46, 46), g: 0, text: 'a', tx: 104, ty: 156, mid: [58, 150] },
			{ d: round(150, 150, 46, 46), g: 1, text: 'b', tx: 196, ty: 156, mid: [242, 150] }
		]
	};
	const loops = $derived(LOOPS[space]);
</script>

<div class="wl">
	<div class="top ui">
		<Segmented value={space} options={SPACES.map((s) => ({ value: s.id, label: s.label }))} label="The space" onchange={choose} />
	</div>

	<div class="grid">
		<div class="pic">
			<Svg viewBox="0 0 300 300" maxHeight={330} label="The chosen space, with the loops a and b drawn on it">
				{#if space === 'circle'}
					<circle cx={150} cy={150} r={100} fill="rgba(164,147,255,0.06)" stroke="rgba(164,147,255,0.5)" stroke-width="1.3" />
					<circle cx={150} cy={150} r={32} fill="#070b15" stroke="rgba(164,147,255,0.5)" stroke-width="1.3" />
				{:else if space === 'torus'}
					<ellipse cx={150} cy={145} rx={118} ry={68} fill="rgba(164,147,255,0.06)" stroke="rgba(164,147,255,0.5)" stroke-width="1.3" />
					<ellipse cx={150} cy={125} rx={46} ry={15} fill="#070b15" stroke="rgba(164,147,255,0.5)" stroke-width="1.3" />
				{:else}
					<ellipse cx={150} cy={150} rx={130} ry={104} fill="rgba(164,147,255,0.05)" stroke="rgba(164,147,255,0.3)" stroke-width="1.2" stroke-dasharray={space === 'c23' ? '5 5' : 'none'} />
				{/if}
				{#each loops as lp (lp.g)}
					{@const hot = last === lp.g}
					<path d={lp.d} fill="none" stroke={LABEL_CSS[lp.g]} stroke-width={hot ? 4.5 : 3} stroke-opacity={hot ? 1 : 0.85} stroke-linecap="round" />
					<circle cx={lp.mid[0]} cy={lp.mid[1]} r={hot ? 7 : 5} fill={LABEL_CSS[lp.g]} />
					<text x={lp.tx} y={lp.ty} text-anchor="middle" class="gen" fill={LABEL_CSS[lp.g]}>{lp.text}</text>
				{/each}
				<circle cx={BASE[space][0]} cy={BASE[space][1]} r="4" fill="var(--ink-bright)" />
				<SvgTeX x={12} y={288} tex={space === 'c23' ? String.raw`\text{no ordinary surface: a comes back after 2 turns, b after 3}` : String.raw`\text{all loops start and end at the dot}`} size={12} color="var(--ink-faint)" w={276} h={22} anchor="start" />
			</Svg>
		</div>

		<div class="read">
			<div class="row">
				<span class="k">group of loops here</span>
				<span class="v big"><TeX tex={cur.name} /></span>
			</div>
			<div class="row">
				<span class="k">its ID card</span>
				<span class="v"><TeX tex={CARD[space]} /></span>
			</div>
			<div class="row">
				<span class="k">an element is</span>
				<span class="v">{cur.element}</span>
			</div>
			<div class="row">
				<span class="k">known as</span>
				<span class="v big"><TeX tex={cur.famous} /></span>
			</div>
			<div class="row words">
				<span class="k">your word</span>
				<span class="v mono">
					{#if shown.length}
						{#each shown as l, i (i)}<span class="lt" class:hot={last !== null && i === shown.length - 1 && last === (l >= 0 ? l : -l - 1)} style="color: {LABEL_CSS[l >= 0 ? l : -l - 1]}"><TeX tex={letterTeX(l)} /></span>{/each}
					{:else}<span class="dim">nothing yet: press a letter below</span>{/if}
				</span>
			</div>
			<div class="row">
				<span class="k">spelled as shortly as the law allows</span>
				<span class="v big"><TeX tex={normalTeX(normal)} /></span>
			</div>
			<div class="row">
				<span class="k">named by numbers?</span>
				<span class="v">
					{#if normal.exponents}
						{#if space === 'circle'}yes, one: <TeX tex={`${normal.exponents[0]}`} />{:else}yes, two: <TeX tex={`(${normal.exponents.join(',\\; ')})`} />{/if}
					{:else}no: the <em>order</em> of the letters still matters{/if}
				</span>
			</div>
			<div class="row">
				<span class="k"><TeX tex={String.raw`ab=ba\,?`} /></span>
				<span class="v">
					{#if law.gens < 2}only one loop, so yes{:else if abelian}<span class="ok">yes</span>: the loops commute{:else}<span class="rose">no</span>: a b and b a are different elements{/if}
				</span>
			</div>
		</div>
	</div>

	<Controls>
		<span class="lbl">Add a letter:</span>
		<Button onclick={() => press(letter(0))} disabled={full}>a</Button>
		<Button onclick={() => press(letter(0, false))} disabled={full}>a⁻¹</Button>
		{#if law.gens > 1}
			<Button onclick={() => press(letter(1))} disabled={full}>b</Button>
			<Button onclick={() => press(letter(1, false))} disabled={full}>b⁻¹</Button>
		{/if}
		<Button variant="subtle" icon={UndoIcon} onclick={undo} disabled={!shown.length}>Remove the last letter</Button>
		<Button variant="subtle" icon={CloseIcon} onclick={clear} disabled={!shown.length}>Clear</Button>
	</Controls>
	{#if full}<p class="note">That is {MAX} letters, as many as this figure takes.</p>{/if}
</div>

<style>
	.wl {
		display: grid;
	}
	.top {
		padding: 0.4rem 1.1rem 0;
	}
	.grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr);
		align-items: center;
		gap: 0 1.4rem;
		padding: 0.5rem 1.4rem 0.8rem;
	}
	@container figure (max-width: 40rem) {
		.grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.pic :global(svg) {
		width: 100%;
	}
	.gen {
		font-family: var(--font-ui);
		font-weight: 650;
		font-size: 15px;
	}
	.read {
		display: grid;
		font-size: 0.88rem;
		color: var(--ink-bright);
	}
	@container figure (max-width: 24rem) {
		.read .row {
			grid-template-columns: minmax(0, 1fr);
			row-gap: 0.1rem;
		}
	}
	.row {
		display: grid;
		grid-template-columns: 9.4rem minmax(0, 1fr);
		align-items: baseline;
		column-gap: 0.9rem;
		padding: 0.42rem 0;
		border-bottom: 1px solid var(--line-faint);
	}
	.row:last-child {
		border-bottom: 0;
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
		font-size: 1.05rem;
	}
	.big :global(.katex) {
		font-size: 1.18rem;
	}
	.mono {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.15rem;
	}
	.lt :global(.katex) {
		font-size: 1.25rem;
		transition: text-shadow 0.25s;
	}
	.lt.hot :global(.katex) {
		text-shadow: 0 0 14px currentColor;
	}
	.dim {
		color: var(--ink-faint);
	}
	.ok {
		color: var(--green);
	}
	.rose {
		color: var(--rose);
	}
	.lbl {
		font-size: 0.78rem;
		color: var(--ink-dim);
	}
	.note {
		margin: 0;
		padding: 0 0.6rem 0.5rem 1.1rem;
		font-size: 0.78rem;
		color: var(--amber);
	}
</style>
