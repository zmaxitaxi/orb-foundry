import {ORB_RACERS,ORB_RACE_GROUPS} from './legacy/orb-race.js'
export const ids=Object.keys(ORB_RACERS)
export const label=k=>({lucas:'Lucas',rgb:'RGB','x-power':'Xˣ','super-x-power':'Super X^X','100x':'100x'}[k]||ORB_RACERS[k].name.toLowerCase().replace(/\b[a-z]/g,c=>c.toUpperCase()))
export const group=k=>ORB_RACE_GROUPS.find(g=>g.orbIds.includes(k))?.id||'other'
export const family=id=>({suns:'Sun',bombs:'Bomb',math:'Math','power-math':'Math'}[group(id)]||'Motion')
export const theme=ids=>ids.some(i=>family(i)==='Sun')?'Solar':ids.some(i=>family(i)==='Bomb')?'Fuse':ids.some(i=>family(i)==='Math')?'Numbers':'Momentum'
export const suns={'purple-sun':['Purple','#7631c8','#f3aaff'],'blue-sun':['Blue','#1443b6','#59eaff'],'phase-two-sun':['PhaseTwo','#d13911','#ffbf43'],'phase-three-sun':['PhaseThree','#ec970b','#fffa9a']}
export function color(id,charge=0){
 const sun=suns[id]
 if(!sun)return ORB_RACERS[id].color
 const parse=(s,i)=>parseInt(s.slice(i,i+2),16)
 return '#'+[1,3,5].map(i=>Math.round(parse(sun[1],i)*(1-charge)+parse(sun[2],i)*charge).toString(16).padStart(2,'0')).join('')
}
