import {cue} from './sound.js?v=ca5c757908fe'
import {portraitRig} from './portrait.js?v=ca5c757908fe'
import * as T from 'three'
import {guestRig,box,group,drum,batch,sites,oval,cloth,rod} from './world.js?v=ca5c757908fe'
import {guides} from './guides.js?v=ca5c757908fe'
const ink='#302722',ivory='#ffe7b9'
export function youngLady(){return person(6)}
function ladyFace(head,style){
 const resident=style!=='lady',animate=portraitRig(head,style,resident),details=group(head,0,.282,0),hair='#332226'
 for(const s of [-1,1]){
 oval(details,s*.319,-.064,.002,.051,.074,.051,'#f7bc9c')
 oval(details,s*.337,-.066,.038,.023,.04,.012,'#e69480')
 if(!resident){
 oval(details,s*.327,-.126,.038,.02,.026,.021,'#d49d46')
 oval(details,s*.327,-.157,.037,.023,.029,.023,'#fff1cd')
 }
 oval(details,s*.308,.072,.105,.052,.141,.079,hair).rotation.z=s*.17
 }
 // Swept locks follow the forehead and taper towards the ears.
 for(const s of [-1,1]){
 const geo=new T.SphereGeometry(1,36,28),q=geo.attributes.position
 for(let i=0;i<q.count;i++){
 const t=(q.getX(i)+1)/2
 const x=.045+s*t*(s===1 ? .317 : .405)-s*.042*(1-t)
 const y=.254-.183*t*t+.069*Math.sin(t*Math.PI)
 const z=.222-.158*t*t+.014*Math.sin(Math.PI*t)
 q.setXYZ(i,x,y+q.getY(i)*.113,z+q.getZ(i)*.102)
 }
 geo.computeVertexNormals()
 details.add(new T.Mesh(geo,new T.MeshLambertMaterial({color:hair,side:T.DoubleSide})))
 }
 batch(details,resident)
 return animate
}
function dochaebi(){
 const root=new T.Group(),body=group(root,0,.74,0),torso=group(body),arms=[],legs=[]
 const hair='#30221e',skin='#c68150',light='#d9955f',shirt='#61725b',belt='#b03923',pants='#544339'
 // Each split hem is a continuous strip with an irregular lower edge.
 function fray(parent,x,y,z,radius,depth,color,count){
 const geo=new T.BufferGeometry(),v=[]
 const point=(i,top)=>{
 const a=i*Math.PI/count,r=radius*(top ? .91:1)
 return [x+Math.sin(a)*r,y+(top ? .087:i%2?-.021:-.062-.064*Math.sin(i*13.32)**2),z+Math.cos(a)*r*depth]
 }
 for(let i=0;i<count*2;i++)v.push(...point(i,0),...point(i,1),...point(i+1,1),...point(i,0),...point(i+1,1),...point(i+1,0))
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.computeVertexNormals()
 parent.add(new T.Mesh(geo,new T.MeshLambertMaterial({color,side:T.DoubleSide})))
 }
 for(const s of [-1,1]){
 const leg=group(root,.222*s,.73,0);legs.push(leg)
 cloth(leg,[[.17,0],[.211,-.12],[.197,-.245],[.16,-.377],[.121,-.42]],pants)
 oval(leg,0,-.448,0,.125,.188,.131,skin)
 drum(leg,0,-.528,0,.125,.11,.095,'#d4b681')
 oval(leg,0,-.642,.044,.159,.097,.223,hair)
 oval(leg,0,-.627,.165,.145,.056,.12,'#b58a53')
 if(s===-1)drum(leg,0,-.204,0,.211,.215,.108,belt,20).rotation.z=-.18
 batch(leg,true)
 const arm=group(body,s*.52,.535,0);arms.push(arm)
 arm.rotation.z=s*.22
 oval(arm,0,-.031,0,.227,.221,.217,skin)
 oval(arm,0,-.19,.042,.197,.224,.197,light)
 oval(arm,0,-.184,-.078,.186,.219,.146,skin)
 oval(arm,0,-.403,.096,.169,.215,.173,skin).rotation.x=-.27
 drum(arm,0,-.535,.14,.147,.141,.09,'#d9b887',20).rotation.x=-.27
 oval(arm,0,-.64,.177,.148,.141,.15,light)
 oval(arm,-s*.088,-.605,.27,.076,.074,.087,skin)
 oval(arm,0,.047,-.008,.236,.185,.231,shirt)
 fray(arm,0,.025,0,.244,1,shirt,11)
 batch(arm,true)
 }
 cloth(torso,[[0,-.031],[.464,-.027],[.429,.16],[.49,.318],[.58,.52],[.497,.621],[.256,.717],[.16,.714]],shirt,.74)
 fray(torso,0,-.017,0,.48,.76,shirt,18)
 drum(torso,0,.096,0,.459,.472,.147,belt,28).scale.z=.79
 for(const y of [.052,.146])drum(torso,0,y,0,.468,.47,.018,'#d05f35',28).scale.z=.79
 oval(torso,-.269,.1,.31,.105,.075,.06,'#84271a')
 box(torso,-.288,-.042,.351,.118,.29,.062,belt).rotation.z=-.16
 rod(torso,[-.307,-.14,.329],[-.31,-.217,.181],.054,belt)
 for(const s of [-1,1]){
 const lapel=[[.218*s,.674,.235],[.185*s,.603,.367],[.121*s,.519,.427],[.035*s,.359,.389],[-.09*s,.209,.344]]
 for(let k=1;k<lapel.length;k++)rod(torso,lapel[k-1],lapel[k],.038,'#e0c99b')

 }
 const patch=group(torso,.285,.32,.315);patch.rotation.y=.47;patch.rotation.z=-.18
 box(patch,0,0,0,.177,.138,.017,'#94714b')
 for(const x of [-.06,0,.06])box(patch,x,.067,.012,.011,.045,.012,'#dfc391')
 drum(torso,0,.723,.015,.214,.251,.19,skin)

 const club=group(torso,.425,.662,-.441)
 club.rotation.z=2.21;club.rotation.x=.075;club.scale.setScalar(1.19)
 cloth(club,[[0,-.255],[.076,-.244],[.078,-.195],[.056,-.166],[.06,.24],[.12,.48],[.151,.81],[.153,.951],[.131,1.025],[.08,1.06],[0,1.073]],'#90522d')
 for(const y of [-.168,.177,.226])drum(club,0,y,0,.073,.073,.035,'#512e20')
 for(let j=0;j<9;j++){
 const a=j*2*Math.PI/9,point=(r,h)=>[Math.sin(a)*r,h,Math.cos(a)*r]
 rod(club,point(.12,.49),point(.153,.825),.006,j%2?'#b77942':'#714020')
 rod(club,point(.153,.825),point(.152,.948),.006,j%2?'#b77942':'#714020')
 }
 
 for(const h of [.34,.74])drum(club,0,h,0,h===.34 ? .098:.151,h===.34 ? .092:.15,.048,'#513324')
 for(const side of [-1,1]){
 rod(torso,[side*.355,.67,-.174],[side*.27,.5,-.43],.034,'#493523')
 rod(torso,[side*.27,.5,-.43],[side*.235,.14,-.36],.037,'#493523')
 }
 const head=group(body,0,.728,.018)
 head.scale.set(1.31,1.17,1.19)
 portraitRig(head,'dochaebi',true)
 const locks=group(head,0,.298,0)
 for(const s of [-1,1]){
 oval(locks,s*.301,-.044,.002,.056,.068,.049,light)
 oval(locks,s*.316,-.048,.036,.026,.038,.014,'#b97551')
 oval(locks,s*.292,.055,.078,.044,.099,.066,'#2b2020').rotation.z=-s*.24
 }
 // Curved, tapering locks overlap the hairline in two staggered rows.
 function lock(start,mid,end,radius,col){
 const line=new T.QuadraticBezierCurve3(...[start,mid,end].map(v=>new T.Vector3(...v)))
 const pts=[],faces=[]
 for(let i=0;i<=10;i++){
 const t=i/10,centre=line.getPoint(t),axis=line.getTangent(t)
 const across=new T.Vector3(0,0,1).cross(axis).normalize(),depth=axis.clone().cross(across)
 const r=radius*(.77+.35*Math.sin(t*Math.PI))*Math.pow(1-t,.62)
 for(let k=0;k<=12;k++){
 const angle=2*Math.PI*k/12
 pts.push(...centre.clone().addScaledVector(across,r*Math.cos(angle)).addScaledVector(depth,.84*r*Math.sin(angle)).toArray())
 const n=i*13+k
 if(i<10&&k<12)faces.push(n,n+1,n+13,n+1,n+14,n+13)
 }
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(pts,3));geom.setIndex(faces);geom.computeVertexNormals()
 locks.add(new T.Mesh(geom,new T.MeshLambertMaterial({color:col,side:T.DoubleSide})))
 }
 for(let j=-3;j<=3;j++){
 const x=j*.081,y=.16-.057*Math.abs(j)/3,z=.236-.015*j*j
 lock([x,y,z],[x+.03,.34-.012*j*j,z+.074],[x*1.37+.12,.477-.017*j*j+.047*Math.sin(j*4),z-.081],.109,j%2?'#352526':'#2a1f20')
 }
 for(let j=-2;j<=2;j++)lock([j*.108,.21,-.076],[j*.142,.39,-.09],[j*.154+.091,.49-.029*j*j,-.222],.142,'#2d2122')
 batch(locks,true)
 batch(torso,true)
 const shadow=new T.Mesh(new T.CircleGeometry(.59,24),new T.MeshBasicMaterial({color:0x382819,transparent:true,opacity:.22,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.014;root.add(shadow)
 root.scale.set(1.065,.95,1.065)
 return {root,body,arms,legs,head}
}

function carrier(torso){
 const wood='#754323',rope='#d6ac68',iron='#42474a'
 for(const s of [-1,1]){
 rod(torso,[s*.34,-.35,-.49],[s*.173,.87,-.386],.047,wood)
 rod(torso,[s*.307,-.16,-.473],[s*.31,.024,-.745],.043,wood)
 rod(torso,[s*.21,.63,-.406],[s*.249,.621,.164],.033,'#53321e')
 rod(torso,[s*.249,.621,.164],[s*.282,.241,.185],.033,'#53321e')
 rod(torso,[s*.282,.241,.185],[s*.286,.104,-.453],.033,'#53321e')
 const tool=group(torso,s*.46,.971,-.572)
 tool.rotation.z=-s*.56
 drum(tool,0,-.649,0,.039,.047,1.49,'#975327',18)
 for(let j=0;j<5;j++)drum(tool,0,-1.17+j*.049,0,.049,.049,.022,rope)
 if(s<0){
 const blade=new T.Shape()
 blade.moveTo(.084,.073);blade.lineTo(-.114,.076);blade.lineTo(-.253,.133)
 blade.quadraticCurveTo(-.319,-.011,-.253,-.174);blade.lineTo(-.097,-.073);blade.lineTo(.084,-.073);blade.closePath()
 const axe=new T.Mesh(new T.ExtrudeGeometry(blade,{depth:.091,bevelSegments:2,bevelThickness:.014,bevelSize:.012}),new T.MeshLambertMaterial({color:iron}))
 axe.position.z=-.046;tool.add(axe)
 }else{
 box(tool,0,0,0,.371,.159,.157,iron)
 for(const end of [-1,1])box(tool,end*.173,0,0,.045,.176,.174,'#727878')
 }
 }
 for(const y of [-.112,.247,.579]){
 const w=.291-y*.136,z=-.46+y*.085
 rod(torso,[-w-.077,y,z],[w+.077,y,z],.034,wood)
 for(const s of [-1,1])for(let k=-1;k<=1;k++)drum(torso,s*w,y+.028*k,z,.059,.059,.024,rope)
 }
 for(const y of [.22,.27])rod(torso,[-.28,y,-.625],[.28,y,-.625],.019,rope)
}
// Fixed upper arm, forearm at contact, forearm lift and wrist angle, in radians.
const hammer={upper:-Math.PI/4,down:-Math.PI/4,lift:-Math.PI/4,hit:.78,beat:2.4}
function swing(c){
 if(c<.52)return T.MathUtils.smoothstep(c,0,.52)
 if(c<.62)return 1
 if(c<hammer.hit)return 1-((c-.62)/(hammer.hit-.62))**2
 return c<.88?.05*Math.sin(Math.PI*(c-hammer.hit)/(.88-hammer.hit)):0
}
// Upper left arm of the village guide, still while he cradles his book.
const bookHold=[-.35,0,0]
// Off-centre towards the holding arm, turned with the chest and tilted along the forearm.
const bookAt=[-.075,.455,.405],bookTurn=[-.14,-.24,-.36]
function painterSkirt(skirt){
 const stops=[[-.582,.514],[-.52,.52],[-.27,.465],[.091,.353]]
 const at=(a,y,lift=.012)=>{
 const j=Math.max(1,stops.findIndex(([h])=>y<=h)),[h,r]=stops[j-1],[end,v]=stops[j]
 const d=r+(v-r)*(y-h)/(end-h)+lift
 return [Math.sin(a)*d,y,Math.cos(a)*d*.9]
 }
 const panel=(a0,a1,y0,y1,color,lift)=>{
 const v=[],n=18,m=8,point=(j,k)=>at(a0+(a1-a0)*j/n,y0+(y1-y0)*k/m,lift)
 for(let j=0;j<n;j++)for(let k=0;k<m;k++)v.push(...point(j,k),...point(j+1,k),...point(j+1,k+1),...point(j,k),...point(j+1,k+1),...point(j,k+1))
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.computeVertexNormals()
 skirt.add(new T.Mesh(geo,new T.MeshLambertMaterial({color,side:T.DoubleSide})))
 }
 for(let k=0;k<16;k++){
 const a=k*Math.PI/8
 rod(skirt,at(a,.0,-.004),at(a,-.5,-.004),.011,'#a3b3c1')
 }
 panel(-Math.PI,Math.PI,-.57,-.525,'#e9dcc0',.008)
 // Plum blossoms painted along the hem.
 for(const c of [0,1.25,2.5,-2.5,-1.25]){
 rod(skirt,at(c-.22,-.49),at(c,-.4),.009,'#3b3036')
 rod(skirt,at(c,-.4),at(c+.17,-.3),.007,'#3b3036')
 for(const [da,y] of [[-.13,-.43],[.03,-.36],[.17,-.29]]){
 const flower=group(skirt,...at(c+da,y,.014));flower.rotation.y=c+da
 for(let m=0;m<5;m++){
 const t=m*2*Math.PI/5
 oval(flower,.026*Math.sin(t),.026*Math.cos(t),0,.018,.018,.008,'#f0b9bd')
 }
 oval(flower,0,0,.007,.011,.011,.007,'#ffdd86')
 }
 }
 // Brush pouch tied at the free-hand side.
 const pouch=group(skirt,...at(-.95,-.07,.05));pouch.rotation.y=-.95
 cloth(pouch,[[0,-.13],[.06,-.125],[.074,-.06],[.058,.045]],'#b9783a',.7)
 drum(pouch,0,.02,0,.063,.063,.02,'#a4545f',16)
 for(const [x,h,color] of [[-.028,.15,'#965627'],[0,.19,'#4a3226'],[.028,.13,'#c08b4a']])rod(pouch,[x*.7,0,0],[x*1.4,h,0],.011,color)
}
function person(i){
 if(i===0)return dochaebi()
 const root=new T.Group(),body=group(root,0,.74,0),legs=[],arms=[]
 let forearm
 const [shirt,pants,trim]=[['#757c46','#573f36','#d06034'],['#a8bb8c','#8c5548','#3f5e4c'],['#e0d2b9','#8a9dae','#a4545f'],['#95704b','#564733','#e0c298'],['#456e7b','#354456','#ede0b6'],['#ab6232','#403830','#683923'],['#f5cdcf','#345489','#7d3557'],['#526989','#323e53','#d7bc84']][i]
 const style=['dochaebi','hyangdan','eonnyeon','dolsoe','bangja','chilbok','lady','manseok'][i]
 const female=i===1||i===2||i===6,smith=i===5,elbow=.3,skin=female?'#f4c9a6':'#dba377'
 for(const s of [-1,1]){
 if(i===6)continue
 const leg=group(root,s*.15,.73,0);legs.push(leg)
 drum(leg,0,-.29,0,.15,.105,.61,pants)
 drum(leg,0,-.54,0,.117,.115,.094,ivory,22)
 oval(leg,0,-.64,.045,.113,.096,.207,ink);batch(leg,true)
 const arm=group(body,s*.34,.57,0);arms.push(arm)
 if(smith&&s===1||i===4&&s===-1){
 // The hammer arm and the book arm bend at the elbow. The upper arm stays still.
 cloth(arm,[[.01,.102],[.106,.066],[.142,-.068],[.129,-elbow]],shirt)
 oval(arm,0,-elbow,0,.13,.13,.13,shirt)
 forearm=new T.Group();forearm.position.y=-elbow
 cloth(forearm,[[.125,0],[.123,-.08],[.13,-.15]],shirt)
 drum(forearm,0,-.15,0,.132,.133,.022,ivory,24)
 drum(forearm,0,-.2,0,.126,.122,.09,trim)
 oval(forearm,0,-.316,0,.099,.13,.102,skin)
 continue
 }
 cloth(arm,[[.01,.102],[.106,.066],[.142,-.068],[.138,-.26],[.165,-.432]],shirt)
 drum(arm,0,-.405,0,.164,.165,.022,ivory,24)
 drum(arm,0,-.46,0,.16,.158,.105,trim)
 oval(arm,0,-.566,0,.099,.13,.102,skin)
 }
 const torso=group(body)
 const head=group(body,0,.695,0),portrait=group(head,0,-.695,0)
 const hem=i===6?group(body,0,.16,0):null,skirt=hem?group(hem,0,-.16,0):female?group(root,0,.74,0):torso
 const ornament=i===6?group(head,0,.37,-.37):null,braid=ornament?group(ornament,0,-1.065,.37):portrait
 if(female){
 cloth(skirt,[[0,-.589],[.514,-.582],[.52,-.52],[.465,-.27],[.353,.091],...i===6?[[.3,.13],[.26,.31]]:[[0,.096]]],pants,.9)
 if(i!==6){
 drum(skirt,0,.051,0,.372,.396,.126,trim,32).scale.z=.92
 if(i===2)painterSkirt(skirt)
 batch(skirt,true)
 }
 if(i===6)drum(skirt,0,-.54,0,.516,.521,.037,trim,22).scale.z=.9
}
 cloth(torso,[[0,-.04],...i===6?[[.3,-.04],[.32,.06]]:[[.369,-.04]],[.347,.1],[.32,.22],[.339,.48],[.314,.6],[.207,.695],[.1,.7]],shirt,.95)
 // The lady's sash flares over the skirt top, so the swaying skirt never shows above it.
 if(i===6)drum(torso,0,.12,0,.36,.392,.109,trim,40).scale.z=.95
 else drum(torso,0,.12,0,.36,.366,.109,trim)
 const animateFace=female?ladyFace(head,style):null
 if(!female){
 portraitRig(head,style,true)
 for(const s of [-1,1]){
 oval(portrait,s*.299,.951,0,.055,.072,.048,skin)
 oval(portrait,s*.311,.945,.035,.026,.045,.016,'#b97551')
 oval(portrait,s*.289,1.04,.087,.042,.093,.061,ink).rotation.z=-s*.24
 }
 }
 if(i===6){
 for(let k=0;k<6;k++)oval(braid,.064*(k%2)-.036,1.06-k*.127,-.376,.107,.117,.103,ink)
 for(const side of [-1,1]){
 oval(braid,side*.102,.292,-.428,.121,.071,.049,trim).rotation.z=side*.31
 const tail=group(braid,side*.025,.27,-.426)
 tail.rotation.z=side*.24
 const length=side===1?.419:.326
 box(tail,0,-length/2,0,.094,length,.042,trim)
 for(const h of [.026,.052])box(tail,0,h-length,-.024,.095,.009,.008,'#efbd75')
 }
 oval(braid,0,.296,-.473,.047,.05,.032,'#efc366')
 }else if(female){
 if(i===1){
 // Taper the braid toward the nape ribbon and let it drape behind one shoulder.
 const plait=group(portrait,-.035,1.015,-.342)
 plait.rotation.z=-.27
 for(let k=0;k<7;k++){
 const width=.103-k*.006
 const strand=oval(plait,k%2?.032:-.032,-k*.094,-k*.014,width,.085,width*.8,k%2?'#302429':ink)
 strand.rotation.z=k%2?.57:-.57
 }
 const ribbon=group(plait,0,-.619,-.082)
 const dye='#923f48'
 drum(ribbon,0,0,0,.065,.066,.058,dye,12)
 for(const side of [-1,1]){
 const tail=group(ribbon,side*.019,-.018,-.044)
 tail.rotation.z=side*.23
 box(tail,0,-.091,0,.055,.182,.019,dye)
 }
 oval(plait,0,-.693,-.085,.051,.073,.049,ink)
 }else{
 for(let k=0;k<6;k++)oval(portrait,.043*(k%2?1:-1),1.025-k*.107,-.366,.108-k*.009,.098,.088,ink).rotation.z=k%2?.49:-.49
 drum(portrait,0,.436,-.367,.067,.058,.048,trim)
 oval(portrait,0,.375,-.367,.059,.079,.046,ink)
 }
 }else{
 oval(portrait,0,1.428,-.011,.135,.142,.118,ink)
 drum(portrait,0,1.36,0,.126,.12,.041,trim,16)
 drum(portrait,0,1.158,-.014,.354,.351,.088,trim,36)
 oval(portrait,0,1.157,-.356,.091,.059,.042,trim)
 for(const s of [-1,1])oval(portrait,s*.063,1.091,-.352,.046,.109,.028,trim).rotation.z=s*.52
 if(i===4)box(portrait,-.28,1.07,-.225,.134,.414,.085,trim).rotation.z=-.34
 }
 if(i===7){
 const bronze='#69492c'
 for(const s of [-1,1]){
 const rim=new T.Mesh(new T.TorusGeometry(.106,.012,6,28),new T.MeshLambertMaterial({color:bronze}))
 rim.position.set(s*.128,.97,.338);portrait.add(rim)
 rod(portrait,[s*.229,.982,.335],[s*.322,.984,.026],.009,bronze)
 oval(portrait,s*.285,1.05,.127,.036,.082,.04,'#8a8073')
 }
 rod(portrait,[-.024,.983,.338],[.024,.983,.338],.011,bronze)
 cloth(torso,[[.445,-.42],[.451,-.39],[.38,-.08],[.35,.103]],shirt,.88)
 drum(torso,0,-.38,0,.449,.451,.023,trim,24).scale.z=.88
 }
 if(i===4){
 // The book belongs to the holding arm, so hand and book can never drift apart.
 // Books are precious: the forearm passes underneath and the book leans on his chest.
 arms[0].rotation.set(...bookHold)
 forearm.scale.set(.85,1.3,.85)
 forearm.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),new T.Vector3(.6,-.3,.76).normalize().applyQuaternion(arms[0].quaternion.clone().invert()))
 const book=group(body,...bookAt)
 book.rotation.set(...bookTurn)
 box(book,0,0,0,.32,.37,.085,'#cfab72')
 // Bound on the reader's right with the title strip at the upper left, as old books are.
 box(book,-.012,0,0,.315,.345,.06,'#fff1d0')
 box(book,-.1,.07,.044,.06,.2,.006,'#fff1d0')
 for(const y of [-.14,-.07,0,.07,.14])box(book,.145,y,.044,.028,.009,.006,'#a5432f')
 arms[0].attach(book)
 }
 if(smith){
 box(torso,0,.14,.328,.525,.812,.069,'#4c3325')
 for(const s of [-1,1])oval(torso,.19*s,.458,.372,.029,.029,.021,'#cb994a')
 }
 if(i===3)carrier(torso)
 {
 // Layered dongjeong and goreum follow the curve of the jeogori.
 drum(torso,0,.707,0,.133,.161,.175,skin,28)
 const radius=y=>{
 const stops=[[-.1,.375],[-.04,.369],[.1,.347],[.22,.32],[.48,.339],[.6,.314],[.695,.207],[.73,.17]]
 const j=stops.findIndex(([h])=>y<=h)
 if(j<1)return .21
 const [h,r]=stops[j-1],[end,v]=stops[j]
 return r+(v-r)*(y-h)/(end-h)
 }
 const ribbon=(points,width,tint,offset=0)=>{
 const verts=[],path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
 const edge=(t,sign)=>{
 const {x,y,z}=path.getPoint(t),dir=path.getTangent(t)
 const len=Math.hypot(dir.x,dir.y)
 const u=x-sign*width*dir.y/len,v=y+sign*width*dir.x/len
 return [u,v,Math.max(z,.95*Math.sqrt(Math.max(0,radius(v)**2-u*u))+.009)+offset]
 }
 for(let k=0;k<32;k++){
 const p=edge(k/32,-1),q=edge(k/32,1),m=edge((k+1)/32,-1),n=edge((k+1)/32,1)
 verts.push(...p,...m,...n,...p,...n,...q)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.computeVertexNormals()
 torso.add(new T.Mesh(geo,new T.MeshLambertMaterial({color:tint,side:T.DoubleSide})))
 }
 for(const side of [-1,1]){
 const path=[[side*.154,.674,.12],[side*.147,.588,.19],[side*.095,.509,.26],[0,.422,.298]]
 if(side===1)path.push([-.093,.338,.321])
 const layer=side===1 ? .018 : 0
 ribbon(path,.046,i===6?'#7d3557':trim,layer)
 ribbon(path.map(([x,y,z])=>[x-side*.013,y+.003,z]),.023,'#fff9e3',layer+.012)
 }
 if(female){
 const knot=i===6?'#62263f':trim
 oval(torso,-.081,.33,.359,.052,.048,.042,knot)
 oval(torso,-.155,.343,.354,.09,.038,.033,i===6?'#96466b':trim).rotation.z=.22
 ribbon([[-.083,.329,.365],[-.14,.221,.358],[-.205,.089,.35],[-.184,-.041,.369]],.033,knot)
 ribbon([[-.074,.335,.368],[-.048,.201,.392],[.026,.068,.386]],.031,i===6?'#86395e':trim)
 }
 if(i===6){
 // Fine gold edging, pleats and a flower-shaped norigae.
 for(let j=0;j<20;j++){
 const a=j*Math.PI/10
 rod(skirt,[.46*Math.sin(a),-.32,.414*Math.cos(a)],[.51*Math.sin(a),-.484,.459*Math.cos(a)],.012,j%2?'#4a6da6':'#27426f')
 }
 for(const y of [-.56,-.518])drum(skirt,0,y,0,.524,.523,.016,'#e8bc76',32).scale.z=.9
 rod(skirt,[.18,.19,.33],[.22,-.207,.412],.016,'#c08b36')
 oval(skirt,.22,-.191,.407,.073,.082,.035,'#e4a952')
 oval(skirt,.22,-.191,.423,.057,.066,.032,'#3c8475')
 oval(skirt,.22,-.191,.451,.019,.02,.01,'#f9cc71')
 for(let j=0;j<4;j++)rod(skirt,[.22,-.22,.39],[.19+j*.021,-.387,.41],.012,'#eeb54e')
 // A single plum blossom above the braid, without a ceremonial crown.
 for(let k=0;k<5;k++){
 const a=k*2*Math.PI/5
 oval(portrait,-.285+Math.cos(a)*.058,1.187+Math.sin(a)*.056,.249,.044,.044,.038,'#d14d63')
 }
 oval(portrait,-.285,1.187,.284,.028,.03,.024,'#ffc660')
 for(let n=0;n<12;n++){
 const a=n*Math.PI/6
 const flower=group(skirt,.501*Math.sin(a),-.441,.453*Math.cos(a))
 flower.rotation.y=a
 for(let m=0;m<5;m++){
 const t=m*2*Math.PI/5
 oval(flower,.03*Math.sin(t),.03*Math.cos(t),.012,.014,.022,.009,n%2?'#efaa89':'#f6cd8f').rotation.z=-t
 }
 oval(flower,0,0,.017,.014,.014,.009,'#ffdd86')
 rod(flower,[0,.049,.005],[.032,.102,-.009],.006,'#e0996d')
 }
 }
 }
 batch(torso,i!==6)
 if(smith){
 const tool=group(forearm,0,-.316,0)
 drum(tool,0,-.17,0,.04,.044,.56,'#603b26')
 box(tool,0,-.391,0,.2,.2,.34,'#242829')
 }
 let glass
 if(female&&i!==6){
 const hand=arms[1],tool=group(hand,.029,-.569,.019)
 hand.rotation.x=-1.08
 // Compensate for the resting wrist angle. The brush bristles hang below the grip.
 tool.rotation.x=1.08
 tool.rotation.z=i===2?Math.PI-.31:-.31
 if(i===2){
 // Rolled map sheet in the free hand, tied with a red cord.
 const free=arms[0],roll=group(free,0,-.575,.05)
 free.rotation.x=-1
 roll.rotation.x=1;roll.rotation.z=.16
 drum(roll,0,.04,0,.068,.068,.62,'#ecd3a0',20)
 for(const y of [-.272,.352]){
 drum(roll,0,y,0,.07,.07,.012,'#cdb27c',20)
 drum(roll,0,y,0,.03,.03,.02,'#8a6a3c',12)
 }
 drum(roll,0,.17,0,.073,.073,.035,'#b5342f',20)
 // Grip sits just above the ferrule, as a painter holds it.
 drum(tool,0,-.126,0,.03,.026,.7,'#965627',20)
 for(const y of [-.466,.164,.219])drum(tool,0,y,0,.034,.034,.035,'#352720',18)
 cloth(tool,[[.03,.228],[.056,.272],[.058,.337],[.042,.399]],'#e8d4af')
 cloth(tool,[[.043,.398],[.03,.458],[.004,.53]],'#282326')
 }else{
 drum(tool,0,.103,0,.028,.043,.484,'#573624',20)
 for(const y of [-.13,.287,.343])drum(tool,0,y,0,.044,.044,.03,'#ab7842',18)
 const rim=group(tool,0,.507,0)
 rim.rotation.y=-.18
 for(const [r,w,color] of [[.174,.027,'#684225'],[.159,.01,'#cc9a58']]){
 rim.add(new T.Mesh(new T.TorusGeometry(r,w,10,36),new T.MeshLambertMaterial({color})))
 }
 const lens=new T.Mesh(new T.SphereGeometry(.156,28,16),new T.MeshPhongMaterial({color:'#98dbe5',transparent:true,opacity:.32,depthWrite:false}))
 lens.scale.z=.19
 lens.position.set(0,.507,0);lens.rotation.y=-.18
 for(const side of [-1,1])rod(rim,[.062,.11,side*.022],[.119,.046,side*.022],.009,'#f6ffff')
 // Keep transparent glass separate from opaque batched geometry.
 tool.updateMatrix();lens.applyMatrix4(tool.matrix);glass=lens
 }
 }
 arms.forEach(arm=>batch(arm,true))
 if(forearm){batch(forearm,true);arms[smith?1:0].add(forearm)}
 let cover
 if(i===7){
 const book=group(body,0,.277,.536)
 book.rotation.x=.32
 cover=group(book)
 for(const [part,s] of [[book,1],[cover,-1]]){
 box(part,s*.16,0,0,.321,.031,.418,'#693829')
 box(part,s*.16,.037,0,.303,.047,.396,'#ffebbd')
 for(let j=0;j<5;j++)box(part,s*(.067+j*.045),.062,0,.009,.004,.265,'#8b7652')
 }
 box(cover,-.24,-.017,0,.076,.005,.278,'#ead6a1')
 for(let j=-2;j<=2;j++)box(cover,-.24,-.021,j*.042,.04,.003,.023,ink)
 batch(cover,true)
 }
 if(glass)arms[1].add(glass)
 const shadow=new T.Mesh(new T.CircleGeometry(.49,16),new T.MeshBasicMaterial({color:0x382819,transparent:true,opacity:.21,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.014;root.add(shadow)
 root.scale.setScalar(smith?1.14:1.065)
 root.name=guides[i]?.name||'아씨'
 if(i===6){
 batch(braid);batch(skirt);batch(portrait)
 const rig=guestRig(root,body,head,hem,ornament,true)
 const pose=rig.setPose
 rig.setPose=(mode,phase,weight,turn,time=0)=>{pose(mode,phase,weight,turn,time);animateFace(time)}
 return rig
 }
 batch(portrait,true)
 return {root,body,arms,legs,head,cover,forearm}
}
export function villagers(scene,player,houses,blocked,enter){
 const speech=document.querySelector('#speech'),name=speech.querySelector('strong'),words=speech.querySelector('span')
 const answer=document.querySelector('#answer')
 const doors=['이야기 극장','주머니요괴','지도 작업실','체험 마당','유물전시관']
 const pick=new T.Vector3()
 const locals=[
 [[-1.25,3.34],[.1,3.24],[1.81,3.47]],
 [[-1.42,2.74],[.2,2.72],[1.31,2.87]],
 [[-1.39,3.16],[-.22,3.13],[1.35,3.24]],
 [[-1.75,3.56],[.08,3.31],[1.55,3.44]],
 [[-1.47,3.61],[0,3.47],[1.45,3.61]],
 [[-1.79,-1.5],[.1,-2.1],[1.75,-1.4]],
 [[-1.968,2.268]]]
 const people=locals.map((path,i)=>{
 const a=person([1,0,2,3,7,4,5][i]),house=i===5?null:houses[i===6?3:i]
 const route=path.map(([x,z])=>{
 const p=new T.Vector3(x,i===6?sites[3][2]:.078,z)
 if(house)p.applyAxisAngle(new T.Vector3(0,1,0),house.rotation.y).add(house.position)
 return p
 })
 a.root.name=guides[i].name;scene.add(a.root);a.root.position.copy(route[i===6?0:i%2?2:0])
 return {...a,i,route,room:i%2||i>4?1:1.3,work:0,index:1,trail:[],dir:i%2?-1:1,phase:0,rest:i*.31,inside:false,bowStart:-Infinity,until:-1,last:-20,click:0}
 })
 const strike=new T.Vector3(-.92,1.058+sites[3][2],1.88).applyAxisAngle(new T.Vector3(0,1,0),-.37).add(houses[3].position)
 const sparks=Array.from({length:6},()=>{const m=new T.Mesh(new T.SphereGeometry(.033,5,4),new T.MeshBasicMaterial({color:0xffbb39}));m.visible=false;scene.add(m);return m})
 const faceTime=.28,bowTime=1.3
 let time=0,current=null,begin=0,duration=0,acc=0,wasPaused=false,first=true
 function talk(i){
 const a=people[i]
 if(i<doors.length&&near(a)<=3.3&&current===a&&speech.dataset.manual==='yes'){enter(i);return}
 speak(a,true)
 }
 function speak(a,manual=false){
 if(!manual&&a.i<doors.length)cue('chime')
 current=a;begin=time;duration=manual?5.7:7.6
 if(time>=a.bowStart+bowTime)a.bowStart=time+faceTime
 a.last=time;a.until=time+duration;a.inside=true
 name.textContent=guides[a.i].name
 words.textContent=manual?[guides[a.i].intro,guides[a.i].hint,guides[a.i].greeting][a.click++%3]:guides[a.i].greeting
 answer.hidden=a.i>=doors.length||near(a)>3.3
 if(manual&&a.i<doors.length)words.textContent=guides[a.i].intro
 if(a.i<doors.length)answer.textContent=manual?doors[a.i]+' 들어가기':'대화하기'
 answer.onclick=()=>talk(a.i)
 if(manual&&a.i<doors.length&&near(a)>3.3)words.textContent='건물 앞에 오시면 안으로 모시겠습니다.'
 speech.hidden=false;speech.dataset.who=a.i;speech.dataset.manual=manual?'yes':'no'
 }
 function near(a){
 const p=a.root.position
 return Math.hypot(p.x-player.x,p.z-player.z)
 }
 // Villagers step out of the visitor's path, whoever the visitor is. The smith stays at his anvil.
 // Those holding a book, lens or brush out in front keep a longer distance (room).
 const seen=player.clone(),pace=new T.Vector3()
 // Things standing in front of the houses that nobody may be pushed into: house, x, z, radius.
 const keep=[[1,1.58,2.26,.32],[1,2.08,2.05,.24],[1,-1.8,2.18,.24],[3,-2.84,1.97,.5],[3,-.92,1.88,.5],...[-.8,-.2,.35,.9,1.5].map(x=>[2,x,2.2,.45])].map(([i,x,z,r])=>{
 houses[i].updateWorldMatrix(true,false)
 const p=houses[i].localToWorld(new T.Vector3(x,0,z));return {p,r:r*houses[i].scale.x+.3}
 })
 const crowds=(a,x,z)=>{
 const p=a.root.position,closer=(q,r)=>{const d=Math.hypot(x-q.x,z-q.z);return d<r&&d<Math.hypot(p.x-q.x,p.z-q.z)}
 return keep.some(({p,r})=>closer(p,r))||people.some(b=>b!==a&&closer(b.root.position,.8))
 }
 function makeWay(a,dt){
 a.aside=0
 if(a.i===6||!dt)return
 const p=a.root.position,room=a.room,step=(x,z)=>{
 if(blocked(p.x+x,p.z+z)||crowds(a,p.x+x,p.z+z))return false
 // Footprints lead back around corners afterwards.
 if(!a.trail.length||a.trail.at(-1).distanceTo(p)>.05)a.trail.push(p.clone())
 p.x+=x;p.z+=z;a.aside+=Math.hypot(x,z);return true
 }
 const speed=Math.hypot(pace.x,pace.z),rx=p.x-player.x,rz=p.z-player.z
 if(speed>.4){
 const ux=pace.x/speed,uz=pace.z/speed,along=rx*ux+rz*uz,side=rz*ux-rx*uz
 if(along>-.3&&along<Math.max(2.3,speed*.7)&&Math.abs(side)<room){
 const way=side<0?-1:1,n=Math.min(dt*Math.max(1.6,speed*.9),room-Math.abs(side))
 step(-uz*way*n,ux*way*n)||step(uz*way*n,-ux*way*n)
 }
 }
 const x=p.x-player.x,z=p.z-player.z,d=Math.hypot(x,z)
 if(d<room){
 const n=Math.min(room-d,dt*6),facing=Math.atan2(z,x)
 for(const turn of [0,.8,-.8,1.5,-1.5,2.1,-2.1])if(step(Math.cos(facing+turn)*n,Math.sin(facing+turn)*n))break
 }
 a.phase+=a.aside*5.3
 }
 function pose(a,dt,paused){
 const p=a.root.position,smithing=a.i===6
 // Finish each bow independently, even when the next guide starts speaking.
 const greeting=!paused&&time<a.bowStart+bowTime
 const locked=greeting&&time>=a.bowStart
 const chatting=a===current||greeting
 let heading=0,walk=0
 if(locked)heading=a.root.rotation.y
 else if(chatting)heading=Math.atan2(player.x-p.x,player.z-p.z)
 else if(smithing)heading=Math.PI/2-.37
 else if(a.rest>0)a.rest-=dt
 else{
 const back=a.trail.at(-1),goal=back||a.route[a.index],dx=goal.x-p.x,dz=goal.z-p.z,d=Math.hypot(dx,dz)
 heading=Math.atan2(dx,dz)
 const step=Math.min(dt*(a.i>=4?.75:.93),d)
 const nx=p.x+dx*step/(d||1),nz=p.z+dz*step/(d||1)
 if(back&&d<.045)a.trail.pop()
 else if(d<.045||!back&&blocked(nx,nz)){
 if(a.index===0||a.index===2||blocked(nx,nz)){a.dir*=-1;a.rest=1.2+a.i*.31}
 a.index=T.MathUtils.clamp(a.index+a.dir,0,2)
 }else if(!a.aside&&Math.hypot(nx-player.x,nz-player.z)>Math.min(a.room,near(a))){
 p.x=nx;p.z=nz;a.phase+=step*5.3;walk=Math.sin(a.phase)
 }
 }
 if(a.aside)walk=Math.sin(a.phase)
 const diff=heading-a.root.rotation.y
 const turn=Math.atan2(Math.sin(diff),Math.cos(diff))*Math.min(1,dt*8)
 if(!a.body.rotation.x){
 const recovering=time>=a.bowStart+bowTime&&time<a.bowStart+bowTime+.65
 a.root.rotation.y+=recovering?T.MathUtils.clamp(turn,-dt*5,dt*5):turn
 }
 // A visitor standing close gets a smaller bow, so heads never meet.
 const bow=locked?Math.sin(Math.PI*(time-a.bowStart)/bowTime)*.64*T.MathUtils.clamp((near(a)-a.room+.1)/.7,.1,1):0
 a.body.rotation.x=bow;a.body.position.y=.74+Math.abs(walk)*((a.i===0||a.i===2) ? .029 : .064)
 for(let j=0;j<2;j++){
 a.legs[j].rotation.x=walk*(j?.52:-.52)
 a.arms[j].rotation.x=-a.legs[j].rotation.x*.68-(chatting?.36:0)
 }
 if(a.i===0||a.i===2)a.arms[1].rotation.x=-1.08+walk*.11-(chatting?.23:0)
 if(a.i===5)a.arms[0].rotation.set(...bookHold)
 if(a.i===2)a.arms[0].rotation.x=-1-walk*.09
 if(a.cover){
 const angle=chatting?-2.77:0
 a.cover.rotation.z+= (angle-a.cover.rotation.z)*(paused?1:1-Math.exp(-dt*12))
 for(let j=0;j<2;j++){
 a.arms[j].rotation.x=-1.01+.04*walk
 a.arms[j].rotation.z=(j?-1:1)*.23
 }
 }
 if(smithing){
 const cycle=(time%hammer.beat)/hammer.beat
 const working=!chatting&&Math.abs(Math.sin(diff/2))<.08
 a.arms[1].rotation.x=hammer.upper
 a.work+=((working?1:0)-a.work)*(1-Math.exp(-dt*12))
 if(working&&a.work>.99)a.work=1
 a.forearm.rotation.x=T.MathUtils.lerp(-.55,hammer.down+swing(cycle)*hammer.lift,a.work)
 const t=(cycle-hammer.hit)*hammer.beat
 sparks.forEach((m,i)=>{
 m.visible=working&&!paused&&t>=0&&t<.22
 if(m.visible)m.position.copy(strike).add(new T.Vector3(Math.cos(i*2)*t*1.5,t*(2+i*.25)-11*t*t,Math.sin(i*2)*t*1.5))
 })
 }
 }
 return {
 people,talk,
 chatNearby(){const a=people.slice(0,doors.length).filter(a=>near(a)<=3.3).sort((a,b)=>near(a)-near(b))[0];if(a)talk(a.i)},
 greet(){speak(people.slice(0,6).filter(a=>near(a)<3.3).sort((a,b)=>near(a)-near(b))[0]||people[5])},
 tick(dt,paused){
 if(document.querySelector('dialog[open]'))return false
 acc+=dt
 if(acc<.052&&!first)return false
 dt=acc;acc=0;time+=dt
 const changed=paused!==wasPaused;wasPaused=paused
 if(current&&current.i<doors.length)answer.hidden=near(current)>3.3
 if(current&&time-begin>duration){current=null;speech.hidden=true}
 if(current&&speech.dataset.manual==='no'&&time-begin>2.55&&words.textContent!==guides[current.i].intro)words.textContent=guides[current.i].intro
 for(const a of people)if(near(a)>4.3)a.inside=false
 const next=people.slice(0,6).filter(a=>!a.inside&&near(a)<(a.i===5?2.55:3.05)&&time-a.last>10).sort((a,b)=>near(a)-near(b))[0]
 if(next&&(!current||time-begin>1.25&&near(current)>3.3))speak(next)
 pace.subVectors(player,seen).divideScalar(dt||1);seen.copy(player)
 if(pace.length()>9)pace.set(0,0,0)
 let shifted=false
 for(const a of people){makeWay(a,dt);if(a.aside)shifted=true}
 if(!paused||first||changed)for(const a of people)pose(a,paused?0:dt,paused)
 first=false
 return !paused||changed||shifted
 },
 tap(x,y,w,h,camera,touch){
 let best=touch?24:16,hit=null
 for(const a of people){
 pick.copy(a.root.position);pick.y+=1.18;pick.project(camera)
 if(pick.z>1||pick.z< -1)continue
 const d=Math.hypot((pick.x+1)*w/2-x,(1-pick.y)*h/2-y)
 if(d<best){hit=a;best=d}
 }
 if(hit)talk(hit.i)
 return !!hit
 }
 }
}
