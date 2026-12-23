// A separate hit history keeps the launch point still while the body rebounds.
import {groups} from './lineup.mjs'
const motion=new Set(groups.Motion.split(' '))
const tau=2*Math.PI
export function contacts(){
 const hits=new Map()
 function observe(e){
  if(e.type==='race-piercer-sweep')hits.set(e.fighterId,{...e})
  if(e.type==='race-bounce'&&e.surface==='number-line'&&motion.has(e.raceOrbId)){
   const prior=hits.get(e.fighterId)
   hits.set(e.fighterId,{...e,layers:prior?.time===e.time?prior.layers:null})
  }
 }
 function paint(c,p,d,x,y,z,t,b){
  const id=p.raceOrbId
  if(!motion.has(id)||p.raceLayerIndex>=4||p.raceCageActive||!z)return
  const e=hits.get(p.id),age=e?t-e.time:10
  if(e&&e.x==null)e.x=x
  const floor=i=>b.y+b.height*(.25+.1425*i),base=floor(p.raceLayerIndex)
  c.save()
  c.lineCap='round';c.lineJoin='round'
  function line(color,w,...pts){
   c.strokeStyle=color;c.lineWidth=w;c.beginPath()
   for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
   c.stroke()
  }
  if(id==='piercer'&&age>=0&&age<.32&&e.layers?.length){
   // All live walls take the same hit on the same tick. Avoid the central HP column.
   const u=age/.32
   c.globalAlpha=(1-u)**1.6
   for(const i of [e.layerIndex,...e.layers.map(a=>a.layerIndex)]){
    const yy=floor(i)+5
    for(const dir of [-1,1]){
     const edge=b.x+(dir<0?b.width-12:12),end=edge+dir*b.width*(.14+.27*u)
     line('#294777',8,edge,yy,end,yy)
     line('#72dcff',3,edge,yy,end,yy)
     line('#294777',5,edge-6*dir,yy+7,edge,yy+15,edge+6*dir,yy+7)
    }
   }
  }
  c.beginPath();c.rect(b.x,b.y,b.width,base-b.y);c.clip()
  if(id==='speed'&&p.raceSpeed>3){
   const power=Math.min(1,(p.raceSpeed-3)/22)
   c.translate(x,y);c.rotate(Math.atan2(p.raceVy*b.height,p.raceVx*b.width))
   for(const s of [-1,1])line('#1679ed99',3,-.87*z,s*z*.63,-z*(1+power*1.65),s*z*.63)
  }
  if(id==='sticky'&&p.raceStickyUntil>t){
   const left=Math.min(1,(p.raceStickyUntil-t)/.22)
   for(const s of [-1,1]){
    c.beginPath();c.moveTo(x+s*.89*z,y+.39*z)
    c.quadraticCurveTo(x+s*.85*z,base-3,x+s*(1.7+.22*left)*z,base)
    c.lineTo(x,base);c.lineTo(x,y+.5*z);c.fillStyle='#ff9319';c.fill()
    line('#ffe09c',3,x+s*.92*z,y+.57*z,x+s*1.11*z,base-5)
   }
  }
  if(age>=0&&age<.24&&!e.layerBroken){
   const u=age/.24
   c.globalAlpha=1-u
   if(id==='slammy'||id==='gravity'){
    const width=(id==='slammy'?2.7:Math.min(1.7,p.raceGravityLevel*.065))*z
    for(const side of [-1,1]){
     const k=e.x+side*(z*.43+width*u)
     line(d.color,6,k,base-4,k+side*width*.29,base-5)
     if(id==='slammy')line('#c72931',5,k,base-9,k+side*z*.35,base-9-z*(1-u)*.78)
    }
   }
   if(id==='grower'){
    c.strokeStyle='#558d19';c.lineWidth=3
    c.beginPath();c.arc(x,y,z*(1.04+u*.22),0,tau);c.stroke()
   }
   if(id==='whirlwind'||id==='orbital'){
    const indices=e.whirlwindNewLineHitIndices||e.orbitalNewLineHitIndices||[]
    if(indices.length){
     const k=e.x
     for(const s of [-1,1])line('#008dab',4,k+s*z*u,base-4,k+s*z*(u+.62),base-8-z*.32*u)
    }
   }
  }
  c.restore()
 }
 return {observe,paint}
}
