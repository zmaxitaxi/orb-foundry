// Race-only simulation. Distances are portrait pixels, clock is 120 Hz.
export const racers={
 Fibonacci:['#61b6a4','Add the last two','1, 1, 2, 3, 5, 8…',96,'fib'],
 'Golden Ratio':['#e3ad60','Multiply by φ','×1.618… • rounded on impact',103,'phi'],
 Double:['#df7775','Double each hit','Charge after every four hits',157,'×2'],
 Square:['#9b95cf','Double the base, then square','1², 2², 4², 8²…',190,'x²'],
 Factorial:['#d48b65','Multiply by the hit count','1!, 2!, 3!, 4!, 5!…',141,'n!'],
 Dice:['#c98fac','Roll a multiplier','×1, ×2 or ×3 each hit',195,'die'],
 Bolt:['#e3bf60','Double on wall hits','Every side bounce charges ×2',122,'bolt'],
 Halo:['#80adce','Orbiting striker','×1.5 each bounce + satellite hit',70,'orbit'],
 Drill:['#d58166','Drill 3–5 times','×1.48 per landing • extra taps at 100 and 10K',138,'drill'],
 Pack:['#8e9ed3','Split at layers 3 and 7','Three at layer 3 • four at 7 • ×1.5 each',101,'pack'],
 Flare:['#da7560','Fire on the descent','Beam and bounce • ×1.7 per jump',146,'sun'],
 Grow:['#a1bd78','Bigger on every hit','×1.8 damage • growing radius',185,'grow'],
 Tempo:['#59b6cd','Lower bounce, faster hits','Each bounce shortens the next jump • ×1.5',87,'tempo'],
 Fuse:['#ef845e','Every third hit explodes','Two sparks arm a fivefold blast',132,'fuse'],
 Echo:['#ac91cb','Repeat the last hit','A delayed echo can strike the next layer',114,'echo'],
 Magnet:['#db7079','Collect iron on the way up','Each captured shard adds 25% to your landing',135,'magnet'],
 Carry:['#7ab17a','Keep leftover damage','Overkill goes straight into the next bounce',132,'carry'],
 Saw:['#91a2b5','Cut while rolling','Longer runs and sharper teeth • cut every 42 px',181,'saw'],
 Comet:['#ed9e60','Rain rocks from the apex','One more fragment every four jumps, up to five',121,'comet'],
 Portal:['#8e8bd4','Warp to the ceiling','Return to the top with more speed',115,'portal'],
 Frost:['#65badd','Freeze at half HP','The next hit shatters a frozen layer',120,'frost'],
 Pascal:['#549c90','Center of Pascal’s triangle','1, 2, 6, 20, 70, 252…',138,'pascal'],
 Prism:['#cf87b4','Split light on wall hits','Each side bounce banks another light ray',118,'prism'],
 Pendulum:['#bd975e','Swing a heavier weight','The weight strikes first and gains mass',121,'pendulum']
}
export const goals={Sprint:1000,Classic:1e6,Marathon:1e12}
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
  const [color,rule,detail,spring,icon]=racers[name]
  const rand=random(config.seed^(i?0x749ab225:0xd175bd31))
  const ball={x:250,y:571,r:53,spin:0,rotation:0,vx:(i?-1:1)*(name==='Bolt'?346+rand()*50:380+rand()*205),vy:0,power:1,prev:0,hits:0,path:[],land:0}
  return {i,name,color,rule,detail,spring,icon,rand,balls:[ball],level:0,hp:walls[0],scroll:0,damage:0,last:-500,impacts:[],elastic:.87+.26*rand()}
 })
 return {config,walls,lanes,tick:0,frame:0,notes:0,pending:0,events:[],over:false,history:[]}
}
function cue(m,l,kind,b,value=0,bounce=false){
 const e={kind,n:m.tick,i:l.i,name:l.name,k:l.level,x:b.x,y:b.y,value,roll:b.roll,hits:b.hits}
 e.song=m.config.song
 if(bounce&&e.song){
  // Simultaneous bounces fill consecutive slots on one beat grid.
  // Bound the buffer to a single short phrase, even when Pack splits.
  m.pending=Math.min(4,m.pending+1)
  m.contact=e
 }
 m.events.push(e)
}
function rhythm(song,index){
 switch(song){
 case 'joy':{
  const j=index%62
  if([12,27,59].includes(j))return 66
  if([13,28,60].includes(j))return 22
  if([14,29,61].includes(j))return 88
  if([35,36,40,41].includes(j))return 22
  return 44
 }
 case 'star':return index%7===6?80:40
 case 'runaway':return 84
 case 'army':return [60,20,30,30,20,80,80][index%7]
 case 'smoke':return [36,36,54,36,36,18,72,36,36,54,36,54][index%12]
 case 'stomp':return index%3===2?72:36
 case 'fifth':return index%4===3?96:28
 case 'clocks':return 34
 case 'blinding':return 36
 default:return 36
 }
}
function musicTick(m){
 if(!m.contact||m.over||m.tick<(m.nextBeat||0))return
 const note=(m.config.startNote||0)+m.notes
 // Keep the grid through rests, even if both lanes are airborne.
 if(!m.pending){m.nextBeat=m.tick+rhythm(m.config.song,note);return}
 const duration=rhythm(m.config.song,note)
 m.events.push({...m.contact,n:m.tick,kind:'melody',note,duration})
 m.notes++;m.pending--;m.nextBeat=m.tick+duration
}
function hit(m,l,b,x,value,kind){
 if(!l.hp)return
 const n=m.frame,level=l.level
 l.hp=Math.max(0,l.hp-value);l.damage=value;l.last=n
 const broken=!l.hp
 l.impacts.push({x,level,n,value,broken,kind})
 cue(m,l,broken?'break':kind,b,value,kind==='hit')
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
 case 'Drill':b.power*=1.48;break
 case 'Tempo':b.power*=1.50;break
 case 'Fuse':b.power*=1.68;break
 case 'Echo':b.power*=1.64;break
 case 'Magnet':b.power*=1.67;break
 case 'Carry':b.power*=1.68;break
 case 'Saw':b.power*=1.58;break
 case 'Comet':b.power*=1.66;break
 case 'Portal':b.power*=1.215;break
 case 'Frost':b.power*=1.65;break
 case 'Pascal':b.power=Math.round(v*(4-2/b.hits));break
 case 'Prism':b.power*=1.64;break
 case 'Pendulum':b.power*=1.64;break
 }
}
// World units are lane pixels and seconds. Powered tiles supply a fixed amount
// of spring energy per unit mass. A broken tile returns less impact energy.
export const gravity=3500
const dt=1/120
function launch(l,b,broken){
 const rebound=broken?.51:.69
 const height=l.spring*l.elastic*(l.icon==='tempo'?1/(1+.019*b.hits):1)
 const energy=b.vy*b.vy*rebound*rebound+2*gravity*height
 // Smooth progressive damping of exceptionally long drops.
 const limit=2*gravity*310
 b.vy=-Math.sqrt(energy>limit?limit+Math.min(2*gravity*35,(energy-limit)*.12):energy)
 b.period=-2*b.vy/gravity
}
function floorContact(m,l,b){
 const n=m.frame,landing=l.level,oldHP=l.hp
 b.land=n;b.impact=b.vy
 // Alternating charge and release for the very steep sequences.
 if(b.charging){
  b.charging=false
  cue(m,l,'charge',b,0,true)
  launch(l,b,false)
  return
 }
 const value=impactPower(l,b)
 hit(m,l,b,b.x,value,'hit')
 landed(m,l,b,value,oldHP,landing)
 if(l.name==='Drill'&&l.hp&&l.level===landing){b.taps=2+Number(value>=100)+Number(value>=10000);b.tapPower=value;b.nextTap=n+8}
 upgrade(l,b)
 b.power=Math.min(1e14,b.power)
 if(l.name==='Dice')m.events.at(-1).roll=b.roll
 if(['Square','Pascal','Factorial'].includes(l.name)||(l.name==='Double'&&b.hits%4===0))b.charging=true
 b.beam=b.orbit=0
 b.x=Math.max(b.r,Math.min(500-b.r,b.x))
 if(!l.hp)return
 if(l.icon==='portal'){
  b.gate={x:b.x,n,level:landing}
  b.x=500-b.x;b.path=[];b.y=480+170*l.level+b.r
  b.vx*=-1
  b.vy=Math.min(b.vy,215+Math.min(485,13*b.hits))
  return
 }
 if(b.skate||b.taps){b.vy=0;return}
 // Coulomb-limited tangential impulse couples slip to spin of a disk.
 const slip=b.vx-b.spin*b.r
 const drag=Math.min((l.icon==='bolt'?0:.003)*b.vy,Math.abs(slip)/3)*Math.sign(slip)
 b.vx-=drag;b.spin+=2*drag/b.r
 launch(l,b,l.level!==landing)
}
function wallContact(m,l,b){
 b.x=b.vx>0?500-b.r:b.r
 const side=Math.sign(b.vx)
 b.vx*=l.icon==='bolt'?-1:-.998
 b.spin+=.08*(-side*b.vy/b.r-b.spin)
 b.wall=m.frame;b.wallSide=side;b.wallSpeed=Math.abs(b.vx)
 if(l.icon==='prism')b.rays=Math.min(5,(b.rays||0)+1)
 if(l.name==='Bolt'){if(l.hp)b.power=Math.min(1e14,b.power*2);cue(m,l,'charge',b,0,true)}
 else cue(m,l,'wall',b,0,true)
}
function supported(m,l,b,floor){
 if(b.taps){
  if(m.frame>=b.nextTap){
   b.nextTap=m.frame+Math.max(4,9-b.taps)
   hit(m,l,b,b.x,b.tapPower,'tap');b.taps--
  }
 }else if(b.skate){
  b.vx+=Math.sign(b.vx||1)*Math.min(1800*dt,720-Math.abs(b.vx))
  b.spin=b.vx/b.r;b.rotation+=b.spin*dt
  const d=Math.min(Math.abs(b.vx)*dt,b.skate)
  b.x+=Math.sign(b.vx)*d;b.cut+=d;b.skate-=d
  if(b.x<b.r||b.x>500-b.r)wallContact(m,l,b)
  if(b.cut>=42){b.cut-=42;hit(m,l,b,b.x,b.tooth,'cut')}
 }else return false
 if(!l.hp||floor!==950+170*l.level){
  b.taps=b.skate=0
  // A tool cannot keep drilling thin air after its support collapses.
 }else if(!b.taps&&!b.skate)launch(l,b,false)
 return true
}
// Solve the next sidewall or floor impact analytically, then spend the
// unused fraction of the tick on the reflected trajectory.
function fly(m,l,b){
 let remaining=dt
 for(let j=0;j<4&&remaining>1e-10;j++){
  const floor=950+170*l.level
  const side=b.vx===0?Infinity:Math.max(0,((b.vx>0?500-b.r:b.r)-b.x)/b.vx)
  const d=Math.max(0,floor-b.r-b.y)
  const down=l.hp?(Math.sqrt(b.vy*b.vy+2*gravity*d)-b.vy)/gravity:Infinity
  const t=Math.min(side,down,remaining)
  b.x+=b.vx*t;b.y+=b.vy*t+.5*gravity*t*t
  b.vy+=gravity*t;b.rotation+=b.spin*t
  remaining-=t
  if(t===side)wallContact(m,l,b)
  if(t===down){
   b.y=floor-b.r
   floorContact(m,l,b)
   if(b.skate||b.taps)break
  }
 }
}
function companions(m,l){
 for(let j=0;j<l.balls.length;j++)for(const b of l.balls.slice(j+1)){
  const a=l.balls[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.001
  if(d>=a.r+b.r)continue
  const u=dx/d,v=dy/d,push=(a.r+b.r-d)*.5
  const impulse=Math.max(0,((a.vx-b.vx)*u+(a.vy-b.vy)*v)*.94)
  if(impulse>0)cue(m,l,'wall',a,0,true)
  for(const p of [a,b]){
   const sign=p===b?1:-1
   p.x=Math.max(p.r,Math.min(500-p.r,p.x+u*sign*push))
   p.y+=v*sign*push
   if(l.hp)p.y=Math.min(950+170*l.level-p.r,p.y)
   p.vx+=u*sign*impulse;p.vy+=v*sign*impulse
  }
 }
}
export function raceTick(m){
 if(m.over)return
 // Present the unchanged ballistic trajectories at 75% speed. Audio,
 // analytics and 60 fps export all use the same 120 Hz presentation clock.
 m.tick++
 if(m.tick%4!==0)physicsStep(m)
 musicTick(m)
}
function physicsStep(m){
 const n=++m.frame
 for(const l of m.lanes){
  l.impacts=l.impacts.filter(e=>n-e.n<84)
  // Critically damped camera follow, independent of world dynamics.
  const target=Math.min(m.walls.length-1,l.level)*170
  const offset=l.scroll-target, decay=Math.exp(-16*dt)
  const k=(l.scrollV||0)+16*offset
  l.scroll=target+(offset+k*dt)*decay
  l.scrollV=((l.scrollV||0)-16*k*dt)*decay
  for(const b of [...l.balls]){
   if(n%2===0){b.path.unshift({x:b.x,y:b.y});if(b.path.length>15)b.path.pop()}
   const floor=950+l.level*170
   if(l.hp&&supported(m,l,b,floor))continue
   if(l.hp){
    if(['comet','magnet','pendulum','echo'].includes(l.icon))airborne(m,l,b)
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
   }
   fly(m,l,b)
   if(!l.hp&&b.y>=950+l.level*170+48)l.crossed=n
  }
  if(l.balls.length>1)companions(m,l)
 }
 const won=m.lanes.filter(l=>l.crossed)
 if(won.length){
  m.over=true;m.winner=won.length===2?-1:won[0].i
  m.history=m.lanes.map(l=>[l.level,l.hp,l.crossed||0])
  cue(m,won[0],'win',won[0].balls[0])
 }
}

// A projectile follows the same world coordinates as its owner. Re-evaluate the
// floor when it arrives so a falling stone can land on a newly exposed wall.
function airborne(m,l,b){
 const n=m.frame
 if(b.echo&&n>=b.echo.at){
  hit(m,l,b,b.echo.x,b.echo.value,'echo')
  b.echo=null
 }
 if(l.icon==='comet'&&b.vy>=0&&!b.rained&&b.hits){
  b.rained=true
  const count=Math.min(5,1+Math.floor(b.hits/4))
  b.rocks=Array.from({length:count},(_,j)=>({
   x:500*(j+.5)/count,y:b.y-50,vy:640+j*95,value:Math.ceil(b.power*.38)
  }))
 }
 if(b.rocks){
  for(const o of b.rocks){
   o.y+=o.vy*dt+.5*gravity*dt*dt;o.vy+=gravity*dt
   if(o.y+12>=950+170*l.level){
    hit(m,l,b,o.x,o.value,'stone');o.spent=true
   }
  }
  b.rocks=b.rocks.filter(o=>!o.spent)
 }
 if(b.shards){
  for(const o of b.shards){
   if(o.spent)continue
   const dx=b.x-o.x,dy=b.y-o.y,r=Math.hypot(dx,dy)||1
   const step=Math.min(r,3+Math.min(11,b.hits*.63)+360/r)
   o.x+=dx/r*step;o.y+=dy/r*step
   if(r<b.r+8){
    o.spent=true;b.iron++;cue(m,l,'iron',b)
   }
  }
 }
 if(l.icon==='pendulum'){
  // A slack chain transmits tension only. The weight keeps its inertia
  // when the pivot rebounds and can drag along a slab before lifting off.
  const length=105+Math.min(62,b.hits*3),r=20+Math.min(28,b.hits)
  const o=b.bob??={x:b.x,y:b.y+length,vx:0,vy:0}
  o.r=r
  o.vy+=gravity*dt;o.x+=o.vx*dt;o.y+=o.vy*dt
  const dx=o.x-b.x,dy=o.y-b.y,d=Math.hypot(dx,dy)
  if(d>length){
   const u=dx/d,v=dy/d,radial=Math.max(0,(o.vx-b.vx)*u+(o.vy-b.vy)*v)
   o.x-=(d-length)*u;o.y-=(d-length)*v
   o.vx-=radial*u;o.vy-=radial*v
  }
  if(o.x<r||o.x>500-r){
   o.x=Math.max(r,Math.min(500-r,o.x))
   o.vx=(o.x===r?1:-1)*Math.abs(o.vx)*.65
  }
  const surface=950+170*l.level-r
  if(o.y>=surface){
   o.y=surface;o.vy=-Math.abs(o.vy)*.38
   if(!b.swung&&b.vy>0){
    hit(m,l,b,o.x,Math.round(b.power*r/20),'weight')
    b.swung=true
   }
  }
 }
}
export function impactPower(l,b){
 const v=Math.round(b.power)
 switch(l.icon){
 case 'fuse':return v*(b.hits%3===2?5:1)
 case 'magnet':return Math.round(v*(1+(b.iron||0)/4))
 case 'carry':return v+(b.spare||0)
 case 'frost':return l.chilled?l.hp:v
 case 'prism':return v*(1+(b.rays||0))
 default:return v
 }
}
function landed(m,l,b,value,oldHP,landing){
 const n=m.frame
 switch(l.icon){
 case 'echo':b.echo={x:b.x,at:n+35,value,start:n};break
 case 'fuse':if(b.hits%3===2)b.blast={x:b.x,n,level:landing};break
 case 'magnet':
  b.iron=0
  b.shards=Array.from({length:Math.min(6,2+Math.floor(b.hits/4))},(_,j)=>({
   x:25+(j*167+b.hits*83)%450,y:b.y-110-(j*73)%193
  }))
  break
 case 'carry':b.spare=Math.max(0,value-oldHP);break
 case 'saw':
  if(l.level===landing){
   b.cut=0;b.skate=26+Math.min(135,b.hits*5);b.tooth=Math.max(1,Math.round(value*Math.min(1,Math.max(.04,(b.hits-10)*.046))))
   b.spin=b.vx/b.r
  }
  break
 case 'comet':b.rained=false;break
 case 'frost':
  if(l.chilled)b.shatter={x:b.x,n,level:landing}
  l.chilled=l.level===landing&&l.hp<=m.walls[landing]/2
  break
 case 'prism':
  b.flash={n,x:b.x,level:landing,count:b.rays||0}
  b.rays=0
  break
 case 'pendulum':b.swung=false;break
 }
}
