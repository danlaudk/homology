<script lang="ts">
	// Reading notes, part 3: §4.2–4.5 of González-Meneses, "Basic results on
	// braid groups" (pp. 44–47), verbatim, with commentary.
	import Figure from '$lib/components/prose/Figure.svelte';
	import Recap from '$lib/components/prose/Recap.svelte';
	import Definition from '$lib/components/prose/Definition.svelte';
	import Example from '$lib/components/prose/Example.svelte';
	import Warning from '$lib/components/prose/Warning.svelte';
	import Remark from '$lib/components/prose/Remark.svelte';
	import KeyIdea from '$lib/components/prose/KeyIdea.svelte';
	import Exercise from '$lib/components/prose/Exercise.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import { href } from '$lib/util/paths';
	import Src from '$lib/figures/braids/garside/Src.svelte';
	import PRef from '$lib/figures/braids/garside/PRef.svelte';
	import PaperRefs from '$lib/figures/braids/garside/PaperRefs.svelte';
	import Necklace from '$lib/figures/braids/garside/Necklace.svelte';
	import PrefixSpread from '$lib/figures/braids/garside/PrefixSpread.svelte';
	import SlidingCircuits from '$lib/figures/braids/garside/SlidingCircuits.svelte';

	const part1 = href('/braids/garside/braids-and-generators/');
	const part2 = href('/braids/garside/garside-structure/');
</script>

<p class="lead">
	<a href={part2}>Part 2</a> built an arithmetic inside the braid group: positive braids divide one another, any
	finite set of braids has a greatest common divisor, and the half twist \(\Delta\) controls everything. This page
	cashes it in. Each of the next three sections of the paper takes the arithmetic and, in a few lines, proves
	something about braids that is hard to see any other way: no braid other than the identity has finite order; the
	only braids that commute with everything are the powers of the full twist; and there is an algorithm that decides
	whether two braids are conjugate.
</p>

<p>
	The tools we use from Part 2, in one place:
</p>
<ul>
	<li>
		<strong>The order.</strong> For braids \(a,b\), \(a\preccurlyeq b\) means \(a^{-1}b\) is a positive braid. It is a
		partial order on all of \(B_n\), and any finite set of braids has a gcd \(\wedge\) and an lcm \(\vee\).
	</li>
	<li>
		<strong>Left invariance.</strong> \(a\preccurlyeq b\) if and only if \(xa\preccurlyeq xb\), and consequently
		\(x(a\wedge b)=xa\wedge xb\).
	</li>
	<li>
		<strong>The half twist.</strong> \(\Delta\) is the lcm of \(\sigma_1,\dots,\sigma_{n-1}\), and
		\(\sigma_i\Delta=\Delta\sigma_{n-i}\).
	</li>
	<li>
		<strong>Normal forms.</strong> Every braid is uniquely \(\Delta^pA\) with \(A\) positive and
		\(\Delta\not\preccurlyeq A\), and uniquely \(\Delta^pa_1\cdots a_r\) in left normal form.
	</li>
</ul>

<h2 id="torsion-free">No braid has finite order</h2>

<Src p="44" sec="§4.2">
	<p>
		The Garside structure of the braid group allows to give a very simple proof that \(B_n\) is torsion-free. Notice
		that this holds for every Garside group, including Artin-Tits groups of spherical type. We learnt this proof from
		John Crisp.
	</p>
</Src>

<p>
	An element \(x\) of a group has <em>finite order</em> if \(x^k=1\) for some \(k>0\); such elements are also called
	<em>torsion</em> elements. A group is <em>torsion-free</em> if the identity is its only element of finite order. The
	integers are torsion-free; every finite group, and in particular the symmetric group, is not.
</p>

<p>
	The heading says “fourth proof” because sections 2.1 to 2.3 of the paper prove the same theorem three other ways,
	with short exact sequences of groups, with a theorem about periodic maps of the disc, and with Dehornoy’s ordering
	(the last is also the subject of the notes on <a href={href('/braids/torsion-free/')}>Birman and Brendle’s Theorem
	20</a>). Why is the theorem not obvious? The two invariants from Part 1 do not reach it. The exponent sum is a
	homomorphism to \(\mathbb Z\), so if \(x^k=1\) then \(k\) times the exponent sum of \(x\) is \(0\), and the exponent
	sum of \(x\) is \(0\). That rules out torsion only for braids with non-zero exponent sum; it says nothing about, say,
	\(\sigma_1\sigma_2^{-1}\). The permutation is a homomorphism to a finite group, where every element has finite
	order, so it says nothing at all.
</p>

<Src p="44" sec="§4.2">
	<p><strong>Proposition 4.1.</strong> <em>Braid groups are torsion-free.</em></p>
	<p>
		<em>Proof.</em> Let \(x\in B_n\) and suppose that \(x^n=1\) for some \(n>0\). Consider the element
		\(d=1\wedge x\wedge\cdots\wedge x^{n-1}\). Then \(xd=x(1\wedge x\wedge\cdots\wedge x^{n-1})=x\wedge x^2\cdots\wedge x^{n-1}\wedge1=d\).
		Canceling \(d\), one has \(x=1\). \(\square\)
	</p>
</Src>

<p>
	Three lines. Read them slowly, because each step uses one piece of the structure. First a warning about notation:
	in the proof the letter \(n\) is the order of \(x\), <em>not</em> the number of strands. Let us call the order
	\(k\) instead, so the hypothesis is \(x^k=1\) with \(k>0\), and \(x\) is a braid on any number of strands.
</p>

<p>
	<strong>Step 1: the element \(d\).</strong> The braids \(1,x,x^2,\dots,x^{k-1}\) are finitely many elements of
	\(B_n\), so they have a greatest common divisor in the prefix order on \(B_n\):
</p>
\[ d=1\wedge x\wedge x^2\wedge\cdots\wedge x^{k-1}. \]
<p>
	This is the step that needs Garside’s theorem. In an arbitrary group with an arbitrary partial order there is no
	reason for a gcd to exist. (The order of the terms does not matter: \(\wedge\) is commutative and associative,
	because “common prefix of \(a\) and \(b\)” does not depend on the order in which you list \(a\) and \(b\).)
</p>

<p>
	<strong>Step 2: multiply by \(x\).</strong> Multiplying on the left distributes over \(\wedge\):
</p>
\[ xd=x(1\wedge x\wedge\cdots\wedge x^{k-1})=x\wedge x^2\wedge\cdots\wedge x^{k}. \]
<p>
	In the group this is especially clean. Left multiplication by \(x\) is a bijection \(B_n\to B_n\) that preserves the
	order in both directions, because \((xa)^{-1}(xb)=a^{-1}b\): the question “is \(a^{-1}b\) positive?” has the same
	answer for \(a,b\) as for \(xa,xb\). A bijection that preserves an order in both directions sends the greatest
	common prefix of a set to the greatest common prefix of the image set.
</p>

<p>
	<strong>Step 3: the set has not changed.</strong> Since \(x^k=1\), the list \(x,x^2,\dots,x^{k-1},x^k\) is the list
	\(x,x^2,\dots,x^{k-1},1\): the same set as \(1,x,\dots,x^{k-1}\), only starting at a different place. The gcd of a set
	does not depend on the order of its elements, so
</p>
\[ xd=x\wedge x^2\wedge\cdots\wedge x^{k-1}\wedge1=d. \]
<p>
	(The paper writes “\(x\wedge x^2\cdots\wedge x^{n-1}\wedge1\)”, with one \(\wedge\) lost in printing.)
</p>

<p>
	<strong>Step 4: cancel.</strong> From \(xd=d\), multiply on the right by \(d^{-1}\): \(x=1\). In a group cancelling is
	always allowed; the word “canceling” in the proof is just this.
</p>

<Figure num="B3.1">
	<Necklace />
	{#snippet caption()}If \(x^k=1\), the powers \(1,x,\dots,x^{k-1}\) form a necklace, and multiplying by \(x\) turns it
		one bead round. The gcd \(d\) of the beads depends only on the necklace, not on where it starts, so
		\(xd=d\), and then \(x=1\).{/snippet}
</Figure>

<KeyIdea title="What the proof really uses">
	<p>
		Only this: a partial order on the group, invariant under left multiplication, in which every finite set has a
		gcd. Any group with such an order is torsion-free. So no group with torsion, such as a finite group, can carry
		one. Compare the proof with Dehornoy’s ordering, which uses a <em>total</em> order instead: there, \(1<x\) gives
		\(x<x^2<x^3<\cdots\), so the powers never return to \(1\). The lattice proof does not need the order to be
		total, only to have gcds.
	</p>
</KeyIdea>

<p>
	The paper’s remark that the proof works “for every Garside group” is exactly this: the three ingredients (the
	partial order, left invariance, and gcds of finite sets) are part of the definition of a Garside group. The last
	exercise of <a href={part2}>Part 2</a> shows a monoid without lcms whose group has an element of order 2; it is
	precisely the gcds that go missing there.
</p>

<h2 id="centre">The centre</h2>

<Src p="45" sec="§4.3">
	<p>
		As we mentioned above, Garside proved in a simple way that the center of \(B_n\), when \(n>2\), is the cyclic
		subgroup generated by \(\Delta^2\), where
	</p>
	\[ \Delta=\sigma_1(\sigma_2\sigma_1)(\sigma_3\sigma_2\sigma_1)\cdots(\sigma_{n-1}\sigma_{n-2}\cdots\sigma_1). \]
</Src>

<p>
	The <em>centre</em> \(Z(G)\) of a group is the set of elements that commute with every element. Part 2 showed that
	\(\Delta^2\), the full twist, commutes with every generator \(\sigma_i\). It then also commutes with every
	\(\sigma_i^{-1}\) (invert both sides of \(\sigma_i\Delta^2=\Delta^2\sigma_i\)), hence with every braid, which is a
	product of these. So \(\langle\Delta^2\rangle\subseteq Z(B_n)\). The theorem is the other inclusion: nothing else is
	central.
</p>

<Src p="45" sec="§4.3">
	<p>
		This was already shown by Chow <PRef n={19} />, in a short paper in which he also shows the correctness of the
		presentation (3.1). But we will give Garside’s proof for its simplicity. Notice that \(B_2\simeq\mathbb Z\), so the
		center of \(B_2\) is equal to \(\langle\Delta\rangle=\langle\sigma_1\rangle\). For all other cases we have:
	</p>
</Src>

<p>
	\(B_2\) has one generator, \(\sigma_1\), and no relations, so it is infinite cyclic, isomorphic to \(\mathbb Z\) (the
	paper writes \(\simeq\) for isomorphism). An abelian group is its own centre, and in \(B_2\) the half twist is just
	\(\Delta=\sigma_1\). For \(n\ge3\) the group is not abelian (\(\sigma_1\sigma_2\neq\sigma_2\sigma_1\), as Part 1
	showed), and the centre is much smaller than the group.
</p>

<Src p="45" sec="§4.3">
	<p><strong>Theorem 4.2.</strong> <PRef n={37} /> <em>If \(n>2\), the center of \(B_n\) equals \(\langle\Delta^2\rangle\).</em></p>
	<p>
		<em>Proof.</em> Take an element of the center of \(B_n\) written as \(\Delta^pA\), where \(A\) is positive and
		\(\Delta\not\preccurlyeq A\). We first show that \(A=1\).
	</p>
</Src>

<p>
	This is Garside’s normal form from section 4.1: every braid, central or not, can be written this way, and uniquely.
	The plan of the proof is to show that a central element has nothing after its power of \(\Delta\), and then to
	decide which powers of \(\Delta\) are central.
</p>

<Src p="45" sec="§4.3">
	<p>Suppose that \(A\neq1\). Then \(\sigma_i\preccurlyeq A\) for some \(i\).</p>
</Src>

<p>
	A non-trivial positive braid has a non-empty word, and that word starts with some letter \(\sigma_i\). The proof is
	by contradiction: from one generator dividing \(A\) we will show that all of them do.
</p>

<Src p="45" sec="§4.3">
	<p>
		If \(p\) is even, \(\Delta^p\) belongs to the center of \(B_n\), hence so does \(A\). Given \(j\) such that
		\(|i-j|=1\) one has \(A\sigma_j\sigma_i=\sigma_j\sigma_iA\).
	</p>
</Src>

<p>
	Two small steps. If \(p\) is even, \(\Delta^p\) is a power of \(\Delta^2\), so it is central; the centre is a
	subgroup, so \(A=\Delta^{-p}\cdot(\Delta^pA)\) is central too. Next, a neighbour \(j=i-1\) or \(j=i+1\) of \(i\)
	exists among \(1,\dots,n-1\) because \(n>2\) gives at least two generators. This is the first place the hypothesis
	\(n>2\) is used. A central \(A\) commutes with everything, in particular with \(\sigma_j\sigma_i\). Why that
	particular product? Because it is built to put two different generators in front of \(A\), as the next sentence
	shows.
</p>

<Src p="45" sec="§4.3">
	<p>
		As \(\sigma_i\) and \(\sigma_j\) are then both prefixes of \(\sigma_j\sigma_iA\), their least common multiple must
		also be a prefix: \(\sigma_j\sigma_i\sigma_j\preccurlyeq\sigma_j\sigma_iA\). Canceling \(\sigma_j\sigma_i\) from the
		left, one gets \(\sigma_j\preccurlyeq A\).
	</p>
</Src>

<p>Each claim, justified:</p>
<ul>
	<li>
		\(\sigma_j\preccurlyeq\sigma_j\sigma_iA\): the word starts with \(\sigma_j\).
	</li>
	<li>
		\(\sigma_i\preccurlyeq\sigma_j\sigma_iA\): rewrite \(\sigma_j\sigma_iA=A\sigma_j\sigma_i\). Since
		\(\sigma_i\preccurlyeq A\), write \(A=\sigma_iA'\); then \(A\sigma_j\sigma_i=\sigma_i(A'\sigma_j\sigma_i)\), which
		starts with \(\sigma_i\).
	</li>
	<li>
		The lcm of \(\sigma_i\) and \(\sigma_j\), for neighbours, is \(\sigma_j\sigma_i\sigma_j\) (Garside’s formula from
		Part 2; it equals \(\sigma_i\sigma_j\sigma_i\)). The lcm of two prefixes is a prefix, by the definition of lcm.
	</li>
	<li>
		Write \(\sigma_j\sigma_iA=\sigma_j\sigma_i\sigma_jc\) with \(c\) positive and cancel \(\sigma_j\sigma_i\) on the left:
		\(A=\sigma_jc\), that is, \(\sigma_j\preccurlyeq A\).
	</li>
</ul>
<p>
	So: if a central positive braid is divisible by \(\sigma_i\), it is divisible by each neighbour of \(\sigma_i\). The
	lcm is doing the real work. It says that once two generators are both on top of a braid, the whole braid relation
	\(\sigma_j\sigma_i\sigma_j\) must fit on top.
</p>

<Src p="45" sec="§4.3">
	<p>
		We can then iterate this process to obtain that \(\sigma_1,\dots,\sigma_{n-1}\) are all prefixes of \(A\), hence
		\(\Delta\preccurlyeq A\), a contradiction.
	</p>
</Src>

<p>
	The generators sit in a row, \(\sigma_1-\sigma_2-\cdots-\sigma_{n-1}\), each linked to its neighbours. Divisibility of
	\(A\) spreads along the row one link at a time, as in Figure B3.2, until every generator divides \(A\). Then
	\(\Delta\), the lcm of all the generators, divides \(A\). But \(\Delta\not\preccurlyeq A\) was part of the normal
	form. So \(A\neq1\) is impossible when \(p\) is even.
</p>

<Figure num="B3.2">
	<PrefixSpread />
	{#snippet caption()}If a central positive braid \(A\) has \(\sigma_i\) as a prefix, it has each neighbour of
		\(\sigma_i\) as a prefix too, so divisibility spreads along the row of generators until all of them, and hence
		their lcm \(\Delta\), divide \(A\).{/snippet}
</Figure>

<Src p="45" sec="§4.3">
	<p>
		Suppose now that \(p\) is odd. Then \((\Delta^pA)\sigma_{n-j}\sigma_{n-i}=\sigma_{n-j}\sigma_{n-i}(\Delta^pA)=\Delta^p\sigma_j\sigma_iA\).
		Hence \(A\sigma_{n-j}\sigma_{n-i}=\sigma_j\sigma_iA\). If \(|i-j|=1\), this implies as above that
		\(\sigma_j\sigma_i\sigma_j\preccurlyeq\sigma_j\sigma_iA\), hence \(\sigma_j\preccurlyeq A\), and finally
		\(\Delta\preccurlyeq A\), a contradiction.
	</p>
</Src>

<p>
	When \(p\) is odd, \(\Delta^p\) is not central, so \(A\) need not be central and the first argument does not apply
	directly. The fix is to commute with a reflected product. The first equality is centrality of \(\Delta^pA\). For the
	second, push \(\sigma_{n-j}\sigma_{n-i}\) through \(\Delta^p\): each \(\Delta\) reflects a crossing,
	\(\sigma_k\Delta=\Delta\sigma_{n-k}\), and an odd number of reflections is one reflection, so
	\(\sigma_{n-j}\sigma_{n-i}\Delta^p=\Delta^p\sigma_j\sigma_i\). Cancelling \(\Delta^p\) on the left of
	\(\Delta^pA\sigma_{n-j}\sigma_{n-i}=\Delta^p\sigma_j\sigma_iA\) gives \(A\sigma_{n-j}\sigma_{n-i}=\sigma_j\sigma_iA\). From
	here the argument is the same as before: \(\sigma_j\sigma_iA\) starts with \(\sigma_j\), and it also equals
	\(A\sigma_{n-j}\sigma_{n-i}\), which starts with \(\sigma_i\) because \(A\) does. So the lcm
	\(\sigma_j\sigma_i\sigma_j\) is a prefix, \(\sigma_j\preccurlyeq A\), and divisibility spreads as before.
</p>

<Src p="45" sec="§4.3">
	<p>
		Therefore, every element in the center of \(B_n\) must be \(\Delta^p\) for some \(p\). Recall that \(\Delta\)
		conjugates \(\sigma_i\) to \(\sigma_{n-i}\) for \(i=1,\dots,n-1\). This implies that odd powers of \(\Delta\) belong
		to the center of \(B_n\) if and only if \(n=2\), hence this center consists of even powers of \(\Delta\) when
		\(n>2\). \(\square\)
	</p>
</Src>

<p>
	If \(p\) is odd, then \(\Delta^{-p}\sigma_1\Delta^p=\sigma_{n-1}\). For \(\Delta^p\) to be central this would have to
	equal \(\sigma_1\). When \(n>2\), \(\sigma_1\) and \(\sigma_{n-1}\) are different braids: their permutations are the
	different transpositions \((1\ 2)\) and \((n{-}1\ \ n)\). (This is the second use of \(n>2\); when \(n=2\),
	\(\sigma_1=\sigma_{n-1}\) and \(\Delta\) is central.) Even powers of \(\Delta\) are powers of \(\Delta^2\), which is
	central. So
</p>
\[ Z(B_n)=\setb{\Delta^{2k}}{k\in\mathbb Z}=\langle\Delta^2\rangle\qquad(n\ge3). \]

<Example title="The centre of B₃">
	<p>
		In \(B_3\), \(\Delta=\sigma_1\sigma_2\sigma_1\) and the centre is generated by
		\(\Delta^2=\sigma_1\sigma_2\sigma_1\sigma_2\sigma_1\sigma_2=(\sigma_1\sigma_2)^3\), the full twist on three strands
		(the second equality uses \(\sigma_1\sigma_2\sigma_1\cdot\sigma_1\sigma_2\sigma_1=\sigma_1\sigma_2\sigma_1\cdot\sigma_2\sigma_1\sigma_2\)). The half
		twist itself is not central: \(\Delta^{-1}\sigma_1\Delta=\sigma_2\).
	</p>
</Example>

<Src p="45" sec="§4.3">
	<p>
		We remark that the same argument can be used to show that the center of an Artin-Tits group of spherical type is
		either \(\langle\Delta\rangle\) or \(\langle\Delta^2\rangle\), where \(\Delta\) is the least common multiple of the
		standard generators <PRef n={16} />. In a general Garside group, the Garside element \(\Delta\) is not necessarily
		the least common multiple of the standard generators (called atoms), so the same argument cannot be applied.
	</p>
</Src>

<p>
	Look back at where the proof used the structure of \(B_n\). It needed (1) that each relation between neighbouring
	generators makes their lcm a prefix of anything both divide; (2) that the generators are linked in one connected row,
	so that divisibility spreads to all of them; and (3) that \(\Delta\) is the lcm of the generators, so that “divisible
	by every generator” means “divisible by \(\Delta\)”. In an Artin–Tits group of spherical type, (1) and (3) hold, and
	the remark is meant for the irreducible ones, where (2) holds too. (If the generators split into families that
	commute with each other, the group is a product and the centre is correspondingly larger: in
	\(\langle a,b\mid ab=ba\rangle\cong\mathbb Z^2\) everything is central.) The last sentence of the remark says that
	in a general Garside group, ingredient (3) can fail: the generators, there called <em>atoms</em> (the elements that
	cannot be split as a product of two non-trivial elements), may have an lcm smaller than \(\Delta\).
</p>

<h2 id="conjugacy">The conjugacy problem</h2>

<Src p="45–46" sec="§4.4">
	<p>
		The conjugacy decision problem in a group \(G\) asks for an algorithm such that, given two elements \(x,y\in G\),
		determines whether \(x\) and \(y\) are conjugate. The conjugacy search problem in \(G\), on the other hand, asks
		for an algorithm such that, given two conjugate elements \(x,y\in G\), finds a conjugating element. That is,
		finds \(c\in G\) such that \(c^{-1}xc=y\). Both problems are usually addressed to under the common name of
		<em>conjugacy problem</em>, as many algorithms solve both problems at the same time.
	</p>
</Src>

<p>
	Recall that \(x\) and \(y\) are <em>conjugate</em> if \(y=c^{-1}xc\) for some \(c\); this is an equivalence relation,
	and its classes, the <em>conjugacy classes</em>, partition the group. In the symmetric group the problem is easy:
	two permutations are conjugate exactly when they have the same cycle type. For braids there is no such shortcut,
	though there are necessary conditions: conjugate braids have the same exponent sum (since the exponent sum is a
	homomorphism to an abelian group) and conjugate permutations (since the permutation is a homomorphism). Conjugacy
	matters for knot theory: by Markov’s theorem (see <Ref to="homology/knots" hash="braids" />) conjugate braids close
	up to the same link.
</p>

<p>
	The <em>decision</em> problem asks for a yes or no; the <em>search</em> problem asks for a witness \(c\). An example:
	\(\sigma_1\) and \(\sigma_2\) in \(B_3\) are conjugate, with witness \(c=\sigma_2\sigma_1\), because
	\(\sigma_1c=\sigma_1\sigma_2\sigma_1=\sigma_2\sigma_1\sigma_2=c\sigma_2\), that is \(c^{-1}\sigma_1c=\sigma_2\). The word
	problem is the special case “is \(x\) conjugate to \(1\)?” (only \(1\) is conjugate to \(1\)), so the conjugacy
	problem is at least as hard.
</p>

<Src p="46" sec="§4.4">
	<p>
		The conjugacy problem in braid groups was solved for the first time by Garside <PRef n={37} />, using what we now
		call the Garside structure of \(B_n\). There have been several improvements of this algorithm, all of them using
		these techniques pioneered by Garside[<PRef n={30} />, <PRef n={12} />, <PRef n={36} />, <PRef n={38} />,
		<PRef n={10} />, <PRef n={39} />, <PRef n={40} />]. There is also a completely different solution: Charney
		<PRef n={18} /> showed that braid groups (and Artin-Tits groups of spherical type) are biautomatic, and this
		yields an alternative solution to the conjugacy problem <PRef n={31} />.
	</p>
</Src>

<p>
	All the Garside-style algorithms share one shape. Inside the conjugacy class of \(x\), which is infinite, single out a
	<em>finite</em> set of “best” representatives that can be computed from \(x\) and does not depend on which
	representative you start from. Then \(x\) and \(y\) are conjugate exactly when their sets coincide. Garside’s set,
	the <em>summit set</em>, consists of the conjugates with the largest possible power \(p\) of \(\Delta\) in the normal
	form \(\Delta^pA\). The later improvements shrink the set: super summit sets (El-Rifai and Morton), ultra summit sets
	(Gebhardt), and the sliding circuits explained below. The notes on
	<a href={href('/braids/summit-sets/')}>summit sets</a> explore these sets in \(B_3\). Charney’s route is
	different in kind: “biautomatic” says, roughly, that normal forms can be recognised by a finite machine and that
	the normal forms of \(x\) and \(xs\), for a generator \(s\), stay close together letter by letter. That geometric
	control also yields a conjugacy algorithm, but not a practical one.
</p>

<Src p="46" sec="§4.4">
	<p>
		From all these solutions, the easiest to explain, and also the most efficient, is the one explained in detail in
		<PRef n={40} /> using the theoretical results from <PRef n={39} />. For a short explanation of a simpler version of
		this algorithm, we recommend <PRef n={68} />.
	</p>
</Src>

<p>
	References <PRef n={39} /> and <PRef n={40} /> are by Gebhardt and González-Meneses himself, from 2010. The rest of
	the section sketches their algorithm.
</p>

<Src p="46" sec="§4.4">
	<p>
		Basically, the algorithm goes as follows. There is a special kind of conjugation that can be applied to a braid,
		called <em>cyclic sliding</em>. Namely, if a braid \(x\) is given in left normal form,
	</p>
	\[ x=\Delta^px_1\cdots x_r, \]
	<p>
		then applying a cyclic sliding to \(x\) consists of conjugating \(x\) by its <em>preferred prefix</em>
		\(\mathfrak p(x)=(\Delta^px_1\Delta^{-p})\wedge(x_r^{-1}\Delta)\). (If \(r=0\) the preferred prefix is trivial.) We
		denote the resulting braid \(\mathfrak s(x)\).
	</p>
</Src>

<p>
	The letters \(\mathfrak p\) and \(\mathfrak s\) are fraktur p and s (for “prefix” and “sliding”). Take the formula
	apart.
</p>
<ul>
	<li>
		\(x_r^{-1}\Delta\) is the <em>complement</em> of the last factor: the simple element that completes \(x_r\) to a
		full \(\Delta\), since \(x_r\cdot x_r^{-1}\Delta=\Delta\). It measures how much room is left in \(x_r\): which
		crossings could still be added at the bottom of \(x_r\) with the result still simple.
	</li>
	<li>
		\(\Delta^px_1\Delta^{-p}\) is the first factor, conjugated by \(\Delta^p\). Conjugating by \(\Delta\) is the flip
		\(\tau\), and doing it twice changes nothing, so this is \(x_1\) if \(p\) is even and \(x_1\) flipped
		(\(\sigma_j\mapsto\sigma_{n-j}\)) if \(p\) is odd.
	</li>
	<li>
		Their gcd \(\mathfrak p(x)\) is the largest simple braid that is both a beginning of (flipped) \(x_1\) and fits
		into the room left in \(x_r\).
	</li>
</ul>
<p>
	Conjugating means \(\mathfrak s(x)=\mathfrak p(x)^{-1}\,x\,\mathfrak p(x)\), with the convention \(c^{-1}xc\) from the
	start of the section. In effect a piece \(\mathfrak p(x)\) is taken off the front of \(x\) (after \(\Delta^p\)) and
	attached at the back, where it is absorbed into the last factor.
</p>

<Src p="46" sec="§4.4">
	<p>
		This is a natural definition as it is the kind of operation that one usually uses to compute a left normal form,
		but applied to \(x\) as if it was written as a cyclic word (‘around a circle’).
	</p>
</Src>

<p>
	When the left normal form is computed, two neighbouring factors \(a,b\) are made left-weighted by moving the
	largest possible piece of \(b\), namely \((a^{-1}\Delta)\wedge b\), up into \(a\). Now imagine the factors of \(x\)
	written around a circle, so that after \(x_r\) comes \(x_1\) again. Conjugation is what allows this: \(c^{-1}xc\)
	moves \(c\) from the front of a word to its back without changing the conjugacy class, just as rotating a necklace
	does not change it. The only subtlety is the power \(\Delta^p\) in front, which \(x_1\) has to pass on its way round
	the circle, and passing \(\Delta^p\) flips it \(p\) times. That is why the next factor after \(x_r\), cyclically, is
	\(\Delta^px_1\Delta^{-p}\), and \(\mathfrak p(x)\) is exactly the piece that the left-weighting step would move into
	\(x_r\).
</p>

<Example title="One slide to the half twist">
	<p>
		Take \(x=\sigma_2\sigma_1\sigma_1\) in \(B_3\). Its left normal form is \(\sigma_2\sigma_1\cdot\sigma_1\), so
		\(p=0\), \(x_1=\sigma_2\sigma_1\) and \(x_r=\sigma_1\). The room left in \(x_r\) is
		\(\sigma_1^{-1}\Delta=\sigma_2\sigma_1\). So \(\mathfrak p(x)=\sigma_2\sigma_1\wedge\sigma_2\sigma_1=\sigma_2\sigma_1\),
		and
	</p>
	\[ \mathfrak s(x)=(\sigma_2\sigma_1)^{-1}\cdot\sigma_2\sigma_1\sigma_1\cdot\sigma_2\sigma_1=\sigma_1\sigma_2\sigma_1=\Delta. \]
	<p>
		One slide shows that \(\sigma_2\sigma_1^2\) is conjugate to the half twist. Sliding \(\Delta\) does nothing, since
		its normal form has \(r=0\).
	</p>
</Example>

<Src p="46" sec="§4.4">
	<p>
		By iterated application of cyclic sliding, one eventually reaches a periodic orbit, that we call a <em>sliding
		circuit</em>. That is, if \(\mathfrak s^k(x)=\mathfrak s^t(x)\) for some \(k<t\), the sliding circuit of \(x\) is
		\(\{\mathfrak s^k(x),\mathfrak s^{k+1}(x),\dots,\mathfrak s^{t-1}(x)\}\), a set of conjugates of \(x\).
	</p>
</Src>

<p>
	\(\mathfrak s^k\) means \(\mathfrak s\) applied \(k\) times. Iterating gives a sequence
	\(x,\mathfrak s(x),\mathfrak s^2(x),\dots\) of conjugates of \(x\). Why must it repeat? The theory in <PRef n={39} />
	shows that sliding never lowers the power \(p\) of \(\Delta\) and never raises \(p+r\), the power plus the number
	of simple factors. So along the sequence, \(p\) and \(r\) stay within fixed bounds, and there are only finitely many
	braids whose normal form has \(p\) and \(r\) within given bounds (there are finitely many simple elements). So the
	sequence lives in a finite set, and some element must appear twice. From
	the first repetition on, the sequence goes round a loop forever: the orbit is shaped like the letter ρ, a tail
	followed by a circuit. In the example above the tail is \(\sigma_2\sigma_1^2\) and the circuit is the single
	element \(\Delta\).
</p>

<Src p="46" sec="§4.4">
	<p>
		But in the conjugacy class of \(x\) there can be, a priori, several sliding circuits. We then define \(SC(x)\) as
		the <em>set of sliding circuits</em> in the conjugacy class of \(x\). In other words, \(SC(x)\) is the set of
		elements in periodic orbits for \(\mathfrak s\) in the conjugacy class of \(x\):
	</p>
	\[ SC(x)=\{z\in B_n;\ \mathfrak s^t(z)=z\text{ for some }t>0,\text{ and }z\text{ conjugate to }x\}. \]
</Src>

<p>
	Different starting points in the class can slide into different circuits. \(SC(x)\) collects all of them: every
	conjugate of \(x\) that lies on some circuit. Note that \(SC(x)\) is defined from the conjugacy class of \(x\), not
	from \(x\) itself, so conjugate braids have the same \(SC\).
</p>

<Src p="46" sec="§4.4">
	<p>
		It is clear by definition that two braids \(x\) and \(y\) are conjugate if and only if \(SC(x)=SC(y)\), which
		happens if and only if \(SC(x)\cap SC(y)\neq\emptyset\).
	</p>
</Src>

<p>
	If \(x\) and \(y\) are conjugate, they have the same class, so the same \(SC\). If they are not, their classes are
	disjoint, so their \(SC\)’s are disjoint. And \(SC(x)\) is never empty, because sliding \(x\) itself reaches a
	circuit. That gives all three equivalences.
</p>

<Src p="47" sec="§4.4">
	<p>
		The algorithm to solve the conjugacy problem in \(B_n\) (and in every Garside group) described in <PRef n={40} />
		does the following: Given \(x,y\in B_n\), on one hand it computes \(SC(x)\), and on the other hand it applies
		iterated cyclic sliding to \(y\) until a repeated element \(\tilde y\) is obtained. Then \(x\) and \(y\) are
		conjugate if and only if \(\tilde y\in SC(x)\).
	</p>
</Src>

<p>
	The element \(\tilde y\) (“y tilde”) is the first one to repeat, so it lies on the circuit of \(y\), so it is in
	\(SC(y)\). By the previous paragraph, \(\tilde y\in SC(x)\) exactly when the two sets meet, exactly when \(x\) and
	\(y\) are conjugate. Only one side needs the whole set; the other side needs only one element of its circuit.
</p>

<Src p="47" sec="§4.4">
	<p>
		The computation of \(SC(x)\) is based on the following results: First, \(SC(x)\) is a finite set. Second, every
		two elements in \(SC(x)\) are connected through a finite sequence of conjugations by <em>simple</em> elements,
		such that all the braids appearing along the way also belong to \(SC(x)\). Third, the set of simple elements is
		finite. Therefore, one can compute the whole set \(SC(x)\) by conjugating every known element by all simple
		elements, keeping those belonging to a sliding circuit, until no new element is obtained. Keeping track of the
		conjugations that connect the elements in \(SC(x)\), this solves not only the conjugacy decision problem, but
		also the conjugacy search problem.
	</p>
</Src>

<p>
	Think of \(SC(x)\) as the vertices of a graph, with an edge from \(z\) to \(s^{-1}zs\) whenever \(s\) is simple and
	both ends lie in \(SC(x)\). The second result says this graph is connected. So a standard graph search finds all of
	it: start from one element of a circuit of \(x\); repeatedly take a known vertex \(z\), compute \(s^{-1}zs\) for each
	of the finitely many simple elements \(s\), and keep the results that lie on a sliding circuit (slide them and see
	whether they come back). When a round adds nothing new, the search has found every vertex, because the graph is
	connected; and it stops, because the set is finite.
</p>

<p>
	For the search problem, remember the conjugators. Sliding \(x\) to its circuit is a chain of conjugations by
	preferred prefixes; walking through the graph is a chain of conjugations by simple elements; and sliding \(y\) to
	\(\tilde y\) is another chain. Multiply the first two chains, and the inverse of the third, and you have \(c\) with
	\(c^{-1}xc=y\). Figure B3.3 does all of this.
</p>

<Figure num="B3.3" hint="Pick or build braids · slide step by step · compute SC(x) and test conjugacy">
	<SlidingCircuits />
	{#snippet caption()}Cyclic sliding moves a braid around its conjugacy class until it falls into a circuit. Collecting
		every circuit in the class gives the finite set \(SC(x)\), and two braids are conjugate exactly when the circuit
		that \(y\) falls into lies in \(SC(x)\).{/snippet}
</Figure>

<p>
	The first preset is the example above: \(x=\sigma_2\sigma_1^2\) slides to \(\Delta\) in one step. The second
	preset is \(\sigma_1\) in \(B_3\), whose set \(SC(\sigma_1)\) has exactly two elements, \(\sigma_1\) and
	\(\sigma_2\), each a circuit of length one. Try testing \(y=\sigma_2\) against \(x=\sigma_1\): the figure answers
	“conjugate” and produces a conjugator. Then try \(y=\sigma_1^{-1}\): not conjugate, as the exponent sums already
	say.
</p>

<p>
	The third preset is a braid in \(B_4\) whose left normal form is
	\(\Delta^{-2}\,\sigma_2\sigma_3\sigma_2\sigma_1\cdot\sigma_1\sigma_3\). One slide takes it into a circuit of three
	elements, so its orbit has the full ρ shape: a tail of length one, then a loop of length three. Computing
	\(SC(x)\) finds six elements, so the class contains a second circuit of three that sliding \(x\) never visits. That
	is exactly why the algorithm needs the search over simple elements and not just the sliding of \(x\).
</p>

<Src p="47" sec="§4.4">
	<p>
		The solution just explained to compute \(SC(x)\) is not efficient at all, of course, as the set of simple
		elements has \(n!\) elements. Better ways to perform this task are explained in <PRef n={40} />. We remark that
		this solution to the conjugacy problem holds for every Garside group (of finite type).
	</p>
</Src>

<p>
	Simple elements are permutations, so there are \(n!\) of them: 24 for \(B_4\), but already 3,628,800 for \(B_{10}\).
	Trying them all at every vertex is hopeless beyond small \(n\). The better method finds, for each vertex, a small set
	of “minimal” simple elements that suffice to reach all its neighbours in the graph. “Of finite type” means a Garside
	group with finitely many simple elements, which is what makes the search finite.
</p>

<Warning title="Finite, but not known to be fast">
	<p>
		The algorithm always terminates, and it is fast in practice, but \(SC(x)\), although finite, has no known
		polynomial bound on its size in general, so this algorithm is not known to run in time polynomial in the length
		of the input braid.
	</p>
</Warning>

<h2 id="computations">Computing with braids</h2>

<Src p="47" sec="§4.5">
	<p>
		For those interested in performing some computations in braids groups, Artin-Tits groups of spherical type, or
		other Garside groups, we can give some references.
	</p>
	<p>
		Concerning braid groups, a web applet for computing left normal forms, solving the conjugacy problem, finding
		generators for the centralizer of a braid, and some other features can be found in <PRef n={17} />. The source
		code in C++ can be downloaded from <PRef n={42} />.
	</p>
	<p>The MAGMA computational algebra system also makes this kind of computations in braid groups <PRef n={15} />.</p>
	<p>
		Finally, one can compute not only in braid groups, but in every Garside group using the CHEVIE package for GAP3
		<PRef n={41} />.
	</p>
</Src>

<p>
	The <em>centralizer</em> of a braid \(x\) is the subgroup of braids that commute with \(x\); its generators are
	found with the same sliding-circuit machinery, since \(c\) commutes with \(x\) exactly when \(c^{-1}xc=x\). The
	paper’s list dates from 2011. Today, the open-source system SageMath also computes left normal forms and decides
	conjugacy in braid groups. The figures on these pages use a small engine written for them, which implements the
	naïve version of the algorithm described above (all simple elements at each step) and is practical up to about
	five strands.
</p>

<h2 id="exercises">Exercises</h2>

<Exercise level={1} title="The proof with k = 3">
	<p>
		Suppose \(x\in B_n\) and \(x^3=1\). Write out the proof of Proposition 4.1 in this case, naming each property of
		\(\wedge\) you use.
	</p>
	{#snippet solution()}
		<p>
			Let \(d=1\wedge x\wedge x^2\), which exists because finite sets have gcds in \(B_n\). Left multiplication by
			\(x\) preserves the order in both directions, so it carries gcds to gcds: \(xd=x\wedge x^2\wedge x^3\). Since
			\(x^3=1\) this is \(x\wedge x^2\wedge1\), the gcd of the same set \(\{1,x,x^2\}\), so it equals \(d\). From
			\(xd=d\), multiplying by \(d^{-1}\) on the right, \(x=1\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={1} title="Half twist and full twist in B₃">
	<p>
		Show that \(\Delta\) is not central in \(B_3\) but \(\Delta^2\) is. Check that \(\Delta^2=(\sigma_1\sigma_2)^3\).
	</p>
	{#snippet solution()}
		<p>
			\(\Delta^{-1}\sigma_1\Delta=\sigma_2\), and \(\sigma_2\neq\sigma_1\) (different permutations), so \(\Delta\)
			does not commute with \(\sigma_1\). Pushing \(\sigma_i\) through two half twists reflects it twice:
			\(\sigma_i\Delta^2=\Delta\sigma_{3-i}\Delta=\Delta^2\sigma_i\), so \(\Delta^2\) commutes with both generators and
			hence with everything. Finally
			\((\sigma_1\sigma_2)^3=\sigma_1\sigma_2\sigma_1\cdot\sigma_2\sigma_1\sigma_2=\Delta\cdot\Delta\), using the two
			words of \(\Delta\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Where n > 2 is used">
	<p>
		Find the two places where the proof of Theorem 4.2 uses \(n>2\), and say what goes wrong in each for \(n=2\).
		What is the centre of \(B_2\)?
	</p>
	{#snippet solution()}
		<p>
			First, to choose a neighbour \(j\) of \(i\) with \(|i-j|=1\): in \(B_2\) the only generator is \(\sigma_1\) and
			it has no neighbour. (The conclusion survives anyway, since \(\sigma_1\preccurlyeq A\) already means
			\(\Delta=\sigma_1\preccurlyeq A\).) Second, at the end, to show odd powers of \(\Delta\) are not central: this
			uses \(\sigma_1\neq\sigma_{n-1}\), which fails for \(n=2\). Indeed \(B_2=\langle\sigma_1\rangle\cong\mathbb Z\) is
			abelian, so its centre is all of \(B_2\), which is \(\langle\Delta\rangle\), not \(\langle\Delta^2\rangle\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Invariants of conjugacy">
	<p>
		Show that \(\sigma_1\) and \(\sigma_1^{-1}\) are not conjugate in \(B_3\), and that \(\sigma_1\sigma_2\) and
		\(\sigma_1^2\) are not conjugate either. Then show that \(\sigma_1\sigma_2^{-1}\) and \(\sigma_2^{-1}\sigma_1\) are
		conjugate, and give a conjugator.
	</p>
	{#snippet hint()}Use the exponent sum for the first pair and the permutation for the second. For the third, a
		cyclic rotation of a word is a conjugation.{/snippet}
	{#snippet solution()}
		<p>
			Exponent sums \(1\) and \(-1\) differ, and conjugate braids have equal exponent sums. The permutation of
			\(\sigma_1\sigma_2\) is a 3-cycle and that of \(\sigma_1^2\) is the identity; conjugate braids have conjugate
			permutations, and a 3-cycle is not conjugate to the identity. For the last pair take \(c=\sigma_1\):
			\(c^{-1}(\sigma_1\sigma_2^{-1})c=\sigma_2^{-1}\sigma_1\). In general \(w_1w_2\) and \(w_2w_1\) are conjugate by
			\(w_1\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="Sliding σ₁">
	<p>
		Compute \(\mathfrak p(\sigma_1)\) and \(\mathfrak p(\sigma_2)\) in \(B_3\), and conclude that \(\sigma_1\) and
		\(\sigma_2\) each form a sliding circuit of length one. Find a simple element \(s\) with \(s^{-1}\sigma_1s=\sigma_2\),
		and check your answers with Figure B3.3.
	</p>
	{#snippet solution()}
		<p>
			For \(x=\sigma_1\): \(p=0\), \(r=1\), \(x_1=x_r=\sigma_1\). The room left is \(\sigma_1^{-1}\Delta=\sigma_2\sigma_1\),
			whose only word starts with \(\sigma_2\). So \(\mathfrak p(\sigma_1)=\sigma_1\wedge\sigma_2\sigma_1=1\) and
			\(\mathfrak s(\sigma_1)=\sigma_1\): a circuit of length one. The same computation with the indices swapped gives
			\(\mathfrak s(\sigma_2)=\sigma_2\). The simple element \(s=\sigma_2\sigma_1\) works:
			\(\sigma_1\sigma_2\sigma_1=\sigma_2\sigma_1\sigma_2\) says \(\sigma_1s=s\sigma_2\). (So does \(s=\Delta\), since
			\(\Delta^{-1}\sigma_1\Delta=\sigma_2\).) The figure finds \(SC(\sigma_1)=\{\sigma_1,\sigma_2\}\).
		</p>
	{/snippet}
</Exercise>

<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>
			<strong>Torsion-free (Prop. 4.1).</strong> If \(x^k=1\), the gcd \(d\) of \(1,x,\dots,x^{k-1}\) satisfies
			\(xd=d\), because left multiplication permutes the set and distributes over \(\wedge\); so \(x=1\). The proof
			works in any group with a left-invariant lattice order, in particular every Garside group.
		</li>
		<li>
			<strong>Centre (Thm. 4.2).</strong> For \(n>2\), \(Z(B_n)=\langle\Delta^2\rangle\). Writing a central element as
			\(\Delta^pA\), the lcm \(\sigma_j\sigma_i\sigma_j\) forces divisibility of \(A\) to spread from one generator to its
			neighbours and so to \(\Delta\), contradicting \(\Delta\not\preccurlyeq A\) unless \(A=1\); and odd powers of
			\(\Delta\) flip \(\sigma_1\) to \(\sigma_{n-1}\).
		</li>
		<li>
			<strong>Conjugacy.</strong> Cyclic sliding \(\mathfrak s(x)=\mathfrak p(x)^{-1}x\,\mathfrak p(x)\), with
			\(\mathfrak p(x)=(\Delta^px_1\Delta^{-p})\wedge(x_r^{-1}\Delta)\), is the left-weighting step applied around the
			circle. Iterating it reaches a sliding circuit; \(SC(x)\) is the finite set of all circuit elements in the class
			of \(x\); and \(x\sim y\) iff \(\tilde y\in SC(x)\). \(SC(x)\) is computed by conjugating by simple elements, which
			also produces a conjugator.
		</li>
		<li>
			Everything here holds in every Garside group of finite type, because it uses only the order, the gcds and lcms,
			and \(\Delta\).
		</li>
	</ul>
</Recap>

<h2 id="further-reading">Further reading</h2>

<FurtherReading
	items={[
		{
			title: 'Basic results on braid groups',
			author: 'Juan González-Meneses',
			url: 'https://arxiv.org/abs/1010.0321',
			note: 'The paper these notes read. Sections 5 and 6, after the Garside section, cover linearity, the Nielsen–Thurston classification, centralizers and roots of braids.',
			kind: 'notes',
			free: true
		},
		{
			title: 'The braid group and other groups',
			author: 'F. A. Garside',
			url: 'https://doi.org/10.1093/qmath/20.1.235',
			note: 'Garside’s original paper, with the summit-set solution of the conjugacy problem and the proof that the centre is generated by the full twist.',
			kind: 'paper'
		},
		{
			title: 'Braid Groups',
			author: 'Christian Kassel and Vladimir Turaev',
			url: 'https://doi.org/10.1007/978-0-387-68548-9',
			note: 'Graduate Texts in Mathematics 247: a textbook treatment of the Garside structure, normal forms and the centre, with full proofs.',
			kind: 'book'
		}
	]}
/>

<PaperRefs nums={[10, 12, 15, 16, 17, 18, 19, 30, 31, 36, 37, 38, 39, 40, 41, 42, 68]} />
