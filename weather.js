import {sx,sz} from './world.js?v=011ab2abe916'
import {Vector3} from 'three'
import {random,stream,calendarSeason} from './painting.js?v=011ab2abe916'
export function atmosphere(paintSeason){
 const canvas=document.querySelector('#weather'),c=canvas.getContext('2d'),r=random(297)
 const pause=document.querySelector('#pause'),motion=matchMedia('(prefers-reduced-motion: reduce)')
 let w,h,paused=motion.matches,clock=0,last=0,dirty=true
 const tab=document.querySelector('#climate'),menu=document.querySelector('#forecast')
 const seasons=['봄','여름','가을','겨울'],season=document.querySelector('#season'),mode=document.querySelector('#skyMode')
 let index=calendarSeason(),slot=0,kind='',nextSeason=180,nextSky=0,previous=0
 let fog=0,rain=0,snow=0
 function choose(){
 const options=['맑음','맑음','안개',index===3?'눈':'비'].filter(x=>x!==kind)
 kind=mode.value||options[Math.floor(Math.random()*options.length)]
 nextSky=clock+35+Math.random()*30
 tab.textContent=seasons[index]+' · '+kind
 tab.setAttribute('aria-label',tab.textContent+' · 계절과 날씨 설정')
 dirty=true
 }
 function changeSeason(i){
 index=i;slot=0;nextSeason=clock+180;choose()
 }
 season.onchange=()=>changeSeason(season.value?seasons.indexOf(season.value):index)
 mode.onchange=choose
 function position(){menu.style.setProperty('--forecast-top',tab.getBoundingClientRect().bottom+2+'px')}
 menu.addEventListener('beforetoggle',position)
 window.addEventListener('resize',position)
 choose()
 const point=new Vector3(),screen=new Vector3(),right=new Vector3()
 const drops=Array.from({length:190},()=>[r(),r(),r()])
 const flows=Array.from({length:98},()=>[r(),(r()-.5)*2.25,.013+r()*.014])
 const line=Array.from({length:601},(_,i)=>{
 const t=Math.min(i/300,1.99999),j=Math.floor(t),u=t-j
 const [x,z]=[0,1].map(k=>stream.slice(j*3,j*3+4).reduce((n,p,a)=>n+p[k]*[1,3,3,1][a]*(1-u)**(3-a)*u**a,0))
 return {x:x*sx,z:z*sz}
 })
 function set(v){
 paused=v;pause.textContent=paused?'풍경 움직임 켜기':'풍경 움직임 멈추기'
 pause.setAttribute('aria-pressed',paused);dirty=true
 if(paused)c.clearRect(0,0,w,h)
 }
 pause.onclick=()=>set(!paused);motion.onchange=()=>set(motion.matches);set(paused)
 return {
 update(t){
 const dt=Math.max(0,Math.min(.2,(t-previous)/1000));previous=t
 if(!paused){
 clock+=dt
 if(!season.value&&clock>=nextSeason)changeSeason((index+1)%4)
 else if(!mode.value&&clock>=nextSky)choose()
 }
 const ease=paused?1:1-Math.exp(-dt*.74)
 fog+=((kind==='안개'?1:kind==='비' ? .28 : 0)-fog)*ease
 rain+=((kind==='비'?1:0)-rain)*ease
 snow+=((kind==='눈'?1:0)-snow)*ease
 if(slot!==null){if(!paintSeason(index,slot++))slot=null;return true}
 return false
 },
 get paused(){return paused},
 resize(width,height){canvas.width=w=width;canvas.height=h=height;dirty=true},
 project(camera){
 line.forEach((p,i)=>{
 const q=line[Math.min(600,i+1)],a=Math.atan2(q.z-p.z,q.x-p.x)
 point.set(p.x,.05,p.z);screen.copy(point).project(camera)
 right.set(-Math.sin(a),0,Math.cos(a)).add(point).project(camera)
 p.visible=screen.z>=-1&&screen.z<=1&&right.z<=1
 p.u=(screen.x+1)*w/2;p.v=(1-screen.y)*h/2
 p.dx=(right.x-screen.x)*w/2;p.dy=(screen.y-right.y)*h/2
 })
 dirty=true
 },
 draw(t){
 if(!dirty&&(paused||t-last<48))return
 last=t;dirty=false
 c.clearRect(0,0,w,h)
 c.lineCap='round';c.lineWidth=1.3
 for(const [start,offset,speed] of flows){
 const k=(start+clock*speed)%1*588,i=k|0,f=k-i,p=line[i]
 if(!p.visible||!line[i+7].visible||Math.abs(p.z-1.3*sz)<1.86*sz||(p.x/sx)**2+(p.z/sz)**2*1.6>392)continue
 const alpha=.47*(.6+.4*Math.sin(k*.48))
 c.strokeStyle='rgba(255,255,239,'+alpha+')';c.beginPath()
 for(let j=0;j<7;j++){
 const a=line[i+j],b=line[i+j+1],v=offset*1.32+.041*Math.sin(j*.85)
 c.lineTo(a.u+(b.u-a.u)*f+a.dx*v,a.v+(b.v-a.v)*f+a.dy*v)
 }
 c.stroke()
 }
 if(index===0||index===2||snow>.01){
 const flakes=snow>.01,n=flakes?125:23
 c.fillStyle=flakes?'rgba(255,255,255,'+snow*.91+')':index===0?'#f9b8bebb':'#b95127b0'
 for(let j=0;j<n;j++){
 const [a,b,s]=drops[j],drift=clock*(.6+s)+a*14
 const x=(a*w+clock*(7+s*9)+Math.sin(drift)*13+w)%(w+20)-10
 const y=(b*h+clock*(flakes?24+s*29:16+s*14))%(h+20)-10
 c.beginPath();c.ellipse(x,y,flakes?1+s*1.6:2+s*3,flakes?1+s*1.6:1.6,drift,0,Math.PI*2);c.fill()
 }
 }
 if(fog>.005){
 c.fillStyle='rgba(126,155,159,'+fog*.16+')';c.fillRect(0,0,w,h)
 for(let i=0;i<4;i++){
 const x=w*((clock*.009+i*.31)%1.6-.3),y=h*(.16+i*.18)
 c.save();c.translate(x,y);c.scale(1,.19)
 const g=c.createRadialGradient(0,0,0,0,0,w*.48)
 g.addColorStop(0,'rgba(252,249,233,'+fog*.48+')');g.addColorStop(1,'rgba(252,249,233,0)')
 c.fillStyle=g;c.fillRect(-w,-w,w*2,w*2);c.restore()
 }
 }
 if(rain>.005){
 c.lineWidth=1;c.strokeStyle='rgba(248,251,255,'+rain*.57+')';c.beginPath()
 for(const [a,b,s] of drops){
 const x=(a*w+clock*27)%(w+30),y=(b*h+clock*(165+s*95))%(h+14)
 c.moveTo(x,y);c.lineTo(x+1.4,y+7+s*6)
 }
 c.stroke()
 }
 }
 }
}