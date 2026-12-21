import {setup,step} from './fight.mjs'
import {paint,loadArt} from './art.mjs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {roster} from './roster.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const canvas=createCanvas(1080,1920),ctx=canvas.getContext('2d')
await loadArt(svg=>loadImage(Buffer.from(svg)))
const grids=['ability','ultimate'].map(()=>createCanvas(9*240,6*266))
const names=Object.keys(roster).filter(n=>roster[n].weapon)
for(const [i,name] of names.entries()){
 let s
 for(let seed=1;seed<=12;seed++){
  s=setup(name,'Ember',seed)
  while(!s.done&&s.finale?.p.i!==0)step(s)
  if(s.done)continue
  const trial=setup(name,'Ember',seed)
  while(!trial.done&&trial.n<s.n+235)step(trial)
  if(!trial.done)break
 }
 assert(s.finale?.p.i===0,name)
 const trigger=s.finale.born
 const first=s.events.find(e=>!e.i&&['cast','moon','swing','cut'].includes(e.kind))?.n||45
 const ref=s.events.slice()
 s=setup(name,'Ember',s.seed)
 const at=({Crash:81,Stack:116,Foil:79,Knuckle:86,Zip:86,Dealer:77,Scope:138,Thud:131,Doze:127,Tilt:158,Anchor:127,Zenith:69,Toad:100,Hiss:130,Dusk:69,Fold:69,Mason:139}[name]||104)
 const draw=(tick,k)=>{
  while(!s.done&&s.n<tick)step(s)
  paint(ctx,s,0,false,{plain:true,light:true,banner:false})
  if(k<0)return
  const g=grids[k].getContext('2d'),x=i%9*240,y=Math.floor(i/9)*266
  g.drawImage(canvas,85,473,910,910,x,y,238,238)
  g.fillStyle='#15132b';g.fillRect(x,y+238,238,26)
  g.fillStyle='#ffffff';g.font='bold 15px Arial';g.textAlign='center'
  g.fillText(name+' · '+(k?roster[name].ultimate:roster[name].rule),x+119,y+256,230)
 }
 // Pose the first attack without incoming fire. Ultimate frames below use a real duel.
 const replay=s
 s=setup(name,'Ember',s.seed)
 s.balls[1].next=1e7
 const offset=({Lance:39,Dusk:104,Rivet:28,Dealer:33,Doze:86,Flare:94,Toot:103,Buzz:104,Dune:118,Drift:111,Fold:104,Zip:89,Stack:84,Anchor:36,Prism:110,Inky:81,Bloom:92,Thorn:22,Mist:154,Toad:95,Crash:81,Cinder:116,Grove:106,Skitter:109,Bang:91,Pixel:36,Lucky:104,Hiss:94,Scope:28,Pip:104,Nova:110,Zenith:87,Chime:96,Poles:112}[name]||71)
 for(const j of [10,offset,159])draw(first+j,j===offset?0:-1)
 s=replay
 draw(trigger,-1)
 assert.deepEqual(s.events,ref)
 for(let j of [12,at,178])draw(trigger+44+j,j===at?1:-1)
}
fs.mkdirSync('review',{recursive:true})
grids.forEach((g,i)=>fs.writeFileSync('review/'+(i?'ultimate':'ability')+'-light.png',g.toBuffer('image/png')))
console.log('Verified replay through activation and sampled 54 fighters.')
