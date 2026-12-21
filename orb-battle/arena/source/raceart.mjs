import {racers,impactPower} from './race.mjs'
const ink='#1c232b',tau=Math.PI*2
const fmt=x=>x.toLocaleString('en-US')
function box(c,x,y,w,h,col,stroke=0,r=0){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()
 if(stroke){c.strokeStyle=ink;c.lineWidth=stroke;c.stroke()}
}
function dot(c,x,y,r,col,s=0){
 c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill()
 if(s){c.strokeStyle=ink;c.lineWidth=s;c.stroke()}
}
function line(c,pts,col,w){
 c.beginPath();pts.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y))
 c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
function txt(c,v,x,y,size,col=ink,width=457,weight=650){
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=col
 c.font=weight+' '+size+'px -apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif'
 c.fillText(v,x,y,width)
}
function spiral(c){
 const points=[]
 for(let k=0;k<=82;k++){
  const r=2+32*(k/82)**2,a=k*.163
  points.push([Math.cos(a)*r,Math.sin(a)*r])
 }
 line(c,points,ink,6)
}
export function raceOrb(c,name,x,y,r,n=0,b={}){
 const [col,,, ,icon]=racers[name]
 c.save();c.translate(x,y);c.scale(r/54,r/54);c.lineJoin=c.lineCap='round'
 // Pin the compressed edge to the contact and keep silhouette area constant.
 const pulse=t=>t>=0&&t<18?Math.exp(-t/6)*Math.cos(t*.31):0
 const floor=pulse(n-b.land)*Math.min(.145,(b.impact||0)/11000)
 const wall=pulse(n-b.wall)*Math.min(.105,(b.wallSpeed||0)/6200)
 const sy=(1-floor)/(1-wall)
 c.translate(54*(b.wallSide||0)*(1-1/sy),54*(1-sy))
 c.scale(1/sy,sy)
 if(b.charging){
  c.beginPath();c.arc(0,0,62,-tau/4,-tau/4+tau*Math.min(1,(n-b.land)/(120*b.period)))
  c.strokeStyle=col;c.lineWidth=6;c.stroke()
 }
 if(icon==='sun'){
  c.save();c.rotate(n*.016)
  for(let j=0;j<10;j++){
   c.rotate(tau/10)
   line(c,[[-8,49],[0,73],[8,49]],ink,7)
   line(c,[[-6,49],[0,64],[6,49]],col,6)
  }
  c.restore()
 }
 if(icon==='drill'){
  for(let j=0;j<4;j++){
   const w=39-j*9
   box(c,-w,35+j*12,2*w,12,j%2?'#7983a4':'#ebeaff',5,4)
   box(c,-w+((n*2)%12),35+j*12,6,10,'white')
  }
 }
 if(icon==='bolt')for(let i=0;i<3;i++)line(c,[[-40,-21+i*21],[-80-i%2*30,-21+i*21]],ink,9)
 dot(c,0,0,52,col)
 c.beginPath();c.arc(0,0,45,.25,2.75);c.strokeStyle='#24133829';c.lineWidth=11;c.stroke()
 c.beginPath();c.arc(0,0,52,0,tau);c.strokeStyle=ink;c.lineWidth=5;c.stroke()
 c.beginPath();c.arc(0,0,40,3.84+(b.rotation||0),4.56+(b.rotation||0));c.strokeStyle='#ffffffbb';c.lineWidth=5;c.stroke()
 if(icon==='fib'){c.rotate(n*.015);spiral(c)}
 else if(icon==='die'){
  c.rotate(Math.max(0,1-(n-(b.land||-80))/34)*tau)
  box(c,-27,-27,54,54,'white',5,10)
  const roll=b.land&&n-b.land<22?1+Math.floor(n/4)%3:b.roll||1
  if(roll%2)dot(c,0,0,6,ink)
  if(roll>1)for(const v of [-13,13])dot(c,v,v,6,ink)
 }else if(icon==='bolt'){
  c.beginPath();for(const [a,d] of [[11,-39],[-24,6],[-2,6],[-12,37],[25,-9],[6,-9]])c.lineTo(a,d)
  c.fillStyle=ink;c.fill()
 }else if(icon==='orbit'){
  c.rotate(-.55);c.beginPath();c.ellipse(0,0,70,18,0,0,tau);c.strokeStyle=ink;c.lineWidth=6;c.stroke()
  dot(c,0,0,12,'white',5)
 }else if(icon==='pack'){
  for(const [a,d] of [[0,-15],[-15,12],[15,12]])dot(c,a,d,11,'#f1f6ff',5)
 }else if(icon==='sun'){dot(c,0,0,30,'#ffb326',5);dot(c,0,0,18,'#fff8a8')}
 else if(icon==='grow'){line(c,[[-24,0],[24,0]],ink,10);line(c,[[0,-24],[0,24]],ink,10)}
 else if(icon==='drill'){line(c,[[-25,-12],[0,12],[25,-12]],ink,10)}
 else if(!emblem(c,icon,b,n,col))txt(c,icon==='phi'?'φ':icon,0,1,icon==='phi'?76:51,ink,76)
 c.restore()
}
function checker(c,y,fg,bg){
 for(let i=0;i<20;i++)for(let j=0;j<3;j++)box(c,i*25,y+25*j,25,25,(i+j)%2?fg:bg)
}
// Both racers use a common world-to-screen transform. A cleared wall means the
// same amount of visible ground gained on both sides, including during scroll.
export function raceDraw(c,m,post,view){
 const wide=m.config.wide,n=m.frame+post,night=view.night
 const W=c.canvas.width,H=c.canvas.height
 const paper=night?'#161a21':'#ffffff',fg=night?'#f2f2f3':'#14161b'
 const gap=wide?60:104,w=wide?838:(W-gap-28)/2,edge=(W-gap-2*w)/2
 const preview=!wide&&H<1920
 const base=wide?534:preview?694:880,head=wide?211:preview?260:362
 const [a,b]=m.lanes,lag=Math.min(a.scroll,b.scroll)/170,lead=Math.max(a.scroll,b.scroll)/170
 const camera=Math.max(0,lag-1)
 const pitch=Math.min(wide?132:preview?184:228,(H-base-(wide?135:preview?200:260))/(Math.max(2,lead-camera)+1))
 const floor=k=>base+(k-camera)*pitch
 const bar=wide?64:70
 const q=Math.min(1,Math.max(0,(post-28)/56)),ease=q*q*(3-2*q)
 let champion
 c.save();c.lineCap=c.lineJoin='round'
 box(c,0,0,W,H,night?'#101216':'#f5f1e8')
 function condensed(text,x,y,size,col,maxWidth,stroke=0){
  c.save()
  c.font=size+'px Impact,"Arial Black","Avenir Next Condensed",sans-serif'
  c.textBaseline='middle';c.textAlign='center'
  if(stroke){c.lineWidth=stroke;c.strokeStyle=ink;c.strokeText(text,x,y,maxWidth)}
  c.fillStyle=col;c.fillText(text,x,y,maxWidth);c.restore()
 }
 for(const l of m.lanes){
  const {level,hp,color,balls,i}=l
  const mid=w/2
  const ball=balls.reduce((a,b)=>a.y>b.y?a:b)
  c.save();c.translate(edge+i*(w+gap),0)
  box(c,0,0,w,H,paper)
  c.save();c.beginPath();c.rect(0,head,w,H-head);c.clip()
  for(let k=level;k<m.walls.length;k++){
   const top=floor(k)
   if(top>H)break
   const active=k===level,remaining=active?hp:m.walls[k]
   const amount=1-remaining/m.walls[k]
   const kick=active?Math.max(0,1-(n-l.last)/15):0
   const h=Math.min(bar,pitch*(wide?.72:.61))
   const y=top+kick*kick*7
   box(c,10,y,w-20,h,paper)
   if(active&&amount>0){
    c.save();c.globalAlpha=.24+.68*amount
    box(c,10,y,w-20,h,color);c.restore()
   }
   c.lineWidth=wide?4:5;c.strokeStyle=fg;c.strokeRect(10,y,w-20,h)
   condensed(fmt(remaining),mid,y+h*.54,h*.77+kick*4,fg,w-46)
  }
  const end=floor(m.walls.length)
  if(end<H){
   c.save();c.translate(0,end);c.scale(w/500,wide?.84:1)
   checker(c,0,fg,paper);checker(c,75,paper,fg);c.restore()
  }
  for(const e of l.impacts){
   const t=(n-e.n)/120,y=floor(e.level)
   c.save();c.globalAlpha=Math.max(0,1-t*2.5)
   for(let j=0;j<(e.broken?26:5);j++){
    const h=(j*71+e.n)%101/101,f=(j*47%73)/73
    c.save();c.translate((e.broken?f*w:e.x*w/500)+(f-.5)*560*t,y+5-t*(235+520*h)+1240*t*t)
    c.rotate(t*15+j);box(c,-5,-6,5+h*14,7+h*12,j%5?color:fg);c.restore()
   }
   c.restore()
  }
  for(const p of balls){
   const r=p.r*(wide?.74:.78)
   const px=x=>r+(x-p.r)*(w-2*r)/(500-2*p.r)
   // Ease the very top of a high arc into the free space under the name.
   const py=y=>{
    const actual=floor((y+p.r-950)/170)-r
    const ceiling=head+r+6,room=wide?49:75
    return actual>=ceiling+room?actual:ceiling+room*Math.exp((actual-ceiling-room)/room)
   }
   const x=px(p.x),y=py(p.y)
   for(let j=p.path.length-1;j>=0;j--){
    const q=p.path[j],f=1-j/15
    c.save();c.globalAlpha=.08+.58*f
    dot(c,px(q.x),py(q.y),r*(.52+.48*f),color)
    c.restore()
   }
   const stage=Math.min(1,Math.log10(p.power)/7)
   signature(c,l,p,x,y,r,n,stage,fg)
   racePower(c,l,p,x,y,r,n,px,py,floor,w,fg)
   if(p.beam&&n-p.beam<18){
    line(c,[[x,y],[x,floor(p.beamLevel)]],color,21+stage*33);line(c,[[x,y],[x,floor(p.beamLevel)]],'#fff6bf',7+stage*13)
   }
   if(l.icon==='orbit'){
    const angle=p.angle||0,u=x+(p.reach||95)*.76*Math.cos(angle),v=Math.max(head+17,floor((p.y+(p.reach||95)*Math.sin(angle)+21-950)/170)-15)
    for(let j=9;j>0;j--){
     const a=angle-j*.11
     dot(c,x+(p.reach||95)*.76*Math.cos(a),Math.max(head+17,floor((p.y+(p.reach||95)*Math.sin(a)+21-950)/170)-15),13-j,color+'77')
    }
    line(c,[[x,y],[u,v]],fg,4);dot(c,u,v,15,color,4)
   }
   if(n-p.wall<10){
    const end=x<mid?0:w
    for(let j=-1;j<=1;j++)line(c,[[end,y],[end+(x<mid?1:-1)*(50-15*Math.abs(j)),y+31*j]],color,5)
   }
   if(l.icon==='drill'&&p.taps){
    for(let j=0;j<5;j++)line(c,[[x-25+j*12,y+r],[x-32+j*15,y+r+12+(n+j*7)%22]],color,6)
   }
   if(m.over&&m.winner===i&&p===ball&&q>0){
    champion={name:l.name,x:edge+i*(w+gap)+x,y,r,p}
    continue
   }
   const drill=l.icon==='drill'&&p.taps
   raceOrb(c,l.name,x+(drill?Math.sin(n*2)*4:0),y+(drill?Math.cos(n)*6:0),r,n,p)
   if(l.icon==='bolt'&&n-p.wall<20){
    const d=x<mid?1:-1,pts=[[x,y],[x+d*50,y-35],[x+d*36,y+5],[x+d*99,y-18]]
    line(c,pts,ink,10);line(c,pts,color,6)
   }
  }
  c.restore()
  const titleY=wide?67:preview?70:156
  condensed(l.name,mid,titleY,wide?72:76,color,w-34,wide?5:6)
  const rule=ball.charging?'Charging • hit follows':l.chilled?'Frozen • next hit breaks':l.icon==='fuse'&&ball.hits%3===2?'Armed • ×5':l.icon==='carry'&&ball.spare?'Saved '+fmt(ball.spare):l.icon==='prism'&&ball.rays?'Stored rays: '+ball.rays:l.name==='Factorial'?'Next factor ×'+(ball.hits+2):l.name==='Square'?(2**Math.min(ball.hits,23)).toLocaleString('en-US')+'²':l.name==='Fibonacci'&&ball.hits>1&&ball.power<1e14?fmt(ball.power-ball.prev)+' + '+fmt(ball.prev):l.name==='Golden Ratio'?'Multiply by 1.618…':l.rule
  txt(c,rule,mid,titleY+(wide?61:84),wide?31:34,fg,w-31,600)
  const power=l.name==='Drill'&&ball.taps?ball.tapPower:impactPower(l,ball)
  condensed('Damage: '+fmt(power),mid,titleY+(wide?103:149),wide?39:46,fg,w-44)
  for(const x of [0,w])box(c,x-5,0,10,H,fg)
  c.restore()
 }
 const intro=Math.max(0,Math.min(1,(270-n)/65))
 if(intro&&!m.over){
  c.save();c.globalAlpha=intro
  const y=H*.72,h=wide?104:124,width=wide?840:958
  box(c,(W-width)/2,y-h/2,width,h,ink,0,12)
  condensed(m.config.layers?'Break all '+m.walls.length+' layers':'First to break '+fmt(m.walls.at(-1)),W/2,y+3,wide?58:61,'white',width-60)
  c.restore()
 }
 if(m.over&&q>0){
  // Battle's 28-tick hold, 56-tick smoothstep and 61-tick title reveal.
  c.save();c.globalAlpha=ease*.92
  box(c,0,0,W,H,paper);c.restore()
  const cx=W/2,cy=H*.445
  if(champion){
   const {name,x,y,r,p}=champion
   const size=r+(110-r)*ease+5*ease*Math.sin(n*7/120)
   raceOrb(c,name,x+(cx-x)*ease,y+(cy-y)*ease,size,n,p)
  }
  if(post>61){
   c.globalAlpha=Math.min(1,(post-61)/24)
   const winner=m.lanes[m.winner]
   condensed(winner?winner.name.toUpperCase()+' WINS':'DRAW',cx,champion?cy+209:cy,wide?108:102,winner?.color||fg,W*.88,winner?8:0)
   txt(c,(m.tick/120).toFixed(2)+' s',cx,champion?cy+300:cy+93,48,fg,W*.8,700)
  }
 }
 c.restore()
}
// Motion signatures stay attached to the racer or its point of contact.
function signature(c,l,b,x,y,r,n,stage,fg){
 const age=n-b.land,phase=Math.min(1,age/(120*(b.period||.83)))
 const col=l.color,swing=Math.sin(Math.PI*phase),spin=n*(.045+.045*stage)
 c.save();c.translate(x,y)
 switch(l.icon){
 case 'fib':{
  if(!b.hits)break
  // The two preceding terms separate on the way up, rejoin on the way down.
  for(const side of [-1,1]){
   const a=side*(1.1+.55*stage),d=(r+30+stage*31)*swing
   const u=Math.sin(a)*d,v=-Math.cos(a)*d
   line(c,[[0,0],[u,v]],col,4)
   dot(c,u,v,r*(side<0?.36:.48),col,3)
  }
  break
 }
 case 'phi':{
  c.rotate(spin*.48)
  const path=[]
  for(let i=0;i<=40;i++){
   const a=i*.13,d=r*(.78+.84*Math.exp((i-40)/16)*(1+stage*.85))
   path.push([Math.sin(a)*d,Math.cos(a)*d])
  }
  line(c,path,col,5);dot(c,...path.at(-1),6,fg);break
 }
 case '×2':
  for(let side of [-1,1]){
   const u=side*swing*r*(1+stage),v=-swing*r*.67
   dot(c,u,v,r*.68,col+'a0',3);txt(c,'×',u,v,r*.9,ink,50)
  }
  break
 case 'x²':
  c.rotate(Math.PI*.5*(Math.min(1,phase*2)**2))
  for(let j=0;j<2+Math.floor(stage*2);j++){
   const d=r+5+j*10
   c.lineWidth=4;c.strokeStyle=col;c.strokeRect(-d,-d,d*2,d*2)
  }
  break
 case 'n!':{
  const count=Math.min(14,1+b.hits)
  for(let i=0;i<count;i++){
   c.save();c.rotate(tau*i/count+spin*.4)
   line(c,[[0,-r-3],[0,-r-17]],col,8);c.restore()
  }
  c.rotate(spin);line(c,[[0,0],[0,-r-24]],fg,4);dot(c,0,-r-24,5,col,2);break
 }
 case 'die':
  if(b.roll&&age<56){
   const z=Math.min(1,age/12)
   c.globalAlpha=Math.min(1,(56-age)/12)
   const u=x<100?r+37:-r-37
   box(c,u-29,-24,58,48,col,3,10);txt(c,'×'+b.roll,u,0,31*z,ink,49)
  }
  break
 case 'bolt':
  for(const side of [-1,1]){
   const dir=b.vx>0?-1:1,points=[]
   for(let j=0;j<7;j++)points.push([dir*j*(10+stage*11),side*(15+Math.sin(n*.37+j*4)*12)])
   line(c,points,col,6)
  }
  break
 case 'pack':
  if(l.balls.length===1)break
  c.rotate(spin)
  for(let j=0;j<l.balls.indexOf(b)+1;j++){
   c.rotate(tau/(l.balls.indexOf(b)+1))
   dot(c,r+5,0,5,col,2)
  }
  break
 case 'sun':
  for(let j=0;j<8;j++){
   c.rotate(Math.PI/4)
   const h=r*(1.25+stage*.66)+Math.sin(n*.19+j)*5
   line(c,[[0,-r],[0,-h]],'#efa740',7)
  }
  break
 case 'grow':
  if(age<34){
   c.globalAlpha=(1-age/34)*.68
   c.beginPath();c.arc(0,0,r+age*(1+stage),0,tau);c.lineWidth=5;c.strokeStyle=col;c.stroke()
  }
  break
 }
 c.restore()
}
function emblem(c,id,b,n,col){
 const stroke=(...p)=>line(c,p,ink,7)
 const ring=(r,start,end)=>{c.beginPath();c.arc(0,0,r,start,end);c.strokeStyle=ink;c.lineWidth=6;c.stroke()}
 switch(id){
 case 'tempo':
  for(const y of [-13,9])stroke([-20,y-5],[0,y+10],[20,y-5])
  break
 case 'fuse':
  dot(c,-3,6,21,ink);stroke([3,-13],[11,-27],[24,-22]);dot(c,24,-22,7,'#fff5a3')
  break
 case 'echo':
  dot(c,-22,0,6,ink);for(const r of [15,30,45]){c.save();c.translate(-17,0);ring(r,-.71,.71);c.restore()}break
 case 'magnet':
  c.rotate(Math.PI);ring(20,0,Math.PI)
  for(const d of [-20,20]){box(c,d-6,-22,12,27,ink);box(c,d-6,-23,12,11,'white')}
  break
 case 'carry':
  box(c,-25,-9,50,31,ink,0,5);line(c,[[-12,-9],[-12,-20],[12,-20],[12,-9]],ink,6)
  box(c,-4,0,8,15,col);box(c,-10,4,20,6,col);break
 case 'saw':
  c.rotate(b.rotation||0)
  for(let j=0;j<10;j++){c.rotate(tau/10);stroke([0,37],[0,59],[12,48])}
  dot(c,0,0,22,'#ebf2ff',5);dot(c,0,0,9,ink);break
 case 'comet':
  for(const z of [-18,0,18])line(c,[[z,-23],[z-11,3]],ink,6)
  dot(c,-5,10,16,'#fff5bf',5);break
 case 'portal':
  for(let i=0;i<2;i++){ring(25,.2,2.52);stroke([-19,3],[-21,16],[-8,17]);c.rotate(Math.PI)}
  dot(c,0,0,9,'white');break
 case 'frost':
  for(let j=0;j<6;j++){c.rotate(tau/6);line(c,[[0,0],[0,31]],ink,5);line(c,[[-8,20],[0,12],[8,20]],ink,4)}break
 case 'pascal':
  for(let j=0;j<3;j++)for(let k=0;k<=j;k++)dot(c,(k-j/2)*22,j*19-19,7,j===2&&k===1?'white':ink)
  break
 case 'prism':
  stroke([0,-28],[-28,19],[28,19],[0,-28]);line(c,[[-29,0],[3,0],[30,9]],'white',5);break
 case 'pendulum':
  stroke([-22,-20],[22,-20],[0,-20],[12,12]);dot(c,12,14,13,ink);break
 default:return false
 }
 return true
}
function racePower(c,l,p,x,y,r,n,px,py,floor,w,fg){
 const col=l.color,stage=Math.min(1,p.hits/22)
 const stroke=(a,b,d,e,color,width=5)=>line(c,[[a,b],[d,e]],color,width)
 const surface=floor(l.level)
 const oval=(u,v,rx,ry,color,width=5)=>{
  c.beginPath();c.ellipse(u,v,rx,ry,0,0,tau);c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 c.save()
 switch(l.icon){
 case 'tempo':
  for(let j=0;j<1+Math.floor(3*stage);j++){
   const h=y-r-12-j*13
   line(c,[[x-13,h-6],[x,h],[x+13,h-6]],col,4)
  }
  break
 case 'fuse':{
  const count=p.hits%3
  for(const d of [-1,1])dot(c,x+d*11,y-r-12,7,count>=(d<0?1:2)?'#ffb21f':col,3)
  if(count===2)for(let j=0;j<7;j++){
   const a=j*tau/7+n*.086
   stroke(x+r*Math.cos(a),y+r*Math.sin(a),x+(r+13)*Math.cos(a),y+(r+13)*Math.sin(a),'#f18d23')
  }
  if(p.blast&&n-p.blast.n<39){
   const u=(n-p.blast.n)/39
   c.globalAlpha=1-u
   for(let j=0;j<13;j++){
    const a=j*Math.PI/12,h=(68+70*stage)*(1+.22*Math.cos(j*7))
    stroke(px(p.blast.x)+h*.45*u*Math.cos(a),floor(p.blast.level)-h*.45*u*Math.sin(a),px(p.blast.x)+h*u*Math.cos(a),floor(p.blast.level)-h*u*Math.sin(a),j%2?col:'#efa31b',9)
   }
  }
  break
 }
 case 'echo':
  if(p.echo){
   const u=(n-p.echo.start)/35
   c.globalAlpha=.35+u*.44
   const v=surface-r-135*Math.sin(Math.PI*u)
   for(const j of [0,10])oval(px(p.echo.x),v,r+j,r+j,col)
  }
  break
 case 'magnet':
  for(const o of p.shards||[])if(!o.spent){
   c.save();c.translate(px(o.x),py(o.y));c.rotate(Math.atan2(y-py(o.y),x-px(o.x)))
   box(c,-11,-6,22,12,'#a2aebf',3,3);c.restore()
  }
  for(let j=0;j<p.iron;j++){
   c.save();c.translate(x,y);c.rotate(Math.PI+(j-(p.iron-1)*.5)*.48)
   box(c,-7,r+4,14,9,'#dbe2ef',3,2);c.restore()
  }
  break
 case 'carry':
  if(p.spare){
   const coins=Math.min(5,Math.ceil(Math.log10(1+p.spare)))
   for(let j=0;j<coins;j++)box(c,x-17,y-r-14-j*8,34,9,'#eab849',3,4)
  }
  break
 case 'saw':
  if(p.skate){
   const sign=-Math.sign(p.vx)
   for(let i=0;i<7;i++){
    const len=(n*7+i*23)%67
    stroke(x+sign*len,surface-len*(i%3)*.4,x+sign*(len+9),surface-len*(i%3)*.4-6,'#eea129',4)
   }
  }
  break
 case 'comet':
  for(const o of p.rocks||[]){
   const u=px(o.x),v=py(o.y+r)
   stroke(u,v-52,u,v,col+'80',13);dot(c,u,v,12,col,3);dot(c,u-3,v-4,4,'#fff8cc')
  }
  break
 case 'portal':
  if(p.gate&&n-p.gate.n<52){
   c.globalAlpha=1-(n-p.gate.n)/52
   for(const [u,v] of [[px(p.gate.x),floor(p.gate.level)-6],[px(500-p.gate.x),py(l.scroll+480+p.r)]]){
    oval(u,v,58,12,fg,12);oval(u,v,58,12,col,7)
   }
  }
  break
 case 'frost':
  if(l.chilled)for(let j=1;j<=9;j++){
   const u=w*j/10
   line(c,[[u-8,surface],[u,surface-15-9*Math.sin(j)],[u+8,surface]],col,7)
  }
  if(p.shatter&&n-p.shatter.n<37){
   const t=(n-p.shatter.n)/37;c.globalAlpha=1-t
   for(let j=1;j<12;j++){
    const u=w*j/12,v=floor(p.shatter.level)-Math.sin(t*Math.PI)*(35+j%4*21)
    line(c,[[u-5,v],[u,v-15],[u+6,v+3],[u-5,v]],col,4)
   }
  }
  break
 case 'pascal':{
  const depth=1+Math.min(3,Math.floor(p.hits/3))
  for(let j=0;j<depth;j++)for(let k=0;k<=j;k++)dot(c,x+(k-j*.5)*16,y-r-12-(depth-j-1)*14,5,col)
  break
 }
 case 'prism':
  for(let j=0;j<(p.rays||0);j++)stroke(x-16+8*j,y-r-5,x-24+12*j,y-r-31,['#ed695e','#5faabf','#e59f48','#9e74dc','#76bd8d'][j],6)
  if(p.flash&&n-p.flash.n<24){
   c.globalAlpha=1-(n-p.flash.n)/24
   for(let j=0;j<p.flash.count;j++){
    const u=w*(j+1)/(p.flash.count+1)
    stroke(x,y,u,floor(p.flash.level),['#ed695e','#5faabf','#e59f48','#9e74dc','#76bd8d'][j],8)
   }
  }
  break
 case 'pendulum':
  if(p.bob){
   const radius=p.bob.r*r/p.r,u=p.bob.x*w/500,v=Math.min(surface-radius,py(p.bob.y+p.bob.r-p.r)+r-radius)
   stroke(x,y,u,v,fg,5);dot(c,u,v,radius,col,4);dot(c,u-radius*.27,v-radius*.29,radius*.18,'white')
  }
  break
 }
 c.restore()
}
