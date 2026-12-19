// All coordinates are local. No fragment references or shared DOM ids.
const paper='#fff4d7', ink='#163f3c', jade='#38756a', sea='#8cb8a0', red='#c54c31', gold='#edb65e', sky='#f2dcac'
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const p=(d,f='none',s='none',w=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`
const c=(x,y,r,f,s='none',w=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`
const box=(x,y,w,h,f,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`
const group=(t,body)=>`<g transform="${t}">${body}</g>`
const star=(x,y,s,f=paper)=>group(`translate(${x} ${y}) scale(${s})`,p('M0 -9Q1 -1 6 0Q1 1 0 9Q-1 1 -6 0Q-1 -1 0 -9',f))
const rays=(x,y,n,r,len,f)=>repeat(n,i=>group(`rotate(${i*360/n} ${x} ${y})`,p(`M${x} ${y-r}v-${len}`,'none',f,1.25)))
const stripes=(x,y,n,w,f,step=4)=>repeat(n,i=>box(x,y+i*step,w,1,f))
const oval=(x,y,rx,ry,f)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`
const pine=(x,y,s,f)=>group(`translate(${x} ${y}) scale(${s})`,p('M0 -46L-9 -24H-5L-13 -10H-7L-16 0H16L7 -10H13L5 -24H9Z',f))
const hills=()=>p('M24 158L79 105L105 121L155 79L218 130L266 99L336 149V229H24Z',sea)+p('M119 110L155 79L189 107L156 94L148 101L145 96Z',paper)+p('M24 136Q110 170 193 144T336 125V229H24Z',jade)+repeat(15,i=>pine(40+i*20,177,.45+(i*17%13)/17,ink))+box(24,176,312,53,ink)
const night=()=>box(24,24,312,205,ink)+repeat(48,i=>c(32+i*43%296,32+i*i*31%155,.4+i%3*.3,sky))+star(93,78,.9)+star(261,93,.8)+star(125,47,.55)
const table=()=>box(24,183,312,46,jade)+stripes(24,186,10,312,ink)+oval(181,206,108,12,ink)
const wheel=x=>c(x,173,41,ink)+c(x,173,36,paper)+rays(x,173,18,4,31,sea)+c(x,173,5,ink)
const bloom=(x,y,s,color)=>group(`translate(${x} ${y}) scale(${s})`,repeat(10,i=>group(`rotate(${i*36})`,oval(0,-15,7,16,color)+p('M0 -5V-21','none',sky,1)))+c(0,0,9,ink)+rays(0,0,10,3,4,gold))
const scenes={
 train:()=>c(218,89,46,red)+stripes(24,90,7,312,sky)+hills()+
 p('M24 201L336 152V166L24 215Z',gold)+p('M24 207L336 158V163L24 212Z',ink)+
 group('translate(63 131) skewY(-9)',box(0,0,206,56,ink,11)+box(2,4,202,45,paper,8)+box(2,31,202,13,red)+
 repeat(9,i=>box(9+i*21,10,16,17,ink,3)+box(11+i*21,12,4,12,jade))+
 p('M188 0H216Q234 0 242 37L243 53H188Z',red,ink,3)+p('M195 7H216Q225 8 231 27H195Z',ink)+p('M200 10H211L204 23H200Z',sea)+c(227,40,6,paper,ink,2)+box(191,36,23,2,gold)+box(191,41,23,2,gold)+box(3,51,241,6,ink,2)+repeat(6,i=>c(18+i*40,58,7,ink)+c(18+i*40,58,3,sea)))+
 pine(52,210,1.65,ink)+pine(322,203,.86,ink)+stripes(81,216,3,138,jade,5),
 bike:()=>c(231,83,38,gold)+hills()+box(24,162,312,67,sky)+stripes(24,207,5,312,gold)+oval(178,215,125,5,jade)+wheel(105)+wheel(246)+
 p('M105 173L144 111L172 173H105L143 111H219L172 173M219 111L246 173M219 111L209 85H234Q246 86 234 98M144 111L136 94','none',red,6)+
 box(119,89,38,9,ink,5)+c(172,173,12,ink)+p('M172 173L184 187H196','none',ink,4)+p('M226 105H269L263 128H234Z',gold,ink,2)+stripes(235,110,4,27,red)+bloom(249,94,.43,red)+bloom(265,99,.35,paper),
 moon:()=>night()+rays(182,103,64,57,7,sea)+c(182,103,51,gold)+c(182,103,48,sky)+c(162,85,9,gold)+c(193,120,14,gold)+c(204,88,4,gold)+
 p('M24 166L98 111L142 158L160 145L182 166L261 122L336 161V229H24Z',jade)+box(24,165,312,64,sea)+repeat(13,i=>box(24,166+i*5,312,3,jade)+oval(178+Math.sin(i*5)*7,167+i*5,42-i*2,1.6,paper))+
 p('M92 184H145L135 193H102ZM119 143V181H94Z',ink)+p('M123 154V181H139Z',red)+pine(46,216,1.3,ink)+pine(309,227,1.5,ink),
 lamp:()=>night()+table()+p('M134 102H221L264 198H86Z',gold)+oval(175,198,89,9,sky)+c(178,111,15,paper)+
 p('M250 199L277 122L206 63M237 197L264 126L201 73','none',sea,6)+c(270,124,10,red,sky,3)+box(215,190,65,13,red,6)+
 p('M135 80Q135 59 166 55V44H188V55Q219 59 219 80L237 107H117Z',red,ink,3)+p('M144 81Q146 66 161 65M140 89L136 97','none',sky,4)+box(120,103,114,5,ink)+
 p('M99 178L161 174L175 184L187 175L231 174L214 202H101Z',paper,ink,2)+p('M175 184L169 202M114 185H147M109 191H154M185 190H210','none',jade,2),
 coffee:()=>box(24,24,312,205,sea)+repeat(16,i=>box(30+i*20,24,2,163,jade))+c(178,130,93,sky)+table()+oval(178,196,94,14,paper)+oval(178,194,79,9,gold)+
 c(244,143,30,red)+c(244,143,19,sky)+p('M103 108H246Q243 190 198 197H149Q106 187 103 108Z',red,ink,3)+oval(174,108,71,16,paper)+oval(174,111,63,10,ink)+oval(167,109,39,4,jade)+p('M115 129Q118 163 137 175','none',gold,4)+star(174,157,2.4)+star(197,144,.8)+repeat(3,i=>p(`M${145+i*28} 92q14 -11 2 -23t3 -23`,'none',paper,5)),
 flower:()=>box(24,24,312,205,jade)+c(180,120,89,sky)+table()+p('M174 190L124 104M183 190L225 81M184 169L174 66M178 170L250 120','none',ink,4)+
 p('M167 158Q104 160 99 129Q148 123 167 158M198 153Q242 117 268 145Q237 169 198 153M150 122Q122 77 147 63Q173 93 150 122',jade,ink,2)+
 p('M147 149H212Q198 156 211 172Q233 204 195 210H164Q129 203 147 174Q159 160 147 149Z',red,ink,2)+stripes(147,179,5,65,sky)+bloom(118,97,.86,paper)+bloom(177,71,1.18,red)+bloom(231,89,.97,gold)+bloom(196,116,.76,paper)+bloom(256,124,.54,red),
 camera:()=>c(177,118,87,gold)+rays(177,118,56,90,4,red)+table()+box(79,94,198,110,ink,10)+box(81,96,194,29,sea,6)+box(88,83,34,12,ink,3)+box(237,85,23,10,red,3)+p('M131 106L150 71H205L224 106Z',ink)+box(158,78,39,13,sea,3)+box(162,81,30,7,ink)+box(84,193,188,6,sea,3)+c(102,111,8,red)+stripes(90,137,10,34,jade)+stripes(230,137,10,34,jade)+
 c(178,151,55,ink)+c(178,151,50,sea)+rays(178,151,54,44,5,ink)+c(178,151,40,ink)+c(178,151,34,jade)+c(178,151,27,ink)+c(166,138,10,paper)+c(189,159,5,sea)+star(248,66,1.6,red),
 book:()=>night()+c(182,122,82,gold)+table()+p('M70 115L177 138L288 115L275 204Q227 193 179 214Q132 193 83 204Z',red,ink,3)+
 p('M78 102Q122 84 179 118Q234 85 280 102L268 192Q223 183 179 207Q136 183 90 192Z',paper,ink,2)+p('M179 118V207','none',gold,3)+repeat(9,i=>p(`M${94+i} ${115+i*8}q35 -6 70 10M195 ${125+i*8}q33 -16 ${68-i} -10`,'none',sea,2))+p('M223 100L217 156L230 145L238 152L242 96Z',red)+star(172,76,1.7)+star(205,58,.95)+star(130,75,.7)
}

const labels={train:'远行',bike:'单车',moon:'月夜',coffee:'咖啡',camera:'定格',lamp:'灯火',book:'书页',flower:'花开'}
const edge='M6 6'+repeat(29,()=> 'h3a3 3 0 0 0 6 0h3')+repeat(24,()=> 'v3a3 3 0 0 0 0 6v3')+repeat(29,()=> 'h-3a3 3 0 0 0 -6 0h-3')+repeat(24,()=> 'v-3a3 3 0 0 0 0 -6v-3')+'Z'
const grain=repeat(560,i=>box(12+i*79%335,12+(i*i*31+i*97)%274,1+i%4,.68,i%2?ink:paper)) 
// Decorative edition only. The number is neither a lookup key nor a credential.
function edition(seed,key){
 let h=2166136261
 for(const ch of seed.normalize('NFC')) h=Math.imul(h^ch.codePointAt(0),16777619)
 h=Math.imul(h^(h>>>16),0x7feb352d)
 h=Math.imul(h^(h>>>15),0x846ca68b)
 const serial=(h^(h>>>16))>>>0
 let n=serial
 const pick=max=>{ n=(Math.imul(n,1664525)+1013904223)>>>0;return Math.floor(n/4294967296*max) }
 const colors={
  [ink]:['#25424a','#443945','#183e3b','#26364d','#463329'][pick(5)],
  [red]:['#b44029','#b53c49','#9b4434','#bc5631','#9a3652'][pick(5)],
  [gold]:['#e6a441','#ef976b','#eebf69','#eda24e'][pick(4)],
  [sky]:['#ffdcb4','#f8d2b0','#f2ddac','#f3d7be'][pick(4)]
 }
 const greens=[['#437d70','#adca9e'],['#476984','#95bfc1'],['#55735b','#b4c596'],['#33777c','#81b7b4'],['#676887','#b7b5cc']][pick(5)]
 colors[jade]=greens[0]
 colors[sea]=greens[1]
 const birds=()=>repeat(2+pick(4),i=>group(`translate(${102+i*15} ${42+pick(26)}) scale(${.55+pick(6)/10})`,p('M-8 -3Q-2 -3 0 2Q3 -4 8 -4','none',ink,1.9)))
 const comet=()=>group(`translate(${236+pick(31)} ${58+pick(23)}) rotate(${-22-pick(16)})`,p('M0 0L54 -1L12 1Z',paper)+star(0,0,1.1,gold)+star(20,-9,.5))
 const details={
  train:birds,bike:birds,book:comet,lamp:comet,
  moon:()=>repeat(3+pick(5),i=>star(95+i*6,40+pick(48),.32+pick(6)/10,gold))+
   repeat(3+pick(4),()=>c(155+pick(46),75+pick(48),2+pick(4),gold)),
  flower:()=>repeat(2+pick(3),i=>bloom(67+i*13,106+pick(21),.22+pick(11)/100,i%2?gold:paper)),
  coffee:()=>repeat(3+pick(4),i=>group(`translate(${284+pick(33)} ${47+i*21}) rotate(${pick(120)-60})`,oval(0,0,5,8,ink)+p('M0 -6Q-3 -1 0 0T0 6','none',gold,1.3))),
  camera:()=>repeat(2+pick(3),i=>star(272+i*16,45+pick(37),.55+pick(6)/10,ink))
 }
 return {colors,detail:details[key](),number:serial.toString(36).toUpperCase().padStart(7,'0')}
}
export function stampSVG(stamp,date,seed=''){
 const key=typeof stamp==='string'&&Object.hasOwn(scenes,stamp)?stamp:'train'
 const valid=typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date
 const when=valid?date.replaceAll('-','.'):'----.--.--'
 const variant=typeof seed==='string' && seed.trim() ? edition(seed,key) : null
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 300" width="100%" role="img" aria-label="十年邮局 · ${labels[key]}纪念邮票 ${when}" font-family="Georgia,serif" stroke-linejoin="round">
 ${p(edge,paper,sky,.75)}${box(18,18,324,264,ink)}${box(20,20,320,260,paper)}${box(24,24,312,205,sky)}${scenes[key]()}${variant?.detail??""}
 ${p('M24 24H336V229H24Z','none',ink,1.6)}
 ${box(31,31,53,51,paper,1)}
 <text x="35" y="64" font-size="38" font-weight="bold" fill="${ink}">10</text>
 <text x="39" y="76" font-size="9" letter-spacing="2" fill="${red}">YEARS</text>
 <text x="30" y="261" font-size="22" font-weight="bold" letter-spacing="4" fill="${ink}">十年邮局</text>
 <text x="146" y="260" font-size="13" letter-spacing="3" fill="${red}">${labels[key]}</text>
 <text x="31" y="274" font-size="9" letter-spacing="2.2" fill="${ink}">${variant?'TEN YEAR   /   Nº '+variant.number:'TEN YEAR POST OFFICE'}</text>
 <g opacity=".91" transform="translate(287 226) rotate(-13)" fill="${red}" text-anchor="middle" font-weight="bold">
 ${c(0,0,48,'none',red,2.3)}${c(0,0,43,'none',red,1.3)}
 ${box(-49,-11,98,22,paper)}${p('M-49 -11H49M-49 11H49','none',red,2)}
 <text y="5" font-size="15" letter-spacing="1">${when}</text>
 <text y="-19" font-size="12" letter-spacing="2" stroke="${paper}" stroke-width="2" paint-order="stroke">寄出</text>
 <text y="29" font-size="11" letter-spacing="1.5">★ 10Y ★</text>
 ${repeat(3,i=>p(`M-99 ${i*7-7}q12 -6 24 0t24 0`,'none',red,1.6))}
 </g><g opacity=".14">${grain}</g></svg>`
 return variant ? svg.replace(/#[a-f0-9]{6}/g,color=>variant.colors[color]??color) : svg
}

