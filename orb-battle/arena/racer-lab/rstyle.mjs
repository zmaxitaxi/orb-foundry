import {installPhases} from './phase-art.mjs'
import {phase,stages,criticalShare,drainStep,jetGain,growthImpact,inheritShare,ringSpeed} from './phases.mjs'
import {arithmetic} from './math-readout.mjs'
import {install} from './signatures.mjs'
import {fracture} from './motion.mjs'
import {plain} from './simple.mjs'
export const bg='#fff5e7', ink='#0d0b11'
export function type(c,s,x,y,size,fill,w=1000,stroke=0,align='center',font='Impact'){
 c.save();c.textAlign=align;c.font=size+'px '+font;c.textBaseline='middle';c.lineJoin='round'
 if(stroke){c.lineWidth=stroke;c.strokeStyle=ink;c.strokeText(String(s),x,y,w)}
 c.fillStyle=fill;c.fillText(String(s),x,y,w);c.restore()
}
export function frame(c,x,y,w,h,fill,stroke=0){c.fillStyle=fill;c.fillRect(x,y,w,h);if(stroke){c.strokeStyle=ink;c.lineWidth=stroke;c.strokeRect(x,y,w,h)}}
export function circle(c,x,y,r,col,stroke=0){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill();if(stroke){c.lineWidth=stroke;c.strokeStyle=ink;c.stroke()}}
import {ORB_RACERS} from './legacy/orb-race.js'
export function layout(r,args){
 const names=args.slice(4,6), skin=args[6], colors=args.slice(0,2).map(k=>skin?.racer===k?skin.color:({meteor:'#ff803e','black-hole':'#b291f8','blue-sun':'#15ccf7','time-bomb':'#ffbc4e','antimatter-bomb':'#ff689d','reality-bomb':'#ff5864',lucas:'#139d86',piercer:'#93a1b8',whirlwind:'#62dbea'}[k]||ORB_RACERS[k].color))
 // Dark fills need separation from the black stroke in the race HUD.
 for(let i=0;i<colors.length;i++){
  const rgb=colors[i].slice(1).match(/../g)?.map(v=>parseInt(v,16))
  if(rgb?.length===3&&rgb[0]*.3+rgb[1]*.59+rgb[2]*.11<80)colors[i]='#'+rgb.map(v=>Math.round(v*.54+112).toString(16)).join('')
 }
 plain(r,skin);install(r);installPhases(r)
 const state=[{},{}]
 // Keep live HP readable. The two edges contract on weakened walls and spread on strengthened ones.
 r.drawRaceRealityLayerShift=(c,effects,team,layer,x,y,w,h)=>{
  const shift=effects?.findLast(e=>e.teamIndex===team&&e.layerIndex===layer&&e.from>0&&e.age<e.lifetime)
  if(!shift)return
  const u=shift.age/shift.lifetime,weak=shift.to<shift.from
  c.save();c.globalAlpha*=1-u*u
  c.fillStyle=weak?'#ff552d':'#20dfff'
  for(const side of [-1,1]){
   const edge=x+w/2+side*w*(.48-.12*(weak?u:1-u))
   c.fillRect(edge-4,y+h*.14,8,h*.72)
  }
  c.restore()
 }
 const observe=r.observe
 const roots=new Map()
 r.observe=e=>{
  if(e.type==='race-square-root-hit')roots.set(e.fighterId,e)
  observe(e)
 }
 const old=r.drawRaceBoard.bind(r)
 r.drawRaceTeamStats=()=>{}
 r.drawRaceMatchup=()=>{}
 r.drawRaceBoard=(c,m,team,rect,t,i,now)=>{
 let p=team.members[0],color=colors[i],d=Math.round(({trifecta:p.raceTrifectaShockwaveDamage,whirlwind:p.raceWhirlwindDamage})[p.raceOrbId]??p.raceDamage).toLocaleString('en-US')
 if(!i)frame(c,0,0,1080,1920,bg)
 let w=802,h=670,x=(1080-w)/2,y=182+i*886
 // Ease outward into the margins as both finalists enter their last wall.
 const camera=state[i]
 if(t<(camera.time??0))state[i]={}
 state[i].time=t
 if(m.fighters.every(q=>q.raceLayerIndex>=q.raceLayerHealth.length-1))state[i].zoomAt??=t
 const progress=Math.min(1,Math.max(0,(t-(state[i].zoomAt??t))/.95))
 c.save();c.translate(540,960);c.scale(1+.045*progress*progress*(3-2*progress),1+.045*progress*progress*(3-2*progress));c.translate(-540,-960)
 let rad=.045*(p.raceOrbScale||1),radius=rad*w/h
 const project=(u,z=rad)=>{let rr=z*w/h;if(p.raceOrbId==='grower'){
 let level=Math.min(4,p.raceLayerIndex),floor=.25+level*.19,screen=.25+level*.1425
 return Math.max(rr,rr+(u-z)*(screen-2*rr)/(floor-2*z))
 }return u<.25-z?rr+(.25-2*rr)*(u-z)/(.25-2*z):.25-rr+(u-.25+z)*.75}
 const snake=u=>({...u,raceY:project(u.raceY),raceSnakePath:u.raceSnakePath?.map(v=>({...v,y:project(v.y)}))})
 const surface=u=>u<.25?u:.25+(u-.25)*.75
 const mapped={...p,
 raceCommanderProjectiles:p.raceCommanderProjectiles?.map(q=>({...q,y:surface(q.y)})),
 raceSourceY:p.raceY,
 raceCrusherCracks:[],
 raceHackerSpawnedOrbs:p.raceHackerSpawnedOrbs?.map(q=>({...q,raceY:project(q.raceY,rad*(q.raceMiniScale||1))})),
 racePancakeActiveStack:p.racePancakeActiveStack&&{...p.racePancakeActiveStack,y:surface(p.racePancakeActiveStack.y)},
 raceReactorEffects:p.raceReactorEffects?.map(a=>({...a,y:surface(a.y)})),
 raceWeatherSource:m.fighters.find(q=>q.raceOrbId==='rain'&&q.raceTeamIndex!==p.raceTeamIndex),
 raceParasites:p.raceParasites?.map(q=>({...q,y:surface(q.y)})),
 raceMineProjectiles:p.raceMineProjectiles?.map(q=>({...q,y:surface(q.y)})),
 raceRealitySpawns:p.raceRealitySpawns?.map(s=>({...s,raceY:project(s.raceY,rad*(s.raceMiniScale||.82))})),
 ...(p.raceOrbId==='snake'?{...snake(p),raceSnakeOrbs:p.raceSnakeOrbs?.map(snake)}:{}),raceTwinOrb:p.raceTwinOrb&&{...p.raceTwinOrb,raceY:project(p.raceTwinOrb.raceY)},raceY:project(p.raceY),raceTrail:(p.raceTrail||[]).map(e=>({...e,y:project(e.y),age:e.age*3.8})).filter(e=>e.age<1.15),raceDuplicateOrbs:(p.raceDuplicateOrbs||[]).map(e=>({...e,raceY:project(e.raceY)})),raceBouncerOrbs:(p.raceBouncerOrbs||[]).map(e=>({...e,raceY:project(e.raceY,rad*(e.raceMiniScale||.36))})),raceBounceEffects:(p.raceBounceEffects||[]).map(e=>({...e,y:project(e.y-rad)+radius}))}
 for(const key of ['raceTurrets','raceTurretBombs','raceBatBombs','racePancakeButterMeteors','raceTsarBombReactorEffects']){
  if(p[key]?.length)mapped[key]=p[key].map(q=>({...q,y:surface(q.y)}))
 }
 const ray=b=>({...b,startY:project(p.raceY)+(b.startY-p.raceY)*w/h,endY:surface(b.endY)})
 if(p.racePurpleSunBeam)mapped.racePurpleSunBeam=ray(p.racePurpleSunBeam)
 for(const k of ['raceBlueSunLasers','racePhaseTwoSunLasers','racePhaseThreeSunLasers'])if(Array.isArray(p[k]))mapped[k]=p[k].map(ray)
 mapped.raceBounceEffects=(p.raceBounceEffects||[]).flatMap(e=>{
  if(e.finishExplosion||e.layerBroken||e.explosion||e.critical)return [{...e,y:surface(e.y)}]
  const life=Math.min(e.lifetime||2,.32)
  return e.age<life?[{...e,y:surface(e.y),lifetime:life,scale:(e.scale||1)*.74}]:[]
 })
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
 // Some projectiles intentionally travel through walls. Draw their HP
 // labels in front so that the moving projectile can pass behind the digits.
 const labels=[],through=['boomerang','drill','sniper','draftmaster','grappler','shrapnel'].includes(p.raceOrbId)
 const fill=c.fillText
 c.fillText=function(value,...rest){
  if(value==='#OrbBattleGroundSimulator')return
  if(through&&rest[0]===x+w/2&&rest[1]>y+h*.25&&rest[1]<y+h*.82&&/^[0-9]/.test(value)){
   labels.push({value,rest,font:this.font,style:this.fillStyle})
  }
  return fill.call(this,value==='Like & Subscribe!'?'FINISH':value,...rest)
 }
 old(c,m,{...team,members:[mapped,...team.members.slice(1).map(q=>({...q,raceY:project(q.raceY)}))]},{x,y,width:w,height:h},t,i,now)
 if(labels.length){
  c.save();c.textAlign='center';c.textBaseline='middle';c.lineWidth=3;c.strokeStyle='#fff9'
  for(const {value,rest,font,style} of labels){
   c.font=font;c.fillStyle=style;c.strokeText(value,...rest);fill.call(c,value,...rest)
  }
  c.restore()
 }
 fracture(c,state[i],p,t,x,y,w,h,color)
 c.fillText=fill
 c.restore()
 c.strokeStyle=ink;c.lineWidth=9;c.strokeRect(x,y,w,h)
 let sy=i?y+h+51:y-55
 let stat=({trifecta:'Waves: '+(p.raceTrifectaShockwaveCount||0),duplicator:'Copies: '+(p.raceDuplicates||0),speed:'Speed: '+Math.round(p.raceSpeed),whirlwind:'Hits: '+(p.raceWhirlwindHits||0),sticky:'Stick: '+(p.raceStickyLevel||1),bouncer:'Minis: '+(p.raceBouncerOrbs||[]).length,grower:'Size: '+Math.round(100*p.raceOrbScale)+'%'})[p.raceOrbId]||''
 const level=p.raceBlueSunPowerLevel||p.racePurpleSunPowerLevel||p.racePhaseTwoSunPowerLevel||p.racePhaseThreeSunPowerLevel
 let power=({'purple-sun':p.racePurpleSunBeamDamage,'blue-sun':p.raceBlueSunDamagePerLaser,'phase-two-sun':p.racePhaseTwoSunDamagePerLaser,'phase-three-sun':p.racePhaseThreeSunDamagePerLaser})[p.raceOrbId]
 let reading=power?'Laser: '+Math.round(power).toLocaleString('en-US'):({
 'tsar-bomb':'Charge: '+Math.round(p.raceTsarBombCountdownProgress)+'%',
 lag:Math.round(p.raceLagGlitchDamagePerSecond)+'/s',
 snowball:Math.round(p.raceSnowballDamagePerSecond)+'/s',
 hacker:'Hacks: '+p.raceHackerHackCount,
 copycat:'Forms: '+p.raceCopycatTransformCount,
 snake:'Tail: '+p.raceSnakeTailOrbs+'   ·   '+Math.round(p.raceSnakeTailDamage)+'/hit',
 poison:Math.round(p.racePoisonDamagePerSecond)+'/s',
 rain:Math.round(p.raceRainDamagePerDrop)+'/drop',
 grappler:Math.round(p.raceGrapplerDamage)+'/hook',
 artists:'Paintings: '+p.raceArtistPaintingsCompleted,
 scissor:'Splits: '+p.raceScissorSplitCount,
 reactor:Math.round(p.raceReactorCharge)+'%',
 'black-hole':'Power: '+Math.round(p.raceBlackHolePower),professor:'Spins: '+p.raceProfessorSpinCount,
 roulette:p.raceRouletteAbsorbedOrbId?'Absorbed '+(ORB_RACERS[p.raceRouletteAbsorbedOrbId]?.name||p.raceRouletteAbsorbedAbilityId):'Damage: '+d,'time-bomb':'Cycles: '+p.raceTimeBombCycleCount,
 'hydrogen-bomb':'Charge: '+Math.round(p.raceHydrogenCountdownProgress)+'%',
 'reality-bomb':'Shifts: '+p.raceRealityShiftCount,'antimatter-bomb':'Blasts: '+p.raceAntimatterDetonationCount
 })[p.raceOrbId]
 state[i].root=roots.get(p.id)
 reading=arithmetic(p,state[i])||reading
 const left=level?'Power: '+level:stat
 const pulse=(key,value)=>{
  const prior=state[i][key]
  if(!prior||prior.value!==value)state[i][key]={value,at:prior?t:-1}
  const u=Math.min(1,Math.max(0,(t-state[i][key].at)/.21))
  return 56+6*Math.sin(Math.PI*u)*(1-u)
 }
 if(stages[p.raceOrbId]){
  const tier=phase(p)
  const [metric,perk]={
   speed:[stat,'Accel ×'+jetGain(p)],
   orbital:['Orbs: '+p.raceOrbiters,'Spin ×'+ringSpeed(p)/3],
   vampire:['Steal '+ +(100*p.raceVampireStealPercent).toFixed(1)+'%','+'+drainStep(p)*100+'% / bounce'],
   breaker:['Crit: '+p.raceBreakerCritChance+'%','Break '+Math.round(criticalShare(p)*100)+'%'],
   grower:[stat,'Impact ×'+growthImpact(p)],
   duplicator:[stat,'Inherit '+Math.round(100*inheritShare(p))+'%'],
   bouncer:['Minis: '+p.raceBouncerOrbs.length,(tier+1)+' / launch'],
   commander:['Bombs: '+p.raceCommanderBombs,(tier+1)+(tier?' missiles':' missile')],
   sawblade:['Shots: '+p.raceSawbladeShots,'Every '+(4-tier)+' bounces']
  }[p.raceOrbId]
  type(c,'Phase '+(tier+1),540,sy,pulse('phase',tier),stages[p.raceOrbId].colors[tier],w*.25,5)
  type(c,metric,x,sy,51,color,w*.35,5,'left')
  type(c,perk,x+w,sy,51,color,w*.35,5,'right')
 }else{
 if(left)type(c,left,x,sy,pulse('stat',left),color,w*.42,5,'left')
 type(c,reading||(p.raceOrbId==='trifecta'?'Wave hit: ':p.raceOrbId==='whirlwind'?'Whirl: ':'Damage: ')+d,left?x+w:540,sy,pulse("read",reading||d),color,left?w*.56:w,5,left?'right':'center')
 }
 if(!i&&!m.finished&&!r.isolatedLane){
 type(c,names[0],540,895,70,colors[0],780,7);type(c,'VS',540,959,43,'white',85,5);type(c,names[1],540,1018,70,colors[1],780,7)
 }
 c.restore()
 }
}
