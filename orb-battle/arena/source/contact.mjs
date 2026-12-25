// Solid edges in regalia.relic's grip space. Include guards and shafts on a physical swing.
const hook=[[18,-3],[21,-9],[31,-13],[38,-8],[41,2],[38,13],[28,21],[15,23],[26,14],[28,6],[26,-1]]
const shapes={
 Dusk:[hook,[[15,-5],[24,-16],[35,-18],[28,-13],[24,-6]]],
 Rift:[hook,[[15,-3],[19,-12],[28,-17],[23,-10],[24,-6]]],
 Zenith:[[[10,-5],[16,-8],[32,-4],[41,0],[32,4],[16,8],[10,5]]],
 Lance:[[[13,-12],[41,0],[13,12]]],
 Thud:[[[17,-15],[40,-15],[40,-7],[38,-7],[38,7],[40,7],[40,15],[17,15]]],
 Mason:[[[18,-15],[35,-15],[35,-7],[32,-5],[32,4],[39,14],[31,12],[26,7],[21,7],[21,-5],[18,-7]]],
 Doodle:[[[17,-3],[30,-4],[41,0],[30,4],[17,3]]],
 Butter:[[[21,-10],[39,-10],[39,10],[21,10]]]
}
const {sin,cos,hypot,min,max,PI}=Math
export function edges(p,w,n){
 const c=cos(w.angle),s=sin(w.angle),flip=w.flip??(w.age<43&&p.swingSide?p.swingSide:p.side)
 const world=(x,y)=>({x:p.x+x*c-y*s,y:p.y+x*s+y*c})
 if(w.longGrip&&p.name==='Foil'){
  const {guard,half,tip}=swordProfile(w.length)
  return [
   [[40,-7],[guard,-7],[guard,7],[40,7]],
   [[guard-6,-38],[guard+6,-38],[guard+6,38],[guard-6,38]],
   [[guard,-half],[tip,-half],[w.length,0],[tip,half],[guard,half]]
  ].map(poly=>poly.map(([x,y])=>world(x,y)))
 }
 let polygons=shapes[p.name==='Foil'?'Zenith':p.name]
 if(p.name==='Knuckle'){
  return [-1,1].map(j=>{
   const b=w.active&&j===Math.sign(c)?world(w.length-17,0):{x:p.x+j*78,y:p.y}
   b.y+=7*sin(n/15+j)
   return Array.from({length:16},(_,i)=>({x:b.x+36*cos(i*PI/8),y:b.y+36*sin(i*PI/8)}))
  })
 }
 if(p.name==='Tether')polygons=[Array.from({length:16},(_,i)=>{
  const a=n/60+i*PI/8,r=i%2?10:14
  // Added links move a fixed-size mace head along the chain.
  return [w.longGrip?40+(r*cos(a)-10)*160/(w.length-40):30+r*cos(a),r*sin(a)]
 })]
 if(p.name==='Slice')polygons=[-1,1].map(j=>{
  const a=j*(.45-.42*w.kick)
  return [[-2,-3],[27,0],[2,4]].map(([x,y])=>[14+x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)])
 })

 if(w.longGrip&&p.name==='Lance')polygons=[[[17,-8],[41,0],[17,8]],[[15,-9],[17,-9],[17,9],[15,9]]]
 if(w.solid){
  const shaft=w.longGrip&&p.name==='Tether'?40-1600/(w.length-40):25
  polygons=[...polygons,[[0,-2.5],[shaft,-2.5],[shaft,2.5],[0,2.5]]]
  if(p.name==='Zenith'||p.name==='Foil'&&!w.longGrip)for(const j of [-1,1]){
   polygons.push([[8,2*j],[5,11*j],[14,10*j],[19,4*j]])
   if(p.name==='Zenith')polygons.push([[12,2*j],[23,4*j],[34,10*j],[20,8*j],[15,11*j]])
   else polygons.push([[6,3*j],[9,14*j],[17,14*j],[14,9*j],[11,11*j]])
  }
 }
 return polygons.map(poly=>poly.map(([x,y])=>world(40+x*(w.length-40)/40,4*y*flip)))
}
export function closest(t,b,c){
 const x=c.x-b.x,y=c.y-b.y,k=max(0,min(1,((t.x-b.x)*x+(t.y-b.y)*y)/(x*x+y*y||1)))
 return {x:b.x+k*x,y:b.y+k*y}
}
export function touch(polys,t){
 let best=Infinity,hit,inside=false
 for(const poly of polys){
  let odd=false,b=poly.at(-1)
  for(const c of poly){
   const q=closest(t,b,c),d=hypot(t.x-q.x,t.y-q.y)
   if(d<best){best=d;hit=q}
   if((b.y>t.y)!==(c.y>t.y)&&t.x<b.x+(t.y-b.y)*(c.x-b.x)/(c.y-b.y))odd=!odd
   b=c
  }
  inside||=odd
 }
 if(inside)hit.embedded=true
 return inside||best<=t.r?hit:null
}
export function crossing(left,right){
 for(const l of left)for(const r of right){
  let a=l.at(-1)
  for(const b of l){
   let c=r.at(-1)
   for(const d of r){
    const x=b.x-a.x,y=b.y-a.y,u=d.x-c.x,v=d.y-c.y,k=x*v-y*u
    if(k){
     const h=((c.x-a.x)*v-(c.y-a.y)*u)/k,j=((c.x-a.x)*y-(c.y-a.y)*x)/k
     if(h>=0&&h<=1&&j>=0&&j<=1)return {x:a.x+h*x,y:a.y+h*y}
    }
    c=d
   }
   a=b
  }
 }
}

// Fixed hilt and crossguard. Length grows faster than blade thickness.
export function swordProfile(length){
 const half=14+4*Math.log2(Math.max(1,length/280))
 return {guard:94,half,tip:length-2.8*half}
}
