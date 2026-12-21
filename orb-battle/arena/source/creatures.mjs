// The arena samples one pixel every three world units. Each drawing uses a
// 26-texel core with a separate articulated silhouette, mirrored by the caller.
const {sin,cos,PI,abs,min,max,round}=Math
const K='#120d25',W='#fffde6',G='#ffcb37',O='#fb7622',R='#f53655',P='#ff9ad6',I='#bdfaff',A='#2dcfff',M='#5dffad',V='#a988ff',D='#39427a',B='#3989ee',L='#875044'
export function creature(c,p,t,fire=0,wind=0,hurt=0,blink=false){
 const id=p.name,h=p.c,d=p.spec.dark,r=p.rank||0
 const tick=Math.floor(15*t)/15,s=sin(tick*6+p.i),flutter=sin(tick*17),a=fire-wind*.63
 const beat=abs(s),size=1+.07*r
 c.save();c.scale(4,4);c.lineJoin='round';c.lineCap='round'
 const xform=(x,y,angle,fn,sx=1,sy=1)=>{c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy);fn();c.restore()}
 const both=fn=>{for(const j of [-1,1])xform(0,0,0,()=>fn(j),j)}
 const each=(n,fn)=>{for(let i=0;i<n;i++)fn(i)}
 const fan=(n,ang,fn)=>each(n,i=>xform(0,0,i*2*PI/n+ang,()=>fn(i)))
 const box=(x,y,w,b,col)=>{c.fillStyle=col;c.fillRect(x,y,w,b)}
 const fill=(col,edge=K)=>{c.closePath();c.fillStyle=col;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=1.15;c.stroke()}}
 const poly=(col,...v)=>{c.beginPath();for(let i=0;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);fill(col)}
 const oval=(x,y,w,b,col,edge=K)=>{c.beginPath();c.ellipse(x,y,w,b,0,0,PI*2);fill(col,edge)}
 const line=(x,y,u,v,width,col)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=width;c.strokeStyle=col;c.stroke()}
 const dot=(x,y,col)=>box(x-1,y-1,2,2,col)
 const jewel=(x,y,w,col)=>{poly(col,x-w,y,x,y-w,x+w,y,x,y+w);dot(x-.3,y-.6,W)}
 const glint=(x,y,w,col=W)=>{box(x-.75,y-w/2,1.5,w,col);box(x-w/2,y-.75,w,1.5,col)}
 const orb=(col=h,shade=d,w=13,b=13)=>{
  oval(0,0,w,b,shade);oval(-.4,-1.4,w-1,b-2,col,null)
  line(-w*.59,-b*.61,-w*.32,-b*.78,1.7,W)
 }
 const eye=(x,y,col=K,w=2.5,b=3.4)=>{
  if(hurt>.48){line(x-2,y-2,x+2,y+2,1.5,K);line(x+2,y-2,x-2,y+2,1.5,K)}
  else if(blink)line(x-w,y,x+w,y,1.6,col)
  else{oval(x,y,w,b,col,null);if(col===K)dot(x+.7,y-1,W)}
 }
 const eyes=(gap=5,y=0,col=K)=>both(()=>eye(gap,y,col))
 const smile=(y=5)=>{line(-2,y,0,y+1,1.2,K);line(0,y+1,2,y,1.2,K)}
 const fang=(x,y,b)=>poly(W,x-2,y,x+2,y,x,y+b)
 const wing=(ang,col,inner)=>xform(8,-2,ang,()=>{
  poly(col,0,7,3,-9,16,-17,14,-10,21,3,13,0,10,6,5,3,2,10)
  poly(inner,3,1,5,-8,14,-15,11,-8,17,0,10,-5,9,3,6,-4)
  jewel(6,-9,2.4,G)
 },size)
 const mask=(y=0)=>{both(()=>{poly(K,1,y,11,y-5,8,y+4,3,y+4);line(4,y+1,8,y-1,1.7,hurt>.48?R:W)})}
 const mouth=(y=5,b=4)=>{oval(0,y,6,b,K);oval(0,y+b*.52,3.6,b*.39,R,null)}
 const horn=(x,y,ang,col)=>xform(x,y,ang,()=>{poly(col,-4,3,1,-5,2,-12,6,-5,5,0,1,4);line(1,-3,3,-7,1.5,W)})
 switch(id){
 case 'Pack': // hammerhead pup, tail beats faster as the school grows
  xform(-8,0,.37*s-.5*a,()=>{poly(B,2,0,-14,-14,-11,-1,-17,10,-6,7);poly(I,-10,1,-16,9,-7,6,0,1)})
  poly(B,-10,-5,-9,-19,2,-10);poly(h,-10,1,-15,10,2,6)
  orb(h,B,14,11)
  oval(1,4,12,6,I,null)
  poly(K,-8,2,12,1,8,8+4*fire,-4,8+4*fire)
  each(4,i=>fang(-5+i*4,2,3.5))
  both(()=>{oval(10,-5,5,4,h);eye(11,-5,K,2,2.5)})
  for(let x of [-4,0,4])line(x,-4,x+2,-1,1,d)
  break
 case 'Halo': // ringed owl
  both(()=>{xform(8,0,.32*s-.72*a,()=>each(3,i=>poly(i%2?I:W,0,-6+i*4,15-i*2,-9+i*6,8,3+i*4,0,6)))
   poly(I,2,-8,12,-16,10,-2)})
  orb(h,B);both(()=>{oval(5,0,6,7,W);eye(5,0,K,3.5,4);dot(5,2,A)})
  poly(G,-3,3,3,3,0,7);oval(0,-14-2*s,12,3,G);oval(0,-14-2*s,8,1.4,K,null)
  jewel(0,-8,3,G);break
 case 'Thorn': // plated porcupine
  fan(11,.14*s,()=>{const l=20+6*fire+1.5*r;poly(d,8,-6,l,0,8,6);poly(M,11,-4,l,0,14,1);dot(14,0,G)})
  orb(h,d);poly('#fff2ad',-11,1,-6,-3,0,1,7,-3,11,2,6,10,-6,10)
  mask(-2);oval(0,4,3,2,K);fang(-3,7,3);fang(3,7,3);break
 case 'Nimbus': // thunder bison
  both(()=>{xform(8,-4,.13*s-.55*a,()=>{poly(G,0,4,1,-7,9,-6,14,-15,14,-4,9,1,6,-1,5,5);line(5,-4,9,-3,1.5,W)})
   oval(9,2,6,8,D)})
  orb(D,'#32255c');both(()=>{oval(7,-7,7,6,I);eye(5,1,G,1.6,3)})
  oval(0,-10,8,6,W);poly(h,-1,-12,5,-12,1,-8,5,-8,-3,0,-1,-6,-5,-6)
  oval(0,7,8,4,B);both(()=>dot(4,6,K));oval(0,10,2.6,2.7,G);dot(0,10,K);break
 case 'Mist': // manta with articulated scalloped sails
  both(()=>xform(6,-1,s*.26-.61*a,()=>{poly(B,0,-7,13,-11,22,-4,14,-3,6,10,-2,5);poly(h,1,-6,13,-9,20,-5,11,-4,6,6);each(3,i=>dot(5+3*i,-4+i,I))},size))
  orb(h,B,13,10);oval(1,4,11,5,I,null);both(()=>{eye(7,-1);oval(9,4,2,1.2,P,null);line(4,7,8,10+beat*3,2.5,I)})
  smile(3);break
 case 'Ember':
  both(()=>{wing(.28*s-.58*a,R,O);horn(7,-9,.22,G)})
  orb(h,R);poly(G,-6,-9,-3,-17,0,-13,4,-21-4*fire,6,-10,0,-5)
  mask(-2);oval(0,6,9,5,O)
  both(()=>{dot(4,4,K);fang(6,7,5)})
  if(fire>.08){mouth(8,2+3*fire);glint(1,8,5+5*fire,G)}
  break
 case 'Zip': // interlocking crocodile
  xform(-7,0,.31*s,()=>poly(h,3,-7,-15,-1,-7,7))
  orb(h,O,12,12);eye(-4,-4);eye(5,-5)
  both(()=>dot(9,-6,O))
  xform(-8,1,.12+.41*fire,()=>{poly(O,0,0,24,1,21,7,5,10);each(5,i=>fang(i*4+4,1,3))})
  poly(h,-10,-1,18,-4,19,1,-7,5);each(5,i=>fang(-4+i*4,2,3))
  dot(15,-2,K);jewel(14,3,4,G);break
 case 'Flare': // solar axolotl
  both(()=>each(3,i=>xform(8,-1,(i-1)*.66+.14*sin(tick*9+i)-a*.24,()=>{
   poly(R,1,-3,11,-5,9,-2,17,0,9,4,0,3);poly(G,2,-1,13,0,3,2)
  },size)))
  orb(h,B);both(()=>{eye(6,0);line(6,5,9,4,2,P)})
  smile();fan(5,tick*.9,()=>glint(18+3*a,0,3,G));jewel(0,-8,4,O);break
 case 'Hiss':
  both(()=>xform(0,0,.1*s+.18*a,()=>{poly(L,0,-9,8,-17,17,-15,20,-5,11,10,5,12);poly(G,7,-9,15,-14,18,-4,10,6);jewel(13,-6,4,R)}))
  orb(h,O,11,12);both(()=>{oval(5,-1,4,4,K);eye(5,-1,M,1.3,3)})
  oval(0,5,8,4,G);both(()=>fang(5,5,5));line(0,6,1,13+fire*6,1.6,R)
  both(()=>line(1,13+fire*6,3,16+fire*6+flutter,1.1,R));jewel(0,-9,3,V);break
 case 'Pip': // apple fox
  xform(-6,6,.24*s-.78*a,()=>{poly(R,0,2,-13,6,-19,-1,-20,-11,-9,-4);poly(W,-20,-11,-11,-5,-15,-4,-12,0,-18,-1)})
  both(()=>{poly(R,1,-7,12,-18,13,-1);poly(P,6,-8,11,-14,11,-5)})
  orb(h,'#bb233e');poly(W,-12,0,-3,3,0,1,3,3,12,0,7,9,0,12,-7,9);eyes(6,-2);oval(0,4,2,1.5,K)
  xform(0,-10,.23*s+.7*a,()=>{line(0,0,1,-7,2,L);poly(M,0,-4,7,-9,12,-5,7,-2)})
  break
 case 'Buzz':
  both(()=>{xform(8,0,flutter*.63,()=>{oval(7,-6,10,6,I);oval(7,3,8,4,W);line(2,-1,12,-7,1,A)})
   line(4,-7,9,-16,2,K);jewel(9,-16,3,h)})
  poly(G,-3,9,3,9,0,19+4*fire);orb(h,O)
  line(-9,6,9,6,3,K);line(-5,10,5,10,2,K);eyes(6,-2);smile(1)
  poly(G,-6,-10,-7,-16,-3,-14,0,-19,4,-14,7,-16,6,-10);jewel(0,-13,2,R);break
 case 'Toot':
  box(-11,-17,7,14,K);box(-13,-19,11,4,R);box(-10,-15,5,6,G)
  each(3,i=>{let q=(t*1.3+i/3)%1;oval(-7-12*q,-18-10*q,1+3*q,1+3*q,q>.6?D:I,null)})
  poly(h,-13,-9,9,-9,14,2,14,9,-13,9);box(-14,-10,24,3,W)
  both(()=>{oval(6,-2,4,5,I);eye(7,-2,K,2,3);xform(8,9,t*6,()=>{oval(0,0,5,5,D);line(-3,0,3,0,2,G)})})
  oval(0,5,4+fire*2,4+fire*2,G);dot(0,5,W);line(-8,9,8,9+2*s,1.7,W);break
 case 'Lucky':
  both(()=>{oval(9,-10,6,6,G);oval(9,-10,3,3,P);xform(11,4,.4*s-1.1*a,()=>oval(4,-1,4,6,W))})
  orb(h,O);box(-11,-6,22,11,K);each(3,i=>{let y=round((i===2?fire:wind)*s*3);box(i*7-10,-5,6,9,W);box(i*7-9,y-3,4,2,R);line(i*7-6,y-2,i*7-8,y+2,1.5,R)})
  smile(6);jewel(0,-11,4,M);break
 case 'Wisp':
  each(3,i=>xform(-7,0,(i-1)*.6+.28*sin(tick*8+i),()=>poly(i===1?V:M,4,-5,-12,-4,-19-6*fire,3,-7,2,-1,6)))
  orb(h,'#3879af',12,12);oval(1,0,9,8,K);eyes(4,0,M)
  both(()=>glint(13+2*s,-8+3*s,5,W));jewel(0,-11,3,V);break
 case 'Bloom':
  fan(8,.13*s+a*.56,i=>xform(11+fire*3,0,0,()=>{oval(3,0,7,5,i%2?R:h);line(3,-1,7,-1,1.4,P)},size))
  orb(G,O,10,10);eyes(4,-3);mouth(4,2+4*fire);both(()=>fang(3,2,3));break
 case 'Stack': // fortress turtle
  both(()=>{xform(9,0,.42*s+.6*a,()=>{oval(5,3,4,7,'#69c59b');box(2,-9,6,10,W);dot(5,-6,K);dot(5,-2,K)})})
  orb(h,D);each(3,i=>{box(i*8-11,-13-(i%2)*3,6,9,D);box(i*8-11,-13-(i%2)*3,6,6,W);dot(i*8-8,-10-(i%2)*3,K)})
  oval(1,3,10,8,M);eyes(5,2);smile(7);break
 case 'Doze':
  fan(9,.09*s,i=>oval(10+fire*2,0,5.5,6,i%3?W:h))
  both(()=>{oval(13,0,5,6,G);oval(14,-1,2,3,L)})
  oval(0,1,10,10,D);both(()=>{line(3,0,6,2,1.7,I);line(6,2,8,0,1.7,I)})
  oval(0,6,1.7,1.6+beat*2,P);oval(0,-10,5,4,W)
  oval(13,-11-s*3,3+fire*4,3+fire*4,I);dot(12,-12-s*3,W);break
 case 'Crash':
  both(()=>xform(7,-4,.16*s-.35*a,()=>{
   poly(O,-5,-1,-1,-10,7,-13,14,-9,16,-1,11,6,6,6,3,0,8,-2,6,1,9,1,11,-4,7,-7,3,-5,2,1)
   line(0,-9,6,-11,2,W);line(11,-9,14,-4,2,G)
  },size))
  orb(h,L,11,12);poly(W,-8,-9,-1,-14,8,-9,0,-4);mask(-2);oval(0,6,7,4,L);both(()=>dot(3,5,K));break
 case 'Nova':
  fan(4,tick*.49+fire*.65,i=>{const l=(i%2?19:24)+r*2+fire*6
   poly(V,5,-6,l,0,5,6);poly(I,8,0,l,0,8,3);dot(14,-1,W)})
  orb(D,'#652ca9');both(()=>{poly(h,3,-7,5,-18,12,-10,9,-3);line(4,3,9,1,2,W);glint(10,8,5,G)})
  jewel(0,-4,6,G);jewel(0,-4,3,P);dot(0,6,I);break
 case 'Fold':
  both(()=>xform(5,2,.44*s-.7*a,()=>{poly(W,-2,5,5,-12,8,-7,21,-17,14,6,5,10);poly(B,0,6,18,-13,11,3);poly(I,3,6,12,0,15,4)},size))
  poly(I,-10,-5,0,-14,10,-5,8,7,0,13,-8,7);poly(W,0,-14,0,12,-9,0);poly(G,-4,2,4,2,0,8);eyes(5,-2)
  poly(R,-4,-10,0,-15,4,-10);break
 case 'Dune':
  both(()=>xform(7,2,-.48-.27*s-.64*a,()=>{
   oval(10,0,11,6,G);poly(A,0,-2,17,-4,12,0,4,2)
   each(3,i=>line(7+4*i,0,5+4*i,5,1.2,L))}))
  orb(h,L);both(()=>{horn(4,-8,-.24,G);line(3,0,8,-1,2,I)})
  poly(D,-12,-5,0,-1,12,-5,10,6,0,12,-10,6);eyes(5,2,A);jewel(0,-6,5,G);jewel(0,-6,2,A);break
 case 'Skitter':
  both(()=>each(4,i=>{
   let v=sin(tick*12+i*3),x=17+v*2+3*a,y=i*5-11
   line(5,y*.5,x,y,3,h);line(x,y,x+4,y+8+v*3,2,I);jewel(x,y,2.6,V)
  }))
  orb(D,'#232044',12,11)
  both(()=>{oval(5,0,4,4,h);eye(5,0);eye(3,-7,R,1.6,1.7);eye(8,-5,R,1.6,1.7);fang(4,5,6)})
  break
 case 'Poles':
  both(j=>xform(7,0,.16*s+.45*a,()=>{
   const q=j>0?R:A
   poly(q,-2,-3,6,-3,6,-15,13,-15,13,2,9,6,1,6);box(6,-15,7,5,W);box(7,-8,2,6,I)
   line(8,-12,11,-12,1,K);if(j>0)line(9.5,-13.5,9.5,-10.5,1,K)
  }))
  orb(h,D,12,12);oval(0,0,11,6,K);both(j=>{eye(5,0,j>0?R:A,3,3);dot(5,0,W)})
  box(-4,8,8,2,G);break
 case 'Vortex':
  fan(6,tick*.8+.9*a,i=>xform(8,0,.44+.22*s,()=>{
   poly(i%2?h:V,0,-4,9,-7,15,-2,12,6,10,0,4,4);dot(8,-3,I)
  }))
  orb(D,K,11,11);oval(0,0,8,8,W);xform(0,0,tick*3,()=>{oval(0,0,5,5,V);oval(0,0,2,5,K);dot(2,-2,I)})
  break
 case 'Drift':
  both(()=>{xform(6,-6,.14*s+.22*a,()=>{
   line(0,0,11,-12,3,I);line(5,-6,4,-14,2,I);line(8,-9,15,-8,2,A)
   jewel(4,-14,2.5,W);jewel(12,-12,3,A)
  },size);poly(B,6,-2,17,-6,13,2)})
  orb(h,B,11,12);oval(0,5,8,6,W);eyes(5,-1);oval(0,4,3,2,D)
  glint(0,-8,7);break
 case 'Tilt':
  both(()=>xform(8,4,-.32+.24*s-.81*a,()=>{poly(R,0,-3,11,-6,17,-2,16,4,10,6,0,3);jewel(12,0,4,G)}))
  orb(h,O,12,11);oval(0,-3,10,8,I);oval(1,-3,8,7,B);eye(2,-3,K,4,5);glint(5,-7,5,W)
  both(()=>jewel(5,7,2.5,R));break
 case 'Prism':
  both(()=>each(3,i=>xform(6,1,(i-1)*.76+.28*s-.4*a,()=>{
   const col=[P,G,A][i];poly(col,-1,-4,9,-6,19,0,8,5,0,3);poly(W,2,-2,10,-4,18,0,7,0)
  },size)))
  poly(h,-10,-4,0,-15,11,-4,9,8,0,14,-9,8);poly(W,0,-14,-1,-3,-10,-4);poly(B,-8,7,0,13,8,7)
  eyes(5,0);jewel(0,5,2.5,G);break
 case 'Bang':
  both(()=>xform(8,-2,.23*s-.6*a,()=>each(5,i=>{
   let l=11+3*sin(i*1.8+t*10)+fire*3
   box(0,4*i-10,l,3.4,W);if(i!==2)box(0,4*i-8,l*.56,2,K)
  })))
  orb(h,'#952446');box(-9,-12,18,4,K);box(-6,-17,12,6,K);box(-6,-14,12,2,G)
  eyes(5,-2);mouth(5,2+4*beat);break
 case 'Cinder':
  fan(7,.13*s,i=>{poly(L,7,-4,16,-5,20,1,14,6,9,5);poly(O,9,-3,16,-4,13,0,17,2,10,4)})
  orb('#522948',K,12,12);both(()=>{line(1,2,8,-1,3,G);line(6,6,9,5,1.5,O)})
  poly(R,-9,-7,-6,-17,-3,-12,1,-23-6*fire,4,-15,8,-18,10,-7);poly(G,-5,-8,0,-16,3,-11,6,-13,5,-7)
  break
 case 'Toad':
  both(()=>xform(9,5,-.45+.42*beat+.9*a,()=>{oval(5,1,6,4,M);each(3,i=>oval(8+i*2,6-i,2,2,G))}))
  orb(h,'#229968',13,10);oval(0,5,11,5,'#f8ffb8',null)
  both(()=>{oval(7,-7,6,6,h);oval(7,-7,4,4,W);eye(8,-7);dot(10,2,O)})
  smile(3);if(fire>.2)line(0,5,8*fire,7,2,P);break
 default:throw Error('No creature drawing for '+id)
 }
 c.restore()
}
