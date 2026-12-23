// Shared portrait composition for the live duel and the Shorts encoder.
import {displayName} from './display-names.mjs'
const bg='#fff5e7', ink='#0d0b11'
export function type(c,s,x,y,size,fill,w=1000,stroke=0,align='center',font='Impact'){
 c.save();c.textAlign=align;c.font=size+'px '+font;c.textBaseline='middle';c.lineJoin='round'
 if(stroke){c.lineWidth=stroke;c.strokeStyle=ink;c.strokeText(String(s),x,y,w)}
 c.fillStyle=fill;c.fillText(String(s),x,y,w);c.restore()
}
export function frame(c,x,y,w,h,fill,stroke=0){c.fillStyle=fill;c.fillRect(x,y,w,h);if(stroke){c.strokeStyle=ink;c.lineWidth=stroke;c.strokeRect(x,y,w,h)}}

const screens=new WeakMap()
export function broadcast(c,m,post,view,draw){
 let screen=screens.get(c)
 if(!screen||screen.match!==m){
  const src=document.createElement('canvas')
  src.width=1080;src.height=1920
  screen={match:m,src,hits:[0,0],last:[-100,-100]}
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
   if(hits[i]!==p.hits)last[i]=f
   let pop=Math.max(0,1-(f-last[i])/15)
   type(c,displayName(p.name),i?628:452,389,111+pop*7,col,390,9,i?'left':'right')
   type(c,'Hits: '+p.hits,pos,bt+71,76+pop*8,col,380,7,align)
   let remain=Math.ceil(Math.max(0,p.readyAt-s.n)/12)/10,active=(s.finale?.p===p||p.spell?.ultimate)&&!s.done
   let title=(p.spec.ultimate||'').replace(/\b\w/g,v=>v.toUpperCase())
   type(c,title+(s.done?'':active?'  !':remain?'  '+remain.toFixed(1)+'s':'  Ready'),pos,bt+158,50,ink,440,0,align)
  }
  if(m.over&&s.winner>=0){let winner=s.balls[s.winner];type(c,winner.hp+' HP LEFT',540,252,79,winner.c,845,7)}
 c.restore()
 screen.hits=s.balls.map(p=>p.hits)
}
