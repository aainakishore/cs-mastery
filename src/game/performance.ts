// Coordinates in each painted cell. The mouth layer is feathered so hair,
// eyelids and shoulders can stay perfectly still during each syllable.
export const mouth: Record<string, [number, number][]> = {
  bellvine: [[70,37],[44,59],[36,60],[39,62]],
  gilt: [[68,66],[40,61],[32,55],[35,58]],
  veiled: [[71,61],[37,53],[31,52],[37,56]],
  secondDawn: [[43,76],[40,57],[36,60],[37,55]],
  crane: [[65,64],[63,45],[37,53],[43,52]],
}

export const ease = (time: number, start: number, end: number) => {
  const t = Math.min(1, Math.max(0, (time - start) / (end - start)))
  return t * t * (3 - 2 * t)
}

// Leave a readable pause after each line. All times are seconds.
export function delivery(text: string) {
  let cursor = 0.2
  const beats = text.trim().split(/\s+/).map(word => {
    const start = cursor
    const length = 0.13 + 0.03 * Math.min(9, word.length)
    cursor += length + (/[,.!?…]$/.test(word) ? 0.31 : 0.035)
    return { start, length }
  })
  return {
    duration: Math.max(5, cursor + 1.65),
    expression: (time: number) => ease(time, cursor, cursor + 0.36),
    lips: (time: number) => {
      const beat = beats.find(b => time >= b.start && time < b.start + b.length)
      if (!beat) return 0
      const phase = (time - beat.start) / beat.length
      return Math.sin(phase * Math.PI) ** 2 * Math.min(1, beat.length * 3.2)
    },
  }
}
