// Display the next unblocked action in physical units. All lengths and speeds
// use a standard 108-unit orb, independent of render resolution or zoom.
import {castDelay,HZ} from './fight.mjs'
import {swings} from './action.mjs'
import {pull,swing,crushPower,fieldAt,fieldInner,bellHalfPeriod} from './kinetics.mjs'
import {solarBolts,reap,volley,returnBonus,moonLimit,fireCount,spinSpeed,trainSpeed,spikeLength,prismDamage,spatulaDamage,tetherLinks,sniperRecovery,hunterSpeed,starPower,tridentBase,ramPower,burst} from './growth.mjs'
import {nextSize,beamRadius,vortexRadius,arcGap,arcRadius} from './setpieces.mjs'
export const pieces={Hiss:'Segments',Pip:'Apples',Buzz:'Wasps',Toad:'Hops',Bloom:'Petals',Stack:'Dominoes',Doze:'Sheep',Bang:'Notes',Cinder:'Meteors',Drift:'Shards',Skitter:'Claws',Tilt:'Balls',Dune:'Beetles',Wisp:'Wisps'}
export const cycles=Object.fromEntries('Fold Zip Lance Slice Mason Bobber Crypt Dealer Lucky Inky Nimbus Mist Doodle Scope'.split(' ').map(id=>[id,true]))
const diameter=108
const size=n=>(n/diameter).toFixed(2)+' orbs'
const speed=n=>(n/diameter).toFixed(1)+' orbs/s'
const seconds=t=>(Math.max(1,Math.round(t))/HZ).toFixed(2)+'s'
const damage=d=>Number(d.toFixed(2))
export function scalingStat(p,s){
 const id=p.name,L=nextSize(p)
 if(pieces[id])return pieces[id]+': '+L
 if(cycles[id]){
  const delay=castDelay(p,s)
  return 'Attack Speed: '+seconds(id==='Scope'?Math.min(delay,sniperRecovery(p)):delay)
 }
 if(!s.showcase&&['Crash','Chime','Poles'].includes(id))return ({Crash:'Bolts',Chime:'Bells',Poles:'Bands'})[id]+' '+L
 switch(id){
  case 'Butter':return 'Damage: '+spatulaDamage(p)
  case 'Prism':return 'Damage: '+prismDamage(p)
  case 'Chime':return 'Swings: '+(HZ*swing(p)/bellHalfPeriod).toFixed(2)+'/s'
  case 'Crash':return 'Damage: '+damage(crushPower(p))
  case 'Poles':return 'Pull: '+(fieldAt(fieldInner)*pull(p)/diameter).toFixed(1)+' orbs/s²'
  case 'Foil':return 'Reach: '+size(p.reach)
  case 'Zenith':return 'Fireballs: '+solarBolts(p)
  case 'Dusk':return 'Heal: '+(reap(p)+1)+' HP'
  case 'Rift':return 'Spin: '+(spinSpeed(p)/(2*Math.PI)).toFixed(2)+' rev/s'
  case 'Ember':return 'Flames: '+fireCount(p)
  case 'Arc':return 'Width: '+size(5*arcGap(L)+2*arcRadius(L))
  case 'Grove':return 'Arrows: '+volley(p)
  case 'Knuckle':return 'Damage: '+(swings.Knuckle[3]+(p.chain||0))
  case 'Thud':return 'Damage: '+(swings.Thud[3]+2*(p.weight||0))
  case 'Tether':return 'Reach: '+size(swings.Tether[0]+17*tetherLinks(p))
  case 'Anchor':return 'Damage: '+damage(ramPower(p))
  case 'Pixel':case 'Rivet':return 'Shots: '+burst(p)
  case 'Pack':return 'Speed: '+speed(hunterSpeed(p))
  case 'Halo':return 'Moons: '+p.orbit.length+'/'+moonLimit(p)
  case 'Thorn':return 'Spike: '+size(.91*spikeLength(p,p.banks+1))
  case 'Nova':return 'Damage: '+starPower(p)
  case 'Toot':return 'Speed: '+speed((p.baseSpeed??p.v)*trainSpeed(p))
  case 'Flare':return 'Beam: '+size(2*beamRadius(L))
  case 'Vortex':return 'Core: '+size(2*vortexRadius(L,1))
  case 'Brine':return 'Damage: '+(tridentBase+returnBonus(p))
  default:return p.stat||''
 }
}
