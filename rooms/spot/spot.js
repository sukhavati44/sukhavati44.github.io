import {problems,hit,kinds,pick,count} from './check-stage.js'
import {play as sound,toggle} from './sfx.js?v=48930b2bdbc8'
import {paper,landscape} from '../../painting.js'
paper();document.body.style.setProperty('--sky',landscape())
const CHANCES=5
const params=new URLSearchParams(location.search),coord=params.has('coord'),app=document.querySelector('#app')
const el=(tag,cls,text)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(text!=null)a.textContent=text;return a}
const button=(text,cls,fn)=>{const b=el('button',cls,text);b.type='button';b.onclick=fn;return b}
const load=url=>fetch(url,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error(url+' '+r.status);return r.json()})
const pct=v=>v*100+'%'

// One framed picture. `srcs` holds one image, or two stacked for the overlay.
function picture(srcs,alt){
 const pic=el('div','pic'),inner=el('div','inner')
 for(const [i,src] of srcs.entries()){const img=el('img');img.decoding='sync';img.src=src;img.alt=i?'':alt;img.draggable=false;inner.append(img)}
 pic.append(inner);return {pic,inner,top:inner.lastChild}
}
function ring(d,label,missed){
 const a=el('div','ring'+(missed?' missed':''));a.style.left=pct(d.x);a.style.top=pct(d.y);a.style.width=pct(d.r*2)
 if(label)a.append(el('i','',label));return a
}
function figure(view,caption){const f=el('figure');f.append(el('figcaption','',caption),view.pic);return f}
// Reports taps and, for keyboards, an aim moved with the arrow keys, as 0-1 positions.
function onPick(view,fn){
 const at=(cx,cy)=>{const q=view.inner.getBoundingClientRect(),x=(cx-q.left)/q.width,y=(cy-q.top)/q.height;if(x>=0&&x<=1&&y>=0&&y<=1)fn(x,y,q)}
 view.pic.onclick=e=>{if(e.detail!==0)at(e.clientX,e.clientY)}
 const aim=el('div','aim');let x=.5,y=.5
 const move=()=>{aim.style.left=pct(x);aim.style.top=pct(y)};move();view.inner.append(aim)
 view.pic.tabIndex=0;view.pic.setAttribute('role','application');view.pic.setAttribute('aria-label',view.inner.firstChild.alt+'. 방향키로 조준하고 엔터로 고르세요.')
 view.pic.onkeydown=e=>{
  const step={ArrowLeft:[-.025,0],ArrowRight:[.025,0],ArrowUp:[0,-.025],ArrowDown:[0,.025]}[e.key]
  if(step){x=Math.min(1,Math.max(0,x+step[0]));y=Math.min(1,Math.max(0,y+step[1]));move()}
  else if(e.key==='Enter'||e.key===' ')fn(x,y,view.inner.getBoundingClientRect())
  else return
  e.preventDefault()
 }
}
async function ready(...srcs){
 const [a,b]=await Promise.all(srcs.map(async src=>{const i=new Image();i.src=src;await i.decode();return i}))
 if(Math.abs(a.naturalWidth/a.naturalHeight-b.naturalWidth/b.naturalHeight)>.01)throw Error('두 그림의 가로세로 비율이 다릅니다.')
 return [a,b]
}
const clock=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
const names=(s,tax)=>['eras','cultures'].flatMap(k=>s[k].map(id=>tax[k].find(t=>t.id===id)?.name||id))

function list(stages,tax){
 const picked={}
 for(const k of ['eras','cultures']){const id=params.get(k.slice(0,-1));if(tax[k].some(t=>t.id===id))picked[k]=id}
 const bar=document.querySelector('#bar'),filters=bar.firstChild,group=el('section','group'),grid=el('div','grid'),status=el('h2');status.setAttribute('role','status')
 group.append(status,grid);app.replaceChildren(group)
 const match=(s,skip)=>['eras','cultures'].every(k=>k===skip||!picked[k]||s[k].includes(picked[k]))
 function draw(){
  filters.replaceChildren(...['eras','cultures'].map(k=>{
   const row=el('div','row'),chips=el('div','chips');row.append(el('span','label',k==='eras'?'시대':'문화권'),chips)
   for(const t of [{id:'',name:'전체'},...tax[k]]){
    const n=stages.filter(s=>match(s,k)&&(!t.id||s[k].includes(t.id))).length;if(!n&&t.id&&picked[k]!==t.id)continue
    const b=button(t.name+' '+n,'chip',()=>{picked[k]=t.id;draw();filters.querySelector('[data-k='+k+'][aria-pressed=true]').focus()})
    b.dataset.k=k;b.setAttribute('aria-pressed',t.id===(picked[k]||''));chips.append(b)
   }
   return chips.children.length>2||picked[k]?row:''
  }));bar.hidden=!filters.children.length
  const hits=stages.filter(s=>match(s));status.textContent=hits.length?'그림 고르기 · '+hits.length:'조건에 맞는 그림이 없어요.'
  grid.replaceChildren(...hits.map(s=>{
   const a=el('a','card'),thumb=el('div','thumb'),img=el('img'),body=el('div','body'),tags=el('div','tags')
   a.href='?stage='+s.id+(coord?'&coord=1':'');img.src=s.origImage;img.alt='';img.loading='lazy';thumb.append(img,el('span','dur',clock(s.timeLimitSec)))
   for(const n of names(s,tax))tags.append(el('span','tag',n))
   body.append(el('h3','',s.title),el('div','meta','다른 곳 '+[...new Set([5,7].map(k=>count(s.differences,k)))].join('~')+'군데'+(s.enabled?'':' · 비공개')),tags,el('div','open',coord?'좌표 찾기':'시작하기'));a.append(thumb,body);return a
  }))
 }
 draw()
}

async function game(s,tax){
 document.querySelector('#heading').textContent=s.title;document.title=s.title+' · 역사 다른 그림 찾기'
 const back=document.querySelector('#back');back.href='./';back.textContent='← 그림 목록으로'
 const pool=s.differences,[orig,diff]=await ready(s.origImage,s.diffImage)
 // The registered picture holds every candidate; each round pastes only the drawn ones onto the original.
 async function deal(){
  const c=el('canvas'),g=c.getContext('2d'),w=c.width=orig.naturalWidth,h=c.height=orig.naturalHeight,differences=pick(pool)
  g.drawImage(orig,0,0,w,h)
  for(const area of differences.flatMap(d=>d.area||[[d.x-d.r,d.y-d.r*w/h,d.x+d.r,d.y+d.r*w/h]])){
   const [x0,y0,x1,y1]=area.map((v,i)=>Math.round(v*(i%2?h:w)))
   g.save();g.beginPath();g.rect(x0,y0,x1-x0,y1-y0);g.clip();g.drawImage(diff,0,0,w,h);g.restore()
  }
  const blob=await new Promise(done=>c.toBlob(done));if(!blob)throw Error('그림을 만들지 못했습니다.')
  if(s.diffImage.startsWith('blob:'))URL.revokeObjectURL(s.diffImage)
  s={...s,differences,diffImage:URL.createObjectURL(blob)}
 }
 await deal()
 const box=el('div','box'),side=el('div'),tags=el('div','tags'),rules=el('ul'),cover=el('img'),start=button('시작하기','act',play)
 for(const t of ['두 그림에서 다른 곳 '+s.differences.length+'군데를 찾으세요. 어느 쪽 그림을 눌러도 돼요.','제한 시간은 '+(s.timeLimitSec%60?s.timeLimitSec+'초':s.timeLimitSec/60+'분')+'이에요.','잘못 누르면 기회가 하나 줄어요. 기회는 '+CHANCES+'번이에요.'])rules.append(el('li','',t))
 cover.src=s.origImage;cover.alt='';for(const n of names(s,tax))tags.append(el('span','tag',n))
 side.append(el('h2','','놀이 방법'),tags,rules,start,toggle);box.append(cover,side);app.replaceChildren(box);start.focus({preventScroll:true})

 function play(){
  sound('start')
  const found=new Set(),hud=el('div','hud'),time=el('b'),left=el('b'),count=el('b'),say=el('p','','다른 곳을 찾아 눌러 보세요.')
  say.id='say';say.setAttribute('role','status')
  for(const [name,b] of [['남은 시간 ',time],['찾은 곳 ',count],['남은 기회 ',left]]){const x=el('span','',name);x.append(b);hud.append(x)}
  const quit=el('a','','그림 목록');quit.href='./';hud.append(say,toggle,quit)
  const views=[picture([s.origImage],'원래 그림'),picture([s.diffImage],'달라진 그림')],pair=el('div','pair play')
  pair.append(figure(views[0],'원래 그림'),figure(views[1],'달라진 그림'));app.replaceChildren(hud,pair);document.body.classList.add('playing')
  let chances=CHANCES,over=false,last=0
  const end=performance.now()+s.timeLimitSec*1000
  const show=()=>{
   const sec=Math.max(0,Math.ceil((end-performance.now())/1000));time.textContent=clock(sec);time.classList.toggle('late',sec<=10)
   count.textContent=found.size+' / '+s.differences.length;left.textContent='●'.repeat(chances)+'○'.repeat(CHANCES-chances);left.setAttribute('aria-label',chances+'번');return sec
  }
  const finish=why=>{if(over)return;over=true;clearInterval(timer);setTimeout(()=>result(found,why),why==='all'?900:500)}
  const timer=setInterval(()=>{const sec=show();if(!sec)finish('time');else if(sec<=10&&sec!==last){last=sec;sound('tick')}},200);show()
  for(const view of views)onPick(view,(x,y,q)=>{
   if(over)return
   const i=hit(s.differences,x,y,q.width,q.height)
   if(i>=0){
    if(found.has(i)){say.textContent='이미 찾은 곳이에요.';sound('again');return}
    found.add(i);sound('found',found.size);say.textContent='찾았어요! '+s.differences[i].title;for(const v of views)v.inner.append(ring(s.differences[i],'✓'))
    show();if(found.size===s.differences.length)finish('all');return
   }
   chances--;sound('miss');say.textContent='여기는 똑같아요.';const m=el('div','miss','×');m.style.left=pct(x);m.style.top=pct(y);view.inner.append(m);setTimeout(()=>m.remove(),900)
   show();if(!chances)finish('chances')
  })
 }

 function result(found,why){
  sound(why==='all'?'all':'over')
  const head=el('h2','',{all:'모두 찾았어요!',time:'시간이 다 됐어요.',chances:'기회를 다 썼어요.'}[why]);head.tabIndex=-1
  const total=el('p','',s.differences.length+'군데 가운데 '+found.size+'군데를 찾았어요. 이게 정답입니다. 항목을 누르면 크게 보여요.')
  const pair=el('div','pair'),tools=el('div','tools'),items=el('ul','answers');let views=[],over=false,zoom=-1
  const fade=el('input');fade.type='range';fade.min=0;fade.max=100;fade.value=50
  const slide=el('label');slide.append('원래 그림',fade,'달라진 그림');fade.setAttribute('aria-label','달라진 그림이 보이는 정도')
  fade.oninput=()=>{if(over)views[0].top.style.opacity=fade.value/100}
  const both=button('겹쳐보기','act soft',()=>{const old=views.map(v=>v.pic),from=old.map(p=>p.getBoundingClientRect());over=!over;draw();sound('slide');glide(old,from)}),whole=button('전체 보기','act soft',()=>{zoom=-1;aim()})
  const marks=button('정답 표시 끄기','act soft',()=>{pair.classList.toggle('plain');const off=pair.classList.contains('plain');marks.textContent='정답 표시 '+(off?'켜기':'끄기');rings()})
  tools.append(both,slide,marks,whole,toggle)
  const rings=()=>{for(const r of pair.querySelectorAll('.ring'))r.hidden=pair.classList.contains('plain')}
  function draw(){
   both.textContent=over?'나란히 보기':'겹쳐보기';slide.hidden=!over;pair.classList.toggle('one',over)
   views=over?[picture([s.origImage,s.diffImage],'겹친 그림')]:[picture([s.origImage],'원래 그림'),picture([s.diffImage],'달라진 그림')]
   for(const v of views)s.differences.forEach((d,i)=>v.inner.append(ring(d,String(i+1),!found.has(i))))
   pair.replaceChildren(...views.map((v,i)=>figure(v,over?'겹친 그림':['원래 그림','달라진 그림'][i])));fade.oninput();rings();aim()
  }
  // Slides the two pictures onto each other, or apart again, instead of swapping them at once.
  function glide(old,from){
   document.querySelectorAll('.glide').forEach(p=>p.remove());if(matchMedia('(prefers-reduced-motion:reduce)').matches)return
   const see=fade.value/100,time={duration:1100,easing:'ease-in-out'},move=(a,b)=>`translate(${b.left-a.left}px,${b.top-a.top}px) scale(${b.width/a.width})`
   if(!over){views.forEach((v,i)=>v.pic.animate([{transform:move(v.pic.getBoundingClientRect(),from[0]),opacity:i?see:1},{transform:'none',opacity:1}],time));return}
   const pic=views[0].pic,to=pic.getBoundingClientRect();pic.style.visibility='hidden'
   old.forEach((p,i)=>{
    const a=from[i];p.classList.add('glide');Object.assign(p.style,{left:a.left+scrollX+'px',top:a.top+scrollY+'px',width:a.width+'px',height:a.height+'px'});document.body.append(p)
    p.animate([{transform:'none',opacity:1},{transform:move(a,to),opacity:i?see:1}],{...time,fill:'forwards'}).onfinish=()=>{pic.style.visibility='';p.remove()}
   })
  }
  function aim(){
   const d=s.differences[zoom],k=d?Math.min(7,Math.max(1.6,.28/d.r)):1,shift=v=>Math.min(0,Math.max(1-k,.5-v*k))*100
   for(const v of views){v.inner.style.setProperty('--s',k);v.inner.style.transform=d?`translate(${shift(d.x)}%,${shift(d.y)}%) scale(${k})`:''}
   whole.disabled=!d;[...items.children].forEach((li,i)=>li.firstChild.setAttribute('aria-pressed',i===zoom))
  }
  s.differences.forEach((d,i)=>{
   const li=el('li'),ok=found.has(i),b=button('',ok?'':'missed',()=>{zoom=zoom===i?-1:i;aim();pair.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})})
   b.append(el('small','',i+1+'번 · '+(ok?'찾았어요':'놓쳤어요')+' · '+kinds[d.kind]),el('strong','',d.title),el('span','',d.explanation));li.append(b);items.append(li)
  })
  const again=el('div','tools'),other=el('a','act soft','다른 그림 고르기');other.href='./';again.append(button('다시 하기','act',async()=>{await deal();play()}),other)
  const board=el('div','board'),show=el('div'),side=el('div');show.append(head,total,tools,pair);side.append(items,again);board.append(show,side);app.replaceChildren(board)
  if(s.wrapUpQuestion){const t=el('div','think');t.append(el('strong','','생각해 보기'),el('p','',s.wrapUpQuestion));app.append(t)}
  draw();head.focus({preventScroll:true});scrollTo(0,0)
 }
}

// Helper for whoever registers new pictures: tap a spot to copy its JSON.
function finder(s){
 document.querySelector('#heading').textContent='좌표 찾기';document.querySelector('#speaker').hidden=true;document.querySelector('#line').textContent='다른 곳의 한가운데를 누르면 좌표가 복사됩니다. 그림 파일은 이 기기에서만 열립니다.'
 app.classList.add('coord')
 const file=el('input'),size=el('input'),out=el('textarea'),say=el('p'),wrap=el('div'),tools=el('div','tools'),points=[];let view
 file.type='file';file.accept='image/*';size.type='range';size.min=.02;size.max=.2;size.step=.005;size.value=.05;out.readOnly=true;out.setAttribute('aria-label','좌표 JSON');say.id='say';say.setAttribute('role','status')
 const copy=async(text,done)=>{try{await navigator.clipboard.writeText(text);say.textContent=done}catch{out.focus();out.select();say.textContent='자동 복사가 막혀 있어요. 아래 글을 직접 복사하세요.'}}
 const draw=()=>{
  view?.inner.querySelectorAll('.ring').forEach(r=>r.remove());(s?.differences||[]).forEach((d,i)=>view?.inner.append(ring(d,String(i+1),true)))
  points.forEach((d,i)=>view.inner.append(ring(d,'새'+(i+1))));out.value=points.length?JSON.stringify(points,null,1):''
 }
 const open=src=>{
  view=picture([src],'좌표를 찾을 그림');wrap.replaceChildren(view.pic);points.length=0;draw()
  onPick(view,(x,y)=>{const p={x:+x.toFixed(4),y:+y.toFixed(4),r:+size.value,kind:'',title:'',explanation:''};points.push(p);draw();copy(JSON.stringify(p),'복사했어요. x '+p.x+', y '+p.y+', r '+p.r)})
 }
 size.oninput=()=>{if(points.length){points.at(-1).r=+size.value;draw()}}
 file.onchange=()=>{if(file.files[0])open(URL.createObjectURL(file.files[0]))}
 const pick=el('label'),wide=el('label');pick.append('내 그림 열기',file);wide.append('동그라미 크기',size)
 tools.append(pick,wide,button('마지막 점 지우기','act soft',()=>{points.pop();draw()}),button('전체 복사','act soft',()=>copy(out.value,'모두 복사했어요.')))
 app.replaceChildren(tools,say,wrap,out);if(s)open(s.diffImage)
}

try{
 const [data,tax]=await Promise.all([load('data/stages.json'),load('../taxonomy.json')]),seen=new Set(),faults=[]
 const stages=data.stages.filter(s=>{
  const bad=problems(s,tax);if(seen.has(s.id))bad.push('id 중복');seen.add(s.id)
  if(bad.length){faults.push(s.id+': '+bad.join(', '));console.warn('건너뛴 그림',s.id,bad)}
  return !bad.length&&(s.enabled||coord)
 })
 const id=params.get('stage'),stage=stages.find(s=>s.id===id)
 if(id&&!stage)throw Error('그림을 찾을 수 없습니다: '+id)
 if(coord){
  if(stage)finder(stage)
  else{list(stages,tax);const own=el('div');app.append(own);own.append(button('등록 전 그림으로 좌표 찾기','act',()=>finder()));if(faults.length)app.prepend(el('p','empty','고칠 항목 — '+faults.join(' / ')))}
 }else if(stage)await game(stage,tax)
 else list(stages,tax)
}catch(e){
 console.error(e);const box=el('div','empty','그림을 열지 못했어요. '),a=el('a','','목록으로 돌아가기');a.href='./';box.append(a);app.replaceChildren(box)
}
