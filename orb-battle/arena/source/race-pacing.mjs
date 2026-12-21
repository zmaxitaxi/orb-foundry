import {race,racers,raceTick} from './race.mjs'
const median=a=>{
 const sorted=a.slice().sort((a,b)=>a-b),mid=sorted.length/2
 return (sorted[Math.floor(mid)]+sorted[Math.ceil(mid)-1])/2
}
const names=Object.keys(racers)
console.log('Racer | Sprint s | Classic s | Marathon s | Classic solo beats')
for(const name of names){
 const times=[],beats=[]
 for(const course of ['Sprint','Classic','Marathon']){
  const samples=[]
  for(let i=0;i<16;i++){
   const m=race({names:[name,name],seed:44+(i>>1)*104729,course,song:'metamorphosis'})
   m.lanes=[m.lanes[i%2]]
   while(!m.over&&m.tick<72000)raceTick(m)
   if(!m.over)throw Error(name+' timed out')
   samples.push(m.tick/120)
   if(course==='Classic')beats.push(m.notes)
  }
  times.push(median(samples).toFixed(1))
 }
 console.log([name,...times,median(beats)].join(' | '))
}
