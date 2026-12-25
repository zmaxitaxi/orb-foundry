// Each raised slab is anchored to one existing wall collider. No scenery
// persists past a block's lifetime. A seam opens for each shot absorbed.
const {max,min,sin,PI}=Math
const ink='#221d2d'
export function masonry(c,z,n,fortress=false){
 const age=n-z.born
 const build=min(1,age/max(1,z.start-z.born))
 const poly=(t,...v)=>{
  c.beginPath()
  for(let i=0;i<v.length;i+=2)c.lineTo(v[i],v[i+1])
  c.closePath();c.fillStyle=t;c.fill()
 }
 function slab(x,y,w,h,light){
  c.save();c.translate(x,y)
  poly(ink,0,4,6,0,w-4,0,w,5,w,h-4,w-5,h,3,h,0,h-4)
  poly(light?'#9896a3':'#75748a',4,6,8,3,w-6,3,w-3,7,w-3,h-7,w-8,h-4,4,h-4)
  poly('#565267',4,h-11,w-9,h-11,w-4,7,w-4,h-6,w-9,h-3,4,h-3)
  poly('#dad9d5',4,6,9,3,w-6,3,w-10,9,6,9)
  if(w>=56)poly('#676477',14,10,25,10,18,19)
  c.restore()
 }
 function wall(x,y,full,hits){
  c.save();c.translate(x,y)
  const f=full?1:build,w=full?144:162
  const spans=full?[[74,70],[44,62,38],[65,79],[79,65]]:[[54,68,40],[82,72],[46,73,23]]
  const layer=full?37:33
  for(const [i,widths] of spans.entries()){
   const t=min(1,max(0,1.72*f-i*.34))
   if(!t)continue
   let left=-w/2+(full?0:[0,7,4][i])
   for(const [j,width] of widths.entries()){
    const k=(1-t)**2
    const top=(full?37:16)-layer*i+(i?42:-22)*k+sin(t*PI)*4
    if(i===2&&!full){
     const h=[-8,5,19][j]
     poly(ink,left,top+h+4,left+11,top+h-9,left+width+9,top+h-9,left+width,top+h+5)
     poly('#d9d4cb',left+6,top+h+2,left+13,top+h-5,left+width+2,top+h-5,left+width-4,top+h+3)
     slab(left,top+h,width,layer+2-h,j===0)
    }else slab(left+(j%2?1:-1)*k*26,top,width,layer+2,(i+j)%3===1)
    left+=width
   }
  }
  if(!full){
   // Heat travels through the mortar as the stones lock in.
   const heat=1-min(1,max(0,age-28)/56)
   if(heat>0){
    c.save();c.globalAlpha*=heat
    poly('#ff7721',-73,13,-2,13,-2,-12,7,-12,7,13,77,13,77,19,-73,19)
    poly('#fff59b',-55,14,0,14,0,-6,4,-6,4,14,50,14,50,17,-55,17)
    c.restore()
   }
   if(f>.86){
    poly(ink,-86,48,-76,30,-58,39,-51,51)
    poly('#9995a2',-80,44,-74,36,-62,42,-60,47)
    poly(ink,50,49,59,36,75,25,86,48)
    poly('#bdbac2',61,39,73,31,78,41,66,45)
   }
  }
  for(let i=0;i<min(hits,2);i++){
   c.save();if(i)c.scale(-1,-1)
   poly(ink,-76,-34,-46,-13,-58,-2,-24,26,-45,-3,-35,-15)
   poly('#ffb843',-74,-33,-41,-14,-51,-3,-35,14,-56,-3,-46,-13)
   c.restore()
  }
  c.restore()
 }
 if(fortress)for(const q of z.parts)wall(q.b.x,q.b.y,true,0)
 else wall(z.x,z.y,false,z.blocked||0)
}
