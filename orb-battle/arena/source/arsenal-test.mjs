import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {roster} from './roster.mjs'
import {setup,step,HZ} from './fight.mjs'
import {paint,loadArt} from './art.mjs'
import {finaleParts} from './finale.mjs'
import {sound} from './audio.mjs'
const names=Object.keys(roster).filter(n=>roster[n].weapon)
assert.equal(names.length,54)
for(const field of ['weapon','ultimate'])assert.equal(new Set(names.map(n=>roster[n][field])).size,54)
const out=createCanvas(1080,1920),sheet=createCanvas(9*169,6*202),c=sheet.getContext('2d')
const arms=createCanvas(6*232,9*168),g=arms.getContext('2d')
await loadArt(svg=>loadImage(Buffer.from(svg)))
const kinds=['cast','release','ultimate','resolve','hit']
const signatures=kinds.map(()=>new Set())
const summary=[]
for(const [i,name] of names.entries()){
 const other=names[(i+23)%54],state=setup(name,other,i+1)
 for(const p of state.balls){p.x=409+82*p.i;p.y=450;p.vx=p.i?-430:430;p.vy=0;p.next=999;p.orbit=[]}
 // Isolate contact from the deliberately separate blade and starting pups.
 state.shots=[];state.balls[0].angle=Math.PI;state.balls[1].angle=0
 step(state)
 assert(state.balls.every(p=>p.hp===100&&p.power===0),name+' dealt body damage')
 const s=setup(name,other,745+i),[p,t]=s.balls
 p.x=450;p.y=450;p.side=1;p.angle=-.44;t.x=880;t.y=408;t.hp=0;t.orbit=[];s.shots=[];s.n=16;p.next=160
 if(p.name==="Halo"){p.orbit.forEach((m,j)=>{m.x=450+105*Math.cos(j*2.094);m.y=450+105*Math.sin(j*2.094)})}
 paint(out.getContext('2d'),s)
 const dx=i%6*232,dy=Math.floor(i/6)*168
 g.fillStyle='#101027';g.fillRect(dx,dy,230,166)
 g.drawImage(out,384,772,436,222,dx,dy+13,230,117)
 g.fillStyle='#101027';g.fillRect(dx,dy+130,230,37);g.fillStyle=p.c;g.font='bold 15px Arial';g.textAlign='center';g.fillText(name,dx+104,dy+162)
 // Stage the geometry independently of naturally earned activations below.
 t.x=740;t.y=445;t.hp=100
 const z={p,x:450,y:450,o:{x:170,y:380},born:-44,start:0,end:195}
 for(let tick=0;tick<=195;tick++){
  const parts=finaleParts(z,tick/195)
  assert(parts.every(q=>q.r>0&&Number.isFinite(q.b.x+q.b.y+q.c.x+q.c.y+q.r)),name)
 }
 s.finale=z;s.n=({Zip:61,Crash:142,Thud:130,Dealer:84,Dusk:66,Knuckle:63,Fold:74,Zenith:69,Tilt:161,Anchor:127,Scope:139}[name]||101);p.rank=2;p.power=40;p.ultimates=1
 z.progress=s.n/195;z.parts=finaleParts(z,z.progress)
 paint(out.getContext('2d'),s)
 const x=i%9*169,y=Math.floor(i/9)*202
 c.drawImage(out,81,469,918,918,x,y,168,168);c.fillStyle=p.c;c.font='bold 14px Arial';c.textAlign='center';c.fillText(name,x+84,y+182)
 c.font='12px Arial';c.fillStyle='white';c.fillText(p.spec.ultimate,x+84,y+197)
 for(const [j,kind] of kinds.entries()){
  const [l,r]=sound({kind,name,i:0,n:120,x:450,value:10})
  assert(l.every(Number.isFinite)&&r.every(Number.isFinite)&&l.some(v=>v),name+' '+kind)
  signatures[j].add(Buffer.from(l.buffer).toString('base64'))
 }
 const battle=setup(name,other,i+151)
 while(!battle.done&&battle.n<60*HZ)step(battle)
 assert(battle.done,name)
 for(const p of battle.balls){
  assert(p.power>=0&&p.power<=40&&p.rank===Math.min(2,Math.floor(p.power/20)))
  const events=battle.events.filter(e=>e.i===p.i)
  assert.equal(events.filter(e=>e.kind==='upgrade').length,p.rank)
  const ult=events.filter(e=>e.kind==='ultimate')
  assert.equal(ult.length,p.ultimates)
  for(let i=0;i<ult.length;i++)assert(ult[i].n-(ult[i-1]?.n||0)>=8*HZ,name)
  assert.equal(p.readyAt,(ult.at(-1)?.n||0)+8*HZ)
 }
 summary.push([name,other,battle.n/HZ,battle.balls[0].power,battle.balls[0].ultimates])
}
assert(signatures.every(s=>s.size===54))
fs.mkdirSync('review',{recursive:true})
fs.writeFileSync('review/weapons.png',arms.toBuffer('image/png'))
fs.writeFileSync('review/ultimates.png',sheet.toBuffer('image/png'))
fs.writeFileSync('review/arsenal.csv','fighter,rival,seconds,power,castUltimate\n'+summary.map(r=>r.join(',')).join('\n')+'\n')
console.log('54 contact, upgrade, battle and geometry checks passed. Unique samples',Object.fromEntries(kinds.map((k,i)=>[k,signatures[i].size])))
