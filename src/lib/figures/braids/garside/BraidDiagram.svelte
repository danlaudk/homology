<script lang="ts">
	// A braid diagram: the shared renderer for the Garside series. Draws a
	// signed word (number[], 2 = σ₂, −2 = σ₂⁻¹) top to bottom, one row per
	// letter, with smooth S-curve crossings and a gap in the under-strand.
	//
	// Props
	//   n            strand count
	//   word         the signed word to draw
	//   x, y         top-left offset of the diagram, in the parent's coordinates
	//   embed        true: render a <g> for use inside a parent <Svg>/<svg>;
	//                false (default): render our own responsive <svg>
	//   colW, rowH   column / row spacing, in user units
	//   strandColors colour per STARTING column (default: all neutral blue)
	//   highlights   shaded bands behind rows [from, to) (to exclusive), e.g.
	//                to mark the selected letter
	//   groups       rounded boxes around rows [from, to), with an optional
	//                TeX label — used to bracket a canonical factor, say
	//   endLabels    show the strand's starting/ending column number, 1..n,
	//                above and below
	//   label        aria-label, when not embedded
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import { braidStrands, strandPieces, type Word } from './braidGeom';

	let {
		n,
		word,
		x = 0,
		y = 0,
		embed = false,
		colW = 36,
		rowH = 34,
		strandColors,
		highlights = [],
		groups = [],
		endLabels = false,
		label = 'A braid diagram'
	}: {
		n: number;
		word: Word;
		x?: number;
		y?: number;
		embed?: boolean;
		colW?: number;
		rowH?: number;
		strandColors?: string[];
		highlights?: { from: number; to: number; color: string }[];
		groups?: { from: number; to: number; label?: string; color?: string }[];
		endLabels?: boolean;
		label?: string;
	} = $props();

	const colors = $derived(strandColors ?? Array.from({ length: n }, () => 'var(--blue)'));
	const strands = $derived(braidStrands(n, word));
	const rows = $derived(word.length);
	const width = $derived((n - 1) * colW);
	const height = $derived(rows * rowH);
	const pad = 16;
	const labelPad = $derived(endLabels ? 18 : 0);
	const viewBox = $derived(`0 0 ${width + pad * 2} ${height + pad * 2 + labelPad * 2}`);
</script>

{#snippet picture()}
	<g transform="translate({x + pad}, {y + pad + labelPad})">
		{#each highlights as h (h.from + '-' + h.to + h.color)}
			<rect x={-8} y={h.from * rowH - 2} width={width + 16} height={(h.to - h.from) * rowH + 4} rx="6" fill={h.color} opacity="0.16" />
		{/each}
		{#each groups as g (g.from + '-' + g.to + (g.label ?? ''))}
			<rect
				x={-10}
				y={g.from * rowH - 6}
				width={width + 20}
				height={(g.to - g.from) * rowH + 12}
				rx="8"
				fill="none"
				stroke={g.color ?? 'var(--gold-bright)'}
				stroke-width="1.4"
				stroke-dasharray="4 3"
				opacity="0.75"
			/>
			{#if g.label}
				<SvgTeX x={width / 2} y={g.from * rowH - 16} tex={g.label} size={13} color={g.color ?? 'var(--gold-bright)'} w={80} h={20} />
			{/if}
		{/each}
		{#if endLabels}
			{#each Array(n) as _, i (i)}
				<text x={i * colW} y={-8} text-anchor="middle" class="endlabel">{i + 1}</text>
				<text x={i * colW} y={height + 20} text-anchor="middle" class="endlabel">{i + 1}</text>
			{/each}
		{/if}
		{#each strands as st (st.start)}
			{@const d = strandPieces(st, colW, rowH)}
			{#each d as piece, i (i)}
				<path class="strand-path" d={piece} stroke={colors[st.start]} />
			{/each}
			<circle cx={st.x[0] * colW} cy={0} r="3.2" fill={colors[st.start]} />
			<circle cx={st.x[st.x.length - 1] * colW} cy={height} r="3.2" fill={colors[st.start]} />
		{/each}
	</g>
{/snippet}

{#if embed}
	{@render picture()}
{:else}
	<svg {viewBox} role="img" aria-label={label} class="braid-svg" preserveAspectRatio="xMidYMid meet">
		{@render picture()}
	</svg>
{/if}

<style>
	.braid-svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}
	.strand-path {
		fill: none;
		stroke-width: 2.8;
		stroke-linecap: round;
		opacity: 0.95;
	}
	.endlabel {
		fill: var(--ink-faint);
		font-size: 12px;
		font-family: var(--font-body);
	}
</style>
