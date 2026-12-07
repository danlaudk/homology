// Two arithmetic facts behind the short proof that the braid groups have no
// torsion. In a group with a left-invariant ordering the powers of an element
// g > 1 form a strictly increasing chain; in a cyclic group ℤ/m no linear
// order at all survives multiplication by a generator. Pure functions, no DOM.

/** the powers g^k of an element, as integers: in ℤ the power g^k is k·g */
export function powersInZ(g: number, from: number, to: number): number[] {
	const out: number[] = [];
	for (let k = from; k <= to; k++) out.push(k * g);
	return out;
}

/** a chosen linear order on the residues 0, …, m − 1: rank[r] is the position of r, 0 = smallest */
export type Ranking = readonly number[];

/** the ranking turned inside out: order[i] is the residue in position i */
export function orderedBy(rank: Ranking): number[] {
	const order: number[] = [];
	rank.forEach((r, value) => (order[r] = value));
	return order;
}

/** the ranking read again after every element has been multiplied by g on the left (here: added to) */
export function shifted(rank: Ranking, g: number): number[] {
	return orderedBy(rank).map((value) => (value + g) % rank.length);
}

/**
 * how many pairs of elements changed their mind about which is smaller, after
 * multiplication by g: pairs that stand in one order in the chosen ranking and
 * in the other in the shifted row. Zero means the order is left-invariant, as
 * far as g can tell.
 */
export function reversals(rank: Ranking, g: number): number {
	const m = rank.length;
	const before = orderedBy(rank);
	const after = shifted(rank, g);
	let n = 0;
	for (let i = 0; i < m; i++) for (let j = i + 1; j < m; j++) {
		// before: before[i] stood left of before[j]; after: where did their images land?
		if (rank[after[i]] > rank[after[j]]) n++;
	}
	return n;
}

/** every ranking of 0, …, m − 1 */
export function allRankings(m: number): number[][] {
	const out: number[][] = [];
	const rank: number[] = [];
	const used = new Array<boolean>(m).fill(false);
	const walk = () => {
		if (rank.length === m) return out.push([...rank]);
		for (let r = 0; r < m; r++) {
			if (used[r]) continue;
			used[r] = true;
			rank.push(r);
			walk();
			rank.pop();
			used[r] = false;
		}
	};
	walk();
	return out;
}

/** is a strictly increasing chain? each entry strictly bigger than the one before */
export function isStrictChain(xs: readonly number[]): boolean {
	return xs.every((x, i) => i === 0 || xs[i - 1] < x);
}

/** lexicographic comparison on ℤ², a left-invariant order that is not archimedean */
export function lexLess(a: readonly [number, number], b: readonly [number, number]): boolean {
	return a[0] !== b[0] ? a[0] < b[0] : a[1] < b[1];
}
