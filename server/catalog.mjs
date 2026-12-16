import { one, run } from './storage.mjs'
import { check, text, website } from './validation.mjs'
import { existsSync } from 'node:fs'
function image(id, ext) {
  const path = '/media/' + id + '.' + ext
  return existsSync('public' + path) ? path : undefined
}
export const catalog = async () =>
  (await run('SELECT * FROM catalog ORDER BY id DESC')).map((r) => ({
    ...JSON.parse(r.body),
    id: r.id,
    logo: image(r.id, 'svg') || image(r.id, 'ico'),
    shot: image(r.id, 'jpg'),
  }))

async function saveTool({ data: tool, id }) {
  const oldRow = id ? await one('SELECT body FROM catalog WHERE id=?', id) : null
  check(!id || oldRow, '该工具已不存在，请刷新目录')
  const previous = oldRow ? JSON.parse(oldRow.body) : {}
  check(
    await one('SELECT name FROM categories WHERE name=?', tool.category),
    '分类已变化，请重新选择',
  )
  check(['上架', '下架'].includes(tool.status))
  check(Number.isFinite(tool.rating) && tool.rating >= 0 && tool.rating <= 5)
  const name = text(tool.name)
  const data = {
    ...previous,
    name,
    desc: text(tool.desc, 1500),
    price: text(tool.price),
    category: tool.category,
    status: tool.status,
    rating: tool.rating,
    website: tool.website ? website(tool.website) : '',
    tags: tool.tags.map((tag) => text(tag)),
    features: tool.features.map((feature) => text(feature, 500)),
    examples: tool.examples.map((example) => text(example, 500)),
    color: previous.color || '#4858b8',
    mark: previous.mark || name[0],
    hot: Boolean(tool.hot),
  }
  const body = JSON.stringify(data)
  let toolId = id
  if (oldRow) await run('UPDATE catalog SET body=? WHERE id=?', body, id)
  else toolId = (await run('INSERT INTO catalog(body) VALUES(?)', body)).insertId
  await run(
    'INSERT INTO events VALUES(?,?,?)',
    toolId,
    name + (oldRow ? ' 已更新' : ' 新上线'),
    Date.now(),
  )
}

async function deleteTool(id) {
  const result = await run('DELETE FROM catalog WHERE id=?', id)
  check(result.affectedRows, '工具已删除')
  for (const table of ['marks', 'reviews', 'events'])
    await run('DELETE FROM ' + table + ' WHERE id=?', id)
}

async function changeCategory(action, payload) {
  const name = text(payload.category, 30)
  const exists = await one('SELECT name FROM categories WHERE name=?', name)
  if (action !== 'removeCategory') check(!exists && name !== '全部', '分类名已存在或不可用')
  if (action === 'add') {
    await run('INSERT INTO categories(name) VALUES(?)', name)
    return
  }
  const oldName = action === 'rename' ? text(payload.old, 30) : name
  check(await one('SELECT name FROM categories WHERE name=? FOR UPDATE', oldName), '原分类已不存在')
  // 分类名保存在工具和投稿的 JSON 中。两处一起修改，历史审批记录保留原貌。
  const categoryPath = "JSON_UNQUOTE(JSON_EXTRACT(body,'$.category'))"
  const pending = "status='pending' AND " + categoryPath + '=?'
  if (action === 'removeCategory') {
    check(
      !(await one('SELECT id FROM catalog WHERE ' + categoryPath + '=? LIMIT 1', oldName)),
      '分类仍有工具',
    )
    check(
      !(await one('SELECT id FROM submissions WHERE ' + pending + ' LIMIT 1', oldName)),
      '该分类仍有待审核投稿，请先处理',
    )
    await run('DELETE FROM categories WHERE name=?', oldName)
    return
  }
  await run('UPDATE categories SET name=? WHERE name=?', name, oldName)
  await run(
    "UPDATE catalog SET body=JSON_SET(body,'$.category',?) WHERE " + categoryPath + '=?',
    name,
    oldName,
  )
  await run(
    "UPDATE submissions SET body=JSON_SET(body,'$.category',?) WHERE " + pending,
    name,
    oldName,
  )
}

export async function edit(action, payload) {
  // 调用方开启事务，审批上架同样检查目录版本。
  const { version } = await one('SELECT version FROM meta FOR UPDATE')
  check(payload.version === version, '目录已变化，请刷新后再编辑')
  switch (action) {
    case 'save':
      await saveTool(payload)
      break
    case 'delete':
      await deleteTool(payload.id)
      break
    case 'add':
    case 'rename':
    case 'removeCategory':
      await changeCategory(action, payload)
      break
    default:
      throw new RangeError('未知的目录操作')
  }
  await run('UPDATE meta SET version=version+1')
}
