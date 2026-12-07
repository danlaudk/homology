<script lang="ts">
	// A second page of reading notes on Birman–Brendle, "Braids: A Survey",
	// §1.1. The first page ended at the definition of Pₙ and B₃ as fundamental
	// groups. This one answers the question the definition leaves open: what
	// kind of group is that? Is it ℤ, or ℤⁿ, or a group one already knows?
	import Ornament from '$lib/components/layout/Ornament.svelte';
	import Figure from '$lib/components/prose/Figure.svelte';
	import Definition from '$lib/components/prose/Definition.svelte';
	import Proposition from '$lib/components/prose/Proposition.svelte';
	import Proof from '$lib/components/prose/Proof.svelte';
	import Example from '$lib/components/prose/Example.svelte';
	import Warning from '$lib/components/prose/Warning.svelte';
	import Remark from '$lib/components/prose/Remark.svelte';
	import Recap from '$lib/components/prose/Recap.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import WordLab from '$lib/figures/braids/WordLab.svelte';
</script>

<svelte:head>
	<title>Is it ℤ? Is it ℤⁿ? Comparing the braid groups with groups you know · Homology &amp; Cohomology</title>
	<meta
		name="description"
		content="What kind of group is a braid group? Reading a group from generators and relations, and placing the pure braid group and the braid group for two and three points among ℤ, ℤⁿ, the free groups and the symmetric groups."
	/>
</svelte:head>

<main class="main">
	<header class="head">
		<p class="eyebrow">Reading notes · braids · part 2</p>
		<h1 class="gold-text">Is it <TeX tex={String.raw`\mathbb{Z}`} />? Is it <TeX tex={String.raw`\mathbb{Z}^n`} />?</h1>
		<p class="sub">What kind of group the definition hands you, and how to line it up next to the groups you already know.</p>
		<Ornament width={240} />
	</header>

	<article class="prose">
		<p class="lead">
			The <a href="/braids/configuration-spaces">last page</a> ended with a definition: \(P_n\) and \(B_n\) are
			fundamental groups of two spaces. That says what an element <em>is</em> (a loop, up to deformation) and how
			to multiply (do one loop, then the other). It does not say what the group is like. Is it finite? Is it
			\(\mathbb{Z}\)? \(\mathbb{Z}^n\)? Something with a name? This page answers in three steps. First, \(\mathbb{Z}\)
			and \(\mathbb{Z}^2\) are themselves loop groups. Second, a group can be read off a short list of generators
			and relations. Third, we do that for \(P_2\), \(B_2\), \(P_3\) and \(B_3\), and set them beside the
			symmetric group and the free groups.
		</p>

		<h2 id="famous-loop-groups">The groups you know are loop groups too</h2>

		<p>
			Recall the first fundamental group one ever computes (Hatcher, <em>Algebraic Topology</em>, §1.1): the
			circle. Call \(a\) the loop that goes once round. Every loop in \(S^1\) is a power \(a^k\) of it, with
			\(k\in\mathbb{Z}\) counting the turns, sign included, and going round \(k\) times then \(l\) times is going
			round \(k+l\) times. So
		</p>

		\[ \pi_1(S^1)=\setb{a^k}{k\in\mathbb{Z}}\cong\mathbb{Z},\qquad a^k a^l=a^{k+l}.\]

		<p>
			That is the whole of \(\mathbb{Z}\), seen as a loop group: <em>one generator, no relation</em>. The torus
			has two loops, \(a\) and \(b\), and there is room to slide one past the other: \(ab\) is homotopic to \(ba\)
			(Hatcher, §1.2). Once the letters commute, every word can be sorted into \(a^p b^q\), and the element is
			named by the pair of integers \((p,q)\). That is \(\mathbb{Z}^2\). With \(m\) loops that all commute one
			gets \(\mathbb{Z}^m\), in the same way.
		</p>

		<p>
			Now remove the sliding. Take two circles that touch in one point, a figure of eight, with \(a\) the left
			loop and \(b\) the right one. There is no room to pass \(a\) through \(b\), and \(ab\) and \(ba\) are
			different loops. The elements are all the words in \(a^{\pm1}\) and \(b^{\pm1}\), with only the obvious
			cancellations \(aa^{-1}=a^{-1}a=1\). This is the <em>free group</em> \(F_2\). It has two generators like
			\(\mathbb{Z}^2\), and it is not \(\mathbb{Z}^2\), or \(\mathbb{Z}^m\) for any \(m\): there is no pair of
			integers that names \(ab\).
		</p>

		<p>
			So "is it \(\mathbb{Z}\) or \(\mathbb{Z}^n\)?" is really two questions. How many independent loops does the
			space have, and can they slide past one another?
		</p>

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
			A presentation is the identity card of a group. Three you have met, and two you will meet below:
		</p>

		\[ \mathbb{Z}=\langle a\mid\ \rangle,\qquad \mathbb{Z}^2=\langle a,b\mid ab=ba\rangle,\qquad F_2=\langle a,b\mid\ \rangle,\]
		\[ \Sigma_3=\langle s,t\mid s^2=t^2=(st)^3=1\rangle,\qquad B_3=\langle\sigma_1,\sigma_2\mid\sigma_1\sigma_2\sigma_1=\sigma_2\sigma_1\sigma_2\rangle.\]

		<p>
			For \(\Sigma_3\): \(s\) and \(t\) are two transpositions, each its own inverse, and \(st\) is a 3-cycle.
			For \(B_3\), see below. On an identity card the difference between \(\mathbb{Z}^2\) and \(F_2\) is one
			equation, and it is the whole difference between the groups.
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
				Send \(a\) to \((1\,2)\) and \(b\) to \((2\,3)\) in \(\Sigma_3\). This extends to a homomorphism
				\(F_2\to\Sigma_3\), because a free group has no relation to check. Now \(ab\mapsto(1\,2)(2\,3)=(1\,2\,3)\)
				while \(ba\mapsto(2\,3)(1\,2)=(1\,3\,2)\). Different images, so different elements. To tell two elements
				apart, find a homomorphism to a group you know.
			</p>
		</Example>

		<h2 id="two-points">Two points: \(P_2\) and \(B_2\) are \(\mathbb{Z}\)</h2>

		<Proposition>
			<p>\(P_2\cong B_2\cong\mathbb{Z}\). The map \(\tau_*\colon P_2\to B_2\) is \(k\mapsto 2k\).</p>
		</Proposition>

		<Proof>
			<p>
				On the last page, \(\mathcal{C}_{0,\hat 2}\cong\C\times(\C\setminus\set{0})\). The first factor is a
				plane, with no loops to speak of, and \(\C\setminus\set{0}\) shrinks onto the unit circle. So
				\(P_2=\pi_1(\mathcal{C}_{0,\hat 2})\cong\mathbb{Z}\). The generator is the loop \(A_{12}\) in which
				point 2 travels once round point 1, the difference \(w=z_1-z_2\) going once round the hole.
			</p>
			<p>
				For the unordered space, an unordered pair \(\set{z_1,z_2}\) with centre \(c\) is the set of roots of
				\((T-z_1)(T-z_2)\), that is of \(T^2-2cT+(c^2-W)\) where \(W=w^2\). So the pair is described by
				\((c,W)\), with \(W\neq0\) because \(w\neq0\), and \(\mathcal{C}_{0,2}\cong\C\times(\C\setminus\set{0})\)
				as well: \(B_2\cong\mathbb{Z}\) too.
			</p>
			<p>
				Under \(\tau\), the loop \(w=e^{2\pi i t}\) becomes \(W=e^{4\pi i t}\): the loop that generates
				\(P_2\) goes <em>twice</em> round the loop that generates \(B_2\). (The punctured plane folded by
				\(w\mapsto-w\) is a Möbius band, and the core of the band is covered twice by the middle circle of the
				annulus.)
			</p>
		</Proof>

		<p>
			The factor \(2\) is \(2!\): it is the shadow, for two points, of the fact that \(P_n\) sits inside \(B_n\)
			with \(n!\) cosets. For two points the answer to the question is short: both groups are \(\mathbb{Z}\).
			For three points it is not.
		</p>

		<h2 id="three-points">Three points, labelled: \(P_3\) is \(\mathbb{Z}\times F_2\)</h2>

		<Proposition>
			<p>\(\mathcal{C}_{0,\hat 3}\cong\C\times(\C\setminus\set{0})\times(\C\setminus\set{0,1})\), and \(P_3\cong\mathbb{Z}\times F_2\).</p>
		</Proposition>

		<Proof>
			<p>
				For a configuration \((z_1,z_2,z_3)\) put \(t=z_1\), \(w=z_2-z_1\) and \(u=(z_3-z_1)/(z_2-z_1)\).
				Then \(w\neq0\), \(u\neq0\) because \(z_3\neq z_1\), and \(u\neq1\) because \(z_3\neq z_2\). Conversely
				\((t,w,u)\) gives back \(z_1=t\), \(z_2=t+w\), \(z_3=t+wu\), a configuration of three distinct
				points. The two maps are inverse and continuous.
			</p>
			<p>
				Loops in a product are pairs of loops, so the fundamental group of a product is the product of the
				fundamental groups. The plane has none. The punctured plane gives \(\mathbb{Z}\), as above. And the
				twice-punctured plane \(\C\setminus\set{0,1}\) shrinks onto a figure of eight that goes once round
				\(0\) and once round \(1\), so its group is \(F_2\) (van Kampen's theorem, Hatcher §1.2). Hence
				\(P_3\cong\mathbb{Z}\times F_2\).
			</p>
		</Proof>

		<p>
			The three coordinates tell you what the generators <em>do</em>. Keep \(w\) fixed and let \(u\) go once
			round \(0\): point 3 circles point 1 while point 2 stands still. Let \(u\) go once round \(1\): point 3
			circles point 2. These are the two free generators. Keep \(u\) fixed and let \(w\) go once round \(0\):
			points 2 and 3, keeping their separation, circle point 1 together.
		</p>

		<p>
			Now the comparison. \(P_3\) is not \(\mathbb{Z}^n\): it is not abelian, because \(F_2\) is not. It is not
			a free group \(F_r\) either: it has an element that commutes with everything (the \(\mathbb{Z}\) factor),
			and a free group of rank at least \(2\) has none. It is a product of two famous groups, one of each kind.
		</p>

		<h2 id="b3">Three points, unlabelled: \(B_3\) has two generators and one relation</h2>

		<p>
			Let \(\sigma_1\) be the loop in \(\mathcal{C}_{0,3}\) in which labels 1 and 2 trade places while 3 stands
			still ("1 and 2 trade places" in Figure 4 of the last page), and \(\sigma_2\) the same for 2 and 3. A
			theorem of Artin, which is the paper's display (2) for \(n=3\), says:
		</p>

		\[ B_3=\langle\sigma_1,\sigma_2\mid\sigma_1\sigma_2\sigma_1=\sigma_2\sigma_1\sigma_2\rangle.\]

		<p>
			(For general \(n\), display (2) has generators \(\sigma_1,\dots,\sigma_{n-1}\), the relation above for each
			adjacent pair, and \(\sigma_i\sigma_j=\sigma_j\sigma_i\) when \(\set{i,j}\) is not an adjacent pair.)
			Here is how \(B_3\) lines up with the famous groups.
		</p>

		<p>
			<strong>It is not \(\mathbb{Z}^n\).</strong> In \(\Sigma_3\), \((1\,2)(2\,3)(1\,2)=(1\,3)=(2\,3)(1\,2)(2\,3)\), so
			sending \(\sigma_1\mapsto(1\,2)\), \(\sigma_2\mapsto(2\,3)\) respects the relation and defines a
			homomorphism \(B_3\to\Sigma_3\). (A word that is \(1\) in \(B_3\) becomes \(1\) by way of the relation, and
			the relation holds here.) But \(\sigma_1\sigma_2\mapsto(1\,2\,3)\) and \(\sigma_2\sigma_1\mapsto(1\,3\,2)\).
			So \(\sigma_1\sigma_2\neq\sigma_2\sigma_1\). This homomorphism is the readout of Figure 4: it records where
			the labels are at \(t=1\).
		</p>

		<p>
			<strong>Its largest abelian quotient is \(\mathbb{Z}\).</strong> In any homomorphism from \(B_3\) to an abelian group
			the relation reads \(x_1^2x_2=x_2^2x_1\), so \(x_1=x_2\). Every element is a power of that one element,
			and nothing forces it to have finite order. So there is a surjective homomorphism \(B_3\to\mathbb{Z}\),
			\(\sigma_1,\sigma_2\mapsto1\), and \(\mathbb{Z}\) is the biggest abelian group \(B_3\) can be mapped onto.
			(For general \(n\) the same argument gives \(B_n^{\mathrm{ab}}\cong\mathbb{Z}\).) This is the precise
			sense in which \(B_3\) is "one-dimensional": only when the order of events is forgotten does a single
			integer remain.
		</p>

		<p>
			<strong>It contains \(\mathbb{Z}\times F_2\).</strong> The kernel of \(B_3\to\Sigma_3\) is \(P_3\) (the paper's
			display (1)), a subgroup with \(6\) cosets.
		</p>

		<p>
			<strong>It is almost \(\Sigma_3\) and almost \(C_2*C_3\).</strong> Adding relations to a presentation gives a
			quotient group. Add \(\sigma_1^2=\sigma_2^2=1\) and the card becomes that of \(\Sigma_3\). Add
			\((\sigma_1\sigma_2)^3=1\) instead and the card becomes \(\langle a,b\mid a^2=b^3=1\rangle\), the free
			product \(C_2*C_3\), which is the group \(PSL(2,\mathbb{Z})\) of \(2\times2\) integer matrices of
			determinant \(1\) modulo \(\pm I\). (That last identification is quoted, not proved.)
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
					<tr class="us"><td>\(P_2\), \(B_2\)</td><td>\(\langle a\mid\ \rangle\)</td><td>yes</td><td>no</td><td>a number of pairwise turns</td></tr>
					<tr class="us"><td>\(P_3\)</td><td>\(\mathbb{Z}\times\langle a,b\mid\ \rangle\)</td><td>no</td><td>no</td><td>a number, and a word</td></tr>
					<tr class="us"><td>\(B_3\)</td><td>\(\langle\sigma_1,\sigma_2\mid\sigma_1\sigma_2\sigma_1=\sigma_2\sigma_1\sigma_2\rangle\)</td><td>no</td><td>no</td><td>a word in two trades</td></tr>
					<tr class="us"><td>\(P_n\), \(B_n\)</td><td>display (2) of the paper, for \(B_n\)</td><td>no (\(n\ge3\))</td><td>no</td><td>a word in \(n-1\) trades</td></tr>
				</tbody>
			</table>
		</div>

		<Remark>
			<p>
				Three entries are quoted from the literature: the two below, and the fact that \(P_n\) and \(B_n\) have no
			element of finite order. The <a href="/braids/torsion-free">next page</a> proves that last one. \(P_n\) has abelianisation \(\mathbb{Z}^{n(n-1)/2}\), one
				count for each pair of points, and for \(n\ge3\) the centre of \(B_n\) is infinite cyclic, generated
				by the loop in which all \(n\) points rotate together through a full turn. Both are proved in any
				reference on braid groups.
			</p>
		</Remark>

		<Warning>
			<p>
				Every group in the table is countable, so counting elements will not tell \(\mathbb{Z}\) from
				\(\mathbb{Z}^{100}\) or from \(F_2\). What separates them is the relations: whether a vector of
				integers names every element, and how many entries it needs.
			</p>
		</Warning>

		<Recap>
			<ul>
				<li>
					\(\mathbb{Z}=\pi_1(S^1)=\langle a\mid\ \rangle\), \(\mathbb{Z}^2=\pi_1(T^2)=\langle a,b\mid ab=ba\rangle\)
					and \(F_2=\pi_1(\text{figure of eight})=\langle a,b\mid\ \rangle\). "Is it \(\mathbb{Z}^n\)?" asks
					how many loops there are and whether they commute.
				</li>
				<li>
					\(P_2\cong B_2\cong\mathbb{Z}\), and \(\tau_*\) is \(k\mapsto2k\).
				</li>
				<li>
					\(\mathcal{C}_{0,\hat 3}\cong\C\times(\C\setminus\set{0})\times(\C\setminus\set{0,1})\), so
					\(P_3\cong\mathbb{Z}\times F_2\): not \(\mathbb{Z}^n\), not free.
				</li>
				<li>
					\(B_3=\langle\sigma_1,\sigma_2\mid\sigma_1\sigma_2\sigma_1=\sigma_2\sigma_1\sigma_2\rangle\). It is not
					abelian (map it to \(\Sigma_3\)); its largest abelian quotient is \(\mathbb{Z}\); it contains
					\(P_3\) with \(6\) cosets; adding relations gives \(\Sigma_3\) and \(C_2*C_3\).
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
	.head h1 :global(.katex) {
		font-size: 0.92em;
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
	.us {
		color: var(--gold-bright);
	}
	.closing {
		margin-top: 1.6rem;
		color: var(--ink-bright);
	}
</style>
