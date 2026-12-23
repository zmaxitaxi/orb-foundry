// Clip the visible discharge to the open chamber. Only the simulation owns HP.
const tau=2*Math.PI, sat=x=>Math.min(1,Math.max(0,x))
const ease=x=>sat(x)**2*(3-2*sat(x))
export function rays(x,y,w,h,age){
 const spin=.19+age*1.42+.38*(1-Math.exp(-age*5))
 return Array.from({length:8},(_,i)=>{
  const angle=spin+i*tau/8,dx=Math.cos(angle),dy=Math.sin(angle)
  const horizontal=(dx>0?w-x:-x)/dx,vertical=(dy>0?h-y:-y)/dy
  const d=Math.min(horizontal,vertical)
  return {angle,d,x:x+dx*d,y:y+dy*d,normal:horizontal<vertical?(dx>0?Math.PI:0):(dy>0?-Math.PI/2:Math.PI/2)}
 })
}
function star(c,x,y,r,color){
 c.beginPath()
 for(let i=0;i<8;i++){
  const a=i*tau/8,z=i%2?r*.25:r
  c.lineTo(x+Math.cos(a)*z,y+Math.sin(a)*z)
 }
 c.closePath();c.fillStyle=color;c.fill()
}
export function flare(c,p,rect,X,Y,z,t){
 const active=p.racePurpleSunActive,age=t-p.racePurpleSunActiveUntil+5
 const until=p.racePurpleSunNextReadyAt-t
 const gather=active?1:ease(1-until/1.25),fade=active?1:p.racePurpleSunUses?1-ease((5-until)/.48):0
 if(!active&&!gather&&!fade)return
 const w=rect.width,h=(.25+.1425*Math.min(4,p.raceLayerIndex))*rect.height
 const x=X-rect.x,y=Y-rect.y
 if(y<0||y>h||p.raceFinishExploded)return
 c.save();c.translate(rect.x,rect.y);c.beginPath();c.rect(0,0,w,h);c.clip()
 const field=Math.max(gather*.84,fade)
 c.globalAlpha=field
 const bg=c.createRadialGradient(x,y,0,x,y,Math.max(w*.65,h))
 bg.addColorStop(0,'#6620a2');bg.addColorStop(.42,'#270c50');bg.addColorStop(1,'#100b28')
 c.fillStyle=bg;c.fillRect(0,0,w,h)
 for(let i=0;i<45;i++){
  const u=(i*.61803399+t*.013)%1,v=(i*.41421+1-t*.026%1)%1
  const r=1.15+.74*Math.cos(i+t*3)
  c.fillStyle='#f1ceff91';c.fillRect(w*u,h*v,r*1.6,r*1.6)
 }
 c.strokeStyle='#b777ff';c.lineWidth=6;c.strokeRect(3,3,w-6,h-6)
 if(!active){
  if(gather){
   c.translate(x,y);c.rotate(t*1.3)
   for(let i=0;i<16;i++){
    c.rotate(tau/16)
    const u=(t*1.64+i*.618)%1
    c.globalAlpha=gather*Math.sin(Math.PI*u)
    c.fillStyle='#ffe8ff';c.fillRect(z*(1.15+5*(1-u)**2),-1.9,6+28*(1-u),3.8)
   }
  }
  c.restore();return
 }
 const onset=ease(age/.095),kick=(1-ease(age/.41)),power=1+.09*Math.sin(age*tau*4)+kick*.72
 const beams=rays(x,y,w,h,age)
 c.globalAlpha=1
 for(const {angle,d} of beams){
  c.save();c.translate(x,y);c.rotate(angle)
  const width=z*.155*power,len=Math.min(d,onset*w)
  for(const [k,color] of [[3.55,'#a434ff44'],[2.05,'#bb39ff99'],[1.24,'#de75ff'],[.55,'#fffaff']]){
   const a=width*k
   c.fillStyle=color;c.beginPath();c.moveTo(0,-a*.69);c.lineTo(len,-a);c.lineTo(len,a);c.lineTo(0,a*.69);c.fill()
  }
  c.restore()
 }
 for(const [i,b] of beams.entries()){
  if(b.d>onset*w)continue
  c.save();c.translate(b.x,b.y);c.rotate(b.normal)
  const q=1+.21*Math.cos(i+age*26)
  const heat=c.createRadialGradient(0,0,0,0,0,48*q)
  heat.addColorStop(0,'#ffffff');heat.addColorStop(.26,'#ff9bffbf');heat.addColorStop(1,'#fb3fff00')
  c.fillStyle=heat;c.fillRect(-60,-60,120,120)
  star(c,2,0,23*q,'#fff')
  for(let j=0;j<4;j++){
   const s=(age*3.6+i*.21+j*.382)%1
   c.globalAlpha=(1-s)**.8
   const u=(j%2?1:-1)*s*(j<2?47:68),v=s*(j<2?51:23)
   c.strokeStyle=j<2?'#fff':'#ff96f3';c.lineWidth=3.3
   c.beginPath();c.moveTo(v,u);c.lineTo(v*.69,u*.73);c.stroke()
  }
  c.restore()
 }
 c.translate(x,y)
 c.strokeStyle='#f5c6ff';c.lineWidth=3.5;c.globalAlpha=.82
 c.beginPath();c.arc(0,0,z*1.21,0,tau);c.stroke()
 if(kick>0){
  c.globalAlpha=kick;c.lineWidth=8*kick;c.beginPath();c.arc(0,0,z+age*790,0,tau);c.stroke()
 }
 c.restore()
}
