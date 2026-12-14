// Pure geometry for drawing a signed braid word: no DOM, no Svelte. A braid
// is drawn top to bottom, one row per letter, columns one unit apart. At
// σᵢ (1-indexed) the strands at positions i − 1, i (0-indexed) swap; the
// strand moving LEFT passes over. At σᵢ⁻¹ the strand moving RIGHT passes
// over. This matches src/lib/figures/braids/draw.ts (positive words) and the
// book's knots chapter.

export type Word = number[];

/** one strand, followed top to bottom: its column at every row, and the rows (by index into the word) where it passes under */
export interface Strand {
	start: number;
	x: number[];
	under: number[];
}

let warnedOnce = false;

/**
 * The strands of a signed word, one row per letter; strand i starts at
 * column i. A letter out of range (|l| ≥ n, or l = 0) draws no crossing — the
 * strands at that row simply run straight — rather than throwing, so a
 * figure fed a bad word (e.g. while a slider is mid-drag) never crashes SSR.
 */
export function braidStrands(n: number, word: Word): Strand[] {
	const strands: Strand[] = Array.from({ length: n }, (_, i) => ({ start: i, x: [i], under: [] }));
	const at = Array.from({ length: n }, (_, i) => i); // at[column] = label of the strand there
	word.forEach((l, row) => {
		const g = Math.abs(l);
		const i = g - 1;
		const valid = g >= 1 && g < n;
		if (!valid && !warnedOnce && typeof import.meta !== 'undefined' && import.meta.env?.DEV) {
			warnedOnce = true;
			console.warn(`braidStrands: letter ${l} is out of range for n = ${n} strands; skipping it`);
		}
		for (const st of strands) st.x.push(st.x[row]);
		if (!valid) return;
		const left = at[i];
		const right = at[i + 1];
		strands[right].x[row + 1] = i;
		strands[left].x[row + 1] = i + 1;
		// positive: the strand moving left (the one at i+1, moving to i) passes over, so the
		// one that was at i (moving right, to i+1) passes under
		if (l > 0) strands[left].under.push(row);
		else strands[right].under.push(row);
		at[i] = right;
		at[i + 1] = left;
	});
	return strands;
}

/** the permutation induced: perm[k] = the final column of the strand that started at column k */
export function permOfStrands(strands: Strand[]): number[] {
	const perm = new Array(strands.length);
	for (const st of strands) perm[st.start] = st.x[st.x.length - 1];
	return perm;
}

type Pt = readonly [number, number];

function lerp(a: Pt, b: Pt, t: number): Pt {
	return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

/** De Casteljau split of a cubic bezier at t: [0,t] and [t,1] */
function splitCubic(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): { left: [Pt, Pt, Pt, Pt]; right: [Pt, Pt, Pt, Pt] } {
	const p01 = lerp(p0, p1, t);
	const p12 = lerp(p1, p2, t);
	const p23 = lerp(p2, p3, t);
	const p012 = lerp(p01, p12, t);
	const p123 = lerp(p12, p23, t);
	const p0123 = lerp(p012, p123, t);
	return { left: [p0, p01, p012, p0123], right: [p0123, p123, p23, p3] };
}

/** the portion of the cubic bezier for t in [t0, t1] (0 ≤ t0 < t1 ≤ 1), as new control points */
function subCubic(pts: [Pt, Pt, Pt, Pt], t0: number, t1: number): [Pt, Pt, Pt, Pt] {
	if (t1 >= 1) return splitCubic(...pts, t0).right;
	const left = splitCubic(...pts, t1).left;
	if (t0 <= 0) return left;
	return splitCubic(...left, t0 / t1).right;
}

const fmt = (p: Pt): string => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
const cubicPath = (pts: [Pt, Pt, Pt, Pt]): string => `M${fmt(pts[0])}C${fmt(pts[1])} ${fmt(pts[2])} ${fmt(pts[3])}`;

/**
 * The SVG path pieces for one strand, rows `rowH` apart and columns `colW`
 * apart, smoothed into S-curves at crossings. `gap` (in user units, measured
 * along the curve's parameter) is left where the strand passes under.
 */
export function strandPieces(st: Strand, colW: number, rowH: number, gap = 0.22): string[] {
	const out: string[] = [];
	const pt = (col: number, row: number): Pt => [col * colW, row * rowH];
	for (let k = 0; k + 1 < st.x.length; k++) {
		const [x0, x1] = [st.x[k], st.x[k + 1]];
		const p0 = pt(x0, k);
		const p3 = pt(x1, k + 1);
		if (x0 === x1) {
			out.push(`M${fmt(p0)}L${fmt(p3)}`);
			continue;
		}
		const mid = (p0[1] + p3[1]) / 2;
		const p1: Pt = [p0[0], mid];
		const p2: Pt = [p3[0], mid];
		const ctrl: [Pt, Pt, Pt, Pt] = [p0, p1, p2, p3];
		if (!st.under.includes(k)) {
			out.push(cubicPath(ctrl));
			continue;
		}
		const h = gap / 2;
		out.push(cubicPath(subCubic(ctrl, 0, 0.5 - h)));
		out.push(cubicPath(subCubic(ctrl, 0.5 + h, 1)));
	}
	return out;
}

/** the endpoint of a strand's path piece k, for placing dots/labels */
export function strandPoint(st: Strand, row: number, colW: number, rowH: number): Pt {
	return [st.x[row] * colW, row * rowH];
}
