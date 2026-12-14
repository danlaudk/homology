<script lang="ts">
	// A citation as the paper prints it, "[37]", linked to the paper's reference
	// list at the foot of the page (PaperRefs).
	import { paperRefs } from './paperRefs';

	let { n }: { n: number } = $props();
</script>

<a class="pref" href="#paper-ref-{n}" title={paperRefs[n] ?? ''}>[{n}]</a>

<style>
	.pref {
		color: var(--gold);
		text-decoration: none;
		font-variant-numeric: lining-nums;
		white-space: nowrap;
	}
	.pref:hover {
		text-decoration: underline;
	}
</style>
