import {bosses} from './bosses.mjs'
import {setup,step} from './fight.mjs'
for(const [i,a] of bosses.entries())for(const b of bosses.slice(i+1)){
 let wins=0,d=0,seeds=[]
 for(let j=0;j<60;j++){
  const k=j%2,s=setup(k?b:a,k?a:b,Math.floor(j/2)+Number(process.argv[2]||1))
  while(!s.done)step(s)
  wins+=s.winner===k?1:s.winner===-1?.5:0;d+=s.n
  if(s.n>1600&&s.winner>=0)seeds.push([s.n/120,s.seed,k,s.balls[s.winner].name,s.balls[s.winner].hp])
 }
 console.log(a,b,wins,Math.round(d/7200),JSON.stringify(seeds.sort((a,b)=>b[0]-a[0]).slice(0,2)))
}
