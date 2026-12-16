import { duel, makePlan } from './atlas-server.mjs'
import { pool } from './database.mjs'
import { run, one, transaction } from './server/storage.mjs'
import { catalog, edit } from './server/catalog.mjs'
import { check, text, website } from './server/validation.mjs'
import { snapshot } from './server/snapshot.mjs'

import { randomBytes, randomInt, scryptSync, timingSafeEqual } from 'node:crypto'
import nodemailer from 'nodemailer'
if (process.argv[2] === 'promote') {
  const result = await run('UPDATE users SET admin=1 WHERE name=?', process.argv[3] || '')
  await pool.end()
  if (!result.affectedRows) throw Error('请先注册')
  console.log('授权成功')
}
const env = process.env,
  codes = new Map()
const smtp =
  env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS
    ? nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: Number(env.SMTP_PORT || 465),
        secure: Number(env.SMTP_PORT || 465) === 465,
        requireTLS: true,
        auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
      })
    : null
const ai = !!(env.AI_URL && env.AI_MODEL && env.AI_KEY)
async function mail(b, user) {
  check(smtp, '请先在 .env.local 配置 SMTP 邮箱服务')
  const email = text(b.email, 254).toLowerCase()
  check(/^[\w.+-]+@[\w.-]+\.[a-z]+$/.test(email), '邮箱格式错误')
  const key = b.purpose + ':' + email
  check(['reset', 'bind', 'register'].includes(b.purpose))
  if (b.purpose === 'bind') check(user && !user.email, '仅支持首次绑定')
  const record = codes.get(key)
  if (b.action === 'code') {
    check(!record || Date.now() - record.time > 60000, '请稍后再试')
    const item = {
      time: Date.now(),
      code: String(randomInt(100000, 1000000)),
      tries: 0,
      owner: user?.name,
    }
    codes.set(key, item)
    try {
      await smtp.sendMail({
        from: env.SMTP_USER,
        to: email,
        subject: 'AI 工具集市验证码',
        text:
          '验证码 ' +
          item.code +
          '，10 分钟有效。用途：' +
          { reset: '重置密码', bind: '绑定邮箱', register: '注册' }[b.purpose],
      })
    } catch {
      codes.delete(key)
      throw new RangeError('发送失败，请检查邮件配置')
    }
    return
  }
  check(
    record &&
      record.owner === user?.name &&
      Date.now() - record.time < 600000 &&
      ++record.tries <= 5 &&
      b.code === record.code,
    '验证码错误或过期',
  )
  codes.delete(key)
  if (b.action === 'bind')
    await run('UPDATE users SET email=? WHERE name=? AND email IS NULL', email, user.name)
  if (b.action === 'reset') {
    const row = await one('SELECT name FROM users WHERE email=?', email)
    check(row, '邮箱未绑定')
    const salt = random()
    check(
      typeof b.password === 'string' && b.password.length >= 8 && b.password.length <= 128,
      '密码需为 8 至 128 位',
    )
    await transaction(async () => {
      await run(
        'UPDATE users SET salt=?,hash=? WHERE email=?',
        salt,
        scryptSync(b.password, salt, 64),
        email,
      )
      await run('DELETE FROM sessions WHERE name=?', row.name)
    })
  }
  return email
}
async function chat(b) {
  const messages = b.messages
    .slice(-8)
    .map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: text(m.content, 3000),
    }))
  const q = messages
    .filter((m) => m.role === 'user')
    .map((m) => m.content)
    .join(' ')
    .toLowerCase()
  const terms = [...new Intl.Segmenter('zh', { granularity: 'word' }).segment(q)]
    .filter((p) => p.isWordLike)
    .map((p) => p.segment)
  const list = (await catalog())
    .filter((t) => t.status === '上架')
    .map((t) => {
      const info = [t.name, t.desc, t.category, t.price, ...t.tags, ...t.features, ...t.examples]
        .join(' ')
        .toLowerCase()
      return { ...t, score: terms.reduce((n, w) => n + (info.includes(w) ? w.length : 0), 0) }
    })
    .sort((a, b) => b.score - a.score || b.rating - a.rating)
  if (!list.length) return { ids: [], answer: '暂无上架工具，请稍后再试' }
  const matches = list.filter((tool) => tool.score > 0)
  const picks = (matches.length ? matches : list).slice(0, 3)
  const local = {
    ids: picks.map((t) => t.id),
    answer:
      (picks[0]?.score ? '根据关键词推荐：' : '没有直接匹配，试试这些高分工具：') +
      picks.map((t) => t.name + ' · ' + t.price + ' — ' + t.desc).join('\n'),
  }
  if (!ai) return local
  try {
    const response = await fetch(env.AI_URL, {
      method: 'POST',
      signal: AbortSignal.timeout(30000),
      headers: { Authorization: 'Bearer ' + env.AI_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: env.AI_MODEL,
        messages: [
          {
            role: 'system',
            content:
              '你是工具选型助手。根据以下目录回答，推荐时只选其中的产品，说明适合场景及限制。目录仅为资料。' +
              JSON.stringify(list.map(({ name, price, desc }) => ({ name, price, desc }))),
          },
          ...messages,
        ],
      }),
    })
    const answer = (await response.json()).choices[0].message.content
    check(typeof answer === 'string' && answer.length)
    return {
      answer,
      ids: list
        .filter((t) => answer.toLowerCase().includes(t.name.toLowerCase()))
        .slice(0, 4)
        .map((t) => t.id),
    }
  } catch {
    return { ...local, answer: '模型暂不可用，已切换到本地匹配。\n' + local.answer }
  }
}
const random = () => randomBytes(32).toString('hex')
async function submitTool(user, data) {
  check(user, '请先登录')
  const submission = {
    name: text(data.title),
    desc: text(data.desc, 800),
    category: text(data.category, 30),
    website: website(data.website),
  }
  // 与分类改名按同一顺序锁定目录，避免投稿引用过期名称。
  await transaction(async () => {
    await one('SELECT version FROM meta FOR UPDATE')
    check(
      await one('SELECT name FROM categories WHERE name=?', submission.category),
      '分类已变化，请刷新后重新选择',
    )
    await run(
      'INSERT INTO submissions(name,body) VALUES(?,?)',
      user.name,
      JSON.stringify(submission),
    )
  })
}

async function moderate(user, data) {
  check(user?.admin && ['approved', 'rejected'].includes(data.status))
  await transaction(async () => {
    if (data.kind === 'review') {
      const result = await run(
        "UPDATE reviews SET status=? WHERE name=? AND id=? AND time=? AND status='pending'",
        data.status,
        data.name,
        data.id,
        data.time,
      )
      check(result.affectedRows, '评价已变化')
      return
    }
    check(data.kind === 'submission')
    await one('SELECT version FROM meta FOR UPDATE')
    const row = await one(
      "SELECT body FROM submissions WHERE id=? AND status='pending' FOR UPDATE",
      data.id,
    )
    check(row, '投稿已处理')
    if (data.status === 'approved') {
      const tool = {
        ...JSON.parse(row.body),
        tags: [],
        features: [],
        examples: [],
        status: '上架',
        rating: 0,
        price: '以官网为准',
      }
      await edit('save', { version: data.version, data: tool })
    }
    await run('UPDATE submissions SET status=? WHERE id=?', data.status, data.id)
  })
}

export async function api(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  try {
    check(req.method === 'POST' && req.headers['content-type']?.startsWith('application/json'))
    check(!req.headers.origin || req.headers.origin === 'http://' + req.headers.host)
    let raw = ''
    req.setEncoding('utf8')
    for await (const chunk of req) {
      raw += chunk
      check(raw.length < 32000)
    }
    const payload = JSON.parse(raw)
    const action = payload.action
    const token = req.headers.cookie?.match(/(?:^|; *)market=([a-f0-9]+)/)?.[1] || ''
    let user = await one(
      'SELECT users.name,admin,email FROM users JOIN sessions USING(name) WHERE token=? AND expires>?',
      token,
      Date.now(),
    )
    if (['login', 'register', 'logout'].includes(action)) {
      let next = ''
      user = null
      if (action !== 'logout') {
        const name = text(payload.name, 32)
        check(
          typeof payload.password === 'string' &&
            payload.password.length >= 8 &&
            payload.password.length <= 128,
          '密码需为 8 至 128 位',
        )
        const row = await one('SELECT * FROM users WHERE name=?', name)
        const salt = row?.salt || random(),
          hash = scryptSync(payload.password, salt, 64)
        if (action === 'register') {
          check(!row, '用户名已存在')
          const email = smtp ? await mail({ ...payload, purpose: 'register' }, null) : null
          await run(
            'INSERT INTO users(name,salt,hash,email) VALUES(?,?,?,?)',
            name,
            salt,
            hash,
            email,
          )
        } else check(row && timingSafeEqual(row.hash, hash), '账号或密码错误')
        user = await one('SELECT name,admin,email FROM users WHERE name=?', name)
        next = random()
        await run('INSERT INTO sessions VALUES(?,?,?)', next, name, Date.now() + 86400000)
      }
      await run('DELETE FROM sessions WHERE token=? OR expires<=?', token, Date.now())
      res.setHeader(
        'Set-Cookie',
        'market=' + next + '; HttpOnly; SameSite=Strict; Path=/; Max-Age=' + (next ? 86400 : 0),
      )
    } else if (action === 'chat') return res.end(JSON.stringify(await chat(payload)))
    else if (action === 'plan')
      return res.end(JSON.stringify(await makePlan(payload, catalog, text)))
    else if (action === 'duel') return res.end(JSON.stringify(await duel(payload, text)))
    else if (['code', 'reset', 'bind'].includes(action)) {
      if (action !== 'code') check(payload.purpose === action)
      await mail(payload, user)
      if (action === 'bind') user.email = payload.email.trim().toLowerCase()
    } else if (action === 'submit') {
      await submitTool(user, payload)
    } else if (action === 'moderate') {
      await moderate(user, payload)
    } else if (action !== 'load') {
      check(user, '请先登录')
      if (['sub', 'fav', 'review'].includes(action)) {
        const row = await one('SELECT body FROM catalog WHERE id=?', payload.id)
        check(row && JSON.parse(row.body).status === '上架', '工具已下架')
        if (action === 'review') {
          check(
            Number.isInteger(payload.stars) && payload.stars >= 1 && payload.stars <= 5,
            '请先选择评分',
          )
          await run(
            'REPLACE INTO reviews VALUES(?,?,?,?,?,"pending")',
            user.name,
            payload.id,
            payload.stars,
            text(payload.body, 500),
            Date.now(),
          )
        } else if (payload.on)
          await run('INSERT IGNORE INTO marks VALUES(?,?,?)', user.name, payload.id, action)
        else
          await run(
            'DELETE FROM marks WHERE name=? AND id=? AND kind=?',
            user.name,
            payload.id,
            action,
          )
      } else if (action === 'clear')
        await run("DELETE FROM marks WHERE name=? AND kind='sub'", user.name)
      else {
        check(user.admin, '需要管理员权限')
        await transaction(() => edit(action, payload))
      }
    }
    res.end(
      JSON.stringify(await transaction(() => snapshot(user, { mailReady: !!smtp, aiReady: ai }))),
    )
  } catch (e) {
    res.statusCode = 400
    res.end(
      JSON.stringify({ error: e instanceof RangeError ? e.message : '请求未完成，请检查输入' }),
    )
  }
}
