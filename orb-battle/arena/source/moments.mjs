import {setup,step,HZ} from './fight.mjs'
import {paint,loadArt} from './art.mjs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import fs from 'node:fs'
const pairs=process.argv.slice(2)
await loadArt(v=>loadImage(Buffer.from(v)),[...new Set(pairs.flatMap(p=>p.split('-').slice(0,2)))])
const sheet=createCanvas(4*255,Math.ceil(pairs.length/4)*345),sc=sheet.getContext('2d'),frame=createCanvas(1080,1920)
for(let [i,pair] of pairs.entries()){
 let [a,b,seed,t]=pair.split('-'),s=setup(a,b,+seed||15)
 while(!s.done&&s.n<(+t||5)*HZ)step(s)
 paint(frame.getContext('2d'),s)
 sc.drawImage(frame,0,250,1080,1460,i%4*255,Math.floor(i/4)*345,255,345)
}
fs.writeFileSync('/tmp/moments.png',sheet.toBuffer('image/png'))
