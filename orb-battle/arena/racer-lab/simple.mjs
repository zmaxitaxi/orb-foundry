import {motion} from './motion.mjs'
import {suns} from './ids.mjs'
import {mark} from './marks.mjs'
const tau=Math.PI*2
export function plain(r,skin){
 // Keep the original renderer in charge of every ability, child and impact.
 const unit=r.drawRaceOrbUnit.bind(r),emblem=r.drawRaceOrbEmblem.bind(r)
 r.drawRaceAbilityBar=()=>{} // the full-height HUD sits outside the compact board
 r.drawRaceOrbEmblem=(c,d,z,p)=>{
  if(['trifecta','ying-yang','integral','gravity','factorial','x-squared','cubed','multiplier','double','tripler','100x','scissor','prime','infinity','sniper'].includes(d.id))mark(c,d.id,0,0,z,d.color)
  else if(['sylvester','lucas','rain'].includes(d.id)){
   c.save();c.fillStyle='#fff';c.font='bold '+z+'px Arial';c.textAlign='center';c.textBaseline='middle'
   if(d.id==='rain'){
    for(let i=-1;i<=1;i++){c.beginPath();c.arc(i*z*.39,(i===0?.23:-.08)*z,z*.135,0,tau);c.fill()}
   }else c.fillText(d.id==='lucas'?'L':'S',0,0)
   c.restore()
  }else emblem(c,d,z,p)
 }
 r.drawRaceOrbUnit=(c,d,x,y,z,p,t)=>{
  if(['batman','godzilla','flash'].includes(d.id))d={...d,id:'neutral'}
  unit(c,d,x,y,z,p,t)
 }
 r.drawRaceGodzilla=(c,p,x,y,z)=>unit(c,{id:'neutral',color:'#262633'},x,y,z,p)
 r.drawRaceBatWings=()=>{}
 motion(r)
 const draw=r.drawRaceOrb.bind(r)
 r.drawRaceOrb=(c,p,d,x,y,z,t,rect)=>{
  if(skin?.racer===p.raceOrbId&&!suns[p.raceOrbId])d={...d,color:skin.color}
  draw(c,p,d,x,y,z,t,rect)
 }
}
