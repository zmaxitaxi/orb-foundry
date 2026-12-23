import {reserveNumbers} from './reserve-count.mjs'
// Replace the existing damage line in-place. Never infer a missed term at a low frame rate.
import {groups} from './lineup.mjs'
const math=new Set([...groups.Numbers.split(' '),...reserveNumbers])
const fmt=v=>v.toLocaleString('en-US',{maximumFractionDigits:2})
export function arithmetic(p,state){
 const id=p.raceOrbId
 if(id==='miner')return Math.round(100*(p.raceMinerState==='drill'?p.raceMinerDrillProgress:p.raceMinerUpgradeProgress))+'%'
 if(id==='centy')return fmt(p.raceCentyPercent)+'%'
 if(id==='infinity')return '∞'
 if(id==='multiplier')return '×'+fmt(p.raceMultiplier)
 if(!math.has(id))return
 const n=p.raceBounces,v=p.raceDamage
 if(id==='square-root'){
  const e=state.root
  return e?'√'+fmt(e.before)+' → '+fmt(e.after):'√'
 }
 const last=state.term
 if(last?.n===n&&last.v===v)return last.text
 const prior=last?.n===n-1?last.v:null
 let text=fmt(v)
 if(n>0){
  if(id==='cubed'&&n**3===v)text=n+'³ = '+text
  if(id==='quadratic'&&2**n===v)text='2^'+n+' = '+text
  if(id==='integral'&&n*(n+1)/2===v)text=n+' × '+(n+1)+' ÷ 2 = '+text
  if(id==='tetration'&&n<=4)text='2^^'+n+' = '+text
  if(id==='phi')text='φ^'+n+' ≈ '+text
  if(id==='super-x-power'&&n<=3&&n**(n**n)===v)text=n+'^('+n+'^'+n+') = '+text
  if(id==='sylvester'&&prior&&prior*(prior-1)+1===v)text=fmt(prior)+' × '+fmt(prior-1)+' + 1 = '+text
  if(id==='lucas'&&prior&&last.prior&&prior+last.prior===v)text=fmt(last.prior)+' + '+fmt(prior)+' = '+text
  if(id==='tripler'&&prior*3===v)text=fmt(prior)+' × 3 = '+text
  if(id==='100x'&&prior*100===v)text=fmt(prior)+' × 100 = '+text
  if(id==='double'&&prior*2===v)text=fmt(prior)+' × 2 = '+text
  if(id==='x-squared'&&n*n===v)text=n+'² = '+text
  if(id==='factorial'&&n<=16)text=n+'! = '+text
  if(id==='x-power'&&n**n===v)text=n+'^'+n+' = '+text
  if(id==='pi'&&prior>0&&v%prior===0&&v/prior<10)text=fmt(prior)+' × '+v/prior+' = '+text
  if(id==='prime'&&prior&&last.prior)text=[last.prior,prior,v].map(fmt).join('  ·  ')
  if(id==='fibonacci'&&n>=3&&prior&&last.prior&&prior+last.prior===v)text=fmt(last.prior)+' + '+fmt(prior)+' = '+text
 }
 state.term={n,v,prior,text}
 return text
}
