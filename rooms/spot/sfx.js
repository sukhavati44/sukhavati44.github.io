// Short game sounds made in the browser, so there is nothing to download.
const KEY='villageSound',SCALE=[523,587,659,784,880,1047,1175] // the on/off choice is shared with the village
let on=true,context,out
try{on=sessionStorage.getItem(KEY)!=='off'}catch{}

function tone(c,to,at,freq,length,level,type='sine',end=freq){
 const o=c.createOscillator(),g=c.createGain();o.type=type
 o.frequency.setValueAtTime(freq,at);o.frequency.exponentialRampToValueAtTime(end,at+length)
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(level,at+.006);g.gain.exponentialRampToValueAtTime(.0001,at+length)
 o.connect(g).connect(to);o.start(at);o.stop(at+length)
}
const pluck=(c,to,at,freq,level=.3)=>{tone(c,to,at,freq,.6,level,'triangle');tone(c,to,at,freq*2,.25,level/3)}
const wood=(c,to,at,freq,level)=>{tone(c,to,at,freq,.09,level,'sine',freq*.8);tone(c,to,at,freq*2.7,.04,level/3)}
const breath=(c,to,at,length,level)=>{
 const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),b=c.createBuffer(1,Math.ceil(c.sampleRate*length),c.sampleRate),d=b.getChannelData(0)
 for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
 s.buffer=b;f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(350,at);f.frequency.linearRampToValueAtTime(1400,at+length/2);f.frequency.linearRampToValueAtTime(350,at+length)
 g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(level,at+length/2);g.gain.linearRampToValueAtTime(0,at+length)
 s.connect(f).connect(g).connect(to);s.start(at)
}
export const sounds={
 start:(c,to,t)=>{wood(c,to,t,900,.4);wood(c,to,t+.16,1150,.4)},
 found:(c,to,t,n)=>{const i=Math.min(n,SCALE.length)-1;pluck(c,to,t,SCALE[i]);pluck(c,to,t+.09,SCALE[i]*1.5)},
 again:(c,to,t)=>wood(c,to,t,700,.2),
 miss:(c,to,t)=>{tone(c,to,t,190,.22,.4,'triangle',110);wood(c,to,t,320,.2)},
 tick:(c,to,t)=>wood(c,to,t,1300,.18),
 all:(c,to,t)=>{[0,2,3,5].forEach((k,i)=>pluck(c,to,t+i*.12,SCALE[k]));for(const [f,v] of [[1047,.16],[1319,.12],[1568,.1]])tone(c,to,t+.5,f,1.6,v)},
 over:(c,to,t)=>{pluck(c,to,t,440,.25);pluck(c,to,t+.22,330,.25)},
 slide:(c,to,t)=>breath(c,to,t,1.1,.25)
}
export function play(name,n=1){
 if(!on)return
 try{
  if(!context){context=new AudioContext();out=context.createGain();out.gain.value=.6;out.connect(context.destination)}
  if(context.state!=='running')context.resume().catch(()=>{})
  sounds[name](context,out,context.currentTime+.01,n)
 }catch(e){console.warn('효과음을 낼 수 없습니다.',e)}
}
// One button, moved to whichever screen is showing.
export const toggle=document.createElement('button')
toggle.type='button';toggle.className='sound'
toggle.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l6-5v16l-6-5H3Z"/><path class="off" d="m17 10 5 5m0-5-5 5"/><path class="on" d="M16 8q4 4 0 8m3-11q7 7 0 14"/></svg>'
const label=()=>{toggle.setAttribute('aria-pressed',on);toggle.title=toggle.ariaLabel=on?'효과음 끄기':'효과음 켜기';if(out)out.gain.value=on?.6:0}
toggle.onclick=()=>{on=!on;try{sessionStorage.setItem(KEY,on?'on':'off')}catch{}label();play('again')}
label()
