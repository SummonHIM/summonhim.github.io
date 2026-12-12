import { describe, expect, it } from 'vitest'
import { evaluateReactions, REACTIONS, type ReactionRule } from './reactions'

describe('evaluateReactions', () => {
  it('looks up when the gaze anchor is above the horizon', () => {
    const result = evaluateReactions({ gaze: 12 })
    expect(result.pose).toBe('look-up')
    expect(result.activeId).toBe('gaze')
  })

  it('looks down when the gaze anchor is below the horizon', () => {
    const result = evaluateReactions({ gaze: -4 })
    expect(result.pose).toBe('look-down')
    expect(result.activeId).toBeNull()
  })

  it('looks down when the anchor is unknown', () => {
    expect(evaluateReactions({ other: 40 }).pose).toBe('look-down')
  })

  it('honours the altitude threshold', () => {
    expect(evaluateReactions({ gaze: 0 }).pose).toBe('look-down')
    expect(evaluateReactions({ gaze: 0 }, REACTIONS, -1).pose).toBe('look-up')
  })

  it('prefers the higher-priority active rule', () => {
    const rules: ReactionRule[] = [
      { id: 'gaze', label: '', pose: 'look-up', priority: 1 },
      { id: 'b', label: '', pose: 'look-up', priority: 2 },
    ]
    const result = evaluateReactions({ gaze: 30, b: 5 }, rules)
    expect(result.activeId).toBe('b')
  })
})
