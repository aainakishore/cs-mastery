export interface LearnerTitle {
  level: number
  title: string
  nextXp: number | null
}

const TITLES = [
  { xp: 0, title: 'Starter' },
  { xp: 120, title: 'Pattern Spotter' },
  { xp: 300, title: 'Builder' },
  { xp: 650, title: 'Systems Thinker' },
  { xp: 1100, title: 'Architect' },
  { xp: 1800, title: 'Mastery Mode' },
]

export function getLearnerTitle(xp: number): LearnerTitle {
  const currentIndex = TITLES.findIndex((entry, idx) =>
    xp >= entry.xp && (idx === TITLES.length - 1 || xp < TITLES[idx + 1].xp),
  )
  const idx = Math.max(0, currentIndex)
  return {
    level: idx + 1,
    title: TITLES[idx].title,
    nextXp: TITLES[idx + 1]?.xp ?? null,
  }
}
