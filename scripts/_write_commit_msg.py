from pathlib import Path

MSG = """practice: mobile nav fix + 3 new AI topics + auto-expanded quiz-equivalent plans

UX fixes
- Add shared PracticeNav (Prev / Next-unsolved / Next / Back) mounted by all four
  practice components, with auto-advance to the next unsolved challenge after a
  pass and a celebration panel when every challenge is solved. Fixes the iPhone
  stuck-on-one-challenge problem.
- Layout top bar: sm: breakpoints, card-style back button, vertical divider
  before XP/Streak/Hearts so the cluster no longer crowds the back arrow.

New AI topics (Unit 11)
- vector-databases (HNSW, IVF+PQ, cosine vs dot, hybrid search, RRF, chunking)
- multimodal-models (CLIP, LLaVA, GPT-4o, projection layer, grounding)
- ai-safety-alignment (RLHF, DPO, Constitutional AI, prompt injection, red-teaming)
- Each: 20 questions + 8 flashcards + full visual guide + project rubric, wired
  through practiceRegistry as prompt-playground (-> concept-drill fallback).

Auto practice expansion
- scripts/write_practice_plans.py now mines each topic JSON to expand any
  drill-eligible plan to >= 15 challenges (Pass 1) and synthesises full plans
  from quiz questions for any drill topic that had none (Pass 2).
- scripts/audit_practice.py: CI-friendly verifier. Result: 123/123 topics healthy.
- src/content/practicePlans.ts regenerated (~87KB -> ~549KB).

Docs
- README.md + EXPANSION_GUIDE.md document the two-pass auto-expansion workflow
  and the audit script.
"""

Path('/tmp/csm_msg.txt').write_text(MSG)
print('wrote', len(MSG), 'chars')

