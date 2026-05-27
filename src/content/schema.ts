// Content schema — all types used by topic JSON files and state layer

export type TopicId = string
export type Unit = 1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18

export type QuestionType = 'mcq' | 'multi' | 'order' | 'match' | 'fillBlank' | 'codeOutput'

export type Question =
  | { id: string; type: 'mcq'; prompt: string; choices: string[]; answerIndex: number; explanation: string; tags: string[] }
  | { id: string; type: 'multi'; prompt: string; choices: string[]; answerIndexes: number[]; explanation: string; tags: string[] }
  | { id: string; type: 'order'; prompt: string; items: string[]; correctOrder: number[]; explanation: string; tags: string[] }
  | { id: string; type: 'match'; prompt: string; left: string[]; right: string[]; pairs: [number, number][]; explanation: string; tags: string[] }
  | { id: string; type: 'fillBlank'; prompt: string; accepted: string[]; explanation: string; tags: string[] }
  | { id: string; type: 'codeOutput'; prompt: string; code: string; choices: string[]; answerIndex: number; explanation: string; tags: string[] }

export interface Flashcard {
  id: string
  front: string
  back: string
  tags: string[]
}

export interface ChecklistItem {
  id: string
  text: string
  weight: number
}

export interface ProjectRubric {
  brief: string
  checklist: ChecklistItem[]
  hints: string[]
}

// ---- Practice (terminal labs) — declarative JSON schema ----
// The runtime grader in src/content/practice.ts compiles these into the same
// regex/predicate shape it used to hold inline. Putting the data in the topic
// JSON keeps every topic self-contained: prompts, labs, FS checks all live
// next to the quiz and flashcards.

export type FsCheck =
  | { kind: 'cwd';          path: string }
  | { kind: 'fileExists';   path: string }
  | { kind: 'fileMissing';  path: string }
  | { kind: 'dirExists';    path: string }
  | { kind: 'dirMissing';   path: string }
  | { kind: 'fileContent';  path: string; matches: string;  flags?: string }
  | { kind: 'filePerms';    path: string; perms: string }
  | { kind: 'fileOwner';    path: string; owner: string }
  | { kind: 'envHas';       name: string }
  | { kind: 'envMissing';   name: string }
  | { kind: 'and';          checks: FsCheck[] }
  | { kind: 'or';           checks: FsCheck[] }
  | { kind: 'not';          check:  FsCheck }

export interface PracticeChallengeJson {
  id: string
  prompt: string
  hint?: string
  /** Regex source string, or array of accepted regexes. */
  expectCommand?: string | string[]
  /** Regex source string for output. */
  expectOutput?: string | string[]
  /** Declarative filesystem assertion. */
  expectFs?: FsCheck
  reward?: number
}

export interface PracticeLabSetupJson {
  /** Where to seed the lab files, e.g. `/home/student/python-lab`. */
  scratchDir: string
  /** Filename -> file content. */
  files: Record<string, string>
}

export interface PracticeLabJson {
  id: string
  title: string
  description: string
  setup?: PracticeLabSetupJson
  challenges: PracticeChallengeJson[]
}

export interface PracticeJson {
  intro: string
  labs: PracticeLabJson[]
}

export interface Topic {
  id: TopicId
  unit: Unit
  order: number
  title: string
  summary: string
  prereqs: TopicId[]
  guide: string
  questions: Question[]
  flashcards: Flashcard[]
  project: ProjectRubric
  /** Optional hands-on terminal labs (Linux/Git/Docker/...). When absent the
   *  runtime falls back to defaultPracticeFor(...) which auto-themes the FS
   *  scratch dir for the topic. */
  practice?: PracticeJson
}

// ---- State / progress types ----

export type TopicStatus = 'locked' | 'available' | 'learned'

export interface QuizAttempt {
  date: string
  score: number
  failedTags: string[]
}

export interface TopicProgress {
  topicId: TopicId
  status: TopicStatus
  xpEarned: number
  projectComplete: boolean
  quizHistory: QuizAttempt[]
}

export interface ReviewRecord {
  ease: number
  intervalDays: number
  dueAt: string // ISO date
  lapses: number
}

export interface FlashcardRecord {
  cardId: string
  ease: number
  intervalDays: number
  dueAt: string
  lapses: number
}

export interface AppSettings {
  sound: boolean
  animations: boolean
  theme: 'dark' | 'light'
}

