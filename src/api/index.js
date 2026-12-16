export async function request(action, data = {}) {
  let response
  try {
    response = await fetch('/api/market', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, action }),
      signal: AbortSignal.timeout(75000),
    })
  } catch (error) {
    if (error.name === 'TimeoutError') throw new Error('请求超时，请刷新后确认结果')
    throw new Error('无法连接本地服务，请确认项目已启动')
  }
  let result
  try {
    result = await response.json()
  } catch {
    throw new Error('无法读取服务返回的内容，请刷新后重试')
  }
  if (!response.ok) throw new Error(result.error || '请求未完成')
  return result
}
