import {cue} from './sound.js?v=c0424e6672a4'
import {mapStudio} from './guides.js?v=c0424e6672a4'
import {paper,landscape,calendarSeason} from './painting.js?v=c0424e6672a4'
if(document.createElement("canvas").getContext("2d")){
paper()
const skyBox=document.querySelector('#sky')
let season=calendarSeason()
window.addEventListener("village-season",e=>{if(season!==e.detail){season=e.detail;paintSky()}})
function paintSky(){skyBox.style.backgroundImage=landscape(season);document.body.style.setProperty('--mountains',skyBox.style.backgroundImage)}
paintSky()
}
const $=id=>document.getElementById(id)
const data=await fetch('village-catalog.json?v=c0424e6672a4').then(r=>r.json())
const edition=await fetch('yogoe/edition.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null)
const book=data.find(d=>d.zone===1)
if(edition){
 book.url+='?v='+edition.sha256.slice(0,12)
 book.desc=edition.count+'종 · '+book.desc
}
const gallery=data.find(d=>d.url==='https://history-gallery.student-entry.workers.dev/'&&d.status==='연결가능')
const names=['이야기 극장','주머니요괴','지도 작업실','체험 마당','유물전시관']
const paths=[
'M3 5Q4 2 6 5V19Q4 22 3 19ZM18 5Q20 2 21 5V19Q19 22 18 19ZM6 6H18M6 18H18M10 9L15 12L10 15Z',
'M3 3Q8 4 9 7H15Q17 4 21 3L20 10Q23 19 12 21Q1 19 4 10ZM7 12L9 13M17 12L15 13M10 16Q12 18 14 16',
'M2 18L9 6L13 12L16 8L22 18ZM6 12L9 11L11 12M2 21H21M17 3A2 2 0 1 0 17.1 3',
'M4 3H20L18 18L12 21L6 18ZM4 3L18 18M20 3L6 18M12 3V21M12 8A3 3 0 1 1 11.99 8',
'M8 3H16L15 6Q15 8 18 10Q23 16 16 21H8Q1 16 6 10Q9 8 9 6ZM9 6H15M5 13Q12 16 19 13'
]
const modal=$('modal'),q=$('q'),map=$('map')
let zone=-1,era='전체',failed=false,walk
const group=i=>data.filter(d=>d.zone===i)
function button(parent,label,fn){
 const b=document.createElement('button');b.textContent=label;b.onclick=fn;parent.append(b);return b
}
const labels=names.map((name,i)=>{
 const html='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>'+name
 button($('quick'),'',()=>enter(i)).innerHTML=html
 const b=button($('labels'),'',()=>arm(i))
 b.setAttribute('aria-label',name+' · 두 번 눌러 입장');b.innerHTML=html+'<small>한 번 더 누르세요</small>';return b
})
const close='<button class="close" aria-label="닫기">✕</button>'
function show(d){
 d.querySelector('.close').onclick=()=>d.close()
 d.showModal();d.scrollTop=0
}
function card(parent,d){
 const a=document.createElement('article')
 a.innerHTML='<span>'+d.era+'　·　'+d.type+(d.externalCreator?'　·　외부 제작':'')+'</span><h3>'+d.title+'</h3><p>'+d.desc+'</p>'
 if(d.archive||d.url&&['외부참고','연결가능'].includes(d.status)){
 const link=document.createElement('a');link.href=d.archive?.watch||d.url;link.target='_blank';link.rel='noopener noreferrer';link.textContent=(d.archive?'자료실':d.status)+' 열기 ↗';a.append(link)
 }else button(a,'열기 · '+d.status,()=>{
 modal.innerHTML=close+'<h2 id="title">'+d.title+'</h2><p>'+names[d.zone]+' · '+d.era+' · '+d.type+'</p><p>'+d.desc+'</p><strong>'+d.status+' · 아직 원본을 열 수 없습니다.</strong>'

 show(modal)
 })
 if(d.zone===2){const link=document.createElement('a');link.href=mapStudio;link.textContent='지도 작업실 바로가기 ↗';a.append(link)}
 if(d===book){
 const badge=document.createElement('div');badge.className='waiting'
 badge.textContent='주머니요괴 게임 · 준비 중';a.append(badge)
 }
 parent.append(a)
}
let selected=-1,expiry=0,entering=false
function arm(i){
 const now=performance.now()
 if(selected===i&&now<expiry)return enter(i)
 cue('wooden')
 selected=i;expiry=now+1800
 labels.forEach((b,j)=>b.classList.toggle('armed',i===j))
 setTimeout(()=>{if(performance.now()>=expiry){selected=-1;labels.forEach(b=>b.classList.remove('armed'))}},1850)
}
function playIntro(){
 const dialog=$('intro'),video=dialog.querySelector('video'),status=$('introStatus')
 const finish=()=>{
 if(!dialog.open)return
 dialog.close()
 location.assign(book.url)
 }
 dialog.onclose=()=>{
 video.onended=video.onerror=video.onplaying=null
 video.pause();video.removeAttribute('src');video.load()
 entering=false;selected=-1;labels[1].classList.remove('armed')
 }
 $('introClose').onclick=()=>dialog.close()
 $('skip').onclick=finish
 video.onended=finish
 video.onerror=finish
 status.textContent='영상을 불러오고 있습니다.'
 video.onplaying=()=>status.textContent='영상이 끝나면 도감이 열립니다.'
 dialog.showModal()
 video.src=book.intro
 video.play().catch(error=>{
 if(!dialog.open||error.name==='AbortError')return
 if(error.name==='NotAllowedError')status.textContent='재생 버튼을 누르거나 도감을 바로 열어 보세요.'
 else finish()
 })
}
async function enter(i){
 if(entering)return
 entering=true
 if(i===1&&book.intro)return playIntro()
 cue('wooden')
 const destination=i===2?mapStudio:i===1?book.url:'rooms/?v=c0424e6672a4&zone='+['theatre',null,'map','forge'][i]
 const b=labels[i],r=b.getBoundingClientRect()
 if(!failed&&!map.hidden&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
 const copy=b.cloneNode(true);copy.querySelector('small').remove();copy.className='flying'
 copy.style.left=r.left+r.width/2+'px';copy.style.top=r.top+r.height/2+'px'
 copy.style.position='fixed';copy.style.zIndex=20;copy.style.pointerEvents='none';copy.tabIndex=-1;copy.setAttribute('aria-hidden','true');$('labels').append(copy)
 const factor=Math.min(2.35,innerWidth*.86/r.width)
 const flight=copy.animate([{transform:'translate(-50%,-50%) scale(1)'},{top:'46%',left:'50%',transform:'translate(-50%,-50%) scale('+factor+')'}],{duration:430,easing:'cubic-bezier(.18,.75,.18,1)',fill:'forwards'})
 await flight.finished.catch(()=>{})
 if(i===4)copy.remove()
 }
 if(i===4){
 entering=false;selected=-1;b.classList.remove('armed')
 modal.innerHTML=close+'<h2 id="title">유물전시관</h2>'
 const description=document.createElement('p')
 description.textContent=gallery?.desc||'전시 정보를 불러오지 못했습니다. 새로고침해 주세요.'
 modal.append(description)
 if(gallery){
 const link=document.createElement('a')
 link.className='student-gallery';link.href=gallery.url
 link.target='_blank';link.rel='noopener noreferrer'
 link.textContent='전시관 들어가기 ↗'
 modal.append(link)
 }
 const library=document.createElement('a')
 library.className='student-library'
 library.href='https://history-library.student-entry.workers.dev/'
 library.target='_blank';library.rel='noopener noreferrer'
 library.innerHTML='<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 7h4v5h5v5h5v4h6M10 3l10 10m-6 0h6V7"/></svg>장서관'
 modal.append(library)
 show(modal);return
 }
 location.assign(destination)
}
window.addEventListener('pageshow',()=>{entering=false;selected=-1;document.querySelectorAll('.flying').forEach(b=>b.remove());labels.forEach(b=>b.classList.remove('armed'))})
function clear(){q.value='';zone=-1;era='전체'}
function filter(id,items,selected,select){
 const el=$(id);el.replaceChildren()
 items.forEach((v,i)=>button(el,v,()=>{select(v,i);draw();el.children[i].focus()}).setAttribute('aria-pressed',i===selected))
}
function draw(){
 const eras=['전체','선사·고조선','삼국·남북국','고려','조선','근대·일제','현대','세계사','전시대']
 filter('eras',eras,eras.indexOf(era),v=>era=v)
 filter('zones',['모든 구역',...names],zone+1,(_,i)=>i===3||i===5?enter(i-1):zone=i-1)
 const found=data.filter(d=>(zone<0||d.zone===zone)&&(era==='전체'||d.era===era)&&[d.title,d.desc,d.type,d.era,names[d.zone],d===gallery?'유물전시관 학생용':''].join(' ').toLowerCase().includes(q.value.trim().toLowerCase()))
 $('count').innerHTML='자료 목록 <span>'+found.length+'건</span>'
 $('cards').replaceChildren();found.filter(d=>!d.externalCreator).forEach(d=>card($('cards'),d))
 const external=found.filter(d=>d.externalCreator)
 if(external.length){
 const h=document.createElement('h2');h.textContent='외부 제작 놀이';h.style.gridColumn='1 / -1';$('cards').append(h)
 external.forEach(d=>card($('cards'),d))
 }
 if(!found.length)button($('cards'),'검색 결과가 없습니다. 전체 자료 보기',()=>$('all').click())
}
function mode(v){
 v=v&&!failed;map.hidden=!v;$('library').hidden=v
 $('home').setAttribute('aria-pressed',v);$('list').setAttribute('aria-pressed',!v)
 window.scrollTo(0,0)
 if(!v)draw()
 else walk?.resize()
}
$('home').onclick=()=>{clear();mode(true)}
$('list').onclick=()=>mode(false)
$('all').onclick=()=>{clear();mode(false)}
q.oninput=()=>mode(false)
q.onkeydown=e=>{if(e.key==='Enter'){mode(false);$('count').focus()}if(e.key==='Escape'){clear();mode(true);q.blur()}}
function fallback(){
 failed=true;$('fallback').hidden=false;$('home').disabled=true;mode(false)
}
const narrow=matchMedia('(max-width:1050px)')
const guide=document.querySelector('details')
if(narrow.matches)guide.open=false
narrow.onchange=()=>guide.open=!narrow.matches
if(matchMedia('(pointer:coarse)').matches)$('guide').textContent='왼쪽 패드로 이동 · 드래그로 시야각 조절 · 두 손가락으로 이동과 확대·축소'
mode(true)
try{walk=(await import('./village.js?v=c0424e6672a4')).start($('scene'),labels,enter,fallback)}catch(e){console.warn(e);fallback()}