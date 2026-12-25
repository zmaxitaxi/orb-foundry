import {onRail} from './track.mjs'
const {PI,cos,sin,hypot,atan2,min,max}=Math
const K='#151322',W='#ffffff',R='#f14248',P='#ff61b4',O='#ff8241',G='#ffc52e',Y='#fff58b',J='#2eb868',L='#8ee941',S='#a6bad1',D='#545369',C='#59dfff'
function at(c,b,a,f){
 c.save();c.translate(b.x,b.y);c.rotate(a);f();c.restore()
}
function box(c,x,y,w,h,t){c.fillStyle=t;c.fillRect(x,y,w,h)}
function dot(c,x,y,r,t){
 c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=t;c.fill()
}
function carriage(c,b,a,engine,n,gold){
 at(c,b,a,()=>{
  if(cos(a)<0)c.scale(1,-1)
  const accent=gold?G:engine?R:'#3286ec'
  box(c,-46,-29,92,50,K);box(c,-41,-23,82,36,accent)
  box(c,-40,5,80,6,gold?O:G);box(c,-41,-22,82,5,gold?Y:W)
  if(engine){
   box(c,-43,-42,42,42,K);box(c,-49,-49,55,11,K);box(c,-44,-47,45,5,accent)
   box(c,-36,-37,28,26,C);box(c,-32,-33,10,16,W)
   box(c,20,-40,11,21,K);box(c,14,-45,24,10,K)
   box(c,44,-8,9,13,G);box(c,45,-7,6,6,Y)
   for(let i=0;i<3;i++){
    const f=(n/45+i/3)%1
    c.globalAlpha*=1-f*.42
    dot(c,27-62*f,-51-17*f,6+7*f,S)
   }
   c.globalAlpha=1
  }else for(let j=-1;j<=1;j++){
   box(c,j*25-9,-15,18,16,K);box(c,j*25-6,-12,12,10,C)
  }
  for(const x of [-25,25]){
   dot(c,x,21,15,K);dot(c,x,21,9,S)
   dot(c,x+5*cos(n/4),21+5*sin(n/4),4,K)
  }
  box(c,-26+6*cos(n/4),18+6*sin(n/4),52,5,W)
 })
}
function bed(c,path,express){
 if(path.length<2)return
 const first=path[0].at,last=path.at(-1).at
 // Sleepers stay anchored to traveled distance when the tail is trimmed.
 c.save();c.lineCap='round';c.lineJoin='round'
 for(const [width,color] of [[26,K],[18,express?G:S],[10,W]]){
  c.beginPath()
  for(const p of path)c.lineTo(p.x,p.y)
  c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 for(let d=32*Math.ceil(first/32);d<last;d+=32){
  const q=onRail(path,d)
  if(q)at(c,q,q.angle,()=>{
   box(c,-3,-17,6,34,D);box(c,-3,-10,6,5,express?Y:W);box(c,-3,6,6,5,express?Y:W)
  })
 }
 c.restore()
}
function petal(c,b,a,length,r,tint){
 at(c,b,a,()=>{
  // Pointed base, notched tip and a single reflected edge.
  const poly=(color,points)=>{
   c.beginPath()
   for(const [x,y] of points)c.lineTo(x*length,y*r)
   c.closePath();c.fillStyle=color;c.fill()
  }
  poly(K,[[-.14,0],[.3,-1],[.88,-1],[1.15,-.47],[1,.02],[1.15,.47],[.88,1],[.3,1]])
  poly(tint,[[0,0],[.38,-.78],[.85,-.78],[1.02,-.42],[.87,0],[1.02,.42],[.85,.78],[.38,.78]])
  poly(W,[[.32,0],[.57,-.55],[.88,-.45],[.65,-.14]])
 })
}
export function gardenRail(c,z,n,ultimate=false){
 const {p,parts,start}=z,wait=n<start
 if(p.name==='Toot'&&p.followTrack){
  const path=ultimate?z.route:p.track
  if(!path)return true
  c.save()
  if(ultimate||!z.lost?.size)bed(c,path,ultimate)
  if(!wait)for(const part of parts){
   const kind=part.skin||part.type
   if(part.broken||kind==='rails')continue
   carriage(c,part.b,part.angle??part.b.angle,kind==='engine',n,ultimate)
  }
  if(ultimate&&wait&&path.length){
   const f=(n-z.born)/44
   for(let j=0;j<5;j++){
    const q=onRail(path,path[0].at+((f+j/5)%1)*(path.at(-1).at-path[0].at))
    if(q)dot(c,q.x,q.y,10,Y)
   }
  }
  c.restore();return true
 }
 if(p.name!=='Bloom')return false
 c.save()
 c.lineCap='round';c.lineJoin='round'
 const t=(n-z.born)/62
 const ease=f=>{f=max(0,min(1,f));return f*f*(3-2*f)}
 // A closed bud and an open flower use the same axis and yellow seed.
 function flower(b,a,r,open){
  at(c,b,a,()=>{
   const width=.21+.27*open
   for(let j=0;j<5;j++){
    const angle=j*PI*.4
    petal(c,{x:0,y:0},angle,r*(.56+.42*open),r*width,j%2?'#ff8dab':'#fa548a')
   }
   dot(c,0,0,r*.49,K);dot(c,0,0,r*.36,G);dot(c,-r*.07,-r*.07,r*.17,Y)
  })
 }
 if(ultimate){
  const core={x:450,y:450}
  if(wait){
   // A seed travels from the caller and unfolds at the vine origin.
   const v=ease((n-z.born)/(start-z.born)),o=z.o
   const bud={x:o.x+(450-o.x)*v,y:o.y+(450-o.y)*v-88*sin(PI*v)}
   flower(bud,t,28+36*v,v)
  }else{
   const g=sin(PI*z.progress)
   // Use the two sides of each collision loop as the edges of a single
   // cherry blossom blade. Fold the rim into a notch at the outer tip.
   for(let j=0;j<7;j++){
    const branch=parts.slice(j*16,j*16+16)
    if(branch.length!==16)continue
    const tip=branch[7].c
    const a=atan2(tip.y-450,tip.x-450)
    const len=hypot(tip.y-450,tip.x-450)
    if(len<40)continue
    at(c,core,a,()=>{
     c.scale(len,len)
     const facet=(color,edge,...coords)=>{
      c.beginPath()
      for(let k=0;k<coords.length;k+=2)c.lineTo(coords[k],coords[k+1])
      c.closePath()
      if(edge){c.lineWidth=min(.076,18/len);c.strokeStyle='#35142e';c.stroke()}
      c.fillStyle=color;c.fill()
     }
     facet('#ff82ae',true,0,0,.32,-.09,.65,-.155,.88,-.14,.992,-.065,.927,0,1,.071,.88,.148,.65,.155,.32,.09)
     facet('#eb376d',false,0,0,.32,.09,.65,.155,.88,.148,1,.071,.80,.094,.54,.078,.79,.026,.34,.016)
     facet('#ffcfda',false,.24,-.045,.65,-.155,.88,-.14,.992,-.065,.85,-.093,.57,-.084)
     facet('#fff7ee',false,.63,-.079,.85,-.092,.91,-.057,.82,-.042)
     facet('#b81753',false,0,0,.32,-.05,.56,-.02,.32,.008,.47,.046,.32,.065)
    })
   }
   // The inner layer fans out between the long petals.
   at(c,core,z.progress*1.7+.325+PI/7,()=>{
    for(let j=0;j<7;j++){
     c.rotate(2*PI/7)
     const r=54+115*ease(g)
     petal(c,{x:0,y:0},0,r,r*.234,'#ff4e82')
    }
   })
   flower(core,-t,64+13*g,1)
  }
 }else{
  const mid=parts.at(-1)
  if(mid){
   const center=mid.b
   const leaves=parts.slice(0,-1).filter(q=>!q.broken)
   const opening=wait?0:ease((n-start)/22)
   for(const {b} of leaves){
    const len=hypot(b.x-center.x,b.y-center.y)
    if(len<53)continue
    const a=atan2(b.y-center.y,b.x-center.x)
    at(c,center,a,()=>{
     c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(len*.5,-len*.22,len,0)
     c.strokeStyle='#de5786';c.lineWidth=8;c.stroke()
     if(len>119){
      c.beginPath();c.moveTo(len*.43,-len*.11)
      c.quadraticCurveTo(len*.43,-len*.11-25,len*.43+29,-len*.11-26)
      c.quadraticCurveTo(len*.43+26,-len*.11,len*.43,-len*.11)
      c.fillStyle='#ff8caf';c.fill()
     }
    })
   }
   for(const {b,c:e} of leaves){
    const len=hypot(e.x-b.x,e.y-b.y),a=atan2(e.y-b.y,e.x-b.x)
    petal(c,b,a,len,24,'#fa477e')
    dot(c,b.x,b.y,10,K);dot(c,b.x,b.y,6,G)
   }
   if(!mid.broken)flower(center,t,35+7*opening,opening)
  }
 }
 c.restore();return true
}
