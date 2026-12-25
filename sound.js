// On by default. Browsers hold playback until the visitor's first click, touch or key.
const button=document.querySelector('#sound'),panel=document.querySelector('#mixer')
const music=document.querySelector('#musicLevel'),fx=document.querySelector('#effectLevel')
const map=document.querySelector('#map'),intro=document.querySelector('#intro')
let context,bgm,effects,enabled=false,loop,loading,leaving=false,foot=0
const clips=new Map(),playing=new Set()
const active=()=>enabled&&!leaving&&!document.hidden&&!map.hidden&&!intro.open
function levels(){
 for(const input of [music,fx]){
 input.nextElementSibling.textContent=input.value+'%'
 input.setAttribute('aria-valuetext',input.value+'%')
 }
 if(!context)return
 bgm.gain.setTargetAtTime(+music.value/100,context.currentTime,.035)
 effects.gain.setTargetAtTime(+fx.value/100,context.currentTime,.025)
}
function stopEffects(){
 for(const source of playing)source.stop()
 playing.clear()
}
function sync(){
 if(!context)return
 if(!active()){
 stopEffects()
 context.suspend().catch(()=>{})
 }else context.resume().catch(()=>{})
}
function sourceFor(name,bus){
 const source=context.createBufferSource()
 source.buffer=clips.get(name);source.connect(bus)
 return source
}
export function cue(name){
 if(!active()||!clips.has(name)||!+fx.value||context.state!=='running')return
 const source=sourceFor(name,effects)
 playing.add(source);source.onended=()=>playing.delete(source)
 source.start()
}
export function footstep(){
 cue(foot++%2?'step-a':'step-b')
}
async function load(name){
 if(clips.has(name))return
 const res=await fetch(new URL('./sounds/'+name+'.mp3',import.meta.url))
 if(!res.ok)throw Error('음원 로드 실패')
 clips.set(name,await context.decodeAudioData(await res.arrayBuffer()))
}
function setEnabled(value){
 enabled=value
 button.setAttribute('aria-pressed',String(enabled))
 button.title=button.ariaLabel=enabled?'마을 소리 끄기':'마을 소리 켜기'
 if(!enabled){sync();return}
 try{
 if(!context){
 context=new AudioContext()
 bgm=context.createGain();effects=context.createGain()
 bgm.connect(context.destination);effects.connect(context.destination)
 levels()
 }
 sync()
 if(!loop&&!loading){
 button.setAttribute('aria-busy','true')
 for(const name of ['wooden','chime','step-a','step-b'])load(name).catch(()=>{})
 loading=load('courtyard').then(()=>{
 loop=sourceFor('courtyard',bgm);loop.loop=true;loop.start()
 }).catch(unavailable).finally(()=>{button.removeAttribute('aria-busy');loading=null})
 }
 }catch{unavailable()}
}
function unavailable(){
 setEnabled(false)
 button.title=button.ariaLabel='소리를 불러오지 못했습니다. 다시 시도'
}
// Remember the choice for this visit only, so a new visit starts with sound.
function choose(value){
 try{sessionStorage.setItem('villageSound',value?'on':'off')}catch{}
 setEnabled(value)
}
const waiting=()=>active()&&context&&context.state!=='running'
button.onclick=()=>waiting()?sync():choose(!enabled)
for(const type of ['pointerup','touchend','click','keydown'])window.addEventListener(type,e=>{
 if(!button.contains(e.target)&&waiting())sync()
},true)
panel.onbeforetoggle=()=>panel.style.top=document.querySelector('#volume').getBoundingClientRect().bottom+3+'px'
for(const input of [music,fx]){
 try{input.value=localStorage.getItem(input.id)??input.value}catch{}
 input.oninput=()=>{
 levels()
 try{localStorage.setItem(input.id,input.value)}catch{}
 if(!enabled&&+input.value)choose(true)
 }
}
fx.onchange=()=>cue('wooden')
levels()
new MutationObserver(sync).observe(map,{attributes:true,attributeFilter:['hidden']})
new MutationObserver(sync).observe(intro,{attributes:true,attributeFilter:['open']})
document.addEventListener('visibilitychange',sync)
window.addEventListener('pagehide',()=>{leaving=true;sync()})
window.addEventListener('pageshow',()=>{leaving=false;sync()})
let choice
try{choice=sessionStorage.getItem('villageSound')}catch{}
setEnabled(choice!=='off')
