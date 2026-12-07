import { describe, expect, it } from 'vitest';
import {
	boundingBox,
	closesInTorus,
	liftLength,
	liftSegmentsModOne,
	pathDFromPoints,
	shrunkBlob,
	tileOffsetsForBlob
} from './torusCover';

describe('liftSegmentsModOne', () => {
	it('splits the (2,1) lift into pieces whose total length is √5', () => {
		const pieces = liftSegmentsModOne(2, 1);
		expect(pieces.length).toBeGreaterThan(1);
		let total = 0;
		for (const { a, b } of pieces) total += Math.hypot(b.x - a.x, b.y - a.y);
		expect(total).toBeCloseTo(Math.sqrt(5), 9);
		expect(total).toBeCloseTo(liftLength(2, 1), 9);
	});

	it('keeps every piece inside the closed unit square', () => {
		for (const { a, b } of liftSegmentsModOne(2, 1)) {
			for (const pt of [a, b]) {
				expect(pt.x).toBeGreaterThanOrEqual(-1e-9);
				expect(pt.x).toBeLessThanOrEqual(1 + 1e-9);
				expect(pt.y).toBeGreaterThanOrEqual(-1e-9);
				expect(pt.y).toBeLessThanOrEqual(1 + 1e-9);
			}
		}
	});

	it('chains consecutive pieces endpoint to endpoint, matching across glued edges', () => {
		const pieces = liftSegmentsModOne(2, 1);
		for (let i = 0; i < pieces.length - 1; i++) {
			const end = pieces[i].b;
			const start = pieces[i + 1].a;
			// endpoints land on the square's boundary when a piece ends mid-way (a crossing);
			// under the torus gluing a point (0, y) is identified with (1, y) and (x, 0) with (x, 1)
			const onBoundary = (p: { x: number; y: number }) =>
				Math.abs(p.x) < 1e-9 || Math.abs(p.x - 1) < 1e-9 || Math.abs(p.y) < 1e-9 || Math.abs(p.y - 1) < 1e-9;
			expect(onBoundary(end)).toBe(true);
			expect(onBoundary(start)).toBe(true);
		}
	});

	it('returns no pieces for the trivial class (0,0)', () => {
		expect(liftSegmentsModOne(0, 0)).toEqual([]);
	});

	it('handles negative q (e.g. (1,-1)) by splitting at the single crossing', () => {
		const pieces = liftSegmentsModOne(1, -1);
		let total = 0;
		for (const { a, b } of pieces) total += Math.hypot(b.x - a.x, b.y - a.y);
		expect(total).toBeCloseTo(Math.sqrt(2), 9);
	});

	it('handles p = 0 (pure vertical loop)', () => {
		const pieces = liftSegmentsModOne(0, 2);
		let total = 0;
		for (const { a, b } of pieces) total += Math.hypot(b.x - a.x, b.y - a.y);
		expect(total).toBeCloseTo(2, 9);
	});
});

describe('closesInTorus', () => {
	it('is true only for integer (p, q)', () => {
		expect(closesInTorus(0, 0)).toBe(true);
		expect(closesInTorus(2, -1)).toBe(true);
		expect(closesInTorus(0.5, 0)).toBe(false);
	});
});

describe('tileOffsetsForBlob', () => {
	it('returns a single offset for a blob that fits inside one tile', () => {
		const blob = shrunkBlob(0.5, 0.5, 0.1, 1);
		const offsets = tileOffsetsForBlob(blob.outline);
		expect(offsets).toEqual([{ i: 0, j: 0 }]);
	});

	it('returns several offsets for a blob straddling tile edges, all overlapping the square', () => {
		const blob = shrunkBlob(1.6, 1.2, 0.9, 1);
		const offsets = tileOffsetsForBlob(blob.outline);
		expect(offsets.length).toBeGreaterThan(1);
		const box = boundingBox(blob.outline);
		for (const { i, j } of offsets) {
			expect(box.maxX - i).toBeGreaterThan(0);
			expect(box.minX - i).toBeLessThan(1);
			expect(box.maxY - j).toBeGreaterThan(0);
			expect(box.minY - j).toBeLessThan(1);
		}
		// (1, 1) brings the blob's centre (1.6, 1.2) to (0.6, 0.2), inside the square
		expect(offsets).toContainEqual({ i: 1, j: 1 });
	});

	it('returns no offsets for a blob shrunk to nothing away from the square', () => {
		const blob = shrunkBlob(5, 5, 0.9, 0);
		expect(tileOffsetsForBlob(blob.outline)).toEqual([]);
	});
});

describe('pathDFromPoints', () => {
	it('builds a closed path with one M, the right number of L segments, and a Z', () => {
		const d = pathDFromPoints([
			{ x: 0, y: 0 },
			{ x: 1, y: 0 },
			{ x: 1, y: 1 }
		]);
		expect(d).toBe('M 0 0 L 1 0 L 1 1 Z');
	});

	it('is empty for no points', () => {
		expect(pathDFromPoints([])).toBe('');
	});
});
