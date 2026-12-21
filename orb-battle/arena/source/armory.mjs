// Equipment drawn in a 120-unit local space. Mechanisms animate in the grip.
export function equipment(c,p,time,stroke=0){
 const {sin,cos,PI}=Math,T=2*PI,k='#15132a',w='#fffade',g='#ffbf37',a='#68ebff',f='#ff4264',m='#69efa9',b='#7889b4',h=p.c,d=p.spec.dark
 const X=(x,y,t,fn)=>{c.save();c.translate(x,y);c.rotate(t);fn();c.restore()}
 function L(x,y,u,v,size=8,color=h){
  for(let edge of [true,false]){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=size+(edge?6:0);c.strokeStyle=edge?k:color;c.stroke()}
 }
 function P(color,...xy){
  c.beginPath();for(let j=0;j<xy.length;j+=2)c.lineTo(xy[j],xy[j+1])
  c.closePath();c.fillStyle=color;c.fill();c.strokeStyle=k;c.lineWidth=3;c.stroke()
 }
 function O(x,y,r,color=h,height=r){
  c.beginPath();c.ellipse(x,y,r,height,0,0,T);c.fillStyle=color;c.fill();c.strokeStyle=k;c.lineWidth=3;c.stroke()
 }
 const B=(x,y,W,H,color)=>P(color,x,y,x+W,y,x+W,y+H,x,y+H)
 const each=(N,fn)=>{for(let i=0;i<N;i++)fn(i)}
 const spokes=(N,r,fn)=>each(N,i=>X(0,0,i*T/N+r,()=>fn(i)))
 const staff=(color=g)=>L(-52,0,20,0,9,color)
 const jewel=(x,y,r,col)=>{O(x,y,r,col);c.fillStyle=w;c.fillRect(x-r*.56,y-r*.64,r*.52,r*.45)}
 const beat=sin(time*7),s=stroke,z=time*2.7+s*1.3
 switch(p.name){
 case 'Dusk':staff(b);X(13,0,-.4+s,()=>{P(h,-29,-43,10,-48,39,-29,49,4,34,39,9,57,19,25,16,-8,-2,-30);P(w,10,-48,39,-29,49,4,34,39,39,1,26,-28);jewel(0,0,12,a)});break
 case 'Zenith':staff(d);P(g,-25,-26,13,-11,64,0,13,11,-25,26,-11,0);P(w,-6,-9,64+12*s,0,-6,9);X(-11,0,z,()=>spokes(6,0,()=>P(g,4,-6,26,0,4,5)));jewel(-11,0,10,h);break
 case 'Foil':staff();L(-23,-25,-23,25,8,g);P(w,-20,-10,38,-8,70,0,38,8,-20,10);L(-16,2,40,2,3,a);jewel(-22,0,9,f);break
 case 'Pack':staff(b);P(a,-1,0,-17,-27,59,0,-17,27);P(w,-4,0,59,0,10,13);L(-41,-9,-41,9,9,g);break
 case 'Halo':staff();X(21,0,z,()=>{O(0,0,36,g);O(0,0,29,k);jewel(0,0,15,h);jewel(31,0,11,w)});break
 case 'Rivet':B(-18,-17,61,34,b);B(-44,-21,43,46,d);B(28-s*19,-21,22,42,h);B(45-s*19,-14,13,28,k);each(3,i=>B(i*12-35,-10,6,21,g));break
 case 'Crypt':staff(b);L(-9,-28,42,-28,7,g);X(19,-24,.17*beat+s*.44,()=>{B(-26,0,52,54,d);O(0,22,23,w);B(-13,33,26,15,w);for(let j of [-1,1])O(j*10,22,7,k,9);L(-22,55,22,55,6,g)});break
 case 'Thorn':staff(d);X(19,0,z,()=>{spokes(8,0,()=>P(m,13,-10,42+8*s,0,13,10));jewel(0,0,24,h)});break
 case 'Bobber':L(-49,31,3,-28,7,g);L(3,-28,48,-35,5,g);L(48,-35,42+beat*10,22,3,w);O(42+beat*10,22,12,f,16);L(33+beat*10,22,51+beat*10,22,4,w);jewel(-30,18,12,a);break
 case 'Nimbus':staff(b);for(let j of [-1,1])P(a,-7,0,0,j*31,35,j*25,14,j*17,12,0);P(g,-9,-6,32,-16,25,-6,64,-5,9,17,15,5,-9,9);break
 case 'Mist':L(-39,0,18,0,8,g);P(h,-55,2,-44,-22,-21,-36,15,-33,45,-19,55,2,26,-4,1,3,-22,-4);each(3,i=>jewel(-25+i*26,16+10*sin(z*2+i),7,a));break
 case 'Ember':staff(d);P(f,1,19,-9,-26,19,-15,31,-39,64,beat*9,30,32,24,15);P(g,0,4,17,-15,23,-5,47,0,13,17);O(10,0,9,w);break
 case 'Knuckle':B(-49,-23,34,50,w);O(9,1,42,h,33);each(4,i=>O(36+s*7,i*15-22,15,i===0?w:h,11));O(4,26,24,d,13);L(-34,-17,-34,21,6,g);break
 case 'Thud':staff(d);B(-11,-49,52,98,h);for(let j of [-1,1])B(-18,j*40-11,65,21,b);L(0,-20,0,19,6,w);jewel(23,0,12,g);break
 case 'Zip':B(-45,-28,76,56,g);B(-29,-14,42,28,d);X(21,0,beat*.3+s,()=>{B(-4,-12,49,24,w);B(14,-5,22,10,k)});break
 case 'Scope':B(-47,-11,72,25,d);B(17,-6,49,12,b);B(-13,-26,37,15,g);L(25,-31,25,-9,9,m);P(h,-46,-6,-9,2,-29,35,-54,35);break
 case 'Dealer':each(3,i=>X(-23,0,(i-1)*(.38+s*.3),()=>{B(0,-22,70,44,w);P(i===1?k:f,20,0,35,-13,50,0,35,13)}));break
 case 'Flare':X(0,0,z,()=>{spokes(6,0,()=>P(h,0,0,37,-34,51,-14,36,4));jewel(0,0,19,g)});break
 case 'Hiss':L(-49,0,23,0,17,g);each(3,i=>O(-32+16*i,0,4,k));P(h,14,-8,32,-24,57,-11,46,7,25,14);O(36,-10,6,m);L(48,0,61,beat*6,4,f);break
 case 'Pip':L(-46,25,-16,-23,8,d);P(w,-24,-18,-6,-41,38,-41,55,-19,35,-25,12,-22,-10,-4);jewel(19,9,25,h);P(m,16,-9,29,-25,49,-21,35,-9);break
 case 'Buzz':staff();X(10,0,0,()=>{for(let j of [-1,1])O(-10,j*(22+beat*8),21,w,11);P(g,-24,-16,8,-19,53,0,8,19,-24,16);L(0,-16,0,16,7,k);L(16,-13,16,13,6,k)});break
 case 'Chime':X(0,-27,beat*.35+s*.6,()=>{jewel(0,62,10,w);O(0,26,31,h);P(g,-31,18,31,18,44,58,-44,58);B(-45,49,90,10,w);L(-16,13,-20,35,5,w)});break
 case 'Brine':L(-58,0,38,0,8,b);for(let j of [-1,1])P(h,-6,3,-16,j*29,43,j*29,51,j*38,63,j*21,1,j*16);P(g,14,-9,61,0,14,9);break
 case 'Anchor':L(-40,0,46,0,13,b);O(-40,0,16,g);O(-40,0,8,k);L(-12,-23,-12,23,8,h);for(let j of [-1,1])P(w,50,0,36,33*j,8,42*j,16,21*j,24,28*j,33,0);break
 case 'Toot':B(-47,-11,76,25,d);B(11,-42,24,73,g);B(4,-45,38,14,w);each(3,i=>O(-30+i*14,0,4,k));O(22,-52-9*s,6,w);break
 case 'Wisp':staff();X(18,0,z,()=>{spokes(4,0,()=>P(m,4,-13,44,0,4,13));jewel(0,0,12,w)});break
 case 'Bloom':X(4,0,z*.36,()=>{spokes(6,0,()=>O(26+s*6,0,23,h,15));jewel(0,0,17,g)});break
 case 'Stack':B(-52,-25,104,50,w);L(0,-22,0,22,3,k);for(let j of [-1,1])each(3,i=>O(13*j+i*13*j,14-14*i,5,k));break
 case 'Lance':L(-57,0,45,0,7,b);P(h,-28,-15,72,0,-28,15);P(w,-28,-15,72,0,-28,0);L(-32,-26,-32,26,8,g);P(f,-17,-15,-51,-23,-61,-40-s*7,-14,-30);break
 case 'Doze':P(h,-50,-35,0,-24,52,-37,43,0,52,36,0,27,-51,38,-42,0);O(-1,-3,20,w);O(8,-9,17,h);break
 case 'Rift':L(-54,28,29,-29,9,b);P(h,-2,-30,32,-41,57,-10,58,38,29,0,9,-6);P(w,29,0,58,38,41,-11,12,-24);break
 case 'Pixel':B(-44,-19,66,43,h);B(8,-10,46,20,b);B(-36,20,22,21,d);each(3,i=>B(-33+14*i,-7,10,12,i?g:f));B(48,-16,13,32,h);break
 case 'Arc':each(5,i=>L(-28+14*i,-28,0,42,4,[f,g,m,a,h][i]));P(g,-51,-38,51,-38,30,-24,-30,-24);L(-43,-26,0,44,7,g);L(43,-26,0,44,7,g);break
 case 'Crash':B(-42,-18,69,36,h);B(25,-42,25,84,b);for(let j of [-1,1])jewel(38,25*j,10,g);break
 case 'Mason':L(-54,2,7,2,16,d);P(b,-5,-36,61,0,-5,36);P(w,-5,-36,61,0,-5,-5);break
 case 'Nova':staff();X(16,0,z,()=>{spokes(5,0,()=>P(h,-1,-18,46,0,-1,18));jewel(0,0,14,w)});break
 case 'Butter':staff(d);B(0,-32,56,64,g);each(3,i=>L(12,i*15-15,43,i*15-15,4,w));B(26,-33-7*s,21,12,w);break
 case 'Grove':for(let j of [-1,1]){L(14,0,-12,49*j,10,m);L(-12,49*j,-27-17*s,0,3,w)}L(-34,0,51,0,5,d);P(g,36,-10,60,0,36,10);break
 case 'Fold':P(w,-57,-12,-8,4,12,-44,25,1,58,-33,43,9,0,36);P(h,-12,6,-38,-28*beat-8,30,7,0,36);P(b,-12,6,0,36,28,7);break
 case 'Dune':B(-36,-48,72,10,g);B(-36,38,72,10,g);P(a,-29,-38,29,-38,-29,38,29,38);P(h,-21,35,0,14+11*beat,22,35);break
 case 'Doodle':L(-40,0,28,0,24,g);B(-58,-12,19,24,f);P(w,28,-14,59,0,28,14);P(k,49,-6,62,0,49,6);break
 case 'Skitter':for(let j of [-1,1]){L(-40,0,3,j*36,12,h);P(m,0,j*44,48,j*(21-11*s),33,j*6,-8,j*29)}jewel(-27,0,13,f);break
 case 'Poles':P(h,-48,-40,47,-40,47,-15,-21,-15,-21,15,47,15,47,40,-48,40);B(25,-40,25,25,a);B(25,15,25,25,f);break
 case 'Vortex':O(0,0,47,d);each(18,i=>O(i*2.4*cos(z+i*.43),i*2.4*sin(z+i*.43),7,h));jewel(0,0,11,k);break
 case 'Drift':X(0,0,z*.45,()=>spokes(6,0,()=>{L(0,0,51,0,6,w);for(let j of [-1,1])L(26,0,39,j*13,5,a)}));break
 case 'Slice':for(let j of [-1,1])X(-8,0,j*(.36-.32*s),()=>{O(-27,0,15,f);O(-27,0,7,k);P(w,-13,-5,72,0,-13,10)});jewel(-8,0,7,g);break
 case 'Lucky':B(-39,11,70,26,g);L(-11,9,20+23*s,-33,10,b);jewel(20+23*s,-33,19,f);break
 case 'Tether':each(5,i=>O(-53+i*15,6*sin(z+i*.6),10,b,7));jewel(32,0,32,d);break
 case 'Tilt':P(f,-40,-24,56,-10,56,10,-40,24);O(-40,0,23,h);jewel(-40,0,12,w);L(-12,-9,46,-3,5,w);break
 case 'Inky':P(h,-56,20,-26,-18,7,-38,1,-19,44,-30,32,2,8,11,-30,12);L(-52,21,44,-30,5,w);O(-53,29,8,d);break
 case 'Prism':P(h,-52,36,0,-51,52,36);P(a,0,-51,52,36,6,19);P(w,-52,36,0,-51,6,19);break
 case 'Bang':B(-56,-30,112,60,w);each(6,i=>{B(-44+i*16,-30,7,i%3===2?5:35,k);L(-44+i*16,7,-44+i*16,30,1,b)});break
 case 'Cinder':staff(b);P(f,-54,-24,17,-29,31,14,-19,22,-8,9);jewel(24,0,31,h);O(33,12,7,d);O(22,-6,5,d);break
 case 'Toad':O(0,0,54,m,34);P(k,0,0,55,-9,54,14);X(-21,-10,z*.32,()=>spokes(5,0,()=>O(12,0,13,f,7)));O(-21,-10,9,g);break
 default:throw Error('Unknown weapon '+p.name)
 }
}
