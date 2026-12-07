<script lang="ts">
	import Ahead from '$lib/components/prose/Ahead.svelte';
	import Definition from '$lib/components/prose/Definition.svelte';
	import Theorem from '$lib/components/prose/Theorem.svelte';
	import Proposition from '$lib/components/prose/Proposition.svelte';
	import Corollary from '$lib/components/prose/Corollary.svelte';
	import Proof from '$lib/components/prose/Proof.svelte';
	import Example from '$lib/components/prose/Example.svelte';
	import Intuition from '$lib/components/prose/Intuition.svelte';
	import KeyIdea from '$lib/components/prose/KeyIdea.svelte';
	import Warning from '$lib/components/prose/Warning.svelte';
	import Remark from '$lib/components/prose/Remark.svelte';
	import Question from '$lib/components/prose/Question.svelte';
	import Notation from '$lib/components/prose/Notation.svelte';
	import Recap from '$lib/components/prose/Recap.svelte';
	import Exercise from '$lib/components/prose/Exercise.svelte';
	import Figure from '$lib/components/prose/Figure.svelte';
	import Term from '$lib/components/prose/Term.svelte';
	import Ref from '$lib/components/prose/Ref.svelte';
	import Cite from '$lib/components/prose/Cite.svelte';
	import FurtherReading from '$lib/components/prose/FurtherReading.svelte';
	import HelixFibres from '$lib/figures/homology/fibre-bundles/HelixFibres.svelte';
	import NotABundle from '$lib/figures/homology/fibre-bundles/NotABundle.svelte';
	import TwistedBands from '$lib/figures/homology/fibre-bundles/TwistedBands.svelte';
	import HelixLift from '$lib/figures/homology/fibre-bundles/HelixLift.svelte';
	import SlidingBoxes from '$lib/figures/homology/fibre-bundles/SlidingBoxes.svelte';
	import LesStaircase from '$lib/figures/homology/fibre-bundles/LesStaircase.svelte';
	import PlaneOverTorus from '$lib/figures/homology/fibre-bundles/PlaneOverTorus.svelte';
	import HopfSolidTorus from '$lib/figures/homology/fibre-bundles/HopfSolidTorus.svelte';
</script>

<p class="lead">
	In <Ref to="homology/exact-sequences" /> you computed homology by cutting. Split a space into two pieces, compute each piece and the
	overlap, and the Mayer–Vietoris sequence glues the answers. That works because homology is <em>local</em>: excision says that what
	happens deep inside one piece can be ignored. The fundamental group \(\pi_1\) of <Ref to="topology/homotopy" /> has no such rule. Cut
	the 2-sphere along its equator and each half is a disc, with nothing interesting in it at all. Yet, as this chapter will show, the
	sphere has a 2-dimensional hole that a map of a 2-sphere can wrap around, and even a 3-dimensional one, while each disc has none.
	Something about <em>how</em> the pieces are glued creates it.
</p>

<p>
	So if not by cutting, how do you compute homotopy? You have already seen the answer once, in the proof that \(\pi_1(S^1)\cong\Z\). There
	the circle was not cut. It was <em>unrolled</em>: the real line was wound into a spiral staircase above it, every loop was lifted to a
	walk on the staircase, and the walk's end point counted the windings. This chapter turns that one trick into a method. The staircase is
	the first example of a <em>fibre bundle</em>: a space that is laid out over another space, with a copy of a third space sitting over
	every point. Bundles do for homotopy what Mayer–Vietoris did for homology. They give a long exact sequence, and exactness then lets you
	solve for groups you could not see directly.
</p>

<p>
	The method also picks out a special family of spaces: those whose entire homotopy is their fundamental group. They are called
	\(K(\pi,1)\) spaces, and the circle, the torus and the figure eight are all among them. For them homology turns into a property of a
	<em>group</em>, which is where the chapter ends.
</p>

<Ahead>
	<p>
		Bundles reappear many times. The infinite cyclic cover behind the Alexander polynomial in <Ref to="homology/knots" /> is a covering
		space, the simplest kind of bundle, and knot complements are \(K(\pi,1)\) spaces. Vector bundles, whose fibres are vector spaces, carry
		the characteristic classes of <Ref to="cohomology/characteristic-classes" />. The Serre spectral sequence of <Ref
			to="big-picture/homological-algebra"
		/> computes the homology of a bundle from its base and fibre. And the homotopy groups of spheres, glimpsed in <Ref
			to="big-picture/horizons"
		/>, are computed with the sequence you will meet here.
	</p>
</Ahead>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="fibres">Fibres: what sits over a point</h2>

<p>
	Start with any continuous map \(p\colon E\to B\). Think of \(B\) as the floor and \(E\) as a building above it, and of \(p\) as dropping
	each point of the building straight down to the floor. Then ask the simplest possible question: what sits above a given point \(b\) of the
	floor?
</p>

<Definition title="Fibre of a map" id="def-fibre">
	<p>
		For a map \(p\colon E\to B\) and a point \(b\in B\), the <dfn>fibre</dfn> over \(b\) is the
		<Term t="preimage">preimage</Term>
	</p>
	\[ p^{-1}(b) = \setb{e\in E}{p(e) = b}, \]
	<p>
		read “p inverse of b”: everything in \(E\) that lands on \(b\). The space \(E\) is the <dfn>total space</dfn> and \(B\) the
		<dfn>base</dfn>.
	</p>
</Definition>

<p>
	As in <Ref to="foundations/sets-and-functions" />, \(p^{-1}(b)\) makes sense even though \(p\) has no inverse; it is a set, possibly
	empty, possibly huge. Three examples show the range.
</p>

<Example title="A product">
	<p>
		Let \(E = B\times F\) be a product of two spaces, with the <Term t="product-topology">product topology</Term>, and let \(p(b,f) = b\)
		forget the second coordinate. Then \(p^{-1}(b) = \set{b}\times F\), a copy of \(F\), over every point. The cylinder \(S^1\times[-1,1]\)
		over the circle is the picture to keep in mind: a vertical segment over each point of the circle.
	</p>
</Example>

<Example title="The helix over the circle">
	<p>
		Let \(p\colon\R\to S^1\) be
	</p>
	\[ p(t) = (\cos 2\pi t,\ \sin 2\pi t), \]
	<p>
		so that \(t\) is measured in <em>turns</em>: \(p(0) = p(1) = p(2) = (1,0)\), and \(p(0.25) = (0,1)\) is a quarter of the way round.
		Draw \(\R\) as a helix climbing above the circle, one storey per turn: this is the spiral staircase of <Ref
			to="topology/homotopy"
			hash="circle"
		/>. The fibre over the point at \(\beta\) turns is
	</p>
	\[ p^{-1}\bigl(p(\beta)\bigr) = \setb{\beta + k}{k\in\Z} = \set{\dots,\ \beta-1,\ \beta,\ \beta+1,\ \beta+2,\ \dots}, \]
	<p>a copy of the integers stacked one storey apart.</p>
</Example>

<Figure num="3.7.1" id="fig-helix" title="The circle unrolled" hint="Drag to rotate · move the point and the arc">
	<HelixFibres />
	{#snippet caption()}
		The map \(p\) sends each point \(t\) of the helix \(\R\) straight down to the circle. Over every point \(b\) of the circle sits a whole
		copy of \(\Z\) (gold), and over a small arc \(U\) sits a stack of separate copies of \(U\) (teal), each mapped onto \(U\) one-to-one.
	{/snippet}
</Figure>

<p>
	In Figure 3.7.1 the point \(b\) starts at \(0.25\) turns, and the five gold points you can see are \(t = -1.75,\ -0.75,\ 0.25,\ 1.25,\
	2.25\): five storeys of the fibre \(\set{0.25 + k}\). The teal arc \(U\) has half-width \(0.08\), so it runs from \(0.17\) to \(0.33\)
	turns, and above it hang the intervals \((0.17, 0.33)\), \((1.17, 1.33)\), and so on: one copy of \(U\) per storey. Widen the arc. As long as
	it is less than the whole circle the copies stay apart. At half-width \(0.5\) the arc is the whole circle, and the copies join end to end
	into one unbroken helix.
</p>

<Example title="Height on the sphere">
	<p>
		Let \(h\colon S^2\to[-1,1]\) send a point \((x,y,z)\) of the unit sphere to its height \(z\). The fibre over a height \(c\) with
		\(-1\lt c\lt 1\) is a circle of latitude, of radius \(\sqrt{1-c^2}\). The fibre over \(c = 1\) is a single point, the north pole, and
		likewise at the south pole. The fibres are not all alike: the circles shrink and collapse.
	</p>
</Example>

<p>
	Those three examples behave very differently. In the first two, every fibre looks the same, and near any point of the base the map looks
	like the first example: a product. In the third, the fibre changes as you move. The next section makes “looks like a product near every
	point” precise.
</p>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="bundles">Fibre bundles: locally a product</h2>

<Definition title="Fibre bundle" id="def-fibre-bundle">
	<p>
		Let \(F\) be a space. A continuous map \(p\colon E\to B\) is a <dfn>fibre bundle with fibre \(F\)</dfn> if every point \(b\in B\) has an
		open neighbourhood \(U\) for which there is a homeomorphism
	</p>
	\[ \varphi\colon p^{-1}(U)\ \xrightarrow{\ \cong\ }\ U\times F \qquad\text{with}\qquad \varphi(e) = \bigl(p(e),\ \cdot\,\bigr) \text{ for every } e. \]
	<p>
		The condition on the right says that \(\varphi\) keeps each point over the same point of \(U\): it carries the fibre \(p^{-1}(u)\) onto
		\(\set{u}\times F\) for every \(u\in U\). Such a \(\varphi\) is a <dfn>local trivialization</dfn>, and the bundle is called
		<dfn>locally trivial</dfn>. If one trivialization works over all of \(B\), so that \(E\cong B\times F\) in this fibre-preserving way, the
		bundle is a <dfn>product bundle</dfn>, or trivial.
	</p>
</Definition>

<Notation>
	<p>
		Bundles are often written as a little sequence \(F\to E\xrightarrow{\,p\,}B\): the fibre, the total space, the base. Chapter 4.8 writes
		the projection as \(\pi\). Here \(\pi\) is busy naming homotopy groups, so the projection is \(p\) throughout. When we say “the fibre”
		without a point, we mean the model space \(F\); “the fibre over \(b\)” is the actual subset \(p^{-1}(b)\) of \(E\), which a local
		trivialization identifies with \(F\).
	</p>
</Notation>

<p>
	Read the definition as a recipe for building \(E\): take the base, put a copy of \(F\) over every point, and over each small patch
	\(U\) arrange the copies as neatly as in \(U\times F\). What is <em>not</em> required is that the neat arrangements over different patches
	agree where the patches overlap. The bundle is allowed to twist as you travel round the base. That freedom is the whole point.
</p>

<h3 id="what-fails">What local triviality rules out</h3>

<p>
	The height map on the sphere is not a bundle. Its fibres are circles in the middle and points at the poles, and a local trivialization
	near the north pole would make the fibre over the pole a circle, like its neighbours. More surprising is that equal fibres are not
	enough either.
</p>

<Example title="Two turns of a spiral">
	<p>
		Restrict the helix map to the half-open interval \([0,2)\): \(p(t) = (\cos 2\pi t, \sin 2\pi t)\) for \(0\le t\lt 2\). It winds twice
		round the circle, starting at the point \(1 = (1,0)\) and never quite getting back. Every point of the circle has exactly two points
		above it, \(\beta\) and \(\beta + 1\). Yet this is not a bundle with a two-point fibre. Take a small arc \(U\) around the point \(1\),
		from \(-\varepsilon\) to \(\varepsilon\) turns. Its preimage has three pieces:
	</p>
	\[ p^{-1}(U) = [0,\varepsilon)\ \cup\ (1-\varepsilon,\ 1+\varepsilon)\ \cup\ (2-\varepsilon,\ 2). \]
	<p>
		The middle piece is a copy of \(U\), but the two end pieces are half-arcs, each covering only half of \(U\). A trivialization would
		need \(p^{-1}(U)\cong U\times\set{\text{two points}}\), two whole copies of \(U\), and no arc around \(1\), however small, has that.
	</p>
</Example>

<Figure num="3.7.2" id="fig-not-a-bundle" title="Same fibres, but not a bundle" hint="Drag the point on the circle · choose a map">
	<NotABundle />
	{#snippet caption()}
		Every fibre of the two-turn spiral is two points, just like the fibres of the double cover, yet near the point \(1\) the preimage of a
		small arc falls into three pieces, two of them cut off at an end: local triviality fails where the spiral begins and ends. The shadow of
		a disc fails differently: its fibres change shape.
	{/snippet}
</Figure>

<p>
	Drag \(b\) in Figure 3.7.2. At its starting position, \(0.30\) turns, the readout shows two pieces over \(U\), each a copy of \(U\).
	Bring \(b\) within \(\varepsilon\) of \(0\) and the third piece appears. Then switch to the <em>double cover</em> \(z\mapsto z^2\), which
	sends a point at angle \(\theta\) on one circle to the point at angle \(2\theta\) on another. Here too each fibre is two points, but now
	the preimage of every small arc is always two whole arcs: the double cover is a bundle. Local triviality is a statement about
	<em>neighbourhoods</em>, not about single fibres.
</p>

<h3 id="twisted">Twisted bundles</h3>

<p>
	Now the bundles that twist. Take a long strip \([0,1]\times[-1,1]\) and glue its ends, as in <Ref to="topology/gluing" />. Glued
	straight, \((0,w)\sim(1,w)\), it gives the cylinder; glued with a flip, \((0,w)\sim(1,-w)\), it gives the
	<Term t="mobius-band">Möbius band</Term>. In both cases send a point to its first coordinate, read on the circle \([0,1]/(0\sim1)\). The fibre
	over every point is a segment \([-1,1]\), and both maps are bundles: over any arc that misses the glued seam, the strip itself is the
	trivialization, and over an arc across the seam you can use a second copy of the strip, cut somewhere else.
</p>

<Figure num="3.7.3" id="fig-bands" title="Cylinder and Möbius band over a circle" hint="Drag to rotate · widen the arc">
	<TwistedBands />
	{#snippet caption()}
		Over any arc that is not the whole circle, both bands are a product: you can paint the fibres from gold at one edge to violet at the
		other, consistently. Only when the arc closes up does the Möbius band refuse — going once round turns each fibre upside down.
	{/snippet}
</Figure>

<p>
	The painting in Figure 3.7.3 <em>is</em> a trivialization. Painting fibre coordinate \(w = +1\) gold and \(w = -1\) violet, the same way
	over every point of \(U\), is exactly a homeomorphism \(p^{-1}(U)\cong U\times[-1,1]\). It starts over an arc of \(0.35\) turns. Widen the
	arc to the whole circle: the cylinder can be painted all the way round, so it is the product \(S^1\times[-1,1]\); the Möbius band meets
	itself gold against violet along a seam, because after one trip round the circle the fibre coordinate \(w\) has become \(-w\). Locally a
	product, globally twisted.
</p>

<Example title="The torus and the Klein bottle over a circle">
	<p>
		Replace the segment by a circle. Glue the two ends of a cylinder \([0,1]\times S^1\) straight and you get the torus \(T^2 = S^1\times
		S^1\), a product bundle with fibre \(S^1\). Glue them with a reflection of the circle and you get the <Term t="klein-bottle"
			>Klein bottle</Term
		>: in the gluing square of <Ref to="topology/gluing" />, the vertical sides glued with a flip and the horizontal sides glued straight,
		the projection onto the horizontal coordinate makes the Klein bottle a circle bundle over a circle. Like the Möbius band, it is
		locally a product and globally twisted.
	</p>
</Example>

<h3 id="coverings">Covering spaces</h3>

<p>
	The helix and the double cover have something the bands lack: their fibres are discrete, sets of isolated points. These bundles have a
	name of their own.
</p>

<Definition title="Covering space" id="def-covering">
	<p>
		A <dfn>covering space</dfn> (or covering map) is a fibre bundle \(p\colon\tilde X\to X\) whose fibre is a discrete space. Spelled
		out: every point of \(X\) has an open neighbourhood \(U\) that is <dfn>evenly covered</dfn>, meaning that \(p^{-1}(U)\) is a union of
		disjoint open sets, the <em>sheets</em>, each of which \(p\) maps homeomorphically onto \(U\). The tilde in \(\tilde X\) (read “X
		tilde”) is traditional.
	</p>
</Definition>

<p>
	The stack of teal copies in Figure 3.7.1 is a picture of an evenly covered arc, and the third piece in Figure 3.7.2 is a picture of an arc
	that is not evenly covered. The book has been using covering spaces without naming them: the spiral staircase over the circle in <Ref
		to="topology/homotopy"
		hash="circle"
	/>, and the infinite tree over the figure eight in Figure 2.3.8, whose walks were reduced words. You will meet more in the next chapter,
	where cutting a knot complement open along a surface and stacking infinitely many copies produces the infinite cyclic cover.
</p>

<Remark title="Vector bundles">
	<p>
		If every fibre is a vector space \(\R^n\) and the trivializations are linear on each fibre, the bundle is a <Term t="vector-bundle"
			>vector bundle</Term
		>. The cylinder and the Möbius band (with open fibres \((-1,1)\cong\R\)) are the two line bundles over the circle, and the tangent
		vectors of a surface form another. They are the subject of <Ref to="cohomology/characteristic-classes" />.
	</p>
</Remark>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="lifting">Lifting paths and homotopies</h2>

<p>
	What makes bundles useful for homotopy is that paths in the base can be followed up into the total space. Picture a walker on the floor
	\(B\) and a companion in the building \(E\) who must always stand directly above the walker. Can the companion keep up, without jumping?
</p>

<Definition title="Lift" id="def-lift">
	<p>
		Let \(p\colon E\to B\) be a map and \(\gamma\colon I\to B\) a path. A <Term t="lift">lift</Term> of \(\gamma\) is a path
		\(\tilde\gamma\colon I\to E\) (read “gamma tilde”) with \(p\circ\tilde\gamma = \gamma\): at every moment \(s\), the companion
		\(\tilde\gamma(s)\) stands over the walker \(\gamma(s)\).
	</p>
</Definition>

<Theorem title="Path lifting in a covering space" id="thm-path-lifting">
	<p>
		Let \(p\colon\tilde X\to X\) be a covering space, \(\gamma\) a path in \(X\), and \(\tilde x_0\) a point over its start
		\(\gamma(0)\). Then \(\gamma\) has exactly one lift \(\tilde\gamma\) with \(\tilde\gamma(0) = \tilde x_0\). The same is true for
		homotopies: a homotopy of paths in \(X\) lifts to exactly one homotopy in \(\tilde X\) starting at a given lift <Cite
			k="hatcher2002"
			loc="Prop. 1.30"
		/>.
	</p>
</Theorem>

<Proof>
	<p>
		Chop the walk into short stretches, each of which stays inside one evenly covered set \(U\). This is possible because \(I\) is compact:
		the preimages \(\gamma^{-1}(U)\) form an open cover of \(I\), and a fine enough subdivision of \(I\) puts every piece inside one of them.
		On the first stretch, the companion starts on the sheet over \(U\) that contains \(\tilde x_0\). That sheet is a copy of \(U\), so the
		companion simply copies the walker's moves on it, using the inverse of the homeomorphism from the sheet to \(U\). Could the companion jump
		to another sheet instead? No: the sheets are disjoint open sets, and a continuous path that starts in one of them cannot leave it
		without passing through the gaps, which lie over nothing in \(U\). So the lift on the first stretch exists and is unique. Its end
		point is the starting point for the second stretch, and so on through the finitely many stretches. The argument for homotopies is the
		same, with a square chopped into small squares instead of an interval chopped into small intervals.
	</p>
</Proof>

<p>
	For the helix this is the staircase of Chapter 2.3 with a proof attached. A loop \(\gamma\) at \(1 = (1,0)\) lifts to a path starting at
	\(0\), and since the loop ends at \(1\) again, the lift ends somewhere in the fibre \(p^{-1}(1) = \Z\): at the <Term t="winding-number"
		>winding number</Term
	> of \(\gamma\).
</p>

<Figure num="3.7.4" id="fig-lift" title="Lifting a loop" hint="Choose a loop · deform it · press Walk">
	<HelixLift />
	{#snippet caption()}
		A walker going round the circle drags a lift along the helix. Deform the loop as much as you like: the lift always ends at the same
		point of the fibre over the start, and that end point is the winding number.
	{/snippet}
</Figure>

<p>
	The loops of Figure 3.7.4 are \(\gamma(s) = p\bigl(ns + 0.35\,w\sin 2\pi s\bigr)\), with \(n\) whole turns and a wobble of size \(w\). The
	lift is just the expression inside \(p\), \(\tilde\gamma(s) = ns + 0.35\,w\sin 2\pi s\), and since \(\sin 2\pi = 0\) it ends at
	\(\tilde\gamma(1) = n\) whatever \(w\) is. With the default \(n = 2\) the lift climbs from \(0\) to \(2\). Move the wobble slider and the
	lift bends, but its end stays put. That is the homotopy half of the theorem at work: lift the whole film of loops, and the end point,
	which moves continuously inside the discrete set \(\Z\), cannot move at all.
</p>

<KeyIdea>
	<p>
		In a covering space, the end point of a lifted loop is a homotopy invariant. Homotopy questions about loops below become questions
		about <em>where you end up</em> above.
	</p>
</KeyIdea>

<p>
	For a bundle with a fibre that is not discrete, lifts still exist but are no longer unique: on the cylinder, a companion standing over a
	walker may also drift up and down its fibre. What survives is existence.
</p>

<Theorem title="Homotopy lifting for bundles" id="thm-hlp">
	<p>
		Let \(p\colon E\to B\) be a fibre bundle and \(Y\) a cell complex (for example a cube \(I^k\)). Given a homotopy \(h_t\colon Y\to B\) and
		a lift \(\tilde h_0\colon Y\to E\) of its first frame, there is a homotopy \(\tilde h_t\colon Y\to E\) lifting the whole of \(h_t\) and
		starting at \(\tilde h_0\) <Cite k="hatcher2002" loc="Prop. 4.48" />.
	</p>
</Theorem>

<p>
	This is the <dfn>homotopy lifting property</dfn>. A map that has it, for every cube \(Y = I^k\), is called a <dfn>fibration</dfn>; every
	fibre bundle is one, and the word explains the name of this chapter's main theorem. We will not prove it. The idea is the proof above,
	cube by cube: over each small cube inside a trivialized patch \(U\), lifting into \(U\times F\) just means choosing the \(F\)-coordinate,
	and you can keep the one you already have.
</p>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="higher-homotopy">Higher homotopy groups</h2>

<p>
	A loop is a map of an interval whose two ends go to the basepoint. The fundamental group sorts loops up to homotopy. To see holes that
	loops cannot catch, such as the hollow inside a sphere, replace the interval by a square, a cube, or a cube of any dimension.
</p>

<Definition title="Homotopy groups" id="def-homotopy-groups">
	<p>
		Let \(X\) be a space with a basepoint \(x_0\), let \(I^n = [0,1]^n\) be the \(n\)-dimensional cube and \(\partial I^n\) its boundary
		(the points with some coordinate equal to \(0\) or \(1\)). The <dfn>\(n\)-th homotopy group</dfn> \(\pi_n(X, x_0)\), read “pi n of X”, is
		the set of maps \(f\colon I^n\to X\) that send all of \(\partial I^n\) to \(x_0\), up to homotopies that keep \(\partial I^n\) at \(x_0\)
		throughout. Two such maps are added by putting them side by side:
	</p>
	\[ (f+g)(s_1, s_2, \dots, s_n) = \begin{cases} f(2s_1,\ s_2, \dots, s_n) & s_1\le\tfrac12,\\ g(2s_1 - 1,\ s_2, \dots, s_n) & s_1\ge\tfrac12. \end{cases} \]
	<p>
		For \(n = 1\) this is exactly \(\pi_1\) with concatenation of loops. We also write \(\pi_0(X)\) for the set of path components of \(X\);
		it has no group structure, only a distinguished element, the component of \(x_0\).
	</p>
</Definition>

<p>
	Gluing the boundary of the cube to a single point turns \(I^n\) into the sphere \(S^n\), so an element of \(\pi_n(X)\) is the same thing
	as a map of an \(n\)-sphere into \(X\) that sends a chosen point to \(x_0\), up to homotopy. That is the picture to keep: \(\pi_2\) counts
	balloons in \(X\) that cannot be deflated. The proof that \(+\) is a well-defined group operation is the same as for \(\pi_1\) in Chapter
	2.3, done in the first coordinate while the others go along for the ride. When \(X\) is path-connected the group does not depend on the
	basepoint, up to isomorphism, and we write \(\pi_n(X)\). A map \(g\colon X\to Y\) with \(g(x_0) = y_0\) induces homomorphisms
	\(g_*\colon\pi_n(X)\to\pi_n(Y)\), \([f]\mapsto[g\circ f]\), and homotopy-equivalent spaces have isomorphic homotopy groups.
</p>

<p>
	We write \(+\) rather than juxtaposition because of a surprise. For \(n\ge 2\), the order does not matter.
</p>

<Figure num="3.7.5" id="fig-boxes" title="Why π₂ is commutative" hint="Step through">
	<SlidingBoxes />
	{#snippet caption()}
		A map from the square sends everything outside the two boxes to the basepoint, so the boxes can slide around each other. In the interval
		of \(\pi_1\) there is no room to pass: that is why \(\pi_1\) can be non-abelian and \(\pi_2\) cannot.
	{/snippet}
</Figure>

<Proposition title="Higher homotopy groups are abelian">
	<p>For \(n\ge 2\), \(f + g\simeq g + f\) in \(\pi_n(X)\).</p>
</Proposition>

<Proof>
	<p>
		Follow Figure 3.7.5. Start with \(f+g\): \(f\) fills the left half of the square, \(g\) the right half. First shrink both pictures
		into smaller boxes, sending the grey space freed up around them to \(x_0\); the edges of the boxes already go to \(x_0\), so the map stays
		continuous at every stage. Now slide \(f\)'s box up and \(g\)'s box down, then \(f\) to the right and \(g\) to the left, then both back to
		the middle row, and grow them again. Throughout, the boundary of the square stays at \(x_0\), so this is a homotopy of the allowed kind.
		It ends at \(g+f\). The second coordinate gave the boxes room to pass each other. In \(\pi_1\) there is only one coordinate, and two
		intervals on a line cannot swap without overlapping.
	</p>
</Proof>

<p>
	So \(\pi_1\) can be non-abelian, as for the figure eight, but \(\pi_2, \pi_3, \dots\) are abelian groups, and we use the additive notation
	of <Ref to="foundations/abelian-groups" /> for them. Here are the facts about spheres we will lean on. They are stated, not proved.
</p>

<ul>
	<li>
		A <Term t="contractible">contractible</Term> space has \(\pi_n = 0\) for every \(n\): it is homotopy equivalent to a point, and a point
		has only the constant map.
	</li>
	<li>
		\(\pi_k(S^n) = 0\) for \(k\lt n\): a map of a smaller sphere into \(S^n\) can be pushed off one point of \(S^n\), and \(S^n\) minus a
		point is \(\R^n\), which is contractible <Cite k="hatcher2002" loc="Cor. 4.9" />. In particular \(\pi_1(S^3) = \pi_2(S^3) = 0\).
	</li>
	<li>
		\(\pi_n(S^n)\cong\Z\), detected by the <Term t="degree">degree</Term> of <Ref to="homology/invariance" /> and generated by the identity
		map <Cite k="hatcher2002" loc="Cor. 4.25" />.
	</li>
	<li>For a product, \(\pi_n(X\times Y)\cong\pi_n(X)\oplus\pi_n(Y)\), since a map into a product is a pair of maps.</li>
</ul>

<Warning title="Homotopy groups are not homology groups">
	<p>
		The list makes \(\pi_n\) look like \(H_n\), and for the circle and spheres up to their own dimension they agree. They part ways
		completely after that. Homology of \(S^2\) stops at degree \(2\); its homotopy groups do not. Before this chapter is over you will have
		computed \(\pi_3(S^2)\cong\Z\): there are maps of the 3-sphere onto the 2-sphere that cannot be deformed to a constant, although
		\(H_3(S^2) = 0\).
	</p>
</Warning>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="long-exact-sequence">The long exact sequence of a bundle</h2>

<p>
	Here is the theorem the chapter has been building towards. Fix a bundle \(p\colon E\to B\) with path-connected base, a basepoint
	\(b_0\in B\), the fibre \(F = p^{-1}(b_0)\) over it, and a basepoint \(e_0\in F\). The inclusion \(i\colon F\to E\) and the projection
	\(p\) induce maps \(i_*\) and \(p_*\) on homotopy groups.
</p>

<Theorem title="The long exact sequence of a fibration" id="thm-les-fibration">
	<p>There are maps \(\partial\colon\pi_n(B)\to\pi_{n-1}(F)\) making the sequence</p>
	\[ \cdots\to\pi_n(F)\xrightarrow{\,i_*\,}\pi_n(E)\xrightarrow{\,p_*\,}\pi_n(B)\xrightarrow{\,\partial\,}\pi_{n-1}(F)\xrightarrow{\,i_*\,}\pi_{n-1}(E)\to\cdots\to\pi_1(B)\xrightarrow{\,\partial\,}\pi_0(F)\to\pi_0(E)\to\pi_0(B) \]
	<p>
		exact. This holds for every map with the homotopy lifting property, so in particular for every fibre bundle <Cite
			k="hatcher2002"
			loc="Thm. 4.41"
		/> <Cite k="hurewicz-steenrod1941" />.
	</p>
</Theorem>

<p>
	Compare it with the long exact sequence of a pair in <Ref to="homology/exact-sequences" hash="relative-homology" />,
	\(\cdots\to H_n(A)\to H_n(X)\to H_n(X,A)\to H_{n-1}(A)\to\cdots\). The fibre plays the role of the subspace \(A\), the total space the
	role of \(X\), and the base the role of the relative group. The resemblance is not an accident: the proof identifies \(\pi_n(B)\) with
	the relative homotopy group of the pair \((E, F)\). The one new ingredient is the connecting map \(\partial\).
</p>

<h3 id="connecting-map">The connecting map: lift, then look at the rim</h3>

<p>
	Take an element of \(\pi_n(B)\), a map \(g\colon I^n\to B\) sending the boundary to \(b_0\). Think of the cube \(I^n\) as \(I^{n-1}\times
	I\): a film, with the last coordinate as time, of maps \(I^{n-1}\to B\). The first frame is constant at \(b_0\), because it lies on the
	boundary of the cube. Lift that first frame to the constant map at \(e_0\), and use homotopy lifting to lift the whole film to
	\(\tilde g\colon I^{n-1}\times I\to E\). Now look at the last frame, \(\tilde g(\,\cdot\,, 1)\). Downstairs, the last frame is constant at
	\(b_0\), again because it lies on the boundary of the cube. So upstairs it lies in the fibre \(F\) over \(b_0\). It is a map
	\(I^{n-1}\to F\), and (with care in the lifting) it sends the boundary of \(I^{n-1}\) to \(e_0\). Its class is \(\partial[g]\in\pi_{n-1}(F)\).
</p>

<Intuition>
	<p>
		The connecting map of Chapter 3.6 took the boundary of a relative cycle. This one takes the rim of a lifted disc. A sphere in the base
		need not lift to a sphere in \(E\); what you can lift is the disc you get by cutting the sphere open at one point, and the lifted disc's
		rim, which no longer closes up in \(E\), lands in the fibre. \(\partial\) measures how far the lift fails to close.
	</p>
</Intuition>

<p>
	For \(n = 1\) you have seen this already. An element of \(\pi_1(S^1)\) is a loop, its lift to the helix starts at \(0\), and the end of the
	lift is a point of the fibre \(\Z\), that is, an element of \(\pi_0(\Z) = \Z\). So for the helix, \(\partial\) is the winding number.
</p>

<p>
	Exactness at each spot has a meaning you can say aloud. At \(\pi_n(B)\): a sphere in the base lifts to a sphere in \(E\) exactly when
	its \(\partial\) is trivial. At \(\pi_n(E)\): a sphere in \(E\) whose projection can be shrunk in \(B\) can be pushed into the fibre. And
	\(p_*\circ i_* = 0\) because \(p\) squashes the whole fibre to the single point \(b_0\).
</p>

<Warning title="Exactness at the low end">
	<p>
		The definition of exactness in Chapter 3.6 was for abelian groups: \(\im = \ker\). Here the right-hand end is not abelian and not even
		made of groups. \(\pi_1\) may be non-abelian, but kernels and images of homomorphisms still make sense, so exactness at the \(\pi_1\)
		terms means \(\im = \ker\) as before. The last three terms \(\pi_0(F)\), \(\pi_0(E)\), \(\pi_0(B)\) are only sets with a chosen
		element. There “kernel” means <em>the preimage of the chosen element</em>, and exactness means that this preimage equals the image of
		the previous map. In particular, \(\partial\colon\pi_1(B)\to\pi_0(F)\) is just a function of sets, and “\(\partial\) is a bijection”
		does not by itself say anything about group structures.
	</p>
</Warning>

<h3 id="reading-the-sequence">Reading the sequence</h3>

<p>
	Exactness is used exactly as in Chapter 3.6: wherever a term sits between two zeros, the map across it is an isomorphism, and a term
	between two zeros on <em>both</em> sides must be zero. Three consequences follow at once.
</p>

<Corollary title="Covering spaces" id="cor-covering">
	<p>
		If \(p\colon\tilde X\to X\) is a covering space, then \(p_*\colon\pi_n(\tilde X)\to\pi_n(X)\) is an isomorphism for \(n\ge 2\) and is
		injective for \(n = 1\) <Cite k="hatcher2002" loc="Prop. 1.31, Prop. 4.1" />.
	</p>
</Corollary>

<Proof>
	<p>
		The fibre is discrete, so each of its path components is a single point and \(\pi_n(F) = 0\) for \(n\ge1\). For \(n\ge2\) the
		sequence contains \(0 = \pi_n(F)\to\pi_n(\tilde X)\to\pi_n(X)\to\pi_{n-1}(F) = 0\), so \(p_*\) is an isomorphism. For \(n = 1\) it
		contains \(0 = \pi_1(F)\to\pi_1(\tilde X)\to\pi_1(X)\), so \(p_*\) is injective.
	</p>
</Proof>

<Corollary title="A contractible covering space" id="cor-contractible-cover">
	<p>
		If \(X\) has a covering space \(\tilde X\) that is contractible, then \(\pi_n(X) = 0\) for every \(n\ge 2\), and \(\partial\) is a
		bijection from \(\pi_1(X)\) to the fibre over the basepoint.
	</p>
</Corollary>

<Proof>
	<p>
		For \(n\ge2\), the previous corollary gives \(\pi_n(X)\cong\pi_n(\tilde X) = 0\). At the low end the sequence reads
		\(0 = \pi_1(\tilde X)\to\pi_1(X)\xrightarrow{\partial}\pi_0(F)\to\pi_0(\tilde X) = \ast\), where \(\ast\) is the one-point set.
		Exactness at \(\pi_1(X)\) says only the trivial element goes to the chosen point of \(\pi_0(F)\); a short extra argument (two loops
		with the same \(\partial\) differ by a loop that lifts to a loop, which is trivial since \(\pi_1(\tilde X) = 0\)) upgrades this to
		injectivity. Exactness at \(\pi_0(F)\) says everything goes to the single point of \(\pi_0(\tilde X)\), so \(\partial\) is onto.
		Finally \(\pi_0(F) = F\), because the fibre is discrete.
	</p>
</Proof>

<p>
	For the helix over the circle, with \(\R\) contractible and fibre \(\Z\), this says in one line what Chapter 2.3 needed a page for:
	\(\pi_1(S^1)\) is in bijection with \(\Z\), via the end point of the lift, and \(\pi_n(S^1) = 0\) for every \(n\ge2\). The figure below
	lets you run this kind of argument on four bundles.
</p>

<Figure num="3.7.6" id="fig-staircase" title="The long exact sequence, step by step" hint="Choose a bundle · step through">
	<LesStaircase />
	{#snippet caption()}
		Each row is \(\pi_n\) of the fibre, the total space and the base, and each connecting map \(\partial\) drops one row, from the base back
		to the fibre. Wherever a group sits between two zeros, exactness forces an isomorphism.
	{/snippet}
</Figure>

<p>
	The figure opens on the Hopf bundle, which we meet properly two sections from now: a map \(S^3\to S^2\) whose fibres are circles. You
	know the homotopy groups of the fibre \(S^1\) and of the total space \(S^3\) from the list above; the base column is unknown. Step through
	and watch each “0 → ? → known → 0” pattern pin down \(\pi_n(S^2)\). Then try the product \(T^2\to S^1\), where exactness alone leaves an
	ambiguity that the shape of the bundle resolves.
</p>

<Question>
	<p>
		In the product bundle \(T^2 = S^1\times S^1\to S^1\), exactness gives \(0\to\Z\to\pi_1(T^2)\to\Z\to 0\). Why does that not, on its
		own, decide \(\pi_1(T^2)\)? (Recall from <Ref to="foundations/abelian-groups" /> that short exact sequences with the same ends can have
		different middles.) What extra information does a product supply?
	</p>
</Question>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="k-pi-1">\(K(\pi,1)\) spaces: all shape in \(\pi_1\)</h2>

<p>
	Corollary “a contractible covering space” has a striking conclusion: the space has no homotopy above \(\pi_1\). Such spaces are special
	enough to have a name.
</p>

<Definition title="K(π,1) space" id="def-k-pi-1">
	<p>
		Let \(\pi\) be a group. A path-connected space \(X\) is a <dfn>\(K(\pi,1)\) space</dfn>, read “K pi one”, if
	</p>
	\[ \pi_1(X)\cong\pi\qquad\text{and}\qquad\pi_n(X) = 0\ \text{ for all } n\ge 2. \]
	<p>
		A space that is a \(K(\pi,1)\) for some group \(\pi\) is called <dfn>aspherical</dfn>: every map of a sphere \(S^n\), \(n\ge2\), into it can be shrunk to a point. The letter \(\pi\) here names a group, not a number; the notation is short for “Eilenberg–MacLane space with group \(\pi\)
		in degree \(1\)”, and the general \(K(G,n)\) of <Ref to="big-picture/horizons" /> has its single group in degree \(n\).
	</p>
</Definition>

<Definition title="Universal cover" id="def-universal-cover">
	<p>
		A covering space \(\tilde X\to X\) with \(\tilde X\) simply connected is a <dfn>universal cover</dfn> of \(X\). Every connected cell
		complex has one, unique up to homeomorphism over \(X\) <Cite k="hatcher2002" loc="§1.3" />.
	</p>
</Definition>

<p>
	The criterion we will use, then: <em>if the universal cover of \(X\) is contractible, \(X\) is a \(K(\pi_1(X),1)\)</em>. For cell
	complexes the converse also holds, because a simply connected cell complex with no higher homotopy groups is contractible (a theorem of
	J. H. C. Whitehead). So for the spaces of this book, “aspherical” means exactly “the universal cover is contractible”.
</p>

<Example title="The circle and the torus">
	<p>
		The circle has the helix \(\R\) as its universal cover, so \(S^1\) is a \(K(\Z,1)\). The torus is the quotient of the plane by the
		integer lattice, \(T^2 = \R^2/\Z^2\), and the projection \(\R^2\to T^2\) is a covering whose fibre over the corner point is the lattice
		\(\Z^2\). The plane is contractible, so \(T^2\) is a \(K(\Z^2,1)\).
	</p>
</Example>

<Figure num="3.7.7" id="fig-plane-torus" title="The plane over the torus" hint="Choose a loop · lift a sphere">
	<PlaneOverTorus />
	{#snippet caption()}
		Lift a loop on the torus to the plane and it becomes a straight path from \((0, 0)\) to a lattice point \((p, q)\): the lattice point
		is the loop's class in \(\pi_1(T^2)\cong\Z^2\). A sphere in the torus lifts too, and in the plane it shrinks to a point.
	{/snippet}
</Figure>

<p>
	In Figure 3.7.7 the loop starts as class \((2,1)\): it crosses the square twice horizontally and once vertically, and its lift runs
	straight from \((0,0)\) to \((2,1)\). Only the loop \((0,0)\) lifts to a closed loop, and only it can be shrunk. Switch on the sphere: a
	map of a 2-sphere into the torus lifts to the plane (a sphere is simply connected, so nothing obstructs the lift), the plane shrinks it
	along straight lines, and pushing that shrinking back down shrinks the sphere in the torus. That is \(\pi_2(T^2) = 0\), seen directly.
</p>

<Example title="More K(π,1) spaces">
	<ul>
		<li>
			<strong>The figure eight</strong> is a \(K(F_2, 1)\), where \(F_2\) is the <Term t="free-group">free group</Term> on two letters.
			Its universal cover is the infinite tree of Figure 2.3.8, one branch per letter at every vertex, and a tree is contractible: shrink
			every branch back towards the root. Every connected graph is likewise a \(K(\pi,1)\) with \(\pi\) free <Cite
				k="hatcher2002"
				loc="Example 1B.1"
			/>.
		</li>
		<li>
			<strong>The Klein bottle</strong> is a \(K(\pi,1)\): the plane covers it too, by tiles that are reflected in alternate columns
			(Exercise 6 works this out). Its \(\pi_1\) is not abelian.
		</li>
		<li>
			<strong>Every closed surface other than \(S^2\) and \(\RP^2\)</strong> is a \(K(\pi,1)\). For genus \(g\ge2\) the universal cover is
			the hyperbolic plane, tiled by \(4g\)-gons, and it is contractible <Cite k="hatcher2002" loc="Example 1B.2" />.
		</li>
		<li>
			<strong>Knot complements.</strong> For a knot \(K\) in the 3-sphere, \(S^3\setminus K\) is a \(K(\pi,1)\), with \(\pi\) the knot
			group. This was proved by Christos Papakyriakopoulos in 1957, and is far from obvious <Cite k="papakyriakopoulos1957" />.
		</li>
		<li>
			<strong>Infinite projective space</strong> \(\RP^\infty\), the union of \(\RP^1\subset\RP^2\subset\RP^3\subset\cdots\), is a
			\(K(\Z/2,1)\). Its universal cover is the infinite sphere \(S^\infty\), which is contractible although no finite sphere is <Cite
				k="hatcher2002"
				loc="Example 1B.3"
			/>.
		</li>
		<li><strong>Products</strong> of \(K(\pi,1)\) spaces are \(K(\pi,1)\) spaces: \(K(G,1)\times K(H,1)\) is a \(K(G\times H, 1)\).</li>
	</ul>
</Example>

<Example title="Spaces that are not K(π,1)">
	<p>
		The sphere \(S^2\) is simply connected, so it would have to be a \(K(0,1)\), that is, have all homotopy groups zero. But \(\pi_2(S^2)\cong\Z\),
		generated by the identity map: \(S^2\) is not aspherical. Neither is \(\RP^2\): its universal cover is \(S^2\) (the two-to-one map
		identifying opposite points), so by Corollary “covering spaces” \(\pi_2(\RP^2)\cong\pi_2(S^2)\cong\Z\). And neither is \(S^1\times S^2\),
		whose \(\pi_2\) contains \(\pi_2(S^2)\).
	</p>
</Example>

<Theorem title="K(π,1) spaces are determined by π" id="thm-kpi1-unique">
	<p>
		For every group \(\pi\) there is a cell complex that is a \(K(\pi,1)\), and any two cell complexes that are \(K(\pi,1)\) spaces for the
		same group are homotopy equivalent <Cite k="hatcher2002" loc="Example 1B.7, Thm. 1B.8" />.
	</p>
</Theorem>

<p>
	This is the sense in which a \(K(\pi,1)\) has “all its shape in \(\pi_1\)”: knowing the group, you know the space up to homotopy
	equivalence. Every homotopy invariant of the space, homology above all, is secretly an invariant of the group. The last section cashes
	this in.
</p>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="hopf">The Hopf bundle</h2>

<p>
	So far the total spaces of our bundles were contractible, and the sequence only told us about \(\pi_1\). The most famous bundle has a
	total space that is not contractible, and it shows the sequence at full strength.
</p>

<p>
	Think of the 3-sphere as the pairs of complex numbers \((z_1, z_2)\) with \(|z_1|^2 + |z_2|^2 = 1\), and of the 2-sphere as the complex
	numbers together with one extra point \(\infty\), as on the Riemann sphere. The <dfn>Hopf map</dfn> is
</p>
\[ p\colon S^3\to S^2,\qquad p(z_1, z_2) = z_1/z_2, \]
<p>
	with \(p(z_1, 0) = \infty\). Multiplying both coordinates by a unit complex number \(e^{it}\) does not change the ratio, so the fibre over
	each point is a whole circle, \(\setb{(e^{it}z_1, e^{it}z_2)}{t\in\R}\). It is a bundle: over \(U = S^2\setminus\set{\infty}\), where
	\(z_2\ne0\), the map
</p>
\[ (z_1,z_2)\ \mapsto\ \bigl(z_1/z_2,\ \ z_2/|z_2|\bigr)\in U\times S^1 \]
<p>
	is a local trivialization (its inverse sends \((w, u)\) to \((wu, u)/\sqrt{1 + |w|^2}\)), and over \(S^2\setminus\set{0}\) the same
	formula with \(z_1\) and \(z_2\) exchanged is another <Cite k="hatcher2002" loc="Example 4.45" />. So the Hopf map is a fibre bundle
	\(S^1\to S^3\to S^2\): fibre, total space and base are all spheres.
</p>

<Figure num="3.7.8" id="fig-hopf" title="The Hopf bundle is locally a product" hint="Drag to rotate · grow the cap">
	<HopfSolidTorus />
	{#snippet caption()}
		The fibres of the Hopf map over a small cap \(U\) of the 2-sphere fill a solid torus, \(U\times S^1\): locally the 3-sphere is a product.
		Grow the cap to almost the whole sphere and it is still a solid torus; the one fibre left over is the core of a second solid torus, and
		\(S^3\) is two solid tori glued together.
	{/snippet}
</Figure>

<p>
	Figure 3.7.8 draws the 3-sphere in ordinary space by stereographic projection, the 3-dimensional version of the projection that flattens
	a globe onto a map. It starts with a cap of radius \(0.6\) radians centred on the equator. The gold circle is the fibre over the cap's
	centre, the teal circles are the fibres over the cap's rim, and together they outline the solid torus \(p^{-1}(U)\cong U\times S^1\). The
	rose circle is the fibre over the opposite point of the sphere, and it threads once through the gold one: any two fibres of the Hopf map
	are linked. Grow the cap. Over the whole sphere minus the rose point's neighbourhood the preimage is still a solid torus, and what is
	left, the fibres near the rose circle, is a second solid torus around it. The 3-sphere is two solid tori glued along their boundary
	torus, and the gluing exchanges “around the tube” with “along the tube”.
</p>

<p>
	Why can the cap never be the whole sphere? A global trivialization would make \(S^3\cong S^2\times S^1\), and that is false, because
	\(\pi_1(S^2\times S^1)\cong\Z\) while \(\pi_1(S^3) = 0\). The Hopf bundle twists, as the Möbius band does, only in a way you cannot see by
	looking at one circle at a time.
</p>

<h3 id="hopf-sequence">What the sequence says</h3>

<p>
	Feed the known groups into the theorem. The fibre \(S^1\) has \(\pi_1 = \Z\) and all higher groups \(0\). The total space \(S^3\) has
	\(\pi_1 = \pi_2 = 0\) and \(\pi_3 = \Z\). Read the sequence row by row, as in Figure 3.7.6:
</p>
\[ \underbrace{\pi_2(S^3)}_{0}\to\pi_2(S^2)\xrightarrow{\ \partial\ }\underbrace{\pi_1(S^1)}_{\Z}\to\underbrace{\pi_1(S^3)}_{0}
	\qquad\Longrightarrow\qquad \pi_2(S^2)\cong\Z, \]
\[ \underbrace{\pi_3(S^1)}_{0}\to\underbrace{\pi_3(S^3)}_{\Z}\xrightarrow{\ p_*\ }\pi_3(S^2)\to\underbrace{\pi_2(S^1)}_{0}
	\qquad\Longrightarrow\qquad \pi_3(S^2)\cong\Z. \]
<p>
	More generally, for every \(n\ge3\) both neighbours \(\pi_n(S^1)\) and \(\pi_{n-1}(S^1)\) are zero, so \(\pi_n(S^3)\cong\pi_n(S^2)\). The
	isomorphism \(p_*\) sends the identity of \(S^3\), which generates \(\pi_3(S^3)\), to the Hopf map itself: the Hopf map generates
	\(\pi_3(S^2)\), and no multiple of it can be deformed to a constant. You can watch the connecting map do the first computation, too. The
	identity of \(S^2\), cut open into a disc, lifts to a disc in \(S^3\) whose rim runs exactly once round the fibre circle; that single
	turn is the generator of \(\pi_1(S^1)\).
</p>

<Remark title="What cutting could not do">
	<p>
		Each hemisphere of \(S^2\) is a disc, with no homotopy at all, and Mayer–Vietoris-style cutting would see nothing between them. The
		bundle sees \(\pi_3(S^2)\) because it does not cut the 2-sphere; it fibres the 3-sphere <em>over</em> it. That is the sense in which
		bundles replace excision.
	</p>
</Remark>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="what-homology-sees">What homology sees</h2>

<p>
	By the theorem that \(K(\pi,1)\) spaces are determined by \(\pi\), the homology of a \(K(\pi,1)\) cell complex depends only on the group
	\(\pi\). This turns topology into algebra in a new direction: for any group \(\pi\), define
</p>
\[ H_n(\pi) := H_n\bigl(K(\pi,1)\bigr), \]
<p>
	the <dfn>homology of the group</dfn> \(\pi\). You can compute it on whichever \(K(\pi,1)\) is most convenient, and you already know how
	from <Ref to="homology/exact-sequences" hash="cellular-homology" />.
</p>

<ul>
	<li>
		\(\pi = \Z\): the circle gives \(H_0 = \Z\), \(H_1 = \Z\), and nothing above.
	</li>
	<li>
		\(\pi = \Z^2\): the torus gives \(\Z,\ \Z^2,\ \Z\) in degrees \(0, 1, 2\).
	</li>
	<li>
		\(\pi = F_2\), the free group: the figure eight gives \(\Z,\ \Z^2\), and \(0\) above degree \(1\).
	</li>
	<li>
		The Klein bottle's group, with the cellular computation of <Ref to="homology/exact-sequences" hash="torus-and-klein" />: \(\Z,\
		\Z\oplus\Z/2,\ 0\).
	</li>
	<li>
		\(\pi = \Z/2\): the only \(K(\Z/2,1)\) on our list is \(\RP^\infty\). It has one cell in each dimension, and by the computation of
		\(\RP^n\) in Chapter 3.6 its cellular boundary maps are \(d_k = 1 + (-1)^k\), alternately \(0\) and \(2\). So \(H_k(\Z/2)\cong\Z/2\)
		for every odd \(k\), and \(0\) for every even \(k\gt0\): nonzero in infinitely many degrees.
	</li>
</ul>

<p>
	The last line has a consequence you can state without any homology. A cell complex of dimension \(d\) has no cells above dimension
	\(d\), so its homology vanishes above degree \(d\). Since \(H_k(\Z/2)\ne0\) for arbitrarily large \(k\), <em>no finite-dimensional
	cell complex is a \(K(\Z/2,1)\)</em>. Only an infinite-dimensional space can have exactly one nontrivial homotopy group and have it be
	\(\Z/2\). The same is true for every group with an element of finite order <Cite k="hatcher2002" loc="Prop. 2.45" />.
</p>

<p>
	In degree \(1\), group homology is something you have met: \(H_1(\pi)\) is the <Term t="abelianization">abelianization</Term>
	\(\pi^{\mathrm{ab}}\), by the <Term t="hurewicz-theorem">Hurewicz theorem</Term> \(H_1(X)\cong\pi_1(X)^{\mathrm{ab}}\) of <Ref
		to="homology/invariance"
	/>. Check it on the Klein bottle. Its fundamental group is generated by two loops \(a, b\) with the single relation \(abab^{-1} = 1\),
	read off its gluing word. Making the group abelian and writing it additively turns the relation into \(a + b + a - b = 2a = 0\), so
	\(\pi^{\mathrm{ab}}\cong\Z/2\oplus\Z\): exactly the \(H_1\) found by cellular homology.
</p>

<p>
	Homology also sees bundles themselves, through the <Term t="euler-characteristic">Euler characteristic</Term>. For a bundle \(F\to
	E\to B\) whose fibre and connected base are finite cell complexes,
</p>
\[ \chi(E) = \chi(F)\cdot\chi(B). \]
<p>
	For a product this is the count of cells in \(B\times F\), whose cells are products of cells; that it survives twisting is a theorem we
	will not prove. Check it: the torus and the Klein bottle have \(\chi = 0 = 0\cdot 0\), and the Hopf bundle has \(\chi(S^3) = 0 =
	\chi(S^1)\cdot\chi(S^2) = 0\cdot 2\). The general tool that computes the homology of a bundle from its fibre and base is the Serre
	spectral sequence of <Ref to="big-picture/homological-algebra" />.
</p>

<KeyIdea>
	<p>
		Homology loses information that homotopy keeps (the order of loops, \(\pi_3(S^2)\)), but on \(K(\pi,1)\) spaces it loses nothing
		about the space that the group did not already contain. For those spaces, computing homology is computing invariants of a group.
	</p>
</KeyIdea>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="exercises">Exercises</h2>

<Exercise level={1} title="Which maps are bundles?">
	<p>
		For each map, describe the fibre over every point and decide whether the map is a fibre bundle. (a) The projection \(T^2 = S^1\times
		S^1\to S^1\) onto the first factor. (b) The height map \(S^2\to[-1,1]\). (c) The map \(S^1\to S^1\), \(z\mapsto z^2\), on the unit
		circle in \(\C\). (d) The projection of the closed disc onto the interval \([-1,1]\), \((x,y)\mapsto x\).
	</p>
	{#snippet solution()}
		<p>
			(a) Every fibre is a circle \(\set{b}\times S^1\), and the map is a product, so it is a bundle (a product bundle). (b) Fibres are
			circles of latitude for \(-1\lt c\lt1\) and single points at \(c = \pm1\). Not a bundle: a trivialization near the north pole would
			make the fibre over the pole a circle. (c) Every fibre is two opposite points \(\pm w\). Every arc shorter than a half circle in the
			target has two disjoint arcs above it, each mapped homeomorphically, so this is a covering space with a two-point fibre: the double
			cover. (d) The fibre over \(x\) is a vertical segment of length \(2\sqrt{1-x^2}\), a point at \(x = \pm1\). Not a bundle, for the same
			reason as (b).
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="The two-turn spiral">
	<p>
		Let \(p\colon[0,2)\to S^1\), \(p(t) = (\cos 2\pi t, \sin 2\pi t)\). (a) Show that every fibre has exactly two points. (b) Show that no
		open arc \(U\) containing \((1,0)\) is evenly covered. (c) Over which points of \(S^1\) is \(p\) locally trivial?
	</p>
	{#snippet hint()}Look at the piece of \(p^{-1}(U)\) that contains \(t = 0\).{/snippet}
	{#snippet solution()}
		<p>
			(a) The point at \(\beta\) turns, \(0\le\beta\lt1\), has preimages \(\beta\) and \(\beta+1\), both in \([0,2)\), and no others.
		</p>
		<p>
			(b) Let \(U\) be an open arc around \((1,0)\). The piece of \(p^{-1}(U)\) containing \(0\) is an interval \([0,a)\), and \(p\) maps it
			onto only the part of \(U\) from \((1,0)\) counter-clockwise. If \(U\) were evenly covered, the piece containing \(0\) would be a
			sheet mapped onto all of \(U\). So \(U\) is not evenly covered. (Even counting points: \(p^{-1}(U)\) has three connected pieces,
			\([0,a)\), an interval around \(1\), and \((2-a', 2)\), while \(U\times\set{\text{2 points}}\) has two.)
		</p>
		<p>
			(c) Over every point except \((1,0)\): any arc that avoids \((1,0)\) has as preimage two disjoint open arcs, one in \((0,1)\) and one in
			\((1,2)\), each mapped homeomorphically. Local triviality fails at exactly one point, which is enough to spoil it.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="The sequence of the double cover">
	<p>
		Write out the low end of the long exact sequence for the double cover \(p\colon S^1\to S^1\), \(z\mapsto z^2\), with basepoint \(1\).
		(a) What is \(p_*\colon\pi_1(S^1)\to\pi_1(S^1)\) as a map \(\Z\to\Z\)? (b) What does \(\partial\colon\pi_1(S^1)\to\pi_0(F)\) do, where
		\(F = \set{1,-1}\)? (c) Check exactness at \(\pi_1\) of the base and at \(\pi_0(F)\).
	</p>
	{#snippet solution()}
		<p>
			(a) The loop going once round the source is sent to a loop going twice round the target, so \(p_*(n) = 2n\): multiplication by \(2\).
			It is injective, as Corollary “covering spaces” promises.
		</p>
		<p>
			(b) Lift a loop of winding number \(n\) in the base, starting at \(1\) upstairs. Each full turn below moves the lift half a turn
			above, so it ends at \(1\) if \(n\) is even and at \(-1\) if \(n\) is odd. So \(\partial(n) = (-1)^n\).
		</p>
		<p>
			(c) At \(\pi_1\) of the base: the image of \(p_*\) is the even numbers, and the elements sent by \(\partial\) to the chosen point \(1\)
			are also the even numbers. They agree. At \(\pi_0(F)\): the next map goes to \(\pi_0(S^1)\), a single point, so everything goes to the
			chosen point, and the image of \(\partial\) is all of \(\set{1, -1}\). They agree too. Note that \(\partial\) is onto but not
			injective, because the total space \(S^1\) is not simply connected.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Not aspherical">
	<p>
		(a) Explain why \(S^2\) is not a \(K(\pi,1)\). (b) Use the double cover \(S^2\to\RP^2\) to compute \(\pi_2(\RP^2)\), and conclude
		that \(\RP^2\) is not a \(K(\pi,1)\) either. (c) Is \(S^1\times S^2\) a \(K(\pi,1)\)? Is \(S^1\times S^1\times S^1\)?
	</p>
	{#snippet solution()}
		<p>
			(a) \(S^2\) is simply connected, so it could only be a \(K(\pi,1)\) for the trivial group, which would make every homotopy group zero.
			But \(\pi_2(S^2)\cong\Z\), generated by the identity.
		</p>
		<p>
			(b) The map identifying opposite points is a covering with a two-point fibre. By Corollary “covering spaces”,
			\(\pi_2(\RP^2)\cong\pi_2(S^2)\cong\Z\neq0\).
		</p>
		<p>
			(c) \(\pi_2(S^1\times S^2)\cong\pi_2(S^1)\oplus\pi_2(S^2) = 0\oplus\Z\), so no. The 3-torus is the product of three \(K(\Z,1)\)s,
			so it is a \(K(\Z^3,1)\): its universal cover is \(\R^3\), contractible.
		</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Spheres from the Hopf bundle">
	<p>
		Use the Hopf bundle \(S^1\to S^3\to S^2\) and the facts \(\pi_1(S^3) = \pi_2(S^3) = 0\), \(\pi_3(S^3)\cong\Z\). (a) Show that
		\(\pi_1(S^2) = 0\). (b) Compute \(\pi_2(S^2)\) and \(\pi_3(S^2)\). (c) Show that \(\pi_n(S^2)\cong\pi_n(S^3)\) for every \(n\ge3\). (d)
		Which of your answers differ from \(H_n(S^2)\)?
	</p>
	{#snippet solution()}
		<p>
			(a) The sequence contains \(\pi_1(S^3)\to\pi_1(S^2)\to\pi_0(S^1)\), that is \(0\to\pi_1(S^2)\to\ast\). Exactness at \(\pi_1(S^2)\):
			the kernel of the map to \(\ast\) is everything, and it equals the image of \(0\). So \(\pi_1(S^2) = 0\).
		</p>
		<p>
			(b) \(0 = \pi_2(S^3)\to\pi_2(S^2)\xrightarrow{\partial}\pi_1(S^1)\cong\Z\to\pi_1(S^3) = 0\) makes \(\partial\) an isomorphism:
			\(\pi_2(S^2)\cong\Z\). And \(0 = \pi_3(S^1)\to\pi_3(S^3)\to\pi_3(S^2)\to\pi_2(S^1) = 0\) gives \(\pi_3(S^2)\cong\pi_3(S^3)\cong\Z\).
		</p>
		<p>
			(c) For \(n\ge3\), the neighbours \(\pi_n(S^1)\) and \(\pi_{n-1}(S^1)\) are both \(0\) (\(n-1\ge2\)), so \(p_*\) is an isomorphism.
		</p>
		<p>(d) \(\pi_3(S^2)\cong\Z\) but \(H_3(S^2) = 0\); the others agree with homology.</p>
	{/snippet}
</Exercise>

<Exercise level={3} title="The Klein bottle is aspherical">
	<p>
		Let \(a, b\) be the maps of the plane \(a(x,y) = (x+1,\ -y)\) (a glide: step right and reflect) and \(b(x,y) = (x,\ y+1)\) (step up).
		The Klein bottle is the plane with each point identified with all its images under compositions of \(a\), \(b\) and their inverses;
		the projection \(\R^2\to K\) is a covering with the unit square as a tile. (a) Check that \(a\,b\,a^{-1} = b^{-1}\). (b) The loops \(a\)
		and \(b\) at the image of \((0,0)\) lift to the segments from \((0,0)\) to \(a(0,0) = (1,0)\) and to \(b(0,0) = (0,1)\). A lift of a
		product of loops is built piece by piece, and the lift of the loop “first \(\alpha\), then \(\beta\)” ends at \(g_\alpha(g_\beta(0,0))\),
		where \(g_\alpha, g_\beta\) are the corresponding maps. Where do the lifts of \(ab\) and \(ba\) end? Conclude that \(\pi_1(K)\) is not
		abelian. (c) Why is \(K\) a \(K(\pi,1)\)?
	</p>
	{#snippet solution()}
		<p>
			(a) \(a^{-1}(x,y) = (x-1,\ -y)\). Then \(b\) gives \((x-1,\ -y+1)\), and \(a\) gives \((x,\ y-1)\), which is \(b^{-1}(x,y)\).
		</p>
		<p>
			(b) \(ab\) ends at \(a(b(0,0)) = a(0,1) = (1,-1)\), and \(ba\) ends at \(b(a(0,0)) = b(1,0) = (1,1)\). Homotopic loops have lifts
			with the same end point, so \(ab\not\simeq ba\): \(\pi_1(K)\) is not abelian. Notice that the relation in (a) says “carrying \(b\)
			once along \(a\) reverses it”, the Klein bottle's twist; the gluing word \(abab^{-1}\) of Chapter 2.2 says the same with the letters
			labelled differently.
		</p>
		<p>(c) Its universal cover is the plane, which is contractible, so by Corollary “a contractible covering space” it is aspherical.</p>
	{/snippet}
</Exercise>

<Exercise level={2} title="Which surfaces are circle bundles?">
	<p>
		Use \(\chi(E) = \chi(F)\,\chi(B)\). (a) Which closed surfaces can be circle bundles over a circle? (b) Can the 2-sphere be a bundle with
		circle fibres over any finite cell complex? (c) Check the formula on the double cover \(S^1\to S^1\) and on \(S^2\to\RP^2\).
	</p>
	{#snippet solution()}
		<p>
			(a) \(\chi(E) = \chi(S^1)\chi(S^1) = 0\). The closed surfaces with \(\chi = 0\) are the torus and the Klein bottle, and both occur,
			as products and twisted products.
		</p>
		<p>(b) No: \(\chi(S^2) = 2\), but \(\chi(S^1)\chi(B) = 0\cdot\chi(B) = 0\).</p>
		<p>
			(c) For a covering with an \(m\)-point fibre, \(\chi(F) = m\), so \(\chi(E) = m\,\chi(B)\). The double cover of the circle: \(0 =
			2\cdot0\). \(S^2\to\RP^2\): \(2 = 2\cdot1\), and indeed \(\chi(\RP^2) = 1\).
		</p>
	{/snippet}
</Exercise>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="summary">Summary</h2>

<Recap>
	<ul>
		<li>The <strong>fibre</strong> of \(p\colon E\to B\) over \(b\) is \(p^{-1}(b)\). Equal fibres everywhere are not enough for a bundle.</li>
		<li>
			A <strong>fibre bundle</strong> is locally a product: near every point, \(p^{-1}(U)\cong U\times F\), fibre by fibre. It may be
			globally twisted: the Möbius band and the Klein bottle are, the cylinder and torus are not.
		</li>
		<li>
			A <strong>covering space</strong> is a bundle with discrete fibre. Paths and homotopies lift uniquely, so the end point of a lifted
			loop is a homotopy invariant; for the helix it is the winding number. Bundles in general have the homotopy lifting property: they are
			<strong>fibrations</strong>.
		</li>
		<li>
			\(\pi_n(X)\) is maps \((I^n,\partial I^n)\to(X,x_0)\), equivalently based maps of \(S^n\), up to homotopy. It is abelian for
			\(n\ge2\), because boxes in a square can slide round each other.
		</li>
		<li>
			A bundle gives the long exact sequence \(\cdots\to\pi_n(F)\to\pi_n(E)\to\pi_n(B)\xrightarrow{\partial}\pi_{n-1}(F)\to\cdots\). The
			connecting map lifts a disc and reads off its rim in the fibre. Coverings induce isomorphisms on \(\pi_n\), \(n\ge2\).
		</li>
		<li>
			A <strong>\(K(\pi,1)\)</strong> has \(\pi_1 = \pi\) and no higher homotopy; a contractible universal cover makes a space one. Examples:
			\(S^1\), \(T^2\), graphs, surfaces other than \(S^2,\RP^2\), knot complements, \(\RP^\infty\). Non-examples: \(S^2\), \(\RP^2\).
		</li>
		<li>
			The Hopf bundle \(S^1\to S^3\to S^2\) gives \(\pi_2(S^2)\cong\pi_3(S^2)\cong\Z\), and \(S^3\) is two solid tori.
		</li>
		<li>
			A \(K(\pi,1)\) is determined by \(\pi\) up to homotopy, so its homology is the <strong>homology of the group</strong>; \(H_1(\pi) =
			\pi^{\mathrm{ab}}\), and \(H_k(\Z/2)\ne0\) for all odd \(k\), so \(\Z/2\) has no finite-dimensional \(K(\pi,1)\). For bundles,
			\(\chi(E) = \chi(F)\chi(B)\).
		</li>
	</ul>
</Recap>

<!-- ───────────────────────────────────────────────────────────────────── -->
<h2 id="further-reading">Further reading</h2>

<FurtherReading
	items={[
		{
			title: 'Algebraic Topology, §1.3, §1.B and §4.1–4.2',
			author: 'Allen Hatcher',
			url: 'https://pi.math.cornell.edu/~hatcher/AT/ATpage.html',
			note: 'Covering spaces and lifting in §1.3, K(G,1) spaces in §1.B, homotopy groups in §4.1, and fibre bundles with their long exact sequence in §4.2, including the Hopf bundle (Example 4.45). The natural next step after this chapter.',
			kind: 'book',
			free: true
		},
		{
			title: 'A Concise Course in Algebraic Topology',
			author: 'J. Peter May',
			url: 'https://www.math.uchicago.edu/~may/CONCISE/ConciseRevised.pdf',
			note: 'Covering spaces as groupoid actions, then fibrations, cofibrations and the long exact sequence in a few brisk chapters. Best after Hatcher.',
			kind: 'book',
			free: true
		},
		{
			title: 'The Topology of Fibre Bundles',
			author: 'Norman Steenrod',
			url: 'https://doi.org/10.1515/9781400883875',
			note: 'The classic of 1951, which fixed the definition used today: bundles, their structure groups, the homotopy sequence and the classification of bundles over spheres.',
			kind: 'book'
		},
		{
			title: 'Hopf fibration video',
			author: 'Niles Johnson',
			url: 'https://nilesjohnson.net/hopf.html',
			note: 'A short animation of the fibres of the Hopf map, drawn by stereographic projection as in Figure 3.7.8, with the nested tori and linked circles.',
			kind: 'video',
			free: true
		},
		{
			title: 'Algebraic Topology',
			author: 'Tammo tom Dieck',
			url: 'https://doi.org/10.4171/048',
			note: 'A modern, careful treatment of covering spaces, fibrations and the homotopy groups of spheres, for a reader who wants every detail.',
			kind: 'book'
		}
	]}
/>
