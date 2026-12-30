export const kinds={humor:'재미',era:'시대·문화',detail:'눈썰미'}
// Returns the reasons a stage cannot be shown; an empty list means it is fine.
export function problems(s,tax){
 const bad=[],text=v=>typeof v==='string'&&v.trim()!=='',unit=v=>typeof v==='number'&&v>=0&&v<=1
 if(!/^[a-z0-9-]+$/.test(s.id))bad.push('id는 영문 소문자·숫자·붙임표만')
 for(const k of ['title','origImage','diffImage'])if(!text(s[k]))bad.push(k+' 없음')
 if(typeof s.enabled!=='boolean')bad.push('enabled는 true/false')
 if(!(s.timeLimitSec>0))bad.push('timeLimitSec는 0보다 큰 수')
 for(const k of ['eras','cultures']){
  if(!Array.isArray(s[k])||!s[k].length)bad.push(k+' 없음')
  else for(const id of s[k])if(!tax[k].some(t=>t.id===id))bad.push(k+'에 없는 분류: '+id)
 }
 if(!Array.isArray(s.differences)||!s.differences.length)bad.push('differences 없음')
 else s.differences.forEach((d,i)=>{
  if(!unit(d.x)||!unit(d.y)||!(d.r>0&&d.r<=.5))bad.push(i+1+'번 좌표(x·y 0~1, r 0~0.5)')
  if(d.area&&!(d.area.length&&d.area.every(a=>a.length===4&&a.every(unit)&&a[0]<a[2]&&a[1]<a[3])))bad.push(i+1+'번 area')
  if(!Object.hasOwn(kinds,d.kind))bad.push(i+1+'번 kind는 '+Object.keys(kinds).join('·')+' 가운데 하나')
  if(!text(d.title)||!text(d.explanation))bad.push(i+1+'번 title·explanation 없음')
 })
 return bad
}
export const count=(list,k)=>Math.min(list.length,k)
// Draws 5 to 7 candidates for one round, always with something funny to start on, in their registered order.
export function pick(list,rand=Math.random){
 const n=count(list,5+Math.floor(rand()*3)),deck=list.map((d,i)=>i)
 for(let i=deck.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
 const fun=deck.findIndex(i=>list[i].kind==='humor');if(fun>=n)[deck[n-1],deck[fun]]=[deck[fun],deck[n-1]]
 return deck.slice(0,n).sort((a,b)=>a-b).map(i=>list[i])
}
// x and r are fractions of the width, y of the height. `least` keeps small targets tappable, in pixels.
export function hit(list,x,y,w,h,least=22){
 let best=-1,near=Infinity
 list.forEach((d,i)=>{const far=Math.hypot((x-d.x)*w,(y-d.y)*h);if(far<=Math.max(d.r*w,least)&&far<near){best=i;near=far}})
 return best
}
