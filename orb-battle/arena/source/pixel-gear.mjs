// One cell is four arena units. Construct at the final length so details stay
// square even on a recoiling launcher. Cache only reusable poses.
const cache=new Map()
const K='#151322',D='#545369',S='#a6bad1',W='#ffffff',G='#ffc52e',Y='#fff58b',O='#ff8241',R='#f14248',H='#ae6737',
 C='#59dfff',B='#3286ec',V='#5949be',P='#b256ec',F='#ff61b4',L='#8ee941',J='#2eb868'
function sprite(id,end,pose){
 const el=document.createElement('canvas')
 el.width=end+12;el.height=64
 const ctx=el.getContext('2d')
 const rows=Array.from({length:64},()=>[])
 function box(x,y,w,h,color){
  for(let j=Math.round(y);j<Math.round(y+h);j++)
   stamp(j,Math.round(x),Math.round(x+w),color)
 }
 function stamp(y,x,end,color){
  const row=rows[32+y]
  for(let i=x;i<end;i++)row[i]=color
 }
 function line(col,x,y,u,v,size=1){
  const steps=Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v)))||1,d=Math.floor(size/2)
  for(let i=0;i<=steps;i++)box(x+(u-x)*i/steps-d,y+(v-y)*i/steps-d,size,size,col)
 }
 function poly(col,...pts){
  for(let i=2;i<=pts.length;i+=2)line(col,pts[i-2],pts[i-1],pts[i%pts.length],pts[(i+1)%pts.length])
  for(let y=-29;y<30;y++){
   const cuts=[]
   for(let i=0,j=pts.length-2;i<pts.length;j=i,i+=2){
    const a=pts[i+1],b=pts[j+1]
    if((a>y)!==(b>y))cuts.push(pts[i]+(pts[j]-pts[i])*(y-a)/(b-a))
   }
   cuts.sort((x,y)=>x-y)
   for(let i=0;i<cuts.length;i+=2)stamp(y,Math.round(cuts[i]),Math.round(cuts[i+1]),col)
  }
 }
 function oval(col,x,y,w,h=w){
  for(let j=-h;j<=h;j++){
   const r=Math.round(w*Math.sqrt(1-j*j/(h*h)))
   box(x-r,y+j,2*r+1,1,col)
  }
 }
 const pair=f=>{f(-1);f(1)}
 const gem=(x,y,col,hi,r=3)=>{
  poly(K,x-r-1,y,x,y-r-1,x+r+1,y,x,y+r+1)
  poly(col,x-r,y,x,y-r,x+r,y,x,y+r)
  box(x-1,y-r+1,2,2,hi)
 }
 function grip(x,base=H,trim=G){
  box(10,-2,x-9,5,K);box(11,-1,x-10,3,base)
  for(let i=15;i<x-2;i+=4)line(trim,i,-1,i-1,1)
  box(x-2,-3,3,7,trim);box(x-2,-3,3,2,Y)
 }
 const e=end-1
 switch(id){
 case 'Brine':{
  // Three separate barbs and negative space between the tines.
  grip(e-21,B,G)
  box(e-23,-1,22,3,G);box(e-22,-1,20,1,Y)
  for(const s of [-1,1]){
   poly(O,e-20,0,e-20,s*4,e-17,s*9,e-7,s*9,e-6,s*7,e-16,s*7)
   line(G,e-19,s*2,e-16,s*8,2);line(Y,e-16,s*8,e-7,s*8)
   poly(G,e-12,s*12,e-8,s*11,e-4,s*8,e-10,s*6,e-9,s*8)
   line(Y,e-10,s*10,e-5,s*8);box(e-14,s*8,2,1,W)
  }
  poly(G,e-9,-2,e-6,-2,e,0,e-6,2,e-9,2,e-7,0)
  line(W,e-6,-1,e-1,0);gem(e-18,0,B,C)
  break
 }
 case 'Lance':{
  // Jousting lance. A flared vamplate cups the fist. The long
  // striped cone tapers continuously into a steel coronel.
  grip(24,H,G)
  poly(D,18,-4,22,-7,26,-9,26,9,22,7,18,4,21,2,21,-2)
  box(24,-9,3,19,G);box(25,-8,1,16,Y)
  for(let x=27;x<=e;x++){
   const r=Math.max(0,Math.round(6.5*(e-x)/(e-27)))
   for(let y=-r;y<=r;y++){
    const stripe=((x+Math.round(y*.7)-22)%11)<5
    const metal=x>e-10
    box(x,y,1,1,metal?(y<0?W:S):stripe?(y<0?C:y<r?B:V):y<0?W:S)
   }
  }
  box(e-10,-2,2,5,G);box(27,-6,2,13,B)
  line(W,28,-6,38,-4)
  break
 }
 case 'Thud':{
  // Forge hammer with two striking plates and a hot center.
  const x=e-24
  grip(x+1,D,O)
  box(x,-12,23,25,D);box(x+2,-10,19,21,K)
  box(x+3,-8,17,17,D);box(x+4,-8,3,17,S);box(x+17,-8,2,17,S)
  pair(s=>{
   const y=s<0?-15:10
   box(x-1,y,26,6,K);box(x,y+1,24,4,S);box(x,y+1,24,1,W)
   box(x+2,y+4,20,1,D)
   for(const i of [3,20])box(x+i,y+2,2,2,K)
   line(H,x+2,s*8,x+2,s*2,2);line(G,x+2,s*7,x+2,s*5)
  })
  gem(x+11,0,O,Y,6);gem(x+11,0,G,W,3)
  break
 }
 case 'Dusk':
 case 'Rift':{
  const moon=id==='Dusk',a=moon?B:V,b=moon?C:P,h=moon?W:F
  grip(39,moon?V:D,b)
  poly(a,28,-3,33,-10,42,-14,50,-7,54,2,51,12,42,20,27,23,39,14,42,7,39,0)
  poly(b,36,-10,43,-12,50,-6,53,2,50,11,42,19,27,23,43,14,47,5,44,-4)
  if(moon){
   // The lunar edge has a wider arc than Rift, following Dusk's longer grip.
   poly(B,41,-12,47,-13,55,-8,58,2,55,12,44,20,28,23,44,12,48,2)
   poly(C,42,-12,47,-12,54,-7,56,3,53,12,44,19,28,23,44,13,48,4)
   poly(W,28,23,40,13,42,6,40,1,46,5,44,12,39,17)
   poly(V,27,-5,36,-15,47,-18,39,-13,36,-7)
   line(C,29,-6,37,-14,2);line(W,37,-15,46,-18)
   line(W,46,-11,53,-6);line(W,53,-6,55,3)
  }else{
   poly(V,25,-3,29,-12,39,-17,34,-10,36,-4)
   poly(F,26,-4,30,-11,37,-15,32,-9)
   poly(K,46,-12,47,-4,51,1,49,-7)
   poly(null,55,2,48,9,55,8);poly(null,53,11,43,15,50,17)
   poly(V,51,0,57,-3,52,6);line(F,51,0,56,-2)
   line(h,39,1,41,8,2);line(h,41,9,30,21,2)
   line(W,41,9,31,20)
  }
  gem(36,-4,h,moon?C:W,4)
  break
 }
 case 'Knuckle':
  oval(R,21,0,7,8);box(16,-6,8,13,R)
  box(12,-5,5,11,W);box(14,-5,1,11,S);box(17,-5,1,11,K)
  line(F,19,-6,24,-6,2);box(20,-6,3,1,W)
  line(K,18,3,23,3);oval(R,20,5,3,2);box(19,4,3,1,F)
  break
 case 'Slice':{
  const a=.45-.42*pose/24
  for(const s of [-1,1]){
   const y=-s*10
   line(R,17,y,25,0,4)
   oval(R,17,y,6,7);oval(K,17,y,4,5);oval(null,17,y,3,4)
   box(15,y-6,4,1,F)
   const x=25+Math.round(30*Math.cos(a)),tip=Math.round(27*Math.sin(a))*s
   poly(s<0?W:S,24,-3*s,27,4*s,x,tip)
   line(D,27,-s,x-2,tip-s);line(W,28,s,x-4,tip)
   line(K,27,-2*s,x,tip)
  }
  oval(K,25,0,3);oval(G,25,0,2);box(24,-1,2,1,W)
  break
 }
 case 'Zenith':
  grip(25,H,G)
  poly(O,22,-5,30,-8,50,-4,e,0,50,4,30,8,22,5)
  pair(s=>{
   poly(G,20,s*2,16,s*11,25,s*9,30,s*4,39,s*7,52,s*10,38,s*3)
   line(Y,18,s*9,27,s*4,2);line(O,32,s*4,48,s*9)
  })
  poly(Y,29,-4,e,0,29,4);line(W,33,0,e-2,0,2);gem(26,0,R,Y,4)
  break
 case 'Mason':
  grip(35,H,O)
  poly(D,30,-14,44,-14,44,-7,41,-5,41,5,e,14,39,11,34,6,33,-5,30,-7)
  box(30,-14,15,6,S);box(30,-14,15,1,W)
  box(33,-8,9,2,K);box(35,-4,5,8,O);box(36,-3,3,4,G)
  line(S,35,5,e,14,2);line(K,41,9,44,13);break
 case 'Doodle':
  box(11,-3,e-21,7,G);box(12,-3,e-22,1,Y);box(12,2,e-22,2,O)
  box(14,-3,4,7,F);box(18,-4,4,9,S);box(18,-3,4,2,W);box(20,-3,1,7,D)
  poly(Y,e-12,-3,e,0,e-12,3);poly(H,e-12,1,e,0,e-12,3)
  poly(K,e-5,-1,e,0,e-5,1);break
 case 'Butter':
  grip(26,R,W);box(26,-1,18,3,S);box(26,-1,18,1,W)
  poly(S,37,-6,41,-10,e,-10,e,10,41,10,37,6)
  box(41,-10,e-40,2,W);box(e-1,-9,2,19,W)
  for(const y of [-6,-1,4]){box(42,y,13,3,D);box(43,y+1,11,1,null)}
  break
 case 'Tether':{
  const x=e-9
  for(let j=14;j<x-7;j+=9){
   oval(S,j,0,5,3);oval(K,j,0,3,2);oval(null,j,0,2,1);box(j-3,-2,4,1,W)
   box(j+3,-1,5,2,D);box(j+3,-1,5,1,W)
  }
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4+pose*Math.PI/32,u=Math.cos(a),v=Math.sin(a)
   poly(S,x+7*u+3*v,7*v-3*u,x+14*u,14*v,x+7*u-3*v,7*v+3*u)
  }
  oval(K,x,0,10);oval(D,x,0,9);oval(S,x-2,-2,6);oval(D,x,-1,6);gem(x,0,C,W,4)
  break
 }
 case 'Rivet':
  box(12,-6,17,13,D);box(13,-5,14,3,S);box(14,-4,6,1,W)
  pair(s=>{
   const y=4*s
   box(27,y-2,e-27,5,K);box(28,y-1,e-28,3,D);box(28,y-1,e-28,1,S)
   box(e-4,y-2,4,5,S);box(e-4,y,4,3,D)
  })
  box(23,-7,4,15,G);box(24,-6,1,12,Y);oval(K,18,1,3);oval(R,18,1,2)
  break
 case 'Scope':
  box(11,-2,e-11,5,K);box(28,-1,e-28,2,S);box(e-8,-2,9,5,D);box(e-7,-2,7,1,S)
  poly(H,12,-3,29,-3,29,2,21,2,18,6,13,6)
  box(23,-4,12,7,D);box(23,-3,10,1,S);box(25,3,5,5,K)
  box(24,-7,3,4,K);box(19,-10,16,4,D);box(20,-10,14,1,S)
  box(31,-11,5,6,K);box(34,-10,2,4,R);box(34,-10,1,2,Y);break
 case 'Anchor':{
  const x=e-7
  oval(S,17,0,4);oval(null,17,0,2)
  box(20,-2,x-19,5,D);box(20,-2,x-19,2,S)
  box(22,-6,3,13,S);box(22,-6,1,13,W)
  for(const s of [-1,1]){
   poly(S,x-3,0,x-4,s*6,x-9,s*9,x-10,s*6,x-14,s*12,x-5,s*12,x-7,s*10,x,s*7,x+3,0)
   line(W,x-12,s*11,x-7,s*11);line(D,x-2,s*7,x+2,0)
  }
  gem(x-2,0,C,W);break
 }
 case 'Pixel':
  box(12,-6,15,13,K);box(14,-5,13,3,D);box(27,-4,e-27,9,V)
  for(let j=0;j<3;j++)box(16+4*j,-3,3,7,[R,L,B][j])
  box(28,-2,e-30,5,C);box(29,-1,e-31,2,W)
  box(e-6,-6,5,13,K);box(e-5,-5,2,11,S);box(e-1,-3,2,7,C);break
 case 'Inky':
  poly(V,12,0,22,-7,34,-9,e,0,32,8,21,7)
  poly(P,15,0,23,-6,34,-8,e,0)
  for(const j of [23,29,34]){
   line(null,j,-8,j-4,-4);line(null,j+2,8,j-2,4)
  }
  line(W,12,0,e-3,0,2);poly(G,e-8,-2,e,0,e-8,2);box(e-3,0,4,1,K);break
 case 'Grove':
  for(const s of [-1,1]){
   line(K,13,0,17,16*s)
   poly(H,23,0,21,7*s,15,17*s,21,14*s,26,6*s,26,0)
   line(G,26,4*s,21,13*s)
   poly(J,20,13*s,17,11*s,13,19*s,19,17*s);line(L,15,17*s,18,13*s)
  }
  box(12,-1,e-14,3,H);box(12,-1,e-14,1,Y)
  poly(S,e-7,-4,e,0,e-7,4,e-5,0);line(W,e-6,-3,e,0)
  break
 case 'Dealer':
  for(let i=0;i<3;i++){
   const x=12+i*6,y=-12+5*i
   box(x,y,12,16,K);box(x+1,y+1,10,14,W)
   const a=i===1?K:R
   box(x+2,y+2,2,2,a);poly(a,x+6,y+4,x+9,y+8,x+6,y+12,x+3,y+8)
   if(i===2){oval(R,x+4,y+7,2);oval(R,x+7,y+7,2)}
  }
  break
 case 'Bobber':
  line(H,10,1,21,-5,4);line(G,17,-5,20,-6,2)
  line(D,21,-5,e-7,-12,2);line(D,e-7,-12,e,-12,2)
  oval(K,20,0,4);oval(S,20,0,3);oval(D,20,0,1)
  line(D,e,-12,e,9);oval(W,e,6,3,4);box(e-3,4,7,3,R)
  box(e,0,1,3,R);break
 default:return
 }
 // Outline silhouettes, including the inside contours of loops and slots.
 for(let y=1;y<63;y++){
  const row=rows[y]
  for(let x=1;x<el.width;x++){
   const color=row[x]||((row[x-1]||row[x+1]||rows[y-1][x]||rows[y+1][x])&&K)
   if(color){ctx.fillStyle=color;ctx.fillRect(x,y,1,1)}
  }
 }
 return el
}
export function gear(c,p,time,len,kick){
 const id=p.name
 const pose=id==='Slice'?Math.round(kick*24):id==='Tether'?Math.round(time*2*32/Math.PI)%8:0
 const giant=id==='Brine'&&len>400
 // A thrust slides the whole lance forward. The ferrule and point
 // keep their proportions throughout the joust.
 const extension=id==='Lance'?len-245:id==='Zenith'?len-242:0
 const end=Math.round((giant?213:len-extension)/4),key=id+'/'+end+'/'+pose
 let bitmap=cache.get(key)
 if(!bitmap){
  bitmap=sprite(id,end,pose)
  if(!bitmap)return
  if(cache.size>=192)cache.delete(cache.keys().next().value)
  cache.set(key,bitmap)
 }
 c.save();c.imageSmoothingEnabled=false
 const unit=giant?len/end:4
 if(extension>0){
  c.fillStyle=K;c.fillRect(40,-10,extension+4,20)
  c.fillStyle=id==='Lance'?B:H;c.fillRect(40,-6,extension+4,12)
 }
 c.drawImage(bitmap,extension,-32*unit,bitmap.width*unit,bitmap.height*unit)
 c.restore()
}
