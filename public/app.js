import {createMap} from "./main-map.js";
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
let rows=data, activeDistrict, focused, sdkMap
function draw(){sdkMap?.draw(rows,activeDistrict,focused)}
function chooseDistrict(name){
  if(!name) return welcome()
  run(name+" District")
}
$("#pick").onchange=e=>chooseDistrict(e.target.value)
$("#plus").onclick=()=>sdkMap?.zoom(1)
$("#minus").onclick=()=>sdkMap?.zoom(-1)
function focusPoint(d){
  focused=d
  draw()
  detail.hidden=false;detail.innerHTML='<div>'+nameOf(d)+'<small>'+districts[d[1]]+' District · Sample</small></div><button aria-label="Close" onclick="this.parentElement.hidden=true">✕</button>'}
const prompts=['Show me schools in Cayo','Which district has the most health facilities?','Find parks in southern Belize']
const pill=i=>`<i style="--bg:${bg[i]};--c:${colors[i]}">${icon(i)}</i>`
$('.key').innerHTML=kinds.map((k,i)=>`<span><span class="dot" style="--c:${colors[i]}"></span>${k}</span>`).join('')
$('nav').innerHTML=['All places','Schools','Health','Parks'].map((k,i)=>`<button onclick="run('${k}')">${k}</button>`).join('')
function reset(){detail.hidden=true;activeDistrict=null;focused=null}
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
activeDistrict=districts[district]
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
async function start(){
  const loading=$("#loading")
  loading.textContent="Loading district boundaries…"
  try {
    sdkMap=await createMap({container:map,colors,onDistrict:chooseDistrict,onPoint:i=>focusPoint(data[i])})
    draw()
    loading.hidden=true
  } catch {
    loading.innerHTML='Map unavailable. Check your connection and WebGL support.<button>Retry</button>'
    loading.querySelector("button").onclick=()=>location.reload()
  }
}
if (!sessionStorage.getItem("askbelize.oauth")) start()
else window.addEventListener("resume-map",start,{once:true})
})();
