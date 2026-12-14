<script lang="ts">
	// Reading notes, part 2: §4 and §4.1 of González-Meneses, "Basic results on
	// braid groups" (pp. 41–44), verbatim, with commentary.
	import Figure from '$lib/components/prose/Figure.svelte';
	import Recap from '$lib/components/prose/Recap.svelte';
	import Definition from '$lib/components/prose/Definition.svelte';
	import Example from '$lib/components/prose/Example.svelte';
	import Warning from '$lib/components/prose/Warning.svelte';
	import Remark from '$lib/components/prose/Remark.svelte';
	import KeyIdea from '$lib/components/prose/KeyIdea.svelte';
	import Proof from '$lib/components/prose/Proof.svelte';
	import Exercise from '$lib/components/prose/Exercise.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import { href } from '$lib/util/paths';
	import Src from '$lib/figures/braids/garside/Src.svelte';
	import PRef from '$lib/figures/braids/garside/PRef.svelte';
	import PaperRefs from '$lib/figures/braids/garside/PaperRefs.svelte';
	import PrefixNotSubword from '$lib/figures/braids/garside/PrefixNotSubword.svelte';
	import LatticeExplorer from '$lib/figures/braids/garside/LatticeExplorer.svelte';
	import HalfTwist from '$lib/figures/braids/garside/HalfTwist.svelte';
	import NormalFormMachine from '$lib/figures/braids/garside/NormalFormMachine.svelte';

	const part1 = href('/braids/garside/braids-and-generators/');
	const part3 = href('/braids/garside/consequences/');
</script>

<p class="lead">
	The whole of section 4 rests on one discovery. Inside the braid group sits a smaller set, the <em>positive</em>
	braids, and positive braids can be divided by one another in the way whole numbers can: one positive braid can be
	a “divisor” of another, any two have a greatest common divisor and a least common multiple, and one special braid,
	the half twist \(\Delta\), is a multiple of every generator. This page reads the first three pages of the section,
	which set up this arithmetic, and section 4.1, which uses it to write every braid in a unique normal form.
</p>

<p>
	We assume <a href={part1}>Part 1</a>: braids as strands with time running down the page, the product
	\(\alpha\beta\) with \(\alpha\) on top, the generators \(\sigma_i\), and Artin’s presentation (3.1). The section
	introduces four ideas that a first algebra course usually does not cover: monoids, partial orders, greatest common
	divisors in a partial order, and groups of fractions. Each is explained where it first appears. Throughout, keep
	one analogy in mind:
</p>

<KeyIdea title="The guiding analogy">
	<p>
		Positive braids are to braids as positive whole numbers under multiplication are to positive fractions. In
		\(\mathbb Z_{>0}\) we say \(a\) divides \(b\) when \(b=ac\) for some whole number \(c\); every two numbers have a
		gcd and an lcm; and every positive fraction is a quotient of whole numbers. Garside showed that all three
		statements survive in the braid group, even though braids do not commute.
	</p>
</KeyIdea>

<h2 id="the-story">The story</h2>

<Src p="41" sec="§4">
	<p>
		Let us now present one of the most fruitful algebraic features of braid groups. The story begins with the work of
		Garside <PRef n={37} />, who discovered some properties of braid groups which allowed him to solve the word
		problem (in a new way) and the conjugacy problem (for the first time) in braid groups. He also proved in a new,
		simple way that \(\langle\Delta^2\rangle\) is the center of \(B_n\).
	</p>
</Src>

<p>Three results are announced here, and they organise this page and the next.</p>
<ul>
	<li>
		The <strong>word problem</strong> asks for an algorithm that, given a word in \(\sigma_1^{\pm1},\dots,\sigma_{n-1}^{\pm1}\),
		decides whether it represents the identity braid. Equivalently: given two words, do they give the same braid?
		Artin had already solved it in 1925 by another method, which is why Garside’s solution is “in a new way”. We
		treat it in section 4.1 below.
	</li>
	<li>
		The <strong>conjugacy problem</strong> asks for an algorithm that decides whether two braids \(x\) and \(y\) are
		conjugate, that is, whether \(y=c^{-1}xc\) for some braid \(c\). Nobody had solved it before Garside. It is
		<a href={part3}>Part 3</a>’s subject.
	</li>
	<li>
		The <strong>center</strong> of a group \(G\) is the set \(Z(G)\) of elements that commute with every element of
		\(G\); it is always a normal subgroup. The notation \(\langle\Delta^2\rangle\) means the cyclic subgroup generated
		by \(\Delta^2\), that is, all powers \(\Delta^{2k}\) for \(k\in\mathbb Z\). The braid \(\Delta\) is defined
		below. Part 3 reads the proof.
	</li>
</ul>

<Src p="41" sec="§4">
	<p>
		Garside’s results were generalized to all Artin-Tits groups of spherical type by Brieskorn and Saito
		<PRef n={16} />. Later, Dehornoy and Paris <PRef n={26} /> introduced <em>Garside groups</em> as, basically, the
		class of groups satisfying the algebraic properties discovered by Garside. Garside groups include, of course, all
		Artin-Tits groups of spherical type, in particular braid groups. This implies that the properties of braid groups
		that one is able to show using the techniques introduced by Garside (and developed by several other authors),
		will hold in every Garside group.
	</p>
</Src>

<p>
	Some context for the names. An <em>Artin–Tits group</em> has a presentation like (3.1): generators, and for some
	pairs of generators \(s,t\) one relation \(sts\cdots=tst\cdots\) with the same number of letters on each side. The
	braid group is the case where neighbouring generators satisfy the length-three relation and the others commute.
	Adding the relations \(s^2=1\) for every generator gives a <em>Coxeter group</em>; for the braid group it gives the
	symmetric group (see the remark at the end of <a href={part1}>Part 1</a>). “Spherical type” means that this Coxeter
	group is finite. You do not need any of this below: the point is that Garside’s method is not a trick special to
	braids. It needs only a few algebraic properties, the ones this page lists, and Dehornoy and Paris turned those
	properties into a definition. Any group that has them, a <em>Garside group</em>, inherits every theorem proved from
	them, including the three announced above.
</p>

<Src p="41–42" sec="§4">
	<p>
		Some authors like David Bessis <PRef n={6} />, François Digne and Jean Michel <PRef n={28} />, Daan Krammer
		<PRef n={54} /> and Patrick Dehornoy <PRef n={23} />, are extending the scope by introducing <em>Garside
		categories</em>, for which Garside groups are a particular case.
	</p>
</Src>

<p>
	A category generalises a monoid by allowing several “objects”, so that two elements can be multiplied only when
	they match up at a common object, as composition of functions requires matching domains. This is the most recent
	layer of the theory and plays no further role in the paper.
</p>

<h2 id="positive-monoid">The monoid of positive braids</h2>

<Src p="42" sec="§4">
	<p>
		The main ideas in Garside’s work are the following. First notice that the relations in presentation (3.1) involve
		only positive powers of the generators, hence one can consider the <em>monoid</em> \(B_n^+\) determined by that
		presentation.
	</p>
</Src>

<p>
	A group is a set with an associative multiplication, an identity and inverses. Drop the inverses and you have a
	monoid.
</p>

<Definition title="Monoid">
	<p>
		A <em>monoid</em> is a set \(M\) with an associative multiplication \(M\times M\to M\) and an identity element
		\(1\) with \(1x=x1=x\) for all \(x\in M\). Elements need not have inverses.
	</p>
</Definition>

<p>Three examples to keep in mind:</p>
<ul>
	<li>\((\mathbb N,+)\), the natural numbers \(0,1,2,\dots\) under addition, with identity \(0\). Only \(0\) has an inverse.</li>
	<li>\((\mathbb Z_{>0},\times)\), the positive whole numbers under multiplication, with identity \(1\). Only \(1\) has an inverse.</li>
	<li>
		The <em>free monoid</em> on letters \(a,b\): all finite strings of \(a\)’s and \(b\)’s, multiplied by writing one
		after the other, with the empty string as identity. Here \(ab\neq ba\).
	</li>
</ul>
<p>
	A monoid can be given by a presentation just as a group can: take all words in the generators (no inverse letters
	at all) and declare two words equal when one can be turned into the other by replacing one side of a relation with
	the other. For a group presentation this would not make sense if a relation involved inverse letters. Artin’s
	relations involve none, so the same list of relations defines a monoid as well as a group.
</p>

<Src p="42" sec="§4">
	<p>
		Elements of \(B_n^+\) are words in \(\sigma_1,\dots,\sigma_{n-1}\) (but not their inverses), and two such words are
		equivalent if and only if one can obtain one from the other by iteratively replacing subwords of the form
		\(\sigma_i\sigma_j\) \((|i-j|>1)\), respectively \(\sigma_i\sigma_j\sigma_i\) \((|i-j|=1)\), by
		\(\sigma_j\sigma_i\), respectively \(\sigma_j\sigma_i\sigma_j\).
	</p>
</Src>

<p>
	Strictly, an element of \(B_n^+\) is an equivalence class of words, and a word <em>represents</em> it. A
	“subword” here means a block of consecutive letters. Compare this with the group \(B_n\): there you may also insert
	\(\sigma_i\sigma_i^{-1}\) and later delete it again. In \(B_n^+\) that detour is forbidden, and every word along the
	way is positive. Whether the detour ever matters is a real question, and its answer, that it never does, is one of
	Garside’s theorems (we reach it in the section on <a href="#fractions">fractions</a>).
</p>

<Example title="Some equivalence classes">
	<ul>
		<li>In \(B_3^+\) the class of \(\sigma_1\sigma_2\sigma_1\) has exactly two words: \(\sigma_1\sigma_2\sigma_1\) and \(\sigma_2\sigma_1\sigma_2\).</li>
		<li>
			In \(B_3^+\) the class of \(\sigma_1\sigma_2\) has only one word. No relation applies to it: far commutation
			needs \(|i-j|>1\), and the braid relation needs three letters.
		</li>
		<li>
			In \(B_4^+\) the class of \(\sigma_1\sigma_3\sigma_2\) is \(\{\sigma_1\sigma_3\sigma_2,\ \sigma_3\sigma_1\sigma_2\}\).
		</li>
	</ul>
</Example>

<p>
	Each class is finite: every rewriting step keeps the number of letters, and there are only finitely many words of a
	given length in \(n-1\) letters. This will matter when we come to Garside’s solution of the word problem.
</p>

<h2 id="prefix-order">The prefix order</h2>

<Src p="42" sec="§4">
	<p>
		In the monoid \(B_n^+\), there is a natural partial order. Namely, given \(a,b\in B_n^+\) we say that
		\(a\preccurlyeq b\) if \(ac=b\) for some \(c\in B_n^+\). We say that \(a\) is a <em>prefix</em> of \(b\).
	</p>
</Src>

<p>
	Read \(a\preccurlyeq b\) as “\(a\) is a prefix of \(b\)” or “\(a\) left-divides \(b\)”. In pictures, \(a\preccurlyeq b\)
	means you can deform \(b\) so that its top part is \(a\): \(b\) is “first \(a\), then something positive”. In the
	analogy with whole numbers it is divisibility: in \((\mathbb Z_{>0},\times)\), \(a\) divides \(b\) exactly when
	\(ac=b\) for some \(c\). Since braids do not commute, the side matters, and this order uses the left side.
</p>

<Definition title="Partial order">
	<p>A <em>partial order</em> on a set is a relation \(\preccurlyeq\) that is</p>
	<ul>
		<li><em>reflexive</em>: \(a\preccurlyeq a\);</li>
		<li><em>antisymmetric</em>: if \(a\preccurlyeq b\) and \(b\preccurlyeq a\) then \(a=b\);</li>
		<li><em>transitive</em>: if \(a\preccurlyeq b\) and \(b\preccurlyeq c\) then \(a\preccurlyeq c\).</li>
	</ul>
	<p>
		It is <em>partial</em> because two elements need not be comparable: neither \(a\preccurlyeq b\) nor
		\(b\preccurlyeq a\) may hold. Divisibility of whole numbers is the standard example: \(2\) and \(3\) are
		incomparable.
	</p>
</Definition>

<p>
	For the prefix order, reflexivity holds with \(c=1\), and transitivity holds because \(b=ac\) and \(e=bc'\) give
	\(e=a(cc')\). Antisymmetry needs the length function, which the paper introduces a little later; we prove it
	there. Two elements are often incomparable: \(\sigma_1\) and \(\sigma_2\) are, because every word for a prefix of
	\(\sigma_2\) is either empty or \(\sigma_2\).
</p>

<Warning title="A prefix is a left factor, not the first letters of a word">
	<p>
		Is \(\sigma_2\) a prefix of \(\sigma_1\sigma_2\sigma_1\)? The written word starts with \(\sigma_1\), but the braid
		also has the word \(\sigma_2\sigma_1\sigma_2=\sigma_2\cdot(\sigma_1\sigma_2)\). So yes:
		\(\sigma_2\preccurlyeq\sigma_1\sigma_2\sigma_1\), with \(c=\sigma_1\sigma_2\). To show that \(a\) is a prefix of
		\(b\) you may use <em>any</em> word for \(b\). To show that \(a\) is <em>not</em> a prefix you must rule out all
		of them. For instance \(\sigma_2\not\preccurlyeq\sigma_1\sigma_2\), because \(\sigma_1\sigma_2\) has only the one
		word.
	</p>
</Warning>

<Figure num="B2.1">
	<PrefixNotSubword />
	{#snippet caption()}The braid \(\sigma_1\sigma_2\sigma_1\) drawn as \(\sigma_2\sigma_1\sigma_2\): its top crossing is
		now \(\sigma_2\), so \(\sigma_2\preccurlyeq\sigma_1\sigma_2\sigma_1\). In \(\sigma_1\sigma_2\) no deformation puts
		\(\sigma_2\) on top.{/snippet}
</Figure>

<Src p="42" sec="§4">
	<p>
		Garside does not mention this order in <PRef n={37} />, but it will be clearer to explain his results in this way.
		Notice that \(\preccurlyeq\) is a partial order which is invariant under left multiplication, that is,
		\(a\preccurlyeq b\) implies \(xa\preccurlyeq xb\) for every \(a,b,x\in B_n^+\).
	</p>
</Src>

<p>
	The proof is one line: if \(b=ac\) then \(xb=xac=(xa)c\). In pictures: if the top part of \(b\) is \(a\), then the
	top part of “\(x\) then \(b\)” is “\(x\) then \(a\)”.
</p>

<Warning title="Not invariant on the right">
	<p>
		Multiplying on the right can break the order. We have \(\sigma_1\preccurlyeq\sigma_1\sigma_2\). Multiply both by
		\(\sigma_1\) on the right: is \(\sigma_1\sigma_1\preccurlyeq\sigma_1\sigma_2\sigma_1\)? If it were, then
		\(\sigma_1\sigma_2\sigma_1=\sigma_1\sigma_1c\), and cancelling the first \(\sigma_1\) (cancellation is proved
		below) would give \(\sigma_2\sigma_1=\sigma_1c\), that is \(\sigma_1\preccurlyeq\sigma_2\sigma_1\). But
		\(\sigma_2\sigma_1\) has only one word, and it starts with \(\sigma_2\). So
		\(\sigma_1^2\not\preccurlyeq\sigma_1\sigma_2\sigma_1\).
	</p>
</Warning>

<h2 id="gcd-lcm">Greatest common divisors and least common multiples</h2>

<Src p="42" sec="§4">
	<p>
		Given such a partial order, one may wonder whether there exist unique greatest common divisors and least common
		multiples with respect to \(\preccurlyeq\). That is, given \(a,b\in B_n^+\), does it exist a unique \(d\in B_n^+\)
		such that \(d\preccurlyeq a\), \(d\preccurlyeq b\) and \(d'\preccurlyeq d\) for every \(d'\) being a common prefix of
		\(a\) and \(b\)? And does there exist a unique \(m\in B_n^+\) such that \(a\preccurlyeq m\), \(b\preccurlyeq m\)
		and \(m\preccurlyeq m'\) for every \(m'\) having \(a\) and \(b\) as prefixes? In such cases we will write
		\(d=a\wedge b\) and \(m=a\vee b\).
	</p>
</Src>

<p>
	Look closely at what “greatest” means here. The greatest common divisor \(d\) is not the <em>longest</em> common
	prefix; it is a common prefix that every other common prefix is a prefix of. It sits above all the others in the
	order. The same is true of whole numbers, though it is rarely said this way: the common divisors of \(12\) and
	\(18\) are \(1,2,3,6\), and \(6\) is the greatest not because it is the largest number but because each of
	\(1,2,3\) <em>divides</em> \(6\). Dually, the least common multiple \(m\) is a common multiple that is a prefix of
	every other common multiple.
</p>

<p>
	The symbols are read “\(a\) meet \(b\)” for \(a\wedge b\) and “\(a\) join \(b\)” for \(a\vee b\). A partial order in
	which every two elements have a meet and a join is called a <em>lattice</em>. (This is a different use of the word
	from the integer lattice \(\mathbb Z^n\) in the plane or in space.) Uniqueness is automatic once such elements
	exist: if \(d_1\) and \(d_2\) both qualify, each is a prefix of the other, so they are equal by antisymmetry. The
	real question is existence, and it can fail in a monoid in two ways.
</p>

<Example title="Two ways an lcm can fail to exist">
	<ul>
		<li>
			<strong>No common multiple at all.</strong> In the free monoid on \(a,b\), the prefix order is the ordinary order
			of prefixes of strings. A string that starts with \(a\) cannot start with \(b\), so \(a\) and \(b\) have no
			common multiple.
		</li>
		<li>
			<strong>Two incomparable minimal common multiples.</strong> In the monoid with generators \(a,b,c,d\) and
			relations \(ac=bd\) and \(ad=bc\), both \(ac\) and \(ad\) are common multiples of \(a\) and \(b\). They have the
			same length and are different elements (each relation only identifies \(ac\) with \(bd\), and \(ad\) with
			\(bc\)), so neither is a prefix of the other, and no common multiple of length 1 exists. So \(a\vee b\) does not
			exist.
		</li>
	</ul>
</Example>

<Src p="42" sec="§4">
	<p>Notice that we will also have \(xd=xa\wedge xb\) and \(xm=xa\vee xb\) for every \(x\in B_n^+\).</p>
</Src>

<p>
	In the analogy, \(\gcd(xa,xb)=x\gcd(a,b)\) for whole numbers. The statement looks like a direct consequence of left
	invariance, but one direction needs more. That \(xd\) is a common prefix of \(xa\) and \(xb\) does follow from left
	invariance. But a common prefix \(e\) of \(xa\) and \(xb\) need not begin with \(x\), so we cannot simply cancel
	\(x\) from it. The fix uses lcms and cancellation, which are coming next. Here is the argument, to return to later.
</p>

<Proof>
	<p>
		Let \(e\) be any common prefix of \(xa\) and \(xb\). Both \(e\) and \(x\) are prefixes of \(xa\), so their lcm
		\(e\vee x\) is a prefix of \(xa\); likewise of \(xb\). Since \(x\preccurlyeq e\vee x\), write \(e\vee x=xf\). Then
		\(xf\preccurlyeq xa\) and \(xf\preccurlyeq xb\), and cancelling \(x\) on the left gives \(f\preccurlyeq a\) and
		\(f\preccurlyeq b\). So \(f\preccurlyeq d\), and hence \(e\preccurlyeq xf\preccurlyeq xd\). Every common prefix of
		\(xa\) and \(xb\) is a prefix of \(xd\), so \(xd=xa\wedge xb\). The statement for \(\vee\) is proved the same way.
	</p>
</Proof>

<Src p="42" sec="§4">
	<p>
		Notice that one can also define a <em>suffix</em> order \(\succcurlyeq\), which is invariant under
		right-multiplication.
	</p>
</Src>

<p>
	The suffix order is the mirror image: \(b\succcurlyeq a\) means \(b=ca\) for some positive \(c\), so \(a\) is the
	<em>bottom</em> part of \(b\). Mind the direction of the symbol: the larger element is written on the wide side, so
	\(b\succcurlyeq a\) is read “\(b\) has suffix \(a\)”. Writing every word backwards turns the prefix order into the
	suffix order, and it respects the relations, because the reverse of \(\sigma_i\sigma_j\sigma_i=\sigma_j\sigma_i\sigma_j\)
	is the same relation and the reverse of \(\sigma_i\sigma_j=\sigma_j\sigma_i\) is the same relation read from right to
	left. So every fact about prefixes has a mirror fact about suffixes. For whole numbers the two orders coincide; for
	braids they are genuinely different.
</p>

<Src p="42" sec="§4">
	<p>
		The key point in Garside work is to show, by elementary arguments, that \(\sigma_i\) and \(\sigma_j\) do have
		least common multiples in \(B_n^+\). Namely
	</p>
	\[ \sigma_i\vee\sigma_j=\begin{cases} \sigma_i\sigma_j & \text{if } |i-j|>1,\\ \sigma_i\sigma_j\sigma_i & \text{if } |i-j|=1. \end{cases} \]
</Src>

<p>
	Check first that these are common multiples. If \(|i-j|>1\), then \(\sigma_i\sigma_j=\sigma_j\sigma_i\), so the
	braid has a word starting with \(\sigma_i\) and a word starting with \(\sigma_j\). If \(|i-j|=1\), then
	\(\sigma_i\sigma_j\sigma_i=\sigma_j\sigma_i\sigma_j\), and again both letters can be put first. Each relation in
	(3.1) is exactly the statement that its two sides are a common multiple of their first letters. That is no
	accident: a relation is the place where two different first letters meet.
</p>

<p>
	Why are they the <em>least</em> common multiples? Take \(\sigma_1\) and \(\sigma_2\) in \(B_3^+\). Every element of
	length 1 or 2 has a single word (the only relation of \(B_3^+\) has length 3), so no element shorter than 3 has
	words starting with both letters. The element \(\sigma_1\sigma_2\sigma_1\) is therefore a common multiple of minimal
	length. Showing that it is a prefix of <em>every</em> common multiple, however long, is the content of Garside’s
	argument. It is an induction on length, elementary but too long for these notes. Figure B2.2 lets you check the
	claim, and many others like it, among the braids that are prefixes of \(\Delta\).
</p>

<Src p="42" sec="§4">
	<p>
		He shows, at the same time, that \(B_n^+\) is cancellative, that is, \(xay=xby\) implies \(a=b\) for every
		\(a,b,x,y\in B_n^+\).
	</p>
</Src>

<p>
	In a group, cancellation is free: multiply by \(x^{-1}\) on the left and \(y^{-1}\) on the right. In a monoid there
	are no inverses, and cancellation can fail. In \((\mathbb N,\times)\) including \(0\), for example,
	\(0\cdot2=0\cdot3\) but \(2\neq3\). In \(B_n^+\) the difficulty is concrete: an equality
	\(\sigma_1a=\sigma_1b\) means there is a chain of rewritings from one word to the other, and words in the middle of
	the chain need not start with \(\sigma_1\) at all. Nothing obviously lets you strip the first letter off every word
	in the chain. Garside proves that it can be done anyway.
</p>

<Remark title="Why we cannot argue inside the group">
	<p>
		It is tempting to say: \(B_n^+\) sits inside the group \(B_n\), and in a group we can cancel. But at this point we
		do not know that \(B_n^+\) sits inside \(B_n\). The obvious map from \(B_n^+\) to \(B_n\), sending a class of
		positive words to the braid they represent, might send two different elements of \(B_n^+\) to the same braid:
		two positive words that are equal as braids only by a detour through inverse letters. Cancellation is one of the
		ingredients used to show that this never happens, so it has to be proved inside the monoid.
	</p>
</Remark>

<Src p="42–43" sec="§4">
	<p>
		As the relations in presentation (3.1) are homogenous, equivalent words in \(B_n^+\) have the same length, so
		there is a well defined length in \(B_n^+\). Although Garside does not mention it explicitly, induction on this
		length, together with the cancellativity condition, allows to show from the above result that every two
		elements in \(B_n^+\) admit unique least common multiples and greatest common divisors.
	</p>
</Src>

<p>
	A relation is <em>homogeneous</em> when its two sides have the same number of letters. Both of Artin’s relations
	are (two letters each side, three letters each side), so rewriting never changes the length of a word, and the
	length \(|a|\) of an element \(a\in B_n^+\) is well defined. It is a homomorphism to \((\mathbb N,+)\):
	\(|ab|=|a|+|b|\). Three things follow at once.
</p>
<ul>
	<li>
		<strong>No inverses.</strong> If \(ab=1\) then \(|a|+|b|=0\), so \(a=b=1\). The only invertible element of
		\(B_n^+\) is \(1\).
	</li>
	<li>
		<strong>Antisymmetry of \(\preccurlyeq\).</strong> If \(a\preccurlyeq b\) and \(b\preccurlyeq a\), write \(b=ac\)
		and \(a=bc'\). Then \(a=acc'\), so \(|c|+|c'|=0\), so \(c=c'=1\) and \(a=b\). This completes the proof that
		\(\preccurlyeq\) is a partial order.
	</li>
	<li>
		<strong>Prefixes are few.</strong> A prefix of \(a\) has length at most \(|a|\), so \(a\) has only finitely many
		prefixes.
	</li>
</ul>

<p>
	The induction that produces lcms of arbitrary elements is again beyond these notes, but one half of the last
	sentence can be proved right here. <em>If every two elements have an lcm, then every two elements have a gcd.</em>
	Let \(a,b\in B_n^+\). Their common prefixes form a finite set (prefixes are few), which contains \(1\). Let \(d\)
	be the lcm of all of them, built up two at a time. Each common prefix is a prefix of \(a\), so their lcm is a
	prefix of \(a\) too; likewise of \(b\). So \(d\) is a common prefix, and every common prefix is a prefix of \(d\) by
	construction: \(d=a\wedge b\).
</p>

<Figure num="B2.2" hint="Choose a set · click two elements to see their meet and join">
	<LatticeExplorer />
	{#snippet caption()}Two lattices drawn the same way: the divisors of \(60\) ordered by divisibility, and the prefixes
		of \(\Delta\) in \(B_3^+\) and \(B_4^+\) ordered by \(\preccurlyeq\). Pick two elements: their meet \(\wedge\) is
		the highest point below both, their join \(\vee\) the lowest point above both.{/snippet}
</Figure>

<p>
	In the figure, an edge joins \(a\) (lower) to \(a\sigma_i\) (higher) whenever both are prefixes of \(\Delta\), so
	moving up an edge means “append one crossing at the bottom”. For the whole numbers, moving up an edge means
	multiplying by a prime. Click \(\sigma_1\) and \(\sigma_2\) in \(B_3^+\): their join is the top element
	\(\sigma_1\sigma_2\sigma_1\) and their meet is the bottom element \(1\). In \(B_4^+\), \(\sigma_1\vee\sigma_3\) is
	\(\sigma_1\sigma_3\), only two levels up, as the formula above predicts.
</p>

<h2 id="delta">The half twist Δ</h2>

<Src p="43" sec="§4">
	<p>Garside then studies the special element</p>
	\[ \Delta=\sigma_1(\sigma_2\sigma_1)\cdots(\sigma_{n-1}\sigma_{n-2}\cdots\sigma_1). \]
</Src>

<p>The brackets show the pattern: the \(k\)-th bracket runs down from \(\sigma_k\) to \(\sigma_1\). For small \(n\):</p>
\[ \begin{aligned} B_2:&\quad \Delta=\sigma_1,\\ B_3:&\quad \Delta=\sigma_1\,\sigma_2\sigma_1,\\ B_4:&\quad \Delta=\sigma_1\,\sigma_2\sigma_1\,\sigma_3\sigma_2\sigma_1. \end{aligned} \]
<p>
	The length is \(1+2+\dots+(n-1)=n(n-1)/2\), which is the number of pairs of strands. That is the clue to the
	picture. The \(k\)-th bracket takes the strand in position \(k+1\) and carries it over all the strands to its left,
	to position 1. After all the brackets, the strands appear in reverse order and every pair has crossed exactly once.
	\(\Delta\) is the <em>half twist</em>: hold the top of the braid fixed, grab the bottom, and rotate it half a turn,
	as in Figure B2.3. Its permutation is the reversal \(k\mapsto n+1-k\).
</p>

<Src p="43" sec="§4">
	<p>
		Again using elementary arguments, he shows that \(\Delta=\sigma_1\vee\sigma_2\vee\cdots\vee\sigma_{n-1}\) in
		\(B_n^+\), and that \(\sigma_i\Delta=\Delta\sigma_{n-i}\) for \(i=1,\dots,n-1\).
	</p>
</Src>

<p>
	Two statements. The first says every generator is a prefix of \(\Delta\), and \(\Delta\) is the least element with
	that property. In \(B_3\) this is the formula you have seen: \(\sigma_1\vee\sigma_2=\sigma_1\sigma_2\sigma_1=\Delta\).
	Here is a way to see the first half in general. Take the half twist and pick neighbours \(i\) and \(i+1\) at the
	top. These two strands must cross somewhere, because the half twist reverses them, and the crossing can be slid up
	until it is the very first thing that happens: no other strand has to pass between them first. So \(\Delta\) has a
	word starting with \(\sigma_i\), for each \(i\).
</p>

<p>
	The second statement, \(\sigma_i\Delta=\Delta\sigma_{n-i}\), says that a crossing can be pushed through the half
	twist from the top to the bottom, and that it comes out <em>reflected</em>: the crossing between positions
	\(i,i+1\) becomes a crossing between positions \(n-i,n-i+1\). The half twist turns the strands upside down in their
	left-to-right order, so position \(i\) becomes position \(n+1-i\), and the pair \(\{i,i+1\}\) becomes the pair
	\(\{n-i,n+1-i\}\), which is crossed by \(\sigma_{n-i}\). Figure B2.3 shows the crossing being carried through.
</p>

<Example title="Checking σ₁Δ = Δσ₂ in B₃ with the relations">
	<p>
		With \(\Delta=\sigma_1\sigma_2\sigma_1\): the right side is
		\(\Delta\sigma_2=\sigma_1\cdot\sigma_2\sigma_1\sigma_2\). Apply the braid relation to the last three letters:
		\(\sigma_2\sigma_1\sigma_2=\sigma_1\sigma_2\sigma_1\). This gives \(\sigma_1\cdot\sigma_1\sigma_2\sigma_1=\sigma_1\Delta\).
	</p>
</Example>

<Figure num="B2.3">
	<HalfTwist />
	{#snippet caption()}The half twist \(\Delta\) of \(B_4\): every pair of strands crosses once and the order of the
		strands is reversed. A crossing \(\sigma_1\) pushed down through \(\Delta\) comes out as \(\sigma_3\). Two half
		twists make the full twist \(\Delta^2\), after which every strand is back in its own place.{/snippet}
</Figure>

<p>
	In the group \(B_n\) the second statement can be written as a conjugation: \(\Delta^{-1}\sigma_i\Delta=\sigma_{n-i}\).
	We will write \(\tau\) (“tau”) for the map \(x\mapsto\Delta^{-1}x\Delta\). It is an automorphism of \(B_n\) that
	sends each \(\sigma_i\) to \(\sigma_{n-i}\). So for a positive word, \(\tau\) just renumbers every letter
	\(\sigma_j\) as \(\sigma_{n-j}\); for instance in \(B_4\), \(\tau(\sigma_1\sigma_2\sigma_2)=\sigma_3\sigma_2\sigma_2\). In
	particular \(\tau\) sends positive braids to positive braids, and doing it twice changes nothing.
</p>

<Src p="43" sec="§4">
	<p>
		This implies that \(\sigma_1,\dots,\sigma_{n-1}\) are also <em>suffixes</em> of \(\Delta\), that \(\Delta^2\)
		commutes with every element of \(B_n^+\) and, by induction on the length, that for every \(a\in B_n^+\) one has
		\(a\preccurlyeq\Delta^m\) and \(\Delta^m\succcurlyeq a\) for some \(m\ge0\).
	</p>
</Src>

<p>Three consequences, each with a short proof.</p>

<p>
	<strong>Every generator is a suffix of \(\Delta\).</strong> Fix \(i\) and write \(\Delta=\sigma_{n-i}Y\), which is
	possible since \(\sigma_{n-i}\) is a prefix. The second statement, used for the index \(n-i\), says
	\(\sigma_{n-i}\Delta=\Delta\sigma_i\). Substitute: \(\sigma_{n-i}\sigma_{n-i}Y=\sigma_{n-i}Y\sigma_i\). Cancel
	\(\sigma_{n-i}\) on the left: \(\sigma_{n-i}Y=Y\sigma_i\), that is, \(\Delta=Y\sigma_i\). So
	\(\Delta\succcurlyeq\sigma_i\).
</p>

<p>
	<strong>\(\Delta^2\) commutes with everything positive.</strong> Push a generator through two half twists:
	\(\sigma_i\Delta^2=\Delta\sigma_{n-i}\Delta=\Delta\Delta\sigma_{n-(n-i)}=\Delta^2\sigma_i\). The reflection happens
	twice and undoes itself. A positive braid is a product of generators, so \(\Delta^2\) commutes with it, letter by
	letter. In the picture, \(\Delta^2\) is the <em>full twist</em>: the bottom of the braid has been turned a whole
	turn, so every strand ends where it started, and anything placed above it can be slid down through it unchanged.
</p>

<p>
	<strong>Every positive braid divides a power of \(\Delta\).</strong> We show \(a\preccurlyeq\Delta^{|a|}\) by
	induction on the length. For \(a=1\) take \(m=0\). Otherwise write \(a=\sigma_ia'\), and suppose
	\(a'\preccurlyeq\Delta^{m'}\), say \(\Delta^{m'}=a'c\). Then
</p>
\[ a\preccurlyeq \sigma_i a'c=\sigma_i\Delta^{m'}=\Delta^{m'}\sigma_{j}\preccurlyeq\Delta^{m'}\Delta=\Delta^{m'+1}, \]
<p>
	where \(j\) is \(i\) or \(n-i\) according as \(m'\) is even or odd (each \(\Delta\) the crossing passes through
	reflects it once), and the last step uses \(\sigma_j\preccurlyeq\Delta\) and left invariance. The suffix version is
	the mirror image.
</p>

<h2 id="fractions">From the monoid to the group</h2>

<Src p="43" sec="§4">
	<p>
		This has important implications. As every two elements in \(B_n^+\) have a common multiple (some power of
		\(\Delta\)), and \(B_n^+\) is cancellative, Ore’s condition <PRef n={65} /> says that \(B_n^+\) embeds in its
		group of fractions.
	</p>
</Src>

<p>
	Two familiar examples explain the words. The monoid \((\mathbb N,+)\) sits inside the group \((\mathbb Z,+)\), and
	every integer is a difference \(a-b\) of natural numbers. The monoid \((\mathbb Z_{>0},\times)\) sits inside the
	group \((\mathbb Q_{>0},\times)\), and every positive rational is a quotient \(a/b\) of whole numbers. In each case
	the bigger group is the <em>group of fractions</em> of the monoid: the smallest group in which every element of the
	monoid gets an inverse.
</p>

<p>
	A <em>non</em>-example shows what can go wrong. In the monoid with generators \(a,b,c\) and the single relation
	\(ab=ac\), the elements \(b\) and \(c\) are different (no rewriting applies to a word of length 1). But in any group
	where \(ab=ac\) we can cancel \(a\) and get \(b=c\). So the map from this monoid to a group always identifies \(b\)
	with \(c\): the monoid does not embed. Cancellation is necessary. Ore’s theorem says that for a monoid in which any
	two elements also have a common multiple, it is enough. Then the monoid embeds, and every element of the group of
	fractions can be written as a single fraction \(a^{-1}b\) with \(a\) and \(b\) in the monoid. (Ore proved this for
	rings in 1931; the monoid version is proved the same way.) In \(B_n^+\) the common multiple can always be taken to
	be a power of \(\Delta\), so every braid has the form \(\Delta^{-m}b\) with \(b\) positive. Section 4.1 below makes
	this concrete.
</p>

<Src p="43" sec="§4">
	<p>
		This group of fractions, due to presentation (3.1) is precisely \(B_n\). Therefore, \(B_n^+\) is not only an
		algebraically defined monoid, but it can be considered as the subset of \(B_n\) formed by the braids which can
		be expressed as words involving positive powers of the generators. These are called <em>positive</em> braids,
		and \(B_n^+\) is called the monoid of positive braids.
	</p>
</Src>

<p>
	The group of fractions of a monoid given by a presentation is the group given by the same presentation: you make
	the generators invertible and impose the same relations. Since (3.1) presents both \(B_n^+\) and \(B_n\), the group of
	fractions of \(B_n^+\) is \(B_n\). Now spell out what “embeds” means here, because it is a theorem about braids,
	not about words:
</p>

<KeyIdea title="Garside’s embedding theorem, concretely">
	<p>
		If two positive words represent the same braid, then one can be rewritten into the other using only the
		positive relations, without ever inserting a pair \(\sigma_i\sigma_i^{-1}\).
	</p>
</KeyIdea>

<p>
	So for positive braids we may stop distinguishing between equality in \(B_n^+\) and equality in \(B_n\), and the
	prefix order, gcds, lcms and \(\Delta\) all live inside the braid group. That is what lets section 4 prove theorems
	about all braids.
</p>

<Src p="43" sec="§4">
	<p>
		One remark: The partial order \(\preccurlyeq\) should not be confused with Dehornoy’s ordering (which is a total
		order). Nor should the monoid of positive braids \(B_n^+\) be confused with the semigroup \(P\) of positive
		elements in Dehornoy’s setting.
	</p>
</Src>

<p>
	Dehornoy’s ordering is the subject of the paper’s section 2.3 and of the notes on
	<a href={href('/braids/torsion-free/')}>Birman and Brendle’s Theorem 20</a>. It is a <em>total</em> order, so any two
	braids are comparable, and its positive elements \(P\) are the braids with a word in which the generator of lowest
	index appears only with positive exponents. That is a much bigger set than \(B_n^+\): for example
	\(\sigma_1\sigma_2^{-1}\) belongs to \(P\) (the lowest generator present, \(\sigma_1\), appears only positively)
	although it is not a positive braid in Garside’s sense. Two different orders, two different meanings of
	“positive”.
</p>

<Src p="43" sec="§4">
	<p>
		The above properties imply that the partial order \(\preccurlyeq\) (respectively \(\succcurlyeq\)) can be extended
		to \(B_n\) in the following way: \(a\preccurlyeq b\) (resp. \(b\succcurlyeq a\)) if and only if \(ac=b\) (resp.
		\(b=ca\)) for some \(c\in B_n^+\). This gives a partial order which is invariant under left-multiplication (resp.
		right-multiplication), and which admits unique least common multiples and greatest common divisors.
	</p>
</Src>

<p>
	Now \(a\) and \(b\) are arbitrary braids, and \(a\preccurlyeq b\) means \(a^{-1}b\) is a positive braid. For example
	\(\sigma_1^{-1}\preccurlyeq1\), because \(\sigma_1^{-1}\cdot\sigma_1=1\) and \(\sigma_1\) is positive; and
	\(1\preccurlyeq\sigma_1\). The extended order is still a partial order (antisymmetry: if \(ac=b\) and \(bc'=a\) with
	\(c,c'\) positive, then \(cc'=1\), and the exponent sum forces \(c=c'=1\)) and still invariant under left
	multiplication.
</p>

<p>
	Gcds and lcms carry over too, and the reason is worth seeing because Part 3 depends on it. Given braids \(a\) and
	\(b\), choose \(m\) so large that \(\Delta^{2m}a\) and \(\Delta^{2m}b\) are both positive (each is a quotient
	\(\Delta^{-k}\cdot\text{positive}\), and \(\Delta^{2m}\) with \(2m\ge k\) clears the denominator, using that
	\(\Delta^2\) commutes with everything). Then set
</p>
\[ a\wedge b=\Delta^{-2m}\bigl(\Delta^{2m}a\wedge\Delta^{2m}b\bigr). \]
<p>
	Left invariance of the order makes this independent of the choice of \(m\) and shows it has the defining property.
	The upshot: <strong>in the whole braid group, any two elements, and hence any finite set of elements, have a gcd
	and an lcm, and multiplying on the left distributes over them:</strong> \(x(a\wedge b)=xa\wedge xb\). Part 3 proves
	that braids have no torsion with exactly this.
</p>

<Src p="43" sec="§4">
	<p>This structure allows to show lots of good properties of braid groups, as we will now see.</p>
</Src>

<h2 id="word-problem">The word problem</h2>

<Src p="43" sec="§4.1">
	<p>
		Garside gave a new solution to the word problem in braid groups in the following way. Recall that for every
		\(i=1,\dots,n-1\) one has \(\sigma_i\preccurlyeq\Delta\), that is, \(\Delta=\sigma_iX_i\) for some
		\(X_i\in B_n^+\). Given a braid written as a word in \(\sigma_1,\dots,\sigma_{n-1}\) and their inverses, one can
		replace each appearance of \(\sigma_i^{-1}\) by \(X_i\Delta^{-1}\).
	</p>
</Src>

<p>
	The word problem is a genuine problem: there are finitely presented groups for which no algorithm can decide
	whether a word represents the identity (a theorem of Novikov and Boone from the 1950s). For braids the answer is
	yes, and Garside’s method is this.
</p>

<p>
	\(X_i\) is “the rest of \(\Delta\) after \(\sigma_i\)”: \(X_i=\sigma_i^{-1}\Delta\), a positive braid of length
	\(n(n-1)/2-1\). From \(\Delta=\sigma_iX_i\) we get \(\sigma_i^{-1}=X_i\Delta^{-1}\), by multiplying on the left by
	\(\sigma_i^{-1}\) and on the right by \(\Delta^{-1}\). This trades each negative letter for a positive word followed
	by one negative \(\Delta\). In \(B_3\), with \(\Delta=\sigma_1\sigma_2\sigma_1=\sigma_2\sigma_1\sigma_2\):
</p>
\[ X_1=\sigma_2\sigma_1,\qquad X_2=\sigma_1\sigma_2,\qquad \sigma_1^{-1}=\sigma_2\sigma_1\Delta^{-1},\qquad \sigma_2^{-1}=\sigma_1\sigma_2\Delta^{-1}. \]

<Src p="43–44" sec="§4.1">
	<p>
		Conjugating a positive braid with \(\Delta^{-1}\) gives a positive braid, so we can move all appearances of
		\(\Delta^{-1}\) to the left. This shows that every braid can be written as \(\Delta^pA\), for some
		\(p\in\mathbb Z\) and some \(A\in B_n^+\).
	</p>
</Src>

<p>
	To move \(\Delta^{-1}\) leftwards past a positive braid \(P\), write \(P\Delta^{-1}=\Delta^{-1}(\Delta P\Delta^{-1})\).
	The braid \(\Delta P\Delta^{-1}\) is \(P\) with every letter \(\sigma_j\) renumbered \(\sigma_{n-j}\) (this is
	\(\tau\) again, since \(\tau\) undone is \(\tau\) itself). So a \(\Delta^{-1}\) moving one step left
	<em>flips</em> the positive piece it jumps over. Do this for every \(\Delta^{-1}\) and they all collect at the front.
</p>

<Example title="σ₁σ₂⁻¹ in B₃">
	<p>Replace \(\sigma_2^{-1}\) by \(X_2\Delta^{-1}=\sigma_1\sigma_2\Delta^{-1}\), then move \(\Delta^{-1}\) to the front, flipping what it passes:</p>
	\[ \sigma_1\sigma_2^{-1}=\sigma_1\,\sigma_1\sigma_2\,\Delta^{-1}=\Delta^{-1}\,\tau(\sigma_1\sigma_1\sigma_2)=\Delta^{-1}\,\sigma_2\sigma_2\sigma_1. \]
	<p>So \(p=-1\) and \(A=\sigma_2^2\sigma_1\).</p>
</Example>

<Src p="44" sec="§4.1">
	<p>
		Moreover, if \(\Delta\preccurlyeq A\), we can replace \(\Delta^p\) by \(\Delta^{p+1}\) and \(A\) by
		\(\Delta^{-1}A\). This decreases the length of \(A\), so it can only be made a finite number of times.
		Therefore, every braid can be written, <em>in a unique way</em>, as \(\Delta^pA\), where \(p\in\mathbb Z\),
		\(A\in B_n^+\) and \(\Delta\not\preccurlyeq A\).
	</p>
</Src>

<p>
	If \(\Delta\preccurlyeq A\), then \(A=\Delta A'\) with \(A'\) positive and shorter, so we can move one \(\Delta\)
	into the power. In the example, \(A=\sigma_2^2\sigma_1\) has length 3, the same as \(\Delta\), and is not
	\(\Delta\) (its only word is \(\sigma_2\sigma_2\sigma_1\)), so \(\Delta\not\preccurlyeq A\) and we are done:
	\(\sigma_1\sigma_2^{-1}=\Delta^{-1}\sigma_2^2\sigma_1\).
</p>

<p>
	Existence is now clear. Uniqueness is where the embedding theorem earns its keep, so here is the argument. Suppose
	\(\Delta^pA=\Delta^qB\) with both \(A,B\) positive and neither divisible by \(\Delta\), and say \(p\le q\). Then
	\(A=\Delta^{q-p}B\) in \(B_n\). If \(q>p\) this says \(\Delta\preccurlyeq A\), which is excluded. So \(p=q\) and
	\(A=B\) as braids, and by the embedding theorem, \(A=B\) in \(B_n^+\).
</p>

<Src p="44" sec="§4.1">
	<p>
		This <em>normal form</em> allows to solve the word problem, since one can enumerate all positive words
		representing the positive braid \(A\), by iteratively applying the braid relations in every possible way. This
		was the solution given by Garside. It is not quite satisfactory, since it gives a highly inefficient algorithm.
	</p>
</Src>

<p>
	Here is the algorithm in full. Given a word \(w\): convert it to \(\Delta^pA\) as above. To decide whether
	\(\Delta\preccurlyeq A\), list every word in the class of \(A\) (finitely many, all of the same length) and check
	whether any of them begins with a word for \(\Delta\). Strip off \(\Delta\)’s until none does. Then \(w\) represents
	the identity if and only if \(p=0\) and \(A\) is the empty word; and two words are equal if and only if their
	normal forms have the same \(p\) and the same class of \(A\).
</p>

<p>
	The cost is in the listing. Classes grow quickly: \(\Delta\) alone has 2 words in \(B_3^+\), 16 in \(B_4^+\) and 768
	in \(B_5^+\), and the count grows faster than exponentially with \(n\). (These are the numbers of ways of sorting
	\(n\) items by swapping neighbours with as few swaps as possible, counted by R. Stanley in 1984.) A long braid
	word can have astronomically many positive words.
</p>

<h2 id="left-normal-form">The left normal form</h2>

<Src p="44" sec="§4.1">
	<p>
		Elrifai and Morton <PRef n={30} /> (see also the work by Thurston <PRef n={31} />) improved this by defining the
		<em>left normal form</em> of a braid. One just needs to take the decomposition \(\Delta^pA\) as above, and then
		define \(a_1=A\wedge\Delta\) and, by recurrence, \(a_i=(a_{i-1}^{-1}\cdots a_1^{-1}A)\wedge\Delta\).
	</p>
</Src>

<p>
	This is a <em>greedy</em> procedure. The first factor \(a_1\) is the biggest piece of \(A\), read from the top, that
	is still a prefix of \(\Delta\). Remove it: \(a_1^{-1}A\) is what is left of \(A\) below \(a_1\). The second factor is
	the biggest prefix of \(\Delta\) in what is left, and so on until nothing is left. Each step uses a gcd, which
	exists by Garside’s theorem, and each factor is non-trivial as long as something is left (every non-trivial
	positive braid starts with some \(\sigma_i\), and \(\sigma_i\preccurlyeq\Delta\)), so the process stops after at most
	\(|A|\) steps.
</p>

<Example title="Finishing σ₁σ₂⁻¹">
	<p>
		We had \(A=\sigma_2\sigma_2\sigma_1\). Its prefixes are \(1,\ \sigma_2,\ \sigma_2^2,\ \sigma_2^2\sigma_1\). Which of
		them are prefixes of \(\Delta\)? Not \(\sigma_2^2\): in it, the same two strands cross twice, and in \(\Delta\)
		every pair crosses only once (the full characterisation is just below). So \(a_1=A\wedge\Delta=\sigma_2\). What is
		left is \(\sigma_2\sigma_1\), which is a prefix of \(\Delta=\sigma_2\sigma_1\sigma_2\), so \(a_2=\sigma_2\sigma_1\)
		and we stop:
	</p>
	\[ \sigma_1\sigma_2^{-1}=\Delta^{-1}\cdot\sigma_2\cdot\sigma_2\sigma_1. \]
</Example>

<Src p="44" sec="§4.1">
	<p>In this way, every braid is written in a unique way as:</p>
	\[ \Delta^pa_1\cdots a_r, \]
	<p>
		where \(a_i\) is a positive proper prefix of \(\Delta\), that is \(1\prec a_i\prec\Delta\), and also
		\((a_ia_{i+1})\wedge\Delta=a_i\), for \(i=1,\dots,r\). This is called the left normal form of the braid.
	</p>
</Src>

<p>
	The symbol \(\prec\) is the strict version of \(\preccurlyeq\): prefix and not equal. So each factor is neither
	trivial nor all of \(\Delta\). (It cannot be \(\Delta\), since a factor equal to \(\Delta\) would have been absorbed
	into \(\Delta^p\).) The last condition should read “for \(i=1,\dots,r-1\)”, since there is no \(a_{r+1}\); it says
	each pair of neighbouring factors is <em>left-weighted</em>: \(a_i\) is already as large as it can be, and cannot
	take anything from \(a_{i+1}\). This pairwise condition is exactly what the greedy procedure produces, and
	conversely any sequence of proper simple factors satisfying it is the greedy one, which is where uniqueness comes
	from.
</p>

<Src p="44" sec="§4.1">
	<p>
		Positive prefixes of \(\Delta\) are called <em>simple elements</em> or <em>permutation braids</em>. Hence the
		normal form of a braid is a unique decomposition as a product of a power of \(\Delta\) and a sequence of proper
		simple elements.
	</p>
</Src>

<p>
	The second name says what simple elements are. In \(\Delta\) every pair of strands crosses exactly once, and a
	prefix of \(\Delta\) is an initial stage of that braid, so in a simple element every pair of strands crosses
	<em>at most</em> once, always with the strand moving left on top. Conversely, given any permutation, draw each strand
	as a straight line from its start to its end, with the strand moving left on top at every crossing: you get a
	simple element, and it is the only one with that permutation. So:
</p>

<KeyIdea title="Simple elements are permutations">
	<p>
		The simple elements of \(B_n^+\) correspond one-to-one with the permutations in \(\Sigma_n\); there are \(n!\) of
		them. A simple element is determined by where its strands end, its length is the number of pairs of strands that
		cross (the number of <em>inversions</em> of the permutation), and \(\sigma_i\) is a prefix of it exactly when the
		strands starting in positions \(i\) and \(i+1\) cross.
	</p>
</KeyIdea>

<p>
	This is what makes the normal form computable. Gcds of simple elements, and the test for left-weightedness, become
	finite computations on permutations. El-Rifai and Morton gave the test a neat form: a pair \(a_i,a_{i+1}\) is
	left-weighted exactly when every \(\sigma_j\) that can start \(a_{i+1}\) can also end \(a_i\). (If \(a_{i+1}\) started
	with a crossing \(\sigma_j\) that cannot end \(a_i\), then the two strands it crosses have not yet crossed in
	\(a_i\), so \(a_i\sigma_j\) would still be simple and the greedy step would have taken \(\sigma_j\) into \(a_i\).) In
	the example, \(\sigma_2\sigma_1\) can start only with \(\sigma_2\), and \(\sigma_2\) ends \(a_1=\sigma_2\), so the pair
	is left-weighted.
</p>

<p>
	Figure B2.4 runs the whole procedure on a word of your choice: Garside’s conversion to \(\Delta^pA\), then the greedy
	factorisation.
</p>

<Figure num="B2.4" hint="Pick or build a word · step through the procedure">
	<NormalFormMachine />
	{#snippet caption()}Garside’s procedure and the left normal form. Each \(\sigma_i^{-1}\) becomes \(X_i\Delta^{-1}\);
		the \(\Delta^{-1}\)’s move to the front, flipping what they pass; whole \(\Delta\)’s are pulled out; and the rest is
		cut greedily into simple factors, each as large as it can be.{/snippet}
</Figure>

<p>
	Try \(\sigma_1^{-1}\) in \(B_3\): the machine gives \(\Delta^{-1}\sigma_1\sigma_2\), one negative power of \(\Delta\)
	and one simple factor. Check it by hand: \(\Delta^{-1}\sigma_1\sigma_2=\sigma_1^{-1}\sigma_2^{-1}\sigma_1^{-1}\sigma_1\sigma_2=\sigma_1^{-1}\).
	Then try the full twist \(\Delta^2\), whose normal form is just \(\Delta^2\) with no factors at all, and a long
	random word, to see how short the normal form is compared with the input.
</p>

<Src p="44" sec="§4.1">
	<p>
		Thurston <PRef n={31} /> showed that this normal form can be computed in time \(O(l^2n\log n)\) if the input braid
		in \(B_n\) is given as a word with \(l\) letters.
	</p>
</Src>

<p>
	The notation \(O(l^2n\log n)\) (“big O”) means the number of elementary steps is at most a constant times
	\(l^2n\log n\). The important part is \(l^2\): doubling the length of the word roughly quadruples the work. Compare
	Garside’s listing of all words, whose cost can grow exponentially with \(l\). With a fast normal form, the word
	problem is easy: two words represent the same braid exactly when their left normal forms are identical. The normal
	form is also the starting point for every algorithm in <a href={part3}>Part 3</a>.
</p>

<h2 id="exercises">Exercises</h2>

<Exercise level={1} title="Prefixes by hand">
	<p>
		In \(B_3^+\): is \(\sigma_2\) a prefix of \(\sigma_1\sigma_2\sigma_1\sigma_1\)? Is \(\sigma_1\sigma_1\) a prefix of
		\(\sigma_1\sigma_2\sigma_1\sigma_1\)?
	</p>
	{#snippet hint()}List the words of the element. The braid relation can be applied wherever three consecutive letters
		read \(\sigma_1\sigma_2\sigma_1\) or \(\sigma_2\sigma_1\sigma_2\).{/snippet}
	{#snippet solution()}
		<p>
			The class of \(\sigma_1\sigma_2\sigma_1\sigma_1\) is \(\{\sigma_1\sigma_2\sigma_1\sigma_1,\ \sigma_2\sigma_1\sigma_2\sigma_1,\
			\sigma_2\sigma_2\sigma_1\sigma_2\}\): the braid relation turns the first three letters into
			\(\sigma_2\sigma_1\sigma_2\), and then the last three letters \(\sigma_1\sigma_2\sigma_1\) of
			\(\sigma_2\sigma_1\sigma_2\sigma_1\) into \(\sigma_2\sigma_1\sigma_2\). No other relation applies anywhere. So
			\(\sigma_2\) is a prefix (use the second or third word). And \(\sigma_1\sigma_1\) is not a prefix: the only word
			starting with \(\sigma_1\) continues with \(\sigma_2\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={1} title="Δ in B₄">
	<p>
		Write \(\Delta\) in \(B_4\), give its length and its permutation, and find words for it beginning with
		\(\sigma_2\) and with \(\sigma_3\).
	</p>
	{#snippet hint()}Use the far commutation \(\sigma_1\sigma_3=\sigma_3\sigma_1\) and the braid relations to move a
		\(\sigma_3\) or a \(\sigma_2\) to the front of \(\sigma_1\sigma_2\sigma_1\sigma_3\sigma_2\sigma_1\).{/snippet}
	{#snippet solution()}
		<p>
			\(\Delta=\sigma_1\sigma_2\sigma_1\sigma_3\sigma_2\sigma_1\), length \(6\), permutation
			\(1\mapsto4,\ 2\mapsto3,\ 3\mapsto2,\ 4\mapsto1\). Starting with \(\sigma_2\): rewrite the first three letters,
			\(\sigma_2\sigma_1\sigma_2\sigma_3\sigma_2\sigma_1\). Starting with \(\sigma_3\): rewrite
			\(\sigma_1\sigma_2\sigma_1\sigma_3\sigma_2\sigma_1\to\sigma_1\sigma_2\sigma_3\sigma_1\sigma_2\sigma_1\) (commute
			\(\sigma_1\sigma_3\)) \(\to\sigma_1\sigma_2\sigma_3\sigma_2\sigma_1\sigma_2\) (braid move on the last three)
			\(\to\sigma_1\sigma_3\sigma_2\sigma_3\sigma_1\sigma_2\) (braid move on \(\sigma_2\sigma_3\sigma_2\))
			\(\to\sigma_3\sigma_1\sigma_2\sigma_3\sigma_1\sigma_2\) (commute the first two). Another word starting with
			\(\sigma_3\) is \(\tau(\Delta)=\sigma_3\sigma_2\sigma_3\sigma_1\sigma_2\sigma_3\), which equals \(\Delta\) because
			\(\tau(\Delta)=\Delta^{-1}\Delta\Delta=\Delta\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Normal forms in B₃">
	<p>
		Find the left normal forms of \(\sigma_2^{-1}\), of \(\sigma_1^{-1}\sigma_2^{-1}\), and of
		\(\sigma_1\sigma_2\sigma_2\sigma_1\) in \(B_3\). Check one of them with Figure B2.4.
	</p>
	{#snippet hint()}For a positive braid \(p=0\) unless \(\Delta\) is a prefix. For the inverses, use
		\(\sigma_2^{-1}=\sigma_1\sigma_2\Delta^{-1}\) and \(\sigma_1^{-1}=\sigma_2\sigma_1\Delta^{-1}\).{/snippet}
	{#snippet solution()}
		<p>
			\(\sigma_2^{-1}=\sigma_1\sigma_2\Delta^{-1}=\Delta^{-1}\sigma_2\sigma_1\), already in normal form (one simple
			factor). Next, \(\sigma_1^{-1}\sigma_2^{-1}=\sigma_2\sigma_1\Delta^{-1}\sigma_1\sigma_2\Delta^{-1}\). Move the
			first \(\Delta^{-1}\) to the front: \(\Delta^{-1}\sigma_1\sigma_2\sigma_1\sigma_2\Delta^{-1}\); then the second,
			flipping everything before it: \(\Delta^{-2}\sigma_2\sigma_1\sigma_2\sigma_1\). Now
			\(\sigma_2\sigma_1\sigma_2\sigma_1=\Delta\sigma_1\), so one \(\Delta\) comes out: \(\Delta^{-1}\sigma_1\). (Check:
			\(\Delta^{-1}\sigma_1=\sigma_1^{-1}\sigma_2^{-1}\sigma_1^{-1}\sigma_1=\sigma_1^{-1}\sigma_2^{-1}\).) Finally
			\(\sigma_1\sigma_2\sigma_2\sigma_1\) is positive and its only word is itself (no relation applies), so
			\(\Delta\) is not a prefix. Greedy: \(a_1=\sigma_1\sigma_2\) (the next letter would make two strands cross
			twice), then \(a_2=\sigma_2\sigma_1\). Normal form \(\sigma_1\sigma_2\cdot\sigma_2\sigma_1\), with \(p=0\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="The lcm of a finite set">
	<p>
		Show that in \(B_n^+\), if every two elements have an lcm, then every <em>finite set</em> of elements has an lcm,
		and that \(a\wedge b\) is the lcm of the set of common prefixes of \(a\) and \(b\).
	</p>
	{#snippet hint()}For the first part, \((a\vee b)\vee c\) is a common multiple of \(a,b,c\); show it divides every
		other one.{/snippet}
	{#snippet solution()}
		<p>
			If \(m'\) is a common multiple of \(a,b,c\), then \(a\vee b\preccurlyeq m'\) (as \(m'\) is a common multiple of
			\(a,b\)) and \(c\preccurlyeq m'\), so \((a\vee b)\vee c\preccurlyeq m'\). Induction on the size handles any
			finite set. For the second part: the common prefixes of \(a\) and \(b\) form a finite set containing \(1\);
			their lcm \(d\) is a prefix of \(a\) because \(a\) is a common multiple of all of them, and likewise of \(b\);
			and every common prefix is a prefix of \(d\) by definition of an lcm. So \(d=a\wedge b\).
		</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="A monoid without lcms">
	<p>
		Let \(M\) be the monoid with generators \(a,b,c,d\) and relations \(ac=bd\), \(ad=bc\). Show that \(a\) and \(b\)
		have common multiples but no least common multiple. Then show that in the group with the same presentation, the
		element \(cd^{-1}\) has order exactly 2.
	</p>
	{#snippet hint()}Both relations are homogeneous, so length is well defined. Which elements of length 2 are
		multiples of both \(a\) and \(b\)? For the order, compare \(a^{-1}b\) computed from each relation, and find a
		homomorphism to \(\mathbb Z/2\).{/snippet}
	{#snippet solution()}
		<p>
			The classes of words of length 2 that start with \(a\) or \(b\) are \(\{ac,bd\}\), \(\{ad,bc\}\), and the
			singletons \(\{aa\},\{ab\},\{ba\},\{bb\}\). So \(a\) and \(b\) have exactly two common multiples of length 2,
			namely \(ac\) and \(ad\), and none of length 1. An lcm would be a prefix of \(ac\), so of length at most 2, and a
			common multiple, so of length at least 2; a prefix of \(ac\) of length 2 is \(ac\) itself. Likewise it would be
			\(ad\). But \(ac\neq ad\). So there is no lcm.
		</p>
		<p>
			In the group, \(ac=bd\) gives \(a^{-1}b=cd^{-1}\) and \(ad=bc\) gives \(a^{-1}b=dc^{-1}\). So
			\(cd^{-1}=dc^{-1}=(cd^{-1})^{-1}\), that is \((cd^{-1})^2=1\). To see that \(cd^{-1}\neq1\), send \(a,c\mapsto0\)
			and \(b,d\mapsto1\) in \(\mathbb Z/2\): both relations hold (\(0+0=1+1\) and \(0+1=1+0\)), and \(cd^{-1}\mapsto1\neq0\).
			So this group has an element of order 2. Part 3 shows that braid groups have no elements of finite order other
			than \(1\), and the proof there uses gcds, which is exactly what \(M\) lacks.
		</p>
	{/snippet}
</Exercise>

<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>
			The relations (3.1) involve no inverses, so they define a monoid \(B_n^+\) of positive words. Its elements have
			a well-defined length, and the only invertible element is \(1\).
		</li>
		<li>
			\(a\preccurlyeq b\) (prefix) means \(b=ac\) with \(c\) positive; it is a partial order, invariant under left
			multiplication, and the analogue of divisibility. The suffix order \(\succcurlyeq\) is its mirror image.
		</li>
		<li>
			Garside: \(B_n^+\) is cancellative, \(\sigma_i\vee\sigma_j\) is \(\sigma_i\sigma_j\) or
			\(\sigma_i\sigma_j\sigma_i\), and so every two positive braids have a gcd \(\wedge\) and an lcm \(\vee\).
		</li>
		<li>
			The half twist \(\Delta=\sigma_1(\sigma_2\sigma_1)\cdots(\sigma_{n-1}\cdots\sigma_1)\) is the lcm of the
			generators; \(\sigma_i\Delta=\Delta\sigma_{n-i}\); \(\Delta^2\) is central; every positive braid divides a power
			of \(\Delta\).
		</li>
		<li>
			Hence (Ore) \(B_n^+\) embeds in \(B_n\): positive words equal as braids are equal by positive relations alone.
			The order, gcds and lcms extend to all of \(B_n\), and left multiplication distributes over them.
		</li>
		<li>
			Every braid is uniquely \(\Delta^pA\) with \(A\) positive and \(\Delta\not\preccurlyeq A\), and uniquely
			\(\Delta^pa_1\cdots a_r\) with proper simple factors, each pair left-weighted: the left normal form. Simple
			elements are permutation braids, \(n!\) of them.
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
			note: 'The paper these notes read. Section 4 is pp. 41–47; sections 1–3 give the definitions and three other proofs that braid groups are torsion-free.',
			kind: 'notes',
			free: true
		},
		{
			title: 'The braid group and other groups',
			author: 'F. A. Garside',
			url: 'https://doi.org/10.1093/qmath/20.1.235',
			note: 'The 1969 paper where it all starts: the positive monoid, the half twist, and the solutions of the word and conjugacy problems.',
			kind: 'paper'
		},
		{
			title: 'Braid Groups',
			author: 'Christian Kassel and Vladimir Turaev',
			url: 'https://doi.org/10.1007/978-0-387-68548-9',
			note: 'Graduate Texts in Mathematics 247. Its chapter on Garside monoids develops the theory carefully, with complete proofs of the lcm and cancellation results only sketched here.',
			kind: 'book'
		},
		{
			title: 'Algorithms for positive braids',
			author: 'E. A. El-Rifai and H. R. Morton',
			url: 'https://doi.org/10.1093/qmath/45.4.479',
			note: 'The left normal form and the starting and finishing sets used to test left-weightedness.',
			kind: 'paper'
		}
	]}
/>

<PaperRefs nums={[6, 16, 23, 26, 28, 30, 31, 37, 54, 65]} />
