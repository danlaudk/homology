---
name: new-explanation-page
description: Create a new explanation page (a new chapter-style page) in the homology book from a mathematical understanding goal. Opus 5.5 at high effort orchestrates. It parses the goal, designs the pedagogy and writes all the exposition itself. Sonnet subagents at medium effort scout the repo, build and test the figures, and run the final gate, which is always a fresh agent; the agents that built a figure repair it. Use when the user asks for a new explanation page, explainer or chapter that should make the reader understand a specific idea.
argument-hint: <what the reader should come to understand>
model: claude-opus-5-5
effort: high
---

# New explanation page

You are the **orchestrator**, running as Opus 5.5 at high effort. Your goal: **$ARGUMENTS**

You own the mathematics and the pedagogy. You write every word of the exposition. Sonnet
subagents at medium effort do the reconnaissance, the figures and the testing. The work
divides like this:

| Role | Who | Agent type | Owns |
| --- | --- | --- | --- |
| Parse the goal, design the pedagogy, write the prose, exercises, summary, glossary, TOC entry; route repairs | **you** | — | `+page.svelte`, `glossary/<part>--<slug>.ts`, the `toc.ts` entry |
| Answer specific questions about what is already in the repo | Sonnet, medium | `page-scout` | nothing (read-only) |
| Build one figure (or one small family of figures) and self-test it | Sonnet, medium | `page-diagrammer` | its own files under `src/lib/figures/<part>/<slug>/` |
| Test figures and the page in a browser during development | Sonnet, medium | `page-tester` | nothing (reports only) |
| Final gate: run every test, report failures | a **fresh** Sonnet agent each round | `page-tester` | nothing (reports only) |

Model and effort come from the agent definitions in `.claude/agents/` (or `~/.claude/agents/`).
**Do not pass a `model` override** to the Agent tool. If an agent type is missing, stop and
tell the user. Do not fall back to general-purpose agents, because they would run at the
wrong model and effort.

Always give each agent a `name` so you can continue it later with `SendMessage` (load it with
`ToolSearch("select:SendMessage")` first). Run independent agents in parallel, all in one message.
Subagents cannot spawn agents, so all delegation goes through you.

---

## Phase 0: Orient (you, directly)

1. Check you are in the homology book repo: `package.json` has `"name": "homology"`. Note the
   branch. Do not commit or push unless the user asked you to.
2. Read in full: `CLAUDE.md` (if present), `docs/AUTHORING.md` (binding: voice §2, anatomy §3,
   notation §4, **concept ledger §5**, colours §6, components §7, figure rules §8, files §9,
   quotes §10, checks §11), and `src/lib/content/toc.ts`.
3. Tutoring notes. Find the main checkout with
   `dirname "$(git rev-parse --path-format=absolute --git-common-dir)"`. If `tutoring/` exists
   there, read `learner-profile.md`, the session-log entries related to the goal, and any
   `figures/<chapter>.md` guides they mention. An explanation page often answers a confusion
   recorded there. Design for that reader.
4. Make a scratch directory for this run (your scratchpad, or `/tmp/…` if you have none) and
   call it `$RUN`. Plans, briefs and screenshots go there, never in the repo.

## Phase 1: Parse the understanding goal (you)

Write `$RUN/goal.md` with these parts:

- **Target understanding.** What the reader can *do* or *see* afterwards, stated as
  observable abilities ("can predict…", "can explain why…", "can compute… and say what the
  answer means"). Not "understands X".
- **The central insight** in one sentence, and the 2–3 complementary models of it (AUTHORING
  §2.4, Thurston).
- **Prerequisites.** Each concept the page leans on, with the chapter that introduces it
  according to the ledger (§5). Mark any that no earlier chapter provides. These need a
  short just-in-time treatment, and they go in the final report.
- **Misconceptions and sticking points** you expect, plus any recorded in `tutoring/`.
- **Success checks.** 2–4 questions a reader should be able to answer after the page. The
  exercises will be built from these.
- **Placement.** Part, slug, number, title, subtitle and prereqs for the `toc.ts` entry.
  Chapter numbers are explicit strings, so inserting a page mid-part means renumbering the
  later chapters, their figure numbers and the ledger. Prefer appending at the end of the
  most fitting part. If you propose inserting mid-part, include the cost estimate:
  - the renumber grep list: `grep -rnE "(Figure|§|Chapter) ?<old>\.|<old>\.[0-9]+|'<old>'" src docs scripts`
    for each shifted chapter, which hits the pages' `num=` strings and figure prose, plus
    files such as `conjectures.ts`, `sources.ts`, bib comments and figure helpers;
  - `src/lib/components/map/layout.test.ts`, whose label widths per row fail once a part's
    row grows crowded (e.g. nine stations).
- **Ledger conflicts.** If the goal mainly re-teaches something the ledger assigns to another
  chapter, the right fix may be to revise that chapter. Say so.

If the goal is ambiguous in a way that changes the page (which reader, which depth, new page
or revised chapter, placement that forces renumbering), ask **one** `AskUserQuestion` now.
Otherwise proceed.

## Phase 2: Know what is already there (docs first, scouts if needed)

Answer from the docs you have read wherever you can. Spawn `page-scout` agents **only** for
questions that the docs, the ledger and the tutoring notes leave open. Typical ones:

- How does chapter X present Y? The exact wording, notation, figure numbers, worked examples,
  and the line ranges to `<Ref>` to.
- Which existing figure components or `.ts` helpers could be reused or adapted for figure Z?
- What can `src/lib/math/` compute for example W? Which function, which signature, which tests?
- Which glossary keys, `<Term t>` keys, notation entries and bibliography keys exist for these
  concepts?

Ask one focused question per scout and run them in parallel (names like `scout-notation`,
`scout-ch1-5-smith`). Each scout returns a brief with `file:line` references. Never ask a
scout to summarise the whole repo.

## Phase 3: Design the pedagogy (you)

Write `$RUN/plan.md`. It is the contract that everyone else works from.

1. **Arc.** Hook question → concrete example the reader can touch → the pattern → the
   general statement as the answer → payoff and connection to homology/cohomology. Plan 5–9
   `h2` sections with kebab-case ids. For each section give the one idea it carries, the
   model it uses, and the figure that carries the idea.
2. **Figure specs**, one per figure. Aim for ≥ 5 figures, ≥ 3 interactive, numbered
   `<chapter>.<k>` in document order. Each spec must stand alone, because a diagrammer will
   receive nothing else:
   - number, component file name (PascalCase), working title;
   - **the caption first**: what the reader should notice, in ≤ 2 sentences (§8.1);
   - the question the reader answers by playing, the controls, the live readout (with the
     formula), and the default state with the exact numbers the prose will quote;
   - the mathematical content: the objects, the coordinates and data, and where the numbers
     come from (a `src/lib/math` function, or a new helper with a test);
   - colours by meaning (§6), step-throughs (§8.5), and 3D or 2D;
   - candidate components or figures to reuse (from the scouts);
   - it **ends with "Visual acceptance"**: 3–5 checkable assertions about the rendered
     figure (e.g. "the base circle sits fully inside the canvas, below the lowest coil, with
     b and U visible"; "no label overlaps geometry"). Diagrammers quote each one, marked pass
     or fail, against their own PNG in every report.
3. **Exercises**: 4–8, each aimed at a success check or a misconception. The solutions are
   written by you.
4. **Glossary terms** introduced, notation used (conventions in §4 are binding), and the
   `<Ref>`/`<Term>` targets.
5. **Epigraph and history**: only quotes verified against a primary source (§10). If you
   cannot verify one, leave it out.

Then show the user the plan in one `AskUserQuestion` ("Proceed" / "Adjust …"), with the arc
and the figure list in a short preview. Skip this checkpoint only if the user said to go ahead
without confirming.

## Phase 4: Scaffold, then build in parallel

**Scaffold (you), before spawning anyone**, so the page always compiles:

1. Add the `toc.ts` entry, and create the route `src/routes/(book)/<part>/<slug>/+page.svelte`
   with the section skeleton, every `<Figure num=… hint=…>` in place importing its component,
   and the closing sections `exercises`, `summary` and `further-reading`.
2. For each figure, create a **stub** component in `src/lib/figures/<part>/<slug>/`: a valid
   Svelte 5 component that renders a labelled placeholder. A diagrammer replaces it, and the
   page never imports a missing file.
3. Create `src/lib/content/glossary/<part>--<slug>.ts` with the planned entries.
4. Start one dev server in the background on a free port:
   `npm run dev -- --port <P> --strictPort` (with `run_in_background`). The page is at
   `http://localhost:<P>/<part>/<slug>/`.

**Diagrammers**: spawn one `page-diagrammer` per figure, or per tightly coupled family that
shares a helper, all in one message. Name them `diagram-<num>` with dashes, e.g. `diagram-1-6-3`.
Give each:
- its figure spec, verbatim from `plan.md`, and the scout findings that bear on it;
- the files it owns (its stub and any new helper or test files, named explicitly) and the
  files it must not touch: the page, the glossary, `toc.ts`, other figures, shared components;
- the dev-server URL, `$RUN/shots/<num>/` for screenshots, and the screenshot helper:
  `node ${CLAUDE_SKILL_DIR}/scripts/shot.mjs` (usage is in the file header; `FIG=<num>`
  shoots a single figure). Diagrammers must use this script, **not** the Playwright MCP
  tools, so that several can take screenshots at once.
- the check rule: diagrammers run only their own vitest files. You run `npm run check`
  (≈ 5 min, whole project) **once per round** and send each owner the lines in its files. If
  a diagrammer must run the check itself, it runs it in the **foreground** (timeout 900000),
  never in the background, where it would sit idle waiting for a notification that does not come.

**Token budget.** Nearly all the cost of a run is context re-read on every tool call, so one
agent stuck in a loop can outspend the whole rest of the run. Tell each diagrammer its budget
(about 120 tool calls, a hard stop at 150, about 40 per repair) and that it must report back
rather than grind on. When one reports it is stuck, decide yourself: simplify the spec, take
the problem over, or accept a limitation. Don't just send it back to try again. Your own
thread is the most expensive per call, so keep it lean: wait for completion notifications
instead of polling, don't read agent transcripts, write the prose in large edits rather than
many small ones, and relay failures in one message per owner.

**Accepting a figure**: after each diagrammer reports, open one screenshot per figure
yourself, with the Read tool, before accepting it. Check its "Visual acceptance" list against
the picture. A diagrammer's "verified, no issues" is not verification.

**You write the exposition meanwhile**, directly into `+page.svelte`: prose, definitions,
worked examples, exercises with full solutions, summary, further reading (real works with
working URLs), and the glossary definitions. Follow AUTHORING §2 and §4 exactly. Every symbol
is read aloud the first time, and concrete comes before abstract. When a diagrammer reports
back, check its default-state numbers against the prose and fix whichever side is wrong.
If the figure is wrong, send it back to the same diagrammer.

**Interim testing**: once a batch of figures has landed, spawn **one** `page-tester` (e.g.
`tester-1`) to exercise them in the browser: controls, readouts against the prose, phone
width, console errors. Only one agent may drive the Playwright MCP browser at a time, so never
run two testers together. Tell every tester (interim and final gate) to save Playwright MCP
output (screenshots, logs) under `$RUN`, never in the repo, and to finish with `git status`,
reporting any stray files it created. Route each failure it reports:
- a figure failure → `SendMessage` to the diagrammer that built it, which keeps its context,
  with the tester's evidence;
- a prose, glossary or TOC failure → fix it yourself.

## Phase 5: Final gate (a fresh tester each round)

When every figure is in and the prose is complete, spawn a **new** `page-tester` named
`final-gate-<round>` (`final-gate-1`, `final-gate-2`, …). Never reuse an earlier tester for the
final gate. A fresh agent has no stake in earlier verdicts. Tell it that this is the **final
gate**, and give it the route, the chapter number, the list of figures with their owners
(`diagram-…` names, or "orchestrator" for the page, glossary and TOC), and `$RUN`.

It runs, and only reports:
1. `npm test`, `npm run check` (0 errors, no warnings in our files), `npm run build`, each in
   the foreground with a long timeout;
2. the served build: desktop and phone screenshots (`FULL=1`, `SCROLL=…` for 3D, `FIG=…` per
   figure, `REDUCED=1` once), console errors, horizontal overflow, and every interactive
   figure's controls;
3. `node scripts/chapter-stats.mjs` for this chapter against the targets (4,500–8,000 words,
   ≥ 5 figures, ≥ 3 interactive, 4–8 exercises);
4. Further-reading URLs resolve, and every `<Term>`, `<Ref>` and `<Cite>` resolves (the tests
   cover most of this);
5. a beginner's read: every symbol or term that is used before it is explained, and each
   numeric claim in the prose that disagrees with what the figure shows.

**Repair loop.** For each failure: if a diagrammer owns it, `SendMessage` to that same
diagrammer with the evidence and ask for a fix plus re-verification of its own figure. If you
own it, fix it yourself. Run independent repairs in parallel. When all repairs report back,
spawn the next fresh `final-gate-<round+1>`. Stop when a gate passes clean, or after **3**
rounds. In that case, report what still fails, with evidence. Do not weaken tests to pass
them.

## Phase 6: Wrap up (you)

Stop the dev server and any static server you started. Then report to the user:
- the route and TOC entry, and the word, figure and exercise counts;
- the final gate's verdict, with the round count, and screenshot paths for the figures;
- ledger deviations and just-in-time prerequisites (§5), any quote or historical claim you
  could not verify and therefore left out, and anything you copied from shared components (§9);
- open pedagogical doubts you would want the reader's feedback on.

Commit only if the user asked. Messages describe the change the reader will see, in the
repo's style.
