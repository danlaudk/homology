<script lang="ts">
	// Figure 3.7.5 — f + g is f squeezed into the left half of the square and g
	// into the right half. Everything outside the two boxes is sent to the
	// basepoint x₀ (grey), so the boxes are free to slide around each other —
	// that extra room (a second direction to move in) is why π₂ is abelian,
	// while π₁ (n = 1, no second direction) is not.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';

	let step = $state(0);
	let compareN1 = $state(false);

	const labels = [
		'f + g: f fills the left half, g the right half',
		'Shrink both boxes: the grey part all goes to x₀',
		'Slide f up and g down',
		'Slide f right and g left',
		'Slide back to the middle',
		'Grow them again: g + f'
	];

	// keyframes in normalized square coordinates [0,1]×[0,1]: centre (cx,cy), half-size (hw,hh)
	const framesF = [
		{ cx: 0.25, cy: 0.5, hw: 0.25, hh: 0.5 },
		{ cx: 0.25, cy: 0.5, hw: 0.12, hh: 0.12 },
		{ cx: 0.25, cy: 0.22, hw: 0.12, hh: 0.12 },
		{ cx: 0.75, cy: 0.22, hw: 0.12, hh: 0.12 },
		{ cx: 0.75, cy: 0.5, hw: 0.12, hh: 0.12 },
		{ cx: 0.75, cy: 0.5, hw: 0.25, hh: 0.5 }
	];
	const framesG = [
		{ cx: 0.75, cy: 0.5, hw: 0.25, hh: 0.5 },
		{ cx: 0.75, cy: 0.5, hw: 0.12, hh: 0.12 },
		{ cx: 0.75, cy: 0.78, hw: 0.12, hh: 0.12 },
		{ cx: 0.25, cy: 0.78, hw: 0.12, hh: 0.12 },
		{ cx: 0.25, cy: 0.5, hw: 0.12, hh: 0.12 },
		{ cx: 0.25, cy: 0.5, hw: 0.25, hh: 0.5 }
	];

	const dur = () => (prefersReducedMotion.current ? 0 : 600);
	const fcx = new Tween(framesF[0].cx, { easing: cubicInOut });
	const fcy = new Tween(framesF[0].cy, { easing: cubicInOut });
	const fhw = new Tween(framesF[0].hw, { easing: cubicInOut });
	const fhh = new Tween(framesF[0].hh, { easing: cubicInOut });
	const gcx = new Tween(framesG[0].cx, { easing: cubicInOut });
	const gcy = new Tween(framesG[0].cy, { easing: cubicInOut });
	const ghw = new Tween(framesG[0].hw, { easing: cubicInOut });
	const ghh = new Tween(framesG[0].hh, { easing: cubicInOut });

	$effect(() => {
		const s = step;
		const d = dur();
		const f = framesF[s];
		const g = framesG[s];
		fcx.set(f.cx, { duration: d });
		fcy.set(f.cy, { duration: d });
		fhw.set(f.hw, { duration: d });
		fhh.set(f.hh, { duration: d });
		gcx.set(g.cx, { duration: d });
		gcy.set(g.cy, { duration: d });
		ghw.set(g.hw, { duration: d });
		ghh.set(g.hh, { duration: d });
	});

	// square occupies [M, M+S] in both axes of the viewBox
	const M = 20;
	const S = 280;
	const px = (n: number) => M + n * S;

	const fRect = $derived({
		x: px(fcx.current - fhw.current),
		y: px(fcy.current - fhh.current),
		w: fhw.current * 2 * S,
		h: fhh.current * 2 * S
	});
	const gRect = $derived({
		x: px(gcx.current - ghw.current),
		y: px(gcy.current - ghh.current),
		w: ghw.current * 2 * S,
		h: ghh.current * 2 * S
	});

	const readoutTex = $derived(step === 0 ? 'f+g' : step === 5 ? 'f + g \\simeq g + f' : '\\simeq');
</script>

<div class="sb">
	<Svg
		viewBox="0 0 320 320"
		maxHeight={420}
		label="A square sends its boundary and a grey region to the basepoint x0; a violet box f and a teal box g slide around each other inside the square"
	>
		<rect x={M} y={M} width={S} height={S} class="x0" />
		<rect x={M} y={M} width={S} height={S} class="frame" />
		<SvgTeX x={M + 24} y={M + 20} tex="x_0" size={14} color="var(--ink-dim)" w={40} h={24} />

		<!-- box g: teal, dotted-grid pattern -->
		<rect x={gRect.x} y={gRect.y} width={gRect.w} height={gRect.h} class="box g" />
		<g clip-path="url(#sb-clip-g)">
			<clipPath id="sb-clip-g">
				<rect x={gRect.x} y={gRect.y} width={gRect.w} height={gRect.h} />
			</clipPath>
			{#each Array(5) as _, row (row)}
				{#each Array(5) as _2, col (col)}
					<circle
						cx={gRect.x + ((col + 0.5) / 5) * gRect.w}
						cy={gRect.y + ((row + 0.5) / 5) * gRect.h}
						r={Math.max(1, Math.min(gRect.w, gRect.h) / 44)}
						class="g-dot"
					/>
				{/each}
			{/each}
		</g>
		{#if gRect.w > 20}
			<SvgTeX x={gRect.x + gRect.w / 2} y={gRect.y - 14} tex="g" size={16} color="var(--teal)" w={30} h={22} />
		{/if}

		<!-- box f: violet, gold swirl pattern -->
		<rect x={fRect.x} y={fRect.y} width={fRect.w} height={fRect.h} class="box f" />
		<g clip-path="url(#sb-clip-f)">
			<clipPath id="sb-clip-f">
				<rect x={fRect.x} y={fRect.y} width={fRect.w} height={fRect.h} />
			</clipPath>
			<path
				d={`M ${fRect.x + fRect.w * 0.5} ${fRect.y + fRect.h * 0.5}
					m 0 0
					a ${fRect.w * 0.12} ${fRect.h * 0.12} 0 1 1 ${fRect.w * 0.24} 0
					a ${fRect.w * 0.22} ${fRect.h * 0.22} 0 1 1 -${fRect.w * 0.44} 0
					a ${fRect.w * 0.33} ${fRect.h * 0.33} 0 1 1 ${fRect.w * 0.66} 0`}
				class="f-swirl"
			/>
		</g>
		{#if fRect.w > 20}
			<SvgTeX x={fRect.x + fRect.w / 2} y={fRect.y - 14} tex="f" size={16} color="var(--violet)" w={30} h={22} />
		{/if}
	</Svg>

	<div class="readout" aria-live="polite">
		<p>{labels[step]}</p>
		<TeX tex={readoutTex} />
	</div>

	<Controls>
		<StepControls bind:step count={6} {labels} interval={2600} />
		<Toggle bind:checked={compareN1} label="Compare: n = 1" />
	</Controls>

	{#if compareN1}
		<div class="n1">
			<Svg viewBox="0 0 320 90" maxHeight={110} label="The interval I with f on the left half and g on the right half: there is no second direction to slide in">
				<rect x={M} y={30} width={S} height={30} class="x0" />
				<rect x={M} y={30} width={S / 2} height={30} class="box f" />
				<rect x={M + S / 2} y={30} width={S / 2} height={30} class="box g" />
				<SvgTeX x={M + S * 0.25} y={45} tex="f" size={15} color="var(--violet)" w={30} h={22} />
				<SvgTeX x={M + S * 0.75} y={45} tex="g" size={15} color="var(--teal)" w={30} h={22} />
				<line x1={M} y1={30} x2={M} y2={60} class="frame" />
				<line x1={M + S} y1={30} x2={M + S} y2={60} class="frame" />
			</Svg>
			<p class="n1-label">no room to pass: f and g can't swap</p>
		</div>
	{/if}
</div>

<style>
	.sb :global(svg) {
		padding: 0.6rem 0.4rem 0;
	}
	.x0 {
		fill: rgba(140, 150, 170, 0.14);
	}
	.frame {
		fill: none;
		stroke: var(--blue);
		stroke-width: 2;
	}
	.box {
		stroke-width: 2;
		transition: none;
	}
	.box.f {
		fill: rgba(154, 112, 219, 0.28);
		stroke: var(--violet);
	}
	.box.g {
		fill: rgba(94, 190, 190, 0.22);
		stroke: var(--teal);
	}
	.g-dot {
		fill: var(--teal);
		opacity: 0.8;
	}
	.f-swirl {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 1.6;
		opacity: 0.85;
	}
	.readout {
		padding: 0.4rem 1.2rem 0.6rem;
		text-align: center;
		min-height: 3.6rem;
	}
	.readout p {
		margin: 0 0 0.3rem;
		font-size: 0.92rem;
		color: var(--ink-dim);
	}
	.n1 {
		margin-top: 0.6rem;
		padding: 0.4rem 1.2rem 0.8rem;
		text-align: center;
		border-top: 1px dashed var(--line);
	}
	.n1-label {
		margin: 0.4rem 0 0;
		font-size: 0.88rem;
		color: var(--rose);
	}
</style>
