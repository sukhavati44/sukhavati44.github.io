// Seeded washes and dry-brush marks. All textures are drawn locally at startup.
export function random(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
export function sheet(w,h=w){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 return canvas.getContext('2d')
}
function oval(c,x,y,w,h,color,a=0){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,Math.PI*2);c.fill()
}
function stroke(c,color,width,...points){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(...points[0])
 for(const p of points.slice(1))c.lineTo(...p)
 c.stroke()
}
export function paper(){
 const r=random(41),c=sheet(384)
 const img=c.createImageData(384,384)
 for(let i=0;i<img.data.length;i+=4){
 const n=222+r()*33
 img.data.set([n,n-2,n-8,255],i)
 }
 c.putImageData(img,0,0)
 for(let j=0;j<2900;j++){
 const x=r()*384,y=r()*384
 stroke(c,r()<.5?'#fffcec90':'#62462525',r()*.9,[x,y],[x+8*r()-4,y+9*r()-4])
 }
 document.body.style.setProperty('--grain','url('+c.canvas.toDataURL()+')')
}
// Illustrative noon elevations. The painted disc and 3D light share one angle.
export const seasons=[
 {alt:52,air:['#f4cfd1','#fff6e6','#ebeed5'],mountains:['#a3ad98','#849b78','#527f68'],sun:'#e06652',light:'#fff0db',bounce:'#ffe8dc',power:1.77},
 {alt:74,air:['#80bad1','#e9f6ef','#d8e7ca'],mountains:['#65969b','#367a75','#185845'],sun:'#ffb757',light:'#fff9e5',bounce:'#d9ead5',power:1.94},
 {alt:52,air:['#f5cd91','#fff1cd','#ead1a7'],mountains:['#ae8465','#b55834','#863f2c'],sun:'#d84526',light:'#ffddb0',bounce:'#ffe0b6',power:1.8},
 {alt:30,air:['#bbd0df','#f0f4f2','#d5e2e7'],mountains:['#98afc3','#6587a1','#3d617c'],sun:'#cf6d54',light:'#e6f2ff',bounce:'#dae7fa',power:1.53}
]
export const calendarSeason=()=>Math.floor(((new Date().getMonth()+10)%12)/3)
export function landscape(index=calendarSeason()){
 const url=new URL('scenery/'+['spring','summer','autumn','winter'][index]+'.jpg',import.meta.url)
 url.search=new URL(import.meta.url).search
 return 'url("'+url.href+'")'
}
export function tree(seed,blossom=false,season=2){
 const c=sheet(384),r=random(seed)
 c.scale(.6,.6)
 c.translate(64,125)
 c.lineCap='round';c.lineJoin='round'
 const colors=[
 ['#b85c6a8c','#dc888faf','#f5b4b4ca','#fff0dfd9','#fff1df','#cb7273'],
 ['#2b623e88','#46784fa6','#659445aa','#9cab58aa','#d1d677','#315e37'],
 ['#903b2c77','#bd523688','#ca6745b0','#ee9c65ab','#ffcb8ecc','#943e2dc0'],
 ['#9dadb47a','#cddadc9a','#ebf3f3db','#fffdfbdf','#fff','#a9bec3']
 ][season]
 const leaves=[]
 function branch(x,y,len,angle,w,level){
 const x1=x+Math.sin(angle)*len,y1=y-Math.cos(angle)*len
 const mx=(x+x1)/2+(r()-.5)*len*.45,my=(y+y1)/2
 stroke(c,'#302d26',w,[x,y],[mx,my],[x1,y1])
 stroke(c,'#8b7860b0',w*.38,[x-w*.2,y],[mx-w*.22,my],[x1,y1])
 if(level===0){leaves.push([x1,y1]);return}
 for(const a of [-1,1])branch(x1,y1,len*(.62+r()*.25),angle*.56+a*(.3+r()*.96),w*.57,level-1)
 }
 const slant=(r()-.5)*1.34,wide=.8+r()*.38
 c.translate(255,504);c.scale(wide,.84+r()*.24);c.translate(-255,-504)
 if(!blossom&&seed%3===0){
 const bend=slant*96
 stroke(c,'#3a2e23',20,[255,504],[255+bend,425],[245+bend*.74,368])
 branch(245+bend*.74,368,94,-.85,13,4)
 branch(245+bend*.74,368,98,.69,14,4)
 branch(245+bend*.74,368,86,slant*.28,16,4)
 }else branch(255,504,blossom?89:102+r()*21,slant,20+r()*9,5)
 for(const [x,y] of leaves.sort((a,b)=>b[1]-a[1])){
 const k=blossom?(season===3?21:37):34+r()*35
 for(let i=0;i<(blossom&&season===3?14:52);i++){
 const a=r()*Math.PI*2,d=r()**.6,px=x+Math.cos(a)*d*k,py=y+Math.sin(a)*d*(blossom?32:17)
 const palette=blossom?colors:['#213c35a6','#2444409f','#416058a0','#64796099']
 oval(c,px,py,4+r()*10,3+r()*7,palette[Math.floor(r()*4)],r()-.5)
 }
 if(season===3&&!blossom){
 for(let j=0;j<19;j++){
 const offset=(j/18-.5)*k*1.67
 oval(c,x+offset,y-12+offset*offset/(k*k)*9,6+j%6,3+j%4,'#e5f2f7d6',.15*Math.sin(j))
 }
 }
 for(let j=0;j<110;j++){
 const px=x+(r()-.5)*2*k,py=y+(r()-.5)*(blossom?56:27)
 oval(c,px,py,1+r()*4,.6+r()*1.3,blossom?(r()<.4?colors[4]:colors[5]):(r()<.35?'#a6ac74a6':'#18392cc9'),r()*2-1)
 }
 }
 return c.canvas
}
export const roadEdge=16.6,roadZ=2.36
// Shared by the deck, paving and character height.
export const bridgeAngle=Math.atan(.34)
export const bridgeHeight=x=>.41*Math.cos(Math.min(1,Math.abs(x)/2.47)*Math.PI/2)**2
export const routes=[
 [[-roadEdge-3,roadZ],[-18.6,roadZ],[-17.6,roadZ],[-roadEdge,roadZ],[-15.55,roadZ],[-14.89,2.255],[-14.22,2.025],[-12.7,1.508],[-11.18,.992],[-9.66,.475],[-8.65,.132],[-7.92,-.32],[-7,-.85],[-4.18,-2.475],[-3,.8],[0,0]],
 [[0,0],[1.65,-.94],[1.13,-2.25],[.94,-3.36],[.72,-4.65],[.96,-5.79],[2.43,-6.14],[4.8,-6.7],[5.8,-4.18],[7.47,-4.12],[8.23,-4.09],[8.91,-4.36],[9.36,-5.08]],
 [[-5.17,9.88],[-2.29,10.21],[-2.52,7.6],[-2.47,5.55],[-2.42,3.48],[-1.83,1.57],[0,0]],
 [[0,0],[2.23,-.48],[3,1.26],[3.44,3.14],[3.91,5.14],[4.73,6.7],[6.97,6.82],[12.41,7.11],[10.82,roadZ],[14.2,roadZ],[15.6,roadZ],[17.5,roadZ],[roadEdge+3,roadZ]]
]
export const roadPoint=(path,j,t)=>[0,1].map(k=>path.slice(j*3,j*3+4).reduce((v,p,i)=>v+p[k]*[1,3,3,1][i]*(1-t)**(3-i)*t**i,0))
export const stream=[[-15,-23],[-20,-9],[-9.65,-7],[-12,1.8],[-15,17.4],[1.5,11.4],[3,17],[3,20],[15,19],[21,23]]
export function ground(sites,trees,winter=false){
 const c=sheet(2048),r=random(853)
 c.translate(1024,1024);c.scale(40,40)
 const radial=(x,y,w,h,tint)=>{
 c.save();c.translate(x,y);c.scale(w,h)
 const g=c.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,tint);g.addColorStop(.7,tint);g.addColorStop(1,tint.slice(0,7)+'00');oval(c,0,0,1,1,g);c.restore()
 }
 radial(0,1,24,18,winter?'#f4f9ffff':'#e7e3cdee')
 for(let j=0;j<460;j++){
 const x=(r()-.5)*42,z=(r()-.5)*26
 radial(x,z,1+r()*4,.8+r()*2,winter?['#9db4cc29','#fcffff9c','#869fb820','#ffffff9c'][j%4]:['#81946b19','#ada36a1d','#51877a12','#fff8dd30'][j%4])
 }
 for(const [x,z,s] of trees)radial(x,z,s*.57,s*.38,winter?'#56769859':'#69784758')
 for(const [x,z] of sites){
 radial(x,z,5,3.7,winter?'#d6e5efcd':'#e8d6adb0');radial(x+.5,z+.5,3.9,2.45,'#5a493b66')
 }
 for(let i=0;i<15500;i++){
 const x=(r()-.5)*42,y=(r()-.5)*27
 oval(c,x,y,.02+r()*.15,.008+r()*.034,winter?(i%3?'#7188a31a':'#ffffffcc'):i%3?'#77643722':'#fffce37a',r()*.8-.4)
 }
 function trace(ctx,path){
 ctx.beginPath();ctx.moveTo(...path[0])
 for(let i=1;i<path.length;i+=3)ctx.bezierCurveTo(...path[i],...path[i+1],...path[i+2])
 }
 function ribbon(ctx,path,colors){
 trace(ctx,path)
 for(const [w,col] of colors){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()}
 }
 // Fade the complete paving layer so the original ground grain shows through.
 const road=sheet(c.canvas.width)
 road.setTransform(c.getTransform())
 road.lineCap='butt'
 for(const path of routes){
 ribbon(road,path,winter?[[2.05,'#b6c8d5'],[1.92,'#ffffff'],[1.51,'#c7d3d8'],[1.24,'#e0e3e0']]:[[1.9,'#b1915429'],[1.63,'#ab854643'],[1.54,'#f0ddba'],[1.18,'#f4e8c9']])
 // Space the stones continuously across curve joins.
 let prev=path[0]
 for(let j=0;j<(path.length-1)/3;j++){
 for(let k=1;k<=240;k++){
 const p=roadPoint(path,j,k/240),a=Math.atan2(p[1]-prev[1],p[0]-prev[0])
 if(Math.hypot(p[0]-prev[0],p[1]-prev[1])<.45)continue
 road.save();road.translate(...p);road.rotate(a+r()*.28-.14)
 for(let i=-1;i<=1;i+=2){
 road.fillStyle=winter?['#8799a5','#a6aeb1','#b6c1c5','#ccd2d3'][r()*4|0]:['#999483a3','#c3b597','#b6aa92','#dad0b6'][r()*4|0]
 road.beginPath();road.roundRect(-.21+r()*.06,i*.29-.24,.33+r()*.08,.4+r()*.14,.085);road.fill()
 }
 road.restore();prev=p
 }
 }
 }
 road.globalCompositeOperation='destination-out'
 for(const path of routes){
 const fromCenter=path[0].every(n=>n===0)
 const [x,z]=fromCenter?path.at(-1):path[0]
 const [u,v]=fromCenter?path.at(-2):path[1]
 const length=Math.abs(x)>roadEdge?4.1:1.7
 road.save()
 road.translate(x,z);road.rotate(Math.atan2(v-z,u-x))
 const wash=road.createLinearGradient(0,0,length,0)
 for(const stop of [0,.15,.35,.5,.65,.85,1]){
 wash.addColorStop(stop,'rgba(0,0,0,'+(1-stop*stop*(3-2*stop))+')')
 }
 road.fillStyle=wash;road.fillRect(-1,-1.7,length+1,3.4)
 road.restore()
 }
 c.save();c.resetTransform();c.drawImage(road.canvas,0,0);c.restore()
 road.canvas.width=0
 c.lineCap='round'
 // A paved meeting point joins the four paths without a haze over the stones.
 const paving=winter?['#a1b2bd','#aebdc6','#b7c6ce','#a6b6c0']:['#c6b79d','#baac92','#d0c2aa','#c2b49e']
 const joint=winter?'#dee6e9':'#ede1c8'
 oval(c,0,0,1.79,1.79,joint)
 for(const [inner,outer,count,offset] of [[.025,.53,4,.4],[.56,1.12,12,.13],[1.15,1.745,20,0]]){
 for(let k=0;k<count;k++){
 const a=offset+k*2*Math.PI/count,b=a+2*Math.PI/count
 c.beginPath()
 c.arc(0,0,outer,a+.016/outer,b-.016/outer)
 c.arc(0,0,inner,b-.016/inner,a+.016/inner,true)
 c.closePath();c.fillStyle=paving[(k*3+count/4)%4];c.fill()
 }
 }
 for(const radius of [1.65,1.79]){
 c.strokeStyle=winter?'#8097a780':'#89785980';c.lineWidth=.024
 c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.stroke()
 }
 const brook=[[13.28,-7.38],[12.7,-5.8],[14.65,-5.35],[13.84,-4.04],[13.52,-3.47],[12.8,-3.15],[13.12,-2.42]]
 const water=winter?'#83aabd':'#76aaa3'
 ribbon(c,brook,[[1.83,'#77775977'],[1.62,winter?'#ecf6ff':'#e2d5ae'],[1.39,'#628988'],[1.22,water],[.84,'#a7cfcb']])
 for(const [x,z,w,d] of [[13.12,-2.42,1.64,1.22],[13.27,-6.91,1.02,.85]]){
 oval(c,x,z,w,d,water)
 oval(c,x,z,w*.79,d*.74,'#699b9e')
 for(let j=0;j<16;j++)oval(c,x+w*.55*Math.sin(j*9),z+d*.59*Math.cos(j*5),.19,.018,'#d8f6e6ad')
 }
 const river=stream
 ribbon(c,river,winter?[[4.1,'#a9bfcd'],[3.87,'#ffffff'],[3.18,'#83a3b8'],[3.07,'#d6edf5'],[2.52,'#99bfce'],[2.18,'#6999b0'],[1.6,'#87afc4']]:[[3.8,'#aaa77669'],[3.36,'#f9edcf'],[3.1,'#729e99'],[2.92,'#96b7af'],[2.5,'#a3c2ba'],[1.8,'#b2ccc3']])
 trace(c,river);c.lineWidth=2.92
 for(let i=0;i<5500;i++){
 const x=r()*40-20,z=r()*38-17
 if(c.isPointInStroke(1024+x*40,1024+z*40))oval(c,x,z,r()*.53,.012+r()*.02,i%4?'#fffde49f':'#3a676848',-.035)
 }
 for(let i=0;i<430;i++){
 const [x,y]=trees[i%trees.length],px=x+(r()-.5)*3.2,py=y+(r()-.5)*2.2
 for(let j=0;j<4;j++)stroke(c,winter?'#ffffffce':'#45552960',.021,[px,py],[px+r()*.29-.14,py-r()*.26])
 }
 c.globalCompositeOperation='destination-in'
 const fade=c.createRadialGradient(0,0,0,0,0,24)
 fade.addColorStop(0,'black');fade.addColorStop(.67,'black');fade.addColorStop(1,'transparent')
 c.scale(1,.79);c.fillStyle=fade;c.fillRect(-32,-34,64,68)
 return c.canvas
}