// Signature duels. A blocked swing, a burn tick and an ultimate cannot build a passive.
const tempo={Lance:4,Slice:3,Inky:3,Bobber:4,Scope:3,Dealer:2,Nimbus:3,Lucky:3,Doodle:4,Mason:3,Crypt:2,Mist:2}
export const attacks=p=>p.cleanHits||0
export const hasTempo=p=>Object.hasOwn(tempo,p.name)
export const haste=p=>1+attacks(p)*(tempo[p.name]||0)/100
export const solarBolts=p=>1+Math.floor((p.bladeHits||0)/3)
export const reap=p=>3+Math.floor((p.bladeHits||0)/3)
export const volley=p=>1+Math.floor(Math.sqrt(attacks(p)/4))
export const returnBonus=p=>5+Math.floor(attacks(p)/2)
export const charge=p=>1+.09*attacks(p)
export const packLimit=p=>5+Math.floor(p.banks/6)
export const moonLimit=p=>7+Math.floor(p.banks/6)
export const trainSpeed=p=>1+.12*attacks(p)
export const fireCount=p=>3+Math.floor(Math.sqrt(attacks(p)*2.5))
export const spinSpeed=p=>5.6+(p.hooks||0)*.87
// These are the native inputs to collision, launch and recovery.
export const spikeLength=(p,bank)=>56+9*bank+18*p.rank
export const flipVelocity=940
export const spatulaDamage=p=>7+(p.bladeHits||0)
export const prismDamage=p=>8+.5*attacks(p)
// Simulation seconds from one cast to the next. Combat interruptions still apply.
export function abilityInterval(p){
 switch(p.name){
  case 'Fold':return 1.44/(1+.075*attacks(p))
  case 'Zip':return 1.55/(1+.095*attacks(p)+.022*p.banks)
  case 'Prism':return 3.1+1.45/(1+.10*attacks(p))
 }
}
export const tetherLinks=p=>(p.bladeHits||0)+p.rank
export const sniperRecovery=p=>Math.round(108/(1+p.rank/16))
export const hunterSpeed=p=>496+12*p.banks+44*p.rank
export const starPower=p=>4+(p.starlight||0)
export const tridentBase=10
export const ramPower=p=>14*charge(p)
export const burst=p=>(p.name==='Pixel'?3:1)+p.rank
export function recordContact(s,p,physical){
 if(s.signature&&physical&&!(s.finale?.p===p&&s.finale.struck===s.n))p.cleanHits=attacks(p)+1
}
