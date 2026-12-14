<script lang="ts">
	// Chrome for the reading notes on the Garside structure (§4 of
	// González-Meneses, "Basic results on braid groups"): a title block in the
	// book's style, the three pages of the series, numbered sections, and
	// previous/next links. The pages live outside the book's table of contents.
	import { page } from '$app/state';
	import Ornament from '$lib/components/layout/Ornament.svelte';
	import { href } from '$lib/util/paths';
	import { seriesPages, pagePath, SERIES_ROOT } from '$lib/figures/braids/garside/series';

	let { children } = $props();

	const slug = $derived((page.route.id ?? '').split('/').filter(Boolean).at(-1) ?? '');
	const idx = $derived(seriesPages.findIndex((p) => p.slug === slug));
	const current = $derived(idx >= 0 ? seriesPages[idx] : undefined);
	const prev = $derived(idx > 0 ? seriesPages[idx - 1] : undefined);
	const next = $derived(idx >= 0 && idx < seriesPages.length - 1 ? seriesPages[idx + 1] : undefined);
</script>

<svelte:head>
	{#if current}
		<title>{current.title} · Braids: the Garside structure · Homology &amp; Cohomology</title>
		<meta name="description" content="{current.subtitle}. Reading notes on González-Meneses, Basic results on braid groups: {current.covers}." />
	{/if}
</svelte:head>

<main class="main">
	{#if current}
		<header class="head">
			<p class="eyebrow ui">
				<a href={href(SERIES_ROOT)}>Reading notes · braids · the Garside structure</a>
			</p>
			<div class="pnum ui nums">Part {current.num} of {seriesPages.length}</div>
			<h1 class="gold-text">{current.title}</h1>
			<p class="sub">{current.subtitle}</p>
			<Ornament width={240} />
			<p class="meta ui">{current.covers} · about {current.minutes} min</p>
			<nav class="strip ui" aria-label="Pages in this series">
				{#each seriesPages as p (p.slug)}
					<a class="chip" class:on={p.slug === slug} href={href(pagePath(p))} aria-current={p.slug === slug ? 'page' : undefined}
						><span class="nums">{p.num}</span> {p.title}</a
					>
				{/each}
			</nav>
		</header>
		<article class="prose chapter">
			{@render children()}
		</article>
		<nav class="pager ui" aria-label="Previous and next page">
			{#if prev}
				<a class="pg prev" href={href(pagePath(prev))}><span class="lbl">← Part {prev.num}</span>{prev.title}</a>
			{:else}
				<a class="pg prev" href={href(SERIES_ROOT)}><span class="lbl">← Overview</span>The series</a>
			{/if}
			{#if next}
				<a class="pg next" href={href(pagePath(next))}><span class="lbl">Part {next.num} →</span>{next.title}</a>
			{/if}
		</nav>
	{:else}
		{@render children()}
	{/if}
</main>

<style>
	.main {
		min-width: 0;
		max-width: 66rem;
		margin: 0 auto;
		padding: 0 clamp(1rem, 4vw, 2.5rem) 5rem;
		container-type: inline-size;
	}
	.head {
		text-align: center;
		padding: clamp(2.5rem, 6vw, 4.5rem) 0 2.2rem;
		max-width: 50rem;
		margin: 0 auto;
	}
	.eyebrow {
		margin: 0 0 0.9rem;
		font-size: 0.8rem;
		letter-spacing: 0.08em;
	}
	.eyebrow a {
		color: var(--violet);
		text-decoration: none;
	}
	.pnum {
		font-size: 0.8rem;
		letter-spacing: 0.3em;
		text-transform: uppercase;
		color: var(--ink-faint);
		margin-bottom: 0.7rem;
	}
	.head h1 {
		font-family: var(--font-display);
		font-weight: 600;
		font-size: clamp(2.1rem, 1.2rem + 3.6vw, 3.6rem);
		letter-spacing: 0.035em;
		line-height: 1.08;
		filter: drop-shadow(0 2px 18px rgba(242, 205, 135, 0.18));
	}
	.sub {
		font-family: var(--font-elegant);
		font-style: italic;
		font-weight: 500;
		font-size: clamp(1.2rem, 1rem + 0.8vw, 1.55rem);
		color: var(--ink-dim);
		margin: 0.9rem 0 1.4rem;
	}
	.head :global(.ornament) {
		margin: 0 auto;
	}
	.meta {
		margin: 1rem 0 0.9rem;
		font-size: 0.82rem;
		color: var(--ink-faint);
	}
	.strip {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.45rem;
	}
	.chip {
		font-size: 0.8rem;
		padding: 0.28rem 0.75rem;
		border-radius: 999px;
		border: 1px solid var(--line);
		color: var(--ink-dim);
		text-decoration: none;
	}
	.chip.on {
		border-color: var(--gold-deep);
		color: var(--gold-bright);
		background: rgba(216, 178, 110, 0.08);
	}
	.chip .nums {
		color: var(--gold);
		margin-right: 0.2rem;
	}

	/* section numbering, as in the book's chapters */
	.chapter {
		counter-reset: sec;
	}
	.chapter :global(h2[id]) {
		counter-increment: sec;
	}
	.chapter :global(h2[id]::before) {
		content: counter(sec, decimal-leading-zero);
		display: block;
		font-family: var(--font-ui);
		font-size: 0.7rem;
		letter-spacing: 0.3em;
		color: var(--gold-deep);
		margin-bottom: 0.45rem;
		font-weight: 600;
	}
	.chapter :global(h2[id]::after) {
		content: '';
		display: block;
		width: 3.2rem;
		height: 1px;
		margin-top: 0.85rem;
		background: linear-gradient(90deg, var(--gold), transparent);
	}

	.pager {
		max-width: var(--measure);
		margin: 3.5rem auto 0;
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		flex-wrap: wrap;
	}
	.pg {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
		padding: 0.8rem 1.1rem;
		border: 1px solid var(--line);
		border-radius: var(--radius-sm);
		color: var(--ink);
		text-decoration: none;
		max-width: 100%;
	}
	.pg:hover {
		border-color: var(--gold-deep);
	}
	.pg.next {
		margin-left: auto;
		text-align: right;
	}
	.lbl {
		font-size: 0.72rem;
		letter-spacing: 0.15em;
		text-transform: uppercase;
		color: var(--gold);
	}
</style>
