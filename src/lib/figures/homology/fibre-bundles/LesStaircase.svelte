<script lang="ts">
	// Figure 3.7.6. Each row is πₙ of F, E, B; each ∂ drops one row from B
	// back to F. StepControls reveal the deductions one at a time; cells not
	// yet pinned down show "?" (rose), known values are blue/ivory, values
	// just deduced this step turn green, and the cells/arrows a step reasons
	// about get a gold highlight border.
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { bundles, valueAt, cellId, rows, type Bundle, type CellId, type Col } from './les';

	let bundleId = $state<Bundle['id']>('hopf');
	let step = $state(0);

	const bundle = $derived(bundles.find((b) => b.id === bundleId)!);
	// StepControls needs count = number of steps including the starting state.
	const count = $derived(bundle.steps.length + 1);
	// clamp when switching bundles with fewer steps
	$effect(() => {
		if (step > bundle.steps.length) step = 0;
	});

	const stepIndex = $derived(step - 1); // -1 = nothing deduced yet (the "known-only" state)
	const activeStep = $derived(stepIndex >= 0 ? bundle.steps[stepIndex] : null);

	const cols: Col[] = ['F', 'E', 'B'];

	const cellInfo = $derived(
		Object.fromEntries(
			rows.flatMap((n) => cols.map((c) => [cellId(n, c), valueAt(bundle, stepIndex, cellId(n, c))]))
		) as Record<CellId, { tex: string; state: 'known' | 'unknown' | 'deduced' }>
	);
	const isHighlighted = (id: CellId) => activeStep?.highlight.includes(id) ?? false;

	const labels = $derived(['start: known values only', ...bundle.steps.map((s) => s.sentence)]);

	const options = bundles.map((b) => ({ value: b.id, label: b.label }));
</script>

<div class="les">
	<Controls>
		<Segmented bind:value={bundleId} {options} label="Bundle" />
	</Controls>

	<div class="grid-wrap">
		<table class="grid">
			<thead>
				<tr>
					<th class="rowhead"></th>
					{#each cols as c (c)}
						<th>
							<span class="col-letter">{c}</span>
							<span class="col-space"><TeX tex={`${c} = ${bundle.spaces[c]}`} /></span>
						</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each rows as n (n)}
					<tr>
						<th class="rowhead"><TeX tex={`n=${n}`} /></th>
						{#each cols as c (c)}
							{@const id = cellId(n, c)}
							{@const info = cellInfo[id]}
							<td class="cell" class:hl={isHighlighted(id)} class:known={info.state === 'known'} class:deduced={info.state === 'deduced'} class:unknown={info.state === 'unknown'}>
								<TeX tex={info.tex} />
							</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>

	<div class="readout" class:active={!!activeStep}>
		{#if activeStep}
			<div class="tex"><TeX tex={activeStep.tex} display /></div>
			<p class="sentence">{activeStep.sentence}</p>
		{:else}
			<p class="sentence">
				Known values are shown; cells marked <span class="q">?</span> are not yet determined. Step through to see
				exactness pin them down.
			</p>
		{/if}
	</div>

	<Controls>
		<StepControls bind:step {count} {labels} />
	</Controls>
</div>

<style>
	.les {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
	}
	.grid-wrap {
		overflow-x: auto;
		border-radius: 8px;
	}
	.grid {
		border-collapse: separate;
		border-spacing: 6px;
		margin: 0 auto;
		min-width: 320px;
	}
	th,
	td {
		text-align: center;
		vertical-align: middle;
	}
	.rowhead {
		font-family: var(--font-ui);
		color: var(--ink-dim);
		font-size: 0.8rem;
		white-space: nowrap;
		padding-right: 0.3rem;
	}
	thead th {
		padding-bottom: 0.2rem;
	}
	.col-letter {
		display: block;
		font-family: var(--font-ui);
		font-weight: 700;
		color: var(--ink-bright);
		font-size: 0.95rem;
	}
	.col-space {
		display: block;
		font-size: 0.78rem;
		color: var(--ink-dim);
	}
	.cell {
		min-width: 3.6rem;
		min-height: 2.2rem;
		padding: 0.35rem 0.5rem;
		border-radius: 7px;
		border: 2px solid transparent;
		background: rgba(255, 255, 255, 0.03);
		transition: all 0.25s var(--ease, ease);
	}
	.cell.known {
		background: rgba(110, 160, 255, 0.1);
		color: var(--blue, #6ea0ff);
	}
	.cell.unknown {
		background: rgba(242, 141, 182, 0.08);
		color: var(--rose);
	}
	.cell.deduced {
		background: rgba(120, 220, 150, 0.12);
		color: var(--green);
	}
	.cell.hl {
		border-color: var(--gold-bright);
		box-shadow: 0 0 10px rgba(242, 208, 143, 0.35);
	}
	.readout {
		min-height: 4.4rem;
		text-align: center;
		padding: 0.4rem 0.8rem;
	}
	.tex {
		margin-bottom: 0.3rem;
	}
	.sentence {
		color: var(--ink-dim);
		font-size: 0.88rem;
		margin: 0;
	}
	.readout.active .sentence {
		color: var(--ink-bright);
	}
	.q {
		color: var(--rose);
		font-weight: 700;
	}
</style>
