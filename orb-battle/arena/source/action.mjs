// Local +X is the weapon axis. Physics and drawing share the same grip and tip.
const {sin,cos,min,max,PI,atan2,hypot}=Math
const sat=x=>min(1,max(0,x))
const smooth=x=>sat(x)**2*(3-2*sat(x))
export const ordnance={
 // velocity, damage, collision radius, muzzle distance
 Scope:[1880,10,12,232], Pixel:[1000,4,14,184], Rivet:[1420,6,17,191],
 Brine:[1080,7,23,213], Anchor:[730,8,34,184], Grove:[1290,6,12,177],
 Dealer:[960,5,19,151], Inky:[880,5,18,181]
}
export const swings={
 // reach, arc, edge radius, damage
 Thud:[204,2.9,48,10],Knuckle:[166,-1.1,42,8],Tether:[248,5.8,39,8],
 Slice:[218,0,21,7],Lance:[282,0,17,9],Rift:[220,3.7,33,9],
 Dusk:[201,-3.35,34,7],Zenith:[242,4.6,24,9],Mason:[184,2.22,38,6],
 Butter:[175,-2.5,27,5],Doodle:[191,.9,13,5]
}
export function stance(p,t,n,signature=false){
 const id=p.name,age=n-p.cast,wind=smooth(1-(p.next-n)/30),dir=atan2(t.y-p.y,t.x-p.x)
 const shot=ordnance[id],swing=swings[id],side=p.casts%2?1:-1
 const idle=dir-.33*p.side+.085*sin(n*.055+p.i)
 const aimed=p.bearing??dir
 let angle=idle+atan2(sin(dir-idle),cos(dir-idle))*wind
 let length=shot?.[3]??swing?.[0]??167,active=false,kick=0
 if(swing){
  const [reach,arc,r,d]=swing
  if(id==='Lance'){
   const run=smooth((age-9)/12)*(1-smooth((age-54)/13))
   return {angle:age<67?aimed-p.swingSide*.85*(1-run):idle,length:signature?245:245+17*p.rank,kick:run,active:age>=18&&age<=55,r,d,age,from:66}
  }
  if(id==='Zenith'&&age<91){
   const second=age>=44,frame=age%44,progress=smooth(frame/40)
   return {angle:aimed+side*(second?-1:1)*(progress-.5)*3.9,length:reach*(second&&!signature?1.25:1),kick:sin(progress*PI),active:frame>=6&&frame<37,r,d:second?11:7,age,from:68}
  }
  const q=smooth(age/43),back=smooth((age-44)/37),strength=sin(q*PI)
  const sign=['Knuckle','Thud','Butter'].includes(id)?(age<81?p.swingSide:p.side):side
  const travel=arc*sign
  const target=age<81?aimed+(q-.5)*travel:dir+.5*travel
  if(age<81)angle=target+back*atan2(sin(idle-target),cos(idle-target))
  else angle-=wind*.5*travel
  kick=strength
  // A jab moves the glove. Other signature grips rotate as rigid weapons.
  if(signature)length=reach*(id==='Knuckle'?1+.55*strength-.16*wind:1)
  else length=reach*(1+p.rank*.07+(id==='Knuckle'?.55:.12)*strength-.16*wind)
  active=age>=7&&age<=36&&(id!=='Slice'||strength>.87)
  return {angle,length,kick,active,r,d,age,from:id==='Thud'||id==='Tether'||id==='Knuckle'?length-r:85}
 }
 if(shot){
  const recoil=n-(p.fired??-100)
  kick=max(0,1-recoil/18)**2
  if(age<43)angle=aimed
  else if(wind)angle+=wind*atan2(sin(sight(p,t)-dir),cos(sight(p,t)-dir))
  if(recoil>0)angle-=kick*.26*p.side
  length-=kick*21
 }else{
  kick=max(0,1-age/36)
  angle+=p.side*(kick*.94-wind*.74)
 }
 return {angle,length,kick,active,age}
}
export function sight(p,t){
 const secs=min(.38,max(0,hypot(t.x-p.x,t.y-p.y)-(ordnance[p.name]?.[3]??0))/(ordnance[p.name]?.[0]??1350))
 const bank=v=>900-Math.abs(900-Math.abs(v))
 return atan2(bank(t.y+t.vy*secs)-p.y,bank(t.x+t.vx*secs)-p.x)
}
