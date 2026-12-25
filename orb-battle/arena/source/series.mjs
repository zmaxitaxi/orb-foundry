import {specialistNames} from './specialists.mjs'
import {colors} from './heraldry.mjs'
import {broadcast} from './broadcast.mjs'
import {setup,step} from './fight.mjs'
import {roster} from './roster.mjs'
import {paint} from './art.mjs'
import {pixels,smoothLabel} from './hud.mjs'

export function series(config){
 const m={config:structuredClone(config),at:[0,0],tick:0,round:0,events:[],history:[],over:false}
 if(config.wide&&config.together&&config.teams.some(team=>team.length>1)){
  m.round=1
  m.s=setup(null,null,config.seed,{inset:config.inset,squads:config.teams})
 }else spawnPair(m)
 if(config.impact)m.s.impact=true
 return m
}
function spawnPair(m){
 const {teams,seed,inset}=m.config,entries=teams.map((team,i)=>team[m.at[i]])
 const prev=m.s
 const s=setup(entries[0].name,entries[1].name,(seed+Math.imul(m.round++,2654435761))>>>0,{inset,hp:entries.map(e=>e.hp),radius:entries.map(e=>e.radius)})
 if(m.config.impact)s.impact=true
 if(s.impact&&m.config.signature&&!m.config.relay&&!m.config.wide)s.signature=true
 s.showcase=!!(s.signature&&(m.config.specialists||m.config.showcase))
 s.upNext=teams.map((team,i)=>team[m.at[i]+1]?.name)
 for(const p of s.balls){
  if(s.showcase){
   p.specialist=!!m.config.specialists&&specialistNames.includes(p.name)
   if(p.name==='Toot')p.followTrack=true
  }
  if(s.signature&&colors[p.name])p.c=colors[p.name][3]
  if(s.signature&&p.name==="Foil")p.reach=298
  const old=prev?.balls[p.i]
  if(old?.hp){
   for(const key of ['x','y','vx','vy','angle','hp','power','rank','phase','blinks','reach','ultimates'])if(old[key]!=null)p[key]=old[key]
   p.trail=old.trail.slice()
   p.readyAt=Math.max(0,old.readyAt-prev.n)
  }
  for(const k of ['x','y'])p[k]=Math.min(900-p.r-s.inset,Math.max(p.r+s.inset,p[k]))
 }
 if(prev){
  // Pick the clearest entry on the home rail. Even at maximum radius
  // and inset, allow the opposite rail if the survivor pins the corner.
  for(const p of s.balls)if(!prev.balls[p.i].hp){
   const other=s.balls[1-p.i],lo=s.inset+p.r,hi=900-lo
   let best=-Infinity
   for(const x of p.i?[hi,lo]:[lo,hi]){
    for(const y of [450,lo,hi]){
     const clearance=Math.hypot(other.x-x,other.y-y)-other.r-p.r
     const score=Math.min(190,clearance)-Math.abs(y-p.y)*.06
     if(score>best){best=score;p.entry={x,y}}
    }
    if(best>0)break
   }
   Object.assign(p,p.entry)
   const angle=Math.atan2(other.y-p.y,other.x-p.x)
   p.vx=1.62*p.v*Math.cos(angle);p.vy=1.62*p.v*Math.sin(angle)
  }
  // Move attached satellites and initial clones with their owner.
  for(const p of s.balls){
   for(const o of p.orbit){o.x=p.x+o.u;o.y=p.y+o.v}
   for(const o of s.shots)if(o.p===p){o.x=p.x;o.y=p.y}
  }
 }
 m.s=s
}
export function tick(m){
 if(m.over)return
 m.tick++
 const s=m.s
 // Presentation ticks continue while the simulation clock holds at contact.
 if(m.breath){m.breath--;return}
 if(s.hold>0){s.hold--;return}
 const start=s.events.length
 const before=s.finale
 step(s)
 if(s.showcase){
  // Extra presentation ticks have no collision step. Audio events inherit
  // the same clock as the frame exporter and the interactive preview.
  const z=s.finale
  if(z&&s.n-z.born<116&&(s.n-z.born)%3===0)m.breath=1
  if(before&&!z&&before.struck)s.release=before
  if(s.release&&(z||s.n-s.release.struck>=70))s.release=null
  if(s.settle)s.settle=s.settle.filter(q=>s.n-q.retired<40&&!z&&q.p.cast<=q.retired)
  for(const q of s.zones)if(!z&&q.type==='piece'&&q.retired===s.n&&q.design!=='Toot'&&!q.ringOut){
   s.settle=[q]
  }
 }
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
 else{
  if(m.events.at(-1)?.kind==='finish')m.events.at(-1).kind='slam'
  m.at=m.next
  spawnPair(m)
 }
}
const frames=new WeakMap()
export function drawSeries(c,m,post,view){
 const {s,config}=m,wide=config.wide
 const relay=!s.squads&&(config.relay||config.teams.some(t=>t.length>1))
 if(view.broadcast&&!wide&&!relay&&!s.squads)return broadcast(c,m,post,view,drawSeries)
 const delay=m.over&&!relay?post:0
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
 if(relay&&m.over)relayFinish(c,m,post,view,text)
 if(m.over&&post>64&&s.squads){
  text(c,s.winner<0?'DRAW':'TEAM 0'+(s.winner+1)+' WINS',mid,540,68,'#ffe875',12,790)
 }
}

// Portrait art is rendered with the same painter as the lineup selector.
// Cache only this match's portraits so the export never waits on image loads.
const podiums=new WeakMap()
function relayFinish(c,m,post,view,text){
 const q=Math.max(0,Math.min(1,(post-18)/46))
 if(!q)return
 const {width:w,height:h}=c.canvas,mid=w/2,cy=h/2
 const win=m.s.winner,team=m.config.teams[win]||[]
 const fg=view.light?'#161727':'#f9f9ff'
 c.save()
 c.globalAlpha=q*q*(3-2*q)
 c.fillStyle=view.light?'#f5f5f8':'#090916'
 c.fillRect(0,0,w,h)
 const cols=Math.min(m.config.wide?6:3,team.length)||1,rows=Math.ceil(team.length/cols)
 const stride=Math.min(m.config.wide?360:302,(w-100)/cols)
 const pitch=Math.min(318,(h-310)/Math.max(1,rows))
 const top=cy-(rows*pitch+158)/2
 text(c,win<0?'DRAW':'TEAM 0'+(win+1)+' WINS',mid,win<0?cy:top+60,106,fg,0,w*.86)
 if(!podiums.has(m))podiums.set(m,new Map())
 const art=podiums.get(m)
 for(const [j,{name}] of team.entries()){
  const row=Math.floor(j/cols),count=Math.min(cols,team.length-row*cols)
  const x=mid+(j%cols-(count-1)/2)*stride
  const y=top+158+pitch*(row+.42)
  if(!art.has(name)){
   const image=document.createElement('canvas')
   image.width=image.height=216
   const pose=setup(name,'Maw',9)
   pose.balls[0].angle=-.68;pose.balls[0].next=240;pose.n=23
   pose.balls[1].y=pose.balls[0].y-140
   paint(image.getContext('2d'),pose,0,true)
   art.set(name,image)
  }
  const t=Math.max(0,Math.min(1,(post-27-j*4)/37))
  const scale=1+2.7*(t-1)**3+1.7*(t-1)**2
  const size=Math.min(stride*.98,pitch*.91)*scale
  c.save();c.globalAlpha*=t;c.imageSmoothingEnabled=false
  c.drawImage(art.get(name),x-size/2,y-size/2,size,size)
  text(c,name,x,y+pitch*.42,Math.min(48,pitch*.19),roster[name].c,7,stride*.88)
  c.restore()
 }
 c.restore()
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
   if(p.hp&&!p.spent&&(p.spec.weapon||p.spec.boss))bar(size*.82,size*.16,Math.max(0,Math.min(1,1-(p.readyAt-s.n)/960)),'#ffc43b')
   if(stride>150&&p.hp)text(c,p.caption?.until>s.n?p.caption.title:p.spec.rule,x,y+size*1.56,28,fg,0,362)
   c.restore()
  }
 }
}
