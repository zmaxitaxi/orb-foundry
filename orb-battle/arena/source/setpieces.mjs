import {prepare,bellPose,slingPose} from './kinetics.mjs'
import {onRail} from './track.mjs'
import {attacks,trainSpeed,prismDamage} from './growth.mjs'
// One move, one accumulating quantity. Here "cast" also handles borrowed powers.
// Geometry is evaluated once per tick and shared by the painter and collisions.
const {sin,cos,PI,min,max,round,ceil,floor,atan2,hypot,abs,sqrt}=Math,T=PI*2
const pt=(x,y)=>({x,y}),ray=(o,a,r)=>pt(o.x+r*cos(a),o.y+r*sin(a))
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const sat=x=>min(1,max(0,x)),mix=(x,y,t)=>x+(y-x)*t
const clampY=y=>max(167,min(y,733))
const towards=(p,t)=>atan2(t.y-p.y,t.x-p.x)
const ease=t=>1-(1-sat(t))**3
const designs={
 Melty:[60,22,300,'px',1.29,11,'burn'],
 Scope:[145,28,410,'px',1.29,11,'cut'],
 Hiss:[4,2,30,'scales',1.29,14,'burn'],
 Toad:[2,1,9,'pads',1.29,8,'push'],
 Achoo:[2,1,7,'rows',1.29,14,'snare'],
 Pip:[2,1,10,'apples',1.29,8,'push'],
 Buzz:[1,1,12,'cells',1.29,11,'snare'],
 Chime:[2,1,10,'bells',1.29,11,'stun'],
 Snip:[3,1,16,'teeth',1.29,11,'cut'],
 Brine:[3,2,13,'forks',1.29,8,'cut'],
 Lux:[2,1,10,'panels',1.29,8,'shade'],
 Anchor:[44,10,146,'px',1.29,14,'drag'],
 Floe:[1,1,9,'floes',1.29,11,'freeze'],
 Mitt:[38,12,154,'degrees',1.29,11,'bat'],
 Daub:[44,17,225,'px',1.29,14,'freeze'],
 Wisp:[3,1,13,'stars',1.29,11,'stun'],
 Scout:[3,2,13,'planes',1.29,11,'cut'],
 Dart:[2,1,12,'darts',1.29,11,'cut'],
 Sprout:[2,1,10,'pairs',1.29,11,'snare'],
 Bloom:[3,1,14,'petals',1.29,11,'snare'],
 Seedling:[3,2,21,'seeds',1.29,8,'push'],
 Stack:[2,1,11,'blocks',1.29,11,'smash'],
 Triad:[32,16,202,'px',1.29,11,'cut'],
 Quake:[2,1,12,'peaks',1.29,11,'smash'],
 Lance:[205,64,811,'px',1.29,11,'cut'],
 Doze:[1,1,8,'sheep',1.29,14,'freeze'],
 Rift:[41,21,268,'px',1.29,11,'shade'],
 Twirl:[2,1,9,'bends',1.29,11,'push'],
 Pixel:[13,3,45,'px',1.29,11,'stun'],
 Amp:[75,31,360,'px',1.29,11,'push'],
 Curl:[1,1,10,'stones',1.29,11,'smash'],
 Arc:[2,1,7,'width',1.29,14,'bat'],
 Crust:[1,1,7,'slices',1.29,8,'cut'],
 Drop:[2,1,12,'spikes',1.29,11,'smash'],
 Crash:[2,2,16,'bolts',1.29,11,'smash'],
 Mason:[1,1,8,'courses',1.29,11,'armor'],
 Buzzcut:[2,1,10,'blades',1.29,11,'cut'],
 Penny:[2,1,14,'coins',1.29,11,'bat'],
 Knot:[2,1,7,'lobes',1.29,11,'snare'],
 Pogo:[113,42,730,'px',1.29,11,'bat'],
 Nova:[4,2,28,'shards',1.29,8,'burn'],
 Dawn:[88,22,320,'px',1.29,11,'burn'],
 Ton:[1,1,7,'pairs',1.29,11,'smash'],
 Nibble:[1,1,10,'mouths',1.29,6,'drain'],
 Times:[1,1,8,'factors',1.29,11,'cut'],
 Tick:[135,41,525,'px',1.29,11,'stun'],
 Ditto:[1,1,7,'copies',1.29,11,'shade'],
 Butter:[2,1,15,'cakes',1.29,11,'push'],
 Grove:[1,1,10,'shoots',1.29,11,'snare'],
 Nacre:[2,1,14,'pearls',1.29,11,'armor'],
 Bastion:[337,64,808,'px',1.29,14,'armor'],
 Flush:[1,1,8,'pairs',1.29,11,'cut'],
 Fold:[1,2,15,'birds',1.29,11,'cut'],
 Dune:[1,1,8,'scarabs',1.29,14,'snare'],

// Starting value, gain per use, limit, unit, active seconds, damage, interaction.
 Knuckle:[1,1,8,'rings',1.16,11,'smash'],
 Zip:[62,8,131,'jaws',.91,8,'cut'],
 Cling:[2,1,11,'suckers',1.28,10,'drain'],
 Doodle:[3,1,12,'corners',1.36,11,'snare'],
 Bruise:[90,14,258,'px grip',.78,11,'stun'],
 Atlas:[1,1,7,'pillars',1.22,11,'smash'],
 Taffy:[1,1,7,'folds',1.16,9,'bat'],
 Duo:[32,7,109,'° sweep',.68,9,'bat'],
 Skitter:[2,1,12,'legs',1.09,15,'snare'],
 Dusk:[58,18,318,'px night',1.23,8,'shade'],
 Vault:[1,1,8,'arches',1.08,10,'bat'],
 Plummet:[70,15,300,'kg',.98,16,'smash'],
 Poles:[2,1,9,'bands',1.38,9,'magnet'],
 Undertow:[80,19,302,'px tide',1.11,10,'drag'],
 Rush:[1,1,9,'lanes',.92,8,'push'],
 Vortex:[74,9,148,'px',1.14,13,'drag'],
 Tecton:[2,1,10,'plates',1.06,12,'smash'],
 Crack:[1,1,9,'splits',.98,9,'cut'],
 Flint:[1,1,8,'sparks',1.17,8,'burn'],
 Auger:[2,1,12,'threads',.83,10,'cut'],
 Drift:[1,1,9,'flakes',1.52,12,'freeze'],
 Radish:[1,1,8,'roots',1.28,9,'drag'],
 Zenith:[70,19,320,'px shadow',1.24,12,'shade'],
 Flare:[42,10,122,'px',1.04,11,'burn'],
 Slice:[32,6,111,'° open',.75,9,'cut'],
 Surge:[2,2,24,'kV',.84,11,'stun'],
 Solo:[1,1,13,'beats',.69,7,'cut'],
 Filings:[6,3,36,'needles',1.23,12,'magnet'],
 Pop:[2,1,10,'kernels',.94,8,'bat'],
 Buck:[2,1,11,'tines',.75,10,'push'],
 Dealer:[1,1,8,'cards',1.05,8,'cut'],
 Skip:[2,1,10,'skips',1.27,9,'push'],
 Flak:[3,1,14,'plates',1.58,9,'armor'],
 Lucky:[1,1,9,'wilds',1.34,14,'bat'],
 Toot:[1,1,11,'cars',1.44,18,'push'],
 Cinder:[2,1,10,'embers',1.39,11,'burn'],
 Cubit:[1,1,7,'cubes',1.2,11,'freeze'],
 Tether:[1,1,7,'weights',1.56,11,'drag'],
 Tilt:[1,1,5,'balls',1.47,10,'bat'],
 Rollo:[64,11,203,'px wheel',1.5,16,'armor'],
 Trio:[56,12,194,'px jaws',1.21,10,'cut'],
 Centurion:[1,1,10,'ranks',1.38,17,'push'],
 Thud:[1,1,5,'beats',1.17,12,'push'],
 Hitch:[2,1,9,'knots',1.4,11,'drag'],
 Boom:[2,1,10,'links',1.66,17,'burn'],
 Inky:[1,1,10,'blots',1.89,10,'snare'],
 Blink:[1,1,9,'eyes',1.23,15,'stun'],
 Echo:[1,1,6,'echoes',1.51,14,'push'],
 Spot:[8,3,38,'° beam',1.38,8,'shade'],
 Facet:[3,1,12,'facets',1.42,10,'bat'],
 Prism:[2,1,7,'colors',1.02,8,'cut'],
 Bang:[1,1,11,'notes',1.43,14,'stun'],
 Spin:[2,1,10,'spokes',1.31,10,'bat'],
 Chalk:[2,1,10,'steps',1.23,10,'snare'],
 Molt:[1,1,7,'skins',1.48,15,'armor'],
 Gum:[1,1,9,'strands',1.41,7,'snare'],
 Jitter:[2,1,10,'blinks',1.02,8,'cut'],
 Loop:[1,1,7,'loops',1.16,7,'bat'],
}
const densityKnee={Hiss:12,Toad:4,Pip:4,Buzz:5,Wisp:6,Bloom:7,Stack:5,Doze:3,
 Prism:5,Bang:5,Poles:4,Crash:6,Cinder:4,Drift:5,Skitter:5,Tilt:3,Fold:8,Dune:4,Lucky:3}
export const growthUnit=name=>designs[name]?.[3]
function displayedSize(level,count,gain){
 if(!count||level<=count)return level
 return count+floor(Math.sqrt((level-count)/max(1,gain)))*gain
}
export function nextSize(p){
 const def=designs[p.name]
 if(!def)return 1
 const [base,gain,cap]=def,raw=base+gain*attacks(p)
 return p.spec.style==='form'?displayedSize(raw,densityKnee[p.name]||cap,gain):raw
}
export const paperTravel=1.24
// Keep traps away from both starting bodies and from open jaws.
// Use the duel seed so a replay draws the same sequence of candidate positions.
export function trapSite(s){
 const occupied=s.zones.filter(q=>q.trap&&!q.retired&&q.end>s.n)
 let best,clearance=-Infinity
 const margin=96+(s.inset||0)
 for(let i=0;i<40;i++){
  const pick=()=>margin+s.rand()*(900-2*margin)
  const q=pt(pick(),pick())
  const gap=min(...s.balls.map(b=>hypot(q.x-b.x,q.y-b.y)-b.r-125),
    ...occupied.map(z=>hypot(q.x-z.center.x,q.y-z.center.y)-185))
  if(gap>=0)return q
  if(gap>clearance){clearance=gap;best=q}
 }
 return best
}
export const beamRadius=L=>24+.28*L
export const vortexRadius=(L,wave)=>L*(.38+.52*wave)
export const arcGap=L=>6+L
export const arcRadius=L=>(7+L)*.59
export function construct(s,p,t,name,pred){
 const def=designs[name]
 if(!def)return false
 const [base,gain,cap,unit,seconds,d,method]=def
 // Only a landed hit earns more pieces. Recasting into empty space does nothing.
 const steps=s.signature?attacks(p):p.casts-1+p.rank+(s.impact?floor(p.casts/3):0)
 const raw=base+gain*steps
 const level=s.signature?raw:min(cap,raw)
 const o=pt(p.x,p.y),a=towards(o,pred),sign=p.casts%2?1:-1
 const z={p,type:'piece',design:name,o,a,level,sign,center:pt(min(790,max(110,pred.x)),min(790,max(110,pred.y))),
  born:s.n,start:s.n+27,end:s.n+27+round(seconds*120),d,method,parts:[],next:0,spent:0,
  haunt:name==="Wisp"?t.trail.map(q=>pt(q.x,q.y)):null,
 path:p.trail.map(q=>pt(q.x,q.y)),heading:atan2(t.vy,t.vx)}
 z.variant=(p.casts-1)%3
 z.seed=s.seed
 p.stat=level+' '+unit
 if(name==='Arc'){z.angle=s.rand()*T;p.stat=(6+level)*6+' PX WIDE'}
 if(name==='Zenith')p.stat='2 STRIKES'
 if(name==='Dusk')p.stat=round(2*min(110,39+level*.28))+' PX BEAM'
 if(name==='Anchor')p.stat=(14+p.rank*2)+' RAM DMG'
 if(name==='Fold'){
  z.method=['cut','push','freeze'][z.variant]
  p.stat=['CRANE','FROG','BOAT'][z.variant]
 }
 if(name==='Anchor'){z.center=pt(pred.x,pred.y);z.start=z.born;z.d=0}
 if(name==='Lance'){z.start=z.born+18;z.end=z.born+56;p.stat=(1680+100*p.rank)+' PX/S'}
 if(name==='Vortex')z.method='vortex'
 if(s.signature&&name==='Zip'){
  const old=s.zones.filter(q=>q.trap&&q.p===p&&!q.retired&&q.end>s.n)
  // Only replace an open trap. A triggered one finishes its bite.
  if(old.length>=4)s.zones=s.zones.filter(q=>q!==old.find(v=>v.snapped==null))
  Object.assign(z,{trap:true,signature:true,center:trapSite(s),level:76,d:11,method:'stun',end:z.start+780})
  p.castSize=z.level
  s.zones.push(z);return true
 }
 if(s.signature&&name==='Prism'){
  z.fan=z.signature=true
  z.start=z.born+32;z.end=z.start+300
  z.d=prismDamage(p);z.level=p.castSize=5
  const anchor=ray(o,a,min(116,dist2(o,pred)*.4))
  z.pivot=pt(max(55,min(845,anchor.x)),max(55,min(845,anchor.y)))
  z.axis=towards(z.pivot,pred)
  s.zones.push(z);return true
 }
 if(name==='Nova'||name==='Toot'||name==='Zip'){
  const old=s.zones.filter(v=>v.p===p&&v.design===name)
  if(old.length>=4)s.zones.splice(s.zones.indexOf(old[0]),1)
  z.end=z.start+(name==='Zip'?710:2400)
  if(name==='Toot'){
   p.baseSpeed??=p.v
   const scale=s.signature?trainSpeed(p):1+.14*min(7,p.casts)
   p.v=p.baseSpeed*scale
   p.stat=round(100*scale)+'% SPEED'
   z.center.y=100+((p.casts*3+((s.seed>>>2)%4))%4)*225
   z.method='rail';z.d=6
   if(p.followTrack){
    const active=old.find(q=>!q.lost?.size)
    if(active){active.level=level;active.d=9+.37*attacks(p);active.end=s.n+2400;return true}
    for(const q of old)q.end=s.n
    z.d=9+.37*attacks(p)
   }
  }
  if(name==='Nova'){
   z.center=pt(min(721,max(pred.x,179)),min(721,max(pred.y,179)))
   p.stat=(4+(p.starlight||0))+' STAR DMG';z.method='pulse'
  }
  if(name==='Zip'){z.method='stun';p.stat=level+' PX JAWS'}
 }
 if(prepare(s,z)){s.zones.push(z);return true}
 if(s.signature&&p.spec.style==='form'){
  z.signature=true
  // Preserve a readable silhouette as the attack scales. Spend excess growth
  // on speed and reach instead of repeatedly filling the whole board.
  const count=densityKnee[name]||cap
  if(name!=='Fold'&&count&&level>count){
   // Keep the attack readable. Overflow always adds force and cadence.
   const excess=(level-count)/max(1,gain)
   // Additional pieces arrive progressively farther apart, with no final tier.
   z.level=displayedSize(level,count,gain)
   z.d+=excess*.55
   z.end=z.start+max(1,round((z.end-z.start)/(1+.04*excess)))
   if(name!=='Fold')p.stat=z.level+' '+unit
  }
  if(name==='Fold')z.level=1
  p.castSize=z.level
  if(name==='Flare')p.stat=round(24+z.level*.28)+' PX BEAM'
  if(name==='Lucky')z.roll=1+((s.seed>>>3)+5*p.casts+p.banks)%3
  if(name==='Zip'||name==='Nova'||name==='Toot'){
   const old=s.zones.filter(q=>q.p===p&&q.design===name)
   const maxActive=name==='Zip'?3:2
   for(const q of old.slice(0,max(0,old.length-maxActive+1)))q.end=s.n
  }
 }
 s.zones.push(z)
 return true
}
export function pose(z,n){
 const {o,a,sign:S,level:L,center:C,p}=z
 const u=sat((n-z.start)/(z.end-z.start)),r=ease(4*u),wave=sin(PI*u),parts=z.parts=[]
 const x=C.x,y=C.y,flip=S<0
 const from=(x,y)=>flip?pt(900-x,y):pt(x,y)
 function bar(b,c,w=12,skin='rod',color,live=true){
  parts.push({b,c,w,skin,color,live})
 }
 const node=(b,w,skin,color,live=true)=>bar(b,b,w,skin,color,live)
 function chain(points,w,skin,color){
  for(let j=1;j<points.length;j++)bar(points[j-1],points[j],w,skin,color)
 }
 const poly=(o,a,R,count,w,skin,color)=>chain(range(count+1,i=>ray(o,a+T*i/count,R)),w,skin,color)
 const across=(i,total,space)=> (i-(total-1)/2)*space
 const rainbow=['#ff4361','#ff9b46','#ffed59','#6dfc81','#33efff','#898aff','#ef83ff']
 const B=bar,N=node,R=ray,P=pt
 const each=f=>{for(let i=0;i<L;i++)f(i)}
 const each4=f=>{for(let i=0;i<4;i++)f(i*PI/2,i)}
 if(z.reworked&&z.design==='Chime')return bellPose(z,n,N,B)
 if(z.reworked&&z.design==='Poles')return slingPose(z,n,N)
 const X=j=>(x+across(j,L,min(147,840/L))+1800)%900
 if(z.signature){
  // Every moving surface is both the illustration and the collider.
  const around=(j,count,spread)=>P(x+across(j,count,spread)*cos(a+PI/2),y+across(j,count,spread)*sin(a+PI/2))
  const pointAt=(b,c,q)=>P(mix(b.x,c.x,q),mix(b.y,c.y,q))
  const bounce=(v,pad=43)=>{const d=900-2*pad;return 900-pad-abs(((v-pad)%(2*d)+2*d)%(2*d)-d)}
  switch(z.design){
  case 'Zip':{
   if(z.trap){
    const bite=sat((n-(z.snapped??n))/17)
    N(C,L,'jawTrap',null,bite>.14&&!z.retired);return
   }
   // Ratchets creep toward the center, then clamp where the victim stepped.
   const t=min(n,z.snapped??n),v=ease((t-z.start)/98)
   z.anchor??={...C}
   C.x=mix(z.anchor.x,450,.22*v);C.y=mix(z.anchor.y,450,.22*v)
   const bite=z.snapped==null?0:sat((n-z.snapped)/17)
   N(C,L*(1+.08*sin(PI*bite)),'jawTrap',null,bite>.57);return}
  case 'Flare':{
   const fire=u>.31&&u<.76,h=a+S*.23*sat((u-.31)/.45)
   const len=fire?1120*ease((u-.31)*15):1120
   B(o,R(o,h,len),fire?beamRadius(L)*sin(PI*(u-.31)/.45):3,'sunbeam','#ff9229',fire)
   return}
  case 'Hiss':{
   // Compress into a spring before the head darts out.
   each(j=>{
    const q=sat((u-j*.031)*1.54),t=ease((q-.19)*1.36)
    const b=pointAt(o,C,t)
    N(R(b,a+PI/2,(1-t)*67*sin(13*q-j*.41)+sin(PI*t)*42),j?26:45,j?'scale':'snake')
   });return}
  case 'Toad':{
   const q=sat(u*1.32),landing=pointAt(o,C,q),height=113*abs(sin(PI*L*q))
   const frog=P(landing.x,landing.y-height)
   N(frog,46,'frog')
   const tip=R(frog,towards(frog,C),min(dist2(frog,C),194*height/113))
   B(frog,tip,10,'rod','#f74879');N(tip,16,'pivot','#ff92b9')
   return}
  case 'Pip':{
   // The first bounce sends a fruit back toward its owner for a catch.
   each(j=>{
    const q=sat(u*1.36-.32*j/L),b=around(j,L,98)
    const v=sat((q-.55)/.45),tip=pointAt(b,p,v)
    N(P(tip.x,mix(-45,tip.y,min(1,(q/.55)**2))-173*sin(PI*v)),41,'apple')
   });return}
  case 'Buzz':{
   poly(C,u*S,84,6,7,'rod','#e89416')
   each(j=>{
    const q=sat((u-.13-j*.22/L)*1.8)
    N(R(C,j*T/L+S*u*7,72+184*sin(PI*q)-72*q),26,'wasp')
   });return}
  case 'Toot':{
   if(p.followTrack){
    const path=p.track||[],last=path.at(-1)
    if(!last||z.lost?.size)return
    for(let i=0;i<3;i++){
     const b=onRail(path,last.at-102-i*99)
     if(b)N(b,39,i?'car':'engine')
    }
    for(let i=1;i<path.length;i++)B(path[i-1],path[i],12,'rails')
    return
   }
   const age=n-z.start,q=sat(age/69),lead=S>0?900*q:900*(1-q)
   const rear=S>0?0:900
   B(P(rear,y),P(lead,y),13,'rails',null,!z.lost?.size)
   // A short express piston runs the rail after deployment.
   const v=age<=69?lead:bounce(lead+S*(age-69)*(7+min(5,L)),38)
   B(P(v-S*48,y),P(v,y),34,'domino',null,!z.lost?.size);return}
  case 'Lucky':{
   const count=min(L,z.roll)
   for(let j=0;j<count;j++){
    const q=sat((u-.06*j)*1.35),h=a+across(j,count,.6)
    const b=R(C,h+S*5*q,183*(1-q))
    N(b,44,'seven',null,q>.15)
    if(q>.78)N(R(b,h,T*155*(q-.78)),25,'coin2')
   }return}
  case 'Wisp':{
   // A trail of sprites, crossing butterflies, then an inward starfall.
   if(z.variant===1){
    each(j=>{
     const q=sat(u*1.4-.35*j/L),side=j%2?1:-1
     const mid=around(j,L,min(53,310/L))
     const b=R(mid,a+side*PI/2,310*(1-2*q))
     N(R(b,a,side*81*sin(2*PI*q)),31,'wing')
    });return
   }
   if(z.variant===2){
    each(j=>{
     const q=sat(u*1.28-.24*j/L)
     N(R(C,a+j*T/L+S*q*1.3,265*(1-q*q)),25,'pixieStar')
    });return
   }
   const trace=z.haunt
   each(j=>{
    const q=sat(u*1.42-j*.35/L)
    const pos=trace[floor((1-q)*(trace.length-1))]||C
    const b=pointAt(pos,C,ease((q-.5)*2))
    N(R(b,j*T/L+q*4*S,97*sin(q*PI)),29,'spark')
   });return}
  case 'Bloom':{
   const bud=pointAt(o,C,ease(u*2))
   each(j=>{
    const h=a+j*T/L+S*u*3,d=35+184*wave
    B(R(bud,h,d),R(bud,h+.51,d+47),24,'petal')
   })
   N(bud,32,'pivot','#ffbd27');return}
  case 'Stack':{
   each(j=>{
    const b=P(x+S*across(j,L,min(111,810/L)),min(830,y+77))
    const t=sat((u-.47*j/L)*3.2)
    B(b,R(b,-PI/2+S*1.54*t*t,151),25,'domino',null,t>.04)
   });return}
  case 'Doze':{
   each(j=>{
    const q=sat(1.32*u-.32*j/L),b=pointAt(o,C,q)
    const h=171*sin(q*PI)
    N(P(b.x,b.y-h),49,'sheep')
    if(q>.42)N(P(b.x-32*S,b.y-h*.5),29,'bubble')
   });return}
  case 'Prism':{
   if(z.fan){
    const h=z.axis-S*.50*cos(PI*u),open=ease(u*7)*ease((1-u)*9)
    B(o,z.pivot,8,'feeder','#fff',false)
    const colors=['#ff3863','#ff992e','#47ce83','#20b7fe','#8755eb']
    // Five physical strips spanning 104 degrees. Sweeping fills the gaps.
    for(let j=0;j<5;j++){
     const angle=h+(j-2)*.455*open
     const dx=cos(angle),dy=sin(angle)
     const toWall=min((dx>0?900-z.pivot.x:z.pivot.x)/max(1e-7,abs(dx)),(dy>0?900-z.pivot.y:z.pivot.y)/max(1e-7,abs(dy)))
     B(z.pivot,R(z.pivot,angle,toWall*open),17*open,'spectrum',colors[j],open>.12)
    }
    return
   }
   const pivot=pointAt(o,C,.52)
   B(o,pivot,9,'light','#fff')
   each(j=>{
    const h=a+across(j,L,.32)*cos(PI*u)
    B(pivot,R(pivot,h,(145+dist2(pivot,C))*ease(5*u)),10,'light',rainbow[j%rainbow.length])
   });return}
  case 'Bang':{
   each(j=>{
    const q=1.35*u-j*.35/L,b=from(q*1100-100,y+sin(PI*4*q)*93+across(j,L,43))
    B(b,P(b.x,b.y-73),6,'key');N(b,32,'note')
   });return}
  case 'Poles':{
   const h=a+S*wave*.56,d=S>0?237-172*wave:58+188*wave
   const l=R(C,h,d),right=R(C,h+PI,d)
   each(j=>chain(range(9,i=>R(pointAt(l,right,i/8),h+PI/2,sin(i*PI/8)*across(j,L,53))),7,'flux',j%2?'#ff5871':'#4cbfff'))
   N(l,42,'pole','#ff5871');N(right,42,'pole','#4cbfff');return}
  case 'Crash':{
   for(const h of [a,a+PI]){
    const b=R(C,h,30+310*(1-sin(PI*u)))
    B(b,R(b,h,103),42,'ram',null,u<.58)
   }
   if(u>.5)each(j=>N(R(C,a+j*T/L,467*(u-.5)),20,'bolt2'))
   return}
  case 'Cinder':{
   each(j=>{
    const q=sat(1.36*u-.36*j/L),h=PI/2+.48*S
    const b=R(P(x+across(j,L,min(113,800/L)),y),h,648*(q*q-.49))
    B(R(b,h+PI,112),b,15,'comet');N(b,31,'lava')
   });return}
  case 'Nova':{
   const age=max(0,n-z.start),lit=age%132<38,d=135-74*cos(T*age/132)
   for(let j of [-1,1])for(let k of [-1,1])N(R(C,atan2(j,k)+S*age*.011,d),lit?44:19,'littleStar',null,lit)
   return}
  case 'Drift':{
   const d=160*ease(u*3),q=sat((u-.52)/.48)
   for(let j=0;j<6;j++){
    const h=z.heading+j*T/6+S*u*.42
    B(R(C,h,q*d),R(C,h,d),9,'crystal')
   }
   each(j=>N(R(C,z.heading+j*T/L+S*u*.42,d+241*q*q),32,'flake'))
   return}
  case 'Skitter':{
   each(j=>{
    const h=a+j*T/L,q=sat((u-.22*j/L)*1.32)
    const knee=R(C,h+S*.44,182+38*cos(q*PI))
    const claw=R(C,h,168-157*sin(PI*q))
    B(R(C,h,246),knee,9,'bone');B(knee,claw,15,'claw');N(knee,13,'pivot','#ef4082')
   });return}
  case 'Vortex':{
   const b=pointAt(o,C,ease(u*1.33))
   N(R(b,a+S*T*u,103*wave),vortexRadius(L,wave),'twister')
   return}
  case 'Tilt':{
   each(j=>{
    const h=a+across(j,L,.28),d=1110*u+1330*u*u
    N(P(bounce(o.x+d*cos(h)),bounce(o.y+d*sin(h))),39,'pinball')
   });return}
  case 'Fold':{
   const q=ease(u*paperTravel),b=pointAt(o,C,q)
   if(z.variant===0)N(R(b,a+PI/2,81*sin(q*T)) ,48,'crane2')
   if(z.variant===1)N(P(b.x,b.y-147*abs(sin(PI*3*q))),50,'paperFrog')
   if(z.variant===2)N(P(b.x,b.y+49*sin(q*PI*3)),58,'paperBoat')
   return}
  case 'Dune':{
   each(j=>{
    const h=j*T/L+S*u*6,d=239*(1-u*u)+14
    for(let i=0;i<3;i++)B(R(C,h-S*i*.18,d+8*i),R(C,h-S*(i+1)*.18,d+8*(i+1)),13-3*i,'sand',null,false)
    N(R(C,h,d),39,'digger')
   });return}
  }
 }
 switch(z.design){
 case 'Melty':{
  for(let j=0;j<3;j++)for(let i=-4;i<=4;i++){let h=j*T/3+u*3+i*.12;B(R(C,h,48),R(C,h,86+L*r),11,'light','#beff33')}N(C,35,'bomb')
  break}
 case 'Scope':{
  each4(h=>{let b=R(C,h,L*(1-r)+42);B(b,R(b,h,156),7,'needle');N(b,18,'target')});N(C,24,'target',null,u>.33)
  break}
 case 'Hiss':{
  // A hunting serpent follows its own curved route and coils around the mark.
  const path=q=>{
   if(q<.55)return R(P(mix(o.x,x,q/.55),mix(o.y,y,q/.55)),a+PI/2,105*sin(q*17)*sin(q*PI/.55))
   const l=(q-.55)/.45
   return R(C,a+S*7*l,235*sin(PI*l))
  }
  each(j=>{if(u>=.024*j)N(path(u-.024*j),j?30:46,j?'scale':'snake')});break}
 case 'Toad':{
  // Hop between pads and flick the tongue at the landing point.
  const pad=j=>P(65+770*j/(L-1),y+77*cos(j*3))
  each(j=>N(pad(j),43,'lily',null,false))
  const q=sat(u)*L,j=min(L-1,floor(q)),v=q-j,b=pad(j),last=j?pad(j-1):o
  const frog=P(mix(last.x,b.x,v),mix(last.y,b.y,v)-182*sin(v*PI))
  N(frog,46,'frog')
  const fly=R(frog,towards(frog,C),239*max(0,sin(PI*v)))
  B(frog,fly,11,'rod','#ff557f');N(fly,18,'pivot','#ff92b9');break}
 case 'Achoo':{
  each(j=>{for(let i=0;i<5;i++)N(R(R(o,a,880*u-i*41),a+PI/2,across(j,L,112)*u+24*sin(12*u+i)),22,'pollen')})
  break}
 case 'Pip':{
  B(P(x,920),P(x,203),15,'twig');each(j=>{
   const b=P(X(j),160+82*(j%2)),q=sat((u-.11-j*.24/L)*1.55)
   B(P(x,364),b,7,'twig',null,false)
   const drop=q<.62?(q/.62)**2:1-.43*sin((q-.62)*PI/.38)
   N(P(b.x+S*115*max(0,q-.6)*2.5,mix(b.y,848,drop)),46,'apple')
  });break}
 case 'Buzz':{
  each(j=>{
   const b=j?R(C,a+(j-1)*T/6+(j>6?.52:0),j>6?232:134):C
   const q=sat((u-.12-j*.15/L)*2)
   poly(b,PI/6,77*r,6,8,'rod','#ffbc20')
   const bee=R(b,u*T*1.7+j,47)
   N(P(mix(bee.x,x,q*q),mix(bee.y,y,q*q)),24,'wasp')
  });break}
 case 'Chime':{
  each(j=>{let b=P(X(j),0),v=R(b,PI/2+.42*sin(7*u+j),y+93*sin(j));B(b,v,4,'cord',null,false);N(v,47,'bell')})
  break}
 case 'Snip':{
  let q=900*u;B(from(q,0),from(q,900),14,'rod');each(j=>{let b=from(q,(j+.5)*900/L);B(b,from(q+122,b.y),18,'knife')})
  break}
 case 'Brine':{
  // Barbs trail the trident, then turn inward and spear the catch.
  each(j=>{
   let angle=T*j/L+S*(1-u)**2*2.4,rad=55+310*(1-wave)
   B(R(C,angle,rad+54+54*u),R(C,angle,rad-47),12,'spear')
  })
  break}
 case 'Lux':{
  let pts=range(L+1,j=>P(900*j/L,y+(j%2?1:-1)*(59+170*wave)));chain(pts,10,'light');for(let b of pts)B(R(b,0,-31),R(b,0,31),8,'glass')
  break}
 case 'Anchor':{
  N(C,44,'mooring',null,!!p.moor)
  break}
 case 'Floe':{
  each(j=>{let b=P((j%2?1-u:u)*1140-120,(y+j*173)%900);N(b,85,'berg')})
  break}
 case 'Mitt':{
  let h=a+cos(PI*u)*L*.01745;N(R(o,h,320),112,'glove');B(o,R(o,h,320),16,'cord')
  break}
 case 'Daub':{
  let h=1120*u-94;B(from(h,y-L),from(h,y+L),37,'paint');each4((a,i)=>B(from(max(0,h-230),y+across(i,4,L*.5)),from(h,y+across(i,4,L*.5)),L*.2,'ink',rainbow[i]))
  break}
 case 'Wisp':{
  // Light the path the rival actually took, then snap it shut.
  const tracks=z.haunt
  each(j=>{
   const src=tracks?.[floor((tracks.length-1)*j/max(1,L-1))]||R(C,j*T/L,150)
   const b=R(src,j*T/L+S*u,61+116*wave)
   const q=sat((u-.42-j*.25/L)*4)
   const tip=P(mix(b.x,x,q),mix(b.y,y,q))
   N(tip,32,'spark');if(q>0&&q<1)B(b,tip,7,'light')
  });break}
 case 'Scout':{
  each(j=>N(from(u*1700-105-abs(across(j,L,55)),y+across(j,L,72)),46,'jet'))
  break}
 case 'Dart':{
  N(C,54,'target',null,false);each(j=>{let h=a+T*j/L,b=R(C,h,620-840*u);B(R(b,h,101),b,14,'needle');N(R(b,h,95),21,'flight')})
  break}
 case 'Sprout':{
  let stem=range(L+1,i=>P(x+82*sin(i*.63+u*3),900-i*74*r));chain(stem,11,'twig');each(j=>{for(let h of [-1,1])N(R(stem[j+1],h>0?-.45:PI+.45,53),40,'leaf')})
  break}
 case 'Bloom':{
  const bud=P(mix(o.x,x,r),mix(o.y,y,r))
  const open=sin(PI*sat((u-.12)*1.32))
  each(j=>{
   const h=T*j/L+a+S*open*.8,b=R(bud,h,34+open*220)
   B(R(bud,h,22),b,9,'vine',null,false)
   B(b,R(b,h+PI*.68*(1-open),60+open*41),31,'petal')
  });N(bud,45,'pivot','#ffbd27');break}
 case 'Seedling':{
  each(j=>{let h=a+T*j/L,b=R(C,h,71+u*u*433);B(b,R(b,h,46),4,'rod');N(R(b,h,46),21,'seedhead')})
  break}
 case 'Stack':{
  // One falling tile knocks the next down, reversing direction each cast.
  each(j=>{
   const b=P(x+S*across(j,L,min(165,805/L)),min(810,y+117))
   const q=sat((u-j*.64/L)*4)
   B(b,R(b,-PI/2+S*1.53*q*q,211),28,'domino',null,q>.04)
   if(q===1)N(R(b,S>0?0:PI,210),24,'spark')
  });break}
 case 'Triad':{
  for(let j=0;j<3;j++)poly(R(C,j*T/3+u,L),j*T/3-u*2,151,3,11,'glass')
  break}
 case 'Quake':{
  chain(range(2*L+1,j=>P(j*450/L,y+(j%2?1:-1)*202*max(.12,1-3*abs(u-j/(2*L))))),16,'rock')
  break}
 case 'Lance':{
  // The charging lance uses the grip and active edge in strike.
  const tip=R(p,p.bearing??a,245+17*p.rank)
  B(R(p,p.bearing??a,80),tip,13,'joust')
  break}
 case 'Doze':{
  const rail=min(819,y+134)
  B(P(x,rail),P(x,900),13,'twig')
  each(j=>{
   const X=(1200+173*L)*u-j*173-125,b=S===1?X:900-X
   const fly=max(0,1-((b-x)/254)**2)
   N(P(b,rail-(181+42*(j%3))*fly),53,'sheep')
   if(fly>.4)N(P(b-S*76,rail-45*fly),31,'bubble')
  });break}
 case 'Rift':{
  for(let h of [-1,1])chain(range(13,j=>P(x+h*L*wave+sin(j*4)*51,j*75)),14,'crystal')
  break}
 case 'Twirl':{
  chain(range(81,j=>P(11.25*j,y+154*sin(j*L*PI/80+T*u)*sin(j*PI/80))),18,'rubber')
  break}
 case 'Pixel':{
  ['10001','01110','10101','11111','01010'].forEach((row,i)=>[...row].forEach((v,j)=>{if(v==='1')N(P(x+(j-2)*L*2,1040*u-80+(i-2)*L*2),L,'pixel',rainbow[i])}))
  break}
 case 'Amp':{
  for(let h of [-1,1]){N(P(450+h*401,y),68,'speaker');chain(range(21,j=>P(450+h*(373-665*u+51*sin(j*.9)),y+L*(j/10-1))),12,'rod')}
  break}
 case 'Curl':{
  N(C,112,'target',null,false);each(j=>N(R(C,a+j*2.4+u*.9,655*(1-r)+79*sqrt(j)),39,'stone2'))
  break}
 case 'Arc':{
  // Two ends of a single rainbow travel along opposite bearings.
  for(const angle of [z.angle??a,(z.angle??a)+PI]){
  const start=max(0,u*1.56-.66),end=min(1,u*1.56)
  const curve=(f,k)=>R(R(o,angle,1100*f),angle+PI/2,S*sin(PI*f)*168+k*arcGap(L))
  for(let i=0;i<6;i++)chain(range(20,j=>curve(mix(start,end,j/19),i-2.5)),arcRadius(L),'light',rainbow[i])
  }
  break}
 case 'Crust':{
  each(j=>{let h=a+j*PI/4+u*2;for(let i=-3;i<=3;i++)B(C,R(C,h+i*.111,218),14,'cheese','#ffbd50');N(R(C,h,158),29,'pepper')})
  break}
 case 'Drop':{
  each(j=>{let b=P(X(j),860*sat((u-.36)*2)**2);B(b,P(b.x,b.y+143+78*cos(j)),36,'claw')})
  break}
 case 'Crash':{
  // Twin rams meet at the locked position. Their horns throw debris.
  for(const h of [-1,1]){
   const b=P(x+h*(47+806*abs(u-.48)),y)
   B(b,R(b,h>0?0:PI,105),46,'ram',null,u<.56)
  }
  if(u>.48)each(j=>N(R(C,j*T/L+a,1005*(u-.48)),26,'bolt2'))
  break}
 case 'Mason':{
  // Lay a moving arch one masonry course at a time.
  for(let j=0;j<2*L+1;j++){
   const d=134+L*13,m=PI*(.17+1.66*j/(2*L))+S*(u-.5)*2.6
   let b=R(C,m,d+360*(1-ease(3*u-j*.6/L)))
   let w=min(70,d*2.2/(2*L+1))
   B(R(b,m-PI/2,w),R(b,m+PI/2,w),35,'brick')
  }
  break}
 case 'Buzzcut':{
  each(j=>N(from(1080*u-86,y+across(j,L,66)),36,'saw2'))
  break}
 case 'Penny':{
  each(j=>{let q=sat(u*1.25-j*.25/L);N(P(x+across(j,L,77)*q,920-2830*q*(1-q)),37,'coin2')})
  break}
 case 'Knot':{
  chain(range(121,i=>R(C,i*T/120+u,152+117*cos(i*T*L/120))),12,'rope2')
  break}
 case 'Pogo':{
  let h=853-L*abs(sin(T*u));for(let j of [-1,1])chain(range(17,i=>P(x+j*116+12*cos(PI*i),900+(h-900)*i/16)),6,'rod');B(P(x-186,h),P(x+186,h),24,'slab')
  break}
 case 'Nova':{
  const age=n-z.start,lit=age>=0&&age%132<38
  for(let j of [-1,1])for(let k of [-1,1])N(P(x+j*130,y+k*130),lit?51:23,'littleStar',null,lit)
  break}
 case 'Dawn':{
  let b=P(x,1080-1240*u);N(b,L,'sun2');each4(h=>B(R(b,h+u,L),R(b,h+u,L+94),13,'flame'))
  break}
 case 'Ton':{
  let h=914*u*u;B(P(x-331,h),P(x+331,h),12,'rod');each(j=>{for(let k of [-1,1]){let X=x+k*(116+32*j);B(P(X,h-81),P(X,h+81),14,'slab')}})
  break}
 case 'Nibble':{
  each(j=>N(P(X(j),y+58*sin(j*2+u*T)),39,'teeth'))
  break}
 case 'Times':{
  each(j=>{let b=P(X(j),y+177*cos(u*T+j));for(let h of [-1,1])B(R(b,h*.78,-65),R(b,h*.78,65),13,'rod')})
  break}
 case 'Tick':{
  N(C,67,'timer');each4(h=>B(C,R(C,h,L*sat((u-.55)*4)),29,'flame',null,u>.55))
  break}
 case 'Ditto':{
  each(j=>N(R(P(450,450),z.heading+T*j/L+u,212*wave),57,'double'))
  break}
 case 'Butter':{
  // Flip off the spatula, bounce once, land butter-side up.
  each(j=>{
   const q=sat(u*1.42-.42*j/L),h=q<.58?q/.58:(q-.58)/.42
   const top=q<.58?min(225,y*.55):98
   N(P(o.x+(x-o.x)*q*1.38+across(j,L,35),o.y+(y-o.y)*q*1.38-4*h*(1-h)*top),42,'cake2',null,q>0)
  })
  break}
 case 'Grove':{
  // Arrow sprouts a branching canopy facing the arena interior.
  let aim=towards(C,P(450,450)),trunk=R(C,aim,239*ease(2*u))
  B(C,trunk,17,'bamboo')
  each(j=>{
   let b=R(C,aim,(50+156*(j%4)/3)*ease(2*u)),h=aim+(j%2?1:-1)*(.54+.26*(j%5))
   let tip=R(b,h,(195+j*12)*ease(2.7*u-.98*j/L))
   B(b,tip,12,'bamboo');N(tip,32,'leaf')
  })
  break}
 case 'Nacre':{
  let b=P(x,min(840,y+188));each(j=>{let v=R(b,-PI/2+across(j,L,2.5*wave/(L-1)),325);B(b,v,9,'rod');N(v,31,'pearl2')})
  break}
 case 'Bastion':{
  let b=from(41,y);B(b,R(b,(flip?PI:0)-S*1.57*(1-ease(u*1.57)),L),39,'bridge');N(b,72,'castle')
  break}
 case 'Flush':{
  // A row of tents folds outwards, shifting the dangerous ends across the floor.
  const size=min(119,760/L),base=min(810,y+92)
  each(j=>{
   const hinge=min(900-L*size/2,max(L*size/2,x))+across(j,L,size)
   const fall=ease((u-.31-.19*j/L)*2.2)
   const foot=P(hinge,base+(940-base)*fall**4)
   for(const side of [-1,1])B(foot,R(foot,-PI/2+side*(.38+fall*1.39),size*1.2),17,'playing',side>0?'#fb395b':'#19142c')
  })
  break}
 case 'Fold':{
  const count=min(4,1+Math.floor(L/3))
  for(let i=0;i<count;i++){
   const f=sat(1.32*u-i*.097),d=1100*f,tip=R(o,a,d)
   if(z.variant===0)N(R(tip,a+PI/2,60*sin(9*f+i)),51,'crane2')
   if(z.variant===1)N(P(tip.x,tip.y-128*abs(sin(PI*3*f))),52,'paperFrog')
   if(z.variant===2)N(P(S>0?d-80:980-d,y+42*sin(f*12)+i*51),60,'paperBoat')
  }
  break}
 case 'Dune':{
  // Beetles follow the curling lip of a collapsing sand trap.
  each(j=>{
   let h=T*j/L+S*u*5,d=363*(1-u)**1.3+18
   let b=R(C,h,d)
   for(let i=1;i<6;i++){let e=R(C,h-S*i*.115,d+i*12);B(e,b,19-i*2,'sand',null,false);b=e}
   N(R(C,h,d),44,'digger')
  })
  break}
 case 'Knuckle':{
  // Telescoping hook curls around the opponent from the actual glove.
  let tip=R(o,a+S*.92*(u-.5),wave*(Math.hypot(x-o.x,y-o.y)+70)),w=52+L*4
  each(j=>{
   let q=(j+1)/(L+1),b=P(o.x+(tip.x-o.x)*q,o.y+(tip.y-o.y)*q)
   B(R(b,a+S*.92*(u-.5)-PI/2,w*.57),R(b,a+S*.92*(u-.5)+PI/2,w*.57),16,'cuff')
  })
  N(tip,w,'uppercut')
  break}
 case 'Zip':{
  const q=z.snapped==null?0:sat((n-z.snapped)/17)
  N(C,L,'jawTrap',null,q>.57)
  break}
 case 'Cling':
  for(let j=0;j<L;j++){
   const angle=j*T/L+u*S*1.7,anchor=ray(C,angle,294-190*wave)
   bar(C,anchor,6,'cord',null,false);node(anchor,35,'sucker')
  }break
 case 'Doodle':{
  const pts=range(L+1,j=>ray(C,a+j*T/L,167+63*cos(j*4.8)))
  for(let j=0;j<L;j++){
   const k=sat(u*1.65*L-j)
   if(!k)break
   const b=pts[j],c=pts[j+1],tip=pt(mix(b.x,c.x,k),mix(b.y,c.y,k))
   bar(b,tip,14,'ink');if(k<1)node(tip,28,'pen')
  }break}
 case 'Bruise':
  for(let j of [-1,1]){
   const b=pt(x+j*(350-316*ease(u*1.8)),y)
   bar(pt(b.x,y-L),pt(b.x,y+L),45,'vise')
   node(b,65,'mitt')
  }break
 case 'Atlas':
  for(let j=0;j<L;j++){
   let X=min(844,max(56,x+across(j,L,121))),top=900-800*sat(sin(PI*sat((u-j*.049)*1.42)))
   bar(pt(X,936),pt(X,top),39,'column')
   bar(pt(X-55,top),pt(X+55,top),15,'slab')
  }break
 case 'Taffy':{
  let pts=range(2*L+1,j=>pt(j*450/L,y+S*(j%2?-1:1)*(19+181*wave)))
  chain(pts,17,'rubber');break}
 case 'Duo':
  for(let h of [-1,1]){
   const dir=a+h*L*PI/180*cos(u*PI)
   bar(o,ray(o,dir,518),17,'leg')
   bar(ray(o,dir,488),ray(ray(o,dir,504),dir+PI/2*h,89),36,'boot')
  }break
 case 'Skitter':{
  each(j=>{
   const h=a+T*j/L,claw=sat((u-j*.33/L)*1.6)
   const b=R(C,h,438),knee=R(C,h+.24*S,322-131*sin(PI*claw))
   const tip=R(C,h,266-255*sin(PI*claw))
   B(b,knee,10,'bone');B(knee,tip,17,'claw');N(knee,19,'pivot','#f34a91')
   if(claw>.54)B(tip,R(C,h+T/L,135),6,'cord')
  });break}
 case 'Dusk':{
  const b=P(x,109),q=sat((u-.23)*5)
  N(b,76,'moonDisc',null,false)
  B(P(x,173),P(x,173+775*q),min(110,39+L*.28)*wave+1,'moonbeam',null,u>.24)
  break}
 case 'Vault':
  for(let j=0;j<L;j++){
   const X=(j+.5)*900/L,h=210+583*sat(sin(PI*u+j*.54))
   chain(range(11,i=>pt(X+450/L*cos(i*PI/10),900-h*sin(i*PI/10))),14,'arch')
  }break
 case 'Plummet':{
  let w=L*.51,Y=799*sat((u*1.47)**2)
  bar(pt(x,-55),pt(x,Y),6,'chain',null,false)
  bar(pt(x-w,Y),pt(x+w,Y),62,'weight')
  node(pt(x,Y),46,'mass');break}
 case 'Poles':{
  const l=R(C,a,343-239*wave),right=R(C,a+PI,343-239*wave)
  each(j=>chain(range(14,i=>R(P(mix(l.x,right.x,i/13),mix(l.y,right.y,i/13)),a+PI/2,sin(i*PI/13)*across(j,L,118)*(1-wave*.74))),8,'flux',j%2?'#ff5871':'#4cbfff'))
  N(l,45,'pole','#ff5871');N(right,45,'pole','#4cbfff');break}
 case 'Undertow':{
  const X=930-920*u
  const pts=range(30,i=>{let q=i/29;return from(X+L*q*cos(q*4.86),900-q*713+L*q*sin(q*4.86))})
  chain(pts,29,'foam');node(pts.at(-1),49,'curl');break}
 case 'Rush':
  for(let j=0;j<L;j++){
   const v=900*(j+.5)/L,h=(j%2?-1:1)*S,X=450+h*(u*1380-690)
   bar(pt(X-h*232,v),pt(X,v),min(37,272/L),'arrow')
  }break
 case 'Vortex':{
  const eye=P(mix(o.x,x,ease(1.12*u)),mix(o.y,y,ease(1.12*u)))
  N(eye,L*(.48+.52*wave),'twister')
  break}
 case 'Tecton':
  for(let j=0;j<L;j++){
   let X=900*(j+.5)/L,w=425/L,h=sin(u*PI*2+j*1.7)*222
   bar(pt(X-w,y+h-38),pt(X+w,y+h+38),32,'rock')
  }break
 case 'Crack':
  for(let j=0;j<L;j++){
   const dir=a+j*T/L
   chain(range(7,i=>ray(C,dir+sin(i*16+j)*.136,i*68*r)),9,'crystal')
  }break
 case 'Flint':
  for(let j=0;j<L;j++){
   const v=across(j,L,165),q=sat(u*1.34)
   const here=f=>pt(x+v*f,y-860*f+1380*f*f)
   bar(here(max(0,q-.067)),here(q),14,'ember');node(here(q),24,'spark')
  }break
 case 'Auger':{
  const end=ray(o,a,997*r)
  bar(o,end,12,'shaft')
  for(let j=1;j<=L;j++){
   let b=ray(o,a,997*r*j/L),h=85*cos(u*17+j)
   bar(ray(b,a-1.25,h),ray(b,a+1.89,h),18,'bit')
  }break}
 case 'Drift':{
  // Ice grows along six axes before the branches shatter.
  let d=249*ease(2*u),q=sat((u-.58)/.42)
  for(let i=0;i<6;i++){
   let h=i*T/6+z.heading+S*.5*u,b=R(C,h,d)
   B(R(C,h,d*q),b,10,'crystal')
   for(let j of [-1,1])B(R(C,h,d*.67),R(R(C,h,d*.67),h+j*.9,d*.32),8,'crystal')
  }
  each(j=>N(R(C,T*j/L+z.heading+S*.5*u,625*q*q),46,'flake'))
  break}
 case 'Radish':
  for(let j=0;j<L;j++){
   const X=(x+across(j,L,152)+1800)%900,h=866-663*sat(sin(PI*sat(u*1.48-j*.076)))
   bar(pt(X,900),pt(X,h),8,'vine',null,false);node(pt(X,h),58,'root')
  }break
 case 'Zenith':{
  // Curved fire wakes follow the two actual blade swings.
  const second=n-z.start>=27,elapsed=n-z.start-(second?27:0)
  const axis=p.bearing??a,dist=min(610,203+L+max(0,elapsed)*6)
  chain(range(12,j=>R(p,axis+(j-5.5)*.088,dist)),15,'sunEdge','#ffbf23')
  break}
 case 'Flare':{
  // A warning ray locks aim before a single solar lance fires.
  const burn=u>.31&&u<.84,len=1290*ease((u-.31)*9)
  B(o,R(o,a,burn?len:1290),burn?L*(.61+.39*sin((u-.31)*PI/.53)):3,'sunbeam','#ff9229',burn)
  break}
 case 'Slice':{
  const hinge=ray(C,a,-216)
  for(const h of [-1,1]){
   const dir=a+h*L*PI/360*(1-ease(u*1.45))
   bar(ray(hinge,dir,-90),ray(hinge,dir,690),18,'knife')
   node(ray(hinge,dir,-117),44,'handle',null,false)
  }
  node(hinge,21,'pivot');break}
 case 'Surge':{
  let gap=48+L*12
  for(let j of [-1,1]){
   const b=pt(x,y+j*gap)
   node(b,45,'electrode')
   chain(range(10,i=>pt(x+sin(i*18+floor(u*17))*sin(i*PI/9)*gap*.56,y+j*gap*i/9)),13,'bolt')
  }break}
 case 'Solo':{
  for(let j=0;j<L;j++){
   const X=900*(j+.5)/L,q=sat(u*2-j/L)
   bar(pt(X,y-155),pt(X,y+155),3,'staff',null,false)
   node(pt(X,y+132*cos(PI*q)),33,'note')
  }break}
 case 'Filings':
  for(let j=0;j<L;j++){
   const h=T*j/L+S*u,dir=h+sin(j*6.88+u*8)*.86
   const b=ray(C,h,300-215*wave)
   bar(b,ray(b,dir,97),9,'needle')
  }break
 case 'Pop':
  for(let j=0;j<L;j++){
   const b=pt((x+across(j,L,138)+1800)%900,y+63*sin(j*2.5))
   const q=sat(1.6*u-.56*j/L)
   if(q<1){
    const popped=q>.34
    node(pt(b.x,b.y+116-(popped?355*sin(PI*(q-.34)/.66):0)),popped?44:22,popped?'corn':'seed',null,popped)
   }
  }break
 case 'Buck':
  for(let h of [-1,1]){
   let prev=ray(o,a,62)
   for(let j=0;j<L;j++){
    const q=(j+1)/L,b=ray(o,a+h*(.58*q+.11),65+556*q*r)
    bar(prev,b,16,'bone')
    bar(b,ray(b,a-h*.83,95),13,'tine')
    prev=b
   }
  }break
 case 'Dealer':
  for(let j=0;j<L;j++){
   const b=ray(C,a+T*j/L+u*S*1.64,257-167*wave)
   node(b,54,'card',j%2?'#ff487c':'#81daff')
  }break
 case 'Skip':
  for(let j=0;j<L;j++){
   let q=u*L-j
   if(q<0||q>1.5)continue
   const b=from(min(1,u)*900,y-152*abs(sin(PI*u*L)))
   node(b,51,'stone')
   bar(from(900*j/L-69,y),from(900*j/L+69,y),14,'wake')
  }break
 case 'Flak':
  for(let j=0;j<L;j++){
   const dir=j*T/L+a+u*S*1.8,h=103+sat((u-.48)*2.6)*514
   bar(ray(p,dir-.29,h),ray(p,dir+.29,h),16,'shield')
  }break
 case 'Lucky':{
  each(j=>{
   const q=ease((u-.23-j*.28/L)*3)
   const b=P(X(j),y+sin(j+u*18)*196*(1-q))
   N(b,51,'seven',null,q>.42)
   if(q>.97)N(P(b.x,b.y-272*sin((u-.5)*PI*2)),23,'coin2')
  });break}
 case 'Toot':{
  const span=900*sat((n-z.start)/69)
  B(P(S>0?0:900,y),P(S>0?span:900-span,y),15,'rails',null,!z.lost?.size)
  break}
 case 'Cinder':{
  each(j=>{
   const q=sat(u*1.53-.48*j/L)
   const b=P(X(j),877*q*q-22)
   B(R(b,-1.32,143),b,19,'comet');N(b,32,'lava')
   if(q>.83)for(let i of [-1,1])N(P(b.x+i*(q-.83)*1100,b.y-290*sin((q-.83)*17)),25,'lava')
  });break}
 case 'Cubit':
  for(let j=0;j<L;j++){
   const b=pt(x+across(j,L,101),y+152*sin(u*5+j))
   node(b,61,'cube')
  }break
 case 'Tether':
  for(let j=0;j<L;j++){
   let b=pt((x+across(j,L,187)+1800)%900,0)
   let ball=ray(b,PI/2+.67*cos(u*PI*2+j),max(226,y))
   bar(b,ball,8,'chain',null,false);node(ball,59,'mace')
  }break
 case 'Tilt':{
  const reflect=v=>43+814-abs(((v-43)%1628+1628)%1628-814)
  each(j=>{
   const h=a+across(j,L,.45),d=1910*u
   N(P(reflect(o.x+d*cos(h)),reflect(o.y+d*sin(h))),42,'pinball')
  })
  break}
 case 'Rollo':{
  const b=from(-L+(900+L*2)*u,y+S*134*sin(u*T))
  node(b,L,'tire');break}
 case 'Trio':
  for(let j=0;j<3;j++){
   const h=a+T*j/3+.8*u,b=ray(C,h,332-279*wave)
   bar(ray(b,h+1.13,L),b,18,'jaw')
   bar(ray(b,h-1.13,L),b,18,'jaw')
  }break
 case 'Centurion':
  for(let j=0;j<L;j++){
   const b=from(-180+1380*u,(y+across(j,L,116)+1800)%900)
   bar(b,ray(b,flip?PI:0,132),8,'spear')
   node(b,42,'helm')
  }break
 case 'Thud':
  for(let j=0;j<L;j++){
   const q=u*L-j
   if(q<0||q>1)continue
   const b=pt(x,max(y,324)-288*abs(cos(q*PI)))
   bar(pt(b.x-135,b.y),pt(b.x+135,b.y),53,'hammer')
  }break
 case 'Hitch':
  for(let j=0;j<L;j++){
   const b=ray(C,a+j*T/L,287-234*r)
   bar(b,ray(C,a+(j+1)*T/L,287-234*r),9,'rope')
   node(b,29,'knot')
  }break
 case 'Boom':
  for(let j=0;j<L;j++){
   const b=ray(C,a+j*2.4,j*38),q=u*1.44-.87*j/L
   if(j)bar(b,ray(C,a+(j-1)*2.4,(j-1)*38),6,'cord',null,false)
   if(q<.46)node(b,q<.2?38:105,q<.2?'bomb':'blast',null,q>=.2)
  }break
 case 'Inky':
  for(let j=0;j<L;j++)node(ray(C,j*2.4+a,92*sqrt(j)),42+44*r,'blot')
  break
 case 'Blink':
  for(let j=0;j<L;j++){
   let q=sin(PI*sat(1.35*u-j*.42/L))
   node(ray(C,j*2.4+a,j*35),32+54*q,'eye',null,q>.53)
  }break
 case 'Echo':
  for(let j=0;j<L;j++){
   let q=(u*1.2-j*.13)
   if(q>=0&&q<=1)node(ray(o,a,q*982),61,'clone')
  }break
 case 'Spot':
  const lamp=pt(450,0),angle=towards(lamp,C)+S*.89*cos(PI*u),width=L*PI/360
  for(let j=-5;j<=5;j++){
   const h=angle+width*j/5
   bar(lamp,ray(lamp,h,1150),10+width*65,'spotlight')
  }
  node(lamp,51,'lamp');break
 case 'Facet':
  poly(C,a+S*u*2.1,266-155*wave,L,14,'glass')
  break
 case 'Prism':{
  const tip=R(o,a,dist2(o,C)*.51)
  B(o,tip,10,'light','#fff')
  each(j=>{
   const h=a+across(j,L,.34)*wave
   const b=R(tip,h,491)
   B(tip,b,10,'light',rainbow[j%rainbow.length]);B(b,R(b,h+S*1.35*wave,263),9,'light',rainbow[j])
  });break}
 case 'Bang':{
  // A chord travels on a stave. Only inked notes and their stems hit.
  each(j=>{
   const q=u*1.38-.38*j/L,b=from(1080*q-90,y+sin(q*T*1.7)*115+across(j,L,43))
   B(b,P(b.x,b.y-78),6,'key');N(b,36,'note')
  })
  break}
 case 'Spin':
  node(C,54,'hub');for(let j=0;j<L;j++){
   const h=a+T*j/L+S*5*(1-(1-u)**2)
   bar(ray(C,h,50),ray(C,h,300),24,'paddle',rainbow[j%7])
  }break
 case 'Chalk':
  chain(range(2*L+1,j=>pt(x+(ceil(j/2)-L/2)*min(172,900/L),y-(floor(j/2)-L/2)*min(129,680/L)+S*124*cos(PI*u))),15,'chalk')
  break
 case 'Molt':
  for(let j=0;j<L;j++){
   const b=z.path.at(-1-floor(j*z.path.length/L))||o
   node(ray(b,towards(b,C),hypot(C.x-b.x,C.y-b.y)*r*(1-j*.092)),54,'husk')
  }break
 case 'Gum':
  for(let j=0;j<L;j++)bar(ray(C,T*j/L,397),p,15,'gum')
  break
 case 'Jitter':
  for(let j=0;j<L;j++){
   const b=ray(C,a+T*j/L,208)
   const lit=floor(u*L)===j
   node(b,37,'ghost',null,lit)
   if(lit)bar(b,C,24,'blink')
  }break
 case 'Loop':
  chain(range(L*13+1,j=>pt(900*j/(L*13)+82*cos(T*j/13+T*u),y+125*sin(T*j/13+T*u))),13,'spring')
  break
 }
}
function dist2(b,c){return hypot(b.x-c.x,b.y-c.y)}
export const initialSize=name=>designs[name]?.[0]??1
