// Race-only simulation. Distances are portrait pixels, clock is 120 Hz.
export const racers={
 Fibonacci:['#61b6a4','Add the last two','1, 1, 2, 3, 5, 8…',.72,'fib'],
 'Golden Ratio':['#e3ad60','Multiply by φ','×1.618… • rounded on impact',.75,'phi'],
 Double:['#df7775','Double each hit','1, 2, 4, 8, 16…',1.02,'×2'],
 Square:['#9b95cf','Double the base, then square','1², 2², 4², 8²…',1.65,'x²'],
 Factorial:['#d48b65','Multiply by the hit count','1!, 2!, 3!, 4!, 5!…',1.16,'n!'],
 Dice:['#c98fac','Roll a multiplier','×1, ×2 or ×3 each hit',.92,'die'],
 Bolt:['#e3bf60','Double on wall hits','Every side bounce charges ×2',.66,'bolt'],
 Halo:['#80adce','Orbiting striker','×1.5 each bounce + satellite hit',.66,'orbit'],
 Drill:['#d58166','Drill 3–5 times','×1.6 per landing • extra taps at 100 and 10K',.68,'drill'],
 Pack:['#8e9ed3','Split at layers 3 and 7','Three at layer 3 • four at 7 • ×1.5 each',.68,'pack'],
 Flare:['#da7560','Fire on the descent','Beam and bounce • ×1.7 per jump',.86,'sun'],
 Grow:['#a1bd78','Bigger on every hit','×1.8 damage • growing radius',.89,'grow']
}
export const goals={Sprint:1000,Classic:1e6,Marathon:1e12}
// Course-specific launch tuning only. No dependence on the opponent or current lead.
const timing={
 Sprint:{Fibonacci:.93,'Golden Ratio':.95,Double:.98,Factorial:1.15,Dice:.96,Halo:1.01,Drill:1.14,Pack:1.06,Flare:1.025,Grow:.98},
 Classic:{Fibonacci:.988,'Golden Ratio':.99,Double:1.024,Square:1.04,Factorial:1.085,Dice:.965,Halo:1.004,Drill:.99,Pack:.993,Flare:.965,Grow:1.08},
 Marathon:{'Golden Ratio':.99,Double:1.02,Square:1.05,Factorial:1.026,Dice:.96,Halo:.968,Drill:.873,Pack:.94,Flare:.94,Grow:1.121}
}
const phi=(1+Math.sqrt(5))/2
function random(seed){
 let v=seed>>>0
 return ()=>{v=(Math.imul(v,1664525)+1013904223)>>>0;return v/4294967296}
}
export function validLayers(values){
 return Array.isArray(values)&&values.length>0&&values.length<=32&&values.every(x=>Number.isSafeInteger(x)&&x>=1&&x<=1e12)
}
export function race(config){
 const walls=config.layers?.slice()||[]
 if(config.layers&&!validLayers(walls))throw Error('Use 1–32 whole numbers from 1 to 1 trillion.')
 if(!walls.length){
  for(let i=10;i<=goals[config.course];i*=10){
   walls.push(i)
   if(i<goals[config.course])walls.push(i*2.5)
  }
 }
 const lanes=config.names.map((name,i)=>{
  const [color,rule,detail,base,icon]=racers[name]
  const period=base*(timing[config.course][name]||1)
  const rand=random(config.seed^(i?0x749ab225:0xd175bd31))
  const ball={x:250,y:571,r:53,vx:(i?-1:1)*(name==='Bolt'?319+rand()*100:440+rand()*320),vy:0,power:1,prev:0,hits:0,path:[],land:0}
  return {i,name,color,rule,detail,period,icon,rand,balls:[ball],level:0,hp:walls[0],scroll:0,damage:0,last:-500,impacts:[],speed:.93+.14*rand()}
 })
 return {config,walls,lanes,tick:0,events:[],over:false,history:[]}
}
function cue(m,l,kind,b,value=0){
 const e={kind,n:m.tick,i:l.i,name:l.name,k:l.level,x:b.x,y:b.y,value,roll:b.roll,hits:b.hits}
 // One shared melody, even when several members of Pack strike together.
 e.song=m.config.song
 if(kind!=='win'&&m.tick>=(m.nextNote||0)){
  e.note=m.notes||0
  m.notes=e.note+1
  m.nextNote=m.tick+14
 }
 m.events.push(e)
}
function hit(m,l,b,x,value,kind){
 if(!l.hp)return
 const n=m.tick,level=l.level
 l.hp=Math.max(0,l.hp-value);l.damage=value;l.last=n
 const broken=!l.hp
 l.impacts.push({x,level,n,value,broken,kind})
 cue(m,l,broken?'break':kind,b,value)
 if(!broken)return
 l.hp=m.walls[++l.level]||0
 if(l.name==='Pack'&&l.hp&&(l.level===2||l.level===6)){
  if(l.level===6){
   l.balls.push({...b,x:250,y:b.y-126,vx:-b.vx,vy:-800,path:[]})
   return
  }
  b.r=36
  for(const sign of [-1,1])l.balls.push({...b,x:250+sign*130,y:b.y-96,vx:sign*(520+l.rand()*300),vy:-750-l.rand()*600,path:[]})
 }
}
function upgrade(l,b){
 const v=b.power
 b.hits++
 switch(l.name){
 case 'Fibonacci':b.power+=b.prev;b.prev=v;break
 case 'Golden Ratio':b.power*=phi;break
 case 'Double':b.power*=2;break
 case 'Square':b.power=(2**b.hits)**2;break
 case 'Factorial':b.power*=b.hits+1;break
 case 'Dice':b.roll=1+Math.floor(l.rand()*3);b.power*=b.roll;break
 case 'Grow':b.power*=1.8;b.r=Math.min(132,b.r+4);b.y=950+(l.level-Number(l.impacts.at(-1).broken))*170-b.r;break
 case 'Flare':b.power*=1.7;break
 case 'Pack':case 'Halo':b.power*=1.5;break
 case 'Drill':b.power*=1.6;break
 }
}
export function raceTick(m){
 if(m.over)return
 const n=++m.tick
 for(const l of m.lanes){
  l.impacts=l.impacts.filter(e=>n-e.n<84)
  l.scroll+=(Math.min(m.walls.length-1,l.level)*170-l.scroll)*.081
  for(const b of [...l.balls]){
   if(n%2===0){b.path.unshift({x:b.x,y:b.y});if(b.path.length>15)b.path.pop()}
   const floor=950+l.level*170
   if(!l.hp)b.taps=0
   if(b.taps){
    if(n>=b.nextTap){
     b.nextTap=n+Math.max(4,9-b.taps)
     b.y=floor-b.r;hit(m,l,b,b.x,b.tapPower,'tap');b.taps--
    }
    if(b.taps&&l.hp)continue
   }
   b.x+=b.vx/120
   if(b.x<b.r||b.x>500-b.r){
    b.x=b.x<b.r?b.r:500-b.r
    b.vx=-Math.sign(b.vx)*Math.min(880,Math.max(430,Math.abs(b.vx)*(.90+.20*l.rand())))
    if(l.name==='Bolt')b.vx=Math.sign(b.vx)*((m.config.course==='Marathon'?332:m.config.course==='Sprint'?308:323)+l.rand()*80)
    b.wall=n
    if(l.name==='Bolt'){if(l.hp)b.power=Math.min(1e14,b.power*2);cue(m,l,'charge',b)}
    else cue(m,l,'wall',b)
   }
   if(!l.hp){
    b.vy+=4200/120;b.y+=b.vy/120
    if(b.y>=floor+48)l.crossed=n
    continue
   }
   const t=b.period||.83,g=8*(292-b.r*.62)/(t*t)
   b.vy+=g/120;b.y+=b.vy/120
   // The ceiling travels with the lane so high arcs cannot hide behind the HUD.
   if(b.y<l.scroll+480+b.r){
    b.y=l.scroll+480+b.r;b.vy=Math.abs(b.vy)*.72
    cue(m,l,'wall',b)
   }
   if(l.name==='Flare'&&b.vy>0&&!b.beam&&floor-b.y<285){
    b.beam=n;b.beamLevel=l.level;hit(m,l,b,b.x,Math.round(b.power*(1+Math.min(.65,b.hits*.025))),'beam')
   }
   if(l.name==='Halo'){
    b.reach=95+Math.min(46,b.hits*1.8)
    b.angle=(b.angle||0)+Math.PI/(39-Math.min(14,b.hits*.48))
    if(Math.sin(b.angle)>.6&&b.y+b.reach*Math.sin(b.angle)+21>=floor&&!b.orbit){
     b.orbit=n;hit(m,l,b,b.x+b.reach*Math.cos(b.angle),Math.round(b.power),'orbit')
    }
   }
   if(!l.hp||b.y+b.r<950+l.level*170)continue
   const landing=l.level
   b.land=n;b.y=950+l.level*170-b.r
   const value=Math.round(b.power)
   hit(m,l,b,b.x,value,'hit')
   if(l.name==='Drill'&&l.hp){b.taps=2+Number(value>=100)+Number(value>=10000);b.tapPower=value;b.nextTap=n+8}
   upgrade(l,b)
   b.power=Math.min(1e14,b.power)
   if(l.name==='Dice')m.events.at(-1).roll=b.roll
   const stage=Math.min(1,Math.log10(b.power)/8)
   // The shapes of the arcs become more pronounced as the sequence grows.
   if(l.name==='Fibonacci')b.vx=Math.sign(b.vx)*(510+stage*(b.hits%2?320:-75))
   if(l.name==='Golden Ratio')b.vx=Math.sign(b.vx)*(480+265*(b.hits*phi%1))
   if(l.name==='Double')b.vx=-b.vx*(1+.1*stage)
   if(l.name==='Square')b.vx=(b.hits%2?-1:1)*(460+stage*245)
   if(l.name==='Dice')b.vx=Math.sign(b.vx)*(400+145*b.roll)
   b.beam=b.orbit=0
   // Different launch energies keep fast growth from always beating fast contacts.
   b.period=l.period*l.speed*(.89+.22*l.rand())
   if(l.name==='Double')b.period*=1+(b.hits%2?-.15:.15)*stage
   if(l.name==='Factorial')b.period*=Math.min(1.55,.74+.077*b.hits)
   b.vy=l.hp?((l.level-landing)*170-4*(292-b.r*.62))/b.period:380
  }
 }
 const won=m.lanes.filter(l=>l.crossed)
 if(won.length){
  m.over=true;m.winner=won.length===2?-1:won[0].i
  m.history=m.lanes.map(l=>[l.level,l.hp,l.crossed||0])
  cue(m,won[0],'win',won[0].balls[0])
 }
}
