// Wind-ups point at the frozen attack route rather than a shared emblem.
// All moving art uses the collision parts and simulation clock. No state on
// fighters or render contexts survives the frame, including during hit stop.
const {PI,sin,cos,hypot,atan2,max,min,abs}=Math,tau=PI*2
const K='#151322',W='#ffffff',S='#a6bad1',D='#545369',G='#ffc52e',Y='#fff58b',
 O='#ff8241',R='#f14248',F='#ff61b4',C='#59dfff',B='#3286ec',V='#5949be',P='#b256ec',
 M='#52edc9',L='#8ee941',J='#2eb868',H='#ae6737'
const clamp=x=>max(0,min(1,x))
const each=(n,fn)=>{for(let i=0;i<n;i++)fn(i)}
const pair=fn=>{fn(-1);fn(1)}

export function finishArt(c,z,n){
 const {p,parts,x,y,progress:u}=z,id=p.name
 if(id==='Toot'||id==='Bloom')return false
 const t=n/120,f=clamp(1-(z.start-n)/44)
 function at(x,y,a,fn){
  c.save();c.translate(x,y);c.rotate(a);fn();c.restore()
 }
 const radial=(x,y,num,a,fn)=>each(num,i=>at(x,y,a+i*tau/num,()=>fn(i)))
 const fade=(k,fn)=>{c.save();c.globalAlpha*=clamp(k);fn();c.restore()}
 function path(fill,stroke,width,closed,pts){
  c.beginPath()
  for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
  if(closed)c.closePath()
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
 }
 const shape=(col,...pts)=>path(col,K,6,true,pts)
 const facet=(col,...pts)=>path(col,null,0,true,pts)
 const line=(col,w,...pts)=>path(null,col,w,false,pts)
 const box=(col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const dot=(col,x,y,r)=>{c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill()}
 const ring=(col,x,y,r,w=7,a=0,b=tau)=>{
  c.beginPath();c.arc(x,y,max(1,r),a,b);c.lineWidth=w;c.strokeStyle=col;c.stroke()
 }
 const diamond=(col,x,y,r)=>shape(col,x-r,y,x,y-r,x+r,y,x,y+r)
 const flare=(col,x,y,r)=>facet(col,x-r,y,x-r*.2,y-r*.2,x,y-r,x+.2*r,y-.2*r,x+r,y,x+.2*r,y+.2*r,x,y+r,x-.2*r,y+.2*r)
 const tick=(x,y,a,col)=>at(x,y,a,()=>shape(col,-30,-15,0,0,-30,15,-22,0))
 const planet=(col,x,y,r)=>{
  dot(K,x,y,r);dot(col,x,y,r*.86);dot(W,x-r*.31,y-r*.35,r*.19)
 }
 function warning(){
  const d=60+100*(1-f),h=40+f*115
  const aim=(x,y,col)=>pair(j=>tick(x+j*d,y,j<0?0:PI,col))
  const lane=(x,y,a,col)=>at(x,y,a,()=>{line(col,7,0,0,h,0);tick(h,0,0,col)})
  switch(id){
   case 'Foil':pair(j=>at(x,y,j*PI/4,()=>line(G,11,-d-92,0,-d,0)));flare(Y,x,y,36*f);break
   case 'Knuckle':each(5,i=>lane(i%2?900:0,87+i*81,i%2?PI:0,R));break
   case 'Thud':pair(j=>lane(x+82*j,0,PI/2,O));line(K,9,x-60,840,x+60,840);break
   case 'Dusk':dot(V,x,148,h*.74);dot(K,x+31*f,139,h*.65);line(V,8,x,277,x,277+394*f);break
   case 'Lance':pair(j=>lane(450-j*450,y+101*j,j<0?PI:0,B));break
   case 'Rift':each(8,i=>line(P,12,450,450+i*56*f,450+(i%2?28:-28),450+(i+1)*56*f,450,450+(i+2)*56*f));break
   case 'Slice':pair(j=>ring(R,56,y+j*79,48,14));pair(j=>line(S,12,56,y,56+h,y+j*h));break
   case 'Zenith':radial(x,y,4,f*PI/4,()=>tick(-2*d,0,0,G));break
   case 'Mason':each(6,i=>pair(j=>box(i%2?H:O,450+j*(441-38*f)-28,26+i*150,56,98)));break
   case 'Doodle':each(3,i=>at([225,675,450][i],[251,292,650][i],0,()=>line([R,C,P][i],12,-h,-h,-h,-h+42,-h,-h,-h+42,-h)));break
   case 'Butter':each(3,i=>line(i===2?Y:H,14,450-h,850-30*i,450+h,850-30*i));break
   case 'Tether':each(3,i=>at(450,0,1.57+1.13*cos(i*.82),()=>line(D,10,0,0,h*2,0)));break
   case 'Rivet':each(6,i=>lane(i%2?900:0,80+143*i,atan2(y-80-143*i,x-(i%2?900:0)),R));break
   case 'Scope':radial(x,y,4,0,()=>line(R,8,d,0,d+81,0));ring(R,x,y,d,6);break
   case 'Brine':at(z.o.x,z.o.y,atan2(y-z.o.y,x-z.o.x),()=>{for(const k of [-108,0,108])lane(5,k,0,k?C:G)});break
   case 'Anchor':pair(j=>lane(450+j*250,0,PI/2,B));break
   case 'Pixel':each(6,i=>box([R,L,B][i%3],120+i*112,0,84,18+(i%2+1)*26*f));break
   case 'Inky':each(7,i=>{line(V,19,86+i*118,0,86+i*118,65*f);dot(K,86+118*i,65*f,13+9*f)});break
   case 'Grove':each(4,i=>pair(j=>lane(450+450*j,88+229*i,atan2(j*137,-j*638),J)));break
   case 'Dealer':each(5,i=>at(450,910,-PI/2+(i-2)*(.06+.22*f),()=>line(i%2?K:R,11,50,0,h,0)));break
   case 'Bobber':line(B,8,220,0,220,730*f);planet(R,220,730*f,24);break
   case 'Pack':radial(x,y,7,0,()=>tick(-2*d,0,0,C));break
   case 'Halo':pair(j=>ring(G,450,450,305+j*35*(1-f),7,j*t,j*t+PI));break
   case 'Zip':ring(K,x,y,252,8);radial(x,y,6,0,()=>tick(-252,0,0,Y));break
   case 'Flare':radial(450,450,9,.45*f,()=>line(B,11,25,0,h,0));break
   case 'Hiss':ring(J,x,y,310-119*f,14,0,tau*f);pair(j=>dot(L,x+j*31,y,15));break
   case 'Crypt':each(3,i=>{line(V,18,58,370+i*97,58+h,370+i*97);line(V,18,92,338+i*97,92,402+i*97)});break
   case 'Toad':each(5,i=>ring(J,74+i*188,i%2?305:649,44+22*f,8));break
   case 'Thorn':radial(450,450,22,0,()=>tick(498-63*f,0,PI,L));break
   case 'Pip':each(8,i=>tick(57+i*112,14+29*f,PI/2,i%4===3?L:R));break
   case 'Buzz':radial(x,y,6,0,()=>at(d,0,0,()=>diamond(G,0,0,18)));break
   case 'Nimbus':each(5,i=>line(G,13,90+i*180,0,60+i*180,56,100+i*180,56,75+i*180,56+79*f));break
   case 'Chime':each(4,i=>ring(G,112+i*226,160,26+h*.38,9,.75,2.4));break
   case 'Lucky':each(3,i=>line(G,18,104+i*286,337,244+i*286,337,244+i*286-106*f,337+220*f));break
   case 'Wisp':for(const [a,b] of [[46,188],[218,138],[338,311],[466,352]])flare(M,a,b,10+h*.21);break
   case 'Stack':each(12,i=>dot(V,33+75*i,450+(i%2?-140:140),11+9*f));break
   case 'Doze':ring(V,450,450,355,8,PI,PI+PI*f);break
   case 'Prism':line(K,20,0,450,365*f,450);line(W,9,0,450,365*f,450);diamond(C,374,450,38);break
   case 'Bang':radial(450,450,12,0,i=>line(i%2?F:O,18,72,0,100+53*abs(sin(i+f*6)),0));break
   case 'Arc':radial(450,450,4,0,i=>lane(40,0,0,[P,B,J,O][i]));break
   case 'Poles':pair(j=>ring(j>0?R:B,450+j*349,450,50+h*.4,10));break
   case 'Crash':pair(j=>lane(j===1?900:0,y,j===1?PI:0,O));break
   case 'Cinder':each(6,i=>lane(160*i,0,1.15,O));break
   case 'Nova':for(const a of z.stars||[])flare(P,a.x,a.y,24+24*f);break
   case 'Drift':lane(z.dir===1?0:900,max(475,min(627,y)),z.dir===1?0:PI,C);break
   case 'Mist':pair(j=>each(8,i=>tick(62+i*111,450+j*(430-48*f),-j*PI/2,B)));break
   case 'Skitter':radial(450,450,8,.48,()=>line(D,6,14,0,h,0));break
   case 'Vortex':each(3,i=>ring(P,725,450,42+29*i,10,6*f+i,6*f+i+3));break
   case 'Tilt':lane(450,760,atan2(-523,-330),G);break
   case 'Fold':pair(j=>each(7,i=>tick(450+j*(450-67*f),154+99*i,j>0?PI:0,S)));break
   case 'Dune':pair(j=>line(G,16,450-h,j*338+450,450+h,j*338+450));break
   case 'Ember':pair(j=>lane(450,900,-PI/2+j*.55,R));break
   default:aim(x,y,p.c)
  }
 }
 // The caller retains the old layered creature art for the cases where
 // readable animation is already present. Those use a dedicated underlay.
 const axis=(part,fn)=>at(part.b.x,part.b.y,atan2(part.c.y-part.b.y,part.c.x-part.b.x),()=>fn(hypot(part.c.y-part.b.y,part.c.x-part.b.x)))
 const partPath=(list,col,w)=>{
  if(!list.length)return
  c.beginPath();c.moveTo(list[0].b.x,list[0].b.y)
  for(const q of list)c.lineTo(q.c.x,q.c.y)
  c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 const trace=(q,length,offset,color,width=7)=>{
  // Thin streaks recede behind the current capsule direction.
  at(q.b.x,q.b.y,q.angle||0,()=>fade(.47,()=>line(color,width,-q.r,offset,-length-q.r,offset)))
 }
 const mv=sin(PI*u)
 function active(){
  switch(id){
   case 'Lance':
    for(const {b,type,angle} of parts)if(type)at(b.x,b.y,angle,()=>{
     // Twin jousts. The narrow underarm spear occupies the long capsule,
     // the plated vamplate and pennon fit the leading shield.
     const wind=sin(30*u)*10
     line(K,36,-520,0,4,0);line(B,23,-519,0,-12,0)
     line(C,7,-516,-7,-40,-7)
     for(let i=-475;i<-116;i+=45)line(W,10,i+18,-9,i,9)
     shape(G,-145,-14,-140,-69,-133,-69,-123,-10)
     shape(B,-142,-63,-239,-71+wind,-216,-47+wind,-261,-24+wind,-140,-27)
     line(Y,6,-142,-54,-215,-57+wind)
     shape(S,-95,-30,-32,-68,111,0,-32,68,-95,30)
     facet(W,-87,-24,-36,-59,104,0,-48,0)
     facet(B,-40,0,88,0,-33,59)
     line(K,7,-48,0,83,0);line(C,8,-43,16,55,5)
     shape(G,-89,-82,-58,-69,-38,-23,-13,0,-38,23,-58,69,-89,82,-72,37,-72,-37)
     diamond(B,-52,0,32);diamond(C,-52,0,17)
     flare(W,-58,-5,13)
    })
    return true
   case 'Thud':
    for(const q of parts)at(q.b.x,q.b.y,0,()=>{
     if(q.type==='rock'){
      c.rotate(q.angle)
      shape(D,-39,-16,-10,-39,26,-32,41,6,18,39,-31,26)
      facet(O,-32,-15,-9,-32,21,-26,7,-8,-13,-12)
      return
     }
     // Falling anvil stays upright. It throws molten chips at floor contact.
     pair(j=>{line(O,8,j*106,-105,j*106,-195-46*sin(17*u));line(G,9,j*55,-122,j*55,-235)})
     shape(D,-144,-104,144,-104,144,-64,103,-34,52,-21,52,42,119,76,119,120,-119,120,-119,76,-52,42,-52,-21,-94,-26,-144,-64)
     box(S,-140,-98,280,23);box(W,-137,-98,269,8)
     box(K,-116,80,232,35);box(S,-102,87,204,18)
     diamond(K,0,3,54);diamond(O,0,3,42);diamond(Y,0,3,21)
     if(u>.54)pair(j=>{line(K,13,j*118,40,j*161,16,j*187,39,j*262,9);line(O,6,j*118,40,j*161,16,j*187,39,j*262,9)})
    })
    return true
   case 'Zenith':
    for(const q of parts)if(q.type)at(q.b.x,q.b.y,q.angle,()=>{
     // Four eclipse discs, each propelled by a tapering solar jet.
     shape(O,-216,0,-91,-24,-91,24);line(Y,10,-198,0,-101,0)
     radial(0,0,8,t*4,()=>shape(G,68,-19,124,-31,93,4,67,20))
     planet(O,0,0,87);dot(Y,0,0,69);dot(K,17,-8,60)
     flare(W,-44,7,27)
    })
    return true
   case 'Rift':
    for(let i=0;i<2;i++){
     const row=parts.slice(i*18,i*18+18)
     partPath(row,K,56);partPath(row,P,35);partPath(row,V,21)
     const a=i?1:-1
     for(let j=0;j<row.length;j++){
      const b=row[j].b
      if(j%3===1)at(b.x,b.y,0,()=>{
       const offset=22+15*sin(16*u+j)
       facet(F,0,-18,-a*(29+offset),8,0,12)
       line(W,6,0,-9,-a*offset,5)
       diamond(V,a*(offset+42),11,11)
      })
     }
     const q=row[Math.floor(u*17)]
     if(q)flare(W,q.b.x,q.b.y,33)
    }
    return true
   case 'Nova':
    // Preserve warning pinpoints and dim spent stars so only dangerous
    // pulses have a white core. Avoid a full-screen wash in crowded fields.
    for(const {b,r,angle:a,live} of parts){
     if(a>=1)continue
     if(!live){fade(a>.9?.35:.67,()=>flare(P,b.x,b.y,26));continue}
     at(b.x,b.y,a*1.4,()=>{
      radial(0,0,8,0,j=>shape(j%2?P:V,r*.21,-r*.24,r*(j%2?.81:1),0,r*.21,r*.24))
      dot(V,0,0,r*.42);dot(F,0,0,r*.33);dot(W,0,0,r*.2)
      flare(W,0,0,r*.65)
     })
    }
    return true
   case 'Flare':
    for(const q of parts)if(!q.type)axis(q,d=>{
     line(K,40,0,0,d,0);line(B,31,0,0,d,0)
     line(C,19,0,0,d,0);line(W,9,0,0,d,0)
     const a=d*((u*3)%1)
     facet(W,a-37,0,a,-15,a+37,0,a,15)
     dot(W,d,0,12)
    })
    radial(450,450,9,3*u,()=>shape(B,70,-15,100,-9,91,16,66,18))
    planet(B,450,450,88);dot(C,450,450,66);dot(W,450,450,39);flare(W,450,450,75)
    return true
   case 'Cinder':
    for(const q of parts)if(q.type){
     at(q.b.x,q.b.y,1.15,()=>{
      const d=12*sin(q.angle+31*u)
      shape(R,-161,0,-78,-15,-97,-39,-19,-38,-18,38,-93,36,-70,18)
      facet(O,-138+d,0,-48,-21,-24,0,-48,21)
      line(Y,9,-78+d,0,-40,0)
      c.rotate(q.angle)
      shape(K,-55,-9,-43,-38,4,-56,44,-29,53,8,29,50,-23,46)
      facet(D,-49,-9,-37,-33,3,-49,-13,-5)
      line(R,11,-42,-32,-13,0,5,-4,31,42);line(O,6,4,-3,24,-13,44,-6)
      dot(Y,-6,0,9)
     })
    }
    return true
   case 'Arc':
    // Each crest carries a feathered tip at the outer reach of its hitbox.
    // Continuous bands keep the six ribbons legible even at crossing points.
    for(let a=0;a<4;a++){
     for(let j=0;j<6;j++){
      const k=(6*a+j)*22,row=parts.slice(k,k+22)
      partPath(row,row[0].color,22)
     }
     const edge=parts[a*132+65].c
     at(edge.x,edge.y,a*PI/2,()=>{
      shape(W,-65,-44,-7,-19,6,0,-7,19,-65,44,-34,0)
      facet(S,-53,29,-8,11,0,1,-23,1)
     })
     const b=parts[a*132+44+Math.floor((3*u%1)*21)].b
     flare(W,b.x,b.y,32)
    }
    planet(K,450,450,55)
    radial(450,450,4,3*u,()=>facet(W,-14,0,15,-9,46,0,15,9))
    return true
   case 'Skitter':
    for(let j=0;j<parts.length;j++){
     const q=parts[j]
     axis(q,d=>{
      if(j%2){
       shape(D,0,-12,d*.6,-19,d,0,d*.6,19,0,12)
       facet(M,0,-6,d*.6,-12,d-8,0,d*.6,-2)
       diamond(R,0,0,17)
      }else {line(K,23,0,0,d,0);line(J,9,14,0,d-10,0)}
     })
    }
    planet(K,450,450,57)
    pair(j=>{dot(R,450+j*19,439,10);shape(W,450+j*28,462,450+j*16,501,450+j*9,470)})
    return true
   case 'Bang':
    for(const q of parts)axis(q,d=>{
     shape(K,0,-20,d,-20,d,20,0,20)
     box(q.color===p.c?V:W,4,-16,d-9,32)
     box(q.color===p.c?F:G,d-27,-16,19,32)
     box(K,0,-17,min(43,d*.4),14)
    })
    ring(K,450,450,118,9);ring(F,450,450,104,10)
    return true
   case 'Pixel':
    // The hitbox grid itself is the sprite. Keep the empty eye cells open.
    for(const {b,r} of parts){
     const col=[R,L,B][Math.floor((t*3+b.y*.005)%3+3)%3]
     box(K,b.x-r,b.y-r,2*r,2*r)
     box(col,b.x-r+7,b.y-r+7,2*r-14,2*r-14)
     box(W,b.x-r+11,b.y-r+11,2*r-30,9)
     box(D,b.x-r+8,b.y+r-16,2*r-16,9)
    }
    return true
   case 'Tether':
    for(const q of parts){
     if(!q.type)axis(q,d=>{
      line(K,14,0,0,d,0)
      for(let j=17;j<d-54;j+=35){
       c.save();c.translate(j,0);c.scale(1,.62)
       ring(K,0,0,18,15);ring(S,0,0,18,6)
       c.restore()
      }
     })
     else at(q.b.x,q.b.y,q.angle,()=>{
      radial(0,0,8,0,()=>shape(S,47,-17,87,0,47,17))
      planet(D,0,0,63);ring(S,0,0,47,8,.8,4.8)
      diamond(K,0,0,32);diamond(C,0,0,23);flare(W,-3,-6,12)
     })
    }
    return true
   case 'Thorn':
    for(const q of parts){
     if(!q.type)axis(q,d=>{
      line(K,27,0,0,d,0);line(J,16,0,0,d,0)
      for(let i=48;i<d-31;i+=82)shape(J,i,0,i+8,28,i+23,0)
     })
     else at(q.b.x,q.b.y,q.angle,()=>{
      shape(J,-31,-23,-5,-29,39,0,-4,29,-31,23)
      facet(L,-26,-15,-4,-22,34,0,-25,4)
      line(Y,6,-22,-10,8,-8)
     })
    }
    return true
   case 'Halo':
    for(const start of [0,35]){
     const ringParts=parts.slice(start,start+32)
     partPath(ringParts,K,15);partPath(ringParts,start?C:G,8)
     for(const {b,r} of parts.slice(start+32,start+35)){
      planet(start?C:Y,b.x,b.y,r)
      dot(start?B:G,b.x+13,b.y+9,11);dot(start?B:G,b.x-8,b.y+23,7)
     }
    }
    return true
   case 'Rivet':
    for(const q of parts){
     if(q.type)at(q.b.x,q.b.y,q.angle,()=>{
      const recoil=10*max(0,sin(40*u-q.b.y*.014))
      box(K,-45,-45,58,90);box(S,-38,-38,43,76);box(D,-38,-22,43,55)
      pair(j=>{
       box(K,0,j*17-13,64-recoil,26);box(S,4,j*17-7,53-recoil,9)
       box(O,45-recoil,j*17-8,8,17)
      })
      diamond(R,-17,0,15)
     })
     else axis(q,d=>{
      line(K,34,0,0,d,0);line(O,22,0,0,d,0);line(Y,10,0,0,d,0)
      shape(R,d-13,-17,d+15,0,d-13,17);flare(W,0,0,19)
     })
    }
    return true
   case 'Stack':
    for(const [i,q] of parts.entries())at(q.b.x,q.b.y,q.angle,()=>{
     box(K,-38,-73,76,146);box(S,-32,-65,65,134);box(W,-32,-65,59,125)
     box(K,-30,-6,58,6)
     pair(j=>{for(let k=0;k<3;k++)pair(a=>dot(j<0?K:V,13*a,j*35+(k-1)*17,6))})
     if(i===Math.floor(u*20))flare(G,0,0,28)
    })
    return true
  }
  return false
 }
 function follow(){
  switch(id){
   case 'Crypt':
    // The leading crowned skull guides two ranks of smaller revenants.
    // Candles and eye sockets share one wave with the moving collision row.
    for(const [i,q] of parts.entries())at(q.b.x,q.b.y,q.angle,()=>{
     c.scale(q.r/60,q.r/60)
     const fire=12*sin(26*u+i)
     facet(i===0?J:V,-26,-41,-99,-39+fire,-72,-19,-113,3,-57,1,-82,36,-29,27)
     facet(i===0?L:P,-32,-29,-81,-23+fire,-51,-3,-91,1,-43,11)
     shape(S,-46,-26,-12,-54,27,-54,52,-24,52,8,39,19,39,45,-13,45,-18,23,-41,20,-51,0)
     facet(W,-42,-26,-11,-47,23,-47,45,-19,45,4,36,10,-21,11,-31,0)
     shape(K,-22,-21,7,-11,7,1,-6,10,-23,1)
     shape(K,21,-11,43,-20,43,2,31,8,21,2)
     dot(L,-6,-3,7);dot(L,34,-4,6)
     facet(K,8,18,14,6,21,18)
     for(let j=0;j<3;j++)box(K,-2+j*14,29,6,16)
     if(i===0){
      shape(G,-30,-36,-38,-73,-9,-54,5,-85,23,-56,46,-74,38,-36)
      diamond(J,6,-49,12)
     }
    })
    return true
   case 'Wisp':{
    // A butterfly carries the light to the next constellation node.
    const q=parts.at(-2)
    if(q?.c&&u<.78){
     const a=atan2(q.c.y-q.b.y,q.c.x-q.b.x),len=abs(cos(27*u))*14+17
     at(q.c.x,q.c.y,a,()=>{
      pair(j=>{
       shape(M,-5,0,9,j*len,23,j*(len+10),21,j*7,12,0)
       shape(F,-6,0,-15,j*len,-29,j*(len-9),-18,0)
      })
      line(K,7,-14,0,18,0)
     })
    }
    break
   }
   case 'Ember':{
    // Molten feathers detach from the outermost pair of wing tips.
    for(const index of [11,47]){
     const q=parts[index]
     if(!q)continue
     each(5,j=>{
      const a=(u*3.7+j*.2)%1
      at(q.c.x+(index===11?1:-1)*a*122,q.c.y+a*170,.6*sin(21*u+j),()=>{
       fade(1-a,()=>facet(j%2?R:G,-9,-22,6,-9,0,22,-8,5))
      })
     })
    }
    break
   }
   case 'Anchor':{
    // The anchor's descent dimples the surface before the hull hits it.
    const surface=840*clamp(4*u)
    each(3,i=>{
     const a=(i/3+u*4)%1
     at(450,surface+17,0,()=>{
      c.scale(1,.25)
      fade(1-a,()=>ring(B,0,0,65+160*a,18))
     })
    })
    if(u>.51)pair(j=>each(5,i=>{
     const a=(u*2.14+i*.21)%1
     fade(1-a,()=>dot(i%2?C:B,450+j*(118+301*a),842-(92+i*47)*4*a*(1-a),11*(1-a)+6))
    }))
    break
   }
   case 'Pack':
    for(const q of parts)at(q.b.x,q.b.y,q.angle,()=>{
     pair(j=>fade(.58,()=>line(C,7,-52,33*j,-111,53*j,-172,(50+8*sin(27*u))*j)))
    })
    break
   case 'Knuckle':
    for(const q of parts){
     trace(q,174,-29,R,12);trace(q,94,19,G,9)
    }
    break
   case 'Foil':
    for(const q of parts)if(q.type)at(q.b.x,q.b.y,q.angle,()=>{
     // Only the leading edge throws a glint. Keep the hand-drawn hilt.
     flare(G,0,0,63+8*cos(25*u));flare(W,0,0,42)
    })
    break
   case 'Scope':
    if(u<.64)pair(j=>{
     line(R,5,x+j*80,y,x+j*900,y)
     line(R,5,x,y+j*80,x,y+j*900)
    })
    break
   case 'Dusk':{
    // A crescent moon sweeps the width of its existing light column.
    const ray=parts[1],moon=parts[0]
    if(!ray||!moon)break
    const r=ray.r
    axis(ray,d=>{
     line(K,2*r,0,0,d,0)
     line(V,1.87*r,0,0,d,0);line(B,1.51*r,0,0,d,0)
     line(C,1.27*r,0,0,d,0);line(W,.83*r,0,0,d,0)
     each(8,i=>{
      const a=(u*2+i*.125)%1,side=i%2?1:-1
      const y=side*r*(.64+.11*sin(i+u*19))
      line(W,8,max(0,d*a-65),y,d*a,y)
      if(i%3===0)flare(Y,d*a,y,26)
     })
    })
    const b=moon.b
    at(b.x,b.y,-.43+.55*u,()=>{
     dot(K,0,0,129);dot(V,0,0,119);dot(C,-6,0,111)
     dot(W,-7,-6,99);dot(V,28,-28,92);dot(K,36,-29,85)
     flare(Y,32,-33,39+11*sin(20*u))
     flare(W,7,10,13);flare(C,70,-5,17)
     ring(P,0,0,142,9,.4+5*u,1.75+5*u)
    })
    return true
   }
   case 'Nimbus':
    for(let i=9;i<parts.length;i+=10){
     const b=parts[i].c
     pair(j=>fade(.65,()=>line(G,8,b.x,b.y,b.x+32*j,b.y-20,b.x+44*j,b.y-16,b.x+75*j,b.y-44)))
    }
    break
   case 'Dealer':{
    // The cards unfurl edge-on and reveal a full house. Three corners
    // match the suits on the hand. Each card retains its active footprint.
    for(const [i,q] of parts.entries())at(q.b.x,q.b.y,q.angle+PI/2,()=>{
     c.scale(.76+.24*cos(22*u+i*.7),1)
     box(K,-61,-82,122,164);box(S,-54,-75,108,151);box(W,-54,-75,101,143)
     const suit=i%2?K:R
     pair(j=>{box(suit,j*40-6,j*57-6,12,12);box(suit,j*21-7,j*57-6,14,5)})
     for(const j of (i<3?[-1,0,1]:[-1,1])){
      at(i<3?j*14:0,j*29,0,()=>{
       if(i%2)facet(K,0,-18,-14,1,-10,8,-3,6,-7,13,7,13,3,6,10,8,14,1)
       else if(i===4)facet(R,0,-17,-16,0,0,17,16,0)
       else {dot(R,-6,-6,9);dot(R,6,-6,9);facet(R,-14,-3,0,15,14,-3)}
      })
     }
    })
    return true
   }
   case 'Grove':
    for(const [i,q] of parts.entries())if(i%3){
     const {b,c:d}=q
     if(hypot(d.x-b.x,d.y-b.y)<45)continue
     at(d.x,d.y,atan2(d.y-b.y,d.x-b.x),()=>{
      const g=29+10*sin(19*u+i)
      shape(J,-21,0,-5,-g,26,-g,12,-8,-6,4)
      line(L,6,-16,0,11,-g*.68)
     })
    }
    break
   case 'Poles':{
    // Shifting iron filings show polarity before the magnet casings turn.
    for(const q of parts)if(q.type==='block'){
     const a=(q.b.x-100)/700,j=q.color==='#ff607b'?1:-1
     const theta=atan2(j*331*PI*cos(PI*a)*mv,700)
     at(q.b.x,q.b.y,theta,()=>{
      const col=j>0?R:B
      fade(.38,()=>line(col,9,-94,0,-31,0))
      c.rotate(q.angle+PI*a)
      box(K,-31,-15,62,30);box(col,-25,-9,28,18);box(S,3,-9,22,18)
      box(W,-19,-7,39,5)
     })
    }else at(q.b.x,q.b.y,q.angle,()=>{
     ring(K,-12,0,57,51,PI/2,PI*1.5);ring(D,-12,0,57,36,PI/2,PI*1.5)
     ring(S,-12,0,62,9,2,4.3)
     pair(j=>{
      box(K,-18,j*57-26,102,52);box(j<0?R:B,-16,j*57-19,92,38)
      box(W,52,j*57-19,22,38);line(W,7,4,j*57,29,j*57)
      if(j<0)line(W,7,17,-69,17,-45)
      const pulse=abs(sin(14*u))
      line(j<0?O:C,7,89,j*57,101+21*pulse,j*43,102+10*pulse,j*48,118+16*pulse,j*39)
     })
    })
    return true
   }
   case 'Drift':
    for(const q of parts.slice(2))if(sin(8*PI*u)<-.4){
     const b=q.c
     fade(.7,()=>line(C,12,b.x,b.y+12,b.x-68*(z.dir||1),b.y+7))
    }
    break
   case 'Zip':{
    // Keep the rim visible after the jaws meet. The teeth sweep across
    // the disc, then latch with a gold shock on the hinge.
    const q=clamp((u-.32)*3.7),r=parts[0].r,lit=parts[0].live
    at(x,y,0,()=>{
     fade(lit?.2:.1,()=>dot(lit?R:D,0,0,r-6))
     ring(K,0,0,r-12,22);ring(lit?R:S,0,0,r-12,11)
     radial(0,0,12,0,()=>{box(K,r-34,-13,30,26);box(G,r-28,-7,15,14)})
     planet(R,0,0,56);diamond(Y,0,0,35)
     pair(j=>at(j*(191-151*q),0,0,()=>{
      c.scale(-j,1)
      const h=132+68*q
      shape(D,-24,-h,7,-h-13,18,-h+16,18,h-16,7,h+13,-24,h,-35,h-37,-35,-h+37)
      box(lit?O:R,-20,-h+23,17,2*h-46)
      for(let k=-3;k<=3;k++){
       const b=(k+.25*j)*(h-18)/3.4
       shape(S,9,b-22,72,b,9,b+22)
       facet(W,16,b-15,68,b,16,b+1)
      }
      pair(s=>planet(G,-5,s*(h-5),21))
     }))
     if(lit)each(5,i=>{
      const f=(u*5+i*.2)%1
      fade(1-f,()=>flare(G,65*sin(i*67)*f,(i-2)*80,43*(1-f)+12))
     })
    })
    return true
   }
   case 'Hiss':{
    // A pale belly follows the spine. The segmented outer scales leave
    // small clean gaps where the hit circles separate on wide turns.
    for(let i=parts.length-1;i>0;i--){
     const q=parts[i]
     at(q.b.x,q.b.y,q.angle,()=>{
      const r=q.r
      shape(J,-r,0,-20,-26,8,-31,r,-7,r,13,10,30,-18,26)
      facet(L,-20,-19,5,-25,26,-6,16,10,3,-4,-13,-6)
      facet(Y,-18,17,0,22,23,9,20,20,6,26,-14,23)
      if(i%3===0)diamond(K,1,0,12)
     })
    }
    const h=parts[0]
    at(h.b.x,h.b.y,h.angle,()=>{
     const reach=28+14*sin(u*39)
     pair(j=>line(R,7,26,0,55+reach,0,72+reach,11*j))
     shape(J,-56,-26,-28,-51,18,-54,57,-22,57,21,18,54,-28,51,-56,26,-39,0)
     facet(L,-47,-19,-19,-43,18,-45,45,-24,48,18,22,25,-19,19)
     pair(j=>{
      dot(K,18,26*j,17);dot(G,18,26*j,11)
      line(K,6,23,j*25,13,j*29)
      facet(W,48,j*22,67,j*13,41,j*12)
     })
     diamond(J,-19,0,16);dot(K,46,0,5)
    })
    return true
   }
   case 'Tilt':{
    const q=parts[0],score=q.angle
    const bumpers=[[120,237],[756,506],[121,661],[780,156],[450,450]]
    for(const [i,[bx,by]] of bumpers.entries()){
     const lit=i<score/100,target=i===score/100
     if(target)ring(O,bx,by,65+10*sin(23*u),9)
     radial(bx,by,8,t*.4,()=>box(K,41,-8,18,16))
     planet(lit?G:D,bx,by,51);dot(K,bx,by,34)
     flare(lit?Y:C,bx,by,27)
    }
    if(q.live){
     const r=q.r
     fade(.16,()=>dot(Y,q.b.x,q.b.y,r))
     for(const [w,col] of [[29,K],[17,G],[6,Y]])ring(col,q.b.x,q.b.y,r,w)
     radial(q.b.x,q.b.y,12,u*3,()=>diamond(G,r,0,18))
    }
    // Preserve the table score in a small seven-segment display.
    const bx=450,by=score===500?268:87
    const segs=['abcdef','bc','abdeg','abcdg','bcfg','acdfg']
    box(K,bx-78,by-42,156,84)
    for(const [i,digit] of String(score).padStart(3,'0').split('').entries()){
     const x=bx+(i-1)*46
     const leds=segs[Number(digit)]
     for(const [j,coords] of [[-14,-28,14,-28],[14,-28,14,0],[14,0,14,28],[-14,28,14,28],[-14,28,-14,0],[-14,0,-14,-28],[-14,0,14,0]].entries()){
      const [x1,y1,x2,y2]=coords
      line(leds.includes('abcdefg'[j])?(score===500?Y:G):D,7,x+x1,by+y1,x+x2,by+y2)
     }
    }
    const b=q.b
    planet(S,b.x,b.y,48)
    ring(D,b.x,b.y,32,11,.1,2.29);ring(W,b.x,b.y,31,8,3.4,4.9)
    flare(W,b.x-13,b.y-13,15)
    return true
   }
   case 'Slice':
    for(const q of parts)if(hypot(q.b.x-q.c.x,q.b.y-q.c.y)>400)axis(q,d=>{
     const g=((u*3)%1)*(d-80)+50
     pair(j=>facet(C,g-36,j*16,g,j*39,g+17,j*16))
    })
    break
   case 'Doodle':
    for(const q of parts)if(q.pen)each(4,i=>{
     const a=i*tau/4+u*7
     dot(q.color,q.c.x+35*cos(a),q.c.y+35*sin(a),7)
    })
    break
   case 'Brine':{
    // The three separate barbs end exactly where their capsules end.
    for(const [i,q] of parts.entries())axis(q,d=>{
     if(i===0){
      pair(j=>{
       line(K,29,d-262,0,d-234,96*j,d-217,108*j)
       line(G,16,d-262,0,d-234,96*j,d-217,108*j)
      })
     }
     line(K,i?42:49,0,0,d-39,0)
     line(i?G:B,i?29:37,0,0,d-32,0)
     line(i?Y:C,11,0,-7,d-26,-7)
     if(!i){
      for(let k=20;k<204;k+=47)line(G,14,k+13,-16,k,16)
      diamond(G,d-229,0,52);diamond(B,d-229,0,34)
      diamond(M,d-229,0,23);flare(W,d-235,-8,17)
     }
     shape(G,d-94,-34,d-40,-30,d+19,0,d-40,30,d-94,34,d-71,0)
     facet(Y,d-82,-26,d-43,-24,d+11,0,d-65,0)
     facet(O,d-66,6,d+6,0,d-42,19,d-81,28)
     pair(j=>each(3,k=>{
      const f=(u*3+k/3)%1
      fade(1-f,()=>ring(C,d-97-161*f,41*j+9*sin(u*18+k),6+8*f,6))
     }))
    })
    return true
   }
   case 'Mason':
    for(const q of parts)if(q.b.y===825){
     const sign=q.b.x>450?1:-1
     each(3,j=>dot(H,q.b.x+sign*(90+j*44),884-42*abs(sin(j+29*u)),12-3*j))
    }
    break
   case 'Butter':
    // The stack lands in order, with the syrup flowing down its sides.
    for(const [i,q] of parts.entries())if(q.b.x===450&&u>.66+i*.045)
     pair(j=>line(H,13,q.b.x+58*j,q.b.y,q.b.x+56*j,q.b.y+58))
    break
   case 'Vortex':{
    const {b,r}=parts[0]
    at(b.x,b.y,0,()=>{
     c.scale(r/100,r/100)
     // Three countershaded spiral arms feed an open, high-contrast eye.
     radial(0,0,3,-u*6,()=>{
      const pts=[]
      each(19,i=>{
       const radius=20+i*4.5,a=i*.159
       pts.push(radius*cos(a),radius*sin(a))
      })
      line(K,34,...pts);line(V,25,...pts)
      line(P,12,...pts.slice(6));line(F,6,...pts.slice(24))
      const a=(u*4)%1,d=104+35*(1-a)
      fade(.71,()=>box(V,d*cos(a*2)-6,d*sin(a*2)-6,12,12))
     })
     dot(K,0,0,31);ring(M,0,0,27,6,5*u,5*u+PI)
    })
    return true
   }
   case 'Inky':
    for(const {b,r,angle:i} of parts)at(b.x,b.y,0,()=>{
     const splash=clamp((b.y-745)/43)
     // A wet nib sheds a long drop before the blot spreads along the floor.
     if(splash<1)shape(V,-r*.68,-r*.48,0,-r*(1.59+.16*sin(15*u+i)),r*.68,-r*.48)
     if(splash>0)pair(j=>{
      const a=(u*2.4+.15*i)%1
      facet(V,0,0,j*(r+31*splash),-r*.71,j*r,-16,j*(r+29*splash),r*.5,0,r*.7)
      fade((1-a)*splash,()=>dot(K,j*(r+65*a),-r-72*sin(a*PI),10))
     })
     dot(K,0,0,r)
     ring(P,0,0,r*.79,8,1.1,2.8)
     dot(W,-.31*r,-.44*r,.16*r)
     dot(V,.37*r,.28*r,.1*r)
    })
    return true
   case 'Pip':
    for(const [i,q] of parts.entries())if(!z.picked?.has(i)&&q.b.y>759){
     pair(j=>at(q.b.x+j*61,874-12*sin(27*u),j*.44,()=>shape(L,-14,0,2,-9,21,0,-5,9)))
    }
    break
   case 'Buzz':{
    // Stingers face inward along the six live corners. Keep the center clear.
    for(const q of parts)if(!q.type)axis(q,d=>{
     line(K,27,0,0,d,0);line(G,17,0,0,d,0);line(Y,5,0,-4,d,-4)
     diamond(O,d*.5,0,15)
    })
    for(const [i,q] of parts.entries())if(q.type)at(q.b.x,q.b.y,q.angle,()=>{
     const wing=25+10*sin(32*u+i)
     pair(j=>shape(C,-32,0,-53,wing*j,-29,(wing+17)*j,1,25*j,4,0))
     shape(G,-52,-3,-26,-28,12,-28,39,-15,63,0,39,16,12,27,-24,27)
     box(K,-21,-26,12,52);box(K,3,-25,10,50)
     planet(K,30,0,19);dot(W,34,-7,7)
    })
    return true
   }
   case 'Chime':{
    for(const [i,q] of parts.entries())if(q.type){
     const {x,y}=q.b
     line(K,9,z.peal?x+150*sin(q.angle):x,0,x,y)
     at(x,y,z.peal?q.angle:.27*sin(12*u+i),()=>{
      planet(H,0,-52,19)
      line(K,11,0,0,24*sin(u*21+i),52)
      planet(R,24*sin(u*21+i),54,15)
      shape(G,-66,41,-44,11,-32,-29,-11,-50,11,-50,32,-29,44,11,66,41)
      facet(Y,-44,17,-27,-23,-9,-41,-12,16)
      facet(O,8,-41,25,-27,40,23,16,21)
      shape(G,-64,21,64,21,68,43,-68,43)
      line(Y,7,-53,29,50,29)
      diamond(H,2,-2,15)
     })
    }else{
     if(!parts[i-1]?.type)continue
     const row=parts.slice(i,i+32)
     partPath(row,K,27);partPath(row,G,18);partPath(row,Y,7)
     if(z.peal)continue
     for(let j=4;j<32;j+=8){
      const b=row[j].b
      line(K,9,b.x,b.y,b.x,b.y+22)
      planet(G,b.x,b.y+25,10)
     }
    }
    return true
   }
   case 'Doze':{
    const arc=parts.slice(0,32)
    partPath(arc,K,23);partPath(arc,V,15)
    for(let i=2;i<32;i+=4){
     const b=arc[i].b
     flare(Y,b.x,b.y,16+6*sin(i+18*u))
    }
    dot(G,450,94,48);dot(V,469,78,38);flare(Y,466,74,19)
    for(const [i,q] of parts.slice(32).entries())at(q.b.x,q.b.y,0,()=>{
     const kick=16*sin(u*32+i)
     pair(j=>line(K,12,j*22,8,j*(31+kick),65))
     each(2,k=>radial(0,0,8,0,()=>dot(k?W:K,34,0,k?22:28)))
     dot(W,0,0,42)
     dot(K,31,-4,31);dot(V,14,-22,15)
     ring(K,14,-22,9,5,0,4)
     line(W,6,33,-7,38,-3,46,-8)
     if(q.b.y>600){
      const a=(u*4+i/6)%1
      fade(1-a,()=>ring(V,-65-42*a,-17-35*a,10+15*a,6))
     }
    })
    return true
   }
   case 'Toad':
    for(const q of parts)if(q.type==='lily')at(q.b.x,q.b.y,0,()=>{
     c.scale(1,.7)
     const g=(u*4+q.b.x*.003)%1
     fade(1-g,()=>ring(C,0,0,76+43*g,9))
     shape(J,-62,-14,-32,-60,28,-57,65,-22,18,0,65,20,32,59,-28,61,-65,17)
     for(const a of [-2.8,-1.9,1.6,2.9])line(L,7,-7,0,47*cos(a),47*sin(a))
     radial(-19,-25,5,u,()=>dot(F,19,0,14));dot(Y,-19,-25,12)
    })
    for(const q of parts)if(q.type==='weapon')at(q.b.x,q.b.y,0,()=>{
     pair(j=>{
      line(K,20,-26,24,-53,7+22*j,-63,45*j)
      line(J,9,-26,24,-53,7+22*j,-63,45*j)
     })
     shape(L,-54,-9,-23,-36,23,-36,61,-7,46,35,9,49,-36,37)
     facet(Y,-32,28,8,41,41,27,19,15,-21,13)
     pair(j=>{planet(W,30*j,-32,25);dot(K,30*j+5,-28,12)})
     line(K,7,-27,7,0,14,26,8)
    })
    return true
   case 'Bobber':{
    // The catch hangs from crossed rigging. Its tail pulls against the lift.
    const end=parts.at(-1),left=parts[0].c,right=parts[2].c
    for(const q of parts)if(!q.type)axis(q,d=>{
     line(K,q.r*2,0,0,d,0)
     line(q.r>10?G:S,q.r,0,0,d,0)
    })
    const mid=(left.x+right.x)/2
    for(const b of [left,right])planet(O,b.x,b.y,17)
    fade(.5,()=>{
     for(let i=1;i<5;i++){
      const f=i/5
      pair(j=>line(B,5,mid+(left.x-mid)*j*f,left.y,mid+(right.x-mid)*j*f,end.b.y-105*f))
     }
    })
    at(end.b.x,end.b.y,sin(30*u)*.19,()=>{
     const flap=14*cos(u*29)
     shape(O,-36,-6,-75,-40+flap,-65,flap,-75,40+flap,-36,6)
     shape(R,-32,-14,-21,-53,14,-31,22,-12)
     shape(O,-50,0,-25,-30,13,-39,51,-19,68,5,32,37,-12,36,-39,21)
     facet(Y,-27,11,49,10,28,29,-10,30)
     pair(j=>line(W,9,-10+14*j,-20,-5+14*j,5))
     planet(W,35,-10,13);dot(K,39,-10,6)
     line(K,5,59,6,50,5)
    })
    return true
   }
   case 'Prism':{
    // White light enters from the left. The split starts at the actual
    // collision junction, with a pulse traveling along each wavelength.
    for(const q of parts)if(!q.type)axis(q,d=>{
     line(K,q.r*2+3,0,0,d,0)
     line(q.color,2*q.r-7,0,0,d,0)
     const a=(u*3)%1
     line(W,9,a*d,0,max(0,a*d-55),0)
    })
    at(374,450,0,()=>{
     shape(C,-95,63,-3,-95,93,63)
     facet(B,-85,57,0,11,82,57)
     facet(W,-74,43,-4,-77,-5,6)
     facet(P,6,-55,74,49,11,8)
     flare(Y,0,2,32+9*sin(u*39));flare(W,0,2,23)
    })
    return true
   }
   case 'Mist':
    // Two fronts advance from opposite edges. Only the solid crest hits.
    for(let j=0;j<2;j++){
     const row=parts.slice(44*j,44*j+44),dir=j?1:-1
     fade(.14,()=>facet(B,0,j*900,...row.flatMap(q=>[q.b.x,q.b.y]),900,row.at(-1).c.y,900,j*900))
     partPath(row,K,60);partPath(row,B,51);partPath(row,C,29)
     for(let i=1;i<44;i+=4){
      const b=row[i].b,g=(i*.1+3*u)%1
      dot(W,b.x,b.y-dir*10,15);dot(W,b.x+17,b.y-dir*10,10)
      dot(B,b.x+15*g,b.y-dir*(31+16*g),11-7*g)
     }
    }
    return true
   case 'Lucky':
    // Each seven lights its own marquee just as that reel locks.
    for(let i=0;i<3;i++){
     const head=parts[2*i],stem=parts[2*i+1],lit=u*2-i*.35>=1
     const cx=head.b.x+91,cy=head.b.y+128
     fade(.48,()=>pair(j=>{
      const x=cx+111*j,y=cy+150*j
      line(G,11,x,y-57*j,x,y,x-50*j,y)
     }))
     for(const [col,w] of [[K,59],[lit?O:R,45],[R,31]])
      line(col,w,head.b.x,head.b.y,head.c.x,head.c.y,stem.c.x,stem.c.y)
     for(const q of [head,stem])axis(q,d=>{
      for(let i=15;i<d-4;i+=41)dot((i+Math.floor(15*u))%2?Y:W,i,0,9)
     })
     if(lit)each(4,j=>{
      const a=(u*3+j*.25)%1
      const dx=cx+(j%2?1:-1)*(53+52*a)
      fade(1-a,()=>planet(G,dx,cy+137-138*sin(PI*a),16))
     })
    }
    return true
   case 'Crash':{
    // The two ram heads face one another. Keep horns upright on both sides.
    for(const q of parts)at(q.b.x,q.b.y,0,()=>{
     if(q.type==='block'){
      c.rotate(q.angle)
      shape(D,-18,-21,12,-23,25,-7,18,23,-19,18)
      facet(O,-14,-16,10,-17,18,-4,-4,9)
      return
     }
     c.scale(cos(q.angle),1)
     if(u<.5){line(O,11,-63,-20,-165,-20);line(S,8,-70,17,-129,17)}
     shape(O,-59,-18,-23,-60,25,-68,58,-28,82,17,61,47,39,45,27,70,-34,62,-66,37)
     facet(Y,8,39,54,39,37,48,22,61,-17,53)
     shape(K,18,-29,55,-14,26,0)
     dot(Y,35,-15,6);dot(K,68,16,5)
     ring(K,-24,-7,51,43,.55,5.89)
     ring(G,-24,-7,51,29,.55,5.89)
     ring(H,-25,-6,39,11,.59,5.4)
     for(let k=1;k<6;k++){
      const a=k*.9+.13
      line(O,7,-24+41*cos(a),-7+41*sin(a),-24+63*cos(a),-7+63*sin(a))
     }
     planet(G,-24,-7,24)
    })
    if(abs(u-.5)<.085)flare(Y,450,y,122*(1-abs(u-.5)/.085))
    return true
   }
   case 'Dune':
    at(450,450,u*PI,()=>{
     // The hourglass rails rotate with the live scarab orbit.
     pair(j=>{
      box(K,-291,j*338-26,582,52);box(G,-280,j*338-17,560,34)
      box(Y,-273,j*338-14,546,8)
      for(let i=-3;i<=3;i++)diamond(i%2?J:B,i*69,j*338,12)
      pair(k=>{
       line(K,31,0,0,k*268,j*338)
       line(H,18,0,0,k*268,j*338);line(Y,7,0,0,k*268,j*338)
      })
     })
     const g=clamp(u*1.8)
     fade(.37,()=>facet(G,-240*(1-g),-310*(1-g),240*(1-g),-310*(1-g),0,0))
     fade(.4,()=>facet(O,-232,310,0,310-174*g,232,310))
     line(G,7,0,0,0,285-143*g)
    })
    for(const q of parts)if(q.type)at(q.b.x,q.b.y,q.angle,()=>{
     radial(0,0,6,u,()=>line(K,6,12,0,29,0))
     planet(J,0,0,23);line(Y,6,0,-19,0,19)
    })
    return true
   case 'Fold':
    for(const [i,q] of parts.entries())at(q.b.x,q.b.y,0,()=>{
     c.scale(cos(q.angle),1)
     const h=25+33*abs(sin(18*u+i*.45))
     const hue=[B,R,J][i%3]
     // Alternating paper flocks fold along a contrasting valley crease.
     shape(W,-21,13,-50,-h,17,2)
     facet(S,-19,6,-38,-h*.68,3,1)
     shape(W,-58,-12,9,-1,34,-28,58,-10,36,-14,22,18,-17,14)
     shape(S,-27,-3,16,4,-3,h*.91)
     facet(hue,-22,1,7,7,-5,h*.65)
     dot(K,38,-18,4)
    })
    return true
  }
  return false
 }
 c.save()
 c.lineCap='round';c.lineJoin='round'
 let handled=true
 if(f<1)fade(.23+.54*f,warning)
 else{
  const k=clamp((z.end-n)/16)*(z.struck?.68+.32*clamp(1-(n-z.struck)/14):1)
  fade(k,()=>{handled=active()||follow()})
 }
 c.restore()
 return handled
}
