<script lang="ts">
	// Reading notes on two paragraphs of Birman–Brendle, "Braids: A Survey",
	// §1.1, in two parts. Part I reads the text symbol by symbol: the ordered
	// configuration space, the symmetric group's free action, its orbit space,
	// and the definition of Pₙ and Bₙ as fundamental groups. Part II asks what
	// kind of group that definition produces, and works it out for two and
	// three points, next to ℤ, ℤⁿ, the free groups and the symmetric groups.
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
	import WordLab from '$lib/figures/braids/WordLab.svelte';
</script>

<svelte:head>
	<title>Points, labels, loops: the braid groups as fundamental groups · Homology &amp; Cohomology</title>
	<meta
		name="description"
		content="Two paragraphs of Birman and Brendle's survey of braids, unpacked: the configuration spaces of labelled and unlabelled points, the definition of the pure braid group and the braid group as fundamental groups, and what kind of groups these are for two and three points, next to ℤ, ℤⁿ, the free groups and the symmetric groups."
	/>
</svelte:head>

<main class="main">
	<header class="head">
		<p class="eyebrow">Reading notes · braids</p>
		<h1 class="gold-text">Points, labels, loops</h1>
		<p class="sub">Two paragraphs that define the braid group, read one symbol at a time, and then the question they leave open: what kind of group is it?</p>
		<Ornament width={240} />
	</header>

	<article class="prose">
		<p class="lead">
			The text below is the opening of §1.1 of <em>Braids: A Survey</em>, by Joan S. Birman and Tara E. Brendle
			(<a href="https://arxiv.org/abs/math/0409205">arXiv:math/0409205</a>). Nothing in it looks like a braid. There is
			a space of points in the plane, a group that permutes labels, a quotient, and two fundamental groups.
		</p>

		<p>
			These notes come in two parts. <a href="#part-1">Part I</a> reads the text in the order it is written,
			until each symbol is concrete enough that you can say what one element of each group <em>is</em>.
			<a href="#part-2">Part II</a> takes up the question the definition leaves open: what kind of group it
			produces. Is it finite? Is it \(\mathbb{Z}\), or \(\mathbb{Z}^n\), or some other group with a name? We
			answer that completely for two and three points.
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

		<div class="part" id="part-1">
			<p class="part-num ui">Part I</p>
			<p class="part-title">The definition, one symbol at a time</p>
		</div>

		<p>
			We take the text in the order it is written: what the space \(\mathcal{C}_{0,\hat n}\) is, what the condition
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
			{#snippet head()}Part I in four lines{/snippet}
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

		<div class="part" id="part-2">
			<p class="part-num ui">Part II</p>
			<p class="part-title">What kind of group is it?</p>
		</div>

		<p>
			Part I ended at a definition. It says what an element of \(P_n\) or \(B_n\) is: a motion of \(n\) points
			that comes back, taken up to deformation. It says how to multiply two elements: perform one motion, then
			the other. What it does not say is what the group is <em>like</em>. If someone hands you \(B_3\) and asks
			whether it is \(\mathbb{Z}\), or \(\mathbb{Z}^3\), or the symmetric group \(\Sigma_3\), nothing in the
			definition lets you decide.
		</p>

		<p>
			So we now fix small values of \(n\). Write \(P_2\) and \(B_2\) for the two groups with \(n=2\), the motions
			of two points, and \(P_3\) and \(B_3\) for the groups with \(n=3\):
		</p>

		\[ P_2=\pi_1(\mathcal{C}_{0,\hat 2}),\qquad B_2=\pi_1(\mathcal{C}_{0,2}),\qquad P_3=\pi_1(\mathcal{C}_{0,\hat 3}),\qquad B_3=\pi_1(\mathcal{C}_{0,3}). \]

		<p>
			Both configuration spaces are path-connected, so by the remark on base points in Part I the isomorphism
			type of each group does not depend on the base point, and we leave it out of the notation. The plan has
			four steps. First, we see that \(\mathbb{Z}\), \(\mathbb{Z}^2\) and the free group on two letters are
			themselves fundamental groups of simple spaces, and collect the three facts that compute them. Second, we
			learn to describe a group by generators and relations, which is the usual way of comparing groups. Then we
			apply both to two points, where every answer is \(\mathbb{Z}\), and to three points, where none of them is.
		</p>

		<h2 id="famous-loop-groups">The groups you know are fundamental groups too</h2>

		<p>
			Three spaces, three groups.
		</p>

		<p>
			<strong>The circle.</strong> Let \(a\) be the loop that goes once round the circle \(S^1\), anticlockwise.
			Every loop in \(S^1\) can be deformed into a power \(a^k\), where the integer \(k\) counts the turns
			(negative for clockwise ones), and loops with different \(k\) cannot be deformed into each other: this is
			the first fundamental group one ever computes (Hatcher, <em>Algebraic Topology</em>, Theorem 1.7). Going
			round \(k\) times and then \(l\) times is going round \(k+l\) times, so
		</p>

		\[ \pi_1(S^1)=\setb{a^k}{k\in\mathbb{Z}}\cong\mathbb{Z},\qquad a^k a^l=a^{k+l}.\]

		<p>
			That is all of \(\mathbb{Z}\), seen as a group of loops: one generator, and nothing imposed on it.
		</p>

		<p>
			<strong>The torus.</strong> The torus \(T^2=S^1\times S^1\) has two basic loops: \(a\) round the first
			circle and \(b\) round the second. On the surface there is room to slide \(b\) along \(a\), and so the loop
			\(ab\) (first \(a\), then \(b\)) can be deformed into \(ba\). Once the letters commute, every word can be
			sorted into the form \(a^pb^q\), and the element is named by the pair of integers \((p,q)\). So
			\(\pi_1(T^2)\cong\mathbb{Z}^2\), and with \(m\) circles in place of two one gets \(\mathbb{Z}^m\) in the same
			way.
		</p>

		<p>
			<strong>The figure of eight.</strong> Now take two circles that touch at one point, with \(a\) the loop
			round the left one and \(b\) the loop round the right. At the junction there is no room to slide one loop
			past the other, and \(ab\) cannot be deformed into \(ba\). In fact two different words in \(a^{\pm1}\) and
			\(b^{\pm1}\) never give the same element, except for the cancellations \(aa^{-1}=a^{-1}a=1\) and
			\(bb^{-1}=b^{-1}b=1\) (Hatcher §1.2, Example 1.21, an application of van Kampen's theorem). The group whose
			elements are the words, with only those cancellations, is the <em>free group</em> \(F_2\). It has two
			generators, like \(\mathbb{Z}^2\), but it is not \(\mathbb{Z}^2\), nor \(\mathbb{Z}^m\) for any \(m\): in
			\(\mathbb{Z}^m\) every pair of elements commutes, and in \(F_2\) the elements \(ab\) and \(ba\) differ.
		</p>

		<p>
			So "is it \(\mathbb{Z}\) or \(\mathbb{Z}^n\)?" is really two questions. How many independent loops does the
			space have, and can they slide past one another?
		</p>

		<h2 id="tools">Three tools for computing a fundamental group</h2>

		<p>
			The configuration spaces are not circles or tori. The strategy for them is to find coordinates in which a
			configuration space is visibly a <em>product</em> of simple pieces: homeomorphic spaces have isomorphic
			fundamental groups, so it is enough to compute the group of the product. Three facts do the computing.
		</p>

		<ol>
			<li>
				<strong>The plane has only trivial loops.</strong> Any loop \(\gamma\) at a point \(q\) of \(\C\) can be
				pulled straight back to \(q\): at stage \(s\in[0,1]\) of the deformation use the loop
				\(t\mapsto(1-s)\gamma(t)+sq\). At \(s=0\) this is \(\gamma\), and at \(s=1\) it is the loop that sits at
				\(q\). So every loop in the plane is trivial and \(\pi_1(\C)\) is the trivial group \(1\). The same
				straight-line argument works for any convex set.
			</li>
			<li>
				<strong>Squeezing onto a subspace changes nothing.</strong> If a space can be squeezed continuously onto
				a subspace, with the subspace held fixed all along (a <em>deformation retraction</em>), the two have the
				same fundamental group (Hatcher, Proposition 1.17). The punctured plane \(\C\setminus\set{0}\) squeezes
				onto the unit circle along rays, \(z\mapsto z/|z|\), so \(\pi_1(\C\setminus\set{0})\cong\mathbb{Z}\),
				generated by a loop once round the puncture. The twice-punctured plane \(\C\setminus\set{0,1}\)
				squeezes onto a figure of eight, one circle round \(0\) and one round \(1\), touching between them. So
				\(\pi_1(\C\setminus\set{0,1})\cong F_2\), freely generated by a loop round \(0\) and a loop round \(1\).
			</li>
			<li>
				<strong>The group of a product is the product of the groups.</strong> A loop in a product \(X\times Y\)
				is a pair of loops, one in \(X\) and one in \(Y\), and a deformation of it is a pair of deformations,
				one in each factor. So for path-connected \(X\) and \(Y\),
				\(\pi_1(X\times Y)\cong\pi_1(X)\times\pi_1(Y)\) (Hatcher, Proposition 1.12). The torus is the example:
				\(\pi_1(S^1\times S^1)\cong\mathbb{Z}\times\mathbb{Z}\). Combined with the first tool: a plane factor
				contributes nothing, \(\pi_1(\C\times Y)\cong\pi_1(Y)\).
			</li>
		</ol>

		<h2 id="words-and-relations">Reading a group from its generators and relations</h2>

		<Definition title="Generators and relations">
			<p>
				A <em>presentation</em> of a group \(G\) is a list of generators \(a,b,\dots\) and a list of
				<em>relations</em>, equations between words in them, written
				\(G=\langle a,b,\dots\mid R,\dots\rangle\). It says: the elements of \(G\) are the words in the
				generators and their inverses, and two words give the same element exactly when one turns into the
				other by inserting and deleting \(aa^{-1}\) and the two sides of the relations.
			</p>
		</Definition>

		<p>
			A presentation is the identity card of a group. Here are the cards of the circle, torus and figure-of-eight groups, and two
			you will meet below:
		</p>

		\[ \mathbb{Z}=\langle a\mid\ \rangle,\qquad \mathbb{Z}^2=\langle a,b\mid ab=ba\rangle,\qquad F_2=\langle a,b\mid\ \rangle,\]
		\[ \Sigma_3=\langle s,t\mid s^2=t^2=(st)^3=1\rangle,\qquad B_3=\langle\sigma_1,\sigma_2\mid\sigma_1\sigma_2\sigma_1=\sigma_2\sigma_1\sigma_2\rangle.\]

		<p>
			For \(\Sigma_3\), think of \(s\) and \(t\) as the transpositions \((1\,2)\) and \((2\,3)\): each is its own
			inverse, and their product is a 3-cycle, of order \(3\). The card of \(B_3\) is explained below. Notice
			that the cards of \(\mathbb{Z}^2\) and \(F_2\) differ by a single equation, and that equation is the whole
			difference between the two groups.
		</p>

		<p>
			One rule makes presentations useful for comparing groups. To define a homomorphism from
			\(G=\langle\text{generators}\mid\text{relations}\rangle\) to another group \(H\), choose an element of \(H\)
			for each generator. The choice extends to a homomorphism exactly when the chosen elements satisfy every
			relation of \(G\), now read in \(H\): a word that equals \(1\) in \(G\) does so because of the relations,
			and they still hold in \(H\). For a free group there is nothing to check, so any choice works.
		</p>

		<Figure num="5" title="One word, four groups" hint="Press letters">
			<WordLab />
			{#snippet caption()}
				The same word means different things in different groups. Press \(a\), \(b\) and their inverses: the
				space on the left says which letters cancel, and the readout spells the word as shortly as the law
				allows. On the circle and the torus a number, or a pair of numbers, names every element. On the figure
				of eight the order of the letters survives, so no vector of integers will do.
			{/snippet}
		</Figure>

		<Example>
			{#snippet head()}Why \(ab\neq ba\) in \(F_2\), in one line{/snippet}
			<p>
				Send \(a\) to \((1\,2)\) and \(b\) to \((2\,3)\) in \(\Sigma_3\). Since \(F_2\) has no relations, this
				extends to a homomorphism \(F_2\to\Sigma_3\). It sends \(ab\) to \((1\,2)(2\,3)=(1\,2\,3)\) and \(ba\) to
				\((2\,3)(1\,2)=(1\,3\,2)\). The images differ, so \(ab\) and \(ba\) differ. This is the general method:
				to tell two elements apart, map to a group you can compute in.
			</p>
		</Example>

		<h2 id="two-points">Two points: \(P_2\) and \(B_2\) are both \(\mathbb{Z}\)</h2>

		<p>
			For two points Part I has already done the geometry. In terms of the centre \(c=\tfrac12(z_1+z_2)\) and the
			difference \(w=z_1-z_2\), the space of labelled pairs is a plane times a punctured plane, and swapping the
			labels keeps \(c\) and turns \(w\) into \(-w\).
		</p>

		<Proposition>
			<p>
				\(P_2\cong B_2\cong\mathbb{Z}\), and the homomorphism \(\tau_*\colon P_2\to B_2\) induced by \(\tau\) is
				multiplication by \(2\), \(k\mapsto2k\).
			</p>
		</Proposition>

		<Proof>
			<p>
				<em>The labelled pairs.</em> The coordinates \((c,w)\) give a homeomorphism
				\(\mathcal{C}_{0,\hat 2}\cong\C\times(\C\setminus\set{0})\). The plane factor contributes nothing (tools 1
				and 3), and the punctured plane contributes \(\mathbb{Z}\) (tool 2). So \(P_2\cong\mathbb{Z}\). A
				generator is any loop in which \(w\) goes once round \(0\): for instance, point 1 stays put while point
				2 travels once round it. Call this loop \(A_{12}\).
			</p>
			<p>
				<em>The unlabelled pairs.</em> An unordered pair \(\set{z_1,z_2}\) still has a well-defined centre
				\(c\), but its difference is defined only up to sign, since swapping the labels turns \(w\) into \(-w\).
				What is well defined is the square \(w^2\), and it loses nothing: every nonzero complex number is
				\(w^2\) for exactly one pair \(\set{w,-w}\). So \(\set{z_1,z_2}\mapsto(c,w^2)\) is a bijection
				\(\mathcal{C}_{0,2}\to\C\times(\C\setminus\set{0})\). It is in fact a homeomorphism. Up to a linear change
				of variables, \(c\) and \(w^2\) are the coefficients of the polynomial
				\((T-z_1)(T-z_2)=T^2-2cT+(c^2-\tfrac14w^2)\), and the roots of a polynomial depend continuously on its
				coefficients, a standard fact we take on trust. By the same tools as before, \(B_2\cong\mathbb{Z}\).
			</p>
			<p>
				<em>The map between them.</em> Along \(A_{12}\), take \(w=re^{2\pi it}\) for \(t\in[0,1]\). Then the
				coordinate \(w^2=r^2e^{4\pi it}\) goes <em>twice</em> round \(0\). A generator of \(B_2\) needs \(w^2\) to
				go round only once, so \(w\) goes only halfway round, from \(w\) to \(-w\): the two points trade places
				by a half turn. Call that loop \(\sigma_1\). Then \(\tau_*(A_{12})=\sigma_1^2\), and \(\tau_*\) is
				\(k\mapsto2k\).
			</p>
		</Proof>

		<p>
			For two points the answer is short: both groups are \(\mathbb{Z}\), and \(P_2\) sits inside \(B_2\) as the
			even numbers. Two features will matter later. The trade \(\sigma_1\) does not undo itself, unlike a
			transposition: trading twice is the full turn \(A_{12}\), which is not trivial. And \(P_2\) has \(2=2!\)
			cosets in \(B_2\), because the parity of an integer records whether the labels end up swapped. For
			\(n\) points the number of cosets is \(n!\), as we will see for three.
		</p>

		<h2 id="three-points">Three labelled points: \(P_3\) is \(\mathbb{Z}\times F_2\)</h2>

		<p>
			The space \(\mathcal{C}_{0,\hat 3}\) of three labelled points has six real dimensions, and the aim is again
			coordinates in which it splits as a product. The idea is to use the first two points as a ruler. There is
			exactly one map of the plane of the form \(z\mapsto\alpha z+\beta\) (a translation, rotation and scaling)
			that sends \(z_1\) to \(0\) and \(z_2\) to \(1\), namely \(z\mapsto(z-z_1)/(z_2-z_1)\). Where this map
			sends \(z_3\) records the shape of the triangle. The map itself records where the triangle is, and how
			large and how turned.
		</p>

		<Proposition>
			<p>
				The map \((z_1,z_2,z_3)\mapsto(t,w,u)\), with \(t=z_1\), \(w=z_2-z_1\) and \(u=(z_3-z_1)/(z_2-z_1)\), is a
				homeomorphism
			</p>
			\[ \mathcal{C}_{0,\hat 3}\;\cong\;\C\times(\C\setminus\set{0})\times(\C\setminus\set{0,1}). \]
			<p>Consequently \(P_3\cong\mathbb{Z}\times F_2\).</p>
		</Proposition>

		<Proof>
			<p>
				<em>The coordinates.</em> The coordinate \(t\) records where point 1 is, \(w\) records the length and
				direction of the ruler from point 1 to point 2, and \(u\) is where the ruler map sends point 3. Because
				the points are distinct, \(w\neq0\), so \(u\) is defined. Moreover \(u\neq0\) because \(z_3\neq z_1\),
				and \(u\neq1\) because \(z_3\neq z_2\). Conversely, any \((t,w,u)\) with \(w\neq0\) and
				\(u\notin\set{0,1}\) gives back three distinct points \(z_1=t\), \(z_2=t+w\), \(z_3=t+wu\). Both maps are
				given by continuous formulas and each undoes the other, so they are homeomorphisms.
			</p>
			<p>
				<em>The group.</em> Now take the three factors one at a time. The first is the whole plane \(\C\), in
				which every loop shrinks to a point, so it contributes the trivial group (tool 1). The second,
				\(\C\setminus\set{0}\), squeezes onto a circle and contributes \(\mathbb{Z}\). The third,
				\(\C\setminus\set{0,1}\), squeezes onto a figure of eight and contributes \(F_2\) (tool 2). By the
				product rule (tool 3), \(P_3\cong1\times\mathbb{Z}\times F_2\cong\mathbb{Z}\times F_2\).
			</p>
		</Proof>

		<p>
			Reading the coordinates back as motions shows what the generators look like.
		</p>

		<ul>
			<li>
				Hold \(t\) and \(w\) fixed and let \(u\) go once round \(0\). Points 1 and 2 stand still, and since
				\(z_3-z_1=wu\), point 3 travels once round point 1.
			</li>
			<li>
				Hold \(t\) and \(w\) fixed and let \(u\) go once round \(1\). Since \(z_3-z_2=w(u-1)\), point 3 travels
				once round point 2.
			</li>
			<li>
				Hold \(t\) and \(u\) fixed and let \(w\) go once round \(0\). The shape of the triangle does not change;
				the whole triangle turns once, rigidly, about point 1.
			</li>
		</ul>

		<p>
			The first two loops are the free generators of the \(F_2\) factor: point 3 circling each of the other two,
			and since it can never pass through them, the two loops cannot be slid past each other. The third loop
			generates the \(\mathbb{Z}\) factor. Moving \(t\) as well, it can be deformed into the <em>full turn</em>,
			in which the triangle rotates once about its own centre. Because it lives in its own factor of the
			product, the full turn commutes with every element of \(P_3\).
		</p>

		<p>
			Now line \(P_3\) up against the groups we know. It is not \(\mathbb{Z}^n\) for any \(n\): \(\mathbb{Z}^n\) is
			abelian, and \(P_3\) contains \(F_2\), which is not. Nor is it a free group: in a free group on two or more
			letters only the identity commutes with every element, while in \(P_3\) the full turn does. It is a product
			of one group of each kind, the commuting \(\mathbb{Z}\) and the non-commuting \(F_2\).
		</p>

		<h2 id="b3">Three unlabelled points: \(B_3\) has two generators and one relation</h2>

		<p>
			For unlabelled points the ruler trick is not available, because it needs to know which point is point 1
			and which is point 2. So here we quote the answer and then use it. Let \(\sigma_1\) be the loop in
			\(\mathcal{C}_{0,3}\) in which the points at \(p_1\) and \(p_2\) trade places by a half turn while the
			third stands still (the preset "1 and 2 trade places" in Figure 4), and let \(\sigma_2\) do the same for the
			points at \(p_2\) and \(p_3\). A theorem of Artin, recorded in the next section of the paper as its display
			(2), says that these two loops generate \(B_3\), and that one relation is enough:
		</p>

		\[ B_3=\langle\sigma_1,\sigma_2\mid\sigma_1\sigma_2\sigma_1=\sigma_2\sigma_1\sigma_2\rangle.\]

		<p>
			Both sides of the relation end with the outer two points exchanged, by different routes past the middle
			one; the theorem says that the two motions can be deformed into each other, and that nothing else needs
			to be imposed. (For \(n\) points, display (2) has generators \(\sigma_1,\dots,\sigma_{n-1}\), the same
			relation for each pair \(\sigma_i,\sigma_{i+1}\), and \(\sigma_i\sigma_k=\sigma_k\sigma_i\) when
			\(|i-k|\ge2\): trades of two disjoint pairs of points commute.) With the card in hand, the rule for
			mapping out of a presentation places \(B_3\) among the groups we know.
		</p>

		<p>
			<strong>It is not abelian, so it is not \(\mathbb{Z}^n\).</strong> Send \(\sigma_1\) to \((1\,2)\) and
			\(\sigma_2\) to \((2\,3)\) in \(\Sigma_3\). There \((1\,2)(2\,3)(1\,2)=(1\,3)=(2\,3)(1\,2)(2\,3)\), so the
			images satisfy the relation and the choice defines a homomorphism \(B_3\to\Sigma_3\). It sends
			\(\sigma_1\sigma_2\) to \((1\,2\,3)\) and \(\sigma_2\sigma_1\) to \((1\,3\,2)\), so
			\(\sigma_1\sigma_2\neq\sigma_2\sigma_1\) in \(B_3\). The homomorphism has a meaning: it is the readout of
			Figure 4, recording which label ends at which starting position.
		</p>

		<p>
			<strong>Forget the order of events, and one integer remains.</strong> In a homomorphism to an abelian
			group, written additively, call the images of the generators \(x_1\) and \(x_2\). The relation becomes
			\(2x_1+x_2=x_1+2x_2\), that is, \(x_1=x_2\): both generators must go to the same element. The largest
			possible image is therefore \(\mathbb{Z}\), with \(\sigma_1,\sigma_2\mapsto1\), which satisfies the
			relation because both sides have three letters. This homomorphism counts trades with sign, and it is the
			best any abelian group can do: the largest abelian quotient of \(B_3\) is \(\mathbb{Z}\). (The same
			argument gives \(\mathbb{Z}\) for every \(B_n\) with \(n\ge2\).)
		</p>

		<p>
			<strong>It contains \(P_3=\mathbb{Z}\times F_2\), with six cosets.</strong> The kernel of
			\(B_3\to\Sigma_3\) consists of the loops after which every label is back at its own starting position.
			Those are exactly the loops that come from loops of labelled points: the image of \(\tau_*\). That
			\(\tau_*\) is injective, so that this image is a copy of \(P_3\), is the paper's display (1), which follows
			from \(\tau\) being a covering map (Hatcher §1.3). A kernel of a homomorphism onto a group of order \(6\)
			has \(6=3!\) cosets, as \(P_2\) has \(2!\) in \(B_2\).
		</p>

		<p>
			<strong>Adding relations gives \(\Sigma_3\) and \(PSL(2,\mathbb{Z})\).</strong> Adding relations to a
			presentation gives a quotient of the group. Add \(\sigma_1^2=\sigma_2^2=1\), "trading twice does nothing",
			and the relation becomes \((\sigma_1\sigma_2)^3=1\): the card of \(\Sigma_3\). Add instead the single
			relation \((\sigma_1\sigma_2)^3=1\). In the generators \(x=\sigma_1\sigma_2\sigma_1\) and
			\(y=\sigma_1\sigma_2\) (from which \(\sigma_1=y^{-1}x\)), the braid relation gives \(y^3=x^2\), and one can
			check that \(B_3=\langle x,y\mid x^2=y^3\rangle\). Setting \(y^3=1\) then gives
			\(\langle x,y\mid x^2=y^3=1\rangle\), the free product \(C_2*C_3\), which is known to be isomorphic to
			\(PSL(2,\mathbb{Z})\), the \(2\times2\) integer matrices of determinant \(1\) modulo \(\pm I\). (That
			identification is quoted, not proved.) The element killed, \((\sigma_1\sigma_2)^3\), is the full turn of
			all three points from the section on \(P_3\).
		</p>

		<h2 id="scorecard">The scorecard</h2>

		<div class="table-wrap">
			<table>
				<thead>
					<tr><th>Group</th><th>Identity card</th><th>Abelian</th><th>Finite</th><th>An element is</th></tr>
				</thead>
				<tbody>
					<tr><td>\(\mathbb{Z}/m\)</td><td>\(\langle a\mid a^m=1\rangle\)</td><td>yes</td><td>yes</td><td>a residue mod \(m\)</td></tr>
					<tr><td>\(\mathbb{Z}\)</td><td>\(\langle a\mid\ \rangle\)</td><td>yes</td><td>no</td><td>an integer</td></tr>
					<tr><td>\(\mathbb{Z}^m\)</td><td>\(\langle a_1,\dots,a_m\mid \text{all commute}\rangle\)</td><td>yes</td><td>no</td><td>a vector of \(m\) integers</td></tr>
					<tr><td>\(F_r\)</td><td>\(\langle a_1,\dots,a_r\mid\ \rangle\)</td><td>no (\(r\ge2\))</td><td>no</td><td>a reduced word</td></tr>
					<tr><td>\(\Sigma_n\)</td><td>transpositions, with relations</td><td>no (\(n\ge3\))</td><td>yes</td><td>a permutation</td></tr>
					<tr class="us"><td>\(P_2\), \(B_2\)</td><td>\(\langle a\mid\ \rangle\)</td><td>yes</td><td>no</td><td>a number of turns</td></tr>
					<tr class="us"><td>\(P_3\)</td><td>\(\mathbb{Z}\times\langle a,b\mid\ \rangle\)</td><td>no</td><td>no</td><td>a number, and a word</td></tr>
					<tr class="us"><td>\(B_3\)</td><td>\(\langle\sigma_1,\sigma_2\mid\sigma_1\sigma_2\sigma_1=\sigma_2\sigma_1\sigma_2\rangle\)</td><td>no</td><td>no</td><td>a word in two trades</td></tr>
					<tr class="us"><td>\(B_n\)</td><td>display (2) of the paper</td><td>no (\(n\ge3\))</td><td>no</td><td>a word in \(n-1\) trades</td></tr>
				</tbody>
			</table>
		</div>

		<Remark>
			<p>
				Three facts about general \(n\) are quoted from the literature rather than proved here. \(P_n\) has
				largest abelian quotient \(\mathbb{Z}^{n(n-1)/2}\), one count of turns for each pair of points. For
				\(n\ge3\) the elements of \(B_n\) that commute with everything form an infinite cyclic group, generated
				by the full turn of all \(n\) points. And neither \(P_n\) nor \(B_n\) has an element of finite order;
				the <a href="/braids/torsion-free">next page</a> proves that one.
			</p>
		</Remark>

		<Warning>
			<p>
				Every group in the table except the finite ones is countably infinite, so counting elements will not
				tell \(\mathbb{Z}\) from \(\mathbb{Z}^{100}\) or from \(F_2\). What separates them is the relations:
				whether the generators commute, and how many integers it takes to name an element.
			</p>
		</Warning>

		<Recap>
			{#snippet head()}Part II in four lines{/snippet}
			<ul>
				<li>
					\(\mathbb{Z}=\pi_1(S^1)=\langle a\mid\ \rangle\), \(\mathbb{Z}^2=\pi_1(T^2)=\langle a,b\mid ab=ba\rangle\)
					and \(F_2=\pi_1(\text{figure of eight})=\langle a,b\mid\ \rangle\). "Is it \(\mathbb{Z}^n\)?" asks how
					many loops there are and whether they commute.
				</li>
				<li>
					\(\mathcal{C}_{0,\hat 2}\) and \(\mathcal{C}_{0,2}\) are both a plane times a punctured plane, so
					\(P_2\cong B_2\cong\mathbb{Z}\); \(\tau_*\) is \(k\mapsto2k\).
				</li>
				<li>
					Using points 1 and 2 as a ruler,
					\(\mathcal{C}_{0,\hat 3}\cong\C\times(\C\setminus\set{0})\times(\C\setminus\set{0,1})\), so
					\(P_3\cong\mathbb{Z}\times F_2\): neither \(\mathbb{Z}^n\) nor free.
				</li>
				<li>
					\(B_3=\langle\sigma_1,\sigma_2\mid\sigma_1\sigma_2\sigma_1=\sigma_2\sigma_1\sigma_2\rangle\). It maps
					onto \(\Sigma_3\), so it is not abelian; its largest abelian quotient is \(\mathbb{Z}\); it contains
					\(P_3\) with \(6\) cosets; adding relations gives \(\Sigma_3\) and \(PSL(2,\mathbb{Z})\).
				</li>
			</ul>
		</Recap>

		<p class="closing">
			One line in the scorecard deserves a second look. The card of \(B_3\) has no \(\sigma_i^2=1\): trading
			twice is not doing nothing. That difference is the whole distance between a braid and a permutation.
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
	.part {
		margin: 3.6rem 0 1.6rem;
		padding: 1.4rem 0 0;
		border-top: 1px solid var(--line);
		text-align: center;
		scroll-margin-top: 4rem;
	}
	.part-num {
		margin: 0;
		font-size: 0.72rem;
		font-weight: 650;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		color: var(--gold);
	}
	.part-title {
		margin: 0.35rem 0 0;
		font-family: var(--font-display);
		font-weight: 600;
		font-size: clamp(1.5rem, 1.1rem + 1.6vw, 2.2rem);
		letter-spacing: 0.03em;
		color: var(--ink-bright);
	}
	.us {
		color: var(--gold-bright);
	}
	.closing {
		margin-top: 1.6rem;
		color: var(--ink-bright);
	}
</style>
