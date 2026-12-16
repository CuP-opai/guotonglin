import { run, one } from './storage.mjs'
import { catalog } from './catalog.mjs'
import { availableModels } from '../atlas-server.mjs'

// 统一构造首次加载及操作成功后的页面数据。
// 管理员可查看下架项。用户自己的待审评价用于表单回填。
export async function snapshot(user, services) {
  const name = user?.name || ''
  const isAdmin = Boolean(user?.admin)
  const tools = (await catalog()).filter((tool) => isAdmin || tool.status === '上架')
  const publishedIds = new Set(
    tools.filter((tool) => tool.status === '上架').map((tool) => tool.id),
  )
  const published = (row) => publishedIds.has(row.id)
  const marks = name
    ? (await run('SELECT id, kind FROM marks WHERE name=?', name)).filter(published)
    : []
  const counts = await run('SELECT id,kind,COUNT(*) AS n FROM marks GROUP BY id,kind')
  const popularity = {}
  let total = 0
  for (const { id, kind, n } of counts) {
    if (kind === 'sub') total += Number(n)
    if (publishedIds.has(id)) (popularity[id] ??= {})[kind] = Number(n)
  }
  const submissions = name
    ? await run(
        'SELECT * FROM submissions WHERE name=? OR ?=1 ORDER BY id DESC',
        name,
        Number(isAdmin),
      )
    : []
  const reviews = await run(
    "SELECT * FROM reviews WHERE status='approved' OR name=? OR ?=1 ORDER BY time DESC",
    name,
    Number(isAdmin),
  )
  const notices = await run('SELECT * FROM events ORDER BY time DESC LIMIT 100')
  const categories = await run('SELECT name FROM categories ORDER BY name')
  const { version } = await one('SELECT version FROM meta')
  const idsByKind = (kind) => marks.filter((mark) => mark.kind === kind).map((mark) => mark.id)
  return {
    ...services,
    name,
    isAdmin,
    email: user?.email ?? null,
    models: availableModels(),
    tools,
    version,
    popularity,
    categories: categories.map((category) => category.name),
    subscriptions: idsByKind('sub'),
    favorites: idsByKind('fav'),
    total: isAdmin ? total : 0,
    submissions: submissions.map(({ body, ...row }) => ({ ...row, data: JSON.parse(body) })),
    reviews: isAdmin ? reviews : reviews.filter(published),
    notices: isAdmin ? notices : notices.filter(published),
  }
}
