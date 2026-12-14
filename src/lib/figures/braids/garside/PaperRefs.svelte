<script lang="ts">
	// The entries of the paper's own reference list that this page's quotations
	// cite, under the paper's numbers.
	import { paperRefs } from './paperRefs';

	let { nums }: { nums: number[] } = $props();
	const sorted = $derived([...nums].sort((a, b) => a - b));
</script>

<section class="prefs" aria-labelledby="paper-refs-h">
	<h2 id="paper-refs-h" class="ui">References cited in the quoted passages</h2>
	<p class="note">Numbered as in the reference list of González-Meneses’ paper.</p>
	<ul>
		{#each sorted as n (n)}
			<li id="paper-ref-{n}"><span class="num nums">[{n}]</span> {paperRefs[n] ?? '—'}</li>
		{/each}
	</ul>
</section>

<style>
	.prefs {
		max-width: var(--measure);
		margin: 3rem auto 0;
		padding-top: 1.6rem;
		border-top: 1px solid var(--line-faint);
	}
	h2 {
		font-size: 0.74rem;
		font-weight: 650;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		color: var(--gold);
		margin: 0 0 0.4rem;
	}
	h2::before,
	h2::after {
		content: none !important;
	}
	.note {
		font-size: 0.85rem;
		color: var(--ink-faint);
		margin: 0 0 0.9rem;
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
		font-size: 0.9rem;
		line-height: 1.55;
		color: var(--ink-dim);
	}
	li {
		margin: 0 0 0.55rem;
		padding-left: 2.6rem;
		text-indent: -2.6rem;
		scroll-margin-top: calc(var(--topbar-h) + 1.5rem);
	}
	.num {
		display: inline-block;
		width: 2.6rem;
		text-indent: 0;
		color: var(--gold);
	}
</style>
