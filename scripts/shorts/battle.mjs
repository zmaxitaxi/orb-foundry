import {make,loadImage} from './common.mjs'
import {series,tick,drawSeries} from '../../orb-battle/arena/source/series.mjs'
import {loadArt} from '../../orb-battle/arena/source/art.mjs'
import {track} from '../../orb-battle/arena/source/audio.mjs'
import {assertBattle} from './plan.mjs'
import {announceArena} from './speak.mjs'
import {displayName} from '../../orb-battle/arena/source/display-names.mjs'
import fs from 'node:fs'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
export async function battle(plan,key) {
 assertBattle(plan)
 await loadArt(svg=>loadImage(Buffer.from(svg)))
 let {config}=plan,ref=series(config),m=series(config),count=Math.ceil(plan.tick/2)+95
 while(!ref.over&&ref.tick<plan.tick)tick(ref)
 assert(ref.over)
 assert.equal(ref.tick,plan.tick);assert.equal(ref.s.winner,plan.winner)
 console.log(key,ref.tick,ref.s.balls.map(p=>p.hp))
 fs.writeFileSync(key+'.raw',Buffer.from(track(ref.events,count,true).buffer))
 let ff=spawn('ffmpeg',('-nostdin -v error -y -f rawvideo -blocksize 65536 -pix_fmt rgba -s 1080x1920 -r 60 -i - -f f32le -ar 48000 -ac 2 -i '+key+'.raw -c:v libx264 -threads 3 -crf 16 -preset veryfast -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart '+key+'.mp4').split(' '),{stdio:['pipe','ignore','inherit']})
 let done=once(ff,'close'),canvas=make(),c=canvas.getContext('2d')
 for(let f=0;f<count;f++){
  while(!m.over&&m.tick<2*f)tick(m)
  drawSeries(c,m,f*2-m.tick,{plain:true,broadcast:true,light:true,banner:true,hybrid:true,displayName})
  if(!ff.stdin.write(Buffer.from(canvas.data())))await once(ff.stdin,'drain')
 }
 ff.stdin.end();assert.equal((await done)[0],0);assert.equal(m.tick,ref.tick);assert.deepEqual(m.events,ref.events);assert.equal(m.s.winner,plan.winner)
 let voice=await announceArena(plan,key+'.mp4','../video.mp4')
 fs.writeFileSync(key+'.json',JSON.stringify({...plan,voice,hp:m.s.balls.map(p=>p.hp)}));return count
}
