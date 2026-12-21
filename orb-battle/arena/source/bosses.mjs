import {roster} from './roster.mjs'
const data=[
 ['Oath','#ff6074','#9d2046',254,79,'Execution','Last verdict','Carries an idle greatsword. Every eight seconds it locks a direction, then sweeps a lethal arc. Escape behind the hilt.', 'steel',110],
 ['Rime','#7defff','#186ad7',1,44,'Frost step','Twin glaciers','One HP. Blinks away from danger and fires ice rays. Each crystal holds two dodges. Catch Rime after the last blink.', 'ice',740],
 ['Sol','#ffae21','#e33812',410,108,'Sun dragon','Solar crown','Breathes a fan of fire. At half health the shell breaks, wings ignite and a second solar spiral turns in reverse.', 'boom',82],
 ['Loom','#df93ff','#7830c3',345,71,'Silk spindle','Cathedral web','Pins silk across your path. Its ultimate stitches a web between the walls, then pulls the threads together.', 'string',247],
 ['Reef','#2dffbb','#08788a',334,88,'Abyssal king','High tide','Calls a tide with a moving safe passage. At high tide, a second set of jaws closes from the opposite wall.', 'horn',147]]
export const bosses=data.map(([name,c,dark,health,radius,rule,ultimate,detail,tone,f],i)=>{
 Object.defineProperty(roster,name,{value:{name,c,dark,health,radius,rule,ultimate,detail,tone,key:name,boss:true,mask:[[8,12,12,12,12,63,8,8],[24,90,60,255,255,60,90,24],[24,90,60,231,231,60,90,24],[153,90,60,126,126,60,90,153],[36,126,255,189,153,90,90,165]][i],j:150+i,score:[['s',f,0],['s',f*1.5,110]],cd:2}})
 return name
})
const {sin,cos,PI,hypot,atan2}=Math
const ray=(o,a,d)=>({x:o.x+d*cos(a),y:o.y+d*sin(a)})
export function bossStep(s,p,t,{emit,damage,seg}){
 const n=s.n,angle=atan2(t.y-p.y,t.x-p.x),hot=p.hp<=p.maxHp/2
 if(p.name==='Sol'&&hot&&!p.phase){
  p.phase=2;p.readyAt=Math.min(p.readyAt,n+90);p.shield=n+78;emit(s,p,'slam');p.burst=n
 }
 if(p.name==='Rime'&&hypot(t.x-p.x,t.y-p.y)<320){p.vx-=cos(angle)*22;p.vy-=sin(angle)*22}
 const ready=n>=p.readyAt&&!s.finale&&!t.spell?.ultimate
 if(!p.spell&&(ready||p.name!=='Oath'&&n>=p.next)&&n>=p.stun&&n>=p.silence){
  const wind=ready?92:p.name==="Rime"?24:38,duration=ready?210:104
  const dir=p.y<450?1:-1,from={x:p.x,y:p.y}
  p.spell={from,angle,dir,origin:n,start:n+wind,end:n+wind+duration,ultimate:ready,lanes:[],hits:{},x:t.x,y:t.y,hot}
  p.cast=n;p.casts++;p.next=n+(p.name==='Rime'?180:hot&&p.name==='Sol'?180:258)
  if(ready){p.readyAt=n+960;p.ultimates++;p.next+=170}
  emit(s,p,ready?'ultimate':'cast')
 }
 p.stat=({Oath:'LETHAL ARC',Sol:hot?'PHASE II':'PHASE I',Rime:p.blinks+' BLINKS',Reef:'TIDE '+p.casts,Loom:'WEAVE '+p.casts})[p.name]
 const z=p.spell
 if(!z)return
 if(p.name==='Oath'&&n<z.start+154){
  p.vx*=.65;p.vy*=.65
 }
 if(n>z.end){p.spell=null;return}
 if(n===z.start)emit(s,p,'unleash')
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
 for(const l of z.lanes)if(l.live&&seg(t,l.a,l.b)<l.w+t.r&&!(z.hits[t.i]>n)){
  z.hits[t.i]=n+(big?62:150)
  damage(s,p,t,l.d,l.type==='ice'?'ice':l.type==='silk'?'web':l.type==='sword'?'verdict':'',l.a)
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
     bar(0,0,len,0,58,ink);bar(0,0,len,0,47,dark)
     for(let j=0;j<len-23;j+=33)poly([j,-16,j+14,-59,j+31,-16],white)
     for(let j=0;j<len;j+=52)dot(j,8,10,col)
    }else if(type==='silk'){
     bar(0,0,len,0,w*2,ink);bar(0,0,len,0,w*1.25,col)
     for(let j=(n*4)%85;j<len;j+=85)poly([j-13,0,j,-13,j+13,0,j,13],white,dark,2)
    }else{
     const fire=type==='flame'
     bar(0,0,len,0,w*2+6,dark);bar(0,0,len,0,w*1.8,fire?gold:col)
     for(let j=n*12%63;j<len;j+=63){
      let h=w*(.84+.48*sin(j+n))
      poly([j-28,0,j-42,-h,j+72,0,j-57,h],fire?'#ffbd13':'#a0faff',null)
     }
     bar(0,0,len,0,w*.6,white)
     if(!fire&&z.ultimate)dragon(false)
     if(fire&&z.ultimate)at(166,0,0,()=>{c.scale(.62,.62);dragon(true)})
    }
   })
  }
  return
 }
 at(x,y,0,()=>{
  c.scale(r/76,r/76)
  if(p.name==='Oath'&&!z)at(0,0,Math.atan2(450-y,450-x)+.2*sin(time*3),()=>sword(318,36))
  if(p.name==='Sol'){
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
   if(p.name==='Loom')poly([44,-24,113,-43,142,h,102,-15,45,16],dark)
   else for(let j=9;j>=0;j--)dot(59+9*j,h*sin(time*5+j*.47),19-j*1.2,j%3?dark:col)
  })
  dot(0,0,76,dark,ink,8);dot(0,-6,66,p.phase?'#ff4527':col,null)
  if(p.name==='Sol'||p.name==='Rime')for(let i of [-1,1])at(0,0,0,()=>{
   c.scale(i,1);poly([24,-57,95,-105,74,-55,46,-35],p.phase?white:gold)
  })
  if(p.name==='Reef'||p.name==='Oath')poly([-57,-50,-76,-108,-27,-83,0,-128,28,-83,76,-108,57,-50],gold)
  if(!plain){
   for(let i of [-1,1])at(0,0,0,()=>{
    c.scale(i,1);poly([6,-6,62,-32,41,6,12,12],white);bar(26,-8,28,3,8,ink)
    if(p.name==='Loom')for(let j=0;j<3;j++)dot(17+j*17,-27-j*9,8,gold)
   })
   poly([-39,25,0,34,39,25,0,57],ink)
   for(let i of [-1,1])poly([i*13,33,i*28,28,i*19,46],white,null)
  }
 })
}
