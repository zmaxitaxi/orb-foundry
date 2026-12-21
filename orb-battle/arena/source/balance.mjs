import {setup,step} from './fight.mjs'
import {roster} from './roster.mjs'
import {tuning} from './tuning.mjs'
import fs from 'node:fs'
const names=Object.keys(roster).filter(n=>roster[n].weapon).sort()
if(process.argv.includes('--baseline'))for(const key of names)tuning[key]=1
const start=+process.argv[2]||1,rounds=+process.argv[3]||1
for(let r=start;r<start+rounds;r++){
 const wins=Object.fromEntries(names.map(n=>[n,0]))
 let id=r*100000
 for(const [i,a] of names.entries())for(const b of names.slice(i+1))for(const side of [0,1]){
  const s=setup(side?b:a,side?a:b,++id)
  while(!s.done)step(s)
  if(s.winner<0){wins[a]+=.5;wins[b]+=.5}else wins[s.balls[s.winner].name]++
 }
 console.log(r,JSON.stringify(wins),names.reduce((m,n)=>m+Math.abs(wins[n]-53),0)/54)
 if(process.argv.includes('--fit')){
  for(const n of names)tuning[n]=+Math.max(.36,Math.min(2.7,(tuning[n]||1)*Math.exp((53-wins[n])*.004))).toFixed(3)
  fs.writeFileSync('source/tuning.mjs','export const tuning='+JSON.stringify(tuning,null,1)+'\n')
 }
}
