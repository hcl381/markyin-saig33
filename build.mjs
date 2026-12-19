import {readFileSync as read,writeFileSync as write,mkdirSync,copyFileSync} from 'node:fs'
const files={'/':'index.html','/app.js':'app.js','/style.css':'style.css','/client.js':'client.js','/stamp.js':'stamp.js'}
const types={html:'text/html',js:'text/javascript',css:'text/css'}
const assets=Object.fromEntries(Object.entries(files).map(([url,file])=>[url,[types[file.split('.').pop()],read('src/'+file,'utf8')]]))
const api=read('src/server/index.js','utf8')
if(!api.includes('export default'))throw Error('Worker required')
mkdirSync('dist/server',{recursive:true})
mkdirSync('dist/.openai',{recursive:true})
copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
write('dist/server/index.js',api.replace('export default','const letterAPI =')+'\nconst postalAssets='+JSON.stringify(assets)+'\n'+`
export default {
 async fetch(req,env,ctx){
  const path=new URL(req.url).pathname
  if(path.startsWith('/api/'))return letterAPI.fetch(req,env,ctx)
  const entry=postalAssets[path]
  if(!entry || !['GET','HEAD'].includes(req.method))return new Response('Not found',{status:404})
  return new Response(req.method==='HEAD'?null:entry[1],{headers:{
   'Content-Type':entry[0]+'; charset=utf-8','Cache-Control':'no-store',
   'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff',
   'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; base-uri 'none'; form-action 'self'; object-src 'none'; frame-ancestors 'none'"
  }})
 }
}
`)
