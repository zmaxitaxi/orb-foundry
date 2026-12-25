// Star Weave has three flights. All use the same physical star positions,
// including the moving endpoint of the final segment.
const {PI,sin,cos,atan2,hypot,min,max}=Math
const ink='#171838',white='#fffdf4',gold='#ffcf50'
const flights=[
 ['#26d9b5','#137d94','#9effdf',[0,0,18,-35,49,-58,60,-54,55,-20,21,-4],[0,0,-15,-35,-43,-43,-48,-26,-29,-6]],
 ['#9883ff','#6345b5','#7bfff1',[0,0,10,-42,34,-62,62,-70,43,-34,47,-19],[0,0,-18,-45,-46,-45,-39,-24,-74,-7,-26,-11]],
 ['#ff8aa8','#bc426a','#ffe478',[0,0,7,-39,31,-58,51,-53,59,-35,44,-13],[0,0,-18,-44,-43,-53,-54,-33,-43,-28,-64,-16,-25,-8]]
]
const sat=x=>max(0,min(1,x))
export function starWeave(c,z,n){
 const variant=(z.p.ultimates-1)%3
 const [tint,deep,light,upper,lower]=flights[variant]
 const poly=(color,w,...v)=>{
  c.beginPath()
  for(let i=0;i<v.length;i+=2)c.lineTo(v[i],v[i+1])
  c.closePath()
  if(w){c.strokeStyle=ink;c.lineWidth=w;c.stroke()}
  c.fillStyle=color;c.fill()
 }
 const star=(x,y,r,f)=>{
  c.save();c.translate(x,y);c.scale(r,r);c.rotate(f)
  poly(gold,.23,0,-1,.27,-.29,.91,0,.27,.29,0,1,-.27,.29,-.91,0,-.27,-.29)
  poly(white,0,0,-.75,.14,0,0,.48,-.14,0)
  c.restore()
 }
 function wings(x,y,a,size,t){
  c.save();c.translate(x,y);c.rotate(a);c.scale(size,size)
  for(const side of [-1,1]){
   c.save();c.scale(1,side*(.76+.23*cos(t*.15+variant)))
   poly(deep,9,...lower)
   poly(light,0,-10,-10,-26,-34,-37,-31,-29,-19)
   poly(tint,9,...upper)
   poly(light,0,7,-8,24,-34,43,-45,34,-24)
   poly(white,0,28,-33,38,-51,46,-48,41,-38)
   c.restore()
  }
  poly(gold,7,-33,0,1,-9,25,-6,31,0,25,6,1,9)
  c.restore()
 }
 c.save();c.lineJoin='round';c.lineCap='round'
 const age=n-z.born,origin=z.o
 if(n<z.start){
  const f=sat(age/44),e=f*f*(3-2*f)
  const x=origin.x+(46-origin.x)*e,y=origin.y+(188-origin.y)*e-72*sin(PI*e)
  star(46,188,17+15*f,PI*f/2)
  wings(x,y,-.26,.25+.82*e,age);c.restore();return
 }
 const edges=z.parts.filter(q=>!q.type)
 if(!edges.length){wings(46,188,-.26,1.07,age);c.restore();return}
 const u=z.progress,tip=edges.at(-1).c
 c.beginPath();c.moveTo(46,188)
 for(const q of edges)c.lineTo(q.c.x,q.c.y)
 for(const [col,w] of [[ink,23],[deep,16],[light,8]]){
  c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 for(const [i,q] of edges.entries()){
  const {b,c:d}=q,phase=sat((9*u-i)*1.6)
  const s=variant===1?1-(u*3)%1:variant===2?.5+.5*sin(u*15+i):(u*3)%1
  if(hypot(d.x-b.x,d.y-b.y)>95)star(b.x+(d.x-b.x)*s,b.y+(d.y-b.y)*s,10,0)
  const r=30+12*sin(PI*phase)+4*cos(19*u-i)
  star(b.x,b.y,r,(1-phase)*PI*.5)
 }
 const last=edges.at(-1),a=atan2(tip.y-last.b.y,tip.x-last.b.x)
 // Turn into each corner over several frames rather than flipping instantly.
 const prev=edges.at(-2),old=prev?atan2(prev.c.y-prev.b.y,prev.c.x-prev.b.x):-.26
 const turn=atan2(sin(a-old),cos(a-old))*sat((u*9-edges.length+1)*2.6)
 const end=sat((u-7/9)*4.5)
 wings(tip.x,tip.y,old+turn+end*PI*.55,1.07+.23*end,age)
 c.restore()
}
