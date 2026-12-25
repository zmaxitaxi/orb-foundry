import {scalingStat} from './scaling.mjs'
import {traitName,boosted} from './specialists.mjs'
// Shared portrait composition for the live duel and the Shorts encoder.
import {displayName} from './display-names.mjs'
const bg='#fff5e7', ink='#0d0b11'
export function type(c,s,x,y,size,fill,w=1000,stroke=0,align='center',font='Impact'){
 c.save();c.textAlign=align;c.font=size+'px '+font;c.textBaseline='middle';c.lineJoin='round'
 if(stroke){c.lineWidth=stroke;c.strokeStyle=ink;c.strokeText(String(s),x,y,w)}
 c.fillStyle=fill;c.fillText(String(s),x,y,w);c.restore()
}
export function frame(c,x,y,w,h,fill,stroke=0){c.fillStyle=fill;c.fillRect(x,y,w,h);if(stroke){c.strokeStyle=ink;c.lineWidth=stroke;c.strokeRect(x,y,w,h)}}

// Values are computed from the same pose and progression used by the simulation.
export function fighterStat(p,s){
 if(s.signature)return scalingStat(p,s)
 const level=parseInt(p.stat,10)
 switch(p.name){
  case 'Foil':return 'Reach '+Math.round(p.reach)
  case 'Rift':return 'Split '+(level||41)
  case 'Lance':return 'Speed '+(1680+100*p.rank)
  case 'Scope':return 'Range '+(level||145)
  default:return p.stat||'Hits: '+p.hits
 }
}
function ultimateBar(c,s,p,y,title){
 const x=p.i?574:66,active=s.finale?.p===p
 if(p.specialist){
  const lit=boosted(p,s,s.balls[1-p.i])||s.n-p.triggered<30
  type(c,traitName(p),x,y,45,ink,430,0,'left')
  type(c,lit?'PASSIVE ACTIVE':'PASSIVE',x,y+52,32,lit?ink:'#72675e',408,0,'left')
  return
 }
 const progress=1-Math.max(0,p.readyAt-s.n)/p.interval
 const charge=active?1:Math.min(p.meter||0,p.interval?Math.max(0,progress):0)
 const label=active?'ACTIVE':charge===1?'READY':Math.floor(charge*100)+'%'
 type(c,title,x,y,46,ink,293,0,'left')
 type(c,label,x+440,y,41,ink,130,0,'right')
 frame(c,x,y+36,440,36,ink)
 frame(c,x+6,y+42,428,24,'#dcd3c7')
 if(charge>0)frame(c,x+6,y+42,Math.round(428*charge),24,p.c)
}
const screens=new WeakMap()
export function broadcast(c,m,post,view,draw){
 let screen=screens.get(c)
 if(!screen||screen.match!==m){
  const src=document.createElement('canvas')
  src.width=1080;src.height=1920
  screen={match:m,src,hits:[null,null],last:[-100,-100]}
  screens.set(c,screen)
 }
 const {src,last,hits}=screen,s=m.s,f=(m.tick+post)/2,w=948,x=66,y=466,bt=y+w
 draw(src.getContext('2d'),m,post,{...view,broadcast:false,circles:true,displayName})
 c.save()
  frame(c,0,0,1080,1920,bg)
  frame(c,x-9,y-9,w+18,w+18,ink)
  c.imageSmoothingEnabled=true;c.drawImage(src,92,480,896,896,x,y,w,w)
  type(c,'VS',540,395,91,'white',117,8)
  for(let p of s.balls){
   let i=p.i,pos=i?1014:66,align=i?'right':'left',col=p.c
   const stat=s.impact?fighterStat(p,s):'Hits: '+p.hits
   const current=s.signature?stat:p.hits
   if(hits[i]!=null&&hits[i]!==current)last[i]=f
   hits[i]=current
   let pop=Math.max(0,1-(f-last[i])/15)
   type(c,displayName(p.name),i?628:452,389,111+pop*7,col,390,9,i?'left':'right')
   type(c,stat,pos,bt+71,70+pop*5,col,448,7,align)
   let remain=Math.ceil(Math.max(0,p.readyAt-s.n)/12)/10,active=(s.finale?.p===p||p.spell?.ultimate)&&!s.done
   let title=(p.spec.ultimate||'').replace(/\b\w/g,v=>v.toUpperCase())
   if(s.showcase)title=({Wisp:'Star Weave',Toot:'Night Express'})[p.name]||title
   if(s.signature){ultimateBar(c,s,p,bt+147,title);continue}
   if(s.impact){
    const left=i?574:66,used=p.spent&&!active
    c.save()
    if(used)c.globalAlpha=.42
    type(c,title,pos,bt+155,50,ink,440,0,align)
    frame(c,left,bt+193,440,18,ink)
    const width=432*(used?0:active?1:Math.min(1,s.n/Math.max(1,p.readyAt)))
    frame(c,left+4+(i?432-width:0),bt+197,width,10,active?'white':col)
    c.restore()
   }else type(c,title+(s.done||p.spent&&!active?'':active?'  !':remain?'  '+remain.toFixed(1)+'s':'  Ready'),pos,bt+158,50,ink,440,0,align)
  }
  if(m.over&&s.winner>=0){let winner=s.balls[s.winner];type(c,winner.hp+' HP LEFT',540,252,79,winner.c,845,7)}
 c.restore()

}
