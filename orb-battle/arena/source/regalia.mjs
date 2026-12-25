import {swordProfile} from './contact.mjs'
import {gear} from './pixel-gear.mjs'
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
 case 'Lance':{
  shaft(14)
  // Deep flared vamplate, gilded race stripes and an iron tip.
  P(K,7,-10,13,-12,41,0,13,12,7,10,10,0)
  P('#30469a',10,-9,14,-10,39,0,14,10,10,9,13,0)
  P(I,13,-9,39,0,13,0)
  for(let i=0;i<4;i++){
   const x=14+i*5,w=(40-x)*.34
   P(G,x,-w,x+2,-w+1,x+5,w-2,x+3,w-1)
   P(W,x,-w,x+1,-w,x+3,0,x+1,0)
  }
  P(K,32,-4,42,0,32,4);P(W,33,-2,41,0,33,1)
  for(let j of sides)P(G,7,14*j,14,11*j,13,0,11,0)
  J(11,0,3,F);break}
 case 'Foil':case 'Zenith':{
  const flame=id==='Zenith',color=flame?G:A
  shaft(14)
  P(K,8,-5,16,-8,32,-4,41,0,32,4,16,8,8,5)
  P(color,10,-4,16,-7,33,-3,40,0,31,3,17,6,10,4)
  P(W,10,-3,16,-6,33,-3,40,0,29,-1,15,0)
  P(flame?F:B,11,2,33,0,26,3,16,5)
  if(flame)for(let j of sides){P(G,12,2*j,23,4*j,34,10*j,20,8*j,15,11*j);P(W,16,5*j,24,6*j,29,8*j)}
  for(let j of sides)wing(j)
  for(let i=0;i<3;i++)J(19+i*5,0,1.5,i<p.rank?pulse:W)
  J(11,0,4,F);break}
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
  b(0,-2,31,4,K);b(1,-1,30,2,G)
  for(const j of sides){
   P(K,14,0,20,j*11,34,j*11,33,j*14,40,j*9,31,j*6,32,j*8,22,j*8,19,0)
   P(G,15,0,21,j*10,35,j*10,34,j*12,39,j*9,33,j*7,34,j*9,21,j*9,18,0)
   L(21,j*9,33,j*9,1,W)
  }
  P(G,14,-2,31,-2,29,-5,41,0,29,5,31,2,14,2);P(W,18,0,33,-2,39,0);J(17,0,3,G);break
 case 'Mason':
  shaft(28)
  P(K,20,-15,35,-15,35,-7,32,-5,32,4,39,14,31,12,26,7,21,7,21,-5,18,-7,18,-15)
  b(19,-14,15,7,B);b(19,-14,15,2,W);b(22,-7,9,13,'#7f94ae')
  P(I,25,0,30,2,37,12,32,10,27,5)
  J(26,0,3,G);break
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
  shaft(29)
  for(let i=0;i<4;i++){b(6+i*4,-3,2,6,'#2859e6');b(6+i*4,-2,2,1,I)}
  X(30,0,time*2,()=>{for(let i=0;i<8;i++)X(0,0,i*PI/4,()=>{P(K,5,-4,14,0,5,4);P(I,6,-3,13,0,6,2)})
   J(0,0,10,'#1845bb');J(0,0,6,'#168afa');J(0,0,3,I)});break
 case 'Slice':
  for(let j of sides)X(14,0,j*(.45-.42*kick),()=>{J(-8,0,7,F);J(-8,0,4,K);P(K,-2,-3,27,0,2,4);P(W,-1,-2,26,0,2,2);b(0,1,11,1,A)})
  J(14,0,3,G);break
 default:
  // Hinges, cards and instruments retain their moving internal parts.
  X(21,0,id==='Inky'?.54:0,()=>{c.scale(.32,.31);equipment(c,p,time,kick)})
  if(id==='Knuckle'){b(6,-7,4,15,G);for(let i=0;i<4;i++)b(30,-8+i*4,4,2,W)}
  if(id==='Doodle'||id==='Butter'){b(7,-2,16,1,W);b(9,0,2,3,F);b(12,0,1,3,D)}

  if(id==='Dealer')for(let i=-1;i<2;i++)J(28,i*8,2,i?F:K)
  if(['Bobber','Crypt','Chime','Arc','Inky'].includes(id))J(11,5,3,pulse)
 }
 // Individual fittings, moving independently of the blade or receiver.
 const tick=Math.floor(time*9)%4
 switch(id){
 case 'Foil':
  for(const j of sides){P(K,6,j*3,9,j*14,17,j*14,14,j*9,11,j*11);P(G,8,j*5,10,j*13,16,j*13,13,j*11,11,j*12);J(11,j*10,1.8,A)}
  b(24+tick*2,-2,2,3,I);break
 case 'Lance':
  X(14,-4,.16*sin(time*8),()=>{P(K,0,0,-8,-12,-19,-10,-14,-6,-20,-3,-9,-5);P(F,0,-1,-8,-11,-17,-10,-12,-6,-17,-4,-8,-6);L(-12,-9,-7,-9,1,G);J(-7,-7,1,W)})
  b(7,-11,2,22,W)
  break
 case 'Zenith':
  X(12,0,time*.85,()=>{for(let i=0;i<8;i++)X(0,0,i*PI/4,()=>P(G,6,-1,14,0,7,2));J(0,0,6,F);J(0,0,3,pulse)});break
 case 'Rift':
  J(29,0,5,V);b(27,-3,5,7,K);b(27,-3,2,2,W)
  for(let i=0;i<5;i++){let a=time*3+i*1.257;b(29+7*cos(a),4*sin(a),1.5,1.6,i%2?I:W)}
  P(V,15,-3,19,-12,28,-17,23,-10,24,-6);break
 case 'Dusk':
  for(let i=0;i<3;i++){b(31+i,-8+6*i,2,2,W);b(30+i,-7+6*i,4,.8,I)}
  X(9,2,sin(time*5)*.34,()=>{L(0,0,0,10,1,G);J(0,10,2.6,V)});break
 case 'Brine':
  for(let j of sides){P(K,9,j,12,j*10,17,j*6);P(G,10,j*2,13,j*8,15,j*6);J(24,9*j,1.65,G);b(30,j*9,3,1,G)}
  b(22+tick*2,-1,3,2,W);break
 case 'Scope':
  b(8,-13,5,4,K);b(9,-12,3,2,G);P(K,11,4,18,4,22,12,14,12);P(B,13,5,17,5,20,11,15,11)
  for(let i=0;i<3;i++)b(26+2*i,-2,1,4,K)
  b(17,-9,2,2,pulse);break
 case 'Rivet':
  for(let j of sides){b(15,j*7-2,13,4,K);for(let i=0;i<4;i++)b(16+i*3,j*7-1,2,2,i===tick?W:A);P(G,23,j*6,28,j*11,33,j*10,28,j*6)}
  break
 case 'Pixel':
  for(let i=0;i<4;i++)b(10+i*4,-8-i%2*3,3,5,i===tick?W:[F,G,M,A][i])
  b(5,-2,9,3,K);b(8,-5,3,9,K);b(9,-1,1,1,W);break
 case 'Thud':
  for(let j of sides){P(K,19,j*6,12,j*13,20,j*13);P(G,19,j*8,15,j*12,19,j*12);b(26,j*12-1,5,2,pulse)}
  L(28,-4,25,1,1.5,W);L(30,-1,27,4,1.5,W);break
 case 'Grove':
  for(let j of sides){P(K,19,j*6,29,j*11,33,j*19,24,j*16);P(M,21,j*8,28,j*12,31,j*17,25,j*15);L(23,j*10,29,j*15,1,W);b(13,j*18,3,2,G)}
  break
 case 'Anchor':
  for(let j of sides){L(19,j*2,27,j*7,2,U);L(19,j*1,27,j*6,1,G);J(13,j*8,2,A)}
  b(30,-1,6,2,W);break
 case 'Tether':
  X(30,0,time*3,()=>{for(let i=0;i<4;i++)X(0,0,i*PI/2,()=>{b(7,-2,2,4,A);P(I,10,-1,14,0,10,1)})});break
 case 'Slice':
  for(let j of sides)X(14,0,j*(.45-.42*kick),()=>{for(let i=0;i<6;i++)b(5+2*i,-1,1,1.5,B);b(-12,-4,5,1,W)})
  b(13,-2,2,4,K);break
 case 'Knuckle':
  for(let i=0;i<3;i++){L(10,-6+i*4,16,-2+i*4,1.2,K);L(10,-2+i*4,16,-6+i*4,1.2,W)}
  P(G,21,-7,26,-7,22,-1,26,-1,19,7,21,1,18,1);break
 case 'Doodle':
  b(7,-4,4,8,B);b(8,-4,1,8,W);for(let i=0;i<5;i++)b(14+i*3,-3,1,1+i%2,K);P(K,35,-2,41,0,35,2);break
 case 'Butter':
  for(let i=0;i<3;i++){b(24,-6+i*5,10,2,U);b(24,-5+i*5,10,1,W)}
  X(30,-9-2*kick,.19,()=>{b(-4,-3,8,5,K);b(-3,-2,6,3,G);b(-3,-2,4,1,W)});break
 case 'Mason':
  b(16,-3,4,6,G);b(19,-11,3,3,pulse);b(31,-11,3,3,pulse);break
 case 'Dealer':
  for(let j of [-1,0,1])X(13,0,j*(.38+kick*.3),()=>{b(1,-6,2,2,j?F:K);b(18,4,2,2,j?F:K)})
  break
 case 'Bobber':
  X(12,6,time*4,()=>{J(0,0,5,B);L(-3,0,3,0,1,G);b(2,-1,2,2,F)})
  b(33,3,5,5,F);b(33,6,5,2,W);break
 case 'Crypt':
  for(let j of sides)P(V,25+j*3,-8,25+j*9,-15-2*sin(time*6),25+j*8,-6)
  b(23,-3,2,2,M);b(29,-3,2,2,M);break
 case 'Chime':
  for(let j of sides)X(21,0,j*.77+.16*sin(time*5),()=>{L(0,-8,0,-15,1,G);J(0,-15,2,F)})
  b(16,4,10,1,W);break
 case 'Arc':
  for(let i=0;i<5;i++){let x=12+4*i;J(x,-11,1.5,[F,G,M,A,V][i]);b(x,-7+3*sin(time*6+i),1,2,W)}
  break
 case 'Inky':
  X(21,0,.54,()=>{for(let i=0;i<4;i++)L(-9+4*i,2-i,-5+4*i,-4-i,1,W);P(G,9,-6,20,-4,12,1);b(13,-5,2,2,K)})
  break
 }
 c.restore()
}

export function cleanRelic(c,p,time,len,kick=0){
 if(p.name==='Foil')return drawSword(c,len)
 gear(c,p,time,len,kick)
}

// Use four-unit steps on the arena grid. The hilt never stretches as reach grows.
function drawSword(c,len){
 const {guard,half,tip}=swordProfile(len)
 const bar=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const steel='#a6bad1',edge='#ffffff',deep='#545369'
 bar(40,-9,guard-40,18,K);bar(40,-5,guard-40,10,U)
 for(let x=57;x<85;x+=10)bar(x,-6,4,12,G)
 for(let x=guard+4;x<len;x+=4){
  const w=Math.min(4,len-x)
  const h=Math.max(4,4*Math.round(half*Math.min(1,(len-x)/(len-tip))/4))
  bar(x,-h,w,2*h,K)
  if(h>4){
   bar(x,-h+4,w,h-4,edge)
   bar(x,0,w,h-4,steel)
   if(h>=12&&x<tip-4)bar(x,0,w,4,deep)
  }
 }
 bar(guard-9,-38,18,76,K);bar(guard-5,-34,10,68,G)
 for(const side of [-1,1]){
  bar(guard-3,side*32-6,18,12,K);bar(guard-3,side*32-2,14,4,G)
 }
 bar(guard-12,-12,24,24,K);bar(guard-8,-8,16,16,G);bar(guard-4,-4,8,8,A)
}
