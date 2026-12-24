import {guides,title,mapStudio} from '../guides.js?v=6b54cac5f158'
import {paper,landscape} from '../painting.js?v=6b54cac5f158'
const $=s=>document.querySelector(s)
if(document.createElement('canvas').getContext('2d')){
 paper();document.body.style.setProperty('--sky',landscape())
}
const params=new URLSearchParams(location.search)
const i=['theatre',false,'map','forge'].indexOf(params.get('zone'))
if(i===2)location.replace(mapStudio)
if(i<0){location.replace('../?return=1');throw new Error('잘못된 구역')}
const room=['이야기 극장','','지도 작업실','체험 마당'][i],guide=guides[i]
document.title=room+' · 역사마을-명경과'
$('#heading').textContent=room
$('#speaker').textContent=guide.name
$('#line').textContent='“'+title+', '+guide.intro.replace(/^(나으리|아씨),\s*/,'')+'”'
const [all,tax]=await Promise.all(['../village-catalog.json?v=6b54cac5f158','taxonomy.json?v=6b54cac5f158'].map(url=>fetch(url).then(r=>r.json())))
const data=all.filter(d=>d.zone===i)
function node(tag,cls,text){
 const a=document.createElement(tag);if(cls)a.className=cls;if(text)a.textContent=text;return a
}
function link(a,url){a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}

if(i===3){
 const a=node('a','external','학생 작품으로 바로 가기 ↓');a.href='#student'
 $('#extra').append(a)
}
const filters=i===0?['eras','cultures']:[],selected={}
// Use the same ordering as the filter chips. A film with several tags appears once.
function category(d,key){
 const ids=d.archive?.[key]||[]
 const index=tax[key].findIndex(t=>ids.includes(t.id)&&(!selected[key]||selected[key]===t.id))
 return index<0?tax[key].length:index
}
function compare(a,b){
 if(i===0)return category(a,'eras')-category(b,'eras')||category(a,'cultures')-category(b,'cultures')
 return Number(!!a.externalCreator)-Number(!!b.externalCreator)
}
const query=$('#q')
const tags=d=>filters.flatMap(k=>tax[k].filter(t=>d.archive?.[k].includes(t.id)).map(t=>t.name))
function match(d,skip){
 return filters.every(k=>k===skip||!selected[k]||d.archive?.[k].includes(selected[k]))&&[d.title,d.archive?.title,d.archive?.subtitle,d.desc,d.type,d.era,...tags(d),...d.archive?.topics||[]].join(' ').toLowerCase().replaceAll(' ','').includes(query.value.trim().toLowerCase().replaceAll(' ',''))
}
function card(d){
 const w=d.archive,url=w?.watch||d.url
 const a=node(url?'a':'button','card')
 if(url)link(a,url)
 else a.onclick=()=>{
 $('dialog h2').textContent=d.title;$('dialog p').textContent=d.desc+' · '+d.status
 $('dialog').showModal()
 }
 if(w||d.schoolProject){
 const thumb=node('div','thumb')
 if(w){const img=node('img');img.alt='';img.src=w.thumbnail;img.loading='lazy';thumb.append(img)}
 else thumb.append(node('div','ph',d.title))
 const time=w?.duration
 thumb.append(node('span','dur',time?Math.floor(time/60)+':'+String(time%60).padStart(2,'0'):d.type))
 a.append(thumb)
 }
 const body=node('div','body')
 body.append(node('h3','',w?.title||d.title),node('div','meta',w?.subtitle||d.desc))
 const row=node('div','tags')
 for(const s of i===0?tags(d):[d.group||d.era,d.type])row.append(node('span','tag',s))
 body.append(row,node('div','open',url?'열기 ↗':d.status+' · 설명 보기'))
 a.append(body);return a
}
function draw(){
 const list=$('#list'),hits=data.filter(d=>match(d))
 list.replaceChildren();$('#filters').replaceChildren()
 for(const k of filters){
 const box=node('div','row'),chips=node('div','chips')
 box.append(node('span','label',k==='eras'?'시대':'문화권'),chips)
 for(const t of [{id:'',name:'전체'},...tax[k]]){
 const n=data.filter(d=>match(d,k)&&(!t.id||d.archive?.[k].includes(t.id))).length
 if(!n&&t.id&&!selected[k])continue
 const b=node('button','chip',t.name+' '+n)
 b.setAttribute('aria-pressed',t.id===(selected[k]||''))
 b.onclick=()=>{selected[k]=t.id;draw();$('#filters').children[filters.indexOf(k)].querySelector('[aria-pressed=true]').focus({preventScroll:true})}
 chips.append(b)
 }
 $('#filters').append(box)
 }
 $('#status').textContent=hits.length+'건 / '+data.length+'건'
 $('#preview').hidden=!hits.some(d=>d.preview)
 if(!hits.length)list.append(node('p','empty','조건에 맞는 자료가 없습니다.'))
 const groups=new Map()
 for(const d of hits.sort(compare)){
 const key=i===0?(tax.eras[category(d,'eras')]?.name||'시대 미분류'):d.externalCreator?'외부 제작 놀이':d.schoolProject||(i===3?'놀이와 퀴즈':room)
 if(!groups.has(key))groups.set(key,[])
 groups.get(key).push(d)
 }
 let first=true
 for(const [label,items] of groups){
 const section=node('section','group'),grid=node('div','grid')
 if(i===0||i===3){
 const h=node('h2','',label+' · '+items.length)
 if(first&&items[0].schoolProject){h.id='student';first=false}
 section.append(h)
 }
 grid.append(...items.map(card));section.append(grid);list.append(section)
 }
 if(i===3)$('#extra').hidden=first
}

$('#close').onclick=()=>$('dialog').close()
query.oninput=draw;draw()