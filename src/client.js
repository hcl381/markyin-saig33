// 仅在当前页面保留解锁状态。服务器和备份文件都不接收密码或解密密钥。
const enc = new TextEncoder()
const random = n => crypto.getRandomValues(new Uint8Array(n))
const hex = bytes => Array.from(bytes, x => x.toString(16).padStart(2,'0')).join('')
function base64(bytes) {
  let s = ''
  for (let i=0; i<bytes.length; i+=8192) s+=String.fromCharCode(...bytes.subarray(i,i+8192))
  return btoa(s)
}
const decode = str => Uint8Array.from(atob(str), c => c.charCodeAt(0))
let active
export function lock() { active=null }

async function post(path, body) {
  let response, result
  try {
    response = await fetch('/api/'+path, {
      method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body),
      cache:'no-store', signal:AbortSignal.timeout(45000)
    })
    result = await response.json()
  } catch {
    throw new Error('暂时联系不上邮局，请检查网络后重试。')
  }
  if (!response.ok) {
    const error = new Error(result?.error || '邮局暂时无法处理，请稍后再试。')
    error.status = response.status
    throw error
  }
  return result
}
export async function ask(answers) { return (await post('ask',{answers})).question }
export async function compose(answers) { return post('compose',{answers}) }

function checkPassword(password) {
  if (!crypto.subtle) throw new Error('请在安全浏览器中通过 HTTPS 打开邮局。')
  if (typeof password!=='string' || password.trim().length<8) throw new Error('请设置至少 8 个字符的口令。')
}
async function derive(password,salt) {
  checkPassword(password)
  const material=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits'])
  const bits=new Uint8Array(await crypto.subtle.deriveBits({
    name:'PBKDF2',salt:decode(salt),iterations:600000,hash:'SHA-256'
  },material,512))
  const key=await crypto.subtle.importKey('raw',bits.slice(0,32),'AES-GCM',false,['encrypt','decrypt'])
  const token=hex(bits.slice(32))
  bits.fill(0)
  return {key,token}
}
function params({id,rev,salt,iv}) {
  return {name:'AES-GCM',iv:decode(iv),additionalData:enc.encode('post-1:'+id+':'+rev+':'+salt)}
}
async function pack({id,salt,rev},key,data) {
  const packet={id,salt,rev,iv:base64(random(12))}
  const raw=enc.encode(JSON.stringify(data))
  if(raw.length>90000) throw new Error('信件过长，请精简后再试。')
  packet.body=base64(new Uint8Array(await crypto.subtle.encrypt(params(packet),key,raw)))
  return packet
}
function valid(data,rev) {
  const string=(s,n)=>typeof s==='string' && s.length<=n
  return /^\d{4}-\d{2}-\d{2}$/.test(data?.date) && typeof data.date==='string' &&
    ['coffee','lamp','bike','train','flower','moon','camera','book'].includes(data.stamp) &&
    string(data.title,100) && data.title.trim() && string(data.question,600) &&
    Array.isArray(data.answers) && data.answers.length>=1 && data.answers.length<=3 &&
    data.answers.every(a=>string(a,600) && a.trim()) &&
    Array.isArray(data.lines) && data.lines.length<=16 && data.lines.every(l=>string(l?.text,1400) &&
      Number.isInteger(l.source) && l.source>=0 && l.source<data.answers.length) && data.lines.some(l=>l.text.trim()) &&
    ((rev===1 && !data.reply) || (rev===2 && string(data.reply,3000) && data.reply.trim()))
}
async function open(packet,password) {
  checkPassword(password)
  try {
    const {id,salt,rev,iv,body}=packet
    if(typeof id!=='string' || !/^[a-f0-9]{32}$/.test(id) || !Number.isSafeInteger(rev) || rev<1 || decode(salt).length!==16 || decode(iv).length!==12) throw Error()
    const {key,token}=await derive(password,salt)
    const raw=await crypto.subtle.decrypt(params(packet),key,decode(body))
    const data=JSON.parse(new TextDecoder().decode(raw))
    if(!valid(data,rev)) throw Error()
    return {packet:{id,salt,rev,iv,body},key,token,data}
  } catch { throw new Error('口令不正确或信件已损坏，请核对后重试。') }
}
async function create(packet,token) {
  const proof=hex(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(token))))
  await post('seal',{...packet,proof})
}
export async function seal(data,password) {
  checkPassword(password)
  if (!valid(data,1)) throw new Error('信件内容不完整。')
  const id=hex(random(16)), salt=base64(random(16))
  const {key,token}=await derive(password,salt)
  const copy=structuredClone(data)
  const packet=await pack({id,salt,rev:1},key,copy)
  await create(packet,token)
  active={packet,key,token,data:copy}
  return id
}
export async function unlock(id,password) {
  checkPassword(password)
  active=await open(await post('read',{id}),password)
  return structuredClone(active.data)
}
function current(id) {
  if (!active || active.packet.id!==id) throw new Error('请先用口令打开这封信。')
  return active
}
export async function reply(id,text) {
  const session=current(id)
  if(session.packet.rev!==1) throw new Error('这封信已经回过了。')
  if(typeof text!=='string' || !text.trim() || text.length>3000) throw new Error('回信请写 1 至 3000 字。')
  const data={...session.data,reply:text.trim()}
  const packet=await pack({...session.packet,rev:session.packet.rev+1},session.key,data)
  await post('reply',{...packet,token:session.token})
  if(active===session) active={...session,packet,data}
  return structuredClone(data)
}
export async function backup(id) {
  const {packet}=current(id)
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'post-1',packet})],{type:'application/json'}))
  a.download='十年邮局-'+id+'.json'
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
export async function restore(file,password) {
  let archive
  try {
    if(!file || file.size>135000) throw Error()
    archive=JSON.parse(await file.text())
    if(archive?.format!=='post-1') throw Error()
  } catch { throw new Error('请选择十年邮局下载的 JSON 备份。') }
  const saved=await open(archive.packet,password)
  const {id}=saved.packet
  try { return {id,data:await unlock(id,password)} }
  catch(error) { if(error.status!==404) throw error }
  if(!confirm("邮局里没有这封信。要把备份中的加密信件重新寄存到邮局吗？")) throw new Error("已取消恢复。")
  await create(saved.packet,saved.token)
  active=saved
  return {id,data:structuredClone(saved.data)}
}
