import { describe, expect, it } from 'vitest';
import { abEqualsBa, C2C3, invert, letter, normalise, normalTeX, powerTeX, wordTeX, Z1, Z2, FREE2 } from './words';

const { a, b } = { a: letter(0), b: letter(1) };
const A = invert([a])[0];
const B = invert([b])[0];
const spell = (word: number[], law: Parameters<typeof normalise>[1]) => normalise(word, law).letters.join(' ');
const power = (word: number[], law: Parameters<typeof normalise>[1]) => normalTeX(normalise(word, law));

describe('letters', () => {
	it('a generator and its inverse undo each other, in a word read backwards', () => {
		expect(invert([a, b, B])).toEqual([b, B, A]);
		expect(invert([])).toEqual([]);
	});
	it('TeX for one letter, a power and a word', () => {
		expect(wordTeX([a, B, b])).toBe('ab^{-1}b');
		expect(wordTeX([])).toBe('e');
		expect(powerTeX(0, 1)).toBe('a');
		expect(powerTeX(1, -1)).toBe('b^{-1}');
		expect(powerTeX(1, 3)).toBe('b^{3}');
	});
});

describe('the circle: one loop, no relation', () => {
	it('counts the turns and hands back an integer', () => {
		expect(power([a, a, A, a, a], Z1)).toBe('a^{3}');
		expect(normalise([a, A], Z1).exponents).toEqual([0]);
		expect(normalise([A, A, A], Z1).exponents).toEqual([-3]);
		expect(power([a, A], Z1)).toBe('e');
	});
	it('is abelian, for want of a second loop', () => {
		expect(abEqualsBa(Z1)).toBe(true);
	});
});

describe('the torus: two loops that commute', () => {
	it('sorts the letters and counts each loop', () => {
		expect(power([b, A, a, b, a], Z2)).toBe('ab^{2}');
		expect(power([b, a, A, B], Z2)).toBe('e');
		expect(normalise([b, A, b], Z2).exponents).toEqual([-1, 2]);
	});
	it('agrees that ab is ba', () => {
		expect(abEqualsBa(Z2)).toBe(true);
		expect(spell([a, b], Z2)).toBe('0 1');
		expect(spell([b, a], Z2)).toBe('0 1');
	});
});

describe('the figure of eight: two loops, no relation', () => {
	it('cancels only a letter against its own inverse, and only when they are neighbours', () => {
		expect(spell([a, A], FREE2)).toBe('');
		expect(spell([a, b, B], FREE2)).toBe('0');
		expect(spell([a, b, A, B], FREE2)).toBe('0 1 -1 -2');
		expect(spell([a, b, a, B, A], FREE2)).toBe('0 1 0 -2 -1');
	});
	it('keeps ab and ba apart', () => {
		expect(abEqualsBa(FREE2)).toBe(false);
		expect(normalise([a, b], FREE2).exponents).toBeNull();
	});
});

describe('a squared and b cubed are the identity', () => {
	it('folds runs of each generator, however the letters are spelled', () => {
		expect(spell([a, a], C2C3)).toBe('');
		expect(spell([b, b, b], C2C3)).toBe('');
		expect(spell([B, B, B], C2C3)).toBe('');
		expect(power([b, b], C2C3)).toBe('bb');
		expect(power([b, b, b, b], C2C3)).toBe('b');
		expect(power([a, a, b, b, b, a], C2C3)).toBe('a');
		expect(spell([b, B], C2C3)).toBe('');
	});
	it('has no use for an integer vector', () => {
		expect(normalise([a, b], C2C3).exponents).toBeNull();
		expect(abEqualsBa(C2C3)).toBe(false);
	});
});
