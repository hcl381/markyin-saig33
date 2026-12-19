import {lock,ask,compose,seal,unlock,reply,backup,restore} from './client.js'
import {stampSVG} from './stamp.js'

const $=s=>document.querySelector(s), app=$('#app'), modal=$('#modal')
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const btn=(a,t,c='',more='')=>`<button data-act="${a}" class="${c}" ${more}>${t}</button>`
const stamps={train:'远行',coffee:'咖啡',lamp:'灯火',bike:'单车',flower:'花开',moon:'月夜',camera:'定格',book:'书页'}
const first='今天，有什么小事是你十年后还想记得的？'
const hints=[['第一次','有人说','回家路上'],['那一刻，我','因为我','我还记得'],['你还记得','现在的你','我们有没有']]
const localDate=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)
let id,data,questions,answers,start,busy=false,screen,timer,epoch=0
function toast(t){
 const el=$('#notice');(modal.open?modal:document.body).append(el);el.textContent=t;el.hidden=false;clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,4000)
}
function pop(title,content){
 modal.innerHTML=`<div class="row"><h2>${title}</h2>${btn('close','×','close','aria-label="关闭"')}</div>${content}`
 if(!modal.open)modal.showModal()
}
function close(){$('#notice').hidden=true;document.body.append($('#notice'));modal.close();modal.replaceChildren()}
function page(name,head,body,sub=''){
 $('#notice').hidden=true;screen=name
 app.innerHTML=`<section class="intro"><h1>${head}</h1>${sub?`<p>${sub}</p>`:''}</section>${body}`
 window.scrollTo(0,0)
}
function route(){
 lock();epoch++;busy=false;close();data=null;answers=[];questions=[first];start=null;$('#notice').hidden=true
 id=location.hash.match(/^#open=([a-f0-9]{32})$/)?.[1]
 if(id)locked()
 else if(location.hash.startsWith('#open=')) page('invalid','取信链接不完整','<article>请重新读取 NFC 卡，或导入加密备份。</article>')
 else chat()
}
function art(stamp,date){
 const seed=data?.answers.join('\n')??''
 return `<div class="art">${stampSVG(Object.hasOwn(stamps,stamp)?stamp:'train',date,seed)}</div>`
}
function address(stamp,date){
 const y=Number(date.slice(0,4))
 return `<aside>${art(stamp,date)}<div class="address"><div><small>寄往</small><strong>${y+10} 年的我</strong></div><div><small>寄自</small>${date.replaceAll('-',' . ')}</div></div></aside>`
}
function chat(draft=''){
 const n=answers.length
 page('chat','写给<em>十年后</em>的自己',`<article class="card">
 <div class="writing">
 <div class="row"><div class="progress">${[0,1,2].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')} 第 ${n+1} / 3 问</div><small id="clock"></small></div>
 ${n?`<details><summary>回看上文</summary>${answers.map((a,i)=>`<p>${esc(questions[i])}</p><blockquote>${esc(a)}</blockquote>`).join('')}</details>`:''}
 <h2><label for="answer">${esc(questions[n])}</label></h2>
 <div class="input"><textarea id="answer" maxlength="600" placeholder="从一个画面、一句话写起……">${esc(draft)}</textarea><small id="count">${draft.length} / 600</small></div>
 <div class="chips">${hints[n].map((t,i)=>btn('hint',t+'…','',`data-i="${i}"`)).join('')}</div>
 <div class="actions dock">${n?btn('back','上一问')+btn('skip','直接成信'):btn('shuffle','<svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" fill="none" stroke-width="1.5"><path d="M14 7a6 6 0 1 0-1 5M10 7h4V3"/></svg>换个问题')}${btn('next',(n===2?'整理成信':'下一问'),'primary')}</div>
 </div>${address('train',localDate())}</article>
 <p class="note">发送后，赛方 AI 将处理你的回答。${btn('privacy','确认前本站不保存。')}</p>`,
 '聊三个小问题，约 3 分钟，留一封只有你能打开的信。')
 clock()
}
function clock(){
 if(!$('#clock'))return
 const t=start?Math.floor((Date.now()-start)/1000):0
 $('#clock').textContent=start?`已用 ${Math.floor(t/60)} 分 ${t%60} 秒`:'约 3 分钟'
}
setInterval(clock,1000)
function rows(){return data.lines.map((l,i)=>`<div class="line">
 <textarea aria-label="第 ${i+1} 句" rows="1" maxlength="1400" data-line="${i}">${esc(l.text)}</textarea>
 <div class="source"><details><summary>第 ${l.source+1} 问 · 查看原话</summary><blockquote>${esc(data.answers[l.source])}</blockquote></details>${btn('recover','恢复原话','',`data-i="${i}"`)}</div></div>`).join('')}
function edit(){
 page('edit','把这封信，改成<em>你的话</em>',`<article class="card">
 <div class="writing"><label>信件标题<input id="title" maxlength="100" value="${esc(data.title)}"></label><h3>亲爱的十年后的我，</h3>${rows()}
 <label>留给未来的一个问题（选填）<input id="question" maxlength="600" value="${esc(data.question)}"></label>${data.answers.length===3?`<div class="source"><details><summary>第 3 问 · 查看原话</summary><blockquote>${esc(data.answers[2])}</blockquote></details>${btn('resetQuestion','恢复原话')}</div>`:''}</div>
 <aside class="picker">${art(data.stamp,data.date)}<h3>挑一枚邮票</h3><div class="choices">${Object.entries(stamps).map(([s,t])=>btn('stamp',t,'',`data-stamp="${s}" aria-pressed="${s===data.stamp}"`)).join('')}</div></aside>
 </article><div class="bottom dock">${btn('revise','返回对话')}${btn('preview','预览整封信','primary')}</div>`,'AI 已根据你的回答整理初稿。点正文就能改，逐句核对后再封存。')
 document.querySelectorAll('[data-line]').forEach(fit)
}
function fit(el){el.style.height='auto';el.style.height=el.scrollHeight+4+'px'}
function letter(read=false){
 page(read?'read':'preview',esc(data.title),`<article class="card"><section class="writing prose"><h3>亲爱的十年后的我，</h3>${data.lines.map(l=>`<p>${esc(l.text)}</p>`).join('')}${data.question?`<p>${esc(data.question)}</p>`:''}<p class="from">—— ${data.date.slice(0,4)} 年的我</p></section>${address(data.stamp,data.date)}</article>
 ${read?`<article class="reply"><h2>写给当年的自己</h2>${data.reply?`<p class="prose">${esc(data.reply)}</p>`:'<textarea id="reply" maxlength="3000" placeholder="那时候的我，你好……" aria-label="回信"></textarea>'}
 <div class="actions dock">${btn('lock','锁定信件')}${btn('backup','下载加密备份')}${data.reply?'':btn('send','保存回信','primary')}</div></article>`:`<div class="bottom dock">${btn('edit','返回修改')}${btn('seal','设置密码，确认封存','primary')}</div>`}`,read?'已解锁 · 仅本人可见':'封存前预览 · 还没有保存')
}
const password=(fresh=false)=>`<label>取信密码<input type="password" autocomplete="${fresh?'new':'current'}-password" id="password" placeholder="至少 8 个字符"></label>`
function locked(){
 page('locked','有一封<em>你的信</em>',`<article class="narrow">${password()}<p>密码无法找回，请使用封存时设置的密码。</p>${btn('unlock','解锁信件','primary')}</article>`,'十年邮局 · 私密来信')
}
function envelope(){
 page('envelope','见字如面',`<article class="narrow"><div class="envelope">${art(data.stamp,data.date)}<strong>致未来的我</strong></div>
 <label>向右滑动拆信<input type="range" id="slide" value="0" min="0" max="100"></label>
 <div class="row">${btn('lock','锁定信件')}${btn('read','直接拆信')}</div></article>`,data.date+' 寄出')
}
function saved(stamp,date){
 page('saved','这封信，<em>已封存</em>',`<article class="narrow">
 <div class="receipt">${art(stamp,date)}<strong>寄往 ${Number(date.slice(0,4))+10} 年</strong></div><label>NFC 卡专属链接<input id="url" readonly value="${esc(location.href)}"></label>
 <p>复制链接，在 NFC 写卡工具中选择「网址 / URL」，粘贴后靠近卡片写入。密码请分开保管。</p>
 <div class="row">${btn('copy','复制链接','primary')}${btn('backup','下载加密备份')}</div><hr>
 <p>建议另存加密备份，以防链接失效。十年是约定，今天也能凭密码拆信。</p>
 <div class="row">${btn('home','另写一封')}${btn('lock','体验未来取信')}</div></article>`,'只有持有链接和密码的人才能打开。')
}
function adopt(d){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(d?.date)||!Array.isArray(d.lines)||!d.lines.every(l=>typeof l?.text==='string'))throw Error('这封信的格式无法识别。')
 data=d
}
function toLink(key){id=key;history.replaceState(null,'','#open='+id)}
function dirty(){return ['edit','preview'].includes(screen)||answers.length>0||$('#answer')?.value||$('#reply')?.value}
async function action(b){
 const a=b.dataset.act,i=Number(b.dataset.i),e=epoch
 async function wait(p,msg){
  busy=true;b.textContent=msg;b.disabled=true
  document.querySelectorAll('textarea,input').forEach(el=>el.readOnly=true)
  const value=await p
  if(e!==epoch)throw Error()
  return value
 }
 switch(a){
 case 'home':
  if(dirty()&&!confirm('离开会清除未保存的文字，继续吗？'))return
  history.replaceState(null,'',location.pathname+location.search);route();break
 case 'close':close();break
 case 'help':pop('使用说明','<h3>01　聊三句</h3><p>回答一个问题就能直接成信。继续聊，AI 会跟着你的故事提问。计时仅供参考。</p><h3>02　确认并封存</h3><p>逐句核对原话，修改标题和正文，选好邮票。预览后设置密码，确认才会保存。</p><h3>03　留给未来</h3><p>将链接写入 NFC 卡或加入书签，另存密码和加密备份。随时凭链接和密码拆信，写一次回信。回信后记得重新下载备份。</p>');break
 case 'privacy':pop('隐私与安全','<p>发送回答后，赛方 AI 会处理你的原话，用于追问和整理。请勿填写身份证号、密码等敏感信息。确认封存前，本站不保存对话和信件，刷新会丢失草稿。</p><p>确认后，原话、信件和邮票会在浏览器加密后保存。回信同样加密。请妥善保管链接、备份和密码，获得链接或备份并知道密码的人就能读信。本站无法找回密码。</p><p>在共用设备上，读完请锁定或关闭页面。</p>');break
 case 'import':pop('导入加密备份',`<input type="file" id="file" accept=".json" aria-label="备份文件">${password()}<p>导入后会打开最新版本。如果原件已丢失，将把备份密文恢复到邮局。当前未保存的文字会被清除。</p>${btn('restore','确认导入','primary')}`);break
 case 'restore':{
  const result=await wait(restore($('#file').files[0],$('#password').value),'正在导入…')
  adopt(result.data);answers=[];toLink(result.id);close();envelope();break
 }
 case 'shuffle':{
  const qs=[first,'今天的哪个瞬间，让你想按下暂停键？','最近，有谁做了一件让你心里一暖的小事？','此刻的你，正在为哪件事悄悄努力？']
  questions[0]=qs[(qs.indexOf(questions[0])+1)%qs.length];chat($('#answer').value);break
 }
 case 'hint':{
  const el=$('#answer')
  el.setRangeText(hints[answers.length][i],el.selectionStart,el.selectionEnd,'end')
  el.value=el.value.slice(0,600);el.focus();el.dispatchEvent(new Event('input',{bubbles:true}));break
 }
 case 'back':chat(answers.pop());break
 case 'revise':if(confirm('重新对话会清除本次改稿，继续吗？')){data=null;chat(answers.pop())}break
 case 'next':case 'skip':{
  const v=$('#answer').value.trim()
  if(!v&&a==='next'){$('#answer').focus();return toast('先写下你的回答吧。')}
  start??=Date.now()
  const next=v?[...answers,v]:answers
  if(a==='next'&&next.length<3){
   questions[next.length]=await wait(ask(next),'正在听你说…');answers=next;chat()
  }else{
   const d=await wait(compose(next),'正在整理…')
   adopt({...d,answers:next,date:localDate()});answers=next;edit()
  }break
 }
 case 'stamp':data.stamp=b.dataset.stamp;$('.art').outerHTML=art(data.stamp,data.date);document.querySelectorAll('[data-stamp]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));break
 case 'resetQuestion':$('#question').value=data.answers[2];break
 case 'recover':{
  const el=$('[data-line="'+i+'"]');el.value=data.answers[data.lines[i].source];fit(el);el.focus();break
 }
 case 'preview':
  data.title=$('#title').value.trim();data.question=$('#question').value.trim()
  data.lines.forEach((l,j)=>l.text=$('[data-line="'+j+'"]').value.trim())
  if(!data.title||!data.lines.some(l=>l.text))return toast('请保留标题和至少一句正文。')
  letter();break
 case 'edit':edit();break
 case 'seal':pop('确认封存',`${password(true)}<label>再次输入密码<input id="again" type="password" autocomplete="new-password"></label><p>原话、信件和邮票将加密保存。封存后无法改稿，密码无法找回。</p>${btn('confirm','确认并加密保存','primary')}`);break
 case 'confirm':{
  const p=$('#password').value
  if(p!==$('#again').value)return toast('两次输入的密码不一致。')
  toLink(await wait(seal(data,p),'封存中…'));close();answers=[];saved(data.stamp,data.date);data=null;break
 }
 case 'copy':
  try{await navigator.clipboard.writeText(location.href);toast('已复制取信链接')}catch{$('#url').select();toast('已选中，请手动复制链接')}break
 case 'backup':await backup(id);break
 case 'lock':route();break
 case 'unlock':adopt(await wait(unlock(id,$('#password').value),'解锁中…'));envelope();break
 case 'read':letter(true);break
 case 'send':{
  const v=$('#reply').value.trim()
  if(!v)return toast('请先写下回信。')
  if(!confirm('回信只能保存一次，确认保存吗？'))return
  await wait(reply(id,v),'保存中…');data.reply=v;letter(true);$('.reply').scrollIntoView();toast('回信已保存，请重新下载备份。');break
 }
 }
}
document.addEventListener('click',async ev=>{
 const b=ev.target.closest('[data-act]')
 if(!b||busy)return
 const html=b.innerHTML,e=epoch
 try{await action(b)}catch(err){if(e===epoch)toast(err.message||'请稍后重试')}
 finally{if(e===epoch&&busy){busy=false;b.innerHTML=html;b.disabled=false;document.querySelectorAll('textarea,input:not(#url)').forEach(el=>el.readOnly=false)}}
})
document.addEventListener('input',({target:el})=>{
 if(el.id==='answer'){start??=Date.now();clock();$('#count').textContent=el.value.length+' / 600'}
 if(el.hasAttribute('data-line'))fit(el)
 if(el.id==='slide'&&el.value>=95)letter(true)
})
modal.oncancel=e=>{e.preventDefault();if(!busy)close()}
window.onhashchange=route
window.onpagehide=()=>{lock();epoch++;data=null;answers=[];app.replaceChildren();close()}
window.onpageshow=ev=>{if(ev.persisted)route()}
route()
