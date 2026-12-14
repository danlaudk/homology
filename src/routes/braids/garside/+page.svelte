<script lang="ts">
	// The landing page of the reading notes on §4 of González-Meneses, "Basic
	// results on braid groups": what the series is and its three pages.
	import Ornament from '$lib/components/layout/Ornament.svelte';
	import { href } from '$lib/util/paths';
	import { seriesPages, pagePath } from '$lib/figures/braids/garside/series';
</script>

<svelte:head>
	<title>Braids: the Garside structure · Homology &amp; Cohomology</title>
	<meta
		name="description"
		content="Reading notes on §4 of González-Meneses, Basic results on braid groups: the paper's text with an explanation after nearly every sentence, pictures, and four interactive figures."
	/>
</svelte:head>

<header class="head">
	<p class="eyebrow ui">Reading notes · braids</p>
	<h1 class="gold-text">The Garside Structure of the Braid Groups</h1>
	<p class="sub">A slow reading of §4 of Juan González-Meneses, <em>Basic results on braid groups</em></p>
	<Ornament width={240} />
</header>

<article class="prose">
	<p class="lead">
		In 1969 F. A. Garside found that the braid groups contain a piece of arithmetic. Inside the group sits a set of
		“positive” braids, and among positive braids one braid can divide another, two braids have a greatest common
		divisor and a least common multiple, and one special braid, the half twist \(\Delta\), is a multiple of every
		generator. With that arithmetic alone you can write every braid in a unique normal form, prove that no braid
		except the trivial one has finite order, find the centre of the group, and decide whether two braids are
		conjugate.
	</p>
	<p>
		These notes read section 4 of González-Meneses’ lecture notes <em>Basic results on braid groups</em> (Annales
		mathématiques Blaise Pascal 18, 2011), which explains all of this in seven pages. The text of the section is
		copied verbatim, a few sentences at a time, in shaded boxes. After nearly every box comes an explanation: what
		the sentence says, the definitions it relies on, a worked example, and why it is true. The reader we have in
		mind has taken one course in abstract algebra (groups, subgroups, homomorphisms, quotients) and no topology.
	</p>

	<ol class="cards">
		{#each seriesPages as p (p.slug)}
			<li>
				<a href={href(pagePath(p))}>
					<span class="n ui nums">Part {p.num}</span>
					<span class="t">{p.title}</span>
					<span class="s">{p.subtitle}</span>
					<span class="c ui">{p.covers} · about {p.minutes} min</span>
				</a>
			</li>
		{/each}
	</ol>

	<p>
		Part 1 is short groundwork: it quotes the definitions from the start of the paper that section 4 relies on. If
		you know what \(\sigma_i\) is and why \(\sigma_1\sigma_2\sigma_1=\sigma_2\sigma_1\sigma_2\), you can start at
		Part 2.
	</p>
</article>

<style>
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
		color: var(--violet);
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
	.cards {
		list-style: none;
		padding: 0;
		margin: 2rem 0;
		display: grid;
		gap: 0.9rem;
	}
	.cards a {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		padding: 1rem 1.2rem;
		border: 1px solid var(--line);
		border-radius: var(--radius-sm);
		background: rgba(10, 15, 29, 0.6);
		text-decoration: none;
		color: var(--ink);
	}
	.cards a:hover {
		border-color: var(--gold-deep);
	}
	.n {
		font-size: 0.72rem;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		color: var(--gold);
	}
	.t {
		font-family: var(--font-display);
		font-size: 1.35rem;
	}
	.s {
		color: var(--ink-dim);
		font-style: italic;
	}
	.c {
		font-size: 0.78rem;
		color: var(--ink-faint);
	}
</style>
