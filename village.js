import {footstep} from './sound.js?v=bcf290609127'
import * as T from 'three'
import {build,sites,angles,hutScale,scholar,stones,sx,sz} from './world.js?v=bcf290609127'
import {routes,roadPoint,roadEdge,roadZ,bridgeAngle,bridgeHeight} from './painting.js?v=bcf290609127'
import {atmosphere} from './weather.js?v=bcf290609127'
import {lady,title,switchGuest} from './guides.js?v=bcf290609127'
import {youngLady,villagers} from './residents.js?v=bcf290609127'
// Test the line of sight to the feet, torso and head, in either camera mode.
function sightLines(scene,houses){
 scene.updateMatrixWorld(true)
 const objects=[...houses,...scene.userData.cottages,...scene.children.filter(m=>m.isSprite)]
 const items=objects.map(root=>({
 root,box:root.isSprite?null:new T.Box3().setFromObject(root),
 parts:root.isSprite?[]:root.children.map(mesh=>({mesh,original:mesh.material})),
 amount:0
 }))
 const cast=new T.Raycaster(),point=new T.Vector3(),ndc=new T.Vector3(),hits=[]
 const masks=new WeakMap()
 function painted(hit){
 const image=hit.object.material.map.image
 if(!masks.has(image)){
 const c=document.createElement('canvas');c.width=c.height=96
 const ctx=c.getContext('2d');ctx.drawImage(image,0,0,96,96)
 masks.set(image,ctx.getImageData(0,0,96,96).data)
 }
 const x=Math.min(95,Math.floor(hit.uv.x*96)),y=Math.min(95,Math.floor((1-hit.uv.y)*96))
 return masks.get(image)[(y*96+x)*4+3]>32
 }
 function apply(item){
 const opacity=T.MathUtils.lerp(1,item.root.isSprite ? .45 : .35,T.MathUtils.smoothstep(item.amount,0,1))
 if(item.root.isSprite){item.root.material.opacity=opacity;return}
 for(const part of item.parts){
 const {mesh,original}=part
 // Draw just the nearest surface, so overlapping roof tiles and beams don't accumulate opacity.
 if(!part.tint){
 const tint=part.tint=original.clone()
 tint.transparent=true;tint.depthWrite=false;tint.forceSinglePass=true
 const depth=part.depth=new T.Mesh(mesh.geometry,new T.MeshBasicMaterial({
 colorWrite:false,transparent:true,depthWrite:true,side:T.DoubleSide,forceSinglePass:true
 }))
 depth.raycast=()=>{};depth.renderOrder=10;mesh.add(depth)
 }
 part.tint.opacity=opacity;part.tint.visible=original.visible
 part.depth.visible=item.amount>0&&original.visible
 mesh.material=item.amount>0?part.tint:original
 mesh.renderOrder=item.amount>0?11:0
 }
 }
 return (camera,pos,dt,reduced)=>{
 for(const item of items)item.hit=false
 for(const height of [1.82,1.08,.25]){
 point.copy(pos);point.y+=height
 ndc.copy(point).project(camera)
 if(Math.abs(ndc.x)>1||Math.abs(ndc.y)>1||Math.abs(ndc.z)>1)continue
 cast.setFromCamera(ndc,camera)
 cast.far=cast.ray.origin.distanceTo(point)-.02
 for(const item of items){
 if(item.hit||item.box&&!cast.ray.intersectsBox(item.box))continue
 hits.length=0
 if(item.root.isSprite){
 cast.intersectObject(item.root,false,hits)
 item.hit=hits.some(painted)
 }else{
 for(const {mesh,original} of item.parts){
 if(!original.visible)continue
 cast.intersectObject(mesh,false,hits)
 if(hits.length){item.hit=true;break}
 }
 }
 }
 }
 let changing=false
 for(const item of items){
 const previous=item.amount
 item.amount=T.MathUtils.clamp(previous+(item.hit?1:-1)*(reduced?1:dt/.4),0,1)
 if(item.amount!==previous||item.amount>0)apply(item)
 if(item.amount>0&&item.amount<1)changing=true
 }
 return changing
 }
}
export function start(canvas,labels,open,fail){
 const scene=new T.Scene(),overview=new T.OrthographicCamera(-1,1,1,-1,.1,200),street=new T.PerspectiveCamera(45,1,.1,200)
 let camera=overview,half=14.7
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
 renderer.setClearColor(0x000000,0)
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
 const houses=build(scene)
 const visibility=sightLines(scene,houses)
 const characters=new Map()
 function actor(){if(!characters.has(title))characters.set(title,lady?youngLady():scholar());return characters.get(title)}
 let ch=actor()
 canvas.dataset.hero=title
 // Keep the player in the same depth buffer as the village.
 const actors=new T.Group()
 scene.add(actors)
 const weather=atmosphere(scene.userData.season)
 const hero=new T.Group();hero.add(ch.root);actors.add(hero);renderer.autoClear=false
 const pos=hero.position,target=new T.Vector3(0,1,0),ray=new T.Raycaster()
 const ring=new T.Mesh(new T.RingGeometry(.66,.76,36),new T.MeshBasicMaterial({color:0xfffcdf}))
 ring.rotation.x=-Math.PI/2;actors.add(ring)
 const pad=document.querySelector('#pad'),views=[...document.querySelector('#views').children]
 const keys=new Set(),points=new Map(),reduce=matchMedia('(prefers-reduced-motion:reduce)')
 const yawLimit=50,pitchLimit=20
 const pan=new T.Vector3(),homeEl=()=>canvas.clientWidth<700?39:26
 const villageCenter=()=>canvas.clientWidth<700?54:41
 const pitchCenter=()=>goal.lens?30:villageCenter()
 const goal={az:0,el:homeEl(),zoom:1,lens:0},view={...goal},clamp=T.MathUtils.clamp
 let follow=false,near=-1,phase=0,w,h,dirty=true,last=0,stopped=false,stickX=0,stickZ=0,startPoint,moved=false
 function resize(){
 w=canvas.clientWidth;h=canvas.clientHeight
 if(!goal.lens&&(goal.el===26||goal.el===39))goal.el=homeEl()
 goal.el=clamp(goal.el,pitchCenter()-pitchLimit,pitchCenter()+pitchLimit)
 if(w&&h){renderer.setSize(w,h,false);weather.resize(w,h)}
 dirty=true
 }
 document.querySelector('details').ontoggle=()=>dirty=true
 document.fonts.ready.then(resize);resize();window.addEventListener('resize',resize)
 function preset(i){
 follow=i===1;pan.set(0,0,0)
 Object.assign(goal,{az:0,el:[villageCenter()+10,24,homeEl()][i],zoom:[.89,1.65,1][i],lens:follow?1:0})
 views.forEach((b,k)=>b.setAttribute('aria-pressed',i===k))
 dirty=true
 }
 function cameraButton(b,action){
 let touchTime=-Infinity
 b.addEventListener('pointerup',e=>{
 if(e.pointerType!=='touch'||!e.isPrimary)return
 touchTime=performance.now();action()
 })
 b.onclick=e=>{if(!e.detail||performance.now()-touchTime>700)action()}
 }
 views.forEach((b,i)=>cameraButton(b,()=>preset(i)))
 const spots=labels.map(()=>({c:0,off:0,dx:0,dy:0,on:false,wait:0}))
 function place(dt=.016){
 const blend=T.MathUtils.smoothstep(view.lens,0,1)
 const az=T.MathUtils.degToRad(view.az),el=T.MathUtils.degToRad(view.el)
 half=T.MathUtils.lerp(Math.max(14.7,(w<700?19.6:15.95)*h/w),w<700?9.6:8.6,blend)/view.zoom
 const distance=T.MathUtils.lerp(65,half/Math.tan(Math.PI/8),blend)
 camera=blend>.0001?street:overview
 if(camera===street){
 street.aspect=w/h;street.fov=T.MathUtils.radToDeg(2*Math.atan(half/distance))
 }else{
 overview.left=-half*w/h;overview.right=-overview.left;overview.top=half;overview.bottom=-half
 }
 camera.position.set(target.x+Math.sin(az)*Math.cos(el)*distance,target.y+Math.sin(el)*distance,target.z+Math.cos(az)*Math.cos(el)*distance)
 camera.lookAt(target)
 camera.updateProjectionMatrix();camera.updateMatrixWorld();weather.project(camera)
 dirty=visibility(camera,pos,dt,reduce.matches)
 const rect=canvas.getBoundingClientRect()
 const taken=[...document.querySelectorAll('details,#pad,#views,#zoom,#corner')].filter(o=>o.offsetWidth).map(o=>{
 const r=o.getBoundingClientRect();return [r.left,r.top-rect.top,r.right,r.bottom-rect.top]
 })
 if(w<700)taken.push([0,62,w,150])
 if(view.zoom>1.24){
 for(const a of npcs.people){
 const p=a.route[a.route.length===1?0:1].clone().project(camera)
 const x=(p.x+1)*w/2,y=(1-p.y)*h/2
 taken.push([x-35,y-2.3*h/(half*2),x+35,y+5,'npc'])
 }
 }
 const player=pos.clone().project(camera),px=(player.x+1)*w/2,py=(1-player.y)*h/2
 const crown=pos.clone();crown.y+=lady?2.44:2.86;crown.project(camera)
 const girth=Math.max(22,.66*h/(2*half))
 taken.push([px-girth,Math.min(py-2.1*h/(2*half),(1-crown.y)*h/2)-9,px+girth,py+10])
 sites.forEach(([x,z,y],i)=>{
 const b=labels[i],v=new T.Vector3(x,[5.35,5*hutScale,4.68,5.48,5][i]+y,z),depth=v.distanceTo(camera.position)/distance
 v.project(camera)
 // Close mobile views: signs stay with their buildings and leave when those are out of sight.
 const close=w<700&&(goal.lens>0||view.zoom>1.32||Math.abs(pan.x)>3.8||Math.abs(pan.z)>3.8)
 b.classList.toggle('packed',close);b.classList.toggle('near',near===i)
 const s=spots[i],slack=s.on?.1:0
 const away=close&&near!==i&&(v.z>1||Math.abs(v.x)>1+slack||v.y< -.9-slack||v.y>1.1+slack||depth<.7-slack)
 const margin=b.offsetWidth/2+5
 const offscreen=v.z>1||Math.abs(v.x)>1||Math.abs(v.y)>1
 // Leave the theatre and hermitage guides visible above the two foreground roofs.
 const low=(1-blend)*(1-T.MathUtils.smoothstep(view.el,homeEl(),homeEl()+10))*(1-T.MathUtils.smoothstep(Math.abs(view.az),0,22))
 const inset=i===2?(w<700?38:0):i===3?(w<700?22:30):0
 const idealX=clamp((v.x+1)*w/2-low*inset,margin,w-margin)
 const idealY=clamp((1-v.y)*h/2-24+low*(w<700?.56:1)*(i===2?35:i===3?47:0),32,h-85)
 const extra=i===near&&!close?30:0,reach=close?180:84,step=girth+margin+14
 const cols=[idealX,margin,w-margin,...close?[clamp(px-step,margin,w-margin),clamp(px+step,margin,w-margin)]:[w/2]]
 const far=(c,off)=>Math.hypot(cols[c]-idealX,off)
 const free=(c,off,pad)=>{
 const x=cols[c],y=idealY+off
 if(y<28||y>h-30-extra)return false
 if((offscreen&&!close||off>reach)&&x>margin&&x<w-margin&&y>80&&y<h-96)return false
 return !taken.some(([l,t,r,b,npc])=>!(npc&&close&&(near===i||!pad))&&x+margin+pad>l&&x-margin-pad<r&&y+26+extra+pad>t&&y-26-pad<b)
 }
 // Keep the chosen spot while it is clear (in close views villagers only matter when choosing); a new one needs spare room, so signs do not flip between two spots.
 const keep=s.on&&s.c<cols.length&&free(s.c,s.off,0)
 let best=keep?far(s.c,s.off)-16:Infinity,found=keep
 for(const pad of s.on||near===i||!close?[12,0]:[12]){
 if(found&&(!pad||keep&&s.wait>0))break
 for(let c=0;c<cols.length;c++)for(let j=0;j<=h/12;j++)for(const sign of [-1,1]){
 const off=j*12*sign,cost=far(c,off)
 if(cost>=best||!free(c,off,pad))continue
 best=cost;s.c=c;s.off=off;found=true
 }}
 if(!found){s.c=0;s.off=0}
 const lost=away||close&&(!found||near!==i&&far(s.c,s.off)>reach*(s.on?1.15:1))
 const dx=cols[s.c]-idealX,gap=Math.hypot(dx-s.dx,s.off-s.dy)
 // Short moves glide; long ones fade out and back in instead of sweeping across the character.
 if(s.on&&(lost||gap>70)){s.on=false;s.wait=.3}
 else{s.wait-=dt;if(!s.on&&s.wait<=0&&!lost){s.on=true;s.wait=1;s.dx=dx;s.dy=s.off}}
 if(s.on){
 const ease=reduce.matches?1:1-Math.exp(-dt*10)
 s.dx+=(dx-s.dx)*ease;s.dy+=(s.off-s.dy)*ease
 if(gap>.5)dirty=true
 }else if(s.wait>0&&!lost)dirty=true
 b.style.visibility=s.on?'':'hidden';b.style.opacity=s.on?'':'0'
 b.style.left=idealX+s.dx+'px';b.style.top=idealY+s.dy+'px'
 if(!lost)taken.push([cols[s.c]-margin,idealY+s.off-24,cols[s.c]+margin,idealY+s.off+24+extra])
 })
 render()
 }
 function render(){
 renderer.clear(true,true,true);renderer.render(scene,camera)
 }
 const edge=(x,z,i)=>{
 const [a,b]=sites[i],theta=angles[i],scale=i===1?hutScale:1
 const u=(x-a)*Math.cos(theta)-(z-b)*Math.sin(theta),v=(x-a)*Math.sin(theta)+(z-b)*Math.cos(theta)
 return Math.hypot(Math.max(0,Math.abs(u)-[2.63,2.42,2.73,2.77,3.34][i]*scale),Math.max(0,Math.abs(v-.22*scale)-[2.35,2.22,2.32,2.28,2.22][i]*scale))
 }
 const bridgeZ=u=>1.25-clamp(u+11.94,-2.38,2.38)*Math.tan(bridgeAngle)
 const bridge=(x,z)=>Math.abs(z/sz-bridgeZ(x/sx))<.79&&Math.abs(x/sx+11.94)<2.38
 const blocked=(x,z)=>{
 if(bridge(x,z))return false
 const u=x/sx,v=z/sz
 if((u>12.05&&v< -1.12)||(u>7&&v< -7.93)||Math.hypot(u-7.58,v+6.81)<.85)return true
 if(u<=-14.22)return Math.abs(v-roadZ)>.94
 if(u>=12.4&&Math.abs(v-roadZ)<.91)return false
 if(stones.some(([a,b])=>(a-x)**2+(b-z)**2<.26))return true
 if(Math.hypot(x/(13.1*sx),z/(11.9*sz))>1||sites.some((_,i)=>edge(x,z,i)===0))return true
 if(x<-10.2*sx&&z>-5*sz&&z<6.2*sz)return true
 return z>10.65*sz&&x<-.4
 }
 const npcs=villagers(scene,pos,houses,blocked,open)
 const guest=document.querySelector('#guest')
 function identify(){
 canvas.dataset.hero=title;guest.textContent=(lady?'나으리':'아씨')+'로 바꾸기'
 }
 identify()
 guest.onclick=()=>{
 if(crossing&&!crossing.shift)fadeActor(1)
 const angle=ch.root.rotation.y
 hero.remove(ch.root);switchGuest()
 ch=actor();ch.setPose('stand',0);ch.root.rotation.y=angle;hero.add(ch.root)
 identify();npcs.greet();dirty=true
 }
 // Fade only the character in overview. Hide the camera cut when the destination is offscreen.
 const plaqueLayer=document.querySelector('#labels'),fades=new Map()
 let crossing=null
 function fadeActor(alpha){
 actors.traverse(m=>{
 if(!m.isMesh)return
 const original=m.userData.roadOriginal||m.material
 if(alpha===1){
 m.material=original;delete m.userData.roadOriginal
 return
 }
 if(!fades.has(original)){
 const copy=original.clone();copy.transparent=true
 fades.set(original,copy)
 }
 m.userData.roadOriginal=original
 m.material=fades.get(original);m.material.opacity=original.opacity*alpha
 })
 }
 const fadeOutEnd=.6,fadeInStart=.8,crossingDuration=1.5
 function advanceCrossing(dt){
 const trip=crossing
 trip.time+=dt
 const t=reduce.matches?crossingDuration:trip.time
 const alpha=1-T.MathUtils.smoothstep(t,0,fadeOutEnd)+T.MathUtils.smoothstep(t,fadeInStart,crossingDuration)
 if(!trip.arrived&&t>=(fadeOutEnd+fadeInStart)/2){
 pos.x=trip.destination
 if(trip.shift||follow){
 if(!follow)pan.set(pos.x,0,pos.z)
 target.x=pos.x;target.z=pos.z
 }
 trip.arrived=true
 }
 if(trip.shift){
 canvas.style.opacity=plaqueLayer.style.opacity=alpha===1?'':String(alpha)
 }else fadeActor(alpha)
 if(t>=crossingDuration)crossing=null
 dirty=true
 }
 // After a quiet spell the character strolls along the paved roads until the visitor does anything.
 const idleDelay=20000,strollSpeed=.45
 let lastInput=0,stroll=null
 const awake=()=>{lastInput=performance.now();stroll=null}
 for(const type of ['pointerdown','pointermove','wheel','keydown'])window.addEventListener(type,awake,{capture:true,passive:true})
 // Every road meets at the centre. Lanes run outwards and stay inside the first view.
 const lanes=routes.map(path=>{
 const line=Array.from({length:(path.length-1)/3*12+1},(_,k)=>{const j=Math.min((path.length-1)/3-1,k/12|0);return roadPoint(path,j,k/12-j)})
 if(path[0][0]||path[0][1])line.reverse()
 const end=line.findIndex(([x,z])=>Math.abs(x)>14||blocked(x*sx,z*sz))
 return line.slice(0,end<0?line.length:end).map(([x,z])=>[x*sx,z*sz])
 })
 const clear=(x,z)=>{
 const n=Math.ceil(Math.hypot(x-pos.x,z-pos.z)/.2)
 for(let k=1;k<=n;k++)if(blocked(pos.x+(x-pos.x)*k/n,pos.z+(z-pos.z)*k/n))return false
 return true
 }
 // Direction of the stroll in world space, or standing still.
 function wander(t){
 if(t-lastInput<idleDelay||reduce.matches||weather.paused||crossing||document.querySelector('dialog[open]'))return [0,0]
 if(!stroll){
 const start=lanes.flatMap((lane,i)=>lane.map(([x,z],k)=>({i,k,d:Math.hypot(x-pos.x,z-pos.z)+Math.random()*.01}))).sort((a,b)=>a.d-b.d).find(({i,k})=>clear(...lanes[i][k]))
 if(!start){lastInput=t;return [0,0]}
 stroll={i:start.i,k:start.k,way:1,rest:0}
 }
 if(t<stroll.rest)return [0,0]
 const [x,z]=lanes[stroll.i][stroll.k],d=Math.hypot(x-pos.x,z-pos.z)
 if(d<.3){
 stroll.k+=stroll.way
 if(stroll.k<0)Object.assign(stroll,{i:(stroll.i+1+Math.floor(Math.random()*(lanes.length-1)))%lanes.length,k:0,way:1})
 else if(stroll.k===lanes[stroll.i].length)Object.assign(stroll,{k:stroll.k-1,way:-1,rest:t+3500})
 return [vx,vz]
 }
 return [(x-pos.x)/d*strollSpeed,(z-pos.z)/d*strollSpeed]
 }
 let walked=0,vx=0,vz=0,stride=0,turn=0,breath=0
 function tick(t){
 if(stopped)return
 const dt=Math.min(.06,(t-last)/1000);last=t
 if(!canvas.parentNode.hidden&&w&&h){
 const down=(a,b)=>Number(keys.has(a)||keys.has(b))
 const u=stickX+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),v=stickZ+down('KeyS','ArrowDown')-down('KeyW','ArrowUp')
 const angle=view.az*Math.PI/180,step=dt*4.65/Math.max(1,Math.hypot(u,v))
 const scale=1/Math.max(1,Math.hypot(u,v))
 const acceleration=reduce.matches?1:1-Math.exp(-dt*(u||v?15:23))
 if(u||v||points.size)awake()
 const [wx,wz]=u||v?[(u*Math.cos(angle)+v*Math.sin(angle))*scale,(v*Math.cos(angle)-u*Math.sin(angle))*scale]:wander(t)
 vx+=(wx-vx)*acceleration
 vz+=(wz-vz)*acceleration
 if(Math.hypot(vx,vz)<.015)vx=vz=0
 const travel=crossing?0:step
 const dx=vx*travel,dz=vz*travel
 const x=pos.x,z=pos.z
 // Guiding the step along the sloped bridge keeps a held left/right key on the deck.
 const rise=(bridgeZ((x+dx)/sx)-bridgeZ(x/sx))*sz
 if(rise&&bridge(x,z)&&!blocked(x+dx,z+rise)){pos.x+=dx;pos.z+=rise}
 else if(!blocked(x+dx,z))pos.x+=dx
 if(!blocked(pos.x,z+dz))pos.z+=dz
 const dist=Math.hypot(pos.x-x,pos.z-z)
 const moving=dist>.0001
 const speed=step?Math.min(1,dist/step):0
 const animate=!reduce.matches
 if(moving||stride||turn){
 dirty=true
 let delta=0
 if(moving){
 const diff=Math.atan2(pos.x-x,pos.z-z)-ch.root.rotation.y
 delta=Math.atan2(Math.sin(diff),Math.cos(diff))
 ch.root.rotation.y+=delta*(animate?1-Math.exp(-dt*13):1)
 walked+=dist
 if(walked>1.5){walked-=1.5;footstep()}
 phase=(phase+dist*Math.PI/(ch.root.scale.x*(lady ? .70 : .77)))%(Math.PI*2)
 }
 stride+=(Math.min(1,speed*2)-stride)*(1-Math.exp(-dt*19))
 turn+=(clamp(delta,-1,1)-turn)*(1-Math.exp(-dt*12))
 if(stride<.009&&!moving){stride=0;phase=0}
 if(Math.abs(turn)<.005)turn=0
 if(!crossing&&Math.abs(pos.x)>=roadEdge*sx){
 const destination=-Math.sign(pos.x)*(roadEdge-.18)*sx
 const endpoint=new T.Vector3(destination,pos.y,pos.z).project(camera)
 const shift=follow||Math.abs(endpoint.x)>.94||Math.abs(endpoint.y)>.94||endpoint.z>1
 crossing={time:0,arrived:false,destination,shift}
 }
 near=sites.findIndex((_,i)=>edge(pos.x,pos.z,i)<1.77)
 }
 if(crossing)advanceCrossing(dt)
 if(animate&&!weather.paused)breath+=dt
 ch.setPose(animate&&stride?'walk':'stand',phase,stride,animate?turn:0,animate&&!weather.paused?breath:0)
 pos.y=.08+(bridge(pos.x,pos.z)?bridgeHeight((pos.x/sx+11.94)/Math.cos(bridgeAngle)):0);ring.position.set(pos.x,pos.y+.01,pos.z)
 const ease=reduce.matches?1:1-Math.exp(-dt*(points.size?22:9))
 for(const k of Object.keys(goal)){
 const d=goal[k]-view[k]
 if(Math.abs(d)>.0001){view[k]+=d*(k==='zoom'&&!reduce.matches?1-Math.exp(-dt*6):ease);dirty=true}
 }
 const aim=new T.Vector3(follow?pos.x:pan.x,goal.lens?(follow?pos.y:0)+(w<700?1.81:1.56):1,follow?pos.z:pan.z)
 if(target.distanceTo(aim)>.001){target.lerp(aim,ease);dirty=true}
 const motion=npcs.tick(dt,weather.paused)
 if(weather.update(t))dirty=true
 if(!reduce.matches&&!weather.paused)scene.userData.flow(t)
 if(dirty){place(dt)}else if(motion)render()
 weather.draw(t)
 }
 requestAnimationFrame(frame)
 }
 function stop(){stopped=true;fail()}
 function frame(t){try{tick(t)}catch(e){console.warn(e);stop()}}
 canvas.addEventListener('webglcontextlost',stop)
 let rightDown=false
 function reset(){rightDown=false;keys.clear();vx=vz=0;stickX=stickZ=0;pad.firstElementChild.style.transform='';points.clear()}
 window.addEventListener('blur',reset)
 window.addEventListener('keydown',e=>{
 if(canvas.parentNode.hidden||document.querySelector('dialog[open]')||e.target.matches('input,select')||e.ctrlKey||e.altKey||e.metaKey)return
 if(e.code==='KeyE'&&!e.repeat){reset();npcs.chatNearby()}
 if(/^(Key[WASD]|Arrow(Up|Left|Right|Down))$/.test(e.code)){e.preventDefault();keys.add(e.code)}
 })
 window.addEventListener('keyup',e=>keys.delete(e.code))
 document.addEventListener('focusin',e=>{if(e.target.closest('dialog,input,section'))reset()})
 pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);pad.onpointermove(e)}
 pad.onpointermove=e=>{
 if(!pad.hasPointerCapture(e.pointerId))return
 const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2,len=Math.max(32,Math.hypot(x,z))
 stickX=x/len;stickZ=z/len;pad.firstElementChild.style.transform='translate('+stickX*32+'px,'+stickZ*32+'px)'
 }
 pad.onlostpointercapture=reset
 const zoom=n=>goal.zoom=clamp(n,.72,goal.lens?3.45:2.7)
 const zoomButtons=document.querySelectorAll('#zoom button')
 zoomButtons.forEach((b,i)=>cameraButton(b,()=>zoom(goal.zoom*(i?1/1.22:1.22))))
 function scroll(x,y){
 if(follow){pan.set(pos.x,0,pos.z);follow=false}
 views.forEach(b=>b.setAttribute('aria-pressed',false))
 const angle=view.az*Math.PI/180,k=2*half/h
 pan.x=clamp(pan.x+k*(x*Math.cos(angle)+y*Math.sin(angle)),-16,16)
 pan.z=clamp(pan.z+k*(y*Math.cos(angle)-x*Math.sin(angle)),-13,13)
 }
 const tilt=delta=>{goal.el=clamp(goal.el+delta,pitchCenter()-pitchLimit,pitchCenter()+pitchLimit)}
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onwheel=e=>{
 e.preventDefault()
 const unit=e.deltaMode===1?18:e.deltaMode===2?h:1
 const delta=clamp(e.deltaY*unit,-240,240)
 if(rightDown||(e.buttons&2)){tilt(-delta*.02);moved=true}
 else if(e.shiftKey)scroll((e.deltaX+e.deltaY)*unit,0)
 else zoom(goal.zoom*Math.exp(-delta*.0018))
 }
 const distance=()=>{const [a,b]=points.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
 canvas.onpointerdown=e=>{
 if(e.pointerType==='mouse'&&e.button===2)rightDown=true
 canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,e);startPoint=e;moved=points.size>1
 }
 canvas.onpointermove=e=>{
 const p=points.get(e.pointerId);if(!p)return
 if(points.size>1){const d=distance();if(!follow)scroll((p.clientX-e.clientX)/2,(p.clientY-e.clientY)/2);points.set(e.pointerId,e);if(d)zoom(goal.zoom*distance()/d);return}
 if(Math.hypot(e.clientX-startPoint.clientX,e.clientY-startPoint.clientY)>5)moved=true
 if(moved){
 if(e.pointerType==='mouse'&&!rightDown&&!(e.buttons&2))scroll(p.clientX-e.clientX,p.clientY-e.clientY)
 else{goal.az=clamp(goal.az-(e.clientX-p.clientX)*.16,-yawLimit,yawLimit);tilt((e.clientY-p.clientY)*.12)}
 }
 points.set(e.pointerId,e)
 }
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{
 if(e.pointerType==='mouse')rightDown=false
 points.delete(e.pointerId)
 }
 canvas.onpointerup=e=>{
 if(e.pointerType==='mouse')rightDown=false
 if(!points.delete(e.pointerId)||moved||e.button!==0)return
 const r=canvas.getBoundingClientRect()
 if(npcs.tap(e.clientX-r.left,e.clientY-r.top,w,h,camera,e.pointerType==="touch"))return
 ray.setFromCamera({x:2*(e.clientX-r.left)/w-1,y:1-2*(e.clientY-r.top)/h},camera)
 const hit=ray.intersectObjects(houses,true)[0]
 if(!hit)return
 let house=hit.object
 while(house&&house.userData.zone===undefined)house=house.parent
 if(house?.userData.zone===4)open(4)
 else if(house)npcs.talk(house.userData.zone)
 }
 requestAnimationFrame(frame)
 return {resize}
}