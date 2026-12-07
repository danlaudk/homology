<script lang="ts">
	// Reading notes on two paragraphs of Birman–Brendle, "Braids: A Survey",
	// §1.1: the ordered configuration space, the symmetric group's action and
	// its orbit space, and the definition of Pₙ and Bₙ as fundamental groups.
	// The page stops at that definition.
	import Ornament from '$lib/components/layout/Ornament.svelte';
	import Figure from '$lib/components/prose/Figure.svelte';
	import Definition from '$lib/components/prose/Definition.svelte';
	import Proposition from '$lib/components/prose/Proposition.svelte';
	import Proof from '$lib/components/prose/Proof.svelte';
	import Example from '$lib/components/prose/Example.svelte';
	import Notation from '$lib/components/prose/Notation.svelte';
	import Warning from '$lib/components/prose/Warning.svelte';
	import Remark from '$lib/components/prose/Remark.svelte';
	import Question from '$lib/components/prose/Question.svelte';
	import Recap from '$lib/components/prose/Recap.svelte';
	import LabelledPoints from '$lib/figures/braids/LabelledPoints.svelte';
	import Collisions from '$lib/figures/braids/Collisions.svelte';
	import Relabellings from '$lib/figures/braids/Relabellings.svelte';
	import Loops from '$lib/figures/braids/Loops.svelte';
</script>

<svelte:head>
	<title>Points, labels, loops: the configuration spaces of the braid groups · Homology &amp; Cohomology</title>
	<meta
		name="description"
		content="Two paragraphs of Birman and Brendle's survey of braids, unpacked: the configuration spaces of labelled and unlabelled points, the symmetric group's free action, and the definition of the pure braid group and the braid group."
	/>
</svelte:head>

<main class="main">
	<header class="head">
		<p class="eyebrow">Reading notes · braids</p>
		<h1 class="gold-text">Points, labels, loops</h1>
		<p class="sub">Two paragraphs that end in the definition of the braid group, read one symbol at a time.</p>
		<Ornament width={240} />
	</header>

	<article class="prose">
		<p class="lead">
			The text below is the opening of §1.1 of <em>Braids: A Survey</em>, by Joan S. Birman and Tara E. Brendle
			(<a href="https://arxiv.org/abs/math/0409205">arXiv:math/0409205</a>). Nothing in it looks like a braid. There is
			a space of points in the plane, a group that permutes labels, a quotient, and two fundamental groups. By the
			end of this page each of those symbols should be concrete enough that you can say what one element of each
			group <em>is</em>.
		</p>

		<div class="quote">
			<p class="q-head ui">The text, as it stands in the paper</p>
			<p>The configuration space of \(n\) points on the complex plane \(\C\) is:</p>
			\[ \mathcal{C}_{0,\hat n} = \mathcal{C}_{0,\hat n}(\C) = \setb{(z_1,\dots,z_n)\in\C\times\cdots\times\C}{z_i\neq z_j \text{ if } i\neq j}. \]
			<p>
				A point on \(\mathcal{C}_{0,\hat n}\) is denoted by a vector \(\vec z=(z_1,\dots,z_n)\). The symmetric group
				acts freely on \(\mathcal{C}_{0,\hat n}\), permuting the coordinates in each \(\vec z\in\mathcal{C}_{0,\hat n}\).
				The orbit space of the action is \(\mathcal{C}_{0,n}=\mathcal{C}_{0,\hat n}/\Sigma_n\) and the orbit space
				projection is \(\tau\colon\mathcal{C}_{0,\hat n}\to\mathcal{C}_{0,n}\). Choosing a fixed base point
				\(\vec p=(p_1,\dots,p_n)\), we define the pure braid group \(P_n\) on \(n\) strands and the braid group
				\(B_n\) on \(n\) strands to be the fundamental groups:
			</p>
			\[ P_n=\pi_1(\mathcal{C}_{0,\hat n},\vec p),\qquad B_n=\pi_1(\mathcal{C}_{0,n},\tau(\vec p)). \]
			<p class="q-src ui">Birman and Brendle, <em>Braids: A Survey</em>, §1.1</p>
		</div>

		<p>
			We take it in the order it is written: what the space \(\mathcal{C}_{0,\hat n}\) is, what the condition
			\(z_i\neq z_j\) does, how the symmetric group acts on it, what the quotient by that action is, and then what
			it means to take the fundamental group of these two spaces.
		</p>

		<h2 id="labelled-points">A point of this space is a whole configuration</h2>

		<p>
			The first thing to get used to is a change of point of view. Up to now a point of a space has been a single
			number, or vector, or element. Here <em>one</em> point of the space \(\mathcal{C}_{0,\hat n}\) is an entire
			arrangement of \(n\) dots in the plane, each with its own label. The paper's display builds that space in
			three moves.
		</p>

		<ol>
			<li>
				\(\C\times\cdots\times\C\) is \(n\) copies of the plane: the product \(\C^n\). A point of it is an
				ordered \(n\)-tuple \((z_1,\dots,z_n)\) of complex numbers.
			</li>
			<li>
				Read \(z_k\) as the position of a dot labelled \(k\). So a point of \(\C^n\) is a picture of \(n\)
				labelled dots in the plane. The order matters: \((0,1)\) and \((1,0)\) are different points of
				\(\C^2\), although they draw the same two dots with the labels swapped.
			</li>
			<li>
				The condition \(z_i\neq z_j\) for \(i\neq j\) throws away every tuple in which two dots occupy the same
				position.
			</li>
		</ol>

		<p>
			What is left is \(\mathcal{C}_{0,\hat n}(\C)\): all the ways of placing \(n\) distinct, labelled points in
			the plane. That is what the paper calls the configuration space of \(n\) points on the complex plane. The
			display tells you that the points are to be regarded as <em>ordered</em>, one per coordinate.
		</p>

		<Notation>
			<ul>
				<li>
					The hat. The paper writes \(\mathcal{C}_{0,\hat n}\) for the ordered configurations, and drops the
					hat for the unordered ones, \(\mathcal{C}_{0,n}\), which arrive in a moment. The subscript \(0\)
					is the paper's own label for this family of spaces. It is not explained in these two paragraphs and
					it is the same in both symbols, so nothing on this page depends on it.
				</li>
				<li>
					\(\vec z=(z_1,\dots,z_n)\) is a point of the space. The arrow only reminds you that it is an
					\(n\)-tuple, and that its coordinates \(z_1,\dots,z_n\) are the positions of the dots labelled
					\(1,\dots,n\).
				</li>
				<li>
					The \((\C)\) in \(\mathcal{C}_{0,\hat n}(\C)\) records where the points live. One can just as well
					take configurations of points in any other space.
				</li>
			</ul>
		</Notation>

		<p>
			As a topological space, \(\mathcal{C}_{0,\hat n}\) is an open subset of \(\C^n\). The forbidden set is the
			union of the hyperplanes \(H_{ij}=\setb{\vec z}{z_i=z_j}\) for \(i\lt j\), each closed because it is the
			zero set of the continuous function \(\vec z\mapsto z_i-z_j\); so what remains is open. Locally it looks
			like \(\R^{2n}\): a configuration is pinned down by \(2n\) real numbers, two for each dot. It is
			path-connected, since you can move the dots one at a time from any configuration to any other along paths
			that avoid the others. It is not convex: the midpoint of \((0,1)\) and \((1,0)\) in
			\(\mathcal{C}_{0,\hat 2}\) is \((\tfrac12,\tfrac12)\), which is not in the space.
		</p>

		<Figure num="1" title="A point of the space" hint="Drag the labels">
			<LabelledPoints />
			{#snippet caption()}
				One element of \(\mathcal{C}_{0,\hat n}\): a tuple \(\vec z=(z_1,\dots,z_n)\) of distinct complex numbers,
				drawn as \(n\) labelled dots. Drag a dot onto another and the tuple leaves the space, exactly when two
				coordinates become equal.
			{/snippet}
		</Figure>

		<Question>
			<p>
				What is \(\mathcal{C}_{0,\hat 1}\)? And for \(n=2\), which of the two conditions \(z_1\neq z_2\) and
				\(z_2\neq z_1\) does the display impose?
			</p>
		</Question>

		<h2 id="collisions">What the condition \(z_i\neq z_j\) does</h2>

		<p>
			The condition is more than bookkeeping. It is what gives the space its shape, and for two points the space
			can be drawn.
		</p>

		<p>
			Write a configuration of two points in terms of its centre and its difference:
			\(c=\tfrac12(z_1+z_2)\) and \(w=z_1-z_2\). The map \((z_1,z_2)\mapsto(c,w)\) is an invertible linear map
			\(\C^2\to\C^2\), and \(z_1\neq z_2\) says exactly \(w\neq0\). So
		</p>

		\[ \mathcal{C}_{0,\hat 2}\;\cong\;\C\times(\C\setminus\set{0}). \]

		<p>
			The first factor is a free choice of centre, a plane with no features of interest. The second is the plane
			with one point removed. The collision \(z_1=z_2\) is the missing point \(w=0\).
		</p>

		<p>
			Now compare points confined to the real line. The same computation gives
			\(\R\times(\R\setminus\set{0})\), and \(\R\setminus\set{0}\) has two components. The difference must keep
			its sign, so the order of two points on a line can never change. In the plane the missing point is a hole in
			a two-dimensional sheet, and \(w\) can walk around it: that is how two points in the plane change places
			without ever touching. If \(z_2\) travels once around \(z_1\) and returns, \(w\) travels once around the
			hole: a path in \(\mathcal{C}_{0,\hat 2}\) that comes back to where it started.
		</p>

		<Figure num="2" title="The collision, inside the space" hint="Drag the points">
			<Collisions />
			{#snippet caption()}
				For two points the configuration space is described by the difference. On the line the difference
				cannot pass \(0\): there are two pieces, and the order of the points never changes. In the plane \(0\)
				is a hole the difference can travel round; the readout counts the turns.
			{/snippet}
		</Figure>

		<Remark>
			<p>
				For general \(n\) the same picture holds near each forbidden set. The equations \(z_i=z_j\) cut out
				complex hyperplanes in \(\C^n\), real codimension \(2\), and the complement of finitely many such
				codimension-\(2\) sets is connected: there is always a way round.
			</p>
		</Remark>

		<h2 id="symmetric-group">The symmetric group permutes the labels</h2>

		<p>
			Let \(\Sigma_n\) be the symmetric group on \(\set{1,\dots,n}\). The paper says that it acts on
			\(\mathcal{C}_{0,\hat n}\) by permuting the coordinates. Written out, for \(\sigma\in\Sigma_n\),
		</p>

		\[ \sigma\cdot(z_1,\dots,z_n) = (z_{\sigma^{-1}(1)},\dots,z_{\sigma^{-1}(n)}). \]

		<p>
			In pictures: the dot labelled \(i\) is moved to the old position of the dot labelled \(\sigma^{-1}(i)\).
			Equivalently, each label \(k\) hands its position over to the label \(\sigma(k)\). For \(n=3\) and
			\(\sigma=(1\;2)\) this is \((z_1,z_2,z_3)\mapsto(z_2,z_1,z_3)\): the first two coordinates are exchanged.
			The points do not move; only the labels change.
		</p>

		<Warning>
			<p>
				The inverse in the index is what makes this a <em>left</em> action,
				\({\sigma\cdot(\tau\cdot\vec z)=(\sigma\tau)\cdot\vec z}\). With \((z_{\sigma(1)},\dots,z_{\sigma(n)})\)
				you get \((\tau\sigma)\cdot\vec z\) instead, a right action written on the left. Either convention
				gives the same orbits, and freeness, which comes next, means the same for both.
			</p>
		</Warning>

		<p>
			The word <em>freely</em> is a definition. A group acts freely on a set if no element but the identity fixes
			any point: \(g\cdot x=x\) for some \(x\) forces \(g=e\).
		</p>

		<Proposition>
			{#snippet head()}The action of \(\Sigma_n\) on \(\mathcal{C}_{0,\hat n}\) is free.{/snippet}
			<p>
				If \(\sigma\cdot\vec z=\vec z\) for some \(\vec z\in\mathcal{C}_{0,\hat n}\), then \(\sigma=e\).
			</p>
		</Proposition>
		<Proof>
			<p>
				Suppose \(\sigma\cdot\vec z=\vec z\). Comparing coordinates, \(z_{\sigma^{-1}(i)}=z_i\) for every
				\(i\). If \(\sigma\neq e\), then \(\sigma^{-1}\neq e\) as well, so there is an \(i\) with
				\(\sigma^{-1}(i)\neq i\). For that \(i\) we have two different indices \(i\) and \(\sigma^{-1}(i)\)
				with \(z_i=z_{\sigma^{-1}(i)}\), which contradicts \(z_k\neq z_l\) for \(k\neq l\). So
				\(\sigma=e\).
			</p>
		</Proof>

		<p>
			Notice where the hypothesis entered: only at the last step, to rule out \(z_i=z_{\sigma^{-1}(i)}\). If
			\(z_1=z_2\), the transposition \((1\;2)\) would fix \((z_1,z_2,z_3)\). So the action on all of \(\C^n\) is
			not free, and it is precisely the removal of the collisions that makes it free on the configuration space.
		</p>

		<p>
			An <em>orbit</em> of the action is the set \(\setb{\sigma\cdot\vec z}{\sigma\in\Sigma_n}\) of everything a
			single tuple can be sent to. Freeness has an immediate consequence: every orbit has exactly \(n!\) points,
			one for each permutation. For if \(\sigma\cdot\vec z=\tau\cdot\vec z\), then
			\((\tau^{-1}\sigma)\cdot\vec z=\vec z\), so \(\tau^{-1}\sigma=e\) and \(\sigma=\tau\).
		</p>

		<Figure num="3" title="Six relabellings of three points" hint="Drag the points · exchange labels">
			<Relabellings />
			{#snippet caption()}
				The orbit of a tuple \(\vec z\in\mathcal{C}_{0,\hat 3}\): the same three points with every labelling,
				joined when two labellings differ by one exchange. All six are different points of the space, and all
				six have the same image \(\tau(\vec z)\) in the middle. Put \(z_1\) on top of \(z_2\) and the orbit
				shrinks to three tuples: an exchange can now fix a tuple.
			{/snippet}
		</Figure>

		<h2 id="orbit-space">Forgetting the labels</h2>

		<p>
			An orbit does not depend on which of its members you start from, and an orbit is exactly one configuration
			of \(n\) points with the labels thrown away. So the set of orbits is the set of unordered configurations of
			\(n\) distinct points of the plane, that is, of \(n\)-element subsets \(\set{z_1,\dots,z_n}\subset\C\).
			The paper calls this set the orbit space and gives it a topology:
		</p>

		\[ \mathcal{C}_{0,n} = \mathcal{C}_{0,\hat n}/\Sigma_n, \]

		<p>
			with a subset \(U\subseteq\mathcal{C}_{0,n}\) declared open when its preimage under \(\tau\) is open in
			\(\mathcal{C}_{0,\hat n}\). The map \(\tau\) sends a tuple to its orbit,
			\(\tau(\vec z)=\setb{\sigma\cdot\vec z}{\sigma\in\Sigma_n}\); it is the <em>orbit space projection</em>.
			By definition of the quotient topology it is continuous, and it is surjective. Two tuples have the same
			image exactly when they differ by a permutation of their coordinates,
		</p>

		\[ \tau(\vec z)=\tau(\vec z^{\prime}) \iff \vec z^{\prime}=\sigma\cdot\vec z \text{ for some } \sigma\in\Sigma_n, \]

		<p>
			and each unlabelled configuration has exactly \(n!\) preimages, the labellings of its points: this is the
			consequence of freeness from the last section. So \(\tau\) is an \(n!\)-to-one map, and the hat is gone
			from the notation because the labels are gone from the points.
		</p>

		<Example>
			{#snippet head()}The orbit space for two points{/snippet}
			<p>
				In the coordinates \((c,w)\) of the last section, exchanging \(z_1\) and \(z_2\) keeps the centre and
				changes \(w\) into \(-w\). So \(\mathcal{C}_{0,2}\) is \(\C\times(\C\setminus\set{0})\) with \(w\)
				and \(-w\) identified: the punctured plane folded back on itself. An unordered pair of points is
				described by its centre together with the pair \(\set{w,-w}\).
			</p>
		</Example>

		<h2 id="definition">Base points, and the definition</h2>

		<p>
			Recall what \(\pi_1(X,x_0)\) is. Its elements are homotopy classes of loops at \(x_0\): continuous maps
			\(\gamma\colon[0,1]\to X\) with \(\gamma(0)=\gamma(1)=x_0\), two loops being identified when one can be
			deformed into the other through loops at \(x_0\). They form a group under concatenation. The base point is
			part of the data. When \(X\) is path-connected, choosing a different base point gives an isomorphic group,
			so the isomorphism type does not depend on it, but a group cannot be written down without one. The paper
			chooses the base points for both fundamental groups at once.
		</p>

		<p>
			Fix a labelled configuration \(\vec p=(p_1,\dots,p_n)\in\mathcal{C}_{0,\hat n}\): a list of \(n\) distinct
			points of the plane. Its image \(\tau(\vec p)\) is the same points, unlabelled, a point of
			\(\mathcal{C}_{0,n}\).
		</p>

		<Definition id="braid-groups">
			{#snippet head()}The pure braid group and the braid group{/snippet}
			<p>
				The <dfn>pure braid group</dfn> on \(n\) strands is \(P_n=\pi_1(\mathcal{C}_{0,\hat n},\vec p)\), and
				the <dfn>braid group</dfn> on \(n\) strands is \(B_n=\pi_1(\mathcal{C}_{0,n},\tau(\vec p))\).
			</p>
		</Definition>

		<p>
			That is the definition. To see what it says, unwind it. A loop in \(\mathcal{C}_{0,\hat n}\) at \(\vec p\)
			is a continuous map \(\vec g\colon[0,1]\to\mathcal{C}_{0,\hat n}\) with \(\vec g(0)=\vec g(1)=\vec p\).
			Being continuous into an open subset of \(\C^n\), it is simply a tuple of \(n\) continuous functions
			\(g_1,\dots,g_n\colon[0,1]\to\C\), and landing in the configuration space says \(g_i(t)\neq g_j(t)\) for
			all \(t\) whenever \(i\neq j\). So an element of \(P_n\) is represented by this: \(n\) labelled dots move
			in the plane, no two ever touching, and at the end every dot is back at its own starting point. Two such
			motions give the same element when one can be deformed into the other, with the dots still never touching.
			Nothing is mixed up at the end, which is why these are called <em>pure</em> braids.
		</p>

		<p>
			A loop in \(\mathcal{C}_{0,n}\) at \(\tau(\vec p)\) is a continuous family of unlabelled configurations that
			returns to the same set of positions: the dots move without touching, and the set of positions at the end
			is the set at the start. An element of \(B_n\) is such a loop up to homotopy. The difference from the
			case above is that here the dots are not required to end where each one began. Only the set has to be
			restored.
		</p>

		<p>
			The two spaces are related through \(\tau\). A loop at \(\vec p\) in \(\mathcal{C}_{0,\hat n}\) becomes,
			after applying \(\tau\), a loop at \(\tau(\vec p)\) in \(\mathcal{C}_{0,n}\). The converse fails, and the
			next figure shows how: a path in \(\mathcal{C}_{0,\hat n}\) that starts at \(\vec p\) and ends at another
			point of the same orbit, \(\sigma\cdot\vec p\) with \(\sigma\neq e\), is not a loop at all in
			\(\mathcal{C}_{0,\hat n}\); but \(\tau\) sends both ends to the same point, and the image is a loop in
			\(\mathcal{C}_{0,n}\).
		</p>

		<Figure num="4" title="Which motions are loops, and in which space" hint="Scrub time · add moves">
			<Loops />
			{#snippet caption()}
				What the two fundamental groups range over, for \(n=3\). The dashed circles mark the base
				configuration \(\vec p\). A motion that restores the set of positions is a loop at \(\tau(\vec p)\); it
				is a loop at \(\vec p\) as well only if every label is back at its own circle. Build a motion with two
				trades and see which rows say yes.
			{/snippet}
		</Figure>

		<Warning>
			<p>
				A point of \(\mathcal{C}_{0,n}\) has no labels, so strictly speaking there is no such thing as "the
				path of the dot labelled \(k\)" along a loop in the unordered space: the labels are extra information
				you would have to choose as you go. In the figure the labels come from building the motion in the
				labelled space and then forgetting them. How a loop downstairs can always be lifted to such a labelled
				path, uniquely, is the first claim of the paper's next paragraph.
			</p>
		</Warning>

		<Recap>
			<ul>
				<li>
					\(\mathcal{C}_{0,\hat n}\) is the space of ordered configurations of \(n\) distinct points of the
					plane: an open, path-connected subset of \(\C^n\). One element is a tuple
					\({\vec z=(z_1,\dots,z_n)}\), the position of each labelled dot.
				</li>
				<li>
					\(\Sigma_n\) acts on it by \(\sigma\cdot(z_1,\dots,z_n)=(z_{\sigma^{-1}(1)},\dots,z_{\sigma^{-1}(n)})\).
					The action is free because the coordinates of \(\vec z\) are distinct; every orbit has \(n!\) points.
				</li>
				<li>
					\(\mathcal{C}_{0,n}=\mathcal{C}_{0,\hat n}/\Sigma_n\) is the space of unordered configurations, and
					\(\tau\) forgets the labels: an \(n!\)-to-one map.
				</li>
				<li>
					\(P_n=\pi_1(\mathcal{C}_{0,\hat n},\vec p)\): loops of labelled dots in which every dot returns
					to its own place. \(B_n=\pi_1(\mathcal{C}_{0,n},\tau(\vec p))\): loops of unlabelled dots in which
					the set of positions returns.
				</li>
			</ul>
		</Recap>

		<p class="closing">
			The definition itself never mentions strands or crossings. That such loops, drawn with time as an extra
			coordinate, are the braids of the paper's first figure is the content of the paragraph that follows.
			If what you want to know first is what kind of group this definition produces, whether it is
			\(\mathbb{Z}\) or \(\mathbb{Z}^n\) or a group with a name, the
			<a href="/braids/comparing-groups">next page</a> answers that.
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
	.q-src {
		margin: 0.6rem 0 0.4rem;
		font-size: 0.78rem;
		color: var(--ink-faint);
	}
	.closing {
		margin-top: 1.6rem;
		color: var(--ink-bright);
	}
</style>
