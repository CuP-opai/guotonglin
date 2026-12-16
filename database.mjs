import mysql from 'mysql2/promise'
import { spawn } from 'node:child_process'
import { existsSync, writeFileSync, readFileSync, unlinkSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import { resolve } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
if (existsSync('.env.local')) process.loadEnvFile('.env.local')
const config = 'runtime/db.json',
  init = resolve('runtime/bootstrap.sql')
if (!existsSync(config)) {
  const key = () => randomBytes(30).toString('hex'),
    password = key()
  writeFileSync(
    init,
    `ALTER USER 'root'@'localhost' IDENTIFIED BY '${key()}';
CREATE DATABASE ai_tools CHARACTER SET utf8mb4 COLLATE utf8mb4_bin;
CREATE USER 'market'@'127.0.0.1' IDENTIFIED BY '${password}';
GRANT ALL ON ai_tools.* TO 'market'@'127.0.0.1';
`,
  )
  writeFileSync(
    config,
    JSON.stringify({
      host: '127.0.0.1',
      port: 33617,
      user: 'market',
      database: 'ai_tools',
      password,
    }),
  )
}
export const pool = mysql.createPool({
  ...JSON.parse(readFileSync(config)),
  connectionLimit: 6,
  serverPublicKey: readFileSync('runtime/mysql/public_key.pem'),
})
try {
  await pool.query('SELECT 1')
} catch (e) {
  if (e.code !== 'ECONNREFUSED') throw e
  const child = spawn(
    'C:/Program Files/MySQL/MySQL Server 8.0/bin/mysqld.exe',
    [
      '--no-defaults',
      '--datadir=' + resolve('runtime/mysql'),
      '--bind-address=127.0.0.1',
      '--port=33617',
      '--mysqlx=OFF',
      '--secure-file-priv=NULL',
      ...(existsSync(init) ? ['--init-file=' + init] : []),
    ],
    { detached: process.platform !== 'win32', stdio: 'ignore', windowsHide: true },
  )
  child.unref()
  for (let i = 0; i < 40; i++) {
    await wait(500)
    try {
      await pool.query('SELECT 1')
      break
    } catch (err) {
      if (i === 39) throw err
    }
  }
}
if (existsSync(init)) unlinkSync(init)
export const query = async (sql, ...args) => (await pool.execute(sql, args))[0]
for (const table of [
  'users(name VARCHAR(64) PRIMARY KEY,salt VARCHAR(128),hash BLOB,admin INT DEFAULT 0,email VARCHAR(254) UNIQUE)',
  'sessions(token VARCHAR(128) PRIMARY KEY,name VARCHAR(64),expires BIGINT)',
  'catalog(id INT PRIMARY KEY AUTO_INCREMENT,body LONGTEXT)',
  'categories(name VARCHAR(100) PRIMARY KEY)',
  'marks(name VARCHAR(64),id INT,kind VARCHAR(12),PRIMARY KEY(name,id,kind))',
  "reviews(name VARCHAR(64),id INT,stars INT,body TEXT,time BIGINT,status VARCHAR(16) DEFAULT 'approved',PRIMARY KEY(name,id))",
  'events(id INT,title TEXT,time BIGINT)',
  'meta(version INT)',
  "submissions(id INT PRIMARY KEY AUTO_INCREMENT,name VARCHAR(64),body TEXT,status VARCHAR(16) DEFAULT 'pending')",
])
  await query('CREATE TABLE IF NOT EXISTS ' + table)
if (!(await query('SELECT * FROM meta')).length) {
  const { DatabaseSync } = await import('node:sqlite')
  const source = new DatabaseSync('runtime/market.sqlite', { readOnly: true })
  const conn = await pool.getConnection()
  try {
    await conn.beginTransaction()
    for (const table of ['users', 'catalog', 'categories', 'marks', 'reviews', 'events', 'meta']) {
      const rows = source.prepare('SELECT * FROM ' + table).all()
      for (const row of rows) {
        const values = Object.values(row).map((x) => (x instanceof Uint8Array ? Buffer.from(x) : x))
        await conn.execute(
          'INSERT INTO ' +
            table +
            ' (' +
            Object.keys(row).join(',') +
            ') VALUES (' +
            values.map(() => '?').join(',') +
            ')',
          values,
        )
      }
      const [[{ n }]] = await conn.query('SELECT COUNT(*) n FROM ' + table)
      if (n !== rows.length) throw Error(table)
      console.log(table, n)
    }
    await conn.commit()
  } catch (e) {
    await conn.rollback()
    throw e
  } finally {
    source.close()
    conn.release()
  }
}
if (process.argv[2] === 'init') await pool.end()
