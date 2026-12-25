// Contact response for the opt-in Arsenal ruleset. Density, launch direction
// and recovery belong to the attack, independent of who is winning.
const groups={
 cut:'Foil Slice Rift Dusk Zenith Zip Brine Fold',
 crush:'Thud Stack Crash Mason Cinder Butter Knuckle Lance',
 pull:'Anchor Bobber Tether Poles Vortex',
 pin:'Buzz Bloom Grove Skitter Doodle Inky Dune',
 shock:'Chime Wisp Pixel Bang Arc Nimbus Prism',
 chill:'Drift Mist Doze',
 burst:'Flare Nova Ember Hiss Thorn',
 bank:'Tilt Lucky Toot Toad Pip Halo',
 shot:'Pack Rivet Scope Dealer Crypt'
}
export const response=Object.fromEntries(Object.entries(groups).flatMap(([k,names])=>names.split(' ').map(n=>[n,k])))
export function impulse(s,p,t,a,v,source){
 const kind=response[p.name],x=Math.cos(a),y=Math.sin(a)
 const scale=1+.08*p.rank,along=t.vx*x+t.vy*y,across=t.vy*x-t.vx*y
 const force=Math.min(1220,410+v*31)*scale
 let normal=Math.max(force,along+force*.38),side=across*.8
 switch(kind){
 case 'pull':normal=-force*.91;side=across*.4;break
 case 'pin':normal=force*.38;side=across*.22;t.slow=Math.max(t.slow,s.n+23);break
 case 'crush':normal=Math.max(1020,force*1.35);side*=.44;break
 case 'chill':normal=force*.69;side*=.4;t.slow=Math.max(t.slow,s.n+38);break
 case 'cut':side+=(p.spin||p.side)*force*.41;break
 case 'shock':normal=force*1.26;side*=.32;break
 case 'bank':normal=Math.max(force,Math.abs(along)+340);side=across;break
 case 'burst':normal=force*1.15;break
 case 'shot':if(source?.model){normal=force*1.19;side*=.6}break
 }
 const limit=Math.min(1,1650/(Math.hypot(normal,side)||1))
 t.vx=(normal*x-side*y)*limit;t.vy=(normal*y+side*x)*limit
 t.launch=s.n+(kind==='crush'?17:10)
}

// Follow the same material point along a moving capsule. Adjacent links of
// a polyline share one contact, so a seam cannot award multiple hits.
export function surface(t,part,prev){
 const b=part.b,c=part.c,dx=c.x-b.x,dy=c.y-b.y
 const u=Math.min(1,Math.max(0,((t.x-b.x)*dx+(t.y-b.y)*dy)/(dx*dx+dy*dy||1)))
 const x=b.x+dx*u,y=b.y+dy*u
 let vx=0,vy=0
 if(prev&&prev.skin===part.skin){
  vx=(x-prev.b.x-(prev.c.x-prev.b.x)*u)*120
  vy=(y-prev.b.y-(prev.c.y-prev.b.y)*u)*120
  if(Math.hypot(vx,vy)>4200)vx=vy=0
 }
 const gap=Math.hypot(t.x-x,t.y-y)
 const a=gap>.01?Math.atan2(t.y-y,t.x-x):Math.atan2(vy-t.vy,vx-t.vx)
 return {x,y,gap,a,vx,vy}
}
export function rebound(t,point,n){
 const x=Math.cos(point.a),y=Math.sin(point.a)
 const inward=(point.vx-t.vx)*x+(point.vy-t.vy)*y
 if(inward<=0)return
 const impulse=Math.min(2200,1.65*inward)
 t.vx+=x*impulse;t.vy+=y*impulse
 const cap=Math.min(1,1620/(Math.hypot(t.vx,t.vy)||1))
 t.vx*=cap;t.vy*=cap;t.launch=n+10
}
