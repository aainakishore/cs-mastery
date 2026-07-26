# Bloom's Taxonomy Standard — CS Mastery Content & Feature Spec

> **What this file is:** the canonical reference for how cognitive levels (Remember → Understand → Apply → Analyze → Evaluate → Create) are represented in this app's schema, components, and content. Every new feature, question type, or content batch gets checked against this file before it ships. Every schema/component change that touches a Bloom tier gets recorded back into this file. This is a **living document** — see §8.

> **Companion docs this file governs:** `PROMPT.md`, `PROMPT_TOPIC.md`, `FRONTEND_EXPANSION_PROMPT.md`, `CONTENT_ALIGNMENT_AUDIT.md`. Those files describe *what* to build; this file describes *which cognitive level it must hit and how to prove it*.

---

## 1. Status snapshot

**Last verified:** against `schema.ts`, `scorer.ts`, `practiceRegistry.ts`, `Quiz.tsx`, `QuizCard.tsx`, `Practice.tsx`, `CompareCritiquePractice.tsx`, `SolutionJudgePractice.tsx`, and two sample topic files (`linux-essentials.json`, `dsa-java-graphs-advanced.json`).

| Layer | Status |
|---|---|
| **Infrastructure (types, scorer, components, routing)** | ✅ **Built.** `shortAnswer` question type, `analyze`/`evaluate` Topic fields, `compare-critique`/`solution-judge` practice kinds, and their UI components all exist and are wired into `Practice.tsx` and `Quiz.tsx`. |
| **Content backfill (actual topic JSON files)** | ❌ **Not started.** Verified against `linux-essentials.json` and `dsa-java-graphs-advanced.json` — both have 20 questions but **zero** `shortAnswer` type, and **no** `analyze` or `evaluate` keys. Given `CONTENT_ALIGNMENT_AUDIT.md` reports 124 topics scanned with a clean quality pass, the safe assumption is **0/124 topics have any Understand/Analyze/Evaluate content** until each is checked. |

**Translation:** the hard part (schema + grading + UI) is done. What's left is entirely a content-authoring problem — this file exists so that content authoring doesn't drift from the schema, and so the next feature (whatever it is) gets slotted into the right tier instead of piling onto Apply again.

---

## 2. The six-tier standard

| Tier | Verbs (from source taxonomy) | Schema / type | Component | Status |
|---|---|---|---|---|
| **Remember** | memorize, define, recite, recall, cite, count, list, name, record, repeat | `Flashcard`, `fillBlank`, `mcq` (`schema.ts`) | `FlashcardDeck`, `QuizCard` | ✅ Built + content-populated |
| **Understand** | rate, interpret, classify, summarize, discuss, describe, explain, conclude, compare/contrast | `shortAnswer` question type + `ShortAnswerCriterion` (`schema.ts`) | `QuizCard` → `ShortAnswerInput` | ✅ Built · ❌ 0 content |
| **Apply** | employ, execute, implement, practice, calculate, show, demonstrate, translate, illustrate, model | `PracticeKind` (13 kinds) via `practiceRegistry.ts` | `Practice.tsx` + per-kind lazy components | ✅ Built + content-populated (strongest tier) |
| **Analyze** | distinguish, contrast, scrutinize, dissect, separate, discriminate, analyze, examine, survey | `CompareCritiqueJson` / `CompareCritiqueItem` (`schema.ts`) | `CompareCritiquePractice.tsx` | ✅ Built · ❌ 0 content |
| **Evaluate** | argue, decide, validate, appraise, evaluate, judge, measure, rank, criticize, rate, select, consider | `SolutionJudgeJson` / `SolutionJudgeItem` (`schema.ts`) | `SolutionJudgePractice.tsx` | ✅ Built · ❌ 0 content |
| **Create** | generate, plan, produce, develop, construct, organize, propose, invent, formulate | `ProjectRubric` (`schema.ts`) | `RubricChecklist.tsx` | ✅ Built + content-populated, but shallow (checklist-only, no justification field yet — see §7 backlog) |

---

## 3. Schema reference (as-built — copy this when authoring content)

```ts
// Understand
export interface ShortAnswerCriterion {
  id: string
  concept: string      // shown in post-submit feedback
  keywords: string[]   // any match (case-insensitive) = criterion satisfied
  weight: number        // out of 100; all criteria for one question should sum to 100
}
// Question union arm:
| {
    id: string
    type: 'shortAnswer'
    prompt: string
    sampleAnswer: string
    criteria: ShortAnswerCriterion[]
    minWords?: number    // default 15, enforced in scorer.ts AND QuizCard.tsx (client mirror)
    explanation: string
    tags: string[]
  }

// Analyze
export interface CompareCritiqueItem {
  id: string
  prompt: string
  mode: 'compare' | 'critique'
  optionA: { label: string; content: string }
  optionB?: { label: string; content: string }   // omit for 'critique' mode
  dimensions: string[]
  expectedFindings: string[]
  explanation: string
  tags: string[]
}
export interface CompareCritiqueJson { intro: string; items: CompareCritiqueItem[] }

// Evaluate
export interface SolutionCandidate { id: string; label: string; content: string }
export interface SolutionJudgeItem {
  id: string
  prompt: string
  candidates: SolutionCandidate[]        // 2+
  criteria: string[]
  correctChoiceId: string
  requiresJustification: boolean
  justificationCriteria?: ShortAnswerCriterion[]  // reuses Understand's grading primitive
  explanation: string
  tags: string[]
}
export interface SolutionJudgeJson { intro: string; items: SolutionJudgeItem[] }

// Topic (additive, backward-compatible — omit analyze/evaluate/practice freely)
interface Topic {
  ...
  practice?: PracticeJson
  analyze?: CompareCritiqueJson
  evaluate?: SolutionJudgeJson
}
```

Grading note: `scoreShortAnswer` in `scorer.ts` and the mirrored `checkCorrect` logic in `QuizCard.tsx` both use **≥70% keyword-weight coverage + minWords floor** as the pass bar. If you change one, change both — they've already drifted-and-been-reconciled once, don't let it happen again.

---

## 4. Target activity mix per topic

Sequence is fixed (see rationale below); volume is not a strict pyramid.

| Tier | Target share per topic | Rationale |
|---|---|---|
| Remember | ~15% | Automated via SRS scheduler already — no new authoring needed |
| Understand | ~15% | Biggest schema gap to close — 1 `shortAnswer` question minimum per topic |
| Apply | ~35% | Keep largest — it's the app's structural strength (13 practice kinds) |
| Analyze | ~15% | 1 `compare-critique` item minimum per topic |
| Evaluate | ~10% | 1 `solution-judge` item minimum per topic |
| Create | ~10% | Existing `ProjectRubric`, kept as capstone |

**Sequencing rule (non-negotiable):** Remember → Understand → Apply → Analyze → Evaluate → Create. Each tier is cognitively dependent on the one below it — a learner can't analyze what they can't recall, can't evaluate what they can't apply. This is enforced at the *authoring* level today (write Remember/Understand content before Analyze/Evaluate for a topic); a runtime `unlockedLevels()` gate off `TopicProgress` is a tracked future enhancement, not yet built (§7).

---

## 5. Content-authoring rule (insert into `PROMPT.md`, `PROMPT_TOPIC.md`, `FRONTEND_EXPANSION_PROMPT.md`)

Every topic-authoring prompt or script (`gen_dsa_topics.py`, `gen_frontend_topics.py`, `upgrade_topics.py`, `upgrade_topics_pass2.py`, `fix_thin_projects.py`, and any future generator) must satisfy this checklist before a topic JSON is considered complete. Paste this block into the relevant `§4 Questions` / `§Step 3` section of each prompt doc:

```markdown
### Bloom coverage requirement (see BLOOM_TAXONOMY_STANDARD.md)

Every topic JSON must include, at minimum:
- [ ] `questions[]` includes ≥1 `shortAnswer` type (Understand tier) — student writes
      an explanation in their own words, graded by ShortAnswerCriterion keywords.
- [ ] `analyze` field present with ≥1 CompareCritiqueItem (Analyze tier) — either
      `mode: 'compare'` (two approaches) or `mode: 'critique'` (one flawed artifact).
- [ ] `evaluate` field present with ≥1 SolutionJudgeItem (Evaluate tier) — 2+
      candidate solutions, one defensible `correctChoiceId`, `requiresJustification: true`.
- [ ] `project.checklist` (Create tier) unchanged in structure, but brief should ask
      the learner to justify a design decision, not just complete a checklist.

Do NOT add these as filler — `expectedFindings` / `justificationCriteria` /
`sampleAnswer` must reflect real, defensible technical content specific to the
topic, same quality bar as existing MCQ `explanation` fields.
```

---

## 6. Audit tooling extension (apply to `scripts/audit_quality.py`)

`CONTENT_ALIGNMENT_AUDIT.md` currently tracks `THIN_GUIDE`, `MCQ_ONLY`, `NO_ADVANCED_QTYPE`, `THIN_PROJECT`. Add these flags so the audit becomes the source of truth for backfill progress instead of manual tracking:

| New flag | Trigger | Meaning |
|---|---|---|
| `NO_UNDERSTAND_QTYPE` | zero `shortAnswer` questions in `questions[]` | Understand tier missing |
| `NO_ANALYZE` | `analyze` key absent or `items.length === 0` | Analyze tier missing |
| `NO_EVALUATE` | `evaluate` key absent or `items.length === 0` | Evaluate tier missing |
| `SHALLOW_CREATE` | `project.brief` doesn't reference a decision/tradeoff (heuristic: no "why", "tradeoff", "justify", "design" in brief text) | Create tier is checklist-only |

Update the snapshot table format in `CONTENT_ALIGNMENT_AUDIT.md` to add a Bloom-coverage row:

```
### Bloom coverage snapshot (run after each backfill batch)
Topics scanned: 124
Topics with shortAnswer: 0 / 124
Topics with analyze:     0 / 124
Topics with evaluate:    0 / 124
```

Re-run this after every batch (`scripts/upgrade_topics_bloom_pass1.py` — new script, mirrors the existing `upgrade_topics.py` pattern) so backfill progress is auditable the same way the original 30-topic upgrade pass was.

---

## 7. Rollout plan (phased, matches existing `PROMPT_TOPIC.md` step-gate style)

Each phase stops for approval before the next, consistent with the "STRICT ORDER / STOP" pattern already used in `PROMPT_TOPIC.md`.

**Phase 0 — Infra (done).** Schema types, scorer, components, routing. ✅ Complete as of this doc.

**Phase 1 — Tooling.** Add the four new audit flags (§6) to `audit_quality.py`. Run once against all 124 topics to get a real baseline (replacing the "0/124 assumed" placeholder in §1 with actual numbers — some topics may already have partial coverage that wasn't checked here).
👉 STOP for review of baseline numbers.

**Phase 2 — Pilot topic.** Fully backfill **one** topic end-to-end (`dsa-java-trees` is the natural pilot — it's already been used as the worked example in this doc's predecessor conversation). Produces: 1 `shortAnswer` question, 1 `analyze` item, 1 `evaluate` item, updated `project.brief`. Validate manually in the running app: guide → quiz → practice → analyze → evaluate → project, full loop.
👉 STOP for quality sign-off before templating.

**Phase 3 — Generator script.** Write `scripts/upgrade_topics_bloom_pass1.py` following the pilot topic as the quality reference, same pattern as `upgrade_topics.py`'s `QUESTION_UPGRADES` dict — but for `UNDERSTAND_ADDITIONS`, `ANALYZE_ADDITIONS`, `EVALUATE_ADDITIONS` keyed by topic id. Must not overwrite topics that already pass (idempotent, same skip-if-already-done pattern as `gen_frontend_topics.py` §7 Step 3).
👉 STOP after first batch of ~10 topics; re-run audit, confirm quality holds at scale before continuing.

**Phase 4 — Full backfill.** Run remaining batches until `Topics with shortAnswer/analyze/evaluate: 124/124`.

**Phase 5 — Deferred enhancements (tracked, not yet built):**
- Runtime `unlockedLevels()` gating in `ProgressContext.tsx` so Analyze/Evaluate activities are locked until Apply-tier mastery threshold is met.
- Bloom-coverage-by-tier radar/stats view (extend `Stats.tsx` equivalent) showing per-learner accuracy by tier, not just by topic.
- `ProjectRubric` justification field (Create tier depth — currently checklist-only per §2).
- Achievements tied to higher-order milestones ("First Critique", "Design Thinker").

---

## 8. Living-document rule

Any time a new question type, `PracticeKind`, or Topic field is added to `schema.ts`:
1. Add its row to the §2 table (tier, verbs it serves, schema/component, status).
2. If it changes grading logic, update §3's schema reference block to match the real code — do not let this file's code snippets drift from `schema.ts`/`scorer.ts`.
3. If it changes the target mix, update §4's percentages and re-justify.
4. Cross-link it from whichever of `PROMPT.md` / `PROMPT_TOPIC.md` / `FRONTEND_EXPANSION_PROMPT.md` now needs the §5 checklist updated.

This file is the single place that answers "does this new feature belong to a Bloom tier, and does it already exist?" — if a future feature can't be placed in the §2 table, that's a signal to either extend the table (rare — new legitimate tier-adjacent need) or reconsider whether it's Apply-tier work being mislabeled as something else (common — Apply is the easy default to over-invest in, per §4).
