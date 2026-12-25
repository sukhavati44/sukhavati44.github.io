import * as T from 'three'

// Cross sections from chin to crown: height, half width, front, back.
const profiles=[
[[-.284,.008,.159,.145],[-.282,.037,.192,.091],[-.275,.085,.22,.035],[-.248,.155,.251,-.09],[-.197,.221,.268,-.19],[-.126,.276,.284,-.246],[-.054,.306,.291,-.273],[.035,.309,.299,-.283],[.126,.305,.306,-.29],[.215,.278,.274,-.261],[.285,.196,.207,-.214],[.336,.006,.001,-.01]],
[[-.27,.009,.16,.15],[-.269,.04,.186,.105],[-.264,.085,.217,.045],[-.24,.146,.254,-.077],[-.19,.222,.279,-.174],[-.123,.29,.299,-.258],[-.064,.318,.306,-.293],[.024,.336,.313,-.304],[.115,.334,.311,-.306],[.204,.312,.293,-.283],[.297,.233,.223,-.238],[.36,.005,.01,0]]
]
const bell=(x,y,w,h)=>Math.exp(-x*x/(w*w)-y*y/(h*h))
function interpolate(rows,y){
 let j=1
 while(j<rows.length-1&&rows[j][0]<y)j++
 const a=rows[j-1],b=rows[j],t=T.MathUtils.clamp((y-a[0])/(b[0]-a[0]),0,1)
 const before=rows[Math.max(j-2,0)],after=rows[Math.min(j+1,rows.length-1)]
 return [1,2,3].map(k=>{
 const h=b[0]-a[0],m=h*(b[k]-before[k])/(b[0]-before[0]),n=h*(after[k]-a[k])/(after[0]-a[0])
 return a[k]+t*(m+t*(3*(b[k]-a[k])-2*m-n+t*(2*(a[k]-b[k])+m+n)))
 })
}
function patch(g,n,m,material,point){
 const geo=new T.BufferGeometry(),vertices=[],uv=[],idx=[]
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
 const k=j*(n+1)+i
 vertices.push(...point(i/n,j/m));uv.push(i/n,j/m)
 if(i<n&&j<m)idx.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)
 }
 geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,material);g.add(mesh);return geo
}
const matte=color=>new T.MeshLambertMaterial({color,side:T.DoubleSide})
const irisMaps=new Map()
function eyeMap(lady){
 if(irisMaps.has(lady))return irisMaps.get(lady)
 const c=document.createElement('canvas');c.width=c.height=256
 const p=c.getContext('2d')
 function disc(x,y,r,color){p.fillStyle=color;p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fill()}
 p.fillStyle=lady?'#f5c8a9':'#e3ac82';p.fillRect(0,0,256,256)
 const r=lady?123:121
 disc(128,128,r,'#321f27')
 const wash=p.createLinearGradient(0,44,0,222)
 wash.addColorStop(0,'#21131c');wash.addColorStop(.53,lady?'#492a24':'#382622');wash.addColorStop(1,lady?'#89502c':'#704327')
 disc(128,128,r-9,wash)
 for(let j=0;j<38;j++){
 const t=Math.PI*j/37
 p.strokeStyle='#fff0be38';p.lineWidth=2;p.beginPath()
 p.moveTo(128+Math.cos(t)*r*.68,124+Math.sin(t)*r*.68);p.lineTo(128+Math.cos(t)*r*.86,124+Math.sin(t)*r*.86);p.stroke()
 }
 disc(128,114,r*.69,'#211622')
 disc(88,77,lady?24:21,'#fffdf7');disc(165,175,9,'#ffe7b1')
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;irisMaps.set(lady,tex);return tex
}
// Everyone shares the same eyes; people differ by brows, mouth and the face mesh only.
// brow: inner x, length, height, slope, arch, inner/even/middle thickness, lift of one side.
// mouth: half width, height, one-sided smirk, curve, thickness, teeth, lip height.
// mesh: jaw width, cheek width, chin length, cheek fullness, nose size, how far the cheek fullness hangs below the cheekbone, how far the blush drops (all relative to the common face).
const faces={
 lord:{brow:[.076,.114,.076,.006,.013,0,.004,.018,0],mouth:[.064,-.143,0,.018,.009,0,-.164],mesh:[.03,.02,0,2.2,1,.06]},
 lady:{lady:true,brow:[.076,.114,.069,-.007,.022,0,.004,.011,0],mouth:[.06,-.143,0,.018,.011,0,-.165],mesh:[.035,.025,-.01,2.6,1,.06]},
 dochaebi:{brow:[.048,.178,.032,.064,.016,.027,0,.028,0],eye:[.062,.052,.016],mouth:[.082,-.159,.022,0,.014,0,-.177],mesh:[.05,.03,0,2.4,1,.06],shade:'#de9867'},
 // Warm host of the theatre: small oval face with soft cheeks, level brows, a small quiet smile.
 hyangdan:{lady:true,brow:[.078,.11,.074,.002,.008,0,.004,.011,0],mouth:[.038,-.15,0,.012,.009,0,-.167],mesh:[0,.025,0,2.8,.75,.06]},
 // Painter at work: round full cheeks, lifted brows, an open laugh.
 eonnyeon:{lady:true,brow:[.074,.114,.084,-.012,.03,0,.004,.011,0],mouth:[.062,-.137,0,.016,.032,1,-.187],mesh:[.11,.065,-.03,4.8,.8,.08,.045]},
 // Steady and gruff: sturdy rounded jaw, heavy straight brows, a firm mouth.
 dolsoe:{brow:[.058,.146,.066,.008,.006,.012,.012,.022,0],mouth:[.056,-.158,0,-.005,.01,0,-.176],mesh:[.11,.03,0,2.6,1.2,.06]},
 // Village wag: little chin, round cheeks, one brow up, a sly grin.
 bangja:{brow:[.07,.126,.075,.01,.017,.004,.004,.018,.022],mouth:[.074,-.15,.028,.012,.012,0,-.175],mesh:[-.02,.035,-.01,2.9,.75,.06]},
 // Smith mid-swing: broad chubby jaw, brows drawn down, teeth showing.
 chilbok:{brow:[.05,.15,.05,.042,.012,.02,.006,.024,0],mouth:[.072,-.142,0,.01,.03,1,-.186],mesh:[.13,.045,0,3.4,1.4,.07]},
 // Learned keeper: gentle longer face, high soft brows, a mild smile.
 manseok:{brow:[.08,.11,.09,-.02,.02,0,.004,.013,0],mouth:[.05,-.15,0,.02,.008,0,-.172],mesh:[0,.015,.02,2.4,1.1,.06]}
}
// Residents share immutable face meshes. Players own their animated eyelids.
const stillFaces=new Map()
export function portraitRig(head,style,resident=false){
 const {lady=false,brow:[browX,browLength,browY,browSlope,browArch,browRoot,browEven,browMiddle,browLift],mouth:[mouthWide,mouthY,smirk,curve,thickness,teeth,lipY],mesh:[jaw,cheekWide,chin,plump,nose,sag=0,blushDrop=0]=[0,0,0,1,1],shade:tone}=faces[style]
 const [wide,high,tilt]=faces[style].eye||(lady?[.056,.066,0]:[.049,.053,0])
 if(resident&&stillFaces.has(style)){head.add(stillFaces.get(style).clone());return}
 const root=new T.Group();root.position.y=lady ? .282:.298;head.add(root)
 const rows=profiles[+lady].map(([y,w,f,b])=>{
 const k=1+jaw*bell(0,y+.2,1,.1)+cheekWide*bell(0,y+.13+sag*.8,1,.1)
 return [y*(1+chin*T.MathUtils.smoothstep(-y,.1,.25)),w*k,f,b]
 }),eyeY=lady?-.038:-.023,cx=lady ? .132:.125
 const shade=new T.Color(tone||(lady?'#ffcfad':'#eeb98f')),rose=new T.Color(lady?'#f37976':'#d88461'),colors=[]
 const cheek=(x,y)=>bell(Math.abs(x)-.193,y+.11+blushDrop,.083,.053)
 function sculpt(x,y){
 const a=Math.abs(x)
 return .011*plump*bell(a-.193+sag*.55,y+.11+sag,.083,.053+sag*.15)-.006*bell(a-cx,y-eyeY,.087,.061)
 +.012*bell(a-.133,y-.066,.088,.044)
 +(lady ? .011:.017)*bell(x,y+.023,.034,.107)
 +nose*(lady ? .014:.021)*bell(x,y+.084,.036*nose**.5,.037)
 +.004*nose*bell(a-.027*nose**.5,y+.096,.016,.015)
 +.003*bell(x,y+.155,.085,.044)+.004*bell(x,y+.232,.085,.04)
 }
 function front(x,y){
 const [w,f]=interpolate(rows,y)
 return f*Math.sqrt(Math.max(0,1-(x/w)**2)) + sculpt(x,y)
 }
 const skin=matte(0xffffff);skin.vertexColors=true
 const geo=patch(root,112,86,skin,(u,v)=>{
 const t=(u-.5)*Math.PI*2,y=rows[0][0]+v*(rows.at(-1)[0]-rows[0][0])
 const [w,f,b]=interpolate(rows,y),x=w*Math.sin(t),z=Math.cos(t)
 const blush=Math.min(.66,(lady ? .57:plump>1 ? .42:.29)*cheek(x,y)+.23*bell(x,y+.09,.036,.027))
 colors.push(...shade.clone().lerp(rose,z>0?blush:0).toArray())
 return [x,y,z>=0?f*z+sculpt(x,y)*Math.min(1,z*5):-b*z]
 })
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const hair=matte(lady?'#332226':'#241e20')
 patch(root,84,28,hair,(u,v)=>{
 const a=(u-.5)*Math.PI*2,c=Math.cos(a)
 const line=(lady ? .174:.18)-.14*Math.sin(a)**2-.293*Math.max(0,-c)
 const b=Math.asin((line-.062)/.36)*(1-v)+v*Math.PI/2
 return [(lady ? .375:.342)*Math.sin(a)*Math.cos(b),.062+Math.sin(b)*(lady ? .383:.344),-.034+Math.cos(b)*c*(c<0 ? .32:.39)]
 })
 const irises=new T.MeshBasicMaterial({map:eyeMap(lady),side:T.DoubleSide})
 const brow=matte(lady?'#654033':'#382521'),liner=matte('#392026')
 const lids=[]
 for(const s of [-1,1]){
 patch(root,24,2,brow,(t,v)=>{
 const x=s*(browX+browLength*t)
 const arch=Math.sin(t*Math.PI)
 const y=browY+browSlope*t+browArch*arch+(s>0?browLift:0)+(v-.5)*(browRoot*(1-t)+browEven+browMiddle*arch**.55)
 return [x,y,front(x,y)+.004]
 })
 function eyePoint(t,v,open){
 const u=2*t-1,x=s*(cx+u*wide),edge=Math.max(0,1-u*u)**.48
 const center=eyeY+.003-.002*u*u+tilt*u
 const y=center+edge*high*((2*v-1)*open+.12*(1-open))
 return [x,y,front(x,y)+.005+.012*edge*(1-(2*v-1)**2)*open]
 }
 const cols=32,rowsY=14
 const eye=patch(root,cols,rowsY,irises,(t,v)=>eyePoint(t,v,1))
 const lash=patch(root,cols,1,liner,(t,v)=>eyePoint(t,1,1))
 lids.push(open=>{
 for(let j=0;j<=rowsY;j++)for(let i=0;i<=cols;i++){
 const t=i/cols,v=j/rowsY,k=j*(cols+1)+i,pt=eyePoint(t,v,open)
 eye.attributes.position.setXYZ(k,...pt)
 eye.attributes.uv.setXY(k,s===1?t:1-t,.5+(v-.5)*Math.sin(Math.PI*t)**.39*open)
 }
 eye.attributes.position.needsUpdate=eye.attributes.uv.needsUpdate=true
 for(let i=0;i<=cols;i++){
 const t=i/cols,[x,y,z]=eyePoint(t,1,open)
 const thick=.001+.007*Math.sin(Math.PI*t)**.6
 lash.attributes.position.setXYZ(i,x,y-.004,z+.004)
 lash.attributes.position.setXYZ(i+cols+1,x,y+thick,z+.005)
 }
 lash.attributes.position.needsUpdate=true;lash.computeVertexNormals()
 })
 }
 const lips=(t,v,width,lift)=>{
 const x=(2*t-1)*mouthWide*width,q=.5+(t-.5)*width,arc=Math.sin(q*Math.PI)
 const y=mouthY+smirk*q**4-curve*arc-thickness*arc**.6*v
 return [x,y,front(x,y)+lift]
 }
 patch(root,40,6,matte(teeth?'#6f2529':lady?'#9b393f':'#843f33'),(t,v)=>lips(t,v,1,.004))
 if(teeth)patch(root,32,3,matte('#fff8ea'),(t,v)=>lips(t,.06+v*.42,.86,.007))
 patch(root,32,4,matte(lady?'#ed827b':'#c5735d'),(t,v)=>{
 const x=(2*t-1)*(lady ? .027:.025),a=Math.sin(Math.PI*t)
 const y=lipY-a*(.003+v*.004)
 return [x,y,front(x,y)+.006]
 })
 if(resident){for(const open of lids)open(1);stillFaces.set(style,root);return}
 let last=-1
 function animate(time){
 const d=Math.abs(time%4.83-3.41),open=T.MathUtils.smoothstep(d,.023,.143)
 if(last===open)return
 last=open;for(const blink of lids)blink(open)
 }
 animate(0);return animate
}
