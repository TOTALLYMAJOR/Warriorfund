import type { Topic } from './topics'

export const scenes = {
  claims:0, medical:1, property:2, legal:3, grants:4, household:5
} satisfies Record<Topic, number>
