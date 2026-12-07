import type { GlossaryEntry } from './types';

const chapter = 'homology/fibre-bundles';

export const entries: GlossaryEntry[] = [
	{
		key: 'fibre-of-a-map',
		term: 'Fibre (of a map)',
		def: 'For a map \\(p\\colon E\\to B\\) and a point \\(b\\in B\\), the preimage \\(p^{-1}(b)\\): everything in \\(E\\) that lands on \\(b\\). For the helix \\(\\R\\to S^1\\) each fibre is a copy of \\(\\Z\\).',
		chapter,
		anchor: 'def-fibre',
		see: ['preimage', 'fibre-bundle']
	},
	{
		key: 'fibre-bundle',
		term: 'Fibre bundle',
		def: 'A map \\(p\\colon E\\to B\\) that is locally a product: every point of \\(B\\) has a neighbourhood \\(U\\) with \\(p^{-1}(U)\\cong U\\times F\\), fibre by fibre. Written \\(F\\to E\\to B\\). It may twist globally, like the Möbius band over the circle.',
		chapter,
		anchor: 'def-fibre-bundle',
		see: ['local-trivialization', 'product-bundle', 'covering-space', 'vector-bundle']
	},
	{
		key: 'local-trivialization',
		term: 'Local trivialization',
		def: 'A homeomorphism \\(p^{-1}(U)\\cong U\\times F\\) that keeps every point over the same point of \\(U\\). A bundle with one near every point is called locally trivial.',
		chapter,
		anchor: 'def-fibre-bundle',
		see: ['fibre-bundle']
	},
	{
		key: 'product-bundle',
		term: 'Product bundle',
		def: 'A bundle with a single trivialization over the whole base, \\(E\\cong B\\times F\\): the cylinder and the torus over a circle, but not the Möbius band or the Klein bottle.',
		chapter,
		anchor: 'def-fibre-bundle',
		see: ['fibre-bundle', 'trivial-bundle']
	},
	{
		key: 'covering-space',
		term: 'Covering space',
		def: 'A fibre bundle \\(p\\colon\\tilde X\\to X\\) with discrete fibre: every point has an evenly covered neighbourhood. Examples: the helix over the circle, the plane over the torus, the double cover \\(z\\mapsto z^2\\).',
		chapter,
		anchor: 'def-covering',
		see: ['evenly-covered', 'path-lifting', 'universal-cover']
	},
	{
		key: 'evenly-covered',
		term: 'Evenly covered',
		def: 'An open set \\(U\\) whose preimage under \\(p\\) is a union of disjoint open sheets, each mapped homeomorphically onto \\(U\\).',
		chapter,
		anchor: 'def-covering',
		see: ['covering-space']
	},
	{
		key: 'path-lifting',
		term: 'Path lifting',
		def: 'In a covering space every path below has exactly one lift starting at a chosen point above, and homotopies lift too. So the end point of a lifted loop is a homotopy invariant.',
		chapter,
		anchor: 'thm-path-lifting',
		see: ['lift', 'covering-space', 'homotopy-lifting-property']
	},
	{
		key: 'homotopy-lifting-property',
		term: 'Homotopy lifting property',
		def: 'A map \\(p\\colon E\\to B\\) has it if every homotopy of maps into \\(B\\), whose first frame has been lifted to \\(E\\), lifts to a homotopy into \\(E\\). Fibre bundles have it for maps of cell complexes.',
		chapter,
		anchor: 'thm-hlp',
		see: ['fibration', 'path-lifting']
	},
	{
		key: 'fibration',
		term: 'Fibration',
		def: 'A map with the homotopy lifting property (for maps of cubes, in the version used here). Every fibre bundle is a fibration, and every fibration has a long exact sequence of homotopy groups.',
		chapter,
		anchor: 'thm-hlp',
		see: ['homotopy-lifting-property', 'les-of-a-fibration']
	},
	{
		key: 'homotopy-group',
		term: 'Homotopy group',
		def: '\\(\\pi_n(X)\\) is the group of homotopy classes of maps from the \\(n\\)-cube into \\(X\\) sending the boundary to a basepoint, or equivalently of based maps of the \\(n\\)-sphere. \\(\\pi_1\\) is the fundamental group; \\(\\pi_n\\) is abelian for \\(n\\ge 2\\). Unlike homology, \\(\\pi_k(S^2)\\) is nonzero for infinitely many \\(k\\).',
		chapter,
		anchor: 'def-homotopy-groups',
		see: ['fundamental-group', 'hopf-fibration', 'hurewicz-theorem']
	},
	{
		key: 'les-of-a-fibration',
		term: 'Long exact sequence of a fibration',
		def: 'For a bundle \\(F\\to E\\to B\\): \\(\\cdots\\to\\pi_n(F)\\to\\pi_n(E)\\to\\pi_n(B)\\xrightarrow{\\partial}\\pi_{n-1}(F)\\to\\cdots\\), exact. The connecting map lifts a sphere of the base, cut open to a disc, and reads off the rim in the fibre.',
		chapter,
		anchor: 'thm-les-fibration',
		see: ['fibration', 'long-exact-sequence', 'homotopy-group']
	},
	{
		key: 'k-pi-1',
		term: 'K(π,1) space (aspherical space)',
		def: 'A path-connected space with \\(\\pi_1 = \\pi\\) and \\(\\pi_n = 0\\) for all \\(n\\ge2\\). A space whose universal cover is contractible is one. Examples: \\(S^1\\), \\(T^2\\), graphs, the Klein bottle, knot complements, \\(\\RP^\\infty\\).',
		chapter,
		anchor: 'def-k-pi-1',
		see: ['universal-cover', 'eilenberg-maclane-space', 'group-homology']
	},
	{
		key: 'universal-cover',
		term: 'Universal cover',
		def: 'A simply connected covering space. The universal cover of the circle is the line, of the torus the plane, of the figure eight an infinite tree.',
		chapter,
		anchor: 'def-universal-cover',
		see: ['covering-space', 'k-pi-1']
	},
	{
		key: 'hopf-fibration',
		term: 'Hopf fibration',
		def: 'The map \\(S^3\\to S^2\\), \\((z_1,z_2)\\mapsto z_1/z_2\\): a fibre bundle with circle fibres, any two of them linked once. Found by Heinz Hopf in 1931; its long exact sequence gives \\(\\pi_2(S^2)\\cong\\pi_3(S^2)\\cong\\Z\\), and it generates \\(\\pi_3(S^2)\\).',
		chapter,
		anchor: 'hopf',
		see: ['fibre-bundle', 'homotopy-group', 'linking-number']
	},
	{
		key: 'group-homology',
		term: 'Homology of a group',
		def: '\\(H_n(\\pi) = H_n(K(\\pi,1))\\), well defined because a \\(K(\\pi,1)\\) is unique up to homotopy equivalence. \\(H_1(\\pi)\\) is the abelianization; \\(H_k(\\Z/2)\\) is \\(\\Z/2\\) in every odd degree.',
		chapter,
		anchor: 'what-homology-sees',
		see: ['k-pi-1', 'abelianization']
	}
];
