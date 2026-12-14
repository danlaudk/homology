<p align="center">
  <img src="docs/banner.gif" alt="The book’s home page: the title Homology &amp; Cohomology beside a glowing glass torus that turns and responds to the pointer" width="100%">
</p>

# Homology & Cohomology: an illustrated journey

> **AI-generated.** Almost all of the text, figures and code here were written by Claude (Anthropic's AI model).
> A human chose the topics, read the pages, and steered the work. Treat it as a textbook still being written: it
> can contain mistakes, and parts of it will change.

This is my own textbook, still being written. I'm reading it to learn the mathematics and adding new pages as I
go. It started from an existing AI-written book on homology and cohomology (see [the base book](#the-base-book)
below). Most of the new work is on **braid groups**.

## Reading it

You need [Node.js](https://nodejs.org) installed. Then, in this folder:

```sh
npm install        # once
npm run build      # build the whole book
npm run preview    # then open the address it prints (usually http://localhost:4173)
```

I prefer `preview`: it serves the finished book, so pages load quickly and look exactly as they will when
published. Use `npm run dev` (http://localhost:5173) instead if you're editing pages and want changes to show
up straight away.

## New: braid groups (in progress)

Standalone explanation pages under `/braids/`, each built around one question:

- **Points, labels, loops.** The braid groups as fundamental groups of configuration spaces: points moving
  around in the plane without colliding.
- **The Garside structure of the braid groups.** Positive braids, the half twist Δ, and normal forms. It has
  three subpages: braids and generators, the Garside structure, and its consequences.
- **Climbing to the summit set.** Garside's approach to the word problem and the conjugacy problem.
- **Which letter can come last?** Right descent in B₄.
- **No element of finite order.** What the Dehornoy ordering tells us about the braid groups.
- **Is it ℤ? Is it ℤⁿ?** How the braid groups compare with groups you already know.

Every figure is driven by small engines in `src/lib/braids/` (words, Garside normal form, descent, ordering,
configuration spaces), and those engines have their own tests. The sources they draw on are listed under
[References](#references); the PDFs are kept locally in `braid/` and `hatcher/` but aren't checked in.

The motivation is in `braid/regime-handover.md`. Can a small transformer learn the language of a braid group,
the way one has been shown to learn a Coxeter group? And can the rule it learns be read off its attention
heads? The braid pages build the mathematics that question needs.

## Also new in the main book

- **Chapter 3.7, Fibre Bundles and K(π,1) Spaces.** Fibres, covering spaces, lifting, higher homotopy groups,
  the long exact sequence of a bundle, the Hopf bundle, and group homology. It has eight interactive figures.
- Smaller fixes to earlier chapters as I read them. For example, the Homotopy chapter now defines the
  commutator at the point where it first appears.

## How it's made

I work with Claude in [Claude Code](https://claude.com/claude-code). New material gets its own **git worktree**:
a separate copy of the book on its own branch. It's developed and checked there and only merged in once it
passes. Fibre Bundles was made this way, and the braid pages are being made the same way on the `braids`
branch.

A new page starts from an understanding goal, such as "make the reader see why the braid groups have no
torsion". The `new-explanation-page` skill (in `.claude/`) then runs these steps:

1. A **scout** agent checks what the book already says, and which figures, notation and glossary terms it
   already has.
2. Claude designs the teaching and writes all of the text itself.
3. **Diagrammer** agents build each interactive figure and screenshot it to check it.
4. A fresh **tester** agent runs the book's tests, type-checks and build in a browser. Failures go back to
   whoever built the broken part.

Everything follows a house style guide (`docs/AUTHORING.md`). It fixes the notation, a colour code (gold for
cycles, teal for boundaries, violet for chains, rose for holes), and which chapter may introduce which idea.
Automated checks make sure every cross-reference, glossary term and citation resolves. Quotes and history are
supposed to be checked against primary sources, but stay a little sceptical of them.

When I study, I use Claude as a tutor. The notes from those sessions are kept locally in `tutoring/` and aren't
published.

## References

The sources used for the new material (braid pages and the Fibre Bundles chapter):

- Juan González-Meneses, *Basic results on braid groups*, Annales Mathématiques Blaise Pascal **18**(1) (2011),
  15–59. [ambp.cedram.org](http://ambp.cedram.org/item?id=AMBP_2011__18_1_15_0). Used throughout, especially
  the sections on generators and relations, the configuration-space presentation, Garside structure and
  automorphisms.
- Joan S. Birman and Tara E. Brendle, *Braids: a survey*, in *Handbook of Knot Theory* (Elsevier, 2005).
  [arXiv:math/0409205](https://arxiv.org/abs/math/0409205). Especially §1 (introduction and definitions) and §5
  (the word and conjugacy problems).
- Elisenda Grigsby, Yiyao Huang, Arushi Katyal, Ryan Lin, Pranav Ramakrishnan and Weiya Wang, *Can small
  transformers learn the language of Coxeter groups?* [arXiv:2611.10936](https://arxiv.org/abs/2611.10936)
  (2026). The motivation for the braid pages.
- Allen Hatcher, *Algebraic Topology* (Cambridge University Press, 2002), Chapter 1: the fundamental group,
  van Kampen's theorem and covering spaces. [Free online](https://pi.math.cornell.edu/~hatcher/AT/ATpage.html).

## The base book

The starting point is *Homology & Cohomology: an illustrated journey*, also AI-written. The original is online
at https://neovand.github.io/homology/. It teaches homology and cohomology from first principles, including the
prerequisites, in a prelude and five parts. With Fibre Bundles added, that's now 33 chapters, about 250,000 words
and 280 figures.

- **Prelude.** The shape of a question · How to read mathematics
- **I. Foundations.** Sets and functions · Equivalence and quotients · Groups · Abelian groups and formal sums ·
  Linear algebra
- **II. Shapes.** Spaces and continuity · Gluing · Homotopy · Manifolds and surfaces · Simplicial complexes ·
  The Euler characteristic
- **III. Homology.** Cycles and boundaries · Chains and the boundary operator · Homology groups · Computing
  homology (Smith normal form) · Maps, invariance and fixed-point theorems · Exact sequences and Mayer–Vietoris ·
  *Fibre bundles and K(π,1) spaces* · Knots and links (including braids and Khovanov homology) · Persistent
  homology
- **IV. Cohomology.** Cochains · Cohomology groups · Differential forms · de Rham cohomology · The cup product ·
  Poincaré duality · Sheaves and Čech cohomology · Curvature and characteristic classes
- **V. The bigger picture.** Categories and functors · Homological algebra · Horizons

Each chapter has interactive figures, exercises with hidden hints and solutions, a summary and annotated further
reading. The book also has a glossary (about 700 terms), a notation table, a cheat sheet, and a map of how the
chapters depend on each other.
