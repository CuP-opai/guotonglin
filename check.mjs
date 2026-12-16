import {api} from './server.mjs'
import {pool,query} from './database.mjs'
import {createServer} from 'node:http'
import assert from 'node:assert/strict'
const server=createServer(api)
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
try{
 const invoke=async(action,data={})=>{
 const res=await fetch('http://127.0.0.1:'+server.address().port,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...data})})
 const body=await res.json()
 assert.ok(res.ok,body.error)
 return body
 }
 const s=await invoke('load')
 assert.ok(s.tools.every(t=>t.status==='上架'))
 assert.ok(s.reviews.every(r=>r.status==='approved'))
 console.log('上架、图标、截图',s.tools.length,s.tools.filter(t=>t.logo).length,s.tools.filter(t=>t.shot).length)
 if(!s.aiReady)console.log(await invoke('chat',{messages:[{role:'user',content:'代码补全'}]}))
 const c=await pool.getConnection()
 try{
 await c.beginTransaction()
 await c.query("INSERT INTO submissions(name,body) VALUES ('test','{}')")
 await c.rollback()
 }finally{c.release()}
 console.log('MySQL 读写及回滚通过')
}finally{server.close();await pool.end()}
