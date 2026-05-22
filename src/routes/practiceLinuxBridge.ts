// ============================================================================
//  practiceLinuxBridge.ts  —  glue between the new Practice route and the
//  legacy hand-written Linux/Git/Docker terminal labs in content/practice.ts
// ============================================================================
import { getPractice } from '../content/practice'

export function linuxLabsFor(topicId: string) {
  const p = getPractice(topicId)
  return p?.labs ?? []
}
