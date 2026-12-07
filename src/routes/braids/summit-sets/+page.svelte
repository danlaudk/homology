<script lang="ts">
	// Reading notes on section 5 of Birman–Brendle, "Braids: A Survey": its
	// opening and item (G1), where the summit set is announced. The theory
	// stops there. Two diagrams then show the summit set in B₃, computed for
	// real, and a last, deliberately vaguer part says why the approach matters
	// for the word and conjugacy problems and for invariants.
	import Ornament from '$lib/components/layout/Ornament.svelte';
	import Figure from '$lib/components/prose/Figure.svelte';
	import Definition from '$lib/components/prose/Definition.svelte';
	import Example from '$lib/components/prose/Example.svelte';
	import Warning from '$lib/components/prose/Warning.svelte';
	import Remark from '$lib/components/prose/Remark.svelte';
	import Recap from '$lib/components/prose/Recap.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import ConjugacyTest from '$lib/figures/braids/ConjugacyTest.svelte';
	import SummitLandscape from '$lib/figures/braids/SummitLandscape.svelte';
	import GarsideMap from '$lib/figures/braids/GarsideMap.svelte';
</script>

<svelte:head>
	<title>Climbing to the summit set: Garside's approach to the word and conjugacy problems · Homology &amp; Cohomology</title>
	<meta
		name="description"
		content="The word problem and the conjugacy problem in the braid groups, positive braids, and the summit set: diagrams of summit sets computed in the 3-strand braid group, and a high-level account of what the Garside approach gives."
	/>
</svelte:head>

<main class="main">
	<header class="head">
		<p class="eyebrow">Reading notes · braids · part 4</p>
		<h1 class="gold-text">Climbing to the summit set</h1>
		<p class="sub">Two questions a group has to answer, and Garside's idea for the harder one.</p>
		<Ornament width={240} />
	</header>

	<article class="prose">
		<p class="lead">
			Section 5 of <em>Braids: A Survey</em> leaves configuration spaces behind and asks what one can compute. Given two
			words in the generators of the braid group, do they name the same braid? Do they name conjugate braids? The paper
			follows one method, due to Frank Garside, whose central object is a finite set of conjugates called the summit
			set. These notes read the section's opening and its item (G1), then draw summit sets, and end with a looser
			account of why the method matters. The theory stops at (G1): the later items are only borrowed, in the smallest
			case, to make the pictures truthful.
		</p>

		<h2 id="two-problems">Two questions about a group</h2>

		<p>
			Fix a group \(G\) and a set of generators. A <em>word</em> is a finite string of generators and their inverses.
			Write \([\omega]\) for the element the word \(\omega\) names, and \(\{\omega\}\) for its conjugacy class. The paper
			poses two problems.
		</p>

		<Definition title="The word problem and the conjugacy problem">
			<ul>
				<li>
					<strong>The word problem.</strong> Given words \(\omega, \omega'\), decide whether
					\([\omega]=[\omega']\).
				</li>
				<li>
					<strong>The conjugacy problem.</strong> Given words \(\omega, \beta\), decide whether
					\(\{\omega\}=\{\beta\}\): that is, whether some \(\alpha\) exists with
					\(\beta=\alpha^{-1}\omega\alpha\). A sharper version asks for such an \(\alpha\).
				</li>
			</ul>
			<p>
				In both cases one also asks how fast the algorithm is: polynomial in the braid index \(n\), in the length of
				the word, or in both?
			</p>
		</Definition>

		<p>
			Both are questions of the same shape: <em>are these two things the same?</em> One way to answer is to find an
			<em>invariant</em>, a quantity that must agree whenever the two things are the same. If the invariant
			disagrees, the answer is no, and it cost one computation. If the invariant is <em>complete</em> (different
			things always give different values), agreement means yes. The whole subject is a trade between these two
			kinds: cheap invariants that settle most cases, and one expensive complete invariant that settles all of them.
		</p>

		<Figure num="7" title="Same braid? Conjugate?" hint="Press letters">
			<ConjugacyTest />
			{#snippet caption()}
				The two problems on braids of \(B_3\), written in \(a=\sigma_1\) and \(b=\sigma_2\). Each line of the table
				is an invariant, cheapest first. The first line where the columns disagree settles the question. The
				normal form (the unique spelling, below) is a complete invariant of a braid; the summit set is a complete
				invariant of a conjugacy class.
			{/snippet}
		</Figure>

		<h2 id="g1">(G1): positive braids</h2>

		<p>
			Garside's method works with half of the group at a time. A braid is <em>positive</em> if some word for it uses
			no inverses. The first item of the paper's list says why that half is a good place to work.
		</p>

		<div class="quote">
			<p>
				Elements of \(B_n\) which can be represented by braid words which only involve positive powers of the
				\(\sigma_i\) are called positive braids. A key fact which was observed by Garside is that the presentation
				(2) not only defines the group \(B_n\), it also defines a monoid \(B_n^+\). He then went on to prove that
				this monoid embeds in the obvious natural way in \(B_n\), in the strong sense that two positive words in
				\(B_n\) define the same element of \(B_n\) if and only if they also define the same element in the monoid
				\(B_n^+\).
			</p>
			<p class="q-src ui">Birman and Brendle, <em>Braids: A Survey</em>, §5.1, (G1)</p>
		</div>

		<p>
			Read it in two steps. The <em>monoid</em> \(B_n^+\) is what you get by keeping only positive words and allowing
			only rewriting by the relations. In \(B_3=\langle a,b\mid aba=bab\rangle\), that is the single rewrite \(aba\leftrightarrow bab\) and
			nothing else. So \(aba\) and \(bab\) are one element of the monoid, while \(aab\) is a different element:
			each has length 3, and the rewrite needs the letters \(a,b,a\) in a row.
			The <em>embedding</em> says that nothing new happens when inverses are allowed: if two positive words become
			equal in the group, by any computation using inverses, they were already equal in the monoid, by positive
			rewriting alone. For a positive braid, cancelling inverses can always be undone.
		</p>

		<p>
			The paper adds the practical point: the relations preserve the length of a positive word. So among positive
			words of a given length there are only finitely many candidates for the spelling of a positive braid. Search
			inside the monoid is finite. The catch comes in the next sentence: all this is of little use unless positive
			braids are more than a small, special subset of \(B_n\). That they are, is (G3).
		</p>

		<Example>
			{#snippet head()}Cancelling inverses is not needed for positive braids{/snippet}
			<p>
				In the group, \(aba\) and \(bab\) are equal because they are so in the monoid. One could also try to prove
				it with inverses, by substituting \(a=\Delta\,b\,\Delta^{-1}\) with \(\Delta=aba\). The embedding says that
				any such proof has a counterpart using the positive rewrite alone. For a word with inverses there is no monoid
				to work in, and cancellation does the work at once: the "Undo, then redo" pair of Figure 7 is one braid in
				three letters and in five, with \(aa^{-1}\) in the middle of the longer one.
			</p>
		</Example>

		<h2 id="summit-set">The summit set, drawn</h2>

		<p>
			Here is the paper's announcement of the idea, in its own words.
		</p>

		<div class="quote">
			<p>
				He found a finite set of conjugates of an arbitrary element \([\omega]\in B_n\), the ‘Summit Set’
				\(\mathcal{S}_\omega\) of \(\omega\), with the properties that if \(\{\omega\}=\{\beta\}\), then
				\(\mathcal{S}_\omega=\mathcal{S}_\beta\), whereas if \(\{\omega\}\neq\{\beta\}\), then
				\(\mathcal{S}_\omega\cap\mathcal{S}_\beta=\emptyset\).
			</p>
			<p class="q-src ui">Birman and Brendle, <em>Braids: A Survey</em>, §5, opening</p>
		</div>

		<p>
			So the summit set is the complete invariant the last section asked for. Two braids are conjugate exactly when
			they have the same summit set, and a summit set belongs to a whole class, not to one member: conjugate braids
			share theirs.
		</p>

		<p>
			The paper defines the summit set through items (G2) to (G10). To read the next figure only four notions are
			needed, and in \(B_3\) they are short to say. <strong>Δ</strong> is the braid \(aba=bab\), the half-twist of all
			three strands. Every braid can be written as a power of \(\Delta\) in front of a positive braid, and the largest
			such power is its <strong>infimum</strong> \(\inf(\omega)\). Every braid also has a unique spelling
			\(\Delta^{\inf(\omega)}s_1\cdots s_k\), in which each \(s_i\) is one of \(a, b, ab, ba\); the number
			\(k\) of pieces is its <strong>canonical length</strong>. Among all conjugates, the largest infimum is
			\(\operatorname{Inf}(\omega)\), and the smallest supremum, where \(\sup=\inf+k\), is
			\(\operatorname{Sup}(\omega)\). Now:
		</p>

		<ul>
			<li>the <strong>summit set</strong> \(\mathcal{S}(\omega)\): the conjugates with \(\inf=\operatorname{Inf}\);</li>
			<li>
				the <strong>super summit set</strong> \(\overline{\mathcal{S}}(\omega)\): those of them with
				\(\sup=\operatorname{Sup}\) too (ElRifai and Morton);
			</li>
			<li>
				the <strong>ultra summit set</strong> \(\mathcal{U}(\omega)\): those of them that lie on a closed circuit of
				<em>cycling</em>, the conjugation that moves the first piece to the back (Gebhardt).
			</li>
		</ul>

		<p>
			The sets are nested, and each is still a complete invariant. The picture below computes them for real in
			\(B_3\), and lays the class out by the two numbers: height is the infimum, distance to the right is the
			canonical length.
		</p>

		<p>
			Take the first braid, \(\omega=\sigma_1\sigma_2^{-1}\). The top row holds six braids, the summit set; four
			of them have the shortest spelling, the super summit set; and cycling runs round all four in one closed
			circuit. The braid itself sits on the top row, at \(\inf=-1\) and length 2. So it is already at the summit
			of its class, but it took conjugating to see the whole of the top row.
		</p>

		<Figure num="8" title="A conjugacy class as a landscape" hint="Click a cell">
			<SummitLandscape />
			{#snippet caption()}
				Every conjugate of the chosen braid that a conjugator of at most five letters reaches, placed by its
				infimum (up) and its canonical length (right). The summit set is the top row, gold; the super summit set is
				its left end, teal. Click a cell to see the braids in it and the conjugators that reach them.
			{/snippet}
		</Figure>

		<Remark>
			<p>
				The top row and the teal cells are exact: the climb by cycling and decycling reaches the top from any
				braid, and the ultra summit set is closed under conjugation by the six divisors of \(\Delta\), so it can
				be closed up without a search. The rows below, and the counts in them, come from the bounded search over
				words of at most five letters: widen it and they grow, but the top row does not. That is the paper's
				difficulty \((\star)\), seen from below: the whole set is what has to be computed, and in general its
				size is unpredictable.
			</p>
		</Remark>

		<Remark>
			<p>
				Look at the shape below the summit. Conjugating can lower a braid's infimum as far as you like, so the
				class is infinite; but the exponent sum is the same for all conjugates, and it is \(3\inf\) plus the total
				length of the pieces. So a lower infimum forces a longer spelling, and the class lies on a staircase going
				down and to the right. The summit is the top step.
			</p>
		</Remark>

		<Remark>
			<p>
				The paper's remaining point about the summit sets is Sang Jin Lee's: the number of circuits of cycling and
				their length can be arbitrarily large, and how distinct circuits are related is not clear. The fourth braid
				of Figure 8 has eight braids in its super summit set, in two circuits of four. The same shape, with more
				strands, is where the difficulty of \((\star)\) lives.
			</p>
		</Remark>

		<h2 id="why">Why the approach matters, in general terms</h2>

		<p>
			This last part is looser. It says what the Garside approach gives, as of 2026, for the two problems and for
			invariants, and stays at the level of ideas.
		</p>

		<p>
			<strong>One structure, two answers.</strong> The method builds a structure in four steps: positive braids;
			the braid \(\Delta\), large enough that every inverse can be exchanged for a power of \(\Delta^{-1}\); a
			unique spelling for every braid; and, from the spellings, a unique finite set for every conjugacy class.
			The word problem is then a comparison of spellings, and the conjugacy problem a comparison of sets. Both are
			answered in principle. The word problem is also fast. The conjugacy problem is answered, with a conjugator
			supplied, but by computing whole sets whose size nobody can predict in advance.
		</p>

		<p>
			<strong>Invariants, old and new.</strong>	An invariant is anything that conjugate braids must share. The
			method produces a ladder of them, from cheapest to dearest. Cheapest is the exponent sum, one integer. Next
			come \(\operatorname{Inf}\) and \(\operatorname{Sup}\), which need the climb to the summit but no search.
			Then the shape of the summit set: how many braids, in how many circuits of cycling. And at the top of the
			ladder, the set itself, which is complete. The old ones answer "no" quickly in most cases. The new work is
			about the size of the dearest one: the ultra summit set (Gebhardt), the sliding circuit set that replaces
			cycling by a single more natural operation (Gebhardt and González-Meneses, 2010), and a 2025 result of Calvez, Garnier, González-Meneses
			and Wiest: for a <em>rigid</em> braid \(x\), the number of rigid conjugates of \(x^n\) does not just stay bounded
			as \(n\) grows but is periodic in \(n\). That is computational evidence in general, proved for certain
			Garside groups.
		</p>

		<p>
			<strong>What is settled, and what is open.</strong> The paper reports that Garside's algorithm was, at the
			time, exponential in both \(n\) and the length of the word. Since then, special kinds of braid have been
			made fast: <em>periodic</em> braids (Birman, Gebhardt and González-Meneses, 2007), for which the earlier
			algorithms were exponentially slow, and <em>generic</em> braids, which a random braid is with overwhelming
			probability (Ko and Lee, 2006). For fixed \(n\), it is conjectured that the sliding circuit set of a rigid
			braid of Garside length \(L\) has at most \(C\cdot L^{n-2}\) elements, and families of braids are known
			that realise this worst case (Schleimer and Wiest, 2019). The general case, polynomial in both \(n\) and the
			length, remains open as far as these notes have been able to verify. It is exactly \((\star)\).
		</p>

		<p>
			<strong>One more reason to care.</strong> The paper gives one itself: the structure was found in the braid
			group, but it is not special to braids. The same definitions and the same algorithms work for every Artin
			group of finite type, for torus knot groups, and more generally for the class the paper calls Garside
			groups (§5.2). A method that solves the conjugacy problem in all of those groups at once is worth
			understanding in its simplest case, and \(B_3\) is that case.
		</p>

		<Figure num="9" title="The Garside approach, as a map">
			<GarsideMap />
			{#snippet caption()}
				The four steps of the structure, the two problems it answers, the invariants it produces, and the groups
				in which the same structure appears.
			{/snippet}
		</Figure>

		<h2 id="sources">Sources for the last part</h2>

		<ul class="srcs">
			<li>
				J. S. Birman, V. Gebhardt and J. González-Meneses, <em>Conjugacy in Garside groups III: periodic braids</em>,
				arXiv:0609616 (2006).
			</li>
			<li>
				K. H. Ko and J. W. Lee, <em>A fast algorithm to the conjugacy problem on generic braids</em>, arXiv:0611454
				(2006).
			</li>
			<li>
				V. Gebhardt and J. González-Meneses, <em>Solving the conjugacy problem in Garside groups by cyclic sliding</em>,
				arXiv:0809.0948 (2008); and <em>The cyclic sliding operation in Garside groups</em>, Math. Z. (2010).
			</li>
			<li>
				S. Schleimer and B. Wiest, <em>Garside theory and subsurfaces: some examples in braid groups</em>,
				arXiv:1807.01500 (2018–2019).
			</li>
			<li>
				M. Calvez, O. Garnier, J. González-Meneses and B. Wiest, <em>Conjugacy invariants and rigidity in Garside
				groups: a uniformity phenomenon</em>, HAL hal-05230778 (2025).
			</li>
		</ul>

		<Warning>
			<ul>
				<li>
					The status of the general conjugacy problem is stated as these notes found it in the sources above.
					I did not search the literature exhaustively; a result these sources do not mention could change
					the paragraph on what is settled.
				</li>
				<li>
					The conjecture is quoted from its authors' abstract. "Rigid" and "Garside length" have their standard
					me meanings in that paper, and are not defined here.
				</li>
			</ul>
		</Warning>

		<Recap>
			<ul>
				<li>
					The word problem asks whether two words name one element; the conjugacy problem whether they name
					conjugate ones. Invariants answer "no" cheaply; a complete invariant answers "yes" as well.
				</li>
				<li>
					(G1): the positive words form a monoid \(B_n^+\) that embeds in \(B_n\), and its relations preserve
					length, so the search for a spelling is finite.
				</li>
				<li>
					The summit set \(\mathcal{S}(\omega)\) is a finite set of conjugates with
					\(\mathcal{S}_\omega=\mathcal{S}_\beta\) exactly when \(\omega\) and \(\beta\) are conjugate. The
					super summit set and the ultra summit set are smaller ones with the same property.
				</li>
				<li>
					The difficulty \((\star)\): the whole set must be computed, and its size is unpredictable.
				</li>
			</ul>
		</Recap>

		<p class="closing">
			The braid \(\sigma_1\sigma_2^{-1}\) of Figure 8 has a summit set of six braids. That number is small here
			because \(n=3\). The open problem is what it becomes when \(n\) grows. The
			<a href="/braids/right-descent">next page</a> goes back to a small case on purpose: four strands, and one
			question about words that can be answered in full.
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
	.q-src {
		margin: 0.6rem 0 0.4rem;
		font-size: 0.78rem;
		color: var(--ink-faint);
	}
	.srcs {
		font-size: 0.92rem;
		color: var(--ink);
	}
	.srcs li {
		margin-bottom: 0.4rem;
	}
	.closing {
		margin-top: 1.6rem;
		color: var(--ink-bright);
	}
</style>
