// Words in loops, and the arithmetic that says when two words are the same
// element. A letter is a generator or the inverse of one: the non-negative
// number k is the generator a, b, ... in position k, and -(k + 1) is its
// inverse. A law says what the generators are allowed to do.

export type Letter = number;
export type Word = readonly Letter[];

/** the k-th generator, or its inverse */
export const letter = (k: number, up = true): Letter => (up ? k : -k - 1);
/** which generator a letter names */
export const generatorOf = (l: Letter): number => (l >= 0 ? l : -l - 1);
/** +1 for a generator, -1 for its inverse */
export const signOf = (l: Letter): number => (l >= 0 ? 1 : -1);

export interface Law {
	/** number of generators; the first is called a, the second b */
	gens: number;
	/** every pair of generators commutes (the group is abelian) */
	commute: boolean;
	/** orders[k]: the smallest positive m with generator^m = 1, or 0 for none */
	orders: readonly number[];
}

export const Z1: Law = { gens: 1, commute: true, orders: [0] };
export const Z2: Law = { gens: 2, commute: true, orders: [0, 0] };
export const FREE2: Law = { gens: 2, commute: false, orders: [0, 0] };
/** the free product of a cyclic group of order 2 with one of order 3 */
export const C2C3: Law = { gens: 2, commute: false, orders: [2, 3] };

export function invert(w: Word): Word {
	return [...w].reverse().map((l) => -l - 1);
}

export interface Normal {
	/** the word in its final spelling: no step of the law shortens it */
	letters: Word;
	/** the power of each generator, when the law lets the letters be sorted; null otherwise */
	exponents: number[] | null;
}

/**
 * Spell a word in the shortest way the law allows. Runs of one generator are
 * folded first (a a^{-1} vanishes, and a generator of order 3 gives b b b = 1);
 * if the generators commute the runs are then gathered, one per generator, in
 * alphabetical order. Two words are the same element exactly when their normal
 * forms agree.
 */
export function normalise(word: Word, law: Law): Normal {
	// fold neighbouring letters of the same generator into signed powers
	const run: { g: number; e: number }[] = [];
	for (const l of word) {
		const g = generatorOf(l);
		let e = signOf(l);
		while (run.length && run[run.length - 1].g === g) {
			e += run.pop()!.e;
			const m = law.orders[g];
			if (m > 1) e = ((e % m) + m) % m;
			// the run above, if any, names another generator: nothing left to fold
			if (e !== 0) break;
		}
		if (e !== 0) run.push({ g, e });
	}
	if (!law.commute) return { letters: run.flatMap(({ g, e }) => lettersOf(g, e)), exponents: null };
	const exponents = law.orders.map((m, g) => {
		let e = run.filter((r) => r.g === g).reduce((s, r) => s + r.e, 0);
		if (m > 1) e = ((e % m) + m) % m;
		return e;
	});
	return { letters: exponents.flatMap((e, g) => lettersOf(g, e)), exponents };
}

/** one generator to a power, as letters: a^{-2} is written with two letters */
export function lettersOf(g: number, e: number): Letter[] {
	const n = Math.abs(e);
	return Array.from({ length: n }, () => letter(g, e > 0));
}

const NAMES = ['a', 'b', 'c', 'd'];

/** a single letter in TeX */
export function letterTeX(l: Letter): string {
	return l >= 0 ? NAMES[l] : `${NAMES[-l - 1]}^{-1}`;
}

/** a generator to a power, as TeX: a, a^{-1}, a^{3} */
export function powerTeX(g: number, e: number): string {
	if (e === 1) return NAMES[g];
	if (e === -1) return `${NAMES[g]}^{-1}`;
	return `${NAMES[g]}^{${e}}`;
}

/** a whole word in TeX: the letters one after the other, or e when nothing is left */
export function wordTeX(word: Word): string {
	return word.length ? word.map(letterTeX).join('') : 'e';
}

/** the normal form in TeX: a^p b^q when the law sorts, else letter by letter */
export function normalTeX(n: Normal): string {
	if (n.exponents) {
		const parts = n.exponents.map((e, g) => powerTeX(g, e)).filter((_, g) => n.exponents![g] !== 0);
		return parts.length ? parts.join('') : 'e';
	}
	return wordTeX(n.letters);
}

/** does the word say "first a, then b" is the same as "first b, then a"? */
export function abEqualsBa(law: Law): boolean {
	if (law.gens < 2) return true;
	const x = normalise([letter(0), letter(1)], law).letters;
	const y = normalise([letter(1), letter(0)], law).letters;
	return x.length === y.length && x.every((l, k) => l === y[k]);
}
