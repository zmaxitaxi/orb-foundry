import {stages} from './phases.mjs'
import {reserveNumbers} from './reserve-count.mjs'
import {groups} from './lineup.mjs'
const arithmeticIds=new Set([...groups.Numbers.split(' '),...reserveNumbers])
import {signature,triggers,buildFoley} from './foley.mjs'
export {signature,triggers}
// Deterministic 48 kHz sound design, shared between export and browser.
const rate=48000, tau=Math.PI*2, sin=Math.sin, exp=Math.exp
const bank=new Map()
const lengths={hit:.22,blade:.24,rail:.15,ring:.32,smash:.69,ignition:.8,windup:1.24,laser:5,cut:.51,finish:1.35,steal:.87,wave:.53,launch:.34}
export function synth(id){
 if(bank.has(id))return bank.get(id)
 if(id.startsWith('foley/')){const buf=buildFoley(id.slice(6));bank.set(id,buf);return buf}
 const len=lengths[id],a=new Float32Array(Math.round(len*rate))
 let seed=15621,lo=0,hi=0,avg=0,peak=0
 const drop=(t,f,s,d)=>sin(tau*(t*f+s*d*(1-exp(-t/d))))
 for(let i=0;i<a.length;i++){
  const t=i/rate,u=t/len
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const noise=seed/2147483648-1
  lo+=.054*(noise-lo);hi+=.45*(noise-hi)
  const air=(hi-lo)*1.7,rumble=lo*4
  const thud=drop(t,82,239,.018)*exp(-16*t)+.44*drop(t,168,420,.009)*exp(-28*t)
  const crack=(air*.72+drop(t,1180,2400,.002)*.43)*exp(-205*t)
  let v=0
  switch(id){
   case 'hit': // hollow close-miked wood and a tight leather slap
    v=thud*.84+crack+.44*drop(t,384,153,.008)*exp(-33*t)+.21*sin(639*tau*t)*exp(-47*t);break
   case 'rail':
    v=.46*thud+crack+.59*drop(t,740,1300,.003)*exp(-53*t)+.22*sin(tau*1291*t)*exp(-61*t);break
   case 'blade':
    v=crack+thud*.53+air*.4*exp(-27*t)+(.45*sin(tau*811*t)+.24*sin(tau*1873*t))*exp(-30*t)+.2*drop(t,210,770,.027)*exp(-18*t);break
   case 'ring':
    v=.58*thud+crack+.48*(sin(595*tau*t)+.43*sin(1380*tau*t))*exp(-17*t);break
   case 'launch':v=rumble*.53*exp(-13*t)+thud+air*.34*exp(-12*t)+drop(t,120,680,.038)*exp(-12*t);break
   case 'smash':case 'finish':case 'ignition':case 'wave':{
    const big=id==='finish',laser=id==='ignition'
    v=crack+.87*thud+.84*drop(t,big?52:65,180,.04)*exp(-6*t)
    v+=rumble*.8*exp(-8*t)+air*.58*exp(-18*t)
    if(laser||id==='wave')v+=.82*drop(t,108,1100,.069)*exp(-6*t)+.32*drop(t,222,1900,.055)*exp(-5*t)
    else{
     for(let j=0;j<9;j++){
      const s=t-.014-j*.008-j*j*.003
      if(s>0&&s<.16)v+=(.45*air+.34*sin(tau*s*(793+(j*957)%2100)))*exp(-s*47-j*.12)
     }
    }
    if(big&&t>.12){const s=t-.12;v+=.76*drop(s,91,236,.024)*exp(-4*s)+.44*rumble*exp(-4*s)+.2*air*exp(-3*s)}
    break
   }
   case 'windup':case 'steal':{
    const k=id==='steal'?1.35:1
    const phase=tau*k*len*(72*u+89*u*u+146*u**5)
    const chop=.66+.34*sin(tau*(3*t+7*t*t))
    v=(.54*sin(phase+.67*sin(2*phase))+.19*sin(phase*2.017)+.56*rumble+.17*air)*chop*u**1.35
    if(id==='steal'&&u>.8)v+=drop(t-len*.8,137,508,.023)*exp(-13*(t-len*.8))
    break
   }
   case 'laser':{
    const sweep=8*(t*1.42+.38*(1-exp(-t*5)))
    const pass=(.5+.5*Math.cos(sweep))**4
    const phase=tau*101*t+1.28*sin(sweep)+.32*sin(29*t)
    v=(.32+.68*pass)*(.36*rumble+.12*air+.38*sin(phase+.67*sin(phase*2))+.14*sin(phase*2.021))
    v+=.11*air*(.5+.5*sin(tau*8*t))**5
    break
   }
   case 'cut':v=(drop(t,55,535,.086)*.7+.4*rumble)*exp(-7*t);break
  }
  avg+=.003*(v-avg)
  v=(v-avg)*Math.min(1,i/32,(a.length-i)/900)
  a[i]=v;peak=Math.max(peak,Math.abs(v))
 }
 if(!peak||!Number.isFinite(peak))throw Error('Invalid sound '+id)
 for(let i=0;i<a.length;i++)a[i]/=peak
 bank.set(id,a);return a
}
export function cues(e,last,play){
 const type=e.type,i=Number(e.fighterId?.at(-1)||0),t=e.time
 const send=(id,gain,rate=1)=>play(id,gain,rate,i)
 function gate(k,d){const key=k+i;if(t-(last.get(key)??-10)<d)return false;last.set(key,t);return true}
 const vary=1+.033*Math.sin(137*t+3*i)
 const owner=e.raceOrbId||e.raceAbilityIds?.[0]
 const custom=triggers(owner,e)
 // Children share a lane budget. Volleys should not stack a voice per projectile.
 const upgraded=Object.hasOwn(stages,owner)
 const spacing=({speed:.94,bouncer:.86,commander:.74})[owner]??(upgraded?.38:type==='race-bounce'?.108:.185)
 if(custom&&gate(signature(owner),spacing)){
  const bounce=type==='race-bounce'
  const gain=bounce?(e.surface==='number-line'?.42:.20):type.endsWith('-sun-start')?.29:.49
  const step=bounce&&arithmeticIds.has(owner)?Math.min(1,Math.log2(1+Math.max(0,e.damage||0))/14):0
  send(signature(owner),gain*(upgraded?.58:1)*(1+.14*step),vary*(1+(e.layerIndex||0)*.035+.19*step))
 }
 if(type==='race-finish')return play('finish',.94,1,-1)
 if(type==='race-layer-break'){if(gate('break',.07))send('smash',.87,.91+.06*(e.layerIndex||0));return}
 if(type==='race-bounce'){
  if(e.layerBroken||!gate('touch',upgraded?(owner==='speed'||owner==='bouncer'?.16:.105):.065))return
  const hard=e.surface==='number-line',blade=e.whirlwindSatelliteContact||e.whirlwindApplied
  const fx=blade?'blade':e.orbiterHits?'ring':hard?'hit':'rail'
  send(fx,upgraded?(hard?.38:.105):custom?(hard?.29:.13):hard?(blade?.44:.62):.29,(i?.93:1.06)*vary*(1+(e.layerIndex||0)*.05));return
 }
 if(type.endsWith('-sun-start')){send('ignition',.82);send('laser',.48);return}
 if(type.endsWith('-sun-end'))return send('cut',.59)
 if(type.endsWith('-sun-hit'))return
 if(type==='race-roulette-absorb')return send('steal',.43)
 if(custom&&!/explosion|detonation|blast|shockwave/.test(type))return
 if(/explosion|detonation|blast|shockwave/.test(type)&&gate('wave',.21))send('wave',.74,vary)
 else if(/duplicate|spawn|upgrade|pickup|transform|power-up/.test(type)&&gate('create',.16))send('ring',.41,vary)
 else if(/throw|shot|drill|swing|grapple|hit$/.test(type)&&gate('mechanic',.14))send('blade',.39,vary)
}
