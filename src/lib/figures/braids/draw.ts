// Small drawing helpers shared by the configuration-space figures: the
// label colours and two formatters. Nothing here knows about the DOM.

import type { Pt } from '$lib/braids/config';

/** one colour per label, the same in every figure (label 1 gold, 2 teal, 3 violet, 4 blue) */
export const LABEL_CSS = ['var(--gold-bright)', 'var(--teal)', 'var(--violet)', 'var(--blue)'];

/** a polyline as an SVG path */
export function pathD(pts: readonly Pt[], close = false): string {
	if (!pts.length) return '';
	let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
	for (let i = 1; i < pts.length; i++) d += `L${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)}`;
	return close ? `${d}Z` : d;
}

/** a complex number for a TeX readout: "1.20 - 0.50i" (never "-0.00") */
export function complexTeX(z: Pt): string {
	/** two decimals, and a value that rounds to zero is printed without a sign */
	const num = (v: number) => (Math.abs(v) < 0.005 ? '0.00' : Math.abs(v).toFixed(2));
	const re = z[0] < -0.005 ? `-${num(z[0])}` : num(z[0]);
	const im = z[1] < -0.005 ? `- ${num(z[1])}i` : `+ ${num(z[1])}i`;
	return `${re} ${im}`;
}

// ── braid diagrams ────────────────────────────────────────────────────────

/** one strand of a braid drawn from top to bottom: its position at every row, and the rows where it passes under */
export interface Strand {
	x: number[];
	under: number[];
}

/**
 * The strands of a positive braid word, one row per letter. Strand i starts
 * in position i. At the letter σᵢ the strands in positions i and i + 1 change
 * places, and the one moving to the left passes over, as in the book's knots
 * chapter.
 */
export function braidStrands(word: readonly number[], n: number): Strand[] {
	const strands = Array.from({ length: n }, (_, i) => ({ x: [i], under: [] as number[] }));
	const at = Array.from({ length: n }, (_, i) => i);
	word.forEach((i, row) => {
		const left = at[i - 1];
		const right = at[i];
		for (const st of strands) st.x.push(st.x[row]);
		strands[right].x[row + 1] = i - 1;
		strands[left].x[row + 1] = i;
		strands[left].under.push(row);
		at[i - 1] = right;
		at[i] = left;
	});
	return strands;
}

/** the pieces of one strand as SVG path data, rows one unit apart; a gap of the given length is left where it passes under */
export function strandPieces(st: Strand, gap: number): string[] {
	const out: string[] = [];
	const pt = (x: number, y: number): string => `${x.toFixed(2)} ${y.toFixed(2)}`;
	for (let k = 0; k + 1 < st.x.length; k++) {
		const [x0, x1] = [st.x[k], st.x[k + 1]];
		if (x0 === x1 || !st.under.includes(k)) {
			out.push(`M${pt(x0, k)}L${pt(x1, k + 1)}`);
			continue;
		}
		// a diagonal of length √2: the gap is measured along it, centred on the crossing
		const h = gap / 2 / Math.SQRT2;
		const at = (t: number): string => pt(x0 + (x1 - x0) * t, k + t);
		out.push(`M${at(0)}L${at(0.5 - h)}`);
		out.push(`M${at(0.5 + h)}L${at(1)}`);
	}
	return out;
}
