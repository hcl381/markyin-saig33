const {chromium}=require('playwright'), assert=require('node:assert/strict'),fs=require('node:fs')
const url=process.argv[2]||'http://127.0.0.1:15333/', dir=process.argv[3]||'./verification'
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const px=process.env.HTTPS_PROXY&&url.startsWith('https:')?new URL(process.env.HTTPS_PROXY):null; const browser=await chromium.launch({proxy:px?{server:px.origin,username:decodeURIComponent(px.username),password:decodeURIComponent(px.password)}:undefined,})
 let page;const posts=[],errs=[]
 const pw=crypto.randomUUID(),t=Date.now()
 async function fresh(link,mobile=false){
  page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:980},timezoneId:'Asia/Shanghai',locale:'zh-CN'})
  page.setDefaultTimeout(48000)
  page.on('dialog',d=>d.accept())
  page.on('pageerror',e=>{errs.push(e.message);console.log(e.message)})
  page.on('response',async r=>{if(r.url().includes('/api/')){
   const path=r.url().split('/').at(-1);posts.push(path)
   const sent=r.request().postData()
   if(sent.includes(pw)||(!['ask','compose'].includes(path)&&sent.includes('单车')))errs.push('plaintext')
   console.log(path,r.status(),Date.now()-t)
  }})
  await page.goto(link)
 }
 const click=a=>page.locator('[data-act="'+a+'"]').first().click()
 const snap=async n=>{await page.waitForTimeout(540);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:dir+'/'+n+'.png',fullPage:true})}
 const open=async()=>{await page.fill('#password',pw);await click('unlock');await page.waitForSelector('#slide')}
 try{
 await fresh(url);await page.waitForSelector('#answer')
 const input=['今天我把爷爷那辆旧单车修好了，骑到桥头，风吹得我睁不开眼。','车铃一响，我想起小时候坐在后座，两只手紧紧抓住他的蓝外套。','十年后的我，你还会骑着这辆单车去看河吗？']
 for(let i=0;i<3;i++){
  await page.fill('#answer',input[i]);if(i===0)await snap('01-起笔')
  if(i===1){await page.click('summary');await snap('02-追问')}
  await click('next');await page.waitForSelector(i===2?'#title':'.progress:text("第 '+(i+2)+' / 3")')
 }
 await page.locator('.source summary').first().click()
 await snap('03-核对原话')
 await click('recover');assert.equal(await page.locator('[data-line]').first().inputValue(),input[0])
 await page.click('[data-stamp=bike]');await click('preview');await snap('04-信件')
 await click('seal');await page.fill('#password',pw);await page.fill('#again',pw)
 assert.deepEqual(posts,['ask','ask','compose']);await click('confirm')
 const link=await page.inputValue('#url');assert(link.includes('#open='))
 console.log('sealed in',Date.now()-t)
 const dl=page.waitForEvent('download');await click('backup');const path=await (await dl).path()
 assert(!fs.readFileSync(path,'utf8').includes('单车'))
 await fresh(link,true);assert(!(await page.innerText('body')).includes('单车'))
 await page.fill('#password','wrong12345');await click('unlock');await page.waitForSelector('#notice:not([hidden])');assert(await page.isVisible('#password'))
 await open();await snap('05-拆信');await page.locator('#slide').press('End');await page.waitForSelector('#reply')
 assert((await page.innerText('body')).includes(input[0]))
 const previous=page;await fresh(link);await open();await click('read')
 await page.fill('#reply','我还在骑。河边多了一条绿道。');await click('send')
 await page.waitForSelector('.reply p');await snap('06-回信')
 page=previous;await page.fill('#reply','另一端的回信');await click('send')
 await page.waitForSelector('#notice:text("版本")');assert(await page.isVisible('#reply'))
 await fresh(url);await click('import');await page.setInputFiles('#file',path);await page.fill('#password',pw);await click('restore');await click('read')
 assert((await page.innerText('body')).includes('绿道'));await click('lock');assert(!(await page.innerText('body')).includes('绿道'))
 assert.deepEqual(errs,[]);console.log('PASS')
 }catch(e){console.log((await page.innerText('body')).slice(-500));throw e}finally{await browser.close()}
})()
