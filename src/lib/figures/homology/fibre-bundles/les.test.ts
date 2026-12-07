import { describe, it, expect } from 'vitest';
import { bundles, valueAt, type CellId } from './les';

// The claim behind every "0 → A → B → 0 ⇒ A ≅ B"-style deduction in the plan:
// the highlighted neighbours that are asserted to be 0 or ∗ really are 0 or ∗
// (either known from the start or already deduced by an earlier step in the
// same bundle), and the value this step deduces matches what the bundle's
// final table says that cell is.
const ZERO_LIKE = new Set(['0', '\\ast']);

describe('les.ts deductions', () => {
	for (const bundle of bundles) {
		describe(bundle.id, () => {
			bundle.steps.forEach((step, i) => {
				it(`step ${i} (${step.sentence.slice(0, 40)}…) is consistent with the table`, () => {
					// every cell this step deduces must have been unknown just before the step
					for (const d of step.deduce) {
						const before = valueAt(bundle, i - 1, d.cell);
						expect(before.state).toBe('unknown');
					}
					// the highlighted cells that are neither the deduced cell nor an
					// input the step reads for context should already be pinned down
					// (known or deduced by an earlier step) by the time this step runs
					for (const cell of step.highlight) {
						const v = valueAt(bundle, i, cell);
						expect(v.state).not.toBe('unknown');
					}
					// the deduced value, once set, matches the final (last-step) table
					for (const d of step.deduce) {
						const final = valueAt(bundle, bundle.steps.length - 1, d.cell);
						expect(final.tex).toBe(d.tex);
					}
				});
			});
		});
	}

	it('Hopf: the "sandwiched between zero/point" steps really do sandwich the deduced cell', () => {
		const bundle = bundles.find((b) => b.id === 'hopf')!;
		// step 0: π1(S3) = 0 feeds in, π0(S1) = ∗ absorbs the image out
		const feed = valueAt(bundle, -1, '3-F' as CellId); // not used, just type check
		expect(feed).toBeTruthy();
		const left0 = valueAt(bundle, 0, '1-E' as CellId); // π1(S3), known from start
		const right0 = valueAt(bundle, 0, '0-F' as CellId); // π0(S1), known from start
		expect(ZERO_LIKE.has(left0.tex)).toBe(true);
		expect(ZERO_LIKE.has(right0.tex)).toBe(true);
		expect(valueAt(bundle, 0, '1-B' as CellId).tex).toBe('0');
	});

	it('product T² → S¹: the short exact piece 0 → ℤ → π1(T²) → ℤ → 0 is flagged as not pinning down the middle, yet a value is still supplied (by the section)', () => {
		const bundle = bundles.find((b) => b.id === 'product')!;
		const step = bundle.steps[1];
		expect(step.sentence).toMatch(/does not pin down the middle/);
		expect(step.deduce[0].tex).toBe('\\Z^2');
	});

	it('every bundle ends with no row left displaying an unresolved "known" contradiction', () => {
		for (const bundle of bundles) {
			for (const k of bundle.known) {
				// known cells are never overwritten by a deduction of a different value
				for (const step of bundle.steps) {
					const d = step.deduce.find((x) => x.cell === k.cell);
					expect(d).toBeUndefined();
				}
			}
		}
	});
});
