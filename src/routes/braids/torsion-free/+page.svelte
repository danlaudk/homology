<script lang="ts">
	// Reading notes on §6.4 of Birman–Brendle, "Braids: A Survey": Theorem 20,
	// the braid groups are torsion-free, and its one-line proof from the
	// Dehornoy left-invariant ordering (§5.7 of the survey).
	import Ornament from '$lib/components/layout/Ornament.svelte';
	import Figure from '$lib/components/prose/Figure.svelte';
	import Theorem from '$lib/components/prose/Theorem.svelte';
	import Definition from '$lib/components/prose/Definition.svelte';
	import Proposition from '$lib/components/prose/Proposition.svelte';
	import Proof from '$lib/components/prose/Proof.svelte';
	import Example from '$lib/components/prose/Example.svelte';
	import Exercise from '$lib/components/prose/Exercise.svelte';
	import Warning from '$lib/components/prose/Warning.svelte';
	import Remark from '$lib/components/prose/Remark.svelte';
	import Recap from '$lib/components/prose/Recap.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import OrderLab from '$lib/figures/braids/OrderLab.svelte';
</script>

<svelte:head>
	<title>No element of finite order: what the Dehornoy ordering does for the braid groups · Homology &amp; Cohomology</title>
	<meta
		name="description"
		content="Theorem 20 of Birman and Brendle's survey says the braid groups are torsion-free. What that means, what a left-invariant ordering of a group is, and why the ordering makes the proof one line long."
	/>
</svelte:head>

<main class="main">
	<header class="head">
		<p class="eyebrow">Reading notes · braids · part 3</p>
		<h1 class="gold-text">No element of finite order</h1>
		<p class="sub">Theorem 20 of the survey: what it says, what a left-invariant ordering is, and why the proof is three lines long.</p>
		<Ornament width={240} />
	</header>

	<article class="prose">
		<p class="lead">
			Page 80 of <em>Braids: A Survey</em> ends with a theorem that every braid group \(B_n\) is torsion-free, and
			a proof that uses nothing but the existence of an ordering. This page says what "torsion-free" means for a
			group of loops, what kind of ordering a group can carry, and where each hypothesis enters the proof. The
			<a href="/braids/configuration-spaces#part-2">second half of the configuration-spaces page</a> is the only background: \(B_2\cong\mathbb{Z}\), and the map
			\(B_n\to\Sigma_n\) that records where the labels end.
		</p>

		<div class="quote">
			<p class="q-head ui">The text, as it stands in the paper (§6.4)</p>
			<p class="q-body"><strong>Theorem 20</strong> The groups \(B_n\), \(n=1,2,3,\dots\) are all torsion free.</p>
			<p class="q-body">
				<strong>Proof:</strong> See §5.7 for a discussion of the Dehornoy left-invariant ordering of the braid
				groups. Choose any element \(g\in B_n\), \(g\neq1\). Replacing \(g\) if necessary with \(g^{-1}\) we may
				assume that \(1<g\). Since the ordering is left-invariant we then have that \(g<g^2\) and
				\(g^{-1}<1\). Iterating, \(\cdots<g^{-3}<g^{-2}<g^{-1}<1<g<g^2<g^3<\cdots\). <span class="qed">\(\square\)</span>
			</p>
			<p class="q-src ui">Birman and Brendle, <em>Braids: A Survey</em>, §6.4 (arXiv:math/0409205)</p>
		</div>

		<p>
			The proof leaves one thing unsaid and assumes another. It never states the contradiction, and it assumes
			that \(B_n\) has an ordering at all. We take the three ingredients in order.
		</p>

		<h2 id="torsion">What "torsion-free" says</h2>

		<Definition title="Torsion">
			<p>
				An element \(g\) of a group \(G\) has <em>finite order</em> if \(g^k=1\) for some \(k\ge1\). Such an
				element other than \(1\) is a <em>torsion element</em>. The group \(G\) is <em>torsion-free</em> if
				\(1\) is its only element of finite order.
			</p>
		</Definition>

		<p>
			Read for a group of loops, \(g^k=1\) says: go round the loop \(g\) \(k\) times, and the result can be
			shrunk to the constant loop, although \(g\) itself cannot be. Among the groups of the
			<a href="/braids/configuration-spaces#scorecard">scorecard</a>, \(\mathbb{Z}\), \(\mathbb{Z}^m\), \(F_r\),
			\(\mathbb{Z}\times F_2\) and \(\mathbb{R}\) are torsion-free; \(\mathbb{Z}/m\) and \(\Sigma_n\) are made
			of finite-order elements.
		</p>

		<p>
			Why it is a question for \(B_n\). Every \(B_n\) maps onto \(\Sigma_n\), and \(\Sigma_n\) consists of
			elements of finite order. Each generator \(\sigma_i\) maps to a transposition, of order \(2\). If order
			\(2\) lifted back, \(\sigma_i^2\) would be \(1\): trading twice would be doing nothing. It is not, because
			\(\sigma_i^2\) is a loop in which every label returns to its own point, a nontrivial element of \(P_n\).
			So any torsion of \(B_n\) hides in \(P_n\), and the map to \(\Sigma_n\) cannot see it. Nor can the
			abelianisation \(B_n^{\mathrm{ab}}\cong\mathbb{Z}\): a relation \(g^k=1\) passes to every quotient, and
			\(\mathbb{Z}\) has none, so torsion of \(B_n\) would lie in its commutator subgroup too.
		</p>

		<Example>
			{#snippet head()}A free action is not enough{/snippet}
			<p>
				\(\mathcal{C}_{0,n}\) is the orbit space of a free action, and one might hope that a free action keeps
				torsion out of the fundamental group of the quotient. It does not. Let \(S^n\) be the \(n\)-sphere
				with \(n\ge2\), and let the group \(\set{\pm1}\) act by \(x\mapsto-x\). The action is free, and its
				orbits are the pairs \(\set{x,-x}\). The quotient is real projective space \(\mathbb{R}P^n\), and
				\(\pi_1(\mathbb{R}P^n)\cong\mathbb{Z}/2\). A path from \(x\) to \(-x\) becomes a loop downstairs;
				twice that loop lifts to a closed loop upstairs, hence shrinks, while once does not.
			</p>
			<p>
				The same shape appears for two points. On the last page, \(\tau_*\colon P_2\to B_2\) was \(k\mapsto2k\):
				the loop that goes once round in the unordered space lifts to a path, not a loop. Here the lift of
				twice the loop is the element \(2\in\mathbb{Z}\), which is not \(0\), so \(B_2\cong\mathbb{Z}\) has no
				torsion. For \(B_2\) and \(B_1\) the theorem is already proved. For \(n\ge3\) the definition alone
				gives no reason.
			</p>
		</Example>

		<h2 id="ordering">What a left-invariant ordering is</h2>

		<div class="quote">
			<p class="q-head ui">The text, as it stands in the paper (§5.7, item 3)</p>
			<p class="q-body">
				A group or a monoid has a right-invariant (resp. left-invariant) ordering if there exists a strict
				linear ordering of its elements, denoted \(<\), with the property that if \(f,g,h\in G\), then
				\(f<g\) implies \(fh<gh\) (resp. \(hf<hg\)).
			</p>
			<p class="q-src ui">Birman and Brendle, <em>Braids: A Survey</em>, §5.7</p>
		</div>

		<p>
			Take it apart. A <em>strict linear ordering</em> of the set \(G\) is a relation \(<\) with: for any
			\(f\neq g\), exactly one of \(f<g\) and \(g<f\); and \(f<g\), \(g<h\) imply \(f<h\). The elements of
			\(G\) are laid out on a line, like the numbers. <em>Left-invariant</em> says: multiplying every element
			on the left by one fixed \(h\) does not change the layout. If \(f\) was left of \(g\), then \(hf\) is
			left of \(hg\).
		</p>

		<p>
			The model is \(\mathbb{Z}\) with its usual order. Multiplying on the left by \(h\) is adding \(h\): a
			translation, which moves the whole line without disturbing it. \(\mathbb{Z}^2\) with the lexicographic
			order is a second example: \((a,b)<(c,d)\) if \(a<c\), or \(a=c\) and \(b<d\). A non-example is
			\(\mathbb{Z}/5\): multiplying by \(1\) sends \(0\mapsto1\mapsto2\mapsto3\mapsto4\mapsto0\), a cycle, and no
			layout of five points on a line is preserved by a cycle. The figure below lets you try.
		</p>

		<Proposition>
			<p>
				Suppose \(<\) is a left-invariant ordering of \(G\). Let \(P=\setb{g\in G}{1<g}\). Then
				\(f<g\) if and only if \(f^{-1}g\in P\); for each \(g\neq1\), exactly one of \(g\) and \(g^{-1}\)
				lies in \(P\); and \(P\cdot P\subseteq P\).
			</p>
		</Proposition>

		<Proof>
			<p>
				If \(f<g\), left-multiply by \(f^{-1}\): \(1<f^{-1}g\). Conversely if \(1<f^{-1}g\), left-multiply by
				\(f\). For the second claim, take \(g\neq1\). If \(g<1\), left-multiply by \(g^{-1}\) to get
				\(1<g^{-1}\); if \(1<g\), left-multiply by \(g^{-1}\) to get \(g^{-1}<1\). For the third, if
				\(1<f\) and \(1<g\), left-multiply the second inequality by \(f\).
			</p>
		</Proof>

		<p>
			So an ordering is the same thing as a <em>positive cone</em>: a set \(P\) that contains exactly one of
			\(g,g^{-1}\) for each \(g\neq1\), and is closed under multiplication. Call its elements <em>positive</em>.
			To compare \(f\) and \(g\), ask whether \(f^{-1}g\) is positive.
		</p>

		<Figure num="6" title="An ordered group has no torsion" hint="Try both panels">
			<OrderLab />
			{#snippet caption()}
				Left: in \(\mathbb{Z}\), the powers of an element \(g>1\) march up the line, so no power of it is
				\(0\). If \(g<1\), its inverse does instead. Right: in \(\mathbb{Z}/5\), choose any order you like
				and multiply everything by \(g\neq0\). Some pair of elements always swaps places, so no order is
				left-invariant.
			{/snippet}
		</Figure>

		<Exercise>
			<p>
				Show that no group with an element of finite order \(k\ge1\) other than \(1\) admits a
				left-invariant ordering. Then show that no nontrivial finite group does. (Both are the right-hand
				panel, in words.)
			</p>
		</Exercise>

		<p>
			For the braid groups the ordering exists, and that is the hard part. It is due to Patrick Dehornoy,
			announced in 1982; the survey points to §5.7 for its description and to the four-author monograph
			[54] for what grew out of it. The survey's description is topological. Think of a braid as a
			self-map of the disc with \(n\) punctures, so that it acts on the segment \([-1,1]\) that joins the
			punctures. The punctures cut that segment into \(n+1\) pieces \(\xi_1,\dots,\xi_{n+1}\). To compare
			two braids \(\omega_1\) and \(\omega_2\), find the first piece \(\xi_j\) whose images under the two
			differ. Then \([\omega_2]>[\omega_1]\) if an initial segment of \(\omega_2(\xi_j)\) leaves into the
			<em>upper</em> half of the disc. The survey states this for the right-invariant version and says the
			two are essentially identical. It also records that \(B_n\) has left-invariant orderings and
			right-invariant ones, but none that is both.
		</p>

		<Remark>
			<p>
				In braid diagrams the same order is usually described like this: a braid is positive if it has a
				diagram in which the strand that starts in position 1 passes <em>over</em> every strand it meets.
				This is the positive cone of the left-invariant Dehornoy ordering. That statement, and the
				existence of the ordering, are quoted from the literature; neither is proved on this page.
			</p>
		</Remark>

		<h2 id="proof">Why the proof works</h2>

		<p>
			Suppose \(g\neq1\) and \(g^k=1\) for some \(k\ge1\). Here is each step of the survey's proof with the
			property of the ordering it uses.
		</p>

		<div class="table-wrap">
			<table>
				<thead>
					<tr><th>Step</th><th>Why it holds</th></tr>
				</thead>
				<tbody>
					<tr><td>May assume \(1<g\)</td><td>Exactly one of \(g<1\), \(1<g\) holds. If \(g<1\), put \(g^{-1}\) in place of \(g\): then \(1<g^{-1}\), and \((g^{-1})^k=g^{-k}=1\) as well.</td></tr>
					<tr><td>\(g<g^2\)</td><td>Take \(1<g\) and multiply on the <em>left</em> by \(g\). This is left-invariance, and the only place it is used.</td></tr>
					<tr><td>\(g^{-1}<1\)</td><td>Take \(1<g\) and multiply on the left by \(g^{-1}\).</td></tr>
					<tr><td>\(1<g<g^2<g^3<\cdots\)</td><td>Repeat the second step with \(g^2<g^3\), and so on. The order is transitive, so the chain is increasing.</td></tr>
					<tr><td>Contradiction</td><td>The order is <em>strict</em>, so the points of the chain are all different, and all lie above \(1\). But \(g^k\) is one of them, and \(g^k=1\).</td></tr>
				</tbody>
			</table>
		</div>

		<p>
			The survey writes the chain and stops. Written out: the left half of the chain says the same for negative
			powers, \(g^{-j}<1\) for \(j\ge1\). So every power of \(g\) except \(g^0\) is different from \(1\), and
			\(g\) has no finite order. Since \(g\neq1\) was arbitrary, \(B_n\) is torsion-free.
		</p>

		<Remark>
			<p>
				Only one side of invariance is needed. A right-invariant ordering would do as well: multiply
				\(1<g\) on the right by \(g\) to get \(g<g^2\). What the proof cannot do without is that the order
				be strict and total. A preorder with \(1\le g\) and \(g\le1\) for some \(g\neq1\) gives no chain.
			</p>
		</Remark>

		<p>
			Notice what the proof is <em>not</em>. It never looks at a braid, at the presentation of \(B_n\), or at the
			configuration space. Everything specific to braids is inside one sentence: <em>\(B_n\) admits a
			left-invariant ordering</em>. Given that, the rest applies to any group. That is why the authors call it
			a simple proof of a known result: the theorem was known (the survey credits Fox and Neuwirth with the first
			proof, through the topology of \(\mathcal{C}_{0,\hat n}\)), and what is new is that Dehornoy's ordering makes it a corollary of a
			general fact.
		</p>

		<Warning>
			<p>
				The converse is false. A torsion-free group need not admit a left-invariant ordering. So this tool
				proves torsion-freeness when an ordering happens to exist; it does not say that a group without one
				has torsion.
			</p>
		</Warning>

		<Recap>
			<ul>
				<li>
					Torsion-free: no \(g\neq1\) with \(g^k=1\). For loops: no loop that needs going round more than
					once before it shrinks. The map \(B_n\to\Sigma_n\) and the abelianisation \(\mathbb{Z}\) cannot
					detect torsion in \(B_n\), and a free action's orbit space can have torsion in its fundamental
					group (\(\mathbb{R}P^n\)).
				</li>
				<li>
					A left-invariant ordering is a strict linear order on the elements with \(f<g\Rightarrow
					hf<hg\). Equivalently a positive cone \(P\): one of \(g,g^{-1}\) in \(P\) for each \(g\neq1\),
					and \(P\cdot P\subseteq P\).
				</li>
				<li>
					Dehornoy: \(B_n\) has such an ordering. This is the hard part and is not proved here.
				</li>
				<li>
					Given the ordering: if \(1<g\), left-multiplying by \(g\) gives \(1<g<g^2<\cdots\), all
					distinct and above \(1\), so \(g^k\neq1\). If \(g<1\), use \(g^{-1}\). Hence \(B_n\) is
					torsion-free. Any left-orderable group is.
				</li>
			</ul>
		</Recap>

		<p class="closing">
			This page read the end of the survey's section 5. Its <a href="/braids/summit-sets">opening</a>, and item
			(G1), pose the two questions the whole section answers: the word problem and the conjugacy problem, and
			Garside's summit set.
		</p>
	</article>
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
	.quote {
		position: relative;
		margin: 2rem 0 2.2rem;
		padding: 1.1rem 1.35rem 0.5rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--line);
		background:
			linear-gradient(90deg, rgba(216, 178, 110, 0.07), transparent 60%),
			rgba(10, 15, 29, 0.72);
		color: var(--ink);
	}
	.quote :global(.math-block) {
		--math-scale: 1.06;
	}
	.q-head {
		margin: 0 0 0.8rem;
		font-size: 0.72rem;
		font-weight: 650;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: var(--gold);
	}
	.q-body {
		font-style: italic;
	}
	.qed {
		float: right;
		font-style: normal;
	}
	.q-src {
		margin: 0.6rem 0 0.4rem;
		font-size: 0.78rem;
		color: var(--ink-faint);
	}
</style>
