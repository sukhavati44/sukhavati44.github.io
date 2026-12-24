import {portraitRig} from './portrait.js?v=1f9ed52f2969'
import * as T from 'three'
import {mergeGeometries} from './vendor/geometry-utils.js'
import {random,tree,ground,seasons,routes,roadPoint,bridgeAngle,bridgeHeight} from './painting.js?v=1f9ed52f2969'
export const sx=1.39,sz=1.32
// Use the same curves as the painted paving. Include the winter border and a small margin.
const paving=routes.flatMap(path=>Array.from({length:(path.length-1)/3},(_,j)=>j).flatMap(j=>Array.from({length:241},(_,k)=>roadPoint(path,j,k/240))))
const onRoad=(x,z,radius)=>paving.some(([u,v])=>(x-u)**2+(z-v)**2<(1.07+radius)**2)
const originalSites=[[-7.25,-3.5,.24],[10.35,-6.75,.34],[-5.45,7.4,.12],[7.6,3.45,.27],[1.48,-8.8,.78]]
export const hutScale=.8
export const angles=[.29,-.54,.24,-.37,-.2]
export const sites=originalSites.map(([x,z,y])=>[x*sx,z*sz,y])
const trees=[[-10.7,-4,4.8],[-9,-6.4,4],[-6,-8,4.2],[-3,-7,3.6],[-2.8,-10,5.6],[6.6,-10,4.8],[8.05,-10.3,3.3],[12.2,-10.7,5.3],[15.25,-5.3,4.2],[10.5,1.5,4.8],[14.5,4.97,3.8],[11.39,8.7,3.8],[6.1,9,2.9],[-9,6,3],[-8,4.5,4.2],[-10,2.7,3.2],[-15,-3,5.8],[-17,-6,4],[-16,-.52,5.5],[-16.6,7.6,4],[-12,9.5,6.8],[-10.8,13.6,4.6],[-5.1,15.6,3.4],[15,9.2,6.1],[17,11,5.5],[16,-1,6],[15.6,-5.3,4.3],[2.2,10.1,3.3],[.5,7.6,2.9],[5.4,-2.27,3.55]]
const ink='#2b3330',wood='#743f2d',bone='#f3e4bf',red='#a3412c',jade='#41665b'
export {box,drum,group,batch,rod}
const materials=new Map()
const snowColor='#e6f0f8'
function snowCap(parent,geo,depth){
 const cap=geo.clone(),pos=cap.attributes.position
 for(let j=0;j<pos.count;j++){
 const x=pos.getX(j),z=pos.getZ(j)
 pos.setY(j,pos.getY(j)+depth+.015*Math.sin(x*7+z*4)+.012*Math.cos(z*8))
 }
 cap.computeVertexNormals()
 mesh(parent,cap,snowColor,0,0,0)
}
function mesh(g,geo,color,x,y,z){
 if(!materials.has(color))materials.set(color,new T.MeshLambertMaterial({color,side:T.DoubleSide}))
 const m=new T.Mesh(geo,materials.get(color));m.position.set(x,y,z);g.add(m);return m
}
export function oval(g,x,y,z,rx,ry,rz,color){
 const m=mesh(g,new T.SphereGeometry(1,16,10),color,x,y,z)
 m.scale.set(rx,ry,rz);return m
}
export function cloth(g,profile,color,depth=1){
 const m=mesh(g,new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),20),color,0,0,0)
 m.scale.z=depth;return m
}
export function face(g,y,skin,hair){
 oval(g,0,y,0,.322,.334,.312,skin)
 oval(g,0,y+.17,-.049,.346,.247,.326,hair)
 for(const s of [-1,1]){
 oval(g,.309*s,y-.02,-.008,.063,.089,.061,skin)
 oval(g,.121*s,y+.012,.293,.029,.043,.021,ink)
 oval(g,.117*s,y+.022,.311,.009,.012,.007,'#fff8de')
 oval(g,.128*s,y+.084,.283,.061,.014,.016,hair).rotation.z=s*.088
 oval(g,.177*s,y-.051,.253,.044,.021,.017,'#cb8160')
 }
 oval(g,0,y-.04,.308,.027,.025,.019,skin)
 rod(g,[-.058,y-.098,.289],[0,y-.111,.297],.01,'#8a4c38')
 rod(g,[0,y-.111,.297],[.058,y-.098,.289],.01,'#8a4c38')
}
function group(g,x=0,y=0,z=0){
 const p=new T.Group();g.add(p);p.position.set(x,y,z);return p
}
function box(g,x,y,z,w,h,d,c){return mesh(g,new T.BoxGeometry(w,h,d),c,x,y,z)}
function drum(g,x,y,z,rt,rb,h,c,n=12){return mesh(g,new T.CylinderGeometry(rt,rb,h,n),c,x,y,z)}
function rod(g,a,b,r,c){
 const v=new T.Vector3(...a),end=new T.Vector3(...b),mid=v.clone().lerp(end,.5)
 const m=drum(g,...mid.toArray(),r,r,v.distanceTo(end)+.018,c,6)
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(v).normalize())
}
const dyed=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
function batch(g,combineColors=false){
 g.updateMatrixWorld(true)
 const parts=new Map(),inv=g.matrixWorld.clone().invert()
 g.traverse(m=>{
 if(!m.isMesh)return
 const a=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
 a.deleteAttribute('uv');a.applyMatrix4(inv.clone().multiply(m.matrixWorld))
 let mat=m.material
 if(combineColors&&!mat.map&&!mat.transparent&&!mat.vertexColors){
 const colors=new Float32Array(a.attributes.position.count*3)
 for(let k=0;k<colors.length;k+=3)mat.color.toArray(colors,k)
 a.setAttribute('color',new T.BufferAttribute(colors,3));mat=dyed
 }
 if(!parts.has(mat))parts.set(mat,[])
 parts.get(mat).push(a)
 })
 g.clear()
 for(const [mat,geos] of parts)g.add(new T.Mesh(mergeGeometries(geos),mat))
}
function roof(g,w,d,h,thatch=false){
 const top=thatch?'#a2723d':'#334447',light=thatch?'#d7a256':'#798583',dark=thatch?'#644c31':'#1e2a2a'
 // Hip roof swept along a lifted eave, with curved ribs and a tapered ridge.
 const ridge=w-d*.82
 for(let k=0;k<4;k++){
 const side=group(g);side.rotation.y=k*Math.PI/2
 const end=k%2===1,n=end?16:28
 function point(u,t){
 const x=u*((end?0:ridge)*(1-t)+(end?d:w)*t)
 const y=h+1.24*(1-t)**2+.41*t*t*u**4+.12*u**4
 return [x,y,(end?ridge:0)*(1-t)+(end?w:d)*t]
 }
 const verts=[]
 for(let j=0;j<=n;j++){
 const u=2*j/n-1,v=2*(j+1)/n-1
 for(let i=0;i<5;i++){
 const a=point(u,i/5),b=point(u,(i+1)/5)
 if(j<n)verts.push(...a,...b,...point(v,i/5),...b,...point(v,(i+1)/5),...point(v,i/5))
 rod(side,a,b,j===0?.085:.029,j===0?dark:light)
 }
 if(j===n)continue
 const a=point(u,1),b=point(v,1)
 rod(side,a,b,.095,dark)
 rod(side,[a[0],a[1]-.12,a[2]],[b[0],b[1]-.12,b[2]],.054,thatch?light:bone)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.computeVertexNormals()
 mesh(side,geo,top,0,0,0);snowCap(side,geo,.046)
 }
 for(let j=-10;j<10;j++){
 const p=i=>[i*ridge*.108,h+1.29+.16*(i/10)**4,0]
 rod(g,p(j),p(j+1),.115,dark)
 }
}
function lantern(g,x,y,z){
 drum(g,x,y,z,.195,.195,.44,'#d33d23')
 for(const s of [-1,1])drum(g,x,y+s*.255,z,.143,.143,.07,ink)
 drum(g,x,y-.4,z,.055,.018,.22,'#cf7934')
 drum(g,x,y+.46,z,.018,.018,.35,wood)
}
function gazebo(g){
 const at=(j,r,y)=>[Math.sin(j*Math.PI/4)*r,y,Math.cos(j*Math.PI/4)*r]
 drum(g,0,.27,0,2.1,2.22,.49,'#997552',8).rotation.y=Math.PI/8
 drum(g,0,.53,0,2.12,2.12,.13,'#d8ae7b',8).rotation.y=Math.PI/8
 for(let k=0;k<8;k++){
 const a=k-.5
 rod(g,at(a,1.83,.46),at(a,1.83,2.86),.1,red)
 rod(g,at(a,1.83,2.57),at(a+1,1.83,2.57),.115,jade)
 if(k!==0){
 for(const j of [.68,1.16])rod(g,at(a,1.84,j),at(a+1,1.84,j),.053,wood)
 for(let i=1;i<=7;i++){
 const x=at(a,1.84,.66).map((v,t)=>v+(at(a+1,1.84,.66)[t]-v)*i/8)
 rod(g,x,[x[0],1.16,x[2]],.029,wood)
 }
 }else for(const x of [-.72,.72])lantern(g,x,2.05,1.78)
 const p=(u,t)=>{
 const h=2.72+1.85*(1-t)**2+.35*(2*u-1)**2*t**3
 return at(a,t*2.92,h).map((v,j)=>v+(at(a+1,t*2.92,h)[j]-v)*u)
 }
 const vertices=[]
 for(let j=0;j<12;j++){
 const u=j/12,v=(j+1)/12
 for(let l=0;l<6;l++){
 const start=l/6,end=(l+1)/6
 vertices.push(...p(u,start),...p(u,end),...p(v,end),...p(u,start),...p(v,end),...p(v,start))
 rod(g,p(u,start),p(u,end),j===0?.083:.023,j===0?ink:'#83948b')
 }
 rod(g,p(u,1),p(v,1),.09,ink)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.computeVertexNormals();mesh(g,geo,'#405953',0,0,0);snowCap(g,geo,.042)
 }
 drum(g,0,4.65,0,.05,.17,.44,ink)
 for(const x of [-1.24,1.24]){
 const drumBox=group(g,x,1.1,1.6)
 drum(drumBox,0,0,0,.42,.42,.52,red).rotation.x=Math.PI/2
 drum(drumBox,0,0,.28,.37,.37,.035,bone).rotation.x=Math.PI/2
 box(g,x,.64,1.6,.89,.23,.62,wood)
 }
 box(g,0,1.56,-1.22,2.8,1.94,.06,bone)
 for(let i=0;i<3;i++)box(g,0,.1+i*.19,2.65-i*.33,1.64,.2,.37,'#b4a48a')
}
function hermitage(g){
 const pine='#584334',clay='#cead7e'
 box(g,0,.17,0,4.58,.34,3.55,'#847c68')
 box(g,0,1.34,-.42,4,2.04,2.29,clay)
 for(let k=-10;k<=10;k++)box(g,k*.21,.39,1.21,.2,.12,1.83,'#a27b51')
 for(const x of [-2,-.72,.72,2]){
 drum(g,x,1.51,1.76,.075,.108,2.27,pine)
 drum(g,x,.5,1.76,.145,.16,.21,'#aaa48f')
 box(g,x,1.44,.75,.12,2.08,.14,pine)
 }
 for(const x of [-1.36,0,1.36]){
 const door=x===0
 box(g,x,1.46,.79,1.18,door?1.94:1.16,.08,pine)
 box(g,x,1.53,.84,1.04,door?1.64:.99,.05,'#f6d99b')
 for(let j=-3;j<=3;j++)box(g,x+.13*j,1.53,.89,.026,door?1.66:1,.04,pine)
 for(let j=-1;j<=1;j++)box(g,x,1.53+j*.35,.89,1.07,.04,.04,pine)
 }
 for(let i=0;i<2;i++)box(g,0,.1+i*.16,2.54-i*.32,1.48,.2,.35,'#958972')
 box(g,0,2.43,1.74,4.64,.21,.23,pine)
 thatch(g,2.75,2.24,2.81)
 lantern(g,-1.76,1.94,1.93)
 for(const [x,z,r] of [[1.58,2.26,.32],[2.08,2.05,.235],[-1.8,2.18,.24]]){
 const jar=group(g,x,0,z);jar.scale.setScalar(r)
 cloth(jar,[[.63,0],[.98,.83],[.97,1.52],[.67,1.94],[.75,2.04]],'#583b2b')
 drum(jar,0,2.1,0,.59,.84,.2,'#352d25')
 }
}
function cascade(scene,props){
 const rand=random(562)
 function crag(x,z,w,h,d){
 const b=mesh(props,new T.DodecahedronGeometry(1,0),['#666f65','#7e8173','#81877c','#585f59'][rand()*4|0],x,h*.33,z)
 b.scale.set(w,h*.72,d);b.rotation.set(.14*rand(),rand()*.65,.21*rand()-.1)
 // Follow the rock facets so moss and snow sit flush on the ledges.
 const cap=[],p=b.geometry.attributes.position
 for(let i=0;i<p.count;i+=3){
 if(b.geometry.attributes.normal.getY(i)<.48)continue
 for(let j=i;j<i+3;j++)cap.push(p.getX(j),p.getY(j),p.getZ(j))
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(cap,3));geo.computeVertexNormals()
 for(const [color,dy] of [['#717951',.015],[snowColor,.042]]){
 const top=mesh(props,geo,color,x,h*.33+dy,z)
 top.scale.copy(b.scale);top.rotation.copy(b.rotation)
 }
 }
 for(const a of [[7.65,-8.8,1.12,2.65,1.22],[8.86,-9.48,1.58,3.74,1.2],[10.8,-9.81,1.66,4.76,1.18],[12.14,-9.36,1.34,3.86,1.31],[13.56,-9.66,1.28,3.45,1.1],[14.67,-8.98,1.32,4.34,1.43],[15.15,-7.69,1.35,2.6,1.25],[12.31,-7.9,.78,2.08,.83],[7.58,-6.81,.66,1.15,.76]])crag(...a)
 for(let j=0;j<16;j++){
 const t=j*Math.PI/10
 crag(13.12+1.67*Math.cos(t),-2.42+1.16*Math.sin(t),.27+rand()*.4,.2+rand()*.58,.45)
 }
 const drops=group(scene);drops.scale.set(sx,1,sz)
 const at=(u,t)=>[13.44+u-.16*t+u*.23*t,(3.6+.15*Math.sin(u*11))*(1-t*t)+.09,-9.13+t*2.14+.08*Math.sin(9*u)]
 for(let j=0;j<15;j++){
 const u=(j-7)*.074
 for(let k=0;k<14;k++)rod(props,at(u,k/14),at(u,(k+1)/14),.056,['#b7d5d1','#d7e7de','#91baba','#e5f2ec'][j%4])
 oval(props,13.26+u,.12,-6.96+rand()*.37,.21,.07+rand()*.14,.28,'#e6f3eb')
 oval(drops,0,0,0,.032,.24,.037,'#f9fffc')
 }
 scene.userData.flow=t=>drops.children.forEach((m,j)=>{
 const f=(t*.00076+j*.618)%1
 m.position.set(...at((j-7)*.074,f));m.position.z+=.077
 m.rotation.x=-Math.atan2(2.14,7.2*f)
 })
 scene.userData.flow(0)
}
function house(g,i){
 if(i===1)return hermitage(g)
 if(i===0)return gazebo(g)
 if(i===3)return forge(g)
 const studio=i===2
 const w=studio?2.25:2.92,d=1.58,h=2.87
 box(g,0,.17,0,2*w+.56,.34,d*2+.48,'#a3957d')
 box(g,0,.4,0,2*w+.32,.18,d*2+.47,wood)
 for(let j=0;j<18;j++)box(g,(j-8.5)*w/9,.51,0,w/9-.018,.06,d*2+.35,j%2?'#c99c69':'#c29a71')
 for(let j=0;j<3;j++)box(g,0,.09+j*.16,d+.78-j*.26,1.84,.18,.36,'#bdb098')
 for(const s of [-1,1]){
 for(const v of [-1,1]){
 drum(g,w*s,1.63,d*v,.095,.135,2.35,wood)
 drum(g,w*s,.67,d*v,.18,.19,.32,'#b3a590')
 for(let j=0;j<3;j++)box(g,w*s,h-.49+j*.13,d*v,.34+j*.15,.14,.36+j*.15,[wood,jade,red][j])
 }
 box(g,s*(w-.07),1.55,0,.12,2,d*2,bone)
 }
 box(g,0,1.6,-d,w*2,2.1,.16,bone)
 {
 const columns=studio?4:6
 for(let j=0;j<columns;j++){
 const a=(j+.5)*2*w/columns-w
 if(Math.abs(a)<1)continue
 const b=2*w/columns
 box(g,a,1.54,d,b,1.98,.09,'#f0dba9')
 for(let k=-2;k<=2;k++)box(g,a+k*b/5,1.63,d+.065,.024,1.73,.04,wood)
 for(let k=-3;k<=3;k++)box(g,a,1.63+k*.245,d+.068,b,.029,.06,wood)
 for(const s of [-1,1])box(g,a+s*b/2,1.53,d+.1,.088,2,.12,wood)
 }
 if(studio){
 box(g,.35,.73,2.16,2.83,.16,.98,wood)
 box(g,.35,.835,2.16,2.5,.03,.83,bone)
 for(let j=-4;j<=4;j++)box(g,.35+j*.22,.865,2.16+.21*Math.sin(j),.33,.022,.054,jade).rotation.y=-.65*Math.cos(j)
 for(const s of [-1,1])box(g,.35+s,.39,2.16,.13,.67,.7,wood)
 }else{
 if(i===4){
 // A celadon bottle between two moon jars, on dark wooden plinths.
 for(const side of [-1,0,1]){
 const base=group(g,side*1.79,0,side?2.08:1.38)
 box(base,0,.38,0,.86,.76,.77,'#503426')
 box(base,0,.79,0,.96,.085,.86,'#a27643')
 const vase=group(base,0,.84,0)
 cloth(vase,side?[[.2,0],[.21,.06],[.36,.2],[.415,.4],[.38,.58],[.19,.76],[.2,.83]]:[[.24,0],[.29,.11],[.25,.39],[.42,.85],[.39,1],[.14,1.17],[.135,1.28],[.18,1.32]],side?'#fff3dc':'#76ad99')
 drum(vase,0,side?.813:1.31,0,.145,.145,.01,ink)
 }
 }
 for(const s of [-1,1]){
 const x=s*2.54,z=2.44
 for(const [y,a,b,height,col] of [[.17,.28,.47,.34,'#968f7c'],[.7,.13,.19,.78,'#b7ae96'],[1.11,.31,.33,.12,'#837e70'],[1.36,.23,.23,.45,'#ffe19c'],[1.76,.07,.45,.38,'#69695e'],[2,.055,.12,.14,ink]])drum(g,x,y,z,a,b,height,col,6)
 }
 }
 }
 for(const s of [-1,1])lantern(g,s*(w-.31),h-.69,d+.46)
 for(let j=0;j<3;j++)box(g,0,h-.36+.135*j,0,w*2+.86,.14,d*2+.7,[wood,studio?'#ac7444':jade,red][j])
 for(let j=-6;j<=6;j++)box(g,j*w/6,h-.19,d+.5,.11,.15,.46,bone)
 if(studio)thatch(g,w+.77,d+.61,h);else roof(g,w+.81,d+.73,h)
}
function bridge(g){
 const p=group(g,-11.94,0,1.25);p.rotation.y=bridgeAngle
 const pt=(x,z,h)=>[x,.012+bridgeHeight(x)+h,z]
 for(let j=-9;j<=9;j++){
 const x=j*.26
 const pitch=Math.atan2(bridgeHeight(x+.13)-bridgeHeight(x-.13),.26)
 box(p,...pt(x,0,0),.256/Math.cos(pitch),.15,1.82,'#946037').rotation.z=pitch
 if(j%3===0)for(const s of [-1,1]){
 box(p,...pt(x,.86*s,.42),.12,.98,.12,wood)
 if(j<9)for(const y of [.44,.81])for(let k=0;k<3;k++)rod(p,pt(x+k*.26,.86*s,y),pt(x+(k+1)*.26,.86*s,y),.06,red)
 }
 }
}
function texture(canvas){
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;return t
}
export function build(scene){
 const sun=new T.DirectionalLight('#fff2db',1.85);sun.position.set(-4,8,4)
 const ambient=new T.HemisphereLight('#fffdfa','#eee4cf',1.87)
 scene.add(sun,ambient)
 const floor=new T.Mesh(new T.PlaneGeometry(51.2,51.2),new T.MeshBasicMaterial({map:texture(ground(originalSites,trees)),transparent:true,depthWrite:false}))
 floor.scale.set(sx,sz,1);floor.rotation.x=-Math.PI/2;floor.renderOrder=-5;scene.add(floor)
 const props=group(scene),r=random(79)
 bridge(props);cascade(scene,props)
 const foliage=[],plain=floor.material.map.image
 let snowfield,wasWinter=false
 for(const [i,[x,z,s]] of trees.entries()){
 const autumn=[0,5,8,10,14,19,23,28].includes(i)
 const m=new T.Sprite(new T.SpriteMaterial({map:texture(tree(i*547+917,autumn)),depthWrite:false,alphaTest:.04}))
 foliage.push({m,seed:i*547+917,autumn,snow:false})
 m.scale.set(s*1.18,s*1.24,1);m.center.set(.5,.02);m.position.set(x*sx,.025,z*sz);scene.add(m)
 for(let j=0;j<10;j++){
 const radius=.18+r()*.41,px=x+r()*2-1,pz=z+r()*1.3-.6,height=.35+r()*.67,turn=r()*6
 if(onRoad(px,pz,radius))continue
 const stone=mesh(props,new T.DodecahedronGeometry(radius,0),['#6d7669','#93917c','#a49f89','#737868'][j%4],px,.07,pz)
 stone.scale.y=height;stone.rotation.y=turn
 }
 }
 for(const [x,z] of [[-3.32,.86],[3.34,-.36]]){
 drum(props,x,.82,z,.067,.093,1.65,wood)
 for(const s of [-1,1])box(props,x,.99+s*.22,z,1.03,.32,.1,s===1?red:jade).rotation.y=s*.6
 }
 scene.userData.season=(index,slot)=>{
 const winter=index===3
 if(slot===0){
 materials.get(snowColor).visible=winter
 window.dispatchEvent(new CustomEvent('village-season',{detail:index}))
 if(winter!==wasWinter){
 wasWinter=winter
 if(winter&&!snowfield)snowfield=ground(originalSites,trees,true)
 floor.material.map.image=winter?snowfield:plain
 floor.material.map.needsUpdate=true
 }
 floor.material.color.set(['#fff9f4','#efffe8','#fff2da','#edf6ff'][index])
 const light=seasons[index],elevation=T.MathUtils.degToRad(light.alt)
 sun.position.set(.94*Math.cos(elevation),Math.sin(elevation),-.341*Math.cos(elevation)).normalize().multiplyScalar(10)
 sun.color.set(light.light);sun.intensity=light.power
 ambient.groundColor.set(light.bounce)
 ambient.intensity=2.01-.15*Math.sin(elevation)
 }
 const item=foliage[slot]
 if(!item)return false
 if(!item.autumn&&item.snow===winter)return true
 item.snow=winter
 const tex=item.m.material.map
 tex.image=tree(item.seed,item.autumn,index);tex.needsUpdate=true
 return true
 }
 stones.length=0;walls(props)
 const cottages=[],outskirts=group(scene);outskirts.scale.set(sx,1,sz);scene.userData.cottages=cottages
 for(const [x,z,a,size] of [[-11,-9,.34,.48],[-8.3,-10,.19,.36],[13.65,6.55,-.6,.44],[-14.8,5,.57,.37]]){
 const hut=group(outskirts,x,0,z);cottages.push(hut);hut.rotation.y=a;hut.scale.setScalar(size)
 box(hut,0,1,0,4,2.1,2.8,bone)
 for(const dx of [-1.94,-.52,.52,1.94])box(hut,dx,1,1.44,.14,2.1,.16,wood)
 box(hut,0,.82,1.43,.94,1.67,.1,'#836047')
 thatch(hut,2.57,1.87,2.12)
 batch(hut)
 }
 batch(props);materials.get(snowColor).visible=false;props.scale.set(sx,1,sz)
 return sites.map(([x,z,y],i)=>{
 const g=group(scene,x,0,z);g.rotation.y=angles[i];if(i===1)g.scale.setScalar(hutScale)
 const base=drum(g,0,y/2,0,i===0?2.6:3.36,i===0?2.97:3.77,y,'#afa58b',13);base.scale.z=.76
 house(group(g,0,y,0),i);batch(g);g.userData.zone=i;return g
 })
}
// The two playable characters share a stride measured in world units.
export function guestRig(root,body,head,hem,ornament,lady){
 const shirt=lady?'#fff0ab':'#31586a',cuff=lady?'#297771':bone,skin=lady?'#f4c9a6':'#e7b384'
 const joints=[],base=body.position.y,hipY=lady ? .779:.724,length=lady ? .351:.324
 for(const side of [-1,1]){
 const hip=group(root,.137*side,hipY,0)
 const thigh=group(hip)
 drum(thigh,0,-length/2,0,.12,.104,length+.022,bone)
 const knee=group(hip,0,-length,0),shin=group(knee)
 oval(shin,0,0,0,.106,.101,.105,bone)
 drum(shin,0,-length/2,0,.106,.076,length,bone)
 drum(shin,0,-length+.09,0,.089,.091,.035,'#c9baa1')
 const ankle=group(knee,0,-length,0)
 oval(ankle,0,0,.047,.112,.087,.185,lady?'#972f41':ink)
 oval(ankle,0,-.042,.046,.115,.046,.19,'#29282a')
 oval(ankle,0,.021,.186,.081,.053,.066,lady?'#efbd69':'#39535a')
 const shoulder=group(body,(lady ? .318:.286)*side,lady ? .561:1.168,0),sleeve=group(shoulder)
 cloth(sleeve,[[.025,.102],[.115,.066],[.145,-.075],[.15,-.254],[.135,-.31]],shirt)
 const elbow=group(shoulder,0,-.255,0)
 oval(elbow,0,-.012,0,.145,.114,.142,shirt)
 cloth(elbow,[[.14,.01],[.153,-.09],[.186,-.213],[.178,-.24]],shirt)
 drum(elbow,0,-.222,0,.19,.184,.079,cuff,28)
 drum(elbow,0,-.177,0,.189,.189,.018,'#d6a55c',24)
 if(lady){
 drum(elbow,0,-.146,0,.18,.184,.041,'#c1545e',24)
 drum(elbow,0,-.12,0,.174,.18,.015,'#fff1cf',24)
 drum(elbow,0,-.255,0,.188,.187,.022,'#f8e5b7',24)
 }
 oval(elbow,0,-.293,.014,.085,.115,.09,skin)
 oval(elbow,-side*.063,-.274,.068,.04,.063,.046,skin)
 for(const part of [thigh,shin,ankle,sleeve,elbow])batch(part)
 joints.push({side,hip,knee,ankle,shoulder,elbow})
 }
 root.scale.setScalar(lady?1.29:1.23)
 const rig={root,setPose(mode,phase,weight=1,turn=0,time=0){
 const gait=mode==='walk'?weight:0,swing=Math.sin(phase)*gait
 const breath=Math.sin(time*2.32)*(1-gait)
 const bob=-.036*gait*Math.cos(phase*2)
 body.position.set(.034*swing,base+bob+.009*breath,0)
 body.rotation.set(.045*gait,-.094*swing,-.026*swing-turn*.042)
 head.rotation.set((lady ? -.105 : 0)-.028*gait+.01*breath,.071*swing+.19*turn,.018*swing)
 hem.rotation.set(-.046*gait,.12*swing,.045*Math.sin(phase-.45)*gait)
 ornament.rotation.set(.07*gait*Math.cos(phase*2),0,.14*Math.sin(phase-.72)*gait-.08*turn)
 for(const {side,hip,knee,ankle,shoulder,elbow} of joints){
 const t=(phase/(2*Math.PI)+(side>0 ? .5:0))%1
 // Plant for half a cycle, then lift and bring the free foot forward.
 const u=Math.max(0,t*2-1),lift=Math.sin(Math.PI*u)**2
 const travel=t<.5 ? .5-2*t:u*u*(3-2*u)-.5
 const z=travel*(lady ? .70:.77)*gait
 // Keep the sole on the ground while the planted foot travels behind the hip.
 const height=Math.min(hipY+bob,.088+Math.sqrt((2*length-.008)**2-z*z))
 const down=height-.088-.132*lift*gait
 const bend=Math.acos(Math.min(1,Math.hypot(down,z)/(2*length)))
 hip.position.y=height
 hip.rotation.x=-Math.atan2(z,down)-bend
 knee.rotation.x=2*bend
 ankle.rotation.x=-hip.rotation.x-knee.rotation.x+.28*lift*gait
 shoulder.rotation.set(.06+z*.89,0,side*((lady ? .27:.19)+.04*gait))
 elbow.rotation.x=-(lady ? .34:.19)-.115*gait-.17*Math.abs(z)
 }
 }}
 rig.setPose('stand',0)
 return rig
}
export function scholar(){
 const root=new T.Group(),body=group(root),head=group(body,0,1.32,0),portrait=group(head,0,-1.32,0)
 const hem=group(body,0,.98,0),robe=group(hem,0,-.98,0)
 const ornament=group(body,.19,.958,.311),pendant=group(ornament,-.19,-.958,-.311)
 const shadow=new T.Mesh(new T.CircleGeometry(.46,24),new T.MeshBasicMaterial({color:0x252533,transparent:true,opacity:.2,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.014;root.add(shadow)
 const coat=group(body)
 cloth(robe,[[0,.38],[.436,.39],[.44,.46],[.358,.73],[.307,.97]],'#31586a',.91)
 // The collar is woven into the jacket UVs. Its edges cannot lift off the chest.
 const upper=new T.LatheGeometry([[.307,.947],[.323,1.15],[.26,1.29],[.14,1.34]].map(([r,y])=>new T.Vector2(r,y)),48)
 const uv=upper.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setY(i,(upper.attributes.position.getY(i)-.947)/.393)
 const clothMap=document.createElement('canvas')
 clothMap.width=1024;clothMap.height=256
 const ctx=clothMap.getContext('2d')
 ctx.fillStyle='#31586a';ctx.fillRect(0,0,1024,256)
 // Lathe seam faces forward. Draw both sides of the overlap across it.
 for(const x of [0,1024])for(const sign of [-1,1]){
 ctx.beginPath();ctx.moveTo(x+sign*222,-12)
 ctx.bezierCurveTo(x+sign*116,33,x+sign*68,119,x-sign*32,225)
 for(const [width,color] of [[44,'#223f50'],[35,'#f6e9cb'],[25,'#fff7e3']]){
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
 }
 }
 ctx.fillStyle='#f6e9cb';ctx.fillRect(175,0,674,7)
 const woven=new T.CanvasTexture(clothMap);woven.colorSpace=T.SRGBColorSpace;woven.wrapS=T.RepeatWrapping
 const jacket=new T.Mesh(upper,new T.MeshLambertMaterial({map:woven,side:T.DoubleSide}))
 jacket.scale.z=.91;body.add(jacket)
 drum(robe,0,.433,0,.436,.44,.04,'#203d54',24).scale.z=.91
 drum(coat,0,.97,0,.324,.34,.11,ink,20)
 for(const s of [-1,1]){
 rod(portrait,[s*.36,1.84,0],[s*.244,1.334,.18],.012,ink)
 rod(portrait,[s*.244,1.334,.18],[s*.111,1.271,.171],.009,'#44362b')
 for(let j=0;j<4;j++)oval(portrait,s*(.244+j*.021),1.35+j*.085,.18-j*.03,.029,.039,.029,j%2?'#683c27':'#b77d48')
 }
 const animateFace=portraitRig(head,false)
 drum(coat,0,1.355,0,.137,.152,.165,'#e7b384')
 for(const s of [-1,1]){
 oval(portrait,s*.302,1.575,0,.046,.069,.051,'#ebb28d')
 oval(portrait,s*.315,1.568,.036,.025,.042,.015,'#cf896b')
 }
 cloth(portrait,[[0,1.84],[.59,1.868],[.602,1.902],[.53,1.893],[.3,1.917],[.28,2.01],[.218,2.268],[0,2.277]],'#1c2728')
 drum(portrait,0,1.955,0,.301,.301,.073,'#6c4938',28)
 oval(coat,.16,.949,.302,.074,.077,.028,'#c8a463')
 for(const s of [-1,1]){
 rod(robe,[s*.031,1.012,.339],[s*.17,.42,.363],.018,'#bf995f')
 }
 for(let j=0;j<12;j++){
 const a=j*Math.PI/6
 oval(coat,.329*Math.sin(a),.975,.329*Math.cos(a),.042,.046,.041,'#ce9d51')
 }
 rod(pendant,[.19,.958,.311],[.25,.65,.333],.022,'#cfb271')
 oval(pendant,.245,.718,.342,.075,.085,.036,'#72ae96')
 for(let j=0;j<4;j++)rod(pendant,[.25,.659,.336],[.21+j*.026,.495,.337],.015,'#a84638')
 const brim=new T.Mesh(new T.TorusGeometry(.597,.015,6,40),new T.MeshLambertMaterial({color:'#b9904e'}))
 brim.rotation.x=Math.PI/2;brim.position.y=1.893;portrait.add(brim)
 for(let j=0;j<16;j++){
 const a=j*Math.PI/8
 rod(robe,[.314*Math.sin(a),.941,.284*Math.cos(a)],[.438*Math.sin(a),.453,.401*Math.cos(a)],.009,j%2?'#416a78':'#25485c')
 }
 drum(robe,0,.467,0,.441,.441,.014,'#ccaa68',32).scale.z=.91
 drum(portrait,0,1.994,0,.284,.286,.013,'#d2a356',32)
 for(const side of [-1,1]){
 oval(portrait,.294*side,1.645,.064,.036,.099,.055,'#241e20')
 for(let j=0;j<5;j++)oval(portrait,side*(.255+j*.018),1.375+j*.091,.186-j*.03,.022,.022,.022,j%2?'#c19356':'#76ae9b')
 }
 batch(robe);batch(coat);batch(portrait);batch(pendant)
 const rig=guestRig(root,body,head,hem,ornament,false)
 const pose=rig.setPose
 rig.setPose=(mode,phase,weight,turn,time=0)=>{pose(mode,phase,weight,turn,time);animateFace(time)}
 return rig
}
function thatch(g,w,d,h){
 const r=random(233),segments=48
 const p=(i,t)=>{
 const a=i*2*Math.PI/segments,curve=x=>Math.sign(x)*Math.abs(x)**.62
 return [w*curve(Math.cos(a))*(1-.52*t*t),h-.23+1.48*Math.sin(t*1.57),d*curve(Math.sin(a))*(1-t*t)]
 }
 for(let i=0;i<segments;i++){
 const v=[]
 for(let j=0;j<6;j++){
 const a=p(i,j/6),b=p(i+1,j/6),c=p(i,(j+1)/6),e=p(i+1,(j+1)/6)
 v.push(...a,...b,...c,...b,...c,...e)
 if(i%4===0)rod(g,a,c,.036,'#79532f')
 if(j===1||j===3)rod(g,a,b,.031,'#84582b')
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.computeVertexNormals()
 snowCap(g,geo,.062)
 mesh(g,geo,['#c09550','#cfa25e','#d3a762','#be904b'][r()*4|0],0,0,0)
 rod(g,p(i,0),p(i+1,0),.14,'#9e723b')
 for(let k=0;k<3;k++){
 const a=p(i+k/3,0);rod(g,a,[a[0]*1.015,a[1]-.15-r()*.14,a[2]*1.015],.034,'#c69754')
 }
 }
 rod(g,p(0,1),p(24,1),.105,'#ac793a')
}
function forge(g){
 const beam='#513827',iron='#303336'
 for(const x of [-2.1,2.1])for(const z of [-1.53,1.18]){
 box(g,x,1.34,z,.19,2.65,.19,beam)
 box(g,x,.22,z,.38,.42,.38,'#897e71')
 rod(g,[x,1.71,z],[x*.64,2.49,z],.096,beam)
 }
 box(g,0,2.48,1.2,4.92,.22,.22,beam)
 for(let i=0;i<19;i++)box(g,i*.231-2.08,1.3,-1.53,.222,2.55,.12,i%2?wood:beam)
 for(const s of [-1,1]){
 for(let j=-10;j<=10;j++){
 box(g,j*.257,2.97,-.24+s*.94,.254,.15,2.12,['#55443a','#665242','#5b493d'][(j+10)%3]).rotation.x=s*.43
 }
 for(let j=-10;j<=10;j++){
 box(g,j*.257,3.113,-.24+s*(.92+.025*Math.sin(j)),.259,.105,2.02+.06*Math.cos(j*4),snowColor).rotation.x=s*.43
 }
 for(const j of [.45,1.36])box(g,0,3.51-j*.455,-.24+s*j,5.48,.105,.11,beam)
 }
 box(g,0,3.49,-.24,5.55,.24,.21,iron)
 for(let j=0;j<15;j++){
 const w=.94-j*.022
 box(g,1.36,.16+j*.308,-.77,w,.31,w,j%2?'#63574c':'#78695b')
 }
 box(g,1.36,4.78,-.77,.88,.21,.88,iron)
 box(g,1.36,4.9,-.77,.52,.05,.52,'#1e1915')
 // Hearth, iron tools, quenching tub and a stack of firewood.
 const hearth=group(g,.82,0,1.19)
 for(let j=0;j<3;j++)drum(hearth,0,.14+j*.26,0,.84,.88,.27,j%2?'#6d6053':'#8a7964',9)
 drum(hearth,0,.81,0,.71,.71,.08,'#b93718')
 for(let j=0;j<12;j++){
 const a=j*2.4
 const flame=drum(hearth,.38*Math.cos(a),1.05,.41*Math.sin(a),.013,.197,.61+.45*Math.cos(3*a),j%2?'#ff7b17':'#ffd249',6)
 flame.rotation.z=.3*Math.sin(a)
 }
 drum(hearth,0,1.17,.06,.04,.33,1.38,'#ff9c20')
 drum(g,-.92,.51,1.88,.42,.54,1.02,'#876047')
 box(g,-.92,1.11,1.88,.82,.22,.56,iron)
 box(g,-.92,1.32,1.88,.55,.33,.42,iron)
 box(g,-.92,1.55,1.88,1.24,.18,.53,iron)
 box(g,-.92,1.67,1.88,.61,.055,.16,'#ff8c28')
 drum(g,-2.84,.38,1.97,.48,.42,.74,'#735237')
 drum(g,-2.84,.76,1.97,.403,.403,.025,'#79a49c')
 for(let i=0;i<5;i++)for(let j=0;j<4-i;j++)rod(g,[2.37, .17+i*.28,.25+j*.32],[2.37,.17+i*.28,1.58+j*.32],.146,'#895b34')
}
export const stones=[]
function walls(g){
 const r=random(112)
 const curves=[
 [[-10.4,-1.3],[-10.2,-4.75],[-8,-6.46],[-5.5,-6.63],[-4.1,-5.83]],
 [[-2.22,-9.9],[-1.98,-7.5],[-.91,-5.91],[.08,-5.62]],
 [[4.93,-7.8],[5.24,-8.78],[5,-9.62]],
 [[-9.75,3.55],[-7.41,3.13],[-5.35,3.63],[-4.35,4.16]],
 [[-2.1,6.14],[-1.28,7.57],[-1.72,9.22],[-3,10.36]],
 [[4.88,1],[6.48,.06],[8.22,-.12],[9.68,.56],[10.52,1.72]],
 [[7.64,8.73],[9.24,8.53],[10.37,7.95]],
 [[-10,1.95],[-8.68,2.13],[-7.04,1.62]]
 ]
 for(const pts of curves){
 const curve=new T.CatmullRomCurve3(pts.map(([x,z])=>new T.Vector3(x,0,z)))
 const n=Math.ceil(curve.getLength()/.49)
 for(let j=0;j<n;j++){
 const a=curve.getPointAt(j/n),b=curve.getPointAt((j+1)/n),p=a.clone().lerp(b,.5)
 if(onRoad(p.x,p.z,.47))continue
 const angle=Math.atan2(a.z-b.z,b.x-a.x)
 stones.push([p.x*sx,p.z*sz])
 box(g,p.x,.32,p.z,.52,.63,.37,'#716a59').rotation.y=angle
 for(let row=0;row<3;row++){
 const t=Math.min(1,(j+.5+(row%2)*.38)/n),m=curve.getPointAt(t)
 const rock=mesh(g,new T.DodecahedronGeometry(1,0),['#a89e87','#938976','#bdb29b','#8a877a','#ada794'][r()*5|0],m.x,.13+.227*row,m.z)
 rock.scale.set(.335,.16+r()*.055,.27+r()*.08);rock.rotation.set(r()*.19,angle,r()*.22)
 }
 box(g,p.x,.745+r()*.03,p.z,.504,.124,.54,j%3?'#716f60':'#827e6c').rotation.y=angle
 box(g,p.x,.851+.016*Math.sin(j),p.z,.53,.116,.56,snowColor).rotation.y=angle
 if(r()<.4)drum(g,p.x,.84,p.z,.075,.114,.07,'#737e51',6)
 }
 }
}

