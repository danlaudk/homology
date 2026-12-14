<script lang="ts">
	// Reading notes, part 1: the definitions from §1–1.5 (not 1.4) and (3.1) of
	// González-Meneses, "Basic results on braid groups", that §4 relies on.
	import Figure from '$lib/components/prose/Figure.svelte';
	import Recap from '$lib/components/prose/Recap.svelte';
	import Definition from '$lib/components/prose/Definition.svelte';
	import Example from '$lib/components/prose/Example.svelte';
	import Warning from '$lib/components/prose/Warning.svelte';
	import Remark from '$lib/components/prose/Remark.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import Term from '$lib/components/prose/Term.svelte';
	import { href } from '$lib/util/paths';
	import Src from '$lib/figures/braids/garside/Src.svelte';
	import PRef from '$lib/figures/braids/garside/PRef.svelte';
	import PaperRefs from '$lib/figures/braids/garside/PaperRefs.svelte';
	import MotionToStrands from '$lib/figures/braids/garside/MotionToStrands.svelte';
	import StackingInverse from '$lib/figures/braids/garside/StackingInverse.svelte';
	import Generators from '$lib/figures/braids/garside/Generators.svelte';
	import Relations from '$lib/figures/braids/garside/Relations.svelte';
	import Workbench from '$lib/figures/braids/garside/Workbench.svelte';
</script>

<p class="lead">
	Section 4 of González-Meneses’ notes is about the arithmetic hidden inside the braid group \(B_n\). Before we
	can read it we need four things from the first pages of the paper: what a braid is, how two braids are
	multiplied, the generators \(\sigma_1,\dots,\sigma_{n-1}\), and Artin’s presentation (3.1), which lists the
	relations between the generators. This page quotes those passages and explains them. It is deliberately light
	on topology: the paper defines braids through fundamental groups, but everything section 4 does can be seen in
	pictures of strands and done with words in the generators.
</p>

<p>
	The quoted passages are set in shaded boxes, exactly as printed, with the page of the paper they come from.
	Everything outside the boxes is commentary. Citations such as <PRef n={2} /> are the paper’s own; they link to
	its reference list at the bottom of the page.
</p>

<h2 id="what-is-a-braid">What is a braid?</h2>

<Src p="16–17" sec="§1">
	<p>
		The term <em>braid group</em> was used for the first time by Emil Artin in 1925 <PRef n={2} />, although
		probably these groups were considered for the first time by Hurwitz in 1891 <PRef n={48} /> as what in modern
		terminology would be called fundamental groups of configuration spaces of \(n\) points in the complex plane (or
		in a Riemann surface). Magnus in 1934 <PRef n={57} /> considered the same group from the point of view of
		mapping classes. Markoff <PRef n={62} /> gave a completely algebraic approach. All these points of view were
		already known to define the same group by that time (see Zariski <PRef n={70} />).
	</p>
</Src>

<p>
	The paragraph tells you that one group has been met from four directions: as a group of <em>motions</em> of
	points (Hurwitz), as a group of <em>pictures</em> of strands (Artin), as a group of <em>symmetries</em> of a
	punctured disc (Magnus), and as a group given purely by <em>symbols and rules</em> (Markoff). We need only the
	first two, as motivation, and the last, as the working definition. Section 4 is entirely algebraic: it never
	looks at a motion or a disc, only at words in the generators and at the rules for rewriting them.
</p>

<Src p="17" sec="§1.1">
	<p>
		Let us start with the first definition. Consider the <em>configuration space</em> of \(n\) ordered distinct points
		in the complex plane \(\mathbb C\). That is,
	</p>
	\[ M_n = \{(z_1,\dots,z_n)\in\mathbb C^n;\ z_i\neq z_j,\ \forall i\neq j\}. \]
</Src>

<p>
	Read the formula aloud: \(M_n\) is the set of all \(n\)-tuples \((z_1,\dots,z_n)\) of complex numbers such that
	\(z_i\) is different from \(z_j\) whenever \(i\) is different from \(j\). Think of the complex plane \(\mathbb C\)
	simply as a flat table, and of \(z_1,\dots,z_n\) as the positions of \(n\) marbles labelled \(1,\dots,n\). One point
	of \(M_n\) is one <em>snapshot</em> of the table: where each marble is. The condition \(z_i\neq z_j\) says that two
	marbles never sit on the same spot.
</p>

<Src p="17" sec="§1.1">
	<p>
		Notice that this is a connected space of real dimension \(2n\). Actually it is the complement of a family of
		hyperplanes in \(\mathbb C^n\): Namely, if we define the hyperplane \(H_{ij}=\{z_i=z_j\}\in\mathbb C^n\) for
		\(1\le i<j\le n\), then \(M_n=\mathbb C^n\backslash\mathcal D\), where
	</p>
	\[ \mathcal D=\bigcup_{1\le i<j\le n} H_{ij}. \]
	<p>
		This union of hyperplanes \(\mathcal D\) is usually called the <em>braid arrangement</em> <PRef n={66} />, or the
		<em>big diagonal</em>.
	</p>
</Src>

<p>
	Each marble has two real coordinates, so a snapshot of \(n\) marbles is described by \(2n\) real numbers: that is
	the “real dimension \(2n\)”. The set \(H_{ij}\) collects the forbidden snapshots in which marbles \(i\) and \(j\)
	collide (the paper writes \(\in\) where \(\subset\) is meant: \(H_{ij}\) is a subset of \(\mathbb C^n\)). The
	configuration space is everything that is left once all the collisions \(\mathcal D\) are removed. “Connected”
	means that any snapshot can be moved continuously to any other without a collision, which is believable on a
	table: in a plane, marbles can always steer around each other.
</p>

<Src p="17" sec="§1.1">
	<p>
		It is not a good idea to try to visualize the configuration space \(M_n\) in \(2n\) dimensions. Instead, one
		just needs to consider \(n\) distinct points in \(\mathbb C\), which are given in order. That is,
		\((z_1,z_2,z_3,\dots,z_n)\) and \((z_2,z_1,z_3\dots,z_n)\) represent the same set of points in \(\mathbb C\), but
		they are two distinct points in \(M_n\).
	</p>
	<p>
		<strong>Definition 1.1.</strong> The pure braid group on \(n\) strands, \(PB_n\), is the fundamental group of
		\(M_n\).
	</p>
	\[ PB_n=\pi_1(M_n). \]
</Src>

<p>
	Here is everything you need to know about the
	<Term t="fundamental-group">fundamental group</Term> \(\pi_1\) (read “pi-one”) for these notes; the book’s
	<Ref to="topology/homotopy" /> has the full story. Fix a starting snapshot, the <em>base point</em>. A
	<em>loop</em> is a continuous motion of the marbles that starts and ends at the base point: a short movie in which
	the marbles wander around the table, never colliding, and come back to their starting places. Two loops count as
	the same if one movie can be deformed continuously into the other, never creating a collision during the
	deformation; this is called a <Term t="homotopy">homotopy</Term>. The elements of \(\pi_1(M_n)\) are loops up to
	this equivalence, and the group operation is “play one movie, then the other”.
</p>

<Src p="18" sec="§1.1">
	<p>
		Now try to visualize this definition. A pure braid \(\beta\in\pi_1(M_n)\) is a loop in \(M_n\)
	</p>
	\[ \begin{aligned} \beta\colon [0,1] &\longrightarrow M_n \\ t &\longmapsto \beta(t)=(\beta_1(t),\dots,\beta_n(t)), \end{aligned} \]
	<p>
		which starts and ends at the same base point. We then just need to fix a base point of \(M_n\), say the
		\(n\)-tuple of integers \((1,2,\dots,n)\), and a pure braid will be represented by a motion of these points in
		\(\mathbb C\) provided that, at any given moment of the motion, the points are all pairwise distinct. At the end
		of the motion, each point goes back to its original position. Of course, the loop is defined up to homotopy, so
		we are allowed to deform the motions in a natural way (provided that two points are never at the same place at
		the same moment) and we will have equivalent pure braids.
	</p>
</Src>

<p>
	The variable \(t\) is time, running from \(0\) to \(1\), and \(\beta_k(t)\) is the position of marble \(k\) at time
	\(t\). The base point puts the marbles in a row on the real axis, marble \(k\) at the number \(k\). The word
	<em>pure</em> is important: in a pure braid every marble returns to <em>its own</em> starting place, not merely to
	some starting place.
</p>

<h2 id="strands">Braids as strands</h2>

<Src p="18" sec="§1.2">
	<p>
		The usual way to visualize a pure braid is by representing the motion of the \(n\) points in a three dimensional
		picture. For every \(t\in[0,1]\), we represent the \(n\)-tuple \(\beta(t)=(\beta_1(t),\dots,\beta_n(t))\) just by
		drawing, in \(\mathbb C\times[0,1]\), the \(n\) points \((\beta_1(t),t),\dots,(\beta_n(t),t)\). In this way a pure
		braid is represented as in the left hand side of Figure 1.1. It is a convention for many authors (but not all)
		that \(\mathbb C\times\{0\}\) is represented above \(\mathbb C\times\{1\}\).
	</p>
</Src>

<p>
	This is the step from a movie to a sculpture. Stack the frames of the movie on top of each other, the frame at time
	\(t\) at height \(t\), and the path of each marble becomes a strand running through the stack. Time runs
	<strong>down the page</strong>: the frame at \(t=0\) is the top, the frame at \(t=1\) the bottom. Figure B1.1 shows
	the same motion both ways. (The paper’s Figure 1.1 shows a pure braid and a non-pure braid as strands; Figures B1.1
	and B1.2 below play its role here.)
</p>

<Figure num="B1.1">
	<MotionToStrands />
	{#snippet caption()}A motion of three points in the plane (left), and the same motion with time drawn downwards
		(right): each point traces a strand. The points never collide, so the strands never meet.{/snippet}
</Figure>

<Src p="18" sec="§1.2">
	<p>
		The motion of the point that starts at position \(k\) (for \(k=1,\dots,n\)) can then be seen as a strand, which
		corresponds to the \(k\)-th projection \(\beta_k(t)\) of the \(n\)-tuple \(\beta(t)\), for \(t\in[0,1]\). This is
		called the \(k\)-th strand of the pure braid: It starts at \((k,0)\) and ends at \((k,1)\). In this way it is
		much easier to understand when two motions (or two collections of strands) are homotopic, that is, represent the
		same pure braid. Indeed, an allowed homotopy is just a continuous deformation within the space of pure braids. In
		other words, the homotopy of a loop in \(M_n\), fixing the endpoints, corresponds to a continuous deformation of
		the \(n\) strands in \(\mathbb C\times[0,1]\), provided the endpoints
		(\((1,0),\dots,(n,0)\) and \((1,1),\dots,(n,1)\)) are fixed, the strands are pairwise disjoint, and each strand
		intersects each horizontal plane \(\mathbb C\times\{t\}\) exactly at one point, at any given moment of the
		deformation.
	</p>
</Src>

<p>
	So two braids are equal when you can wiggle one into the other, with three rules: the ends stay nailed down, strands
	never pass through each other, and no strand ever turns back upwards (each strand meets each horizontal slice
	exactly once, because a marble is in exactly one place at each moment). The third rule is what separates braids
	from arbitrary tangles of string.
</p>

<Src p="19" sec="§1.2">
	<p>
		Notice that pure braid groups are groups, that is, there is a well defined multiplication of pure braids. This
		multiplication is given by concatenating loops in \(M_n\), which corresponds to performing one motion after the
		other. In the three dimensional picture of Figure 1.1, multiplication is just given by stacking braids (and
		rescaling the vertical direction so that we get \(\mathbb C\times[0,1]\) again).
	</p>
</Src>

<p>
	This sentence fixes a convention that we use on every page: in a product \(\alpha\beta\), the braid \(\alpha\)
	happens <strong>first</strong>, so it is drawn <strong>on top</strong>, and \(\beta\) is hung underneath. The
	identity element is the braid with straight strands (nobody moves), and the inverse \(\beta^{-1}\) is the movie
	played backwards, which in the picture is the mirror image of \(\beta\) in a horizontal mirror. Stack \(\beta\) on
	\(\beta^{-1}\) and the strands can be pulled straight, as in Figure B1.2.
</p>

<Figure num="B1.2">
	<StackingInverse />
	{#snippet caption()}Multiplying braids is stacking them: in \(\alpha\beta\) the braid \(\alpha\) is on top. The
		inverse \(\beta^{-1}\) is the mirror image of \(\beta\), and \(\beta\beta^{-1}\) can be pulled straight to the
		identity.{/snippet}
</Figure>

<h2 id="braids-in-general">Braids, in general</h2>

<Src p="19" sec="§1.3">
	<p>
		The definition of general (not necessarily pure) braids can be obtained from the case of pure braids in a very
		natural way: Braids appear when we do not care about the order in which the \(n\) points are considered, so we
		just care about sets of \(n\) distinct points in \(\mathbb C\). This configuration space is conceptually more
		natural than \(M_n\), although we use \(M_n\) to define it properly: Notice that the symmetric group
		\(\Sigma_n\) acts on \(M_n=\mathbb C^n\backslash\mathcal D\) by permuting coordinates. The quotient of \(M_n\)
		by this action is the configuration space of \(n\) unordered points in \(\mathbb C\), denoted
		\(N_n=M_n/\Sigma_n\).
	</p>
	<p><strong>Definition 1.2.</strong> The braid group on \(n\) strands, \(B_n\), is the fundamental group of \(N_n\).</p>
	\[ B_n=\pi_1(N_n). \]
</Src>

<p>
	\(\Sigma_n\) is the paper’s name for the symmetric group, which your algebra course probably called \(S_n\): the
	group of all permutations of \(\{1,\dots,n\}\), with \(n!\) elements. A permutation “acts” on a snapshot by
	shuffling the labels; for instance the transposition \((1\ 2)\) sends \((z_1,z_2,z_3)\) to \((z_2,z_1,z_3)\).
	Taking the quotient \(M_n/\Sigma_n\) means declaring two snapshots equal when they differ only by a shuffle of the
	labels, so a point of \(N_n\) is a set of \(n\) points with the labels peeled off. A loop in \(N_n\) is then a motion
	that ends with the <em>same set</em> of positions as it started, but the marbles may have traded places.
</p>

<Src p="19–20" sec="§1.3">
	<p>
		As above, a braid can be represented in \(\mathbb C\times[0,1]\) as a collection of \(n\) strands, as in the right
		hand side of Figure 1.1. The difference with respect to the case of pure braids is that the \(k\)-th strand (that
		is, the strand starting at \((k,0)\)) does not necessarily end at \((k,1)\), but at \((k',1)\) for some
		\(k'\in\{1,\dots,n\}\). Again, two braids are considered to be equal if they are homotopic, that is, if one can
		transform one into the other by a deformation of its strands, with the endpoints fixed, provided the strands are
		pairwise disjoint and each strand intersects each horizontal plane at a single point, at any given moment during
		the deformation.
	</p>
	<p>
		As above, notice that braid groups are groups. The multiplication is given by concatenating loops in \(N_n\),
		which corresponds to performing one motion after the other or, in the three dimensional picture of Figure 1.1,
		it corresponds to stacking braids (and rescaling the vertical direction).
	</p>
</Src>

<p>
	Recording where each strand ends gives a permutation of \(\{1,\dots,n\}\): the strand that starts at \(k\) ends at
	\(k'\). Stacking two braids composes their permutations, so this is a group homomorphism
</p>
\[ B_n \longrightarrow \Sigma_n, \]
<p>
	and it is surjective, since any shuffle of the marbles can be carried out by some motion. Its kernel consists of the
	braids whose strands all end where they started, which are exactly the pure braids. So \(PB_n\) is a normal
	subgroup of \(B_n\) and, by the first isomorphism theorem, \(B_n/PB_n\cong\Sigma_n\). The permutation is a
	<em>shadow</em> of the braid: it remembers where the strands go but forgets how they wind around each other. We use
	this shadow constantly in Part 2, where special braids called simple elements turn out to be determined by their
	permutation alone.
</p>

<Warning>
	<p>
		A braid is much more than its permutation. The braid in which strands 1 and 2 swap twice, winding once around
		each other, has the identity permutation, but it is not the identity braid: no wiggling untangles it (a proof is
		coming at the end of the next section). In fact the group \(B_n\) is infinite for every \(n\ge2\), while
		\(\Sigma_n\) has \(n!\) elements.
	</p>
</Warning>

<h2 id="generators">The generators</h2>

<Src p="21–22" sec="§1.5">
	<p>
		Before giving a last interpretation of braids, we shall describe the standard set of generators, introduced by
		Artin <PRef n={2} />. If we consider a braid as a collection of \(n\) strands in \(\mathbb C\times[0,1]\), we
		usually draw the projection of its strands onto the plane \(\mathbb R\times[0,1]\). It is clear that we can
		deform the braid so that its projection has only a finite number of crossing points, each one involving only two
		strands. We usually draw the crossings as in Figure 1.1 to visualize which strand crosses over and which one
		crosses under. Moreover, by a further deformation, we can assume that the crossings occur at distinct heights,
		that is, for distinct values of \(t\in[0,1]\).
	</p>
</Src>

<p>
	To draw a braid on paper we flatten it: we forget the imaginary part of each position and keep only the real part.
	Two strands that pass each other in the plane now cross in the drawing, and we record which one passed in front by
	breaking the strand that went behind. After a small wiggle, no three strands cross at one point and no two
	crossings happen at the same moment, so reading from top to bottom we meet the crossings one at a time.
</p>

<Src p="22" sec="§1.5">
	<p>
		In this way, it is clear that every braid is a product of braids in which only two consecutive strands cross.
		That is, if one considers for \(i=1,\dots,n-1\) the braids \(\sigma_i\) and \(\sigma_i^{-1}\) as in Figure 1.2,
		it is clear that they are the inverse of each other, and that \(\{\sigma_1,\dots,\sigma_{n-1}\}\) is a set of
		generators of \(B_n\), called the <em>standard generators</em>, or the <em>Artin generators</em> of the braid
		group \(B_n\).
	</p>
</Src>

<p>
	Cut the drawing into horizontal slices with one crossing each. In each slice two neighbouring strands, the ones in
	positions \(i\) and \(i+1\), swap places and everything else runs straight down. There are only two ways this can
	happen, according to which strand passes in front, and these are the generator \(\sigma_i\) and its inverse
	\(\sigma_i^{-1}\) (“sigma <em>i</em>” and “sigma <em>i</em> inverse”). In the paper’s Figure 1.2, which Figure B1.3
	redraws, the strand that moves <strong>to the left</strong>, from position \(i+1\) to position \(i\), passes
	<strong>over</strong> in \(\sigma_i\); in \(\sigma_i^{-1}\) the other strand is on top. The two are mirror images,
	and stacking one on the other gives straight strands, so they are inverse to each other.
</p>

<Figure num="B1.3">
	<Generators />
	{#snippet caption()}The Artin generators of \(B_4\). In \(\sigma_i\) the strands in positions \(i\) and \(i+1\)
		swap, and the one moving left passes over; \(\sigma_i^{-1}\) is its mirror image. Both have the transposition
		\((i\ \ i{+}1)\) as their permutation.{/snippet}
</Figure>

<p>
	So every braid can be written as a <em>word</em>: a finite sequence of the letters
	\(\sigma_1^{\pm1},\dots,\sigma_{n-1}^{\pm1}\), read from left to right as the slices from top to bottom. For example
	\(\sigma_1\sigma_2^{-1}\) in \(B_3\) means: first the strands in positions 1 and 2 cross, positively; then the
	strands in positions 2 and 3 cross, negatively. A braid has many words. Already \(\sigma_1\sigma_1^{-1}\) and the
	empty word both give the identity. The question of exactly which words give the same braid is answered by Artin’s
	presentation.
</p>

<h2 id="artins-presentation">Artin’s presentation</h2>

<p>
	The paper states the presentation in its section 3, and section 4 refers to it as “presentation (3.1)”. Here it is.
</p>

<Src p="33" sec="§3">
	<p>
		One of the best known features of the braid groups is the finite presentation discovered by Artin in
		<PRef n={2} />. We have already mentioned the generators \(\sigma_1,\dots,\sigma_{n-1}\in B_n\). The complete
		presentation is as follows:
	</p>
	\[ B_n=\left\langle \sigma_1,\dots,\sigma_{n-1}\ \middle|\ \begin{array}{ll} \sigma_i\sigma_j=\sigma_j\sigma_i, & |i-j|>1 \\ \sigma_i\sigma_j\sigma_i=\sigma_j\sigma_i\sigma_j, & |i-j|=1 \end{array} \right\rangle \qquad (3.1) \]
</Src>

<p>
	If your algebra course covered presentations, you met them for groups such as the dihedral group,
	\(\langle r,s\mid r^n=1,\ s^2=1,\ srs=r^{-1}\rangle\). If it did not, here is what the notation means.
</p>

<Definition title="Group presentation">
	<p>
		Let \(S\) be a set of symbols (the <em>generators</em>) and \(R\) a set of equations between words in those symbols
		and their inverses (the <em>relations</em>). The group \(\langle S\mid R\rangle\) consists of all words in the
		letters \(s\) and \(s^{-1}\) for \(s\in S\), where two words are declared equal when one can be turned into the
		other by a finite sequence of moves of two kinds:
	</p>
	<ul>
		<li>insert or delete a pair \(ss^{-1}\) or \(s^{-1}s\) anywhere;</li>
		<li>replace one side of a relation, appearing as a consecutive block of letters, by the other side.</li>
	</ul>
	<p>Multiplication is writing one word after the other.</p>
</Definition>

<p>
	In the language of your course: words modulo the first kind of move form the
	<Term t="free-group">free group</Term> \(F(S)\), and \(\langle S\mid R\rangle\) is the quotient of \(F(S)\) by the
	smallest normal subgroup containing \(uv^{-1}\) for each relation \(u=v\). The definition above is the same thing,
	phrased as moves you can make with a pencil.
</p>

<p>
	Artin’s theorem says that the group of braid pictures is exactly the group with this presentation: two words give
	the same braid <em>if and only if</em> one can be rewritten into the other with the two relations and the insertion
	and cancellation of pairs \(\sigma_i\sigma_i^{-1}\), \(\sigma_i^{-1}\sigma_i\). One half, that the relations hold for
	braids, you can check by looking at Figure B1.4. The other half, that no further relations are needed, is the real
	theorem, which the paper proves in its section 3; we take it on trust.
</p>

<Figure num="B1.4">
	<Relations />
	{#snippet caption()}The two relations. Left: crossings of disjoint pairs of strands can slide past each other, so
		\(\sigma_1\sigma_3=\sigma_3\sigma_1\). Right: the middle strand can slide across the crossing of the other two, so
		\(\sigma_1\sigma_2\sigma_1=\sigma_2\sigma_1\sigma_2\).{/snippet}
</Figure>

<p>Read the two relations one at a time.</p>
<ul>
	<li>
		<strong>Far commutation</strong>, \(\sigma_i\sigma_j=\sigma_j\sigma_i\) when \(|i-j|>1\). The condition
		\(|i-j|>1\) (equivalently \(|i-j|\ge2\)) says the two crossings involve four different positions, so they happen
		in different parts of the braid and nothing stops you from sliding one of them up past the other. In \(B_4\) the
		only such pair is \(\sigma_1\) and \(\sigma_3\).
	</li>
	<li>
		<strong>The braid relation</strong>, \(\sigma_i\sigma_j\sigma_i=\sigma_j\sigma_i\sigma_j\) when \(|i-j|=1\), for
		instance \(\sigma_1\sigma_2\sigma_1=\sigma_2\sigma_1\sigma_2\). On both sides each of the three neighbouring
		strands crosses each of the other two exactly once, and at every crossing the strand moving left is on top. The
		two words differ only in whether the middle strand passes the crossing of the other two above or below it, and
		it can be slid from one side to the other.
	</li>
</ul>

<Example title="Neighbouring generators do not commute">
	<p>
		\(\sigma_1\sigma_2\neq\sigma_2\sigma_1\) in \(B_3\). The quickest proof uses permutations. Follow the strand that
		starts in position 1. In \(\sigma_1\sigma_2\) the first crossing moves it to position 2 and the second moves it on
		to position 3. In \(\sigma_2\sigma_1\) the first crossing, between positions 2 and 3, leaves it alone, and the
		second moves it to position 2. It ends in different places, so the permutations differ, so the braids differ.
	</p>
</Example>

<p>
	Two invariants make it easy to tell words apart. The permutation is one. The other is the <em>exponent sum</em>,
	the number of letters \(\sigma_i\) minus the number of letters \(\sigma_i^{-1}\). Every move in the definition of a
	presentation preserves it: an inserted or deleted pair \(\sigma_i\sigma_i^{-1}\) contributes \(+1-1=0\), and the two
	sides of each relation have the same number of letters, all positive. So the exponent sum is a well-defined
	homomorphism \(B_n\to\mathbb Z\). The power \(\sigma_1^k\) has exponent sum \(k\), so the powers
	\(\sigma_1,\sigma_1^2,\sigma_1^3,\dots\) are all different: \(\sigma_1\) has infinite order. In particular
	\(\sigma_1^2\), the double swap from the warning above, is not the identity.
</p>

<Remark title="What the symmetric group adds">
	<p>
		Send each \(\sigma_i\) to the transposition \(s_i=(i\ \ i{+}1)\). The transpositions satisfy both of Artin’s
		relations (check \(s_1s_2s_1=(1\ 3)=s_2s_1s_2\)), which is why the permutation map is a homomorphism. They also
		satisfy \(s_i^2=1\), which braids do not. A classical theorem says this is the only difference: adding the
		relations \(\sigma_i^2=1\) to (3.1) gives a presentation of \(\Sigma_n\). Crossings in a braid have a sense,
		over or under; in a permutation they do not.
	</p>
</Remark>

<p>
	Look at the relations once more, because section 4 begins with exactly this observation: they involve no inverses.
	Both sides of each relation are <em>positive words</em>, products of generators only. If you start from a positive
	word and apply relations (without ever inserting a pair \(\sigma_i\sigma_i^{-1}\)), you only ever see positive
	words, all of the same length. The positive words, with this restricted kind of rewriting, form the
	<em>monoid of positive braids</em> \(B_n^+\), the object Garside studied and the subject of
	<a href={href('/braids/garside/garside-structure/')}>Part 2</a>.
</p>

<h2 id="workbench">A workbench</h2>

<p>
	Figure B1.5 lets you try the relations by hand. Build a word with the buttons, or pick a challenge, and then click
	on a letter to see which moves apply there. The readout keeps track of the two invariants and confirms, using the
	normal form of Part 2, that every move leaves the braid unchanged.
</p>

<Figure num="B1.5" hint="Add letters with the buttons · click a letter for the moves that apply there">
	<Workbench />
	{#snippet caption()}Every word in the generators and their inverses is a braid, and the relations are exactly the
		moves that never change the braid. Build a word, then use the moves to turn it into another word for the same
		braid.{/snippet}
</Figure>

<p>
	The first challenge is a single braid move: \(\sigma_1\sigma_2\sigma_1\to\sigma_2\sigma_1\sigma_2\). Its readout shows
	length 3, exponent sum 3, and the permutation that reverses the three strands: \(1\mapsto3\), \(2\mapsto2\),
	\(3\mapsto1\). The braid \(\sigma_1\sigma_2\sigma_1\) is the half twist \(\Delta\) of \(B_3\), and it appears again on
	every page that follows. The third challenge, \(\sigma_2\sigma_1\sigma_2^{-1}\to\sigma_1^{-1}\sigma_2\sigma_1\), cannot
	be done with relations alone: you have to insert a cancelling pair first. Garside’s insight, in Part 2, is that a
	great deal can be learned from braids that never need such insertions.
</p>

<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>
			A braid on \(n\) strands is a motion of \(n\) points in the plane that ends at the same set of positions, up
			to deformation; drawn with time running down the page it is a collection of strands. Formally
			\(B_n=\pi_1(N_n)\), and the pure braids \(PB_n=\pi_1(M_n)\) are those in which every strand ends where it
			started.
		</li>
		<li>
			Braids multiply by stacking: in \(\alpha\beta\), \(\alpha\) is on top. The inverse is the mirror image.
			Recording where the strands end is a surjective homomorphism \(B_n\to\Sigma_n\) with kernel \(PB_n\).
		</li>
		<li>
			\(\sigma_i\) swaps the strands in positions \(i\) and \(i+1\), the one moving left passing over;
			\(\sigma_1,\dots,\sigma_{n-1}\) generate \(B_n\), and every braid is a word in them and their inverses.
		</li>
		<li>
			Artin’s presentation (3.1): far generators commute, \(\sigma_i\sigma_j=\sigma_j\sigma_i\) for \(|i-j|>1\), and
			neighbours satisfy the braid relation \(\sigma_i\sigma_j\sigma_i=\sigma_j\sigma_i\sigma_j\) for \(|i-j|=1\).
		</li>
		<li>
			The exponent sum and the permutation are invariants that tell many words apart. Both relations are between
			positive words of equal length, which is the starting point of Garside’s theory.
		</li>
	</ul>
</Recap>

<PaperRefs nums={[2, 48, 57, 62, 66, 70]} />
