import type { Unit } from './schema'

export type VisualResourceId = 'byte-sized-algorithms' | 'designed-to-scale'

export interface VisualLearningResource {
  id: VisualResourceId
  eyebrow: string
  title: string
  description: string
  launchUrl: string
  duration: string
  level: string
  relatedUnits: readonly Unit[]
}

export const visualLearningResources: readonly VisualLearningResource[] = [
  {
    id: 'byte-sized-algorithms',
    eyebrow: 'Algorithm intuition',
    title: 'Byte-Sized Algorithms',
    description:
      'Build an intuition for complexity and core algorithm families through small, animated walkthroughs.',
    launchUrl: 'https://byte-sized-algorithms.vercel.app/#/big-o/1',
    duration: '5-10 min lessons',
    level: 'Foundation to advanced',
    relatedUnits: [1, 8],
  },
  {
    id: 'designed-to-scale',
    eyebrow: 'System design',
    title: 'Designed to Scale',
    description:
      'Explore how production systems evolve as traffic, reliability requirements, and architectural constraints change.',
    launchUrl: 'https://designed-to-scale.vercel.app/#/',
    duration: '10-step walkthroughs',
    level: 'Intermediate to expert',
    relatedUnits: [9, 10, 13],
  },
] as const

export function getVisualLearningResource(id: string | null): VisualLearningResource | undefined {
  return visualLearningResources.find((resource) => resource.id === id)
}
