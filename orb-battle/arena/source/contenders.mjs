import {roster} from './roster.mjs'
import {setup,step,HZ} from './fight.mjs'
import fs from 'node:fs'
const list=Object.keys(roster).filter(n=>roster[n].weapon)
const rows=[]
const pool=process.argv.includes("--forms")?['Ember Drift', 'Bloom Pack', 'Skitter Toad', 'Hiss Fold', 'Buzz Pip', 'Halo Wisp', 'Thorn Mist', 'Nimbus Poles', 'Lucky Tilt', 'Doze Toot', 'Dune Vortex', 'Flare Nova', 'Crash Stack', 'Bang Zip', 'Prism Cinder', 'Ember Mist', 'Hiss Toad', 'Bloom Fold', 'Pack Halo', 'Skitter Buzz', 'Prism Nova', 'Wisp Cinder', 'Toot Stack', 'Zip Pack', 'Flare Drift', 'Pip Toad', 'Ember Bloom', 'Thorn Pack', 'Drift Cinder', 'Crash Toot']:['Brine Ember','Scope Rift','Pixel Foil','Brine Zenith','Thud Pack','Anchor Skitter','Rivet Dusk','Grove Hiss','Lance Nova','Zenith Scope','Dusk Zenith','Foil Pack','Chime Buzz','Fold Bloom','Mist Ember','Nova Arc','Thud Toot','Rift Prism','Lucky Tilt','Inky Doodle','Pip Butter','Halo Bobber','Skitter Grove','Cinder Drift','Brine Anchor','Tether Mason','Toad Hiss','Knuckle Rivet']
for(let pair of pool){
 const [a,b]=pair.split(' '),runs=[]
 for(let seed=1;seed<=28;seed++){
  const s=setup(a,b,seed)
  let flips=0,last=0
  while(!s.done){step(s);const diff=s.balls[0].hp-s.balls[1].hp;if(Math.abs(diff)>5){if(diff*last<0)flips++;last=diff}}
  const starts=s.events.filter(e=>e.kind==='ultimate').map(e=>+(e.n/HZ).toFixed(2))
  const hits=s.events.filter(e=>e.kind==='resolve').length,margin=Math.max(...s.balls.map(p=>p.hp)),sec=+(s.n/HZ).toFixed(2)
  runs.push({a,b,seed,sec,starts,hits,margin,flips,score:hits*5+starts.length*18+flips*3-margin-.8*Math.abs(sec-22)+(sec-starts.at(-1)>1.8?6:0)})
 }
 const top=runs.sort((a,b)=>b.score-a.score)[0];console.log(pair,top.seed,top.sec,top.starts,top.hits,top.margin,top.flips);rows.push(top)
}
fs.mkdirSync('review',{recursive:true})
fs.writeFileSync(process.argv.includes('--forms')?'review/forms.json':'review/contenders.json',JSON.stringify(rows,null,2))
