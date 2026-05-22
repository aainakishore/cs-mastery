// ============================================================================
//  practice/types.ts  —  Shared types used by every practice "kind".
// ----------------------------------------------------------------------------
//  Every practice mode (terminal, code-runner, SQL, array-lab, concept-drill)
//  receives the same shape of props: a list of CHALLENGES (steps with prompts
//  + a grader function) plus an onComplete callback.  This means the route
//  in Practice.tsx can swap one component for another without changing the
//  surrounding shell.
// ============================================================================

export interface BaseChallenge {
  id: string
  prompt: string
  hint?: string
}

export type OnComplete = (completedChallengeIds: string[]) => void

export interface CodeChallenge extends BaseChallenge {
  starter?: string
  expectStdout?: RegExp | RegExp[]
  expectSource?: RegExp | RegExp[]
}

export interface SqlChallenge extends BaseChallenge {
  starter?: string
  expectRows?: unknown[][]
  expectQuery?: RegExp | RegExp[]
}

export interface ArrayChallenge extends BaseChallenge {
  starterArray: number[]
  starterCode?: string
  expectArray?: (final: number[]) => boolean
  expectSource?: RegExp | RegExp[]
}

export type DrillKind = 'mcq' | 'multi' | 'fill' | 'order'
export interface DrillChallenge extends BaseChallenge {
  kind: DrillKind
  choices?: string[]
  correctIndices?: number[]
  blanks?: string[]
  ordered?: string[]
  explanation?: string
}

export interface PracticePlan<Ch> {
  topicId: string
  intro: string
  challenges: Ch[]
}
