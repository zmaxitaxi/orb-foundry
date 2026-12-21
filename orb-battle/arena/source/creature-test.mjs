import {roster} from './roster.mjs'
import {setup,step} from './fight.mjs'
import {loadArt,paint} from './art.mjs'
import {creature} from './creatures.mjs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const names=Object.keys(roster).filter(n=>roster[n].style==='form')
assert.equal(names.length,30)
const tiles=createCanvas(1500,1116),g=tiles.getContext('2d'),icon=createCanvas(86,86)
const map=createCanvas(1440,1590),ctx=map.getContext('2d'),screen=createCanvas(1080,1920)
await loadArt(svg=>loadImage(Buffer.from(svg)))
const distinct=new Set()
g.imageSmoothingEnabled=false
for(const [i,name] of names.entries()){
 const s=setup(name,names[(i+12)%30],71+i),[p,t]=s.balls
 const x=i%5*300,y=Math.floor(i/5)*186
 g.fillStyle='#101027';g.fillRect(x+2,y+2,296,182)
 for(const k of [0,1]){
  const c=icon.getContext('2d');c.resetTransform();c.clearRect(0,0,86,86);c.translate(43,43);c.scale(1/3,1/3)
  creature(c,p,k?1.14:.16,k)
  g.drawImage(icon,x+2+k*148,y+2,148,148)
  distinct.add(icon.toBuffer('image/png').toString('base64'))
 }
 g.textAlign='center';g.fillStyle=p.c;g.font='bold 19px Arial';g.fillText(name,x+150,y+165)
 t.next=1e7
 while(s.n<500&&p.casts<1&&p.banks<3)step(s)
 for(let j=0;j<79;j++)step(s)
 paint(screen.getContext('2d'),s)
 const u=i%6*240,v=Math.floor(i/6)*318
 ctx.drawImage(screen,90,478,900,900,u,v,238,238)
 ctx.fillStyle=p.c;ctx.textAlign='center';ctx.font='bold 16px Arial';ctx.fillText(name,u+120,v+261)
 ctx.fillStyle='#ddddee';ctx.font='14px Arial';ctx.fillText(p.spec.rule,u+120,v+281)
}
assert.equal(distinct.size,60)
fs.writeFileSync('review/creatures.png',tiles.toBuffer('image/png'))
fs.writeFileSync('review/creature-attacks.png',map.toBuffer('image/png'))
