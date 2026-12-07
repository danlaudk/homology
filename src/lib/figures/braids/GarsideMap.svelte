<script lang="ts">
	// A map of the Garside approach, for the second half of the summit-set
	// page: the structure, what it decides, what it measures, where else it
	// appears, and what is still open. A static diagram; the text is in the
	// page and the sources are listed under it.
</script>

<div class="map ui">
	<div class="lane">
		<p class="head">One structure</p>
		<ol class="stack">
			<li><b>Positive braids.</b> Half of the group: words in the generators with no inverses.</li>
			<li><b>Δ.</b> The largest positive braid you need: every inverse can be paid for with a Δ⁻¹.</li>
			<li><b>A unique spelling.</b> Δ^p, then a fixed list of pieces. One spelling per braid.</li>
			<li><b>A unique finite set.</b> The summit set: one set per conjugacy class.</li>
		</ol>
	</div>
	<div class="lane">
		<p class="head">It decides</p>
		<div class="box">
			<p class="b-title">the word problem</p>
			<p>Same braid? Spell both and compare.</p>
			<p class="b-note">fast in practice</p>
		</div>
		<div class="box">
			<p class="b-title">the conjugacy problem</p>
			<p>Conjugate? Compare the summit sets.</p>
			<p class="b-note">finite, but the size of the sets is the difficulty (⋆)</p>
		</div>
	</div>
	<div class="lane">
		<p class="head">It measures</p>
		<div class="box">
			<p class="b-title">of one braid</p>
			<p>the exponent sum, inf, sup, the normal form</p>
		</div>
		<div class="box">
			<p class="b-title">of a conjugacy class</p>
			<p>Inf, Sup, the summit set, the circuits of cycling</p>
		</div>
	</div>
	<div class="band">
		<p class="head">The same structure appears in</p>
		<p class="chips">
			<span class="chip on">braid groups Bₙ</span>
			<span class="chip">Artin groups of finite type</span>
			<span class="chip">torus knot groups</span>
			<span class="chip">Garside groups (the class named in §5.2)</span>
		</p>
	</div>
</div>

<style>
	.map {
		display: grid;
		grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr) minmax(0, 1fr);
		gap: 0.9rem 1.1rem;
		padding: 0.8rem 1.3rem 0.9rem;
		font-size: 0.86rem;
		line-height: 1.45;
		color: var(--ink-bright);
	}
	@container figure (max-width: 44rem) {
		.map {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.head {
		margin: 0 0 0.5rem;
		font-size: 0.64rem;
		font-weight: 650;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--ink-faint);
	}
	.stack {
		margin: 0;
		padding: 0;
		list-style: none;
		display: grid;
		gap: 0.4rem;
	}
	.stack li {
		position: relative;
		padding: 0.45rem 0.7rem 0.45rem 1.9rem;
		border: 1px solid var(--line-faint);
		border-radius: var(--radius-sm);
		background: rgba(120, 150, 255, 0.05);
	}
	.stack li::before {
		content: '↓';
		position: absolute;
		left: 0.55rem;
		top: 50%;
		transform: translateY(-50%);
		color: var(--gold);
		font-size: 0.9rem;
	}
	.stack li:first-child::before {
		content: '';
	}
	.stack b {
		color: var(--gold-bright);
		font-weight: 650;
	}
	.box {
		padding: 0.5rem 0.75rem;
		border: 1px solid var(--line-faint);
		border-radius: var(--radius-sm);
		margin-bottom: 0.5rem;
	}
	.box p {
		margin: 0.1rem 0 0;
	}
	.b-title {
		color: var(--teal);
		font-weight: 650;
	}
	.b-note {
		color: var(--ink-faint);
		font-size: 0.78rem;
	}
	.band {
		grid-column: 1 / -1;
		padding-top: 0.6rem;
		border-top: 1px solid var(--line-faint);
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
		margin: 0;
	}
	.chip {
		padding: 0.15rem 0.65rem;
		border: 1px solid var(--line-faint);
		border-radius: 999px;
		color: var(--ink-dim);
		font-size: 0.8rem;
	}
	.chip.on {
		color: var(--gold-bright);
		border-color: var(--line-strong);
		background: rgba(216, 178, 110, 0.12);
	}
</style>
