// ============================================================================
//  practiceRegistry.ts  —  Maps every topic id to the KIND of practice it
//  should show.  This file is the single source of truth that decides whether
//  a topic gets a Linux terminal, a Python REPL, a SQL console, an array
//  visualiser, etc.
// ----------------------------------------------------------------------------
//  HOW IT WORKS (plain English)
//   1. We declare a `PracticeKind` string-union with every supported mode.
//   2. We hand-classify topic-id patterns into kinds.  Linux-essentials gets
//      'terminal', python-* gets 'code-python', dsa-java-arrays gets 'array-lab',
//      and so on.  Anything we did NOT classify falls through to 'concept-drill'
//      which is a generic but topic-AWARE multi-step concept exercise — it is
//      NOT a Linux terminal.
//   3. The Practice route uses `kindForTopic(id)` to pick the React component
//      to render.
// ============================================================================

export type PracticeKind =
  | 'terminal'         // real shell sim (Linux/Git/Docker/K8s/CI-CD/PyCharm)
  | 'code-python'      // in-browser Python evaluator
  | 'code-js'          // in-browser JS evaluator   (TS/React/Angular topics)
  | 'code-java'        // pseudo-Java evaluator     (java-*, dsa-java-*)
  | 'sql-console'      // SQL console + sample DB
  | 'array-lab'        // arrays visualiser + grader
  | 'linked-list-lab'  // linked-list visualiser
  | 'tree-lab'         // tree / graph visualiser
  | 'hash-map-lab'     // hash-map collisions lab
  | 'recursion-tracer' // call-stack / DP tracer
  | 'prompt-playground'// AI / LLM prompt grader
  | 'network-sim'      // packet flow simulator
  | 'system-design'    // drag-drop whiteboard
  | 'concept-drill'    // multi-step topic-specific concept exercise (fallback)
  | 'compare-critique' // Analyze-tier: compare two approaches or critique one
  | 'solution-judge'   // Evaluate-tier: judge and rank candidate solutions

// ---------------------------------------------------------------------------
// kindForTopic — given a topic id, return the best practice kind.
// Order matters: more-specific patterns are checked first.
// ---------------------------------------------------------------------------
export function kindForTopic(topicId: string): PracticeKind {
  const id = topicId.toLowerCase()

  // ── Real terminal sim ──────────────────────────────────────────────────
  if (id === 'linux-essentials') return 'terminal'
  if (id.startsWith('git-'))     return 'terminal'
  if (id === 'docker')           return 'terminal'
  if (id === 'kubernetes')       return 'terminal'
  if (id === 'cicd-pipelines')   return 'terminal'
  if (id === 'pycharm')          return 'terminal'

  // ── Code runners ───────────────────────────────────────────────────────
  if (id.startsWith('python-')) return 'code-python'

  if (id.startsWith('ts-'))                return 'code-js'
  if (id.startsWith('react-'))             return 'code-js'
  if (id.startsWith('angular-'))           return 'code-js'

  if (id.startsWith('java-'))              return 'code-java'

  // ── DSA-specific visualisers ───────────────────────────────────────────
  if (id === 'dsa-java-arrays')           return 'array-lab'
  if (id === 'dsa-java-strings')          return 'array-lab'
  if (id === 'dsa-java-sorting')          return 'array-lab'
  if (id === 'dsa-java-searching')        return 'array-lab'
  if (id === 'dsa-java-sliding-window')   return 'array-lab'
  if (id === 'dsa-java-two-pointers')     return 'array-lab'

  if (id === 'dsa-java-linked-lists')     return 'linked-list-lab'
  if (id === 'dsa-java-stacks')           return 'linked-list-lab'
  if (id === 'dsa-java-queues')           return 'linked-list-lab'

  if (id === 'dsa-java-binary-trees')     return 'tree-lab'
  if (id === 'dsa-java-trees')            return 'tree-lab'
  if (id === 'dsa-java-graphs-basics')    return 'tree-lab'
  if (id === 'dsa-java-graphs-advanced')  return 'tree-lab'
  if (id === 'dsa-java-tries')            return 'tree-lab'
  if (id === 'dsa-java-heaps')            return 'tree-lab'

  if (id === 'dsa-java-hashing')          return 'hash-map-lab'

  if (id === 'dsa-java-recursion')        return 'recursion-tracer'
  if (id === 'dsa-java-dp-intro')         return 'recursion-tracer'
  if (id === 'dsa-java-dp-sequences')     return 'recursion-tracer'

  // ── SQL ────────────────────────────────────────────────────────────────
  if (id === 'relational-databases')      return 'sql-console'
  if (id === 'relational-databases-sql')  return 'sql-console'
  if (id === 'sql-advanced')              return 'sql-console'
  if (id === 'embedded-databases')        return 'sql-console'
  if (id === 'database-internals')        return 'sql-console'

  // ── AI prompt playgrounds ──────────────────────────────────────────────
  if (id === 'prompting-fundamentals')        return 'prompt-playground'
  if (id === 'prompt-engineering-advanced')   return 'prompt-playground'
  if (id === 'agents')                        return 'prompt-playground'
  if (id === 'rag')                           return 'prompt-playground'
  if (id === 'llms')                          return 'prompt-playground'
  if (id === 'llm-ops')                       return 'prompt-playground'
  if (id === 'fine-tuning')                   return 'prompt-playground'
  if (id === 'ai-image-generation')           return 'prompt-playground'
  if (id === 'vector-databases')              return 'prompt-playground'
  if (id === 'multimodal-models')             return 'prompt-playground'
  if (id === 'ai-safety-alignment')           return 'prompt-playground'

  // ── Networking sim ─────────────────────────────────────────────────────
  if (id === 'firewalls')        return 'network-sim'
  if (id === 'ftp')              return 'network-sim'
  if (id === 'proxies')          return 'network-sim'
  if (id === 'rpc')              return 'network-sim'
  if (id === 'websockets')       return 'network-sim'
  if (id === 'long-polling')     return 'network-sim'
  if (id === 'rate-limiting')    return 'network-sim'
  if (id === 'qps-capacity')     return 'network-sim'
  if (id === 'load-balancing')   return 'network-sim'

  // ── System design board ────────────────────────────────────────────────
  if (id === 'system-design-fundamentals')  return 'system-design'
  if (id === 'distributed-systems')         return 'system-design'
  if (id === 'microservices-patterns')      return 'system-design'
  if (id === 'event-driven-architecture')   return 'system-design'
  if (id === 'api-design-patterns')         return 'system-design'
  if (id === 'data-structures-advanced')    return 'system-design'
  if (id === 'caching')                     return 'system-design'
  if (id === 'caching-advanced')            return 'system-design'
  if (id === 'sharding')                    return 'system-design'
  if (id === 'partitioning')                return 'system-design'
  if (id === 'kafka')                       return 'system-design'
  if (id === 'rabbitmq')                    return 'system-design'
  if (id === 'observability')               return 'system-design'

  // ── AWS — show a terminal-style AWS-CLI practice (mocked aws commands)
  if (id.startsWith('aws-')) return 'terminal'

  // ── Everything else (foundations, finance, security, advanced …) ──────
  return 'concept-drill'
}

// `hasPractice` is now always true — every topic has SOMETHING tailored to
// its domain, never a generic Linux terminal stuffed on top.
export function hasPractice(_topicId: string): boolean {
  return true
}

// ---------------------------------------------------------------------------
// Higher-order activities — content-driven, not id-pattern-driven.
// These are ADDITIVE: a topic can have its Apply-lab AND an Analyze/Evaluate
// activity. Call with !!topic.analyze and !!topic.evaluate from your render layer.
// ---------------------------------------------------------------------------
export interface HigherOrderActivity {
  kind: 'compare-critique' | 'solution-judge'
  topicId: string
}

export function higherOrderKindsForTopic(
  topicId: string,
  hasAnalyze: boolean,
  hasEvaluate: boolean,
): HigherOrderActivity[] {
  const out: HigherOrderActivity[] = []
  if (hasAnalyze) out.push({ kind: 'compare-critique', topicId })
  if (hasEvaluate) out.push({ kind: 'solution-judge', topicId })
  return out
}

