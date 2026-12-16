import { AsyncLocalStorage } from 'node:async_hooks'
import { pool, query } from '../database.mjs'

// 审批和上架可能跨模块，使用同一事务的连接。
const connections = new AsyncLocalStorage()
export async function run(sql, ...params) {
  const connection = connections.getStore()
  if (!connection) return query(sql, ...params)
  const [result] = await connection.execute(sql, params)
  return result
}

export async function one(sql, ...params) {
  const rows = await run(sql, ...params)
  return rows[0]
}

export async function transaction(work) {
  const connection = await pool.getConnection()
  try {
    await connection.beginTransaction()
    const result = await connections.run(connection, work)
    await connection.commit()
    return result
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}
