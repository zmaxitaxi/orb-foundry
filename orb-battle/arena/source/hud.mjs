// Original five-column bitmap alphabet. Runs are merged once, so rasterization
// stays identical in Canvas, offline capture, and the dependency-free player.
const letters={
 '$':'040f140e051e04',
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',
 E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',
 I:'1f04040404041f',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',
 M:'111b1515111111',N:'11191513111111',O:'0e11111111110e',P:'1e11111e101010',
 Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',
 U:'1111111111110e',V:'11111111110a04',W:'1111111515150a',X:'11110a040a1111',
 Y:'11110a04040404',Z:'1f01020408101f',
 0:'0e11131519110e',1:'040c040404040e',2:'1e01010e10101f',3:'1e01010e01011e',4:'1212121f020202',
 5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010102040808',8:'0e11110e11110e',9:'0e11110f01010e',
 '+':'0004041f040400','-':'0000001f000000','/':'01010204081010','.':'00000000000606',':':'00060600060600',
 '!':'04040404040004',"'":'04040800000000','?':'0e110102040004','%':'19190204081313',' ':'00000000000000',
 '&':'0c12140815120d','×':'00110a040a1100','=':'00001f001f0000','<':'01020408040201','>':'10080402040810'
}
const runs={}
for(const [ch,bits] of Object.entries(letters)){
 const parts=runs[ch]=[]
 for(let j=0;j<7;j++){
  const v=parseInt(bits.slice(2*j,2*j+2),16)
  for(let i=0;i<5;i++)if(v&(16>>i)){
   const l=i
   while(i<4&&v&(16>>(i+1)))i++
   parts.push([l,j,i-l+1])
  }
 }
}
export function pixels(c,text,x,y,size,color,outline=0,width=880){
 const str=String(text).toUpperCase().replaceAll('−','-').replaceAll('’',"'")
 const count=str.length*6-1
 const u=Math.min(size*.108,width/count),v=Math.min(size*.112,u*1.58)
 const l=x-u*count/2,top=y-3.5*v
 function pass(col,pad){
  c.fillStyle=col
  for(let i=0;i<str.length;i++)for(const [a,b,w] of runs[str[i]]||runs['?']){
   const x0=Math.round(l+(i*6+a)*u),y0=Math.round(top+b*v)
   c.fillRect(x0-pad,y0-pad,Math.round(l+(i*6+a+w)*u)-x0+2*pad+Math.max(0,Math.floor(u*.28)),Math.round(top+(b+1)*v)-y0+2*pad)
  }
 }
 if(outline)pass('#070818',Math.ceil(outline*.57))
 pass(color,0)
}

// Anchor by ink bounds so even a narrow "1" stays optically centered.
export function smoothLabel(c,text,x,y,size,color,outline=0,width=880,edge=0){
 const str=String(text)
 c.save()
 c.font='900 '+size+'px Arial, "Helvetica Neue", sans-serif'
 c.textAlign='left';c.textBaseline='alphabetic';c.lineJoin='round'
 const m=c.measureText(str),l=m.actualBoundingBoxLeft,r=m.actualBoundingBoxRight
 const dx=edge<0?l:edge>0?-r:(l-r)/2
 const dy=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2
 c.translate(x,y)
 const fit=Math.min(1,width/Math.max(1,l+r))
 c.scale(fit,fit)
 if(outline){
  c.lineWidth=outline;c.strokeStyle='#0a0816';c.strokeText(str,dx,dy)
 }
 c.fillStyle=color;c.fillText(str,dx,dy)
 c.restore()
}

export function edgeText(c,plain,p,text,y,size,col,outline=6,limit=420,inset=4){
 if(plain)return smoothLabel(c,text,p.i?900-inset:inset,y,size,col,outline,limit,p.i?1:-1)
 const w=Math.min((text.length*6-1)*size*.108,limit)
 pixels(c,text,p.i?900-inset-w/2:inset+w/2,y,size,col,outline,limit)
}
export function meter(c,plain,p,n,active,col){
 const spent=p.ultimateUsed&&!active,full=p.power===60
 const left=p.i?460:0,ink='#0a0816',light=spent?'#9b9daf':full?'#ffcd35':col
 const fill=(x,y,w,h,b)=>{c.fillStyle=b;c.fillRect(left+x,y,Math.round(w),h)}
 fill(-3,925,446,60,ink)
 fill(3,931,434,48,spent?'#333444':'#555569')
 const len=434*(active?1-active.progress:spent?0:p.power/60)
 fill(3,931,len,48,light)
 if(!spent){
  fill(3,931,len,6,'#ffffff66')
  for(let j=1;j<=2;j++)fill(j*145,970,5,9,ink)
 }
 const text=active?'ULTIMATE!':spent?'':full?'READY':String(p.power)
 edgeText(c,plain,p,p.spec.ultimate.toUpperCase(),955,32,spent?'#aaadbf':'#fffde9',5,active?258:315,12)
 if(text)(plain?smoothLabel:pixels)(c,text,left+220+(p.i?-1:1)*(active?139:167),955,33,'#fffde9',5,active?142:86)
}
