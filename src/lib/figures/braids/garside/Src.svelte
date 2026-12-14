<script lang="ts">
	// A passage of the paper, verbatim: set apart from the commentary, with the
	// page of the printed paper it comes from.
	import type { Snippet } from 'svelte';

	let { p, sec = '', children }: { p: string; sec?: string; children: Snippet } = $props();
</script>

<blockquote class="src">
	<div class="body">{@render children()}</div>
	<footer class="tag ui">González-Meneses{#if sec}, {sec}{/if}, p. {p}</footer>
</blockquote>

<style>
	.src {
		position: relative;
		margin: 1.6rem 0 1.4rem;
		padding: 0.95rem 1.3rem 0.55rem 1.35rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--line);
		border-left: 3px solid var(--gold-deep);
		background:
			linear-gradient(90deg, rgba(216, 178, 110, 0.08), transparent 65%),
			rgba(10, 15, 29, 0.72);
		color: var(--ink);
		font-family: var(--font-elegant);
		font-size: 1.07em;
	}
	.body :global(p) {
		margin: 0 0 0.6rem;
	}
	.body :global(.math-block) {
		--math-scale: 1.04;
	}
	.tag {
		margin: 0.35rem 0 0.1rem;
		text-align: right;
		font-size: 0.72rem;
		letter-spacing: 0.08em;
		color: var(--ink-faint);
	}
</style>
