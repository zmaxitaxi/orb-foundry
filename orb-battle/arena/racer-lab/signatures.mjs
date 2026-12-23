import {auxiliary} from './reserve-count.mjs'
import {force,installForce} from './reserve-force.mjs'
import {reserveMotion} from './reserve-motion.mjs'
import {stellar,sky} from './stellar.mjs'
import {steel} from './steel.mjs'
import {life} from './life.mjs'
import {kinetic} from './kinetic.mjs'
import {spectacle} from './spectacle.mjs'
import {contacts} from './contact.mjs'
import {precision,precise} from './precision.mjs'
const replaced=new Set(['miner','ricochet','magnet','leech','speed-impact','super-slammy','needle','crusher','countdown','lazer','rgb','lag','ying-yang','antimatter-bomb','sticky','piercer','slammy','rain','artists','architect','black-hole'])
import {quiet} from './lineup.mjs'
import {artistry} from './artistry.mjs'
import {chamber} from './chamber.mjs'
import {gear} from './gear.mjs'
import {vector} from './vector.mjs'
import {first32,notes as a} from './first32.mjs'
import {middle32,notes as b} from './middle32.mjs'
import {last32,notes as c,solarStyles} from './last32.mjs'
import {ids} from './ids.mjs'
export const descriptions={...a,...b,...c}
const draw=Object.fromEntries(ids.map((id,i)=>[id,[first32,middle32,last32][i>>5]]))
export function identified(e,m){
 if(e.raceOrbId||!e.fighterId)return e
 return {...e,raceOrbId:m.fighters.find(f=>f.id===e.fighterId)?.raceOrbId}
}
export function install(r){
 const recent=new Map(),contact=contacts()
 // The legacy midnight pulse uses full-screen coordinates. The compact
 // renderer uses the stopped dial and frozen lane effects instead.
 r.drawRaceTimeBombPulses=()=>{}
 r.drawRaceBerserkerAxe=()=>{}
 r.drawRaceDraftmasterUpgradeCallout=()=>{}
 r.observe=e=>{
  contact.observe(e)
  if(!e.fighterId||!e.type.startsWith('race-')||['race-finish','race-layer-break'].includes(e.type))return
  const old=recent.get(e.fighterId)
  if(e.type==='race-bounce'&&old&&old.type!=='race-bounce'&&e.time-old.time<.68)return
  recent.set(e.fighterId,e)
 }
 solarStyles(r);vector(r);gear(r);installForce(r);artistry(r);chamber(r)
 const motion=kinetic(r)
 const native=r.drawRaceOrb.bind(r)
 r.drawRaceOrb=(c,p,d,x,y,z,t,rect)=>{
  // The singularity is centered on the whole simulation field. In the
  // short layout that spot can be occupied by a live number wall.
  const singularity=p.raceBlackHoleActive&&['black-hole','roulette','all-in-one'].includes(p.raceOrbId)
  if(singularity)y=rect.y+rect.height*(.25+.1425*Math.min(p.raceLayerIndex,4))*.5
  sky(c,p,d,x,y,z,t,rect)
  motion(c,p,d,x,y,z,t,rect,false)
  native(c,p,d,x,y,z,t,rect)
  if(p.raceFinishExploded||p.raceDestroyedByHydrogenBomb||p.raceDestroyedByTsarBomb||p.raceDestroyedByAllInOne||p.raceChargerVisible===false||p.raceBlackHoleVisible===false&&p.raceOrbId==='black-hole')return
  const e=recent.get(p.id)
  c.save()
  if(p.raceLayerIndex<4){
   c.beginPath();c.rect(rect.x,rect.y,rect.width,rect.height*(.25+.1425*p.raceLayerIndex));c.clip()
  }
  if(precise.has(p.raceOrbId))precision(c,p,d,x,y,z,t,rect,e)
  else if(!quiet.has(p.raceOrbId)&&!replaced.has(p.raceOrbId))draw[p.raceOrbId]?.(c,p,x,y,z,t,rect,e||null)
  c.restore()
  spectacle(c,p,d,x,y,z,t,rect,e)
  stellar(c,p,d,x,y,z,t,rect,e)
  steel(c,p,d,x,y,z,t,rect,e)
  life(c,p,d,x,y,z,t,rect,e)
  auxiliary(c,p,x,y,z,t,rect)
  reserveMotion(c,p,d,x,y,z,t,rect,e)
  force(c,p,d,x,y,z,t,rect,e)
  contact.paint(c,p,d,x,y,z,t,rect)
  motion(c,p,d,x,y,z,t,rect,true)
 }
}
