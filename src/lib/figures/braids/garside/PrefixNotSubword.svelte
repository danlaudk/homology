<script lang="ts">
	// Figure B2.1: σ₂ is a prefix of σ₁σ₂σ₁ (drawn as σ₂σ₁σ₂, so σ₂ is a left
	// factor) but σ₂ is not a prefix of σ₁σ₂, which has only the one word.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import BraidDiagram from './BraidDiagram.svelte';
	import { LABEL_CSS } from '../draw';

	const colW = 34;
	const rowH = 30;
	// strand i starts at column i; colour it by starting position
	const colors3 = LABEL_CSS.slice(0, 3);
</script>

<Svg viewBox="0 0 700 190" maxHeight={230} label="σ₂ is a prefix of σ₁σ₂σ₁, but not of σ₁σ₂">
	<!-- left group: σ₁σ₂σ₁ = σ₂σ₁σ₂, with σ₂ boxed on top; labels sit to the right of each box -->
	<g>
		<BraidDiagram n={3} word={[1, 2, 1]} x={10} y={10} {colW} {rowH} strandColors={colors3} embed />
		<SvgTeX x={128} y={71} tex="=" size={20} color="var(--ink)" />
		<BraidDiagram
			n={3}
			word={[2, 1, 2]}
			x={150}
			y={10}
			{colW}
			{rowH}
			strandColors={colors3}
			groups={[
				{ from: 0, to: 1, color: 'var(--teal)' },
				{ from: 1, to: 3, color: 'var(--violet)' }
			]}
			embed
		/>
		<SvgTeX x={252} y={41} tex="\sigma_2" size={13} color="var(--teal)" w={60} anchor="start" />
		<SvgTeX x={252} y={86} tex="\sigma_1\sigma_2" size={13} color="var(--violet)" w={70} anchor="start" />

		<SvgTeX x={10} y={155} tex="\sigma_2\preccurlyeq\sigma_1\sigma_2\sigma_1" size={14} color="var(--green)" w={190} anchor="start" />
		<path d="M206 155 L212 161 L224 147" class="mark-stroke" stroke="var(--green)" />
	</g>

	<!-- divider -->
	<line x1="345" y1="5" x2="345" y2="175" class="divider" />

	<!-- right group: σ₁σ₂, only one word, so σ₂ is not a prefix -->
	<g>
		<BraidDiagram
			n={3}
			word={[1, 2]}
			x={380}
			y={10}
			{colW}
			{rowH}
			strandColors={colors3}
			groups={[{ from: 0, to: 1, color: 'var(--rose)' }]}
			embed
		/>
		<SvgTeX x={482} y={41} tex="\sigma_1" size={13} color="var(--rose)" w={50} anchor="start" />

		<path d="M380 150 L390 160 M390 150 L380 160" class="mark-stroke" stroke="var(--rose)" />
		<SvgTeX x={400} y={155} tex="\sigma_2\not\preccurlyeq\sigma_1\sigma_2" size={14} color="var(--rose)" w={160} anchor="start" />
		<text x={566} y={159} class="note">— only one word</text>
	</g>
</Svg>

<style>
	.divider {
		stroke: var(--line);
		stroke-width: 1;
		stroke-dasharray: 3 4;
	}
	.mark-stroke {
		fill: none;
		stroke-width: 2.4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.note {
		font-size: 12px;
		fill: var(--ink-faint);
		font-family: var(--font-body);
	}
</style>
