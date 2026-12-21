import {setup,step} from './fight.mjs'
import {roster} from './roster.mjs'
import {paint} from './art.mjs'
import {pixels,smoothLabel} from './hud.mjs'

export function series(config){
 const m={config:structuredClone(config),at:[0,0],tick:0,round:0,events:[],history:[],post:0,over:false}
 if(config.wide&&config.together&&config.teams.some(team=>team.length>1)){
  m.round=1
  m.s=setup(null,null,config.seed,{inset:config.inset,squads:config.teams})
 }else spawnPair(m)
 return m
}
function spawnPair(m){
 const {teams,seed,inset}=m.config,entries=teams.map((team,i)=>team[m.at[i]])
 const prev=m.s
 const s=setup(entries[0].name,entries[1].name,(seed+Math.imul(m.round++,2654435761))>>>0,{inset,hp:entries.map(e=>e.hp),radius:entries.map(e=>e.radius)})
 s.upNext=teams.map((team,i)=>team[m.at[i]+1]?.name)
 for(const p of s.balls){
  const old=prev?.balls[p.i]
  if(old?.hp){
   for(const key of ['hp','power','rank','phase','blinks','reach','ultimates'])if(old[key]!=null)p[key]=old[key]
   p.readyAt=Math.max(0,old.readyAt-prev.n)
  }
  for(const k of ['x','y'])p[k]=Math.min(900-p.r-s.inset,Math.max(p.r+s.inset,p[k]))
 }
 m.s=s;m.post=0
}
export function tick(m){
 if(m.over)return
 m.tick++
 const s=m.s
 if(s.done){
  if(++m.post>=100){m.at=m.next;spawnPair(m)}
  return
 }
 const start=s.events.length
 step(s)
 for(const e of s.events.slice(start))m.events.push({...e,n:m.tick})
 if(!s.done)return
 if(s.squads){
  m.over=true
  m.history.push(s.balls.map(p=>[p.name,p.hp]))
  return
 }
 m.next=m.at.map((a,i)=>a+Number(!s.balls[i].hp))
 const out=m.next.map((a,i)=>a>=m.config.teams[i].length)
 m.over=out.some(Boolean)
 m.history.push(s.balls.map(p=>[p.name,p.hp]))
 if(m.over)s.winner=out[0]?out[1]?-1:1:0
 else if(m.events.at(-1)?.kind==='finish')m.events.at(-1).kind='slam'
}
const frames=new WeakMap()
export function drawSeries(c,m,post,view){
 const {s,config}=m,wide=config.wide,delay=m.over?post:Math.min(26,m.post)
 let buffer=c
 if(wide){
  if(!frames.has(c)){
   const canvas=document.createElement('canvas')
   canvas.width=1080;canvas.height=1920;frames.set(c,canvas.getContext('2d'))
  }
  buffer=frames.get(c)
 }
 paint(buffer,s,s.squads?0:delay,false,view)
 const text=view.plain?smoothLabel:pixels
 if(wide){
  const base=view.light?'#e6e6eb':'#080812',fg=view.light?'#202034':'#faf8ff'
  c.fillStyle=base;c.fillRect(0,0,1920,1080)
  c.drawImage(buffer.canvas,82,470,916,916,444,24,1032,1032)
  if(s.squads)teamPanels(c,s,text,fg,view.light)
  else for(const p of s.balls){
   const x=p.i?1697:223,team=config.teams[p.i],at=m.at[p.i]
   c.save()
   text(c,'TEAM 0'+(p.i+1),x,118,33,fg)
   text(c,p.name,x,216,89,p.c,10,385)
   text(c,p.hp+' / '+p.maxHp+' HP',x,297,38,fg,0,386)
   c.fillStyle='#494859';c.fillRect(x-180,340,360,20)
   c.fillStyle=p.c;c.fillRect(x-180,340,360*p.hp/p.maxHp,20)
   text(c,p.spec.rule,x,428,38,fg,0,370)
   c.drawImage(buffer.canvas,87+p.i*460,1400,446,65,x-196,483,392,57)
   if(!p.spec.weapon&&!p.spec.boss){c.fillStyle=base;c.fillRect(x-196,483,392,57)}
   text(c,p.caption?.until>s.n?p.caption.title:p.stat||p.hits+' HITS',x,595,32,p.c,6,382)
   text(c,(team.length-at-Number(!p.hp))+' LEFT',x,735,30,fg)
   for(let k=1;k<=4&&team[at+k];k++){
    c.globalAlpha=.69-.11*k
    text(c,(k===1?'NEXT  ':'')+team[at+k].name,x,749+55*k,34,fg,0,374)
   }
   c.restore()
  }
 }
 const mid=c.canvas.width/2
 const z=s.balls.find(p=>p.spell?.ultimate&&s.n-p.spell.origin<90)
 if(wide&&view.banner&&s.finale&&!s.done&&s.n-s.finale.born<60)text(c,s.finale.p.spec.ultimate.toUpperCase(),mid,101,67,s.finale.p.c,12,830)
 if(!s.done&&view.banner&&z)text(c,z.spec.ultimate.toUpperCase(),mid,wide?101:248,67,z.c,12,830)
 if(!m.over&&s.done){
  const incoming=s.upNext.filter((_,i)=>!s.balls[i].hp)
  text(c,'ENTER  '+incoming.join(' + '),mid,wide?540:928,67,'#fff',11,740)
 }
 if(m.over&&post>64&&config.teams.some(t=>t.length>1)){
  text(c,s.winner<0?'DRAW':'TEAM 0'+(s.winner+1)+' WINS',mid,s.squads?540:wide?235:720,68,'#ffe875',12,790)
 }
}

function teamPanels(c,s,text,fg,light){
 for(const team of [0,1]){
  const members=s.balls.filter(p=>p.team===team),x=team?1697:223
  const color=team?(light?'#b72d2c':'#ff7067'):(light?'#006988':'#45dcff')
  const stride=Math.min(235,880/members.length)
  const size=Math.min(62,stride*.36)
  text(c,'TEAM 0'+(team+1),x,67,50,color,0,388)
  text(c,members.filter(p=>p.hp).length+' / '+members.length+' LEFT',x,124,31,fg)
  for(const p of members){
   const y=590+(p.slot-(members.length-1)/2)*stride
   c.save()
   if(!p.hp)c.globalAlpha=.35
   text(c,p.name,x-66,y-size*.43,size,p.c,Math.ceil(size/10),238)
   text(c,p.hp?p.hp+' HP':'OUT',x+124,y-size*.43,size*.69,fg,0,120)
   const bar=(offset,h,pct,col)=>{
    c.fillStyle=light?'#c7c7d0':'#333347';c.fillRect(x-182,y+offset,364,h)
    c.fillStyle=col;c.fillRect(x-182,y+offset,364*pct,h)
   }
   bar(size*.33,size*.35,p.hp/p.maxHp,color)
   if(p.hp&&(p.spec.weapon||p.spec.boss))bar(size*.82,size*.16,Math.max(0,Math.min(1,1-(p.readyAt-s.n)/960)),'#ffc43b')
   if(stride>150&&p.hp)text(c,p.caption?.until>s.n?p.caption.title:p.spec.rule,x,y+size*1.56,28,fg,0,362)
   c.restore()
  }
 }
}
