import {attacks} from './growth.mjs'
const {min,max,sin,cos,PI,hypot,atan2}=Math
const clamp=(x,l,h)=>min(h,max(l,x))
export const crush=p=>1+.075*attacks(p)
export const pull=p=>1+.14*attacks(p)
export const swing=p=>1+.05*attacks(p)
export const chargeTicks=34
export const bellHalfPeriod=70
export const fieldStrength=1750
export const fieldInner=96
export const fieldAt=d=>fieldStrength*(1-d/1150)
export const crushPower=p=>10*crush(p)

// Snapshot earned power on cast. Neither incidental contacts during a move
// nor time spent waiting in another ability can accelerate a live collider.
export function prepare(s,z){
 const {p,design}=z
 if(!s.showcase||p.name!==design)return false
 switch(design){
 case 'Crash':
  z.level=4;z.d=crushPower(p);z.forceScale=crush(p)
  break
 case 'Chime':{
  s.zones=s.zones.filter(q=>q.p!==p||q.design!=='Chime')
  z.level=3;z.d=10;z.tempo=swing(p)
  z.start=z.born+16
  z.end=z.start+124
  z.length=clamp(z.center.y+10,140,791)
  z.span=min(133,z.length*.49)
  z.pivot=clamp(z.center.x,185+z.span,715-z.span)
  break
 }
 case 'Poles':
  z.start=z.born+10;z.end=z.start+chargeTicks+98
  z.level=1;z.d=14.25;z.field=pull(p);z.method='sling'
  z.anchor={x:clamp(z.o.x,80,820),y:clamp(z.o.y,80,820)}
  break
 default:return false
 }
 z.reworked=true
 p.castSize=z.level
 return true
}
export function bellPose(z,n,node,bar){
 const age=max(0,n-z.start)
 // Parallel pendulums on separate pivots. The small phase lag lets them
 // chime in sequence without the cables intersecting.
 for(let i=-1;i<=1;i++){
  const x=z.pivot+i*145
  const phase=PI*age*z.tempo/bellHalfPeriod-i*.29
  const a=z.sign*Math.asin(z.span/z.length)*cos(phase)
  const b={x:x+z.length*sin(a),y:z.length*cos(a)}
  bar({x,y:0},b,4,'cord',null,false)
  node(b,43,'bell')
  Object.assign(z.parts.at(-1),{tilt:-a,phase})
 }
}
export function slingPose(z,n,node){
 const age=n-z.start
 const d=age-chargeTicks
 const a=z.lock??z.a
 const reach=d<0?91:91+d*13
 const b={x:z.anchor.x+reach*cos(a),y:z.anchor.y+reach*sin(a)}
 node(b,39,'steel',null,d>=0)
}
export function aimSling(z,t,n){
 const age=n-z.start
 if(age<0||age>chargeTicks)return
 const dx=t.x-z.anchor.x,dy=t.y-z.anchor.y
 if(age>=chargeTicks-4){
  if(z.lock!=null)return
  const lead=clamp((hypot(dx,dy)-91)/1550+.033,0,.28)
  z.lock=atan2(dy+lead*t.vy,dx+lead*t.vx)
 }else z.a=atan2(dy,dx)
}
export function drawField(z,t,shots){
 for(const obj of [t,...shots]){
  if(obj.dead||obj.p?.team===z.p.team)continue
  const dx=z.anchor.x-obj.x,dy=z.anchor.y-obj.y,d=hypot(dx,dy)
  if(d<fieldInner||d>690)continue
  const power=z.field*fieldAt(d)/120
  obj.vx+=power*dx/d;obj.vy+=power*dy/d
 }
}
