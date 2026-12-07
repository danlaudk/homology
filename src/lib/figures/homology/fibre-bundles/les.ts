// Data for Figure 3.7.6 "The long exact sequence, step by step" (LesStaircase.svelte).
//
// Each bundle F → E → B gives rows n = 3, 2, 1, 0 of the long exact sequence
//   ⋯ → πₙ(F) --i_*--> πₙ(E) --p_*--> πₙ(B) --∂--> πₙ₋₁(F) → ⋯ → π₁(B) --∂--> π₀(F) → π₀(E) → π₀(B)
// drawn as a 4×3 grid (rows n, columns F/E/B), with a diagonal ∂ arrow from
// B in row n down to F in row n − 1. π₀ terms are pointed sets (∗ = one point,
// written \ast); πₙ for n ≥ 1 are groups.

export type Col = 'F' | 'E' | 'B';
export type CellId = `${number}-${Col}`;

export const cellId = (row: number, col: Col): CellId => `${row}-${col}`;

export interface Step {
	/** one sentence of explanation */
	sentence: string;
	/** the exact piece of the sequence, as displayed TeX */
	tex: string;
	/** cells (and the arrows between them) to highlight with a gold border */
	highlight: CellId[];
	/** cells newly pinned down by this step */
	deduce: { cell: CellId; tex: string }[];
}

export interface Bundle {
	id: string;
	label: string;
	/** TeX names of the three spaces, shown under the column headers */
	spaces: { F: string; E: string; B: string };
	/** values known before any deduction (cells absent here start as "?") */
	known: { cell: CellId; tex: string }[];
	steps: Step[];
}

const rows = [3, 2, 1, 0];

export const bundles: Bundle[] = [
	{
		id: 'helix',
		label: 'Helix ℝ → S¹',
		spaces: { F: '\\Z', E: '\\R', B: 'S^1' },
		known: [
			{ cell: cellId(3, 'F'), tex: '0' },
			{ cell: cellId(2, 'F'), tex: '0' },
			{ cell: cellId(1, 'F'), tex: '0' },
			{ cell: cellId(0, 'F'), tex: '\\Z' },
			{ cell: cellId(3, 'E'), tex: '0' },
			{ cell: cellId(2, 'E'), tex: '0' },
			{ cell: cellId(1, 'E'), tex: '0' },
			{ cell: cellId(0, 'E'), tex: '\\ast' }
		],
		steps: [
			{
				sentence: 'Both rows 3 and 2 sit between two zeros: exactness forces πₙ(S¹) = 0 for n ≥ 2.',
				tex: '0 = \\pi_n(\\R) \\to \\pi_n(S^1) \\to \\pi_{n-1}(\\Z) = 0 \\quad (n = 3, 2)',
				highlight: [cellId(3, 'E'), cellId(3, 'B'), cellId(2, 'E'), cellId(2, 'B'), cellId(1, 'F')],
				deduce: [
					{ cell: cellId(3, 'B'), tex: '0' },
					{ cell: cellId(2, 'B'), tex: '0' }
				]
			},
			{
				sentence:
					'Row 1: π₁(ℝ) = 0 feeds in, and π₀(ℝ) = ∗ swallows everything on the way out, so ∂ is a bijection onto π₀(ℤ) — the end point of the lift.',
				tex: '0 = \\pi_1(\\R) \\to \\pi_1(S^1) \\xrightarrow{\\partial} \\pi_0(\\Z) = \\Z \\to \\pi_0(\\R) = \\ast',
				highlight: [cellId(1, 'E'), cellId(1, 'B'), cellId(0, 'F'), cellId(0, 'E')],
				deduce: [{ cell: cellId(1, 'B'), tex: '\\Z' }]
			}
		]
	},
	{
		id: 'plane',
		label: 'Plane ℝ² → T²',
		spaces: { F: '\\Z^2', E: '\\R^2', B: 'T^2' },
		known: [
			{ cell: cellId(3, 'F'), tex: '0' },
			{ cell: cellId(2, 'F'), tex: '0' },
			{ cell: cellId(1, 'F'), tex: '0' },
			{ cell: cellId(0, 'F'), tex: '\\Z^2' },
			{ cell: cellId(3, 'E'), tex: '0' },
			{ cell: cellId(2, 'E'), tex: '0' },
			{ cell: cellId(1, 'E'), tex: '0' },
			{ cell: cellId(0, 'E'), tex: '\\ast' }
		],
		steps: [
			{
				sentence: 'Both rows 3 and 2 sit between two zeros: exactness forces πₙ(T²) = 0 for n ≥ 2.',
				tex: '0 = \\pi_n(\\R^2) \\to \\pi_n(T^2) \\to \\pi_{n-1}(\\Z^2) = 0 \\quad (n = 3, 2)',
				highlight: [cellId(3, 'E'), cellId(3, 'B'), cellId(2, 'E'), cellId(2, 'B'), cellId(1, 'F')],
				deduce: [
					{ cell: cellId(3, 'B'), tex: '0' },
					{ cell: cellId(2, 'B'), tex: '0' }
				]
			},
			{
				sentence:
					'Row 1: π₁(ℝ²) = 0 feeds in, and π₀(ℝ²) = ∗ swallows everything on the way out, so ∂ is a bijection onto π₀(ℤ²).',
				tex: '0 = \\pi_1(\\R^2) \\to \\pi_1(T^2) \\xrightarrow{\\partial} \\pi_0(\\Z^2) = \\Z^2 \\to \\pi_0(\\R^2) = \\ast',
				highlight: [cellId(1, 'E'), cellId(1, 'B'), cellId(0, 'F'), cellId(0, 'E')],
				deduce: [{ cell: cellId(1, 'B'), tex: '\\Z^2' }]
			}
		]
	},
	{
		id: 'hopf',
		label: 'Hopf S³ → S²',
		spaces: { F: 'S^1', E: 'S^3', B: 'S^2' },
		known: [
			{ cell: cellId(3, 'F'), tex: '0' },
			{ cell: cellId(2, 'F'), tex: '0' },
			{ cell: cellId(1, 'F'), tex: '\\Z' },
			{ cell: cellId(0, 'F'), tex: '\\ast' },
			{ cell: cellId(3, 'E'), tex: '\\Z' },
			{ cell: cellId(2, 'E'), tex: '0' },
			{ cell: cellId(1, 'E'), tex: '0' },
			{ cell: cellId(0, 'E'), tex: '\\ast' }
		],
		steps: [
			{
				sentence: 'Between a 0 and a ∗, the map in between has no room: π₁(S²) = 0.',
				tex: '0 = \\pi_1(S^3) \\to \\pi_1(S^2) \\to \\pi_0(S^1) = \\ast',
				highlight: [cellId(1, 'E'), cellId(1, 'B'), cellId(0, 'F')],
				deduce: [{ cell: cellId(1, 'B'), tex: '0' }]
			},
			{
				sentence: 'Between two zeros, ∂ is an isomorphism: π₂(S²) ≅ ℤ.',
				tex: '0 = \\pi_2(S^3) \\to \\pi_2(S^2) \\xrightarrow{\\partial} \\pi_1(S^1) \\cong \\Z \\to \\pi_1(S^3) = 0',
				highlight: [cellId(2, 'E'), cellId(2, 'B'), cellId(1, 'F'), cellId(1, 'E')],
				deduce: [{ cell: cellId(2, 'B'), tex: '\\Z' }]
			},
			{
				sentence: 'Again between two zeros, ∂ is an isomorphism: π₃(S²) ≅ ℤ.',
				tex: '0 = \\pi_3(S^1) \\to \\pi_3(S^3) = \\Z \\to \\pi_3(S^2) \\to \\pi_2(S^1) = 0',
				highlight: [cellId(3, 'F'), cellId(3, 'E'), cellId(3, 'B'), cellId(2, 'F')],
				deduce: [{ cell: cellId(3, 'B'), tex: '\\Z' }]
			}
		]
	},
	{
		id: 'product',
		label: 'Product T² → S¹',
		spaces: { F: 'S^1', E: 'T^2', B: 'S^1' },
		known: [
			{ cell: cellId(3, 'F'), tex: '0' },
			{ cell: cellId(2, 'F'), tex: '0' },
			{ cell: cellId(1, 'F'), tex: '\\Z' },
			{ cell: cellId(0, 'F'), tex: '\\ast' },
			{ cell: cellId(3, 'B'), tex: '0' },
			{ cell: cellId(2, 'B'), tex: '0' },
			{ cell: cellId(1, 'B'), tex: '\\Z' },
			{ cell: cellId(0, 'B'), tex: '\\ast' }
		],
		steps: [
			{
				sentence: 'Both rows 3 and 2 sit between two zeros: exactness forces πₙ(T²) = 0 for n ≥ 2.',
				tex: '0 = \\pi_n(S^1) \\to \\pi_n(T^2) \\to \\pi_n(S^1) = 0 \\quad (n = 3, 2)',
				highlight: [cellId(3, 'F'), cellId(3, 'E'), cellId(3, 'B'), cellId(2, 'F'), cellId(2, 'E'), cellId(2, 'B')],
				deduce: [
					{ cell: cellId(3, 'E'), tex: '0' },
					{ cell: cellId(2, 'E'), tex: '0' }
				]
			},
			{
				sentence:
					'Exactness gives 0 → ℤ → π₁(T²) → ℤ → 0, which on its own does not pin down the middle group. This bundle has a section (it is a product), which splits the sequence: π₁(T²) ≅ ℤ².',
				tex: '0 = \\pi_2(S^1) \\to \\pi_1(S^1) \\to \\pi_1(T^2) \\to \\pi_1(S^1) \\to \\pi_0(S^1) = \\ast',
				highlight: [cellId(2, 'F'), cellId(1, 'F'), cellId(1, 'E'), cellId(1, 'B'), cellId(0, 'B')],
				deduce: [{ cell: cellId(1, 'E'), tex: '\\Z^2' }]
			}
		]
	}
];

/** The value shown in a cell after steps 0..stepIndex have been applied. */
export function valueAt(bundle: Bundle, stepIndex: number, cell: CellId): { tex: string; state: 'known' | 'unknown' | 'deduced' } {
	const k = bundle.known.find((x) => x.cell === cell);
	if (k) return { tex: k.tex, state: 'known' };
	for (let i = 0; i <= stepIndex; i++) {
		const d = bundle.steps[i]?.deduce.find((x) => x.cell === cell);
		if (d) return { tex: d.tex, state: 'deduced' };
	}
	return { tex: '?', state: 'unknown' };
}

export { rows };
