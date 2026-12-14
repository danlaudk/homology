# Braid groups and attention heads: a recommended training regime

This document is written for a reader with no background in mechanistic interpretability or in braid groups. It has four parts.

1. Background: the task, the model, and the mathematics, from scratch.
2. What has been counted so far.
3. The recommended regime and the runner-up.
4. How to work on it: critique, mathematics, implementation.

Every statement is labelled **counted** (a computer counted it), **quoted** (taken from a paper), **derived** (argued on paper) or **guessed**. Nothing has been trained yet. No training code exists. Several hand derivations by the auth	or turned out wrong during this work, so treat every **derived** and **guessed** item as a hypothesis.

---

## Part 1. Background

### 1.1 The scientific question

A small transformer is trained on strings that obey the relations of a group. The question is: when it gets the answer right, has it memorised a table, or has it found a rule? And if it found a rule, can the rule be read off from its attention heads?

The template is a paper on Coxeter groups: Grigsby, Huang, Katyal, Lin, Ramakrishnan, Wang, *Can small transformers learn the language of Coxeter groups?* (in `braid/coxeter a2 mech interp.pdf`). **Quoted** from it:

- The group is the affine Coxeter group of type Ã₂, on three generators a₁, a₂, a₃ with aᵢ² = 1.
- The model has one layer, four attention heads, width 256, an MLP of width 1024 with ReLU, learned absolute position vectors, no layer norm, about 800,000 parameters.
- The data are group words. At every prefix of a word the model predicts that prefix's "descent set" (defined below), one binary label per generator.
- The authors read the attention weights of the final token over the earlier positions and proved two propositions explaining the patterns they saw. They then confirmed these by masking positions.

The aim of this project is the same kind of result for braid groups.

### 1.2 The model, in the minimum needed

**Attention.** A sequence of tokens goes in. Each token gets a vector, made from its symbol plus (usually) its position. In one attention *head*, every token emits a *query* vector, a *key* vector and a *value* vector, each a learned linear function of the token's vector. One token (the final one, in our setting) compares its query with every key. The comparisons go through a softmax, giving weights that sum to 1 over positions. The head's output is the weighted average of the value vectors. So a head performs one *selection*: it chooses where to look, by content and position, and returns a mixture.

**Why one layer matters.** With one layer, each position's key and value depend only on (symbol, position). The final token makes one selection, and then the MLP reads the result. A head can therefore do these things and no more:

- attend to a fixed window of recent positions (this is a lookup by position);
- attend uniformly to every token of some symbol (this detects *presence* or *counting*);
- attend to the most recent token of some symbol class (needs a preference for recent positions);
- it cannot do "first find a position, then look at what comes after it". That needs two layers.

**Learned absolute positions.** Each position 1, 2, 3, … has its own learned vector. If the model is trained only on short words and tested on long ones, the position vectors for the long words are untrained. At a fixed length all of them are trained.

### 1.3 Braid groups from scratch

**Generators.** The braid group Bₙ has n − 1 generators σ₁, …, σ_{n−1}. Think of n vertical strands; σᵢ crosses strand i over strand i + 1. In this document the generators are written as digits, so σ₁ is 1, σ₂ is 2, and so on. The graph in which i and j are joined when they do not commute is a path: 1 — 2 — 3 — ⋯.

**Relations.** Two kinds:

- *commutation*: i j = j i when |i − j| ≥ 2. Two crossings of disjoint strand pairs can swap.
- *braid relation*: i (i+1) i = (i+1) i (i+1).

**Positive words.** A positive word is a string of generators without inverses, for example `121321`. Two words are *spellings* of the same braid if one can be turned into the other by the relations. The set of spellings of a word w is its *class*.

**Right descent set.** For a positive word w, the right descent set D_R(w) is the set of letters with which *some* spelling of w ends. It is a property of the braid, not of the spelling: all spellings give the same set. Examples in B₄ you can check by hand:

- `12`: the only spelling ends in 2, so D_R = {2}.
- `13`: 1 and 3 commute, so `13` and `31` are both spellings, and D_R = {1, 3}.
- `121`: equals `212`, so D_R = {1, 2}.

D_R is the label in the Coxeter paper and in this project.

**Simple braids and Δ.** The positive braids that are prefixes of the longest one are called *simple*. The longest one is Δ, with n(n−1)/2 letters. In B₄, Δ = `121321` (one spelling of 16). A fact that matters: once a prefix x of a word has Δ as a right divisor, every longer prefix has too, and then its descent set is *all* letters. The label goes flat. We call such a prefix *absorbed*.

**The machine (oracle).** There is an exact algorithm for D_R. Read the word from left to right and remember one simple braid at each step: the current state e, updated by "the longest simple braid that is a right divisor of e · i". At the end, D_R(w) is read off the permutation of the final state. The number of states is n! (24 in B₄, 120 in B₅). This machine is implemented and tested:

- B₄: `src/lib/braids/descent.ts` in this repository, with tests in `descent.test.ts`.
- B₅: a copy with one constant changed. It is **not in the repository**; a copy was left in `/tmp/b5-oracle/` and may be gone after a reboot. Rebuild it from `descent.ts` with N = 5 if so.
- B₆: not built. The same copy with N = 6 gives it.

The B₅ machine was checked against brute force over all spellings of 7,461 short words with 0 mismatches (**counted**).

### 1.4 The one relation that matters here: the trace rule

The commutation relation alone gives a lower bound on D_R. Define the *trace set* S(w):

> S(w) = { letters i such that the last occurrence of i in w stands after the last occurrence of every neighbour of i in the path }.

So in B₅, letter 3 is in S if its last occurrence is after the last 2 and after the last 4. The reason: a letter in S can slide to the end by commutations alone, past everything after it.

**Counted:** S(w) is contained in D_R(w). There were 0 violations on 720,000 random uniform prefixes in B₄, 72,000 in B₅, and on all words of length ≤ 7 in B₅.

**Why this is the "structure" of interest.** S(w) can be computed with one selection per letter: find the most recent token among "my letter and its neighbours", and check whether that token carries my letter. That is exactly what one attention head can do. Call such a head a *race head*.

### 1.5 "Lookup" against "structure"

The yardstick of this project is not accuracy. It is: *would a table with no knowledge of the group get the same score?*

- **Window lookup.** Key = the last W letters of the prefix. Answer = the most common training label for that key. This is what a head attending to a fixed window can implement.
- **Presence lookup.** Key = the last letter, plus the set of letters that occur anywhere in the prefix. This is what a head attending uniformly to each letter class can implement. It uses no positions at all.
- **Structure.** A selection rule that uses a relation of the group: here, the race for the trace set.

A result counts only if the model beats the best single lookup of each kind on a large part of the data.

**A trap, counted.** "The part of the data where every lookup is wrong" sounds like the natural place to look. It is not. On the words used below, that part is under 3% although no single window is more than 92% right. Different widths give different wrong-by-bias answers to the same long run, so one of them is always right by luck. Always compare with the **best single** lookup.

### 1.6 Data sources

- **Uniform:** every letter independent and uniformly random. This is what the Coxeter paper's "random words" used.
- **Sticky:** repeat the previous letter with probability 1 − ε, otherwise switch to another letter uniformly. With ε = 0.1 a run of equal letters lasts about ten letters on average. Sticky words have long runs and few changes.

---

## Part 2. What has been counted

Unless stated otherwise: words of length 36, 2,000 words, every prefix is an example. Two independent programs agreed on every window number. Logs are in `/tmp/probe-b5.log`, `/tmp/probe-k5.log`, `/tmp/probe-k4.log`, `/tmp/probe-b3-run.log`, `/tmp/probe-lookup-full.log`; all are temporary.

### 2.1 Which group

| | B₃ | B₄ | B₅ |
|---|---|---|---|
| Letters | 1, 2 | 1, 2, 3 | 1, 2, 3, 4 |
| Commuting pairs | none | (1,3) | (1,3), (1,4), (2,4) |
| Machine states | 6 | 24 | 120 |
| Absorbed, uniform letters | 99.93% | 72% | 14.75% |
| Absorbed, sticky letters | not counted | ≤ 0.05% | 0% |
| Trace rule right, sticky | label is just "last letter" | 95.4% | 97.0% |
| Best single window, sticky | — | 91.6% | 80.4% to 85.5% |
| "Every window wrong", sticky | — | 1.7% | 1.9% to 2.7% |
| Presence lookup, sticky | — | 85.9% | 85.7% |

Further counted facts:

- **B₃ is degenerate.** Outside Δ its state is a function of the last two letters (0 conflicts in 32,767 words), and its descent set is always "the last letter".
- **Uniform letters ruin the label.** In B₄, 72% of prefixes of length 36 are absorbed; in B₃, 99.93%.
- **Uniform letters favour lookup.** In B₅ with uniform letters the best window gets 77.4% and the trace rule is right on only about half of the non-absorbed prefixes.
- **Sticky letters favour the relation.** In B₅ with sticky letters the trace rule gets 97.0% and the best single window 80.4%.
- **How local is the descent set in sticky words?** Predicting D_R(w) by the descent set of the suffix made of the last 2, 3, 4 runs gives 90.3%, 96.8%, 99.0% in B₅ and 95.4%, 98.0%, 99.4% in B₄.
- **A quarter of sticky prefixes look far back.** For 26% of them, no suffix shorter than seven letters has the same machine state as the whole prefix. The trace rule is right on 89.8% of these; its errors concentrate there.
- **The Coxeter-paper style of split is hopeless for this question.** Training on all words of length ≤ 12 and testing on 30% of them, a chain of three lookups with no group knowledge (exact word, then one relation applied, then one edit) answers 99.84% of the distinct test words.
- **Δ and letter counts.** In B₄ the 16 spellings of Δ have five different letter counts: (1,2,3), (1,3,2), (2,2,2), (2,3,1), (3,2,1). "The counts of the prefix dominate one of these" is necessary for absorption (100% recall on 264,000 absorbed prefixes) and only 45% sufficient on uniform words.

### 2.2 The two competitors, in B₅ with sticky letters

**Windows.** Trained on all words of length ≤ 8, widths 2, 4, 6, 8 score 31.9%, 46.9%, 75.1%, 80.4%. Trained on 20,000 sticky words in the same distribution as the test, widths 2 to 36 score:

| Width | 2 | 4 | 6 | 8 | 12 | 16 | 20 | 24 | 28 | 36 |
|---|---|---|---|---|---|---|---|---|---|---|
| Right | 60.3% | 68.5% | 75.1% | 80.1% | 85.5% | 84.9% | 80.3% | 74.4% | 69.0% | 62.6% |

The best single width is 12, at 85.5%. An oracle that may pick the best width for each example gets 97.3%, level with the trace rule, and it stays at 97% for every run length. So *no run length is safe from lookup if the model may mix widths*.

**Presence.** 85.7% in-distribution, split by how many distinct letters the prefix contains:

| Distinct letters | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| Share of prefixes | 27% | 32% | 29% | 11.5% |
| Presence lookup right | 100% | 98% | 73% | 48% |

**A window that knows only the last letter** is right on 60.2% of prefixes whose last 8 letters are equal.

### 2.3 For the unseen-generator experiment

Counted for "train on the letters 1, 2, 3; test on words that also use 4", in B₅ sticky words: 2.9% of prefixes have a 4 after the last 3 and the last 2. On 93.8% of those, the true label says 3 is not a descent. Any baseline that first deletes the 4s gets that bit right on 6.2% of them.

---

## Part 3. The recommended regime and the runner-up

### 3.1 Recommended: hold out a band of run lengths in sticky B₅, then test on an unseen generator

**The idea in one paragraph.** Sticky words make the label almost equal to the trace set, which one head per letter can compute. But in-distribution, a mixture of window widths does just as well. To force the model to use the relation, remove from the training words every run of a certain band of lengths, for example 9 to 16. Then test on ordinary sticky words. On a test prefix whose current run has a length in the band, every window is useless by construction: a narrow window sees only one repeated letter, and any wider window's key was never seen. A race head does not care: it needs only "most recent", which it can interpolate between the run lengths it did see.

**Protocol.**

1. **Data.** Sticky words, ε = 0.1, over the letters 1, 2, 3, 4 of B₅, fixed length L. Start with L = 96 (**guessed**: the aim is that most prefixes contain three or more distinct letters, where presence is weak; at length 36 only 41% do).
2. **Training words.** Generate sticky words, but when a run reaches length 8 force it to continue until length 17. So no training word has a run of length 9 to 16. Use about 20,000 words; every prefix is a training example.
3. **Test words.** Ordinary sticky words of the same length, a fresh sample. Report separately on prefixes whose current run has length 9 to 16 (the *band stratum*). Its share should be about 25% (**guessed**, from the geometric run length).
4. **Labels.** The right descent set of every prefix, four bits, computed by the B₅ machine. This is the Coxeter paper's labelling.
5. **Model.** The paper's architecture: one layer, four heads, width 256, MLP 1024, ReLU, learned absolute positions, no layer norm, binary cross-entropy per bit. Token embedding: learned, one per letter.
6. **Baselines, computed on exactly this split before any training.** Best single window for each width from 1 to L; presence; the bag of letter counts; the trace rule. Report the union of windows, but never treat it as the bar.
7. **Gate.** Proceed only if, on the band stratum, the best single lookup is at most 70% and the trace rule is at least 95%.
8. **Strata to report.** Run length: below the band, in the band (by length), above it. Distinct letters present: 1, 2, three or more. Whether D_R equals S. Per bit.
9. **Decisive positions.** For bit j, the positions of the last occurrence of j and of each neighbour of j in the path.
10. **Attention statistics, per head and per bit.**
    - Attention mass on the decisive positions.
    - *Recency contrast*: attention on a letter's last occurrence divided by attention on all its occurrences. About 1 for a race head; about 1 divided by the number of occurrences for a presence head.
    - The content table: for each head, the average attention score for each pair (final letter, key letter).
11. **Interventions.**
    - Set the attention on the decisive positions to zero and renormalise: the bit should fall to its base rate.
    - Zero everything except the decisive positions: the bit should survive.
    - Counterfactual: change the letter of the run before the current one; the bit should flip exactly when commutation differs.

**Pre-registered predictions (all guessed).**

- On the band stratum with three or more distinct letters: the model scores about as well as the trace rule, far above every single lookup.
- Accuracy dips in the middle of the band and recovers at its edges. This is the signature of a mechanism that interpolates in distance; a lookup is flat at its bias level.
- One head per bit. Its content table is high on the letter and its path neighbours only, that is, on the Coxeter graph.
- Recency contrast about 1.

**Falsifiers.** No head has that content table. Accuracy tracks presence or a window. The interventions change nothing.

**Second stage: the unseen generator.** Retrain the same model, then test on sticky words of B₆, where letter 5 never occurred in training. Use two token embeddings: the control is one learned vector per letter; the treatment fixes the vector of letter i to the indicator of the strand pair {i, i+1}, so that two generators share a strand exactly when they fail to commute. Score bits 1 to 3 as a control. For bit 4, report prefixes where a 5 stands after the last 4: there the unseen letter blocks a seen one. **Derived by hand, not machine-checked:** with learned attention scores h on the two letters that matter for bit 4 and −c on the two that do not, the smallest solution extends to letter 5 with score (h − c)/5. So the prediction is that the treatment is right on that stratum only when the final run of 5s is long, and the control is at chance. If c equals h the formula gives 0 and even the treatment should fail. Measure h and c on the trained model first.

### 3.2 Runner-up: the unseen-generator experiment on its own

**The idea.** Skip the band and the long words. Train on sticky words of B₄ (letters 1, 2, 3) and test on sticky words of B₅, where letter 4 was never seen. Any lookup key that contains a 4 is undefined, so lookup is defeated by construction with no special split.

**Protocol.** Sticky ε = 0.1, length 36. Labels: three bits from the B₄ machine. Control and treatment embeddings as above, in five dimensions. Report: bits 1 and 2 as control; bit 3 on prefixes where a 4 stands after the last 3. Baseline: delete the 4s and apply the window or the trace rule to what is left.

**Why it is second.** In B₄ the relation leads the best window by under 4 points, so the training task itself does not force a race head; and the decisive stratum is only 2.9% of prefixes.

**Why it is still worth doing.** It needs only the oracles that already exist, it can run today, and it is the cleanest logical test of "relation against table".

### 3.3 Summary of the reasoning

1. The Coxeter paper's labelling, descent set at every prefix, transfers to braids. But a literal copy fails: normal forms make the label local by design, and uniform random words are absorbed by Δ so quickly that the label is flat.
2. Accuracy proves nothing. On the paper-like split a table with no group knowledge gets 99.84%. The question is always table against rule.
3. B₃ and B₄ are too poor. B₃'s label is its last letter. B₄ has one commuting pair, so a wide window nearly suffices.
4. B₅ with sticky letters is the smallest setting found where one relation clearly beats every single table: 97.0% against 85.5%. It also never goes flat.
5. That relation is commutation, seen as "which letter came most recently". It is one selection, so one head can implement it, and the decisive positions are known for every example.
6. In-distribution, a mixture of window widths ties the relation. So a run-length band must be removed from training.
7. Presence is strong when few letters occur. So the words must be long enough for most prefixes to hold three letters.
8. A letter the model never saw is the one thing no table can handle. That is the final test.

### 3.4 Rejected alternatives, and why

- **Rare σ₂ in uniform words.** Counted: 96% to 98% of the prefixes where every lookup fails are absorbed. The remaining task is the flat Δ bit.
- **Label = "does the prefix contain Δ".** Counted: this is a counting task, with no relation and no head that could fail.
- **Normal forms as data.** The label is a function of one factor by construction.
- **One inverted letter in an otherwise positive word.** The order-theoretic lemma behind it was refuted on 20,000 samples.

---

## Part 4. How to work on this

### 4.1 If you critique it

The weakest points, as the author sees them:

1. Interpolation in distance is assumed, not shown. A model trained without runs of 9 to 16 may simply fail at those distances. The band-stratum accuracy profile is designed to tell this apart from lookup, but it has not been tried.
2. Length 96 and the band 9 to 16 are guesses. Every count is at length 36.
3. The minimum-norm extension to an unseen letter is a hand derivation. Whether training selects the smallest solution at all is unknown.
4. Four heads for four bits is tight. The 3% of labels where D_R differs from the trace set need a third run back, which may need two layers.
5. "Descent set depends on the last few runs" is counted, not proved. No exact statement is known.
6. Sticky words are a designed distribution. A result on them is a statement about that distribution.
7. The relation is commutation, which is also the structure of a trace monoid. Whether anything distinctively *braid*-theoretic (the braid relation, Δ, the Garside normal form) can be made visible in one layer is open.

### 4.2 If you research the mathematics

Quoted background: J. González-Meneses, *Basic results on braid groups* (in `braid/braid_pascal_46.pdf`), §4, journal pages 41–45: the positive monoid, the prefix order ⪯ (invariant under left multiplication) and the suffix order (invariant under right multiplication), Δ, simple elements, the left normal form. The same section cites Elrifai–Morton for the left normal form and Thurston for its computation. The survey of Birman–Brendle is in `braid/braid_review_full.pdf`.

Open questions, in order of use:

1. **Trace bound.** Prove S(w) ⊆ D_R(w) for every positive word in Bₙ. Easy: commutations are defining relations.
2. **Commuting case.** If the last two runs of w have letters that commute, is D_R(w) exactly that pair? The author believes yes, with the argument that no letter can pass a whole run unless it commutes with it or forms a braid pattern inside it.
3. **Run locality.** Find the least k such that D_R(w) is determined by the last k runs of w. Counted: 4 runs give 99.0% in B₅. Find the counterexamples and the right hypothesis (perhaps on run lengths, or away from Δ).
4. **Why two runs are not enough in B₅ but are in B₄.** Counted: the two-run rule equals the trace rule in B₄ and loses 7 points in B₅. The author's explanation: in B₅ a letter can commute past both runs, for example `1^j 3^m 4^k` has descent set {1, 4}.
5. **Absorption.** Why do sticky words almost never contain Δ, in B₄ and B₅? Give a bound in terms of ε and the length. Counted for B₃ only: the number of uniform words of length k that never reach Δ obeys the Fibonacci recurrence.
6. **Window ceiling.** On the band stratum, the best a window can do is Σ over last letters a of P(a) × max over labels of P(label | a). Compute it.
7. **Minimum-norm lemma.** With logits (−c, −c, h, h) on letters 1 to 4 of B₅, the smallest-vector strand profile gives letter 5 the logit (h − c)/5; for B₄ to B₅, (h − c)/4. Verify by machine, then prove.
8. **Nerode minimality.** 120 states in B₅. Counted in B₄ only.

### 4.3 If you implement the training

**What exists.** The oracles above, in TypeScript with vitest. Nothing else: no data generator for the band, no training loop, no logging. The choice of framework is open; the repository is a SvelteKit project with vitest, and a separate Python directory would be natural.

**Rules learned the hard way.**

- Never compute a braid equality or a count by hand. Ask the oracle. Hand guesses were wrong more than ten times in this project.
- Give every probe a self-check that its counts must satisfy, and have a second program recount any number the experiment rests on.
- Brute force over spellings does not scale: 304 of 500 sticky words of length 36 have classes above 20,000 spellings. Use the machine.
- Run one test file with `cd /home/dl/repos/homology && npx vitest run <file>`. Do not run the full suite, `npm run check` or `npm run build` for a probe; they take minutes.
- Temporary probe files matching `src/**/*.test.ts` are collected by the full test suite. Delete them when done.

**Suggested order.**

1. Write the band generator and the baselines. Gate on the numbers in step 7 of the protocol.
2. Train with the descent label only. Log per-stratum accuracy.
3. Add an auxiliary head predicting the trace set S next to D_R. Prediction: the same heads serve both, and accuracy on the band stratum does not change.
4. Run the attention statistics and the three interventions.
5. Build the B₆ machine, and run the unseen-generator stage.

**Things to decide.** Sequence format (one example per prefix, or one loss per position in a causal model; the mathematics is the same). Optimiser and batch size. How long to train. Whether to add a relative position bias as a second arm: at a fixed length learned absolute positions can represent a distance decay (**derived**, untested), so this is not expected to matter for the main experiment.

**Temporary files in the repository at the time of writing**, all untracked, all in `src/lib/braids/`: `probe-b3.test.ts`, `probe-h3.test.ts` (fails on purpose), `probe-inv.test.ts`, `probe-lookup.test.ts`, `probe-sticky.test.ts`. The last four belong to abandoned probes and can be deleted.
