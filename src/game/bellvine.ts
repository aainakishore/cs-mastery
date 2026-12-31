import { answerMatches, type Chapter } from './jade'
import { scenery } from './scenery'

export const tasks = {
  'bellvine.1': {
    noun: 'Pass', action: 'Mark the pass',
    prompt: 'Which pass is the first to appear a second time? Select its second entry. The gate counts from index 0.',
  },
  'bellvine.2': {
    noun: 'Bell', action: 'Ring the bell',
    prompt: 'A strength of 4 or more reaches the other bank. Ring the first qualifying bell from the left. Indices start at 0.',
  },
  'bellvine.3': {
    noun: 'Reed', action: 'Send the signal',
    prompt: 'Select the first and last posts of the shortest run worth at least 10. Count every reed between them. An earlier start wins a tie.',
  },
} as const

export type TaskID = keyof typeof tasks

// Indices in the board are always zero-based. Only the shrine labels posts from 1.
export function pick(current: number[], index: number, interval: boolean) {
  if (!interval || current.length !== 1) return [index]
  return [Math.min(current[0], index), Math.max(current[0], index)]
}

export function trialAnswer(chapter: Chapter, choice: number[]) {
  if (!chapter.trace || choice.some(i => !Number.isInteger(i) || chapter.trace![i] == null)) return ''
  const [a, b] = choice
  switch (chapter.id) {
    case 'bellvine.1': return choice.length === 1 ? 'true, index ' + a : ''
    case 'bellvine.2': return choice.length === 1 ? String(a) : ''
    case 'bellvine.3': return choice.length === 2 && b >= a ? [a + 1, b + 1].join('–') : ''
    default: return ''
  }
}

export function trialFeedback(chapter: Chapter, choice: number[]) {
  const answer = trialAnswer(chapter, choice)
  if (!answer) return 'Finish your selection first.'
  if (answerMatches(chapter.response, answer)) return ''
  const [a, b] = choice
  const values = chapter.trace!
  switch (chapter.id) {
    case 'bellvine.1': return values.indexOf(values[a]) === a
      ? 'This is the first use of pass ' + values[a] + '. Look for a number already stamped to its left.'
      : 'A pass was repeated earlier. Look back along the register.'
    case 'bellvine.2': return values[a] < 4
      ? 'Too faint. The sound falls short of the far bank.'
      : 'This bell carries, but a bell to its left can reach the bank too.'
    case 'bellvine.3':
      if (values.slice(a, b + 1).reduce((n, v) => n + v, 0) < 10) return 'The signal fades before the shrine. Try a stronger run.'
      if (chapter.response.kind === 'range' && b - a > chapter.response.end - chapter.response.start)
        return 'Strong enough. A shorter run can carry the same message.'
      return 'The length is right. Another run of that length starts earlier.'
    default: return 'Try a different selection.'
  }
}

export function cluesFound(found: Set<string>) {
  return scenery.bellvine.filter(detail => found.has(detail.id)).length
}

export const memory = 'The print on the bronze, the fourth echo at the bridge, the whistle still tied to the boat. You remember a little girl on tiptoe at your workbench, asking you to cast a bell her brother would know in the dark. You let her press her thumb into the clay.'

