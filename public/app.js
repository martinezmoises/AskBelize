(() => {
const $=s=>document.querySelector(s),map=$('#map'),chat=$('#chat'),detail=$('#detail')
const kinds=['Schools','Health facilities','Parks'],colors=['#3272db','#dc5763','#008761'],bg=['#eaf1ff','#ffedef','#dcf6eb']
const icons=['M2 9L12 4L22 9L12 14Z M6 11V16Q12 21 18 16V11M22 9V16','M9 3H15V9H21V15H15V21H9V15H3V9H9Z','M12 2L5 12H8L3 18H21L16 12H19ZM12 18V22','M12 2Q13 11 22 12Q13 13 12 22Q11 13 2 12Q11 11 12 2','M3 10L12 3L21 10V21H15V14H9V21H3Z']
function icon(i){return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.9"><path d="'+icons[i]+'"/></svg>'}
const districts=['Corozal','Orange Walk','Belize','Cayo','Stann Creek','Toledo']
const data=[
[0,0,232,53,'Corozal'],[1,0,254,78,'Corozal Bay'],[0,1,218,134,'Orange Walk'],[1,1,242,152,'Orange Walk Town'],[2,1,86,209,'Río Bravo'],[2,2,209,281,'Crooked Tree'],[0,2,276,310,'Ladyville'],[1,2,298,332,'Belize City'],[0,2,412,198,'San Pedro'],[1,2,246,368,'Hattieville'],[0,3,41,430,'San Ignacio'],[0,3,120,398,'Belmopan'],[0,3,81,420,'Georgeville'],[1,3,141,420,'Belmopan'],[2,3,120,492,'Mountain Pine Ridge'],[2,3,56,531,'Chiquibul'],[1,4,271,508,'Dangriga'],[0,4,218,530,'Silk Grass'],[2,4,182,577,'Cockscomb Basin'],[0,4,246,626,'Placencia'],[0,5,115,736,'Punta Gorda'],[1,5,137,760,'Punta Gorda'],[2,5,64,662,'Columbia River'],[0,5,165,687,'Independence area']]
const labels=['school','health facility','park']
const nameOf=d=>d[4]+' · '+labels[d[0]]
let seed=867
const rand=()=> (seed=seed*16807%2147483647)/2147483647
const land='M-1800 -1200H470L367 -62 326 6 336 36 309 76 295 69 289 41 267 40 260 30 247 55 259 72 284 78 298 99 333 74 341 106 305 143 303 169 284 187 307 196 275 207 272 230 292 247 279 258 294 284 290 314 306 333 316 337 306 355 315 375 333 394 324 414 309 410 295 443 281 462 279 505 267 523 262 554 252 578 251 618 245 644 238 624 229 655 214 661 202 695 176 709 161 731 142 751 130 774 112 785 104 814 66 826 102 839 167 820 220 852 256 831 345 846 408 810 480 833 542 811 820 796 1800 853V1800H-1800Z'
const svg=(tag,s)=>'<'+tag+' '+s+'/>'
let terrain=''
for(let j=0;j<470;j++){
let x=rand()*1200-650,y=rand()*1100-100,r=rand()*60+8
terrain+=svg('ellipse',`cx="${x}" cy="${y}" rx="${r}" ry="${r*.54}" transform="rotate(-34 ${x} ${y})" fill="${y>450&&x<220?'#599e72':'#81ba89'}" opacity=".12"`)
}
let islands=''
for(let j=0;j<155;j++){let y=rand()*700;islands+=svg('ellipse',`cx="${462-y*.21+rand()*55-40}" cy="${y}" rx="${rand()*2.5}" ry="${rand()*6}" fill="#a5cfaa" stroke="#6dbba9" transform="rotate(18 ${462-y*.21} ${y})"`)}
map.innerHTML=`<defs><path id="coast" d="${land}"/><clipPath id="clip"><use href="#coast"/></clipPath><linearGradient id="sea"><stop stop-color="#c2ece9"/><stop offset="1" stop-color="#8fcedf"/></linearGradient></defs>
<rect x="-1800" y="-1200" width="3600" height="3000" fill="url(#sea)"/>
<path d="M220 0L459 0Q426 289 335 597L140 817H0Z" fill="#b3e7e5"/>
<use href="#coast" fill="#e5edd8" stroke="#97caba" stroke-width="2"/>
<g clip-path="url(#clip)">${terrain}
<path fill="#77b788" opacity=".36" d="M17 164L120 150 143 230 83 313 26 327ZM25 492L126 439 173 512 209 540 177 648 82 729 26 711Z"/>
<g fill="none" stroke="#90cdda" stroke-width="3"><path d="M-350 99Q20 155 31 112T134 84L165 51 197 53 201 27 248 30M32 568Q92 515 39 435Q84 373 130 397T180 371Q211 322 252 334L304 331M30 656Q120 609 153 645T232 632M150 459Q181 490 208 473T282 508"/></g>
<path d="M31 112L21 429 37 804 66 826M133 84L160 148 274 164M27 325L189 320 236 172 292 205M190 320L212 430 178 465 29 609M204 409L317 437M100 552L152 615 234 655" stroke="#869e91" stroke-dasharray="5 4" stroke-width="1.4" fill="none"/>
<path id="roads" d="M-500 422L-150 396 41 435 85 412 121 407 155 410 205 387 243 366 304 332 267 302 243 240 230 152 258 109 242 49 218 9 280 -132M121 410L167 465 193 475 228 509 277 505M228 509L216 564 222 604 185 658 137 677 92 720 135 762M38 436L0 477 -93 501M231 154L174 171 112 164 59 197M287 336L284 389 268 442 227 509M126 757L58 766 -70 858" stroke="#e0cb99" stroke-width="5" fill="none"/><use href="#roads" style="stroke:white"/>
</g>${islands}<path d="M456 78L452 136 410 212 413 182Z" fill="#aed5a1"/>
<g fill="#507067" text-anchor="middle" font-family="Arial" letter-spacing="4" font-size="15"><text x="-145" y="137">MEXICO</text><text x="-154" y="581">GUATEMALA</text><text x="144" y="355" font-size="22" font-weight="bold">BELIZE</text><text fill="#418ca3" font-family="Georgia" font-style="italic" x="526" y="464" transform="rotate(-15 526 464)">Caribbean Sea</text></g>
<g font-family="Arial" font-size="15" fill="#304e4f" stroke="#f8fbef" stroke-width="3" paint-order="stroke">${[[255,46,'Corozal'],[254,138,'Orange Walk'],[438,201,'San Pedro'],[321,335,'Belize City'],[93,377,'Belmopan'],[-64,436,'San Ignacio'],[292,510,'Dangriga'],[269,630,'Placencia'],[153,765,'Punta Gorda']].map(([x,y,t])=>`<text x="${x}" y="${y}">${t}</text>`).join('')}</g><g id="pins"></g>`
$('#roads').removeAttribute('stroke')
$('#roads').parentElement.setAttribute('stroke','#dcc69b')
map.querySelector('use[href="#roads"]').setAttribute('stroke-width','3')
let cx=205,cy=401,z=1,w,h,rows=data
function draw(){
const ratio=map.clientWidth/map.clientHeight
h=Math.max(940,590/ratio)/z;w=h*ratio
map.setAttribute('viewBox',[cx-w/2,cy-h/2,w,h].join(' '))
$('#pins').innerHTML=rows.map(d=>`<g class="pin" tabindex="0" role="button" aria-label="${nameOf(d)}" data-i="${data.indexOf(d)}" transform="translate(${d[2]} ${d[3]}) scale(${Math.min(11,h/map.clientHeight*9)})"><circle r="1.52" fill="${colors[d[0]]}" opacity=".2"/><circle r="1" fill="${colors[d[0]]}" stroke="white" stroke-width=".23"/><circle r=".26" fill="white"/></g>`).join('')
}
new ResizeObserver(draw).observe(map)
function zoom(f){z=Math.min(9,Math.max(1,z*f));draw()}
$('#plus').onclick=()=>zoom(1.5);$('#minus').onclick=()=>zoom(1/1.5)
map.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?.85:1.18)}
let start
map.onpointerdown=e=>{if(!e.target.closest('.pin')){start=[e.clientX,e.clientY,cx,cy];map.setPointerCapture(e.pointerId)}}
map.onpointermove=e=>{if(start){cx=Math.max(-200,Math.min(650,start[2]-(e.clientX-start[0])*w/map.clientWidth));cy=Math.max(0,Math.min(820,start[3]-(e.clientY-start[1])*h/map.clientHeight));draw()}}
map.onlostpointercapture=()=>start=null
function focusPoint(d){cx=d[2];cy=d[3];z=4;draw();detail.hidden=false;detail.innerHTML='<div>'+nameOf(d)+'<small>'+districts[d[1]]+' District · Sample</small></div><button aria-label="Close" onclick="this.parentElement.hidden=true">✕</button>'}
map.onclick=e=>{const p=e.target.closest('.pin');if(p)focusPoint(data[p.dataset.i]);else detail.hidden=true}
map.onkeydown=e=>{if(e.key==='Enter'&&e.target.closest('.pin'))map.onclick(e)}
const prompts=['Show me schools in Cayo','Which district has the most health facilities?','Find parks in southern Belize']
const pill=i=>`<i style="--bg:${bg[i]};--c:${colors[i]}">${icon(i)}</i>`
$('.key').innerHTML=kinds.map((k,i)=>`<span><span class="dot" style="--c:${colors[i]}"></span>${k}</span>`).join('')
$('nav').innerHTML=['All places','Schools','Health','Parks'].map((k,i)=>`<button onclick="run('${k}')">${k}</button>`).join('')
function reset(){detail.hidden=true;cx=205;cy=401;z=1}
function mark(i){document.querySelectorAll('nav button').forEach((b,j)=>b.classList.toggle('active',i+1===j))}
function welcome(){
reset();rows=data;mark(-1);draw()
chat.innerHTML=`<div class=spark style="width:49px;background:#ddf6f0;border-radius:15px;color:#008273;padding:12px">${icon(3)}</div><h1>Explore <span>Belize</span></h1><p>Find schools, health facilities and parks by district, or compare them across Belize.</p><div class=eyebrow>TRY A QUESTION</div>${prompts.map((p,i)=>`<button class=line onclick="run(prompts[${i}])">${pill(i)}${p}</button>`).join('')}<button onclick="run('List all places')">Browse all 24 sample places</button>`;chat.scrollTop=0
}
$('#home').onclick=welcome
function run(q){
if(!q.trim())return
const s=q.toLowerCase()
if(s==='all places'||/^(reset|home|clear)$/.test(s))return welcome()
reset()
const k=[/school|education/,/health|clinic|hospital|medical/,/park|reserve|protected/].findIndex(r=>r.test(s))
const district=districts.findIndex((n,i)=>i===2?/belize district|district of belize/.test(s):s.includes(n.toLowerCase()))
const area=district>=0?[district]:/south/.test(s)?[4,5]:/north/.test(s)?[0,1]:null
const city=data.find(d=>s.includes(d[4].toLowerCase())&&!districts.includes(d[4]))
const invalid=/nearest|closest|within|distance|\bkm\b|population|weather|near |open now|except|outside/.test(s)||k<0&&!area&&!city&&!/places|locations/.test(s)
rows=invalid?[]:data.filter(d=>(k<0||k===d[0])&&(!area||area.includes(d[1]))&&(!city||d[4]===city[4]))
mark(k)
chat.innerHTML='<button onclick="welcome()">＋ New search</button><div class=q></div>'
$('.q').textContent=q
if(!rows.length){chat.insertAdjacentHTML('beforeend','<p>'+(invalid?'Try a category and district, such as “Schools in Cayo”. Distance and live conditions are unavailable.':'No matches in this sample. Try a different district.')+'</p>');rows=data;mark(-1);draw();return}
if(area||city){
let xs=rows.map(d=>d[2]),ys=rows.map(d=>d[3])
cx=(Math.min(...xs)+Math.max(...xs))/2;cy=(Math.min(...ys)+Math.max(...ys))/2
z=Math.min(4,Math.max(1,600/(Math.max(...ys)-Math.min(...ys)+60)),Math.max(1,430/(Math.max(...xs)-Math.min(...xs)+60)))}
draw()
const counts=districts.map((n,i)=>[n,rows.filter(d=>d[1]===i).length]).sort((a,b)=>b[1]-a[1])
let answer=rows.length+' sample '+(rows.length===1?'location':'locations')+(area?' in '+area.map(i=>districts[i]).join(' and '):'')+'.'
if(/most|compare|which district/.test(s)){const lead=counts.filter(d=>d[1]===counts[0][1]);answer=lead.map(d=>d[0]).join(', ')+(lead.length>1?' tie for first':' ranks first')+' in this sample ('+lead[0][1]+').'}
chat.insertAdjacentHTML('beforeend',`<p>${answer}</p><div class=eyebrow>MAP RESULTS · ${rows.length}</div>${rows.map(d=>`<button class=line onclick="focusPoint(data[${data.indexOf(d)}])">${pill(d[0])}<div>${nameOf(d)}<small>${districts[d[1]]} District</small></div></button>`).join('')}`)
chat.scrollTop=0
}
$('#ask').onsubmit=e=>{e.preventDefault();run($('#query').value);$('#query').value='';$('#query').blur()}
welcome()

Object.assign(window,{run,welcome,focusPoint,data,prompts});
})();
