import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'


import {DatabaseSync} from 'node:sqlite'

// 只模拟 Worker 使用的 D1 接口。SQL 本身由 SQLite 执行，批处理保持原子性。
export class MemoryDB {
  constructor(){this.db=new DatabaseSync(':memory:')}
  prepare(sql){
    const statement=(args=[])=>{
      const execute=()=>{
        const stmt=this.db.prepare(sql)
        if(stmt.columns().length)return {results:stmt.all(...args),success:true,meta:{changes:0}}
        const {changes}=stmt.run(...args)
        return {results:[],success:true,meta:{changes}}
      }
      return {bind:(...values)=>statement(values),first:async()=>execute().results[0]??null,
        all:async()=>execute(),run:async()=>execute(),execute}
    }
    return statement()
  }
  async batch(statements){
    this.db.exec('BEGIN')
    try{
      const results=statements.map(s=>s.execute())
      this.db.exec('COMMIT')
      return results
    }catch(e){this.db.exec('ROLLBACK');throw e}
  }
  close(){this.db.close()}
}

export async function preview(source,port,key) {
  let worker
  try {
    worker=(await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))).default
    if(typeof worker?.fetch!=='function')throw Error()
  }catch{throw Error('无法读取 Worker 模块，请检查打包结果')}
  const env={SAIG_KEY:key,DB:new MemoryDB(),SAIG_API_KEY:key}
  const ctx={waitUntil:async promise=>{try{await promise}catch{console.warn('后台任务未完成')}}}
  const server=createServer(async(req,res)=>{
    function fail(status,error){
      res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Connection':'close'})
      res.end(JSON.stringify({error}))
    }
    try {
      const address=server.address()
      const host=req.headers.host
      if(!['127.0.0.1:'+address.port,'localhost:'+address.port].includes(host))return fail(403,'仅限本机预验')
      if(!/^\/(?!\/)/.test(req.url))return fail(400,'地址无效')
      const base='http://'+host
      const url=new URL(req.url,base)
      if(url.origin!==base)return fail(400,'地址无效')
      const headers=new Headers({'CF-Connecting-IP':'127.0.0.1'})
      for(const name of ['origin','content-type','authorization','sec-fetch-site']){
        if(req.headers[name]!==undefined)headers.set(name,req.headers[name])
      }
      const method=req.method
      const chunks=[]
      let size=0
      for await(const chunk of req){
        if((size+=chunk.length)>150000)return fail(413,'请求过长')
        chunks.push(chunk)
      }
      const body=(method==='GET'||method==='HEAD')?undefined:Buffer.concat(chunks)
      const response=await worker.fetch(new Request(url,{method,headers,body}),env,ctx)
      const content=Buffer.from(await response.arrayBuffer())
      res.writeHead(response.status,Object.fromEntries(response.headers))
      res.end(content)
    }catch{fail(500,'本机预验出错，请检查打包结果')}
  })
  await new Promise((resolve,reject)=>{
    server.once('error',reject)
    server.listen(port,'127.0.0.1',resolve)
  })
  server.once('close',()=>env.DB.close())
  return server
}


const worker=await readFile('dist/server/index.js')
const key=process.env.SAIG_KEY
if(!key) console.warn('未设置 SAIG_KEY，模型功能不可用')
const server=await preview(worker,15333,key)
console.log('http://127.0.0.1:15333/  Ctrl+C 停止，重启后本地信件清空')
