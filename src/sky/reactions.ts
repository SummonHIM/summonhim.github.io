export type BoyPose = 'look-up' | 'look-down'

export interface ReactionRule {
  /** 触发星座（与星座数据中的 id 一致） */
  id: string
  label: string
  pose: BoyPose
  /** 数值越大越优先；同一时刻只会呈现一个姿态 */
  priority: number
}

export const REACTIONS: ReactionRule[] = [
  { id: 'gaze', label: '', pose: 'look-up', priority: 1 },
]

export interface ReactionResult {
  pose: BoyPose
  activeId: string | null
  activeLabel: string | null
}

/**
 * 根据各星座当前高度角决定男孩姿态。只要某个已配置的星座谈高度角高于阈值
 * 就会抬头；否则低头。新增星座只需向 REACTIONS 追加规则。
 */
export function evaluateReactions(
  altitudes: Record<string, number>,
  rules: ReactionRule[] = REACTIONS,
  threshold = 0,
): ReactionResult {
  let best: ReactionRule | null = null
  let bestAlt = Number.NEGATIVE_INFINITY

  for (const rule of rules) {
    const alt = altitudes[rule.id]
    if (typeof alt !== 'number' || alt <= threshold) {
      continue
    }
    const bestPriority = best ? best.priority : Number.NEGATIVE_INFINITY
    if (
      rule.priority > bestPriority ||
      (rule.priority === bestPriority && alt > bestAlt)
    ) {
      best = rule
      bestAlt = alt
    }
  }

  return best
    ? { pose: best.pose, activeId: best.id, activeLabel: best.label }
    : { pose: 'look-down', activeId: null, activeLabel: null }
}
