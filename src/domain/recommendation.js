// 每个类别、标签和功能只计一次，按二值特征向量计算余弦相似度。
function features(tool) {
  return new Set([tool.category, ...tool.tags, ...tool.features])
}

function cosine(left, right) {
  let shared = 0
  for (const word of left) if (right.has(word)) shared++
  return shared / Math.sqrt(left.size * right.size)
}

export function similarity(left, right) {
  return cosine(features(left), features(right))
}

const FEATURED_BONUS = 0.22
const INTEREST_BONUS = 0.75
const MIN_REASON_SCORE = 0.09

function collectSignals(favorites, subscriptions, visits) {
  const signals = new Map()
  // 同一工具只取最强的行为，避免收藏与订阅重复加权。
  visits.forEach((id, index) => signals.set(id, { action: '浏览', weight: 1 / (index + 1) }))
  for (const id of subscriptions) signals.set(id, { action: '订阅', weight: 2 })
  for (const id of favorites) signals.set(id, { action: '收藏', weight: 3 })
  return signals
}

export function recommend(tools, { favorites, subscriptions, visits, interests }) {
  const signals = collectSignals(favorites, subscriptions, visits)
  const profiles = tools.map((tool) => ({ tool, words: features(tool) }))
  const history = profiles.filter(({ tool }) => signals.has(tool.id))

  function scoreTool({ tool, words }) {
    let score = tool.rating / 5 + (tool.hot ? FEATURED_BONUS : 0)
    let reason = ''
    let strongest = MIN_REASON_SCORE
    if (interests.includes(tool.category)) {
      score += INTEREST_BONUS
      strongest = INTEREST_BONUS
      reason = '符合你的兴趣 · ' + tool.category
    }
    for (const previous of history) {
      if (previous.tool.id === tool.id) continue
      const signal = signals.get(previous.tool.id)
      const contribution = signal.weight * cosine(words, previous.words)
      score += contribution
      if (contribution > strongest) {
        strongest = contribution
        reason = '与你' + signal.action + '的 ' + previous.tool.name + ' 相似'
      }
    }
    return { tool, score, reason }
  }

  return profiles.map(scoreTool).sort((a, b) => b.score - a.score || a.tool.id - b.tool.id)
}
