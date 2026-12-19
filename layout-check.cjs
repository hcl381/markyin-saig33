// 移动优先排版自检：同一个网址、同一套页面，在手机和电脑宽度下分别检查关键排版。
// 只打开首页和使用说明，不调用模型、不写信。用法：node layout-check.cjs [网址]
const {chromium}=require('playwright')
const url=process.argv[2]||'https://markyin-saig33.fairywand32768.chatgpt.site/'
const sizes=[['手机 320',320,640],['手机 390',390,844],['电脑 1440',1440,900]]
const proxy=process.env.HTTPS_PROXY&&new URL(process.env.HTTPS_PROXY)
;(async()=>{
 const browser=await chromium.launch({proxy:proxy?{server:proxy.origin,username:decodeURIComponent(proxy.username),password:decodeURIComponent(proxy.password)}:undefined})
 let failed=0
 const w=s=>[...s].reduce((n,c)=>n+(c.charCodeAt(0)>0x2e80?2:1),0)
 const row=(...c)=>console.log(c.map((s,i)=>(s=String(s))+' '.repeat(Math.max(1,[11,11,14,10,10,10][i]-w(s)))).join('').trimEnd())
 row('宽度','横向溢出','主按钮位置','主按钮高','输入字号','说明弹窗')
 for(const [name,width,height] of sizes){
  const mobile=width<760
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile})
  await page.goto(url,{waitUntil:'networkidle'})
  await page.waitForSelector('#answer')
  const r=await page.evaluate(()=>{
   const dock=document.querySelector('.dock'),primary=dock.querySelector('.primary')
   return {overflow:document.documentElement.scrollWidth>innerWidth,
    dock:getComputedStyle(dock).position,
    h:Math.round(primary.getBoundingClientRect().height),
    font:parseFloat(getComputedStyle(document.querySelector('#answer')).fontSize)}
  })
  await page.click('[data-act="help"]')
  await page.waitForTimeout(400)
  const d=await page.evaluate(()=>{const b=document.querySelector('#modal').getBoundingClientRect();return {full:Math.abs(b.width-innerWidth)<2,bottom:Math.abs(b.bottom-innerHeight)<2}})
  const sheet=d.full&&d.bottom
  const ok=!r.overflow&&(mobile?r.dock==='sticky'&&r.h>=44&&r.font>=16&&sheet:r.dock==='static'&&!sheet)
  if(!ok)failed++
  row(name,r.overflow?'有 ✗':'无 ✓',(r.dock==='sticky'?'吸附底部':'卡片内')+(ok?' ✓':' ✗'),r.h+'px',r.font+'px',sheet?'底部面板':'居中弹窗')
  await page.close()
 }
 await browser.close()
 console.log(failed?`未通过 ${failed} 项`:'全部通过：手机与电脑共用同一套页面')
 process.exit(failed?1:0)
})().catch(e=>{console.error(e.message);process.exit(1)})
