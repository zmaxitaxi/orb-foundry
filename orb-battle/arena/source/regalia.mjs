import {equipment} from './armory.mjs'
// Sprite coordinates in four-unit texels. A dark silhouette surrounds the
// large facets, with single-texel inlays and stepped highlights inside.
function brush(c){
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const poly=(col,...v)=>{
  c.beginPath()
  for(let i=0;i<v.length;i+=2)c.lineTo(v[i],v[i+1])
  c.closePath();c.fillStyle=col;c.fill()
 }
 const turn=(x,y,a,fn)=>{c.save();c.translate(x,y);c.rotate(a);fn();c.restore()}
 const rod=(x,y,u,v,w,col)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 const gem=(x,y,r,col)=>{
  poly(K,x-r-1,y,x,y-r-1,x+r+1,y,x,y+r+1)
  poly(col,x-r,y,x,y-r,x+r,y,x,y+r)
  box(x-1,y-1,1.6,1.6,W)
 }
 return [box,poly,turn,rod,gem]
}
const K='#100d23',W='#fffbe3',G='#ffbd32',U='#a95329',B='#6677ac',I='#aefaff',A='#15ccfd',F='#ff3462',M='#64ffaf',V='#b981ff'
const {sin,cos,PI}=Math
export function relic(c,p,time,len,kick=0,flying=false){
 const id=p.name,H=p.c,D=p.spec.dark,[b,P,X,L,J]=brush(c)
 const sides=[-1,1],pulse=sin(time*10)>.1?W:G
 c.save();c.scale((len-40)/40,4);c.translate(40*40/(len-40),0)
 c.lineCap='square'
 const shaft=(to=31)=>{
  b(0,-2.5,to,5,K);b(1,-1.5,to-2,3,U);b(2,-1.5,to-3,1,G)
  for(let x=4;x<to-2;x+=5){b(x,-2,2,4,K);b(x,-2,1,3,W)}
 }
 const wing=(j,x=12)=>{c.save();c.translate(x,0);c.scale(1,j)
  P(K,-4,2,-7,11,2,9,7,4,3,1);P(G,-3,2,-5,9,1,7,5,3)
  b(-3,5,4,1,W);b(0,3,4,1,U);c.restore()}
 switch(id){
 case 'Foil':case 'Lance':case 'Zenith':{
  const flame=id==='Zenith',flag=id==='Lance',color=flame?G:flag?'#788aff':A
  shaft(14)
  if(flag)P(F,10,-5,2,-12,-5,-10,-3,-8,-6,-6,3,-8,10,-3)
  P(K,8,-5,16,-8,32,-4,41,0,32,4,16,8,8,5)
  P(color,10,-4,16,-7,33,-3,40,0,31,3,17,6,10,4)
  P(W,10,-3,16,-6,33,-3,40,0,29,-1,15,0)
  P(flame?F:B,11,2,33,0,26,3,16,5)
  if(flame)for(let j of sides){P(G,12,2*j,23,4*j,34,10*j,20,8*j,15,11*j);P(W,16,5*j,24,6*j,29,8*j)}
  for(let j of sides)wing(j)
  for(let i=0;i<3;i++)J(19+i*5,0,1.5,i<p.rank?pulse:W)
  J(11,0,4,flame?F:flag?G:F);break}
 case 'Dusk':case 'Rift':{
  const moon=id==='Dusk',edge=moon?I:'#ff98ff',shade=moon?'#5380fc':'#ad40e9'
  shaft(35)
  P(K,21,-9,31,-13,38,-8,41,2,38,13,28,21,15,23,26,14,28,6,26,-1,18,-3)
  P(shade,22,-8,31,-11,37,-7,40,3,36,13,28,20,17,22,27,14,30,5,27,-2,20,-4)
  P(edge,30,-10,37,-7,40,3,36,13,28,20,18,22,29,17,35,9,36,0)
  P(W,39,1,37,11,31,16,35,8)
  if(moon){P(edge,15,-5,24,-16,35,-18,28,-13,24,-6);J(22,-12,2,W)}
  else for(let i=0;i<3;i++)P(F,31-i,4+i*4,19-i*3,7+i*6,28-i*2,10+i*4)
  J(29,0,5,moon?A:F);J(14,0,2,edge);break}
 case 'Brine':
  shaft(29)
  for(let j of sides){
   P(K,16,0,13,12*j,32,12*j,33,15*j,40,8*j,31,5*j,31,7*j,21,7*j,23,0)
   P(A,17,0,15,11*j,34,11*j,34,13*j,39,8*j,32,6*j,32,8*j,19,8*j,21,0)
   b(17,9*j,18,1,W)
  }
  P(G,20,-3,30,-3,29,-5,40,0,29,5,30,3,20,3);P(W,24,0,31,-3,39,0)
  J(18,0,4,M);break
 case 'Scope':case 'Rivet':case 'Pixel':{
  const rifle=id==='Scope',rail=id==='Rivet',color=rail?A:rifle?M:F
  b(0,-5,21,11,K);P(K,5,2,3,11,9,11,14,3);b(5,5,4,4,U)
  b(1,-4,16,8,H);b(2,-3,13,2,W);b(4,1,13,3,D)
  b(14,-3,26,6,K);b(18,-2,21,4,B);b(20,-2,19,1,W)
  b(15,-5,10,10,D);b(15,-5,10,2,G)
  for(let j=0;j<3;j++)b(16+j*3,-2,1.8,5,j<=p.rank?W:color)
  if(rifle){
   b(5,-10,16,6,K);b(7,-9,13,3,B);b(16,-11,5,8,K);b(18,-10,3,6,F);b(19,-10,2,2,W)
   b(33,-4,7,8,K);b(34,-3,5,6,H);b(35,-3,2,6,W)
  }else for(let j of sides){
   b(23,4*j-2,15,4,K);b(25,4*j-1,13,2,color)
   b(rail?29:35,5*j-3,5,6,rail?B:H);b(rail?29:35,5*j-2,2,4,W)
   if(rail)b(6,j*6-1,8,3,G)
  }
  J(9,0,4,color);break}
 case 'Thud':
  shaft(29);b(19,-13,19,26,K);b(20,-11,17,23,D);b(21,-11,15,4,H)
  for(let j of sides){b(17,11*j-4,23,8,K);b(18,11*j-3,21,6,B);b(18,11*j-3,21,2,W);b(22,11*j-1,3,4,G);b(32,11*j-1,3,4,G)}
  J(28,0,6,G);b(26,-1,5,2,F);break
 case 'Grove':
  for(let j of sides){L(2-5*kick,0,12,21*j,1,W);P(K,20,0,26,0,22,14*j,10,23*j,16,10*j);P(M,21,0,24,0,21,12*j,12,21*j,18,10*j);J(20,j*11,2,G)}
  if(!flying){b(1,-1,34,2,W);P(G,30,-4,40,0,30,4);J(22,0,4,H)}break
 case 'Anchor':
  shaft(36);b(12,-9,4,18,G)
  for(let j of sides){P(K,40,0,34,j*12,15,j*17,21,j*7,24,j*10,30,j*6,31,0);P(I,38,0,33,j*11,17,j*16,21,j*9,24,j*12,32,j*7,33,0);P(B,38,0,33,j*10,23,j*13,32,j*7)}
  J(33,0,4,G);break
 case 'Tether':
  for(let i=1;i<26;i+=4){b(i,-2,6,4,B);b(i+1,-1,4,2,K);b(i,-2,4,1,W)}
  X(30,0,time*3,()=>{for(let i=0;i<8;i++)X(0,0,i*PI/4,()=>P(I,6,-3,13,0,6,3));J(0,0,11,D);J(0,0,6,B);J(0,0,3,G)});break
 case 'Slice':
  for(let j of sides)X(14,0,j*(.45-.42*kick),()=>{J(-8,0,7,F);J(-8,0,4,K);P(K,-2,-3,27,0,2,4);P(W,-1,-2,26,0,2,2);b(0,1,11,1,A)})
  J(14,0,3,G);break
 default:
  // Hinges, cards and instruments retain their moving internal parts.
  X(21,0,id==='Inky'?.54:0,()=>{c.scale(.32,.31);equipment(c,p,time,kick)})
  if(id==='Knuckle'){b(6,-7,4,15,G);for(let i=0;i<4;i++)b(30,-8+i*4,4,2,W)}
  if(id==='Doodle'||id==='Butter'){b(7,-2,16,1,W);b(9,0,2,3,F);b(12,0,1,3,D)}
  if(id==='Mason')P(I,20,-7,36,0,23,-2)
  if(id==='Dealer')for(let i=-1;i<2;i++)J(28,i*8,2,i?F:K)
  if(['Bobber','Crypt','Chime','Arc','Inky'].includes(id))J(11,5,3,pulse)
 }
 c.restore()
}
