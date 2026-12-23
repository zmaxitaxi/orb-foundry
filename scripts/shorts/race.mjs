import {identified} from '../../orb-battle/arena/racer-lab/signatures.mjs'
import {mix} from './race-mix.mjs'
import {finish} from '../../orb-battle/arena/racer-lab/fx.mjs'
import {layout,bg} from '../../orb-battle/arena/racer-lab/rstyle.mjs'
import {make,sim,stepSimulation,SocialBattleRenderer} from './common.mjs'
import fs from 'node:fs'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
export async function race(plan,key) {
const args=plan.args
 let [a,b,ls,seed,A,B]=args,m=sim(...args),canvas=make(),c=canvas.getContext('2d'),r=Object.create(SocialBattleRenderer.prototype)
 r.format='portrait';layout(r,args)
 let stroke=c.strokeText.bind(c);c.strokeText=(v,...other)=>stroke(v==='Lₙ'?'L':v,...other);let text=c.fillText.bind(c);c.fillText=(s,...rest)=>{if(s==='Lₙ')s='L';if(s==='Like & Subscribe!')s='FINISH';if(s==='#OrbBattleGroundSimulator')return;text(s,...rest)}
 let ev=[],tick=0
 while(!m.finished&&tick<(plan.series?21600:4800)){stepSimulation(m,1/120);tick++;ev.push(...m.events.splice(0).map(e=>identified(e,m)))}
 let frames=Math.ceil(tick/2)+90,buf=new Float32Array(frames*1600),who=+m.winner.id.at(-1)
 fs.writeFileSync(key+'.json',JSON.stringify({args,tick,who,breaks:ev.filter(e=>e.type==='race-layer-break').map(e=>[e.fighterId,e.time])}));console.log(key,tick,m.winner.id,[...new Set(ev.map(e=>e.type))])
 mix(buf,ev,args)
 fs.writeFileSync(key+'.raw',Buffer.from(buf.map(v=>.78*Math.tanh(v*1.4)).buffer))
 let ff=spawn('ffmpeg',('-y -loglevel error -blocksize 65536 -f rawvideo -pix_fmt rgba -s 1080x1920 -framerate 60 -i - -f f32le -ar 48000 -ac 2 -i '+key+'.raw -c:v libx264 -preset veryfast -threads 3 -crf 16 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart ../video.mp4').split(' '),{stdio:['pipe','ignore','inherit']})
 let done=once(ff,'close'),s=sim(...args),n=0
 for(let f=0;f<frames;f++){
  while(!s.finished&&n<2*f){stepSimulation(s,1/120);n++;for(const e of s.events.splice(0))r.observe(e)}
  r.drawOrbRace(c,s,{now:f*1000/60},1080,1920)
  if(s.finished)finish(c,s,args,tick,(f*2-tick)/120)
  if(!ff.stdin.write(Buffer.from(canvas.data())))await once(ff.stdin,'drain')
 }
 ff.stdin.end();if((await done)[0]||s.winner.id!==m.winner.id||tick!==n)throw Error(key)
 if(tick!==plan.tick||who!==plan.winner)throw Error("Replay mismatch")
 return frames
}
