import {roster} from './roster.mjs'
const data=[
 ['Oath','#ff6074','#9d2046',254,79,'Execution','Last verdict','Carries an idle greatsword. Every eight seconds it locks a direction, then sweeps a lethal arc. It cuts shots. Escape behind the hilt.', 'steel',110],
 ['Rime','#7defff','#186ad7',1,44,'Frost step','Twin glaciers','One HP. Blinks away from danger and fires ice rays. Each crystal holds two dodges. Boss strikes drain extra charges. Catch Rime after the last blink.', 'ice',740],
 ['Sol','#ffae21','#e33812',410,108,'Sun dragon','Solar crown','Breathes a fan of fire. At half health the shell breaks, wings ignite and a second solar spiral turns in reverse and melts shots.', 'boom',82],
 ['Loom','#df93ff','#7830c3',345,71,'Silk spindle','Cathedral web','Traps shots in silk across your path. Its ultimate stitches a web between the walls, then pulls the threads together.', 'string',247],
 ['Reef','#2dffbb','#08788a',334,88,'Abyssal king','High tide','Calls a tide with a moving safe passage and returns shots. At high tide, a second set of jaws closes from the opposite wall.', 'horn',147]]
export const bosses=data.map(([name,c,dark,health,radius,rule,ultimate,detail,tone,f],i)=>{
 Object.defineProperty(roster,name,{value:{name,c,dark,health,radius,rule,ultimate,detail,tone,key:name,boss:true,mask:[[8,12,12,12,12,63,8,8],[24,90,60,255,255,60,90,24],[24,90,60,231,231,60,90,24],[153,90,60,126,126,60,90,153],[36,126,255,189,153,90,90,165]][i],j:150+i,score:[['s',f,0],['s',f*1.5,110]],cd:2}})
 return name
})
const {sin,cos,PI,hypot,atan2}=Math
const ray=(o,a,d)=>({x:o.x+d*cos(a),y:o.y+d*sin(a)})
export function bossStep(s,p,t,{emit,damage,seg,react,returnShot}){
 const n=s.n,angle=atan2(t.y-p.y,t.x-p.x),hot=p.hp<=p.maxHp/2
 if(p.name==='Sol'&&hot&&!p.phase){
  p.phase=2;p.readyAt=Math.min(p.readyAt,n+90);p.shield=n+78;emit(s,p,'molten');p.burst=n;p.spell=null;p.next=n+135
 }
 if(p.name==='Rime'&&hypot(t.x-p.x,t.y-p.y)<320){p.vx-=cos(angle)*22;p.vy-=sin(angle)*22}
 const ready=n>=p.readyAt&&!s.finale&&!s.balls.some(b=>b!==p&&b.spell?.ultimate)
 if(!p.spell&&(ready||p.name!=='Oath'&&n>=p.next)&&n>=p.stun&&n>=p.silence){
  const wind=ready?92:p.name==="Rime"?24:38,duration=ready?210:104
  const dir=p.y<450?1:-1,from={x:p.x,y:p.y}
  p.spell={from,angle,dir,origin:n,start:n+wind,end:n+wind+duration,ultimate:ready,lanes:[],hits:{},x:t.x,y:t.y,hot}
  p.cast=n;p.casts++;p.next=n+(p.name==='Rime'?180:hot&&p.name==='Sol'?180:258)
  if(ready){p.readyAt=n+960;p.ultimates++;p.next+=170}
  if(p.name==='Oath'&&t.spec.boss&&t.name!=='Oath'){
   // A rival can retreat behind the hilt only if there is room for its whole body.
   const limit=s.inset+Math.max(87,t.r)
   const fit=v=>Math.min(900-limit,Math.max(limit,v))
   const pivot={x:450+(p.x-450)*.82,y:450+(p.y-450)*.82}
   p.locked={...pivot,until:n+248}
   const slots=[0,.42,-.42,.92,-.92].map(turn=>{
    const pt=ray(pivot,angle+PI+turn,p.r+t.r+170)
    return {x:fit(pt.x),y:fit(pt.y)}
   })
   const score=q=>hypot(q.x-pivot.x,q.y-pivot.y)
   const escape=slots.find(q=>score(q)>p.r+Math.max(t.r+10,114))
   if(escape){
    t.counterstep={...escape,until:n+248}
    t.shield=n+109
    react(s,t,t,'FLANK','turn')
   }
  }
  emit(s,p,ready?'ultimate':'cast')
 }
 p.stat=({Oath:'LETHAL ARC',Sol:hot?'PHASE II':'PHASE I',Rime:p.blinks+' BLINKS',Reef:'TIDE '+p.casts,Loom:'WEAVE '+p.casts})[p.name]
 const z=p.spell
 if(!z)return
 if(p.locked?.until>=n){p.x+=(p.locked.x-p.x)*.09;p.y+=(p.locked.y-p.y)*.09;p.vx=0;p.vy=0}
 if(p.name==='Oath'&&n<z.start+154){
  p.vx*=.65;p.vy*=.65
 }
 if(n>z.end){p.spell=null;return}
 if(n===z.start)emit(s,p,z.ultimate?'releaseBoss':'unleash',p)
 const u=z.progress=Math.max(0,(n-z.start)/(z.end-z.start)),big=z.ultimate
 z.lanes=[]
 const line=(a,b,w,d,type,live=true)=>z.lanes.push({a,b,w,d,type,live:n>=z.start&&live})
 const beam=(a,dir,w,d,type,len=1320,live=true)=>line(a,ray(a,dir,len),w,d,type,live)
 if(p.name==='Oath'){
  const a=z.angle-1.96+3.92*Math.min(1,u*1.4)**1.6
  beam(p,a,57,t.hp,'sword',830,u<.72)
 }else if(p.name==='Rime'){
  for(const j of big?[-1,1]:[0]){
   const o=ray(z.from,z.angle+PI/2,j*108)
   beam(o,z.angle+j*(.52-u*1.04),big?45:19,big?23:16,'ice')
  }
 }else if(p.name==='Sol'){
  const count=big?hot?8:5:hot?5:3
  for(let j=0;j<count;j++){
   const a=z.angle+(big?j*2*PI/count+u*(hot&&j%2?-2:2):.32*(j-(count-1)/2)+.5*u-.25)
   beam(p,a,big?28:19,big?16:11,'flame',big?985:610)
  }
 }else if(p.name==='Loom'){
  for(let i=0;i<(big?6:2);i++){
   const a=i*PI/(big?6:2)+(big?u:0)
   const o=big?ray({x:450,y:450},a+PI/2,(i%2?-1:1)*330*(1-u)):{x:z.x,y:z.y}
   line(ray(o,a,-880),ray(o,a,880),big?13:8,big?18:10,'silk',big||u<.45)
  }
 }else{
  for(const j of big?[1,-1]:[1]){
   const y=450+z.dir*j*(u*1080-540),gap=450+225*sin(z.origin*.01+u*3)
   for(const x of [0,900])line({x,y},{x:gap+(x?1:-1)*120,y},42,big?24:14,'jaw')
  }
 }
 // Projectiles touch the same moving edges as fighters. A shot can react only once per spell.
 for(const m of s.shots){
  if(m.p.team===p.team||m.turned||m.dead||m.frozen>n||m.bossTouch===z.origin)continue
  const lane=z.lanes.find(l=>l.live&&seg(m,l.a,l.b)<l.w+m.r)
  if(!lane)continue
  m.bossTouch=z.origin
  if(p.name==='Oath'){m.dead=true;react(s,p,m,'CLEAVE')}
  if(p.name==='Reef')returnShot(s,p,m,'UNDERTOW')
  if(p.name==='Loom'){
   m.frozen=n+75;m.end+=75;react(s,p,m,'COCOON','arc',p)
   m.webbed=m.frozen
  }
  if(p.name==='Rime'){m.frozen=n+51;m.end+=51;m.frosted=m.frozen;react(s,p,m,'FROZEN','arc',p)}
  if(p.name==='Sol'&&p.phase){m.dead=true;react(s,p,m,'MELT')}
 }
 for(const t of s.balls)if(t.hp&&t.team!==p.team)
 for(const l of z.lanes)if(l.live&&seg(t,l.a,l.b)<l.w+t.r&&!(z.hits[t.i]>n)){
  z.hits[t.i]=n+(l.type==='sword'?240:big?62:150)
  if(l.type==='jaw'&&t.name==='Loom'&&t.spell?.ultimate&&t.spell?.lanes.some(l=>l.live)){
   react(s,t,t,'SILK RAFT','arc',p);continue
  }
  if(l.type==='jaw'){t.vy=l.a.y<450?920:-920;t.dash=n+21}
  if(l.type==='silk'&&big){t.vx+=(450-t.x)*1.7;t.vy+=(450-t.y)*1.7}
  if(l.type==='ice'&&t.name==='Sol'&&t.phase){react(s,t,t,'THAW');t.slow=0}
  damage(s,p,t,l.d,l.type==='ice'&&!(t.name==='Sol'&&t.phase)?'ice':l.type==='silk'?'web':l.type==='sword'?'verdict':'',l.a)
  emit(s,p,'resolve',t)
 }
}

// Draw the same segments used for collision, including the warning interval.
export function bossArt(c,p,n,body,x,y,r,plain){
 const col=p.c,dark=p.spec.dark,ink='#121127',gold='#ffe572',white='#fffdf3',time=n/120
 function at(x,y,a,fn){c.save();c.translate(x,y);c.rotate(a);fn();c.restore()}
 function poly(points,color,edge=ink,w=4){
  c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.closePath();c.fillStyle=color;c.fill();if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
 }
 function dot(x,y,r,col,b=ink,w=4){
  c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=col;c.fill();if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke()}
 }
 function bar(a,b,d,e,w,col){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke()}
 function sword(len,w){
  poly([-60,-10,30,-10,30,10,-60,10],dark)
  poly([26,-w,len-95,-w,len+12,0,len-95,w,26,w],'#e6dafa',ink,9)
  poly([32,0,len,0,len-94,w-8,32,w-8],'#8c7ad4',null)
  poly([46,-w*.46,len-120,-w*.46,len-40,0,len-120,w*.46,46,w*.46],ink)
  for(let j=65;j<len-102;j+=47)poly([j,-12,j+24,0,j,12,j-10,0],col,null)
  poly([4,-w-54,49,-w-20,29,-w+5,29,w-5,49,w+20,4,w+54,-8,w-9,-8,-w+9],gold)
  dot(16,0,19,col)
 }
 function dragon(fire){
  const base=fire?'#ff6a20':'#23a8ef',hi=fire?gold:'#c5fcff'
  poly([-94,-67,-12,-40,-47,-90,45,-37,78,-12,55,11,9,3,-21,38,-76,15,-43,-17],base)
  poly([-68,-52,4,-28,40,-5,-5,-12],hi)
  poly([-30,14,66,33,30,52,-58,33],base)
  for(let j=0;j<3;j++)poly([19+j*15,2,31+j*15,4,23+j*15,18],white,ink,2)
  dot(14,-18,9,white);dot(18,-18,4,ink,null)
 }
 const z=p.spell
 if(!body){
  if(p.shatter&&n-p.shatter.n<53){
   const u=(n-p.shatter.n)/53
   at(p.shatter.x,p.shatter.y,0,()=>{
    c.globalAlpha*=1-u
    for(let i=0;i<12;i++)at(0,0,i*PI/6,()=>{
     const b=28+u*(113+28*sin(i*9))
     poly([b,-8,b+34,0,b,8,b-13,0],white,dark,3)
    })
   })
  }
  if(!z)return
  for(const l of z.lanes){
   const {a,b,w,type}=l,len=hypot(b.x-a.x,b.y-a.y)
   at(a.x,a.y,atan2(b.y-a.y,b.x-a.x),()=>{
    if(!l.live){
     if(n>=z.start)return
     c.globalAlpha=.28;bar(0,0,len,0,2*w,col);c.globalAlpha=.85
     c.setLineDash([21,19]);bar(0,0,len,0,6,dark);c.setLineDash([])
     if(type==='sword'){
      c.beginPath();c.moveTo(0,0);c.arc(0,0,len,0,3.92);c.closePath();c.fillStyle='#ff334545';c.fill()
      sword(320+510*(n-z.origin)/92,w)
     }
     return
    }
    if(type==='sword'){
     for(let i=1;i<=3;i++){
      c.save();c.globalAlpha=.13*(4-i);c.rotate(-i*.13);sword(len,w);c.restore()
     }
     c.beginPath();c.moveTo(0,0);c.arc(0,0,len,-Math.min(.95,4*z.progress),0);c.fillStyle='#fa2958a0';c.fill();sword(len,w)
    }else if(type==='jaw'){
     const flip=l.b.x<l.a.x?-1:1
     c.scale(1,flip*(l.a.y<450?1:-1))
     const wave=[0,-10]
     for(let k=0;k<len;k+=14)wave.push(k,-39-9*sin(k*.056+time*14))
     poly([...wave,len,-44,len,2,0,2],'#39daca',ink,4)
     bar(0,0,len,0,50,ink);bar(0,0,len,0,41,dark)
     for(let k=0;k<len;k+=32){
      dot(k,-41-9*sin(k*.056+time*14),10,white,null)
      dot(k,-64-14*sin(time*7+k),5,col,null)
     }
     for(let j=0;j<len-23;j+=33)poly([j,12,j+14,54+9*sin(time*14+j),j+31,12],white)
     for(let j=0;j<len;j+=52)dot(j,8,10,col)
    }else if(type==='silk'){
     bar(0,0,len,0,w*2,ink);bar(0,0,len,0,w*1.25,col)
     for(const dir of [-1,1])for(let k=0;k<len;k+=84){
      const h=dir*(13+8*sin(time*17+k))
      bar(k,0,k+42,h,3,'#ffcafa');bar(k+42,h,k+84,0,3,'#ffcafa')
     }
     for(let j=(n*4)%85;j<len;j+=85)poly([j-13,0,j,-13,j+13,0,j,13],white,dark,2)
    }else{
     const fire=type==='flame'
     bar(0,0,len,0,w*2+6,dark);bar(0,0,len,0,w*1.8,fire?gold:col)
     for(let j=n*12%63;j<len;j+=63){
      let h=w*(.84+.48*sin(j+n))
      poly([j-28,0,j-42,-h,j+72,0,j-57,h],fire?'#ffbd13':'#a0faff',null)
     }
     bar(0,0,len,0,w*.6,white)
     if(!fire&&!z.ultimate){dot(0,0,33,col,dark);poly([-18,0,0,-42,18,0,0,42],white,dark,3)}
     if(!fire&&z.ultimate){
      for(let i=8;i>0;i--){
       const h=sin(time*11+i*.58)*21
       dot(-i*19,h,37-i*2,col,dark,5)
       poly([-i*19-12,h-24,-i*19-19,h-50,-i*19+12,h-23],white,dark,3)
      }
      dragon(false)
     }
     if(fire&&z.ultimate)at(166,0,0,()=>{c.scale(.62,.62);dragon(true)})
    }
   })
  }
  return
 }
 at(x,y,0,()=>{
  c.scale(r/76,r/76)
  if(p.name==='Oath'&&(!z||n>z.start+151))at(0,0,Math.atan2(450-y,450-x)+.2*sin(time*3),()=>{
   c.translate(85,0);sword(306,33)
   const progress=1-Math.max(0,p.readyAt-n)/960
   for(let k=0;k<6;k++)dot(45+k*31,0,9,progress>(k+1)/7?white:dark,ink,2)
  })
  if(p.name==='Sol'){
   for(let k=14;k>=0;k--){
    const w=32-1.6*k,h=59+8*k,v=sin(k*.34-time*5)*k*6
    dot(v,h,w,dark,ink,3);dot(v,h-4,w*.72,gold,null)
    if(k%2===0)poly([v-w,h,v-w*1.5,h+16,v-w*.43,h+4],white,ink,2)
   }
   if(p.phase){
    for(let j=0;j<12;j++)at(0,0,time*2+j*PI/6,()=>poly([103,0,129,-8,156+13*sin(j+time*12),0,129,8],gold,dark,2))
    if(n-p.burst<88){
     c.save();c.globalAlpha=1-(n-p.burst)/88;dot(0,0,80+(n-p.burst)*5,'#ffbe3344',gold,14);c.restore()
    }
   }
   for(let i=0;i<18;i++)at(0,0,i*PI/9+time*.4,()=>poly([56,-24,104+13*sin(i+time*8),0,56,24],i%2?gold:dark,null))
   for(const side of [1,-1])at(0,0,side*sin(time*5)*.24,()=>{
    c.scale(side,p.phase?1.35:.82)
    poly([41,16,98,-76,177,-112,151,-51,186,-46,123,-11,147,8,63,45],dark)
    poly([60,19,126,-55,100,-14,142,-32,78,31],gold,null)
    bar(66,10,161,-95,5,gold);bar(78,15,141,-35,4,ink);bar(73,31,126,8,5,ink)
   })
  }
  if(p.name==='Rime')for(let i=0;i<Math.ceil(p.blinks/2);i++)at(0,0,time+i*PI/5.5,()=>poly([78,0,112,-15,140,0,112,15],i*2+1<p.blinks?white:col,dark,5))
  if(p.name==='Loom'||p.name==='Reef')for(let i=0;i<8;i++)at(0,0,i*PI/4+time*.32,()=>{
   const h=38+18*sin(time*5+i)
   if(p.name==='Loom'){
    const bend=122+12*cos(time*6+i),reach=136+18*sin(time*6+i)
    poly([42,-17,bend,-46,reach,h+31,bend-17,-12,42,18],ink)
    bar(57,-5,bend-10,-29,13,dark);dot(bend-9,-27,12,col)
    bar(bend-6,-15,reach-6,h-5,5,'#ec76ff')
   }
   else for(let j=13;j>=0;j--){
    const a=58+8*j,b=h*sin(time*4+j*.42)-Math.max(0,j-9)**2*1.4
    dot(a,b,21-j,dark,ink,2)
    dot(a,b-6,13-j*.65,col,null)
    if(j%3===1)dot(a,b+7,6,gold,ink,2)
   }
  })
  dot(0,0,76,dark,ink,8);dot(0,-6,66,p.phase?'#ff4527':col,null)
  if(p.name==='Sol')for(let i of [-1,1])at(0,0,0,()=>{
   c.scale(i,1);poly([24,-57,95,-105,74,-55,46,-35],p.phase?white:gold)
  })
  // Distinct silhouettes survive plain mode. The face area stays free for HP.
  if(p.name==='Oath'){
   for(const d of [-1,1])at(0,0,0,()=>{
    c.scale(d,1)
    poly([4,-52,18,-92,48,-75,91,-94,78,-50,104,-33,69,-12,66,37,45,59,54,-8], '#413458')
    poly([18,-71,96,-113,74,-68,52,-51],gold)
    poly([38,-47,88,-62,60,-30],white)
    poly([64,-4,110,-18,136,20,103,18,80,52,57,30],dark)
    poly([73,2,105,-8,118,9,87,10],gold,null)
    for(let j=0;j<3;j++)bar(72+j*8,13,63+j*9,33,4,ink)
   })
   poly([-65,-44,-38,-81,0,-95,38,-81,65,-44,0,-26], '#292642')
   poly([-35,-61,0,-92,35,-61,0,-37],gold)
   poly([-15,-64,0,-78,15,-64,0,-48],col)
   if(!plain){
    poly([-65,-27,0,-9,65,-27,52,7,0,18,-52,7],ink)
    for(let d of [-1,1])bar(12*d,2,43*d,-9,7,'#fff6ca')
    poly([-47,20,0,33,47,20,36,65,0,84,-36,65],'#353550')
    for(let j=-2;j<3;j++)bar(j*12,39,j*12,62-Math.abs(j)*5,5,gold)
   }
  }else if(p.name==='Rime'){
   for(const d of [-1,1])at(0,0,0,()=>{
    c.scale(d,1)
    for(let k=0;k<3;k++)at(47,18,-.29+k*.43+.12*sin(time*5),()=>{
     poly([0,-29,83,-36,35,4,6,14],white,dark)
     poly([7,-13,61,-28,30,0],col,null)
    })
    poly([12,-52,32,-102,64,-136,46,-77,62,-61,44,-41],white,dark)
   })
   poly([0,-114,20,-65,0,-38,-20,-65],dark)
   poly([0,-100,9,-66,0,-51,-9,-66],white,null)
   if(!plain){
    for(let i of [-1,1]){dot(29*i,-7,19,ink);dot(28*i,-13,9,white,null);bar(i*18,20,i*34,27,6,dark)}
    poly([-12,27,0,47,12,27],white)
   }
  }else if(p.name==='Loom'){
   for(let j=0;j<5;j++){
    const a=(j-2)*.47
    at(0,0,a,()=>{dot(0,-60,15,ink);dot(0,-63,8,j===2?gold:'#ff65c4',null)})
   }
   for(let i of [-1,1])at(0,0,i*(.1+.1*sin(8*time)),()=>{
    c.scale(i,1);poly([33,34,65,23,72,62,29,99,43,56],white)
    if(!plain){dot(26,-3,23,ink);dot(22,-9,11,'#ff2f87',null);dot(20,-14,5,white,null)}
   })
   if(!plain)poly([-23,33,0,43,23,33,0,60],dark)
  }else if(p.name==='Reef'){
   for(const side of [-1,1])at(0,0,0,()=>{
    c.scale(side,1)
    poly([48,-44,107,-74,95,-35,115,-36,83,10,47,28],dark)
    for(let k=0;k<3;k++)bar(64,-26+k*14,89,-45+k*13,5,col)
    if(!plain){dot(29,-15,18,ink);dot(25,-18,9,gold,null)}
   })
   poly([-56,-44,-76,-108,-24,-79,0,-124,24,-79,76,-108,56,-44],gold)
   dot(0,-71,15,dark);dot(0,-73,8,white,null)
   if(!plain){
    poly([-59,8,0,25,59,8,34,56,0,69,-34,56],ink)
    for(let j=-2;j<=2;j++)poly([j*17-8,26-Math.abs(j)*5,j*17+8,26-Math.abs(j)*5,j*17,49-Math.abs(j)*4],white,null)
   }
  }
  if(!plain&&p.name==='Sol'){
   for(let i of [-1,1])at(0,0,0,()=>{
    c.scale(i,1);poly([6,-6,62,-32,41,6,12,12],white);bar(26,-8,28,3,8,ink)
    poly([5,-13,14,-37,78,-49,46,-27,83,-30,45,-17,30,-22],p.phase?white:gold,ink,3)
    poly([42,9,79,-4,59,27,81,22,44,51,30,36],p.phase?gold:dark)
    for(let j=0;j<4;j++)dot(12+11*j,-50-6*sin(j),4,gold,null)
   })
   const open=z&&n>=z.start?13+6*sin(time*29):0
   poly([-40,23,40,23,29,49+open,0,62+open,-29,49+open],ink)
   poly([-37,14,-15,3,15,3,37,14,35,30,0,37,-35,30],gold)
   for(let i of [-1,1]){
    poly([i*15,31,i*31,28,i*23,51],white,ink,2)
    dot(i*14,20,5,ink,null)
    for(let j=0;j<12;j++){
     const wx=34+j*7,wy=24+sin(j*.57+time*6)*j*1.9
     bar(i*wx,wy,i*(wx+8),24+sin((j+1)*.57+time*6)*(j+1)*1.9,6-j*.26,gold)
    }
   }
   if(open)dot(0,42+open*.5,open*.52,white,gold,3)
  }
 })
}
