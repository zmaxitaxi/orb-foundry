import {setup,step} from './fight.mjs'
import {paint,loadArt} from './art.mjs'
import {track} from './audio.mjs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import fs from 'node:fs'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
import {roster} from './roster.mjs'
const [a,b,key]=process.argv.slice(2),seed=Number(key)
if(!Object.hasOwn(roster,a)||!Object.hasOwn(roster,b)||!Number.isInteger(seed)||seed<0||seed>4294967295)
 throw Error('Usage: node source/export.mjs Nimbus Ember 5')
await loadArt(svg=>loadImage(Buffer.from(svg)))
fs.mkdirSync('renders',{recursive:true})
const view={plain:process.argv.includes('--plain'),light:process.argv.includes('--light')}
if(process.argv.includes('--no-banner'))view.banner=false
if(process.argv.includes('--synth'))view.hybrid=false
const ref=setup(a,b,seed),s=setup(a,b,seed),t=performance.now(),name=(process.argv.includes('--arsenal')?'renders/arsenal-':process.argv.includes('--pixel')?'renders/pixel-':'renders/')+(a+'-'+b+'-'+seed).toLowerCase()+(view.plain?'-plain':'')+(view.light?'-light':'')+(view.banner===false?'-clean':'')+(view.hybrid===false?'-synth':'')
 while(!ref.done)step(ref)
 const count=Math.ceil(ref.n/2)+95
 fs.writeFileSync(name+'.pcm',Buffer.from(track(ref.events,count,view.hybrid).buffer))
 const ff=spawn('ffmpeg',('-v error -y -f rawvideo -blocksize 8294400 -pix_fmt rgba -s 1080x1920 -r 60 -i - -f f32le -ar 48000 -ac 2 -i '+name+'.pcm -c:v libx264 -threads 5 -preset veryfast -crf 15 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart '+name+'.mp4').split(' '),{stdio:['pipe','ignore','inherit']})
 const closed=once(ff,'close'),canvas=createCanvas(1080,1920),ctx=canvas.getContext('2d')
 for(let frame=0;frame<count;frame++){
  while(s.n<frame*2&&!s.done)step(s)
  paint(ctx,s,frame*2-s.n,false,view)
  if(!ff.stdin.write(Buffer.from(canvas.data())))await once(ff.stdin,'drain')
 }
 ff.stdin.end();assert.equal((await closed)[0],0);fs.unlinkSync(name+'.pcm')
 assert.deepEqual(ref.events,s.events)
 let info={a,b,seed,view,count,ticks:s.n,hp:s.balls.map(z=>z.hp),seconds:(performance.now()-t)/1000,bytes:fs.statSync(name+'.mp4').size,rssKiB:process.resourceUsage().maxRSS}
 console.log(info);fs.writeFileSync(name+'.json',JSON.stringify({...info,events:s.events}))
