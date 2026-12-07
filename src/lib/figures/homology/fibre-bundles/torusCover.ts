// Geometry for Figure 3.7.7 (PlaneOverTorus): the universal cover p: ℝ² → T² = ℝ²/ℤ²,
// (x, y) ↦ (x mod 1, y mod 1).
//
// The lift of the loop of class (p, q) ∈ ℤ² from (0, 0) is the straight segment to (p, q)
// in the plane. Its image in the unit square [0,1]² is that segment reduced mod 1: we split
// it wherever it crosses an integer grid line (a tile edge) and translate each piece back
// into the square.

export interface Point {
	x: number;
	y: number;
}

export interface Segment {
	a: Point;
	b: Point;
}

const EPS = 1e-9;

/** x mod 1, landing in [0, 1). */
function frac(x: number): number {
	const r = x - Math.floor(x);
	return r >= 1 ? 0 : r;
}

/**
 * Split the straight segment from (0, 0) to (p, q) at every point where it crosses an
 * integer value of x or y, then translate each piece into the unit square [0,1]² by
 * subtracting the integer part of its (shared) tile.
 *
 * Returns the pieces in travel order, each already reduced into [0,1]².
 */
export function liftSegmentsModOne(p: number, q: number): Segment[] {
	if (p === 0 && q === 0) return [];

	// parameter values t ∈ [0,1] at which x(t) = p·t or y(t) = q·t cross an integer
	const ts = new Set<number>([0, 1]);
	if (p !== 0) {
		const lo = Math.ceil(Math.min(0, p)) ;
		const hi = Math.floor(Math.max(0, p));
		for (let k = lo; k <= hi; k++) {
			const t = k / p;
			if (t > EPS && t < 1 - EPS) ts.add(t);
		}
	}
	if (q !== 0) {
		const lo = Math.ceil(Math.min(0, q));
		const hi = Math.floor(Math.max(0, q));
		for (let k = lo; k <= hi; k++) {
			const t = k / q;
			if (t > EPS && t < 1 - EPS) ts.add(t);
		}
	}
	const sorted = [...ts].sort((a, b) => a - b);

	const pieces: Segment[] = [];
	for (let i = 0; i < sorted.length - 1; i++) {
		const t0 = sorted[i];
		const t1 = sorted[i + 1];
		if (t1 - t0 < EPS) continue;
		// midpoint tells us which tile this piece lives in (it cannot straddle a grid line)
		const tm = (t0 + t1) / 2;
		const ix = Math.floor(p * tm);
		const iy = Math.floor(q * tm);
		const a: Point = { x: p * t0 - ix, y: q * t0 - iy };
		const b: Point = { x: p * t1 - ix, y: q * t1 - iy };
		pieces.push({ a, b });
	}
	return pieces;
}

/** Total length of the lifted segment, √(p² + q²) — unaffected by the splitting. */
export function liftLength(p: number, q: number): number {
	return Math.hypot(p, q);
}

/** The point (p mod 1, q mod 1) that the loop of class (p, q) returns to — (0,0) iff it closes up. */
export function closesInTorus(p: number, q: number): boolean {
	return frac(p) < EPS && frac(q) < EPS;
}

// ── the "sphere": a disc-shaped blob, shrunk toward its centre, clipped into the square ──

export interface Blob {
	cx: number;
	cy: number;
	/** points of a closed rounded-star outline, in the plane, already shrunk by σ */
	outline: Point[];
}

/** A rounded-star outline centred at (cx, cy) with the given base radius, shrunk by σ ∈ [0,1]
 *  toward its centre (straight-line homotopy): σ = 1 is full size, σ = 0 is the centre point. */
export function shrunkBlob(cx: number, cy: number, radius: number, sigma: number, lobes = 5, n = 64): Blob {
	const outline: Point[] = [];
	for (let k = 0; k < n; k++) {
		const theta = (2 * Math.PI * k) / n;
		const wob = 1 + 0.18 * Math.cos(lobes * theta);
		const r = radius * wob * sigma;
		outline.push({ x: cx + r * Math.cos(theta), y: cy + r * Math.sin(theta) });
	}
	return { cx, cy, outline };
}

/** Axis-aligned bounding box of a point set. */
export interface BBox {
	minX: number;
	maxX: number;
	minY: number;
	maxY: number;
}

export function boundingBox(pts: Point[]): BBox {
	let minX = Infinity;
	let maxX = -Infinity;
	let minY = Infinity;
	let maxY = -Infinity;
	for (const p of pts) {
		if (p.x < minX) minX = p.x;
		if (p.x > maxX) maxX = p.x;
		if (p.y < minY) minY = p.y;
		if (p.y > maxY) maxY = p.y;
	}
	return { minX, maxX, minY, maxY };
}

/**
 * Lattice offsets (i, j) such that translating the outline by (−i, −j) can meet the
 * unit square [0,1]² (a bounding-box overlap test — a safe, cheap over-approximation;
 * any spurious offset just paints nothing once clipped). Used to draw the blob, cut along
 * the gluing square's edges, as copies of itself shifted by every period it straddles.
 */
export function tileOffsetsForBlob(outline: Point[]): Array<{ i: number; j: number }> {
	const box = boundingBox(outline);
	const iLo = Math.floor(box.minX) - 1;
	const iHi = Math.ceil(box.maxX);
	const jLo = Math.floor(box.minY) - 1;
	const jHi = Math.ceil(box.maxY);
	const offsets: Array<{ i: number; j: number }> = [];
	for (let i = iLo; i <= iHi; i++) {
		if (box.maxX - i <= 0 || box.minX - i >= 1) continue;
		for (let j = jLo; j <= jHi; j++) {
			if (box.maxY - j <= 0 || box.minY - j >= 1) continue;
			offsets.push({ i, j });
		}
	}
	return offsets;
}

/** An SVG path `d` string for the closed polygon through `pts` (already in target units). */
export function pathDFromPoints(pts: Point[]): string {
	if (pts.length === 0) return '';
	const [first, ...rest] = pts;
	return `M ${first.x} ${first.y} ` + rest.map((p) => `L ${p.x} ${p.y}`).join(' ') + ' Z';
}
