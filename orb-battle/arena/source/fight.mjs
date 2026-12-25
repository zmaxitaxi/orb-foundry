import {chargeTicks,aimSling,drawField} from './kinetics.mjs'
import {boosted,traitFactor,adjustment} from './specialists.mjs'
import {layTrack} from './track.mjs'
import {abilityInterval,prismDamage,recordContact,hasTempo,haste,solarBolts,volley,returnBonus,packLimit,moonLimit,fireCount,spinSpeed,spikeLength,sniperRecovery,hunterSpeed,starPower,tridentBase,ramPower,burst} from './growth.mjs'
import {signatureTuning,attackGrowth} from './signature-tuning.mjs'
import {windup,followThrough} from './signature.mjs'
import {closest,edges as bladeEdges,touch,crossing} from './contact.mjs'
import {response,impulse,surface,rebound} from './momentum.mjs'
import {impactTuning} from './impact-tuning.mjs'
import {bossStep} from './bosses.mjs'
import {tuning} from './tuning.mjs'
import {ordnance,stance,sight} from './action.mjs'
import {finaleParts} from './finale.mjs'
import {construct,pose} from './setpieces.mjs'
import {roster} from './roster.mjs'
export const HZ=120,CAPTURE=.565
export function rng(seed){
 let x=seed>>>0
 return ()=>{x=(x+0x6d2b79f5)|0;let z=Math.imul(x^x>>>15,1|x);z^=z+Math.imul(z^z>>>7,61|z);return ((z^z>>>14)>>>0)/4294967296}
}
const {max,min,cos,sin,PI,hypot,atan2,round,abs,sqrt}=Math,tau=2*PI
const clamp=(x,a,b)=>max(a,min(b,x))
export const dist=(p,t)=>hypot(p.x-t.x,p.y-t.y)
const at=(p,a,r)=>({x:p.x+cos(a)*r,y:p.y+sin(a)*r})
const aim=(p,t)=>atan2(t.y-p.y,t.x-p.x)
const xy=p=>({x:p.x,y:p.y})
const inside=(p,r=12)=>({x:clamp(p.x,r,900-r),y:clamp(p.y,r,900-r)})
function seg(p,a,b){
 const x=b.x-a.x,y=b.y-a.y,u=clamp(((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1),0,1)
 return hypot(p.x-a.x-u*x,p.y-a.y-u*y)
}
export function enemy(s,p,origin=p){
 if(!s.squads)return s.balls[1-p.i]
 let target,best=Infinity
 for(const t of s.balls)if(t.team!==p.team){
  const gap=t.hp?dist(origin,t)-t.r:Infinity
  if(!target||gap<best){target=t;best=gap}
 }
 return target
}
function formation(s,teams){
 const width=900-2*s.inset
 for(const [team,list] of teams.entries()){
  const cols=Math.ceil(list.length/4),rows=Math.ceil(list.length/cols)
  const dx=width/(2*cols),dy=width/rows
  const members=s.balls.filter(p=>p.team===team)
  const fit=min(1,(min(dx,dy)-6)/(2*max(...members.map(p=>p.r))))
  for(const p of members){
   const col=Math.floor(p.slot/rows),count=min(rows,list.length-col*rows)
   p.r=Math.floor(p.r*fit)
   p.x=450+(team?1:-1)*(col+.5)*dx
   p.y=450+(p.slot%rows-(count-1)/2)*dy
  }
 }
}
export function setup(left,right,seed,options={}){
 const rand=rng(seed)
 const entries=options.squads?.flatMap((list,team)=>list.map((e,slot)=>({...e,team,slot})))
 const balls=(entries?.map(e=>e.name)||[left,right]).map((name,i)=>{
  const {team,slot,hp,radius}=entries?.[i]||{team:i,slot:0}
  const spec=roster[name],dir=team*PI+(rand()-.5)*2.3,v=455+rand()*145
  const maxHp=name==="Rime"?1:clamp(round(hp||options.hp?.[i]||spec.health||100),1,9999)
  return {team,slot,maxHp,blinks:22,i,name,spec,c:spec.c,x:(i?680:220)+rand()*80-40,y:200+500*rand(),r:clamp(round(radius||options.radius?.[i]||spec.radius||54),26,144),vx:v*cos(dir),vy:v*sin(dir),v,
   power:0,rank:0,readyAt:8*HZ,ultimates:0,hp:maxHp,hits:0,total:0,stolen:0,banks:0,casts:0,charge:0,stat:'',angle:rand()*tau,trail:[],next:round(40+rand()*90),hit:-500,bank:-500,cast:-500,
   stun:0,slow:0,silence:0,shield:0,reflect:0,suck:0,dash:0,last:4,contact:0,marks:[],orbit:[],side:team?-1:1}
 })
 const s={squads:!!entries,inset:options.inset||0,n:0,seed,rand,balls,shots:[],zones:[],effects:[],events:[],queue:[],done:false,winner:null,serial:0}
 if(entries)formation(s,options.squads)
 for(let p of balls){
  if(p.name==='Halo')for(let i=0;i<3;i++)moon(p,i*tau/3)
  if(p.name==='Pack')spawn(s,p,p,'mini',4,451,rand()*tau,12,9,24)
  if(p.name==='Foil')p.reach=208
 }
 return s
}
function moon(p,a){p.orbit.push({x:p.x+cos(a)*138,y:p.y+sin(a)*138,u:cos(a)*138,v:sin(a)*138,dx:-sin(a)*480,dy:cos(a)*480,trail:[]})}
function later(s,time,f){s.queue.push({n:s.n+max(1,round(time*HZ)),f})}
function emit(s,p,kind,pos=p,value=0){
 if(kind==='hit'&&p.lastSound===s.n&&s.events[p.hitIndex]?.kind==='hit'){
  s.events[p.hitIndex].value+=value;return
 }
 if(kind==='hit'){p.lastSound=s.n;p.hitIndex=s.events.length}
 if(kind==='cast'||kind==='moon'||kind==='cut'||kind==='rattle'&&passive.has(p.name))p.cue=s.n
 s.events.push({kind,n:s.n,i:p.i,name:p.name,x:pos.x,y:pos.y,value})
}
function fx(s,p,kind,pos,dur,extra={}){
 s.effects.push({kind,i:p.i,c:p.c,...xy(pos),born:s.n,life:round(dur*HZ),...extra})
}
function heal(s,p,d){
 const v=min(d,p.maxHp-p.hp)
 if(v>0&&p.hp>0){p.hp+=v;p.stolen+=v;fx(s,p,'heal',p,.62,{v});emit(s,p,'heal',p,v)}
}
function stop(s,p,point,a,weight,target,block=false){
 fx(s,p,'contact',point,.155,{a,weight,victim:target?.i,material:response[p.name]})
 if(s.signature&&!block){
  // Keep the exposure clock running through hitstop. Each victim owns its own flash.
  if(!(target.inkUntil>s.n)){
   target.inkAt=s.n
   target.inkUntil=s.n+28
  }
 }else if(!s.signature&&!(s.flashUntil>s.n)){
  s.flash={...xy(point),i:p.i,victim:target?.i,a,weight,born:s.n,block}
  s.flashUntil=s.n+42
 }
 if(!(s.thaw>s.n)){
  s.hold=s.signature?(block?1:weight===3?7:weight===2?4:2):weight===3?8:weight===2?5:3
  s.freeze=s.hold
  s.thaw=s.n+13
 }
}
function damage(s,p,t,d,tag='',pos=p,physical=false){
 if(t.hp<=0||p.hp<=0||p.team===t.team)return
 if(t.shield>s.n){if(!(t.blockedAt>s.n)){emit(s,t,'block',t);t.blockedAt=s.n+7}fx(s,t,'guard',t,.24);return}
 if(t.name==='Rime'&&t.blinks>0&&tag!=='verdict'){
  t.shatter={x:t.x,y:t.y,n:s.n}
  const burst=p.spec.boss&&p.spell?.ultimate
  const crush=p.name==='Reef'?p.casts%2===0||burst:burst&&(!p.spell.hitsCharged||p.ultimates%2===0)
  if(burst)p.spell.hitsCharged=true
  t.blinks=max(0,t.blinks-(p.name==='Reef'&&burst&&p.ultimates%2===0?3:crush?2:1));t.shield=s.n+38
  const a=aim(p,t)+s.rand()*1.5-.75
  warp(s,t,inside(at({x:450,y:450},a,410),s.inset+t.r))
  t.vx=620*cos(a);t.vy=620*sin(a);emit(s,t,'block');return
 }
 if(tag==='infection'){
  t.infection=(t.infection||0)+1
  if(t.infection>=3){d+=10;t.infection=0;fx(s,p,'explode',t,.47);emit(s,p,'split',t)}
  else fx(s,p,'mark',t,.65,{target:t,mark:'germ',v:t.infection})
 }
 if(tag==='cling'||tag==='straw'){
  const token=++s.serial,straw=tag==='straw'
  p.link=token
  for(let j=1;j<=(straw?6:5);j++)later(s,.23*j,()=>{
   if(p.link!==token||!t.hp)return
   if(straw?dist(p,t)>min(730,380+p.casts*56):t.bank>=start){p.link=0;fx(s,p,'snap',t,.32);return}
   damage(s,p,t,straw?2:1,'drain');emit(s,p,'pulse',t,j)
   if(straw)p.r=min(89,54+p.stolen)
  })
  const start=s.n
  fx(s,p,'link',p,straw?1.42:1.18,{p,target:t,token,straw})
 }
 if(tag==='ink')zone(s,p,t,'pool',79,2,.14,1.33,'ice',{period:80})
 if(tag==='mitt')p.next=max(s.n+52,p.next-25)
 // Weight regular hits and recovery separately. Keep ultimate damage predictable.
 if(!p.spec.boss&&s.finale?.struck!==s.n&&d>1){
  const growth=s.signature?attackGrowth(p.name,p.rank):1
  // A wounded fighter gets more force from a landed attack. No change to aim,
  // collision checks, ultimate damage, or the opponent's existing upgrades.
  const deficit=s.signature?max(0,t.hp/t.maxHp-p.hp/p.maxHp):0
  const pressure=s.signature?1.045+1.35*deficit:1
  if(p.specialist){
   if(boosted(p,s,t)){d*=traitFactor(p);p.triggered=s.n}
   d*=adjustment[p.name]??1
  }
  const exact=d*growth*pressure*(s.closeCombat?.97:1)*(s.signature?signatureTuning[p.name]??1:1)*(s.impact?(impactTuning[p.name]||1):1)*(tuning[p.name]||1)**.72+(p.rounding||0)
  d=max(1,round(exact));p.rounding=clamp(exact-d,-.5,.5)
 }
 const a=pos.gap!=null&&s.impact?pos.a:aim(pos,t),v=min(t.hp,max(1,round(d*(s.n>35*HZ?1.65:1))))
 if(t.name==='Ditto')t.memory=p.trail.slice(-35).reverse().map(xy)
 if(t.name==='Fury'&&t.hp>t.maxHp/2&&t.hp-v<=t.maxHp/2)emit(s,t,'slam',t,5)
 recordContact(s,p,physical)
 earn(s,p,v);earn(s,t,v*.5)
 p.hits++;p.total+=min(v,t.hp);t.hp=max(0,t.hp-v);t.hit=s.n;t.last=v
 if(s.impact&&physical&&response[p.name]&&physical!=='blade')impulse(s,p,t,a,v,pos)
 else{
 const knock=min(470,60+v*25)
 t.vx+=cos(a)*knock;t.vy+=sin(a)*knock
 }
 if(s.impact&&physical){
  if(s.signature){
   s.lastDamage=s.lastExchange=s.n
   p.contacts=(p.contacts||0)+1
   // A heavy contact fills one extra pip. Passive damage never charges.
   if(!p.specialist&&s.finale?.p!==p)p.pips=min(6,(p.pips||0)+(v>=21?2:1))
   p.meter=p.pips/6
   if(p.name==='Rift'&&physical==='blade')p.hooks=(p.hooks||0)+1
  }
  const point=at(t,a,-t.r)
  emit(s,p,'hit',point,v)
  stop(s,p,point,a,v>=15?3:v>=7?2:1,t)
  if(!t.hp)s.hold=0
  if(pos.gap!=null&&['crush','cut','bank','shock','burst','shot'].includes(response[p.name]))rebound(t,pos,s.n)
 }else{emit(s,p,'hit',t,v);fx(s,p,'hit',at(t,a,-t.r*.65),.32,{a,v})}
 const last=s.effects.findLast(e=>e.kind==='number'&&e.i===p.i&&e.victim===t.i)
 if(last&&s.n-last.born<14&&dist(last,t)<131){
  last.v+=v;last.life=s.n-last.born+47
 }else fx(s,p,'number',t,.41,{a,v,victim:t.i,slot:t.x<450?2:0})
 if(tag==='drain'){heal(s,p,min(4,Math.ceil(v/2)));fx(s,p,'heart',t,.45,{target:p})}
 if(tag==='ice'||tag==='web')t.slow=max(t.slow,s.n+100)
 if(tag==='stun')t.stun=max(t.stun,s.n+36)
 if(tag==='jam'){t.silence=s.n+115;t.next+=56;fx(s,p,'scramble',t,.71,{target:t})}
 if(tag==='hook'){t.vx=-cos(a)*1180;t.vy=-sin(a)*1180;fx(s,p,'chain',p,.34,{target:t})}
 if(tag==='burn'||tag==='venom'||tag==='leech'||tag==='card'){
  let count=tag==='venom'?5:3
  if(!t.dots||t.dots<s.n){fx(s,p,'mark',t,count*.32,{target:t,mark:tag,v:count});t.dots=s.n+count*.32*HZ}
  for(let j=1;j<=count;j++)later(s,j*.32,()=>{damage(s,p,t,tag==='card'?2:1,tag==='leech'?'drain':'');fx(s,p,tag==='card'?'spark':'drip',t,.33)})
 }
}
function spawn(s,p,o,type,d,speed,a,life=2,banks=0,r=14,tag='',extra={}){
 if(type==='wing')extra.pair=p.casts

 if(type==='needle'&&p.name==='Stitch')extra.pin=xy(o)
 const m={id:++s.serial,p,type,d,...inside(o,r),vx:speed*cos(a),vy:speed*sin(a),speed,r,banks,tag,born:s.n,end:s.n+round(life*HZ),trail:[],...extra}
 s.shots.push(m);return m
}
function zone(s,p,o,type,r,d,delay,life,tag='',extra={}){
 let z={p,...xy(o),type,r,d,born:s.n,start:s.n+round(delay*HZ),end:s.n+round((delay+life)*HZ),tag,next:0,blocked:0,...extra}
 s.zones.push(z);return z
}
function warp(s,p,to){
 fx(s,p,'portal',p,.48);p.trail=[];Object.assign(p,inside(to,p.r));fx(s,p,'portal',p,.48)
}
function drive(s,p,a,v,d,time=.27,tag=''){
 p.vx=v*cos(a);p.vy=v*sin(a);p.dash=s.n+round(time*HZ);p.dmg=d;p.tag=tag
 fx(s,p,'dash',p,time,{a,target:p})
}
function bank(s,p){
 const t=enemy(s,p),b=++p.banks,n=s.n
 if(s.signature&&p.name==='Thud')p.weight=(p.weight||0)+1
 p.bank=n;emit(s,p,'bank');fx(s,p,'bank',p,.23)
 const wall=inside(p,0)
 if(p.x<=s.inset+p.r+.1)wall.x=0;else if(p.x>=900-s.inset-p.r-.1)wall.x=900
 if(p.y<=s.inset+p.r+.1)wall.y=0;else if(p.y>=900-s.inset-p.r-.1)wall.y=900
 const angle=aim(wall,p)
 wallMove(s,p,t,wall,angle,b)
 if(p.falling>n&&wall.y===900){
  for(let i of [-1,1])for(let j=1;j<=min(5,1+p.casts);j++){
   const x=p.x+i*149*j
   if(x>0&&x<900)zone(s,p,{x,y:900},'spear',28,5,.1*j,.49,'',{a:-PI/2,to:{x,y:900-136-j*45},once:true})
  }
  p.falling=0;p.dash=n;emit(s,p,'slam',wall,4)
  zone(s,p,wall,'wave',674,13,.01,.61,'',{once:true})
 }
 const fan=(type,count,d,bounces=0,tag='')=>{
  emit(s,p,'cast')
  for(let j=0;j<count;j++)spawn(s,p,p,type,d,600,angle+2.28*((j+.5)/count-.5),1.9,bounces,13,tag)
 }
 switch(p.name){
 case 'Halo':
  if(!s.signature&&b%4===0&&p.orbit.length>=3){
   const orbit=p.orbit.slice().sort((u,v)=>aim(p,u)-aim(p,v))
   stroke(s,p,[...orbit,orbit[0]],'circuit',5,.14,.37,7,'stun',{linked:true,speed:7})
  }
  if(p.orbit.length<(s.signature?moonLimit(p):7)&&n-(p.lastMoon||-100)>65){moon(p,angle);p.lastMoon=n;let m=p.orbit.at(-1);m.u*=.46;m.v*=.46;emit(s,p,'moon',p,p.orbit.length)}break
 case 'Pack':if(!(b%2)&&s.shots.filter(m=>m.p===p).length<(s.signature?packLimit(p):7)){spawn(s,p,p,'mini',4,min(735,460+13*b),aim(p,t)+.48*sin(b),13,9,27);emit(s,p,'cast')}break
 case 'Thorn':
  if(!s.zones.some(z=>z.p===p&&dist(z,wall)<66)){
   if(!s.signature&&p.briar&&dist(wall,p.briar)<500)stroke(s,p,[p.briar,inside(at(wall,angle,100)),wall],'vine',4,.21,1.7,8,'web')
   if(s.signature){
    const thorns=s.zones.filter(z=>z.type==='spike'&&z.p===p)
    if(thorns.length>=8)thorns[0].end=n
    p.stat='Spikes '+min(8,thorns.length+1)
   }
   p.briar=xy(wall)
   zone(s,p,wall,'spike',s.signature?spikeLength(p,b):min(135,56+9*b)+p.rank*18,11,.17,45,'',{a:angle,period:88});emit(s,p,'cast')
  }break
 case 'Spool':if(p.pin&&dist(wall,p.pin)>109){zone(s,p,wall,'wire',8,5,.12,min(10,5+b*.35),'',{to:p.pin,period:100});emit(s,p,'cast')};p.pin=wall;break
 case 'Tangle':zone(s,p,wall,'web',9,6,.11,min(8,3.4+.4*b),'web',{to:p,period:85});emit(s,p,'cast');break
 case 'Puff':p.r=min(108,p.r+4);break
 }
}
function sip(s,p,t,j){
 const amount=min(4,t.hp)
 if(!amount||t.shield>s.n)return
 damage(s,p,t,amount,'pulse')
 heal(s,p,j===0?amount:min(3,amount));emit(s,p,'pulse',t,j);fx(s,p,'heart',t,.19,{target:p})
}
function unlatch(s){
 const {p,t}=s.latch,a=aim(t,p)
 p.vx=cos(a)*826;p.vy=sin(a)*826;t.vx=-cos(a)*780;t.vy=-sin(a)*780
 s.latch=null
}
function contact(s,p,t){
 if(p.spec.boss||p.spec.weapon||s.n<p.contact||p.name==='Foil')return
 p.contact=s.n+56
 let v=3,tag=''
 switch(p.name){
 case 'Nectar':
  if(t.shield>s.n||s.latch)break
  s.latch={p,t,start:s.n};p.contact=s.n+181;t.contact=s.n+65
  p.dash=t.dash=0;fx(s,p,'bite',t,.46)
  sip(s,p,t,0);return
 case 'Pack':v=8;break
 case 'Thorn':v=8;tag='';break
 case 'Toad':v=3;tag='venom';break
 case 'Maw':if(p.charge)emit(s,p,'slam',p,p.charge);if(p.charge)fx(s,p,'discharge',p,.47,{a:aim(p,t),v:p.charge});v=6+p.charge*2;p.charge=0;break
 case 'Puff':v=round(5*(p.r/54)**2);break

 case 'Fury':v=4+Math.floor((100-100*p.hp/p.maxHp)/14);break
 case 'Ton':v=6+min(12,p.casts);break
 case 'Nibble':v=3;tag='leech';break
 case 'Coil':case 'Grind':v=7;break
 }
 if(p.dash>s.n){v=max(v,p.dmg);tag=p.tag||tag;p.dash=0}
 damage(s,p,t,v,tag,p,true)
}
// Each move resolves against current positions. A lock stores a point, not a guaranteed hit.
function fireArm(s,p,t,j=0){
 if(p.silence>s.n||p.stun>s.n)return
 const id=p.name,[v,d,r,len]=ordnance[id],a=p.bearing=sight(p,t)
 const muzzle=at(p,a,min(len,max(54,dist(p,t)-t.r-r)))
 const dir=a+(id==='Dealer'?j*(s.signature?.36-.025*(p.casts%4):.25):0)
 const speed=s.signature&&id==='Scope'?v+550:v
 if(s.impact&&!j){
  const kick=id==='Scope'?390:id==='Anchor'?305:160
  p.vx-=cos(dir)*kick;p.vy-=sin(dir)*kick
 }
 p.fired=s.n
 const m=spawn(s,p,muzzle,'ordnance',d,speed,dir,2,0,r,id==='Anchor'?'hook':'',{
  model:id,source:p,deploy:!j&&id!=='Rivet'&&!(s.signature&&['Scope','Dealer','Pixel','Brine','Inky','Grove'].includes(id)),range:max(20,dist(muzzle,t)),travel:0
 })
 if(s.signature){
  if(id==='Dealer'){m.banks=j?1:0;m.d=j?5:9}
  if(id==='Pixel'){m.r+=j*3;m.d+=j;m.banks=0}
  if(id==='Brine'){m.d=tridentBase;m.back=46+5*p.rank}
  if(id==='Scope'){m.banks=1;p.next=min(p.next,s.n+sniperRecovery(p))}
  if(id==='Grove'){m.d=j?5:9;if(!j)m.pin=xy(muzzle);m.banks=1}
  if(id==='Inky'){m.tag='drain';m.d=11}
 }
 if(id==='Brine'||id==='Anchor')p.thrown=m
 if(j===0||id!=='Dealer')emit(s,p,'launch',m)
 if(id==='Rivet'&&!j){
  const last=s.zones.findLast(z=>z.p===p&&z.fire)
  if(s.signature){
   const guns=s.zones.filter(z=>z.p===p&&z.type==='cannon')
   if(guns.length>=2)guns[0].end=s.n
   if(last)last.fire=max(38,last.fire-18)
  }
  if(last&&!s.signature)stroke(s,p,[xy(last),xy(p)],'circuit',5,.27,2.2,11)
  zone(s,p,p,'cannon',30,6,.25,13,'',{fire:max(72,112-(p.casts+p.rank)*5),barrel:a})
 }
}
function trigger(s,p,t){
 const id=p.name
 p.bearing=sight(p,t);p.swingSide=p.side
 if(id==='Lance'){
  p.joust=s.n+66;p.struck=false
  p.bearing=aim(p,inside({x:t.x+t.vx*.22,y:t.y+t.vy*.22},55))
  if(!s.signature)construct(s,p,t,id,t)
  later(s,.15,()=>{if(p.stun<=s.n)emit(s,p,'swing')})
  return
 }
 if(id==='Zenith'){
  later(s,.37,()=>{
   if(p.stun>s.n||p.silence>s.n)return
   p.struck=false;p.bearing=aim(p,t);emit(s,p,'swing')
   if(s.signature){
    const count=solarBolts(p)
    for(let j=0;j<count;j++){
     const a=p.bearing+(j-(count-1)/2)*.29
     spawn(s,p,at(p,a,70),'fire',4,850,a,1.4,0,19)
    }
   }
  })
 }
 if(ordnance[id]){
  fireArm(s,p,t)
  if(s.signature&&id==='Grove'){
   const count=volley(p)
   for(let j=1;j<count;j++)later(s,.11*j,()=>fireArm(s,p,t,j))
  }
  if(id==='Dealer')for(const j of [-1,1])fireArm(s,p,t,j)
  if(id==='Pixel'||id==='Rivet')for(let j=1;j<burst(p);j++)later(s,j*.088,()=>fireArm(s,p,t,j))
 }else{
  p.struck=false
  later(s,.175,()=>{
   if(p.silence>s.n||p.stun>s.n)return
   const w=stance(p,t,s.n)
   const grip=p.arm??w
   const tip=inside(at(p,grip.angle,grip.length))
   emit(s,p,'swing',tip)
   if(s.signature)return
   const focus=inside(at(p,w.angle,dist(p,t)),54)
   if(construct(s,p,t,id,focus)){
    const z=s.zones.at(-1)
    z.o=tip;z.a=w.angle
    if(id==='Lance'||id==='Dusk')z.sign=cos(w.angle)>0?1:-1
   }
  })
 }
}
// One pose for drawing, projectile cuts, blade locks and body contacts.
// Integrate free rotation through the old windup and recovery intervals.
function arm(s,p){
 const t=enemy(s,p),foil=p.name==='Foil',n=s.n
 if(foil&&!s.signature)p.reach=max(p.reach,min(347,208+6*p.banks))
 const w=foil?{length:p.reach,d:11,age:0}:stance(p,t,n,s.signature)
 const previous=p.arm
 const fixed=p.name==='Knuckle'||(p.name==='Lance'&&w.age<67)
 let motor=s.signature&&p.name==='Rift'?spinSpeed(p)+(w.active?2.4:0):(1+.09*p.rank)*(foil?4.44+min(1.25,(p.reach-179)*.009):w.active?9.2:4.6)
 if(s.signature)motor=windup(p,w,motor)
 p.spin??=p.team?-1:1
 // Let a blade linger on its forward pass and recover on the backswing.
 // Knuckle and Lance retain their authored jab and thrust directions.
 if(s.closeCombat&&!fixed&&previous){
  const off=previous.angle-aim(p,t)
  const effort=clamp((n-(s.lastDamage??0)-50)/85,0,1)
  motor*=1+effort*(.48-.83*cos(off))
  if(n-(s.lastExchange??0)>195)motor=max(motor,12)
 }
 p.omega??=motor*p.spin
 p.omega+=(motor*p.spin-p.omega)*.075
 const angle=fixed?w.angle:(previous?.angle??(foil?p.angle:aim(p,t)-p.spin*1.5))+p.omega/HZ
 const length=previous?clamp(w.length,previous.length-6,previous.length+6):w.length
 p.arm={...w,angle,length,longGrip:s.signature,flip:p.team?-1:1,solid:true}
 if(foil)p.angle=angle
 p.geometry=bladeEdges(p,p.arm,n)
}
function deflect(s,p){
 if(p.deflect?.n===s.n)return
 p.spin=-p.spin
 p.omega=p.spin*10
 p.deflect={n:s.n}
}
function physicalWeapons(s){
 const armed=s.balls.filter(p=>p.hp&&(p.name==='Foil'||p.spec.style==='strike'))
 for(const p of armed)arm(s,p)
 const touching=new Set()
 for(const p of armed){
  if(p.silence>s.n||p.stun>s.n)continue
  for(const t of s.balls){
   if(!t.hp||t.team===p.team||!p.hp)continue
   const key=p.i+'>'+t.i
   let point=touch(p.geometry,{x:t.x,y:t.y,r:t.r+3})
   // Deep spawns or warps have no approaching edge. Eject away from the grip.
   if(point?.embedded)point=at(t,aim(t,p),t.r)
   if(!point)continue
   touching.add(key)
   if(s.touching?.has(key))continue
   const a=aim(point,t),dx=cos(a),dy=sin(a),hp=t.hp
   const speed=(t.vx-p.vx)*dx+(t.vy-p.vy)*dy
   const impulse=clamp(760-speed*.64,380,1480)
   damage(s,p,t,p.arm.d,p.name==='Tether'?'hook':'',point,'blade')
   deflect(s,p)
   p.vx-=dx*impulse*.44;p.vy-=dy*impulse*.44
   if(hp===t.hp){
    stop(s,p,point,a,1,t,true)
    continue
   }
   if(p.name!=='Tether'){
    const push=max(0,impulse*.87-(t.vx*dx+t.vy*dy)*.58)
    t.vx+=dx*push;t.vy+=dy*push
    t.launch=s.n+12
   }
   if(p.name==='Knuckle')t.vy=-abs(t.vy)-280
   if(p.name==='Zenith'&&p.arm.age<44)t.slow=s.n+46
   if(p.name==='Lance'){t.vx+=cos(p.arm.angle)*340;t.vy+=sin(p.arm.angle)*340}

   if(s.signature)followThrough(s,p,t,point,{heal,zone,stroke,xy,emit})
   if(p.name==='Foil')riposte(s,p,t,p.arm.angle)
  }
 }
 for(const p of armed)for(const b of armed){
  if(p.i>=b.i||p.team===b.team||!p.hp||!b.hp||max(p.silence,b.silence,p.stun,b.stun)>s.n)continue
  const key=p.i+'='+b.i,point=crossing(p.geometry,b.geometry)
  if(!point||point.x<s.inset||point.y<s.inset||point.x>900-s.inset||point.y>900-s.inset)continue
  touching.add(key)
  if(s.touching?.has(key)||p.deflect?.n===s.n||b.deflect?.n===s.n)continue
  const a=aim(p,b),dx=cos(a),dy=sin(a)
  const kick=(s.closeCombat?.54:1)*clamp(460+((p.vx-b.vx)*dx+(p.vy-b.vy)*dy)*.68,240,1350)
  for(const [orb,dir] of [[p,-1],[b,1]]){
   orb.vx+=dir*kick*dx;orb.vy+=dir*kick*dy
   deflect(s,orb)
   if(s.closeCombat){
    // Glance past a locked guard instead of recoiling along the same line.
    const slip=dir*clamp(kick*.38,80,216)
    orb.vx-=dy*slip;orb.vy+=dx*slip
   }
   orb.clash=s.n
  }
  if(s.closeCombat)s.lastExchange=s.n
  emit(s,p,'cut',point,1);stop(s,p,point,a,2,b,true)
 }
 s.touching=touching
}
function riposte(s,p,t,angle){
 p.riposte=(p.riposte||0)+1
 if(!s.signature&&p.riposte%2===0){
  const a=aim(p,t)
  spawn(s,p,at(p,a,72),'arcblade',5,903,a,.96,0,32)
  emit(s,p,'swing',p)
 }
 if(s.signature)p.reach+=18
 else if(!p.lastCut)p.reach=min(419+44*p.rank,p.reach+16)
 t.vx-=sin(angle)*280;t.vy+=cos(angle)*280;emit(s,p,'cut',t,0)
}
function strike(s,p,t){
 const w=p.arm??stance(p,t,s.n)
 if((!s.impact&&!w.active)||p.stun>s.n)return
 const from=at(p,w.angle,w.from),to=at(p,w.angle,w.length)
 const shape=p.geometry
 const point=!shape&&seg(t,from,to)<w.r+t.r?p:null
 if(!p.struck&&point){
  p.struck=true;damage(s,p,t,w.d,p.name==='Tether'?'hook':'',point,true)
  if(!shape)fx(s,p,'cleave',t,.25,{a:w.angle})
  if(p.name==='Knuckle')t.vy=-abs(t.vy)-280
  if(p.name==='Zenith'&&w.age<44)t.slow=s.n+46
  if(p.name==='Lance'){t.vx+=cos(w.angle)*340;t.vy+=sin(w.angle)*340}
 }
 if(['Rift','Slice','Zenith','Dusk'].includes(p.name))for(const m of s.shots){
  if(m.p.team!==p.team&&!m.dead&&(!shape?seg(m,from,to)<w.r+m.r:touch(shape,m))&&!(m.immune>s.n)){
   if(s.impact&&m.model&&!m.turned&&w.active){
    returnShot(s,p,m,'PARRY')
    deflect(s,p)
    m.deploy=false
   }else m.dead=true
   emit(s,p,'cut',m,1);fx(s,p,'cleave',m,.24,{a:w.angle})
  }
 }
}
function cast(s,p,t,name=p.name){
 const k=p.casts+p.rank,n=s.n,rand=s.rand
 // Growth follows local cast count, including borrowed moves.
 const grow=(base,step,limit,unit)=>{
  const value=s.signature?base+(k-1)*step:min(limit,base+(k-1)*step)
  p.stat=value+' '+unit
  return value
 }
 const a=aim(p,t),pred=inside({x:t.x+t.vx*.17,y:t.y+t.vy*.17},36),lead=aim(p,pred)+(rand()-.5)*.15
 const shot=(type,d,speed=830,dir=lead,b=0,tag='',r=16,life=2.3,extras={},start=p)=>spawn(s,p,start,type,d,speed,dir,life,b,r,tag,extras)
 const fan=(type,num,d,spread,b=0,tag='',speed=810,r=14)=>{for(let j=0;j<num;j++)shot(type,d,speed,lead+spread*(j-(num-1)/2)/max(1,num-1),b,tag,r)}
 const salvo=(count,dt,f)=>{for(let j=0;j<count;j++)j?later(s,j*dt,()=>f(j)):f(0)}
 const blast=(r,d,wait=.27,o=p,tag='',type='burst')=>zone(s,p,o,type,r,d,wait,.32,tag,{once:true})
 const beam=(angle,w,d,delay=.19,tag='',type='ray',len=1300,life=.19,origin=p)=>zone(s,p,origin,type,w,d,delay,life,tag,{to:at(origin,angle,len),once:true,a:angle})
 const jab=(d,len=445,w=38,tag='',delay=.13,dir=lead,type='fist')=>beam(dir,w,d,delay,tag,type,len,.23)
 const dash=(v,d,dir=lead,tag='',dur=.35)=>drive(s,p,dir,v,d,dur,tag)
 const seek=(type,d,speed,turn=4,tag='',r=20,life=2.3,dir=lead)=>shot(type,d,speed,dir,3,tag,r,life,{turn})
 const well=(center,r,d,time,force,tag='')=>zone(s,p,center,'well',r,d,.05,time,tag,{force,period:80})
 const orbit=(count,r,d,speed,type='saw',life=1.9)=>{for(let i=0;i<count;i++)zone(s,p,p,type,26,d,0,life,'',{carrier:p,arm:r,theta:p.angle+i*tau/count,spin:speed,period:65})}
 const homingRing=(type,count,d,tag='')=>{for(let j=0;j<count;j++){let o=inside(at(pred,tau*j/count,244),20);spawn(s,p,o,type,d,480,aim(o,pred),1.28,0,17,tag,{turn:1.6})}}
 const cross=(d,width,delay=.21)=>{for(let dir of [a-.7,a+.7])beam(dir,width,d,delay,'','slice',720,.18,at(pred,dir,-360))}
 const stat=v=>p.stat=String(v)
 const power=(v,type='token')=>{stat(v);let m=seek(type,clamp(round(v),4,23),620,3,'',26,2);m.label=String(v);return m}
 const stamp=(v,r=205)=>{stat(v);blast(r,clamp(round(v),5,24),.26,pred,'','stamp').label=String(v)}
 if(name===p.name&&(p.spec.style==='strike'||p.spec.style==='fire'))return trigger(s,p,t)
 if(s.signature&&name==='Bobber'){
  const range=dist(p,t)
  shot('hook',range>500?17:11,1160,lead,0,'hook',24,1.4,{turn:1.6,back:64})
  p.stat=range>500?'Deep cast':'Short cast'
  return
 }
 if(s.signature&&name==='Crypt'){
  const skulls=s.zones.filter(z=>z.p===p&&z.type==='skull')
  if(skulls.length>=3)skulls[0].end=n
  const grave=p.grave||xy(p)
  zone(s,p,grave,'skull',30,5,.13,6,'',{fire:88})
  p.grave=xy(p)
  p.stat='Skulls '+min(3,skulls.length+1)
  return
 }
 if(s.signature&&name==='Nimbus'){
  zone(s,p,pred,'triangle',236,8,.23,1.1,'stun',{a,period:54})
  return
 }
 if(construct(s,p,t,name,pred)){
  if(s.signature){
   const z=s.zones.at(-1)
   if(name==='Arc'||name==='Chime')p.castSize=z.level
   if(name==='Arc')z.angle=lead+(p.casts%2?-.31:.31)
   if(name==='Chime'&&!z.reworked){z.end=z.start+max(89,152-8*p.casts);p.stat=z.level+' BELLS'}
  }
  return
 }
 topology(s,p,t,name,pred,lead,k,grow)
 switch(name){
 case 'Foil':case 'Pack':case 'Halo':case 'Thorn':case 'Spool':case 'Tangle':case 'Grind':case 'Coil':break
 case 'Nectar':
  if(p.stolen>=12){let bats=min(6,Math.floor(p.stolen/12))
   for(let j=0;j<bats;j++)spawn(s,p,onRim((k*557+j*3600/bats),24),'bat',2,525,a+j*tau/bats,1.8,2,24,'',{turn:4})
  }
  dash(889,4,a);break
 case 'Rivet':{
  const last=s.zones.findLast(z=>z.p===p&&z.fire)
  if(last)stroke(s,p,[xy(last),xy(p)],'circuit',5,.27,2.2,11)
  zone(s,p,p,'cannon',30,6,.25,13,'',{fire:max(72,112-k*5),barrel:a})
 };break
 case 'Maw':{
  p.suck=n+187;well(p,min(594,345+35*k),0,1.55,0).carrier=p
  const prev=p.eaten||0
  later(s,1.36,()=>{if((p.eaten||0)===prev){
   zone(s,p,p,'wave',min(688,415+k*38),9,0,.43,'',{once:true})
   emit(s,p,'slam',p,1)
  }});break}
 case 'Crypt':{const count=min(5,2+Math.floor(k/3));stat(count+' SKULLS');for(let i=0;i<count;i++)zone(s,p,inside(at(p,a+PI/2+i*tau/count,144),35),'skull',25,3,.18+i*.16,4,'',{fire:124})};break
 case 'Gulp':if(t.spec.boss||t.name==='Gulp')seek('drop',9,650,4,'drain',grow(22,3,49,'PX'));else{
  stat(t.name);fx(s,p,'copy',t,max(.1,.44-.038*k),{target:p,other:t.name})
  if(passive.has(t.name)||t.name==='Maw'){
   later(s,max(.1,.44-.038*k),()=>{
    if(t.name==='Foil')jab(12,460,32,'',.07,aim(p,t),'slice')
    else if(t.name==='Grind')orbit(2,126,6,4.5)
    else if(t.name==='Maw')well(p,341,4,1.1,3000).carrier=p
    else if(t.name==='Halo')moon(p,a)
    else if(t.name==='Thorn')zone(s,p,p,'spike',69,11,.14,8,'',{a,once:true})
    else if(t.name==='Floe')fan('ice',6,4,1.9,2)
    else if(t.name==='Tangle'||t.name==='Spool')zone(s,p,pred,'web',9,6,.12,2.6,'web',{to:p,period:90})
    else if(t.name==='Triad')salvo(3,.15,()=>blast(390,5,.15,p,'','wave'))
    else seek('copy',10,680,5,'drain').copy=t.name
   })
  }
  else {const lag=max(.08,.47-.05*k);stat(round(lag*1000)+' MS');later(s,lag,()=>cast(s,p,t,t.name))}
 }break
 case 'Nimbus':zone(s,p,pred,'triangle',grow(308,12,430,'PX'),6,.29,min(2.1,1.22+.14*k),'',{a,period:42});break
 case 'Salvo':salvo(grow(5,1,10,'ROUNDS'),.113,()=>shot('slug',4,1170,aim(p,at(t,atan2(t.vy,t.vx),42)),2,'',12));break
 case 'Tile':{
  let side=min(6,2+Math.floor(k/2));stat(side+'×'+side)
  const origin=inside(pred,side*41)
  for(let i=0;i<side;i++)for(let j=0;j<side;j++){
   const o={x:origin.x+82*(i-(side-1)/2),y:origin.y+82*(j-(side-1)/2)}
   zone(s,p,o,'tile',39,2,.17+.085*(k%2?i+j:side-1-i+j),.64,'',{once:true})
  }
 };break
 case 'Puff':dash(926,7+p.r/11,lead,'',.45);break
 case 'Null':{const span=grow(110,30,350,'SPAN');for(let j of [-1,1]){let o=inside(at(pred,a+1.57,span*j));well(o,232,2,.61,2100);blast(235,8,.68,o)}}break
 case 'Pace':{
  const v=4+Math.floor(n/244);stat(round(v*1.09)+' DMG')
  zone(s,p,p,'hand',22,round(v*1.09),0,1.61,'',{carrier:p,arm:min(488,274+k*28),theta:a,spin:PI*1.29,period:79})
 };break
 case 'Chance':{const floorRoll=min(5,1+Math.floor(k/3));let v=floorRoll+Math.floor(rand()*(7-floorRoll));stat(floorRoll+'–6');shot('die',v*3,813,lead,1+v%3,'',min(62,28+2*(k-1))).label=v;break}
 case 'Fuse':{
  const last=s.zones.findLast(z=>z.p===p&&z.type==='mine')
  if(last)zone(s,p,p,'wire',7,3,.34,min(6,1.6+k*.4),'',{to:last,once:true,trip:true})
  zone(s,p,p,'mine',99,11,.34,grow(5,1,14,'SEC'),'',{once:true})
 };break
 case 'Bank':shot('bank',6,1030,lead,grow(4,1,12,'BANKS'),'',22,4.5);break
 case 'Sip':stat(min(730,380+k*56)+' PX');seek('tick',7,710,4.85,'straw',26);break
 case 'Fury':{
  const depth=64+2*(100-100*p.hp/p.maxHp);stat(depth+' PX')
  for(let j=0;j<4;j++)zone(s,p,onRim(j*900,0),'pressure',0,3,.32,1.08+(100-100*p.hp/p.maxHp)*.008,'',{rim:j*900,depth,once:true})
  dash(1100+(100-100*p.hp/p.maxHp)*2,5+round((100-100*p.hp/p.maxHp)/12))
 };break
 case 'Stitch':shot('needle',8,1285,lead,min(7,3+Math.floor(k/3)),'',14,2.89);break
 case 'Mist':salvo(s.signature?5:9,.093,j=>{let o={x:clamp(pred.x+(j-(s.signature?2:4))*min(104,30+10*k)*(k%2?1:-1),20,880),y:14};shot('drop',4,789,PI/2+.15*sin(j*.8),0,'',j%3?15:25,1.5,{gravity:500},o)});break
 case 'Patch':shot('code',10,947,lead,min(8,2+Math.floor(k/2)),'jam',27,2.1,{turn:min(4,1+.45*k)});break
 case 'Doorway':{
  const entrance=xy(p)
  warp(s,p,at(pred,a,223))
  for(let i of [-1,0,1])shot('star',4,755,aim(p,t)+i*.52,1)
  zone(s,p,entrance,'gate',grow(105,6,166,'PX'),0,.02,min(3.3,1.5+k*.2),'',{to:xy(p)})
  dash(904,10,aim(p,t))
 };break
 case 'Bobber':salvo(grow(3,1,7,'HOOKS'),.16,()=>shot('hook',5,936,aim(p,t),0,'hook',23,1.4,{turn:1.04}));break
 case 'Parallax':
  if(p.glass)stroke(s,p,[p.glass,xy(p)],'mirror',4,.18,min(3.8,.55+.34*k),11)
  p.glass=xy(p);p.reflect=n+grow(89,9,181,'TICKS');shot('ink',9,844,lead,1,'',26);break
 case 'Ember':
  salvo(s.signature?fireCount(p):grow(3,1,7,'FLAMES'),.074,j=>{
   const h=aim(p,inside({x:t.x+t.vx*.19,y:t.y+t.vy*.19},48))+.09*sin(j*2.4)
   shot('fire',s.impact?4:3,s.impact?1160:995,h,s.signature&&j===0?1:0,s.signature&&j%2?'':'burn',s.signature?max(13,35-j*4):26+j*2,1.4,{},at(p,h,60))
  })
  break
 default:throw Error(name)
 }
}
const passive=new Set('Foil Pack Halo Thorn Spool Tangle Grind Coil'.split(' '))
function move(s,p,t){
 const n=s.n
 if(p.suck>n){
  let u=(187+n-p.suck)/187;p.pull=sin(PI*u)
 }else p.pull=0
 if(p.pull){let g=p.pull*1990/(1+(dist(p,t)/312)**2),a=aim(p,t);p.vx+=g*cos(a)/HZ;p.vy+=g*sin(a)/HZ}
 if(t.pull){let g=t.pull*min(4900,3310+210*t.casts)/(1+(dist(p,t)/312)**2),a=aim(p,t);p.vx+=g*cos(a)/HZ;p.vy+=g*sin(a)/HZ}
 if(p.stun<=n){
  if(p.joust>n){
   const age=n-p.cast,speed=age<18?-285:age<54?1680+100*p.rank:540
   p.vx=speed*cos(p.bearing);p.vy=speed*sin(p.bearing);p.dash=n+1
  }
  if(p.moor&&n>=p.moor.go){
   const m=p.moor,a=aim(p,m)
   if(dist(p,m)<16||n>m.end){p.moor=null;p.vx=520*cos(a);p.vy=520*sin(a)}
   else{p.vx=1770*cos(a);p.vy=1770*sin(a);p.dash=n+1}
  }
  const d=hypot(p.vx,p.vy)||1
  if(p.dash<=n){
   const cruise=s.impact&&p.spec.weapon?p.v*(1.22+.075*p.rank+.19*min(1,n/(20*HZ))):p.v
   const scale=clamp(d+(cruise-d)*(s.impact?3.6:2)/HZ,cruise*(s.impact?.81:.66),p.launch>n?1650:cruise*1.62)/d
   p.vx*=scale;p.vy*=scale
   // Keep the original outgoing impulse. As the fighters separate, bend
   // their free flight into a return pass, with no teleport or timed dash.
   const pressure=s.closeCombat?clamp((n-(s.lastDamage??0)-18)/72,0,1):0
   // Bleed tangential drift only on a separated approach so equal speed
   // fighters cannot settle into a mutual orbit.
   if(pressure>0&&dist(p,t)>148){
    const a=aim(p,t),lateral=cos(a)*p.vy-sin(a)*p.vx
    const drag=lateral*pressure*6/HZ
    p.vx+=sin(a)*drag;p.vy-=cos(a)*drag
   }
   // Long misses get a tighter turn radius on the next approach.
   // Steer with bounded angular velocity, preserving speed and knockback.
   const turn=s.closeCombat?clamp((n-(s.lastExchange??0)-128)/55,0,1):0
   if(turn&&dist(p,t)>p.r+t.r+18){
    const course=atan2(p.vy,p.vx),speed=hypot(p.vx,p.vy)
    const offset=aim(p,t)-course
    const next=course+clamp(atan2(sin(offset),cos(offset)),-.087*turn,.087*turn)
    p.vx=speed*cos(next);p.vy=speed*sin(next)
   }
   const pull=s.closeCombat?385+pressure*clamp((dist(p,t)-120)*7.2,0,2950):(s.signature&&p.spec.style==="strike"?405:210)+max(0,n/HZ-24)*35
   p.vx+=pull*cos(aim(p,t))/HZ;p.vy+=pull*sin(aim(p,t))/HZ
  }
  let dt=(p.slow>n?.48:1)/HZ
  p.x+=p.vx*dt;p.y+=p.vy*dt
 }
 let touch=false
 for(let k of ['x','y'])if(p[k]<s.inset+p.r||p[k]>900-s.inset-p.r){
  p[k]=clamp(p[k],s.inset+p.r,900-s.inset-p.r);p['v'+k]=abs(p['v'+k])*(p[k]<450?1:-1);touch=true
 }
 if(touch&&n-p.bank>12&&n>=p.stun){
  if(n-p.cast>=18)p.joust=0
  let theta=atan2(p.vy,p.vx)+(s.rand()-.5)*.18,v=hypot(p.vx,p.vy)
  if(s.closeCombat&&n-(s.lastDamage??0)>62){
   const delta=aim(p,t)-theta
   theta+=clamp(atan2(sin(delta),cos(delta)),-.55,.55)
   if(p.x<=p.r||p.x>=900-p.r)theta=atan2(sin(theta),abs(cos(theta))*(p.x<450?1:-1))
   if(p.y<=p.r||p.y>=900-p.r)theta=atan2(abs(sin(theta))*(p.y<450?1:-1),cos(theta))
  }
  p.vx=cos(theta)*v;p.vy=sin(theta)*v
  if(n>=p.silence)bank(s,p);else p.bank=n
 }
 if(abs(p.x-t.x)>30)p.side=p.x<t.x?1:-1
 if(n%2===0){p.trail.push(xy(p));if(p.trail.length>84)p.trail.shift()}
}
export function weapons(p,n){
 const out=[]
 if(p.name==='Foil')out.push({...at(p,p.angle,p.reach),r:13,type:'blade',a:p.angle})
 if(p.name==='Grind')for(let j of [-1,1])out.push({...at(p,p.angle*j+(j<0?PI:0),111),r:38,type:'saw',a:j*n*.17})
 if(p.name==='Coil')for(let j=1;j<=min(9,2+Math.floor(p.banks/2));j++){
  let point=p.trail.at(-j*6);if(point)out.push({...point,r:34-j*2,type:'scale',a:j})
 }
 return out
}
function melee(s,p,t){
 const n=s.n
 if(p.name==='Foil'&&!s.signature)p.reach=max(p.reach,min(347,208+6*p.banks))
 if(!s.impact||p.name!=='Foil')p.angle+=p.name==='Foil'?(4.44+min(1.25,(p.reach-179)*.009))/HZ:.039
 if(n<p.silence)return
 if(p.spec.style==='strike')strike(s,p,t)
 for(let w of weapons(p,n)){
  const near=o=>w.type==='blade'?(s.impact?(touch(p.geometry,o)?0:Infinity):seg(o,p,w)):dist(w,o)
  for(let m of s.shots)if(m.p.team!==p.team&&!m.dead&&near(m)<w.r+m.r){
   if(w.type==='scale'){
    if(!(m.coiled||m.frozen>n)){m.frozen=n+30;m.coiled=true;m.end+=30;react(s,p,m,'COILED','arc',w)}
    continue
   }
   if(m.immune>n||reroll(s,m))continue
   if(m.type==='mini'&&m.p.name==='Pack'&&s.n-m.born<21)continue
   if(s.impact&&m.model&&!m.turned){
    returnShot(s,p,m,'PARRY')
    deflect(s,p)
    m.deploy=false
   }else m.dead=true
   fx(s,p,'cleave',m,.34,{a:w.a})
   p.combo=n-p.lastCut<38?p.combo+1:1;p.lastCut=n
   emit(s,p,'cut',m,p.combo)
   if(p.reach&&!s.signature)p.reach=min(419+44*p.rank,p.reach+14)
  }
  if(w.type!=='scale')for(const z of s.zones){
   if(z.p.team!==p.team&&z.type==='drawing'&&!z.broken&&n>=z.start&&z.points.some((o,j)=>j&&seg(w,z.points[j-1],o)<w.r+z.r)){
    z.broken=true;z.end=n;react(s,p,w,'CUT THROUGH')
    if(p.reach&&!s.signature)p.reach=min(419+44*p.rank,p.reach+13)
    continue
   }
   if(z.p.team===p.team||z.broken||z.start>n)continue
   if((z.fire||scenery.has(z.type))&&near(z)<w.r+z.r){
    if(z.type==='mine'||z.type==='decoy')detonate(s,z)
    else breakZone(s,p,z,'CARVED')
   }
   if(cords.has(z.type)&&seg(w,z,z.to)<w.r+z.r){
    z.end=n;z.broken=true;react(s,p,w,'SEVERED')
   }
  }
  if(s.squads)t=s.balls.find(b=>b.hp&&b.team!==p.team&&near(b)<w.r+b.r)||t
  if(!(s.impact&&p.name==='Foil')&&near(t)<w.r+t.r&&!(p.cool>n)){
   damage(s,p,t,p.reach?11:w.type==='scale'?10:7,'',s.impact&&w.type==='blade'?closest(t,p,w):w,true);p.cool=n+(p.name==='Coil'?43:55)
   if(p.reach){
    riposte(s,p,t,w.a)
   }else if(w.type==='saw'){emit(s,p,'rattle',w,3);fx(s,p,'cleave',w,.23,{a:w.a})}
   else {t.slow=n+40;emit(s,p,'rattle',t,w.a)}
  }
 }
 for(let m of p.orbit){
  if(s.squads)t=enemy(s,p,m)
  let r=hypot(m.u,m.v)||1,x=m.u/r,y=m.v/r,u=x*m.dx+y*m.dy,v=x*m.dy-y*m.dx
  let radial=(146+min(74,p.banks*5)+p.rank*18-r)*95-u*12-v*v/max(84,r),tan=((s.signature&&p.name==='Halo'?420+80*(moonLimit(p)-p.orbit.length):482)-v)*6
  let g=(t.pull||0)*8200/(1+(dist(t,m)/290)**2),a=aim(m,t)
  m.dx+=(radial*x-tan*y+g*cos(a))/HZ;m.dy+=(radial*y+tan*x+g*sin(a))/HZ
  for(let other of p.orbit)if(other!==m){
   let dx=m.u-other.u,dy=m.v-other.v,z=hypot(dx,dy)||1
   if(z<108){let f=64*(108-z)/z/HZ;m.dx+=dx*f;m.dy+=dy*f}
  }
  m.u+=m.dx/HZ;m.v+=m.dy/HZ
  for(let [k,h] of [['u','x'],['v','y']])if(p[h]+m[k]<13||p[h]+m[k]>887){
   m[k]=clamp(p[h]+m[k],13,887)-p[h];m['d'+k]*=-.6
  }
  m.x=p.x+m.u;m.y=p.y+m.v
  if(n%2===0){m.trail.push(xy(m));if(m.trail.length>10)m.trail.shift()}
  for(const shot of s.shots)if(!shot.dead&&shot.p.team!==p.team&&dist(shot,m)<shot.r+15){
   if(shot.type==='hook'&&!shot.turned){m.dead=shot.dead=true;spawn(s,t,m,'pearl',7,812,aim(m,p),1.35,1,18);react(s,t,m,'MOON THEFT','turn')}
   else{m.dead=shot.dead=true;react(s,p,m,'ECLIPSE')}
   break
  }
  if(!m.dead&&dist(t,m)<t.r+15){
   if(t.pull>CAPTURE)eat(s,t,m)
   else{damage(s,p,t,s.signature?10+max(0,5-p.orbit.length):10,'',m,true);emit(s,p,'sting',m)}
   m.dead=true
  }
 }
 p.orbit=p.orbit.filter(m=>!m.dead)
}
function eat(s,p,m){p.eaten=(p.eaten||0)+1;p.charge=min(12,p.charge+1);fx(s,p,'heart',m,.24,{target:p,food:true});emit(s,p,'eat',m)}
// A bank, catch or projectile expiry can plant something in the arena.
function leaveMark(s,m,t,wall){
 const p=m.p,n=s.n,o=xy(m),a=aim(m,t)
 if(m.turned||m.planted)return
 const plant=()=>{m.planted=true}
 const point=(type,r,d,delay,life,tag='',extras={})=>zone(s,p,o,type,r,d,delay,life,tag,{once:true,...extras})
 switch(m.type){
 case 'die':{
  if(!wall)return
  const count=m.label,dir=aim(m,{x:450,y:450})
  for(let j=0;j<count;j++){
   const offset=count===1?0:(j/(count-1)-.5)*2.1
   zone(s,p,inside(at(m,dir+offset,134+count*19),23),'pip',24,2,.2+.055*j,1.42,'',{once:true})
  }
  plant();break}
 case 'shell':
  if(!wall)return
  stroke(s,p,Array.from({length:37},(_,i)=>at(m,a+i*.32,i*(2.6+sqrt(+m.label||1)*1.68))),'math',4,.12,.96)
  plant();break
 case 'germ':
  if(!wall||p.cloud>n)return
  point('spore',48,2,.27,2.5,'infection')
  p.cloud=n+65;plant();break
 case 'seed':
  if(p.name!=='Seedling'||!wall||p.sown>n)return
  p.sown=n+36;plant()
  zone(s,p,xy(o),'root',16,4,.38,.86,'web',{to:at(o,a,156+min(6,p.casts)*29),a,once:true})
  break
 case 'petal':
  if(p.name==='Skip'&&wall&&m.banks===2)point('flower',61,5,.18,1.55)
  if(p.name==='Bloom'&&wall&&!(p.bud>n)){point('flower',84,4,.29,2);p.bud=n+52}
  break
 case 'drop':
  if(m.tag==='venom'&&wall)point('spore',83,3,.13,2.14,'venom')
  break
 case 'card':
  if(p.name==='Flush'&&wall){
   p.hand??=[];p.hand.push(o)
   if(p.hand.length===3){
    stroke(s,p,[...p.hand,p.hand[0]],'blade',6,.3,.6)
    emit(s,p,'split',m);p.hand=[]
   }
   plant()
  }break
 case 'ice':
  if(wall&&p.name==='Floe'&&!(p.berg>n)){
   const dir=aim(m,{x:450,y:450})
   stroke(s,p,[o,at(o,dir-.48,210),at(o,dir,263),at(o,dir+.48,210),o],'snow',5,.21,2.1,14,'ice')
   p.berg=n+75;plant()
  }break
 case 'coin':
  if(wall&&p.name==='Penny'){point('vault',48,4,.15,4,'drain');plant()}
  break
 case 'star':
  if(p.name==='Spot'&&wall){point('target',m.d>10?120:73,5,.29,1);plant()}
  break
 case 'bank':
  if(wall){
   if(m.lastBank)stroke(s,p,[m.lastBank,o],'march',3,.15,.34)
   m.lastBank=o
  }break
 case 'ball':
  if(wall&&!(p.pad>n)){p.pad=n+61;point('bumper',46,4,.1,1.45)}
  break
 case 'cake':
  if(wall&&o.y>864){
   const stack=min(5,(p.stack||0)+1)
   p.stack=stack
   for(let j=0;j<stack;j++)zone(s,p,{x:o.x,y:880-38*j},'cake',31,2,.18+j*.07,1.4,'',{once:true})
   plant()
  }break
 case 'saw':
  if(p.name==='Buzzcut'&&wall){
   const end=at(o,a,343)
   stroke(s,p,[o,end],'blade',5,.23,.47,15)
  }break
 case 'hook':
  if(wall&&p.name==='Bobber')point('float',32,4,.18,min(4.4,1.9+p.casts*.32),'hook')
  if(wall&&p.name==='Anchor')stroke(s,p,[o,p],'spring',5,.2,1,13,'hook')
  break
 case 'wing':
  if(wall&&p.name==='Times'){
   const twin=s.shots.find(q=>q!==m&&q.p===p&&q.pair===m.pair&&!q.dead)
   if(twin){stroke(s,p,[m,twin],'prism',min(5,2+Math.floor(m.pair/3)),.08,.6,9,'',{linked:true});twin.planted=true}
   plant()
  }break
 }
}

function projectile(s,m){
 if(m.dead||s.n<m.frozen)return
 let p=m.p,t=enemy(s,p,m),age=s.n-m.born,home=m.back&&age>m.back
 if(m.type==='mini'&&p.name==='Pack'){
  // Circle to alternate flanks before each short feeding rush.
  let dir=aim(m,t),v=hypot(m.vx,m.vy)||1
  if((!m.bites||s.signature&&s.n>m.cool)&&age>37&&dist(m,t)<217){
   if(!m.rush){m.rush=s.n+32;emit(s,p,'rattle',m,1)}
   if(s.n<m.rush){m.vx=835*cos(dir);m.vy=835*sin(dir);v=835}
  }else dir+=(m.id%2?1:-1)*.58

  const cruise=s.n<m.rush?835:s.signature?hunterSpeed(p):min(740,496+12*p.banks)+44*p.rank
  m.vx=m.vx*cruise/v+cos(dir)*(3+p.rank);m.vy=m.vy*cruise/v+sin(dir)*(3+p.rank)
 }
 if(home||m.turn){
  let a=aim(m,home?p:t),b=atan2(m.vy,m.vx),da=atan2(sin(a-b),cos(a-b)),rot=(home?12:m.turn)/HZ
  b+=clamp(da,-rot,rot);m.vx=cos(b)*m.speed;m.vy=sin(b)*m.speed
 }
 if(t.pull){
  const g=t.pull*9000/(1+(dist(t,m)/249)**2)/HZ,a=aim(m,t)
  m.vx+=cos(a)*g;m.vy+=sin(a)*g
 }
 if(m.type==='boomer'&&p.name==='Fold'&&home){m.type='crane';m.back=0;m.turn=6;m.d+=1;m.end=s.n+128;home=false;emit(s,p,'split',m)}
 if(m.type==='bee'&&dist(m,t)<186&&!m.dive){m.dive=true;m.speed*=1.52}
 if(m.type==='saw')for(let u of s.shots)if(!u.dead&&u.p.team!==p.team&&dist(u,m)<u.r+m.r){
  if(u.immune>s.n||reroll(s,u))continue
  u.dead=true;emit(s,p,'cut',m,1);fx(s,p,'cleave',m,.31,{a:aim(m,u)})
 }
 if(m.type==='star'&&p.name==='Wisp'&&m.trail.length>2&&!(m.graze>s.n)&&dist(m,t)>t.r+24&&m.trail.some(q=>dist(q,t)<t.r+7)){
  m.graze=s.n+61;damage(s,p,t,4,'',m.trail[0],true);emit(s,p,'rattle',t,2)
 }
 if(m.gravity)m.vy+=m.gravity/HZ
 m.x+=m.vx/HZ;m.y+=m.vy/HZ
 if(s.n%2===0){m.trail.push(xy(m));if(m.trail.length>10)m.trail.shift()}
 let wall=false
 for(let k of ['x','y'])if(m[k]<s.inset+m.r||m[k]>900-s.inset-m.r){
  m[k]=clamp(m[k],s.inset+m.r,900-s.inset-m.r);m['v'+k]=abs(m['v'+k])*(m[k]<450?1:-1);wall=true
 }
 if(m.model){
  m.travel+=m.speed/HZ
  const impact=wall||dist(m,t)<m.r+t.r
  if(m.deploy&&(impact||m.travel>=m.range)){
   m.deploy=false
   if(!m.turned&&p===m.source&&!(t.pull>CAPTURE&&dist(m,t)<m.r+t.r)&&!(t.reflect>s.n&&dist(m,t)<m.r+t.r)){
    if(m.model==='Anchor'){
     const target=inside(m,54)
     p.moor={...target,go:s.n+10,end:s.n+113}
     m.dead=true;emit(s,p,'rattle',m,1)
     if(!s.signature)construct(s,p,t,'Anchor',target)
     else if(dist(t,m)<t.r+m.r)damage(s,p,t,7,'hook',m,true)
     return
    }
    construct(s,p,t,m.model,m)
    fx(s,p,'spark',m,.21)
   }
  }
  if((wall||dist(m,t)<m.r+t.r)&&m.model==='Brine'&&!m.back&&!m.turned){
   m.back=max(1,age);m.end=s.n+141;m.turn=12;emit(s,p,'rattle',m,1)
  }
 }
 if(wall){
  leaveMark(s,m,t,true)
  if(m.type==='apple')p.seedSpot=xy(m)
  if(s.signature&&m.model==='Inky'&&!m.turned){
   zone(s,p,m,'pool',95,6,.08,1.45,'web',{once:true})
   m.dead=true;return
  }
  if(m.type==='fork')zone(s,p,m,'barb',37,4,.14,3,'stun',{once:true,a:atan2(m.vy,m.vx)})
  if(m.type==='bone'){for(let j of [-1,1])spawn(s,p,m,'shard',2,709,aim(m,t)+j*.27,1.2,0,9);emit(s,p,'split',m);m.dead=true;return}
  if(m.pin){zone(s,p,m,'thread',8,5,.065,min(4.8,1.67+.28*p.casts),'hook',{once:true,to:m.pin});m.pin=xy(m);emit(s,p,'rattle',m,m.banks)}
  if(m.type==='ball'){m.r=max(10,m.r-3);m.vx*=1.15;m.vy*=1.15;emit(s,p,'rattle',m,m.banks)}
  if(m.banks--<=0&&!home&&!m.split){if(m.back)m.back=age-1||1;else m.dead=true}
  else{
   fx(s,p,'spark',m,.19);if(m.type==='bank'){m.d+=3;m.r=min(61,m.r+5);if(m.banks===3)m.turn=1.4}
   if(m.smart){emit(s,p,'rattle',m,1);let a=aim(m,t);m.vx=m.speed*cos(a);m.vy=m.speed*sin(a);m.smart=false}
   if(m.type==='plane'){m.type='boomer';emit(s,p,'split',m);fx(s,p,'fold',m,.34)}
   if(m.type==='petal'){m.d+=2;emit(s,p,'rattle',m,m.d)}
   if(m.type==='petal')fx(s,p,'fold',m,.41)
   if(m.type==='bank'||m.smart)emit(s,p,'cut',m)
   if(m.type==='mini'&&p.name==='Pack'&&m.banks===6&&s.shots.filter(j=>j.p===p).length<10){
    spawn(s,p,m,'mini',4,441,aim(m,t),8,6,21);emit(s,p,'split',m);fx(s,p,'fold',m,.31)
   }
  }
 }
 if(home&&dist(p,m)<p.r){m.dead=true;if(m.type==='apple')heal(s,p,4);return}
 let hit=dist(m,t)<t.r+m.r
 if(hit&&t.pull>CAPTURE){eat(s,t,m);m.dead=true;return}
 if(hit&&t.reflect>s.n&&!m.turned){returnShot(s,t,m,'MIRRORED');return}
 if((m.split&&(wall||hit||age>=m.split))||(hit&&m.type==='apple')){
  for(let j=0;j<(m.split?(m.pieces||8):5);j++)spawn(s,p,m,m.split?'shard':'seed',m.split?3:2,751,j*tau/(m.split?(m.pieces||8):5),1.04,1,10)
  emit(s,p,'split',m)
  fx(s,p,'spark',m,.4);m.dead=true
 }
 if(hit&&!(m.cool>s.n)){
  if(m.type==='x'&&t.shield<=s.n){p.amp=min(16,m.d*2);p.stat=p.amp+' NEXT'}
  if(m.type==='wing'){
   if(p.wingHit===m.pair){m.d=3*(min(5,2+Math.floor(m.pair/3)));emit(s,p,'slam',m,m.d)}
   p.wingHit=m.pair
  }
  if(m.type==='boomer'&&home&&p.name==='Loop')m.d+=4
  const bonus=s.signature&&m.model==='Scope'&&!m.turned?Math.floor(m.travel/75):0
  // A returning fork can hit again. Apply its current bonus once per contact.
  const recall=s.signature&&m.model==='Brine'&&home?returnBonus(p):0
  if(s.signature&&m.model==='Scope')p.lastShot=m.d+bonus
  damage(s,p,t,m.d+bonus+recall,m.tag,m,true)
  if(m.model==='Brine'&&home){m.cool=s.n+30}
  else if(m.type==='mini'&&p.name==='Pack'){
   let u=aim(t,m);m.cool=s.n+62;m.vx=cos(u)*452;m.vy=sin(u)*452
   m.bites=(m.bites||0)+1
   if(s.signature){
    m.r=max(14,m.r-4)
    m.d+=1
    m.rush=0
   }
   if(m.bites>=3)m.dead=true
   fx(s,p,'bite',m,.23)
  }else if(m.back&&!home){m.back=age-1||1;m.cool=s.n+29}
  else m.dead=true
 }
}
export const isArm=k=>['chain','root','spear','drill','hammer','fist'].includes(k)
export const extension=q=>(1-(1-min(1,q*5))**3)*(1-clamp((q-.62)*2.64,0,1)**2)
// Resolve contact in world space. A returned object keeps its payload, but can
// only change hands once. Reactions never use the simulation random stream.
const cords=new Set(['wire','web','thread','rail','track'])
const edges=new Set(['slice','seam','spear','drill','bladeguard'])
const breakers=new Set(['quake','meteor','stamp','atom','hammer','block','drill','burst','fuse','discharge'])
const scenery=new Set(['mine','brick','decoy','bumper','tile','barb','spike'])
const pets=new Set(['mini','bee','tick','egg','paint','crane'])
const cutting=new Set(['needle','saw','boomer','fork','petal','card'])
const wet=m=>m.type==='ice'||m.tag==='ice'||m.p.name==='Mist'||m.type==='paint'
const hot=m=>m.tag==='burn'||m.type==='fire'
function react(s,p,o,title,mode='break',to=null){
 const n=s.n
 if(!(p.sounded>n)){
  earn(s,p,3);emit(s,p,'counter',o,title);s.events.at(-1).mode=mode;p.sounded=n+19
 }
 if(!(p.caption?.until>n+37))p.caption={title,until:n+92}
 fx(s,p,'reaction',o,.42,{mode,to,other:enemy(s,p).c})
}
function returnShot(s,p,m,title,from=m){
 if(m.dead||m.turned)return
 const dir=aim(from,m.p),speed=clamp(m.speed||800,630,1230)
 if(from!==m){fx(s,p,'portal',m,.31);Object.assign(m,inside(from,m.r));m.trail=[]}
 Object.assign(m,{p,turned:true,back:0,turn:0,smart:false,vx:cos(dir)*speed,vy:sin(dir)*speed,
  speed,gravity:0,frozen:0,end:max(m.end,s.n+129),banks:max(0,m.banks),pin:null,cool:0})
 react(s,p,m,title,'turn')
}
function collideShots(s){
 for(let i=0;i<s.shots.length;i++){
  const m=s.shots[i]
  if(m.dead)continue
  for(let j=i+1;j<s.shots.length;j++){
   const u=s.shots[j]
   if(u.dead||u.p.team===m.p.team||dist(m,u)>m.r+u.r)continue
   if(hot(m)&&wet(u)||hot(u)&&wet(m)){
    const cold=hot(m)?u:m,fire=cold===u?m:u
    m.dead=u.dead=true
    for(const q of [cold,fire])zone(s,q.p,m,'wave',196,3,0,.32,'',{once:true})
    react(s,cold.p,m,'STEAM BURST','steam');break
   }
   for(const [a,b] of [[m,u],[u,m]]){
    if(a.type==='hook'&&pets.has(b.type)&&!b.turned){
     a.dead=true;returnShot(s,a.p,b,'POACHED');b.turn=4;break
    }
    if(a.type==='code'&&!b.turned){
     a.dead=true;returnShot(s,a.p,b,'HACKED');break
    }
    if(a.type==='glass'||a.type==='apple'||a.type==='bone'){
     a.dead=b.dead=true
     const count=a.type==='glass'?(a.pieces||8):a.type==='apple'?5:3
     for(let k=0;k<count;k++)spawn(s,a.p,a,a.type==='apple'?'seed':'shard',2,744,tau*k/count,1,1,10)
     react(s,a.p,a,'AIR BURST');break
    }
    if((a.d>=10||cutting.has(a.type))&&b.d+4<=a.d&&!a.pierced){
     b.dead=true;a.d-=2;a.pierced=true;react(s,a.p,a,'PIERCE');break
    }
    if(a.type==='ball'&&!b.turned&&!a.turned){
     returnShot(s,a.p,b,'TRICK SHOT');a.vx*=-1;a.vy*=-1;a.turned=true;break
    }
   }
   if(m.dead)break
  }
 }
}
function reaches(z,o,n){
 const r=z.r+(o.r||0)
 if(z.type==='hand')return seg(o,z.p,z)<11+(o.r||0)
 if(z.to){
  const tip=isArm(z.type)?at(z,z.a,dist(z,z.to)*extension((n-z.start)/(z.end-z.start))):z.to
  return seg(o,z,tip)<r
 }
 const d=dist(o,z),q=(n-z.start)/max(1,z.end-z.start)
 if(z.type==='wave')return abs(d-z.r*q)<18+(o.r||0)
 if(z.type==='triangle'){
  for(let j=0;j<3;j++){let u=z.a+(j+.5)*tau/3;if((o.x-z.x)*cos(u)+(o.y-z.y)*sin(u)>z.r/2+(o.r||0))return false}
  return true
 }
 if(z.type==='wedge'){let a=aim(z,o)-z.a;return d<r&&abs(atan2(sin(a),cos(a)))<z.angle}
 return d<(breakers.has(z.type)&&z.type!=='block'?z.r*(1-(1-q)**4)+(o.r||0):r)
}
function breakZone(s,p,z,title,mode='break'){
 z.broken=true;z.end=s.n;fx(s,p,'explode',z,.28);react(s,p,z,title,mode)
}
function intercept(s,z){
 const {type:k,p}=z,n=s.n,t=enemy(s,p,z)
 const blade=edges.has(k),bat=k==='fist'||k==='hammer'||k==='hand'||k==='wave'||k==='eight'||k==='gold'||k==='bumper'
 const electric=k==='triangle'||k==='discharge'
 if(k==='ray'&&!z.bounced&&t.reflect>n&&reaches(z,t,n)){
  z.bounced=true;z.to=xy(t);z.next=Infinity
  const a=aim(t,p)
  zone(s,t,t,'ray',z.r,z.d,.09,.16,'',{to:at(t,a,1300),a,once:true,bounced:true})
  react(s,t,t,'MIRROR BEAM','turn')
 }
 if(blade||breakers.has(k)||electric||k==='ray'||k==='wave'||k==='hand'||k==='chain'){
  for(const u of s.zones){
   if(u.p.team===p.team||u.broken||u.start>n||u.end<=n)continue
   if(cords.has(u.type)||u.type==='pool'){
    if(u.charged||!electric&&k!=='ray'&&!blade&&k!=='hand')continue
    for(let j=0;j<=12;j++){
     const q=u.to?{x:u.x+(u.to.x-u.x)*j/12,y:u.y+(u.to.y-u.y)*j/12,r:u.r}:u
     if(reaches(z,q,n)){
      if(electric){
       u.charged=true;u.end=min(u.end,n+46)
       react(s,p,q,'LIVE CIRCUIT','arc',u.to||u)
       if(u.to)fx(s,p,'reaction',u,.4,{mode:'arc',to:u.to,other:t.c})
       later(s,.14,()=>{if(!u.broken){damage(s,p,t,5,'',q,true);fx(s,p,'reaction',q,.22,{mode:'arc',to:t,other:t.c})}})
      }else if(u.to){
       u.broken=true;u.end=n;react(s,p,q,'SEVERED');fx(s,p,'cleave',q,.3,{a:z.a||0})
      }else if(k==='ray'){breakZone(s,p,u,'EVAPORATE','steam')}
      break
     }
     if(!u.to)break
    }
   }else if((u.fire||scenery.has(u.type))&&reaches(z,u,n)){
    if(k==='chain'&&u.fire&&!u.stolen){u.stolen=true;u.p=p;react(s,p,u,'HIJACK','turn')}
    else if(u.type==='mine'||u.type==='decoy')detonate(s,u)
    else if(breakers.has(k)||blade||k==='hand'||k==='wave'||k==='ray')breakZone(s,p,u,u.fire?'DISMANTLE':'DEMOLISH')
   }
  }
 }
 for(const m of s.shots){
  if(m.p.team===p.team||m.dead||m.frozen>n||m.immune>n)continue
  if(k==='well'&&z.force&&p.name!=='Poles'){
   const d=dist(m,z)
   if(d>z.r+m.r)continue
   const a=aim(m,z),f=z.force/HZ,spin=p.name==='Twirl'||p.name==='Rush'?1.45:.23
   m.vx+=f*(cos(a)-spin*sin(a));m.vy+=f*(sin(a)+spin*cos(a))
   if(d<112&&(z.caught||0)<min(4,1+Math.floor(p.casts/3))&&!m.turned){
    z.caught=(z.caught||0)+1
    const exit=p.name==='Null'&&s.zones.find(q=>q!==z&&q.p===p&&q.type==='well'&&q.end>n)
    returnShot(s,p,m,exit?'WORMHOLE':'SLINGSHOT',exit||m);m.d=min(18,m.d+2)
    if(exit)fx(s,p,'reaction',z,.38,{mode:'arc',to:exit,other:t.c})
   }
   continue
  }
  if(!reaches(z,m,n))continue
  if(k==='bubble'&&!m.turned){
   z.broken=true;z.end=n;m.frozen=n+52;m.end+=52
   fx(s,p,'bubbleTrap',m,.44,{target:m,size:z.r})
   emit(s,p,'wind',m)
   later(s,.43,()=>{if(!m.dead&&s.shots.includes(m))returnShot(s,p,m,'POP BACK')});return
  }
  if(k==='gate'&&!m.turned){returnShot(s,p,m,'RETURN MAIL',z.to);continue}
  if((k==='mine'||k==='decoy')&&dist(z,m)<m.r+45){m.dead=true;detonate(s,z);return}
  if(k==='tile'){m.dead=true;breakZone(s,p,z,'TILE BLOCK');return}
  if(z.fire){
   if(m.type==='code'||m.type==='hook'){
    if(!z.stolen){m.dead=true;z.stolen=true;z.p=m.p;react(s,m.p,z,'HIJACK','turn');return}
   }else if(m.d>=8||++z.blocked>=3){m.dead=true;breakZone(s,m.p,z,'DISMANTLE');return}
   else m.dead=true
  }
  if(cords.has(k)&&k!=='rail'&&!m.snag){
   if(hot(m)||cutting.has(m.type)){z.end=n;z.broken=true;react(s,m.p,m,hot(m)?'BURN THROUGH':'SEVERED');return}
   m.snag=true;m.frozen=n+31;m.end+=31;z.touched=n;react(s,p,m,'SNARED','arc',z)
  }
  if(k==='pool'&&hot(m)){m.dead=true;breakZone(s,m.p,z,'STEAM');return}
  if(k==='root'&&hot(m)){m.dead=true;breakZone(s,m.p,z,'SCORCHED');return}
  if(k==='wheel'||blade){
   if(m.immune>n||reroll(s,m))continue
   if(k==='wheel'){m.dead=true;react(s,p,m,'SHRED');continue}
  }
  if((bat||k==='chain')&&!m.turned&&!z.batted){
   z.batted=true;returnShot(s,p,m,k==='hand'?'REWIND':k==='chain'?'REELED IN':'BAT BACK')
   if(k==='bumper'){z.broken=true;z.end=n;return}
  }else if((blade||k==='plasma'||k==='wedge'||k==='wind'||k==='ghost'||k==='ray'||k==='block')&&!z.trimmed){
   m.dead=true;z.trimmed=true;react(s,p,m,'INTERCEPT')
  }else if(k==='spike'&&!(z.flex>n-48)&&!m.turned){
   z.flex=n;returnShot(s,p,m,'RICOCHET')
  }
 }
}
function detonate(s,z){
 z.end=s.n;z.broken=true
 zone(s,z.p,z,'burst',222,z.d,.08,.27,'',{once:true})
 react(s,z.p,z,'TRIP BLAST');fx(s,z.p,'explode',z,.32)
}
// Wall space is one continuous track. A wheel cuts across the board
// after travelling one side, so the target can dodge the launch.
function rim(o){
 const a=[o.y,900-o.x,900-o.y,o.x],i=a.indexOf(min(...a))
 return [o.x,900+o.y,2700-o.x,3600-o.y][i]
}
function onRim(v,r){
 v=(v%3600+3600)%3600
 return inside(v<900?{x:v,y:0}:v<1800?{x:900,y:v-900}:v<2700?{x:2700-v,y:900}:{x:0,y:3600-v},r)
}
// Arena drawings use the same points for the warning, active ink and collisions.
function stroke(s,p,points,style,d,delay,life,r=11,tag='',extra={}){
 const o=points[0]
 return zone(s,p,o,'drawing',r,d,delay,life,tag,{points,style,once:true,...extra})
}
function samplePath(origin,a,length,f,count=16){
 return Array.from({length:count+1},(_,i)=>{
  let q=i/count
  return at(at(origin,a,length*q),a+PI/2,f(q))
 })
}
function drawing(s,z,t){
 const {p,points:pts,style}=z,n=s.n
 if(n<z.start)return
 const time=(n-z.start)/max(1,z.end-z.start)
 z.fraction=min(1,time*(z.speed||3))
 if(n===z.start&&!(p.ping>n)){emit(s,p,'release',z);p.ping=n+14}
 let contactPoint=z
 const touches=o=>{
  const limit=z.fraction*(pts.length-1)
  for(let j=1;j<pts.length&&j<=Math.ceil(limit);j++){
   const a=pts[j-1],b=pts[j],q=min(1,limit-j+1)
   const end={x:a.x+(b.x-a.x)*q,y:a.y+(b.y-a.y)*q}
   if(seg(o,a,end)<z.r+o.r){
    if(s.impact&&o===t)contactPoint=closest(t,a,end)
    return true
   }
  }
  return false
 }
 if(!z.used)for(const m of s.shots){
  if(m.p.team===p.team||m.dead||m.turned||!touches(m))continue
  if(style==='spring'||style==='mirror'||style==='slot'){returnShot(s,p,m,'REBOUND')}
  else if(style==='vine'||style==='snow'||style==='honey'){
   if(hot(m)){breakZone(s,m.p,z,'MELT','steam');return}
   if(m.frozen>n)continue
   m.frozen=n+67;m.end+=67;react(s,p,m,'STUCK','arc',pts.at(-1))
  }else if(style==='circuit'||style==='blade'||style==='fault'||style==='prism'){
   m.dead=true;react(s,p,m,'SPLIT')
  }else if(style==='flood'||style==='gust'){
   m.vx=style==='gust'?960*m.p.side:0;m.vy=style==='gust'?-220:-850
   react(s,p,m,'UPDRAFT','turn')
  }else break
  z.used=true;break
 }
 if(z.next<=n&&touches(t)){
  if(style==='flood'){t.vy=-940}
  if(style==='spring'){t.vx*=-1;t.vy*=-1}
  if(style==='fault'||style==='prism'||style==='kick'){
   if(p.groundHit>n)return
   p.groundHit=n+38
  }
  damage(s,p,t,z.d,z.tag,contactPoint,true)
  z.next=z.period?n+z.period:Infinity
 }
}
function topology(s,p,t,name,pred,a,k,grow){
 const sweep=(o,dir,len,fn,style,d,delay,life,r,tag,extra)=>stroke(s,p,samplePath(o,dir,len,fn),style,d,delay,life,r,tag,extra)
 const line=(o,end,...args)=>stroke(s,p,[o,end],...args)
 const level=min(6,1+Math.floor(k/2))
 switch(name){
 case 'Salvo':{
  const v=k%2,atEdge=x=>v?{x,y:0}:{x:0,y:x},far=x=>v?{x,y:900}:{x:900,y:x}
  let x=round((v?pred.x:pred.y)/150)*150
  for(let i=0;i<min(4,level);i++){const lane=(x+150*i)%900;line(atEdge(lane),far(lane),'march',3,.56+.11*i,.28,23)}
  break}
 case 'Mist':
  stroke(s,p,samplePath({x:0,y:900},0,900,()=>0),'flood',4,.87,1.1,26,'ice',{rise:s.signature?min(240,42*k):min(470,66*k),speed:8})
  break

 }
}

function wallMove(s,p,t,w,a,b){
 const count=min(5,1+Math.floor(b/4)),n=s.n
 switch(p.name){
 case 'Grind':
  if(b%2===1){
   let size=min(65,29+b*2)
   zone(s,p,w,'wheel',size,5,.08,1.34,'',{rim:rim(w),dir:b%4===1?1:-1,period:66})
   emit(s,p,'wind',w);p.stat=size+' PX SAW'
  }break
 case 'Coil':
  if(b%3===0){
   const center=inside({x:t.x+t.vx*.24,y:t.y+t.vy*.24},150)
   const links=min(12,4+b/3)
   for(let j=0;j<links;j++)zone(s,p,center,'coil',25,3,.25,1.14,'web',{center,theta:p.angle+tau*j/(links+2),period:130})
   p.stat=links+' LINKS';emit(s,p,'wind',w)
  }break
 case 'Puff':
  if(b%2===0){
   const size=min(135,p.r+16)
   zone(s,p,inside(w,size),'bubble',size,4,.13,p.r/17,'',{once:true})
   emit(s,p,'wind',w)
  }break
 }
}
function reroll(s,m){
 if(m.type!=='die'||m.rerolled)return false
 const v=7-m.label,a=aim(m,enemy(s,m.p,m))
 Object.assign(m,{rerolled:true,label:v,d:v*3,vx:cos(a)*955,vy:sin(a)*955,immune:s.n+18,banks:1,end:s.n+169})
 m.p.stat=v;react(s,m.p,m,'FLIP TO '+v,'turn')
 return true
}
function sceneryStep(s,z,t){
 const p=z.p,n=s.n,q=clamp((n-z.start)/max(1,z.end-z.start),0,1)
 if(z.type==='wheel'){
  Object.assign(z,onRim(z.rim+z.dir*q*min(2210,650+z.r*15),z.r))
  if(n===z.end){
   spawn(s,p,z,'saw',6,820,aim(z,t),1.42,0,z.r*.82)
   emit(s,p,'shot',z)
  }
 }
 if(z.type==='coil')Object.assign(z,at(z.center,z.theta+q*2.1,(247+min(119,p.banks*6))*(1-q)+41*q))
 if(z.type==='pressure'){
  const w=z.depth*sin(q*PI)
  z.r=max(.1,w);Object.assign(z,onRim(z.rim,0));z.to=onRim(z.rim+900,0)
 }
}

// One damaging beat per cast. Scenery with many moving parts must not
// multiply damage simply because adjacent segments overlap the same body.
// An attack can remove an individual component, never the entire opposing cast.
function crossPieces(s,z,u){
 if(z.clash>s.n)return
 const cutter=z.method==='cut',fire=z.method==='burn'
 const crush=z.method==='smash'||z.design==='Rollo'
 const brittle=u.method==='freeze'||u.design==='Facet',soft=u.method==='snare'||u.design==='Cling'
 const armor=u.method==='armor'
 if(!(fire&&(soft||brittle)||cutter&&(soft||armor)||crush&&(brittle||armor||u.design==='Toot')))return
 for(const [j,part] of u.parts.entries()){
  if(!part.live||u.lost?.has(j))continue
  for(const [i,q] of z.parts.entries()){
   if(!q.live||z.lost?.has(i))continue
   const r=q.w+part.w
   const {b:a,c:b}=part,{b:c,c:d}=q
   if(min(seg(a,c,d),seg(b,c,d),seg(c,a,b),seg(d,a,b))>r)continue
   ;(u.lost??=new Set()).add(j);part.broken=true;z.clash=s.n+25
   const o=seg(a,c,d)<r?a:seg(b,c,d)<r?b:seg(c,a,b)<r?c:d
   react(s,z.p,o,fire?'MELT':cutter?'SEVERED':'SMASH',fire?'steam':'break')
   return
  }
 }
}
const rhythm={Chime:[.82,0],Fold:[.58,.12],Penny:[.75,0],Stack:[.6,.1],Flush:[.19,.31],Bang:[.62,.08],Solo:[.5,.2],Zip:[.67,0],Thud:[1,0],Toot:[0,0],Pop:[.35,.213],Boom:[.87,.2],Atlas:[0,0],Cinder:[1,0],Skip:[1,0]}
function pieceContact(s,z,t){
 const p=z.p,n=s.n,mode=z.method
 if(n<z.start||s.impact&&z.retired)return
 if(n===z.start)emit(s,p,'release',z.center)
 if(z.fan){
  // One recovery for the whole fan. A passing ray never cancels the sweep.
  if(n<z.next)return
  z.next=0
  z.d=prismDamage(p)
 }
 if(z.design==='Nova'&&(n-z.start)%132===0)emit(s,p,'pulse',z.center,1+(p.starlight||0)%4)
 if(z.design==='Flare'&&n===z.start+39)emit(s,p,'solar',z.o)
 if(z.design==='Dusk'&&n===z.start+34)emit(s,p,'lunar',z.center)
 const phase=(n-z.start)/(z.end-z.start)
 if(z.design==='Anchor'||z.design==='Lance')return
 if(z.design==='Vortex'){
  const b=z.parts[0].b
  for(const obj of [t,...s.shots]){
   if(obj.dead||obj.p?.team===p.team||dist(obj,b)>310)continue
   const a=aim(obj,b),f=(1-dist(obj,b)/400)*42
   obj.vx+=cos(a)*f;obj.vy+=sin(a)*f
  }
 }
 if(z.design==='Nova'&&z.parts[0].live&&n>=z.next){
  z.next=0;z.d=starPower(p)
 }
 if(z.design==='Zip'&&z.snapped==null&&dist(t,z.center)<t.r+z.level){
  z.snapped=n;z.end=n+43;emit(s,p,'rattle',z.center,2)
 }
 if(z.design==='Pip'&&p.hp<p.maxHp)for(const [i,part] of z.parts.entries()){
  if(!z.harvested&&part.skin==='apple'&&!z.lost?.has(i)&&dist(p,part.b)<part.w+p.r){
   z.harvested=true;heal(s,p,4);(z.lost??=new Set()).add(i);part.broken=true
  }
 }
 if(z.design==='Toot'&&z.next&&n>=z.next)z.next=0

 if(mode==='sling'){
  if(n-z.start<chargeTicks)drawField(z,t,s.shots)
  if(n-z.start===chargeTicks)emit(s,p,'slam',z.parts[0].b)
 }
 if(!z.trap&&!(z.reworked&&z.design==='Chime')&&Object.hasOwn(rhythm,z.design)){
  const [duration,offset]=rhythm[z.design]
  const span=z.design==='Toot'?69/(z.end-z.start):z.design==='Atlas'?.049*z.level:duration
  const beat=Math.floor((phase-offset)*z.level/span)
  if(beat>=0&&beat<z.level&&beat!==z.beat&&!(p.nextBeat>n)){
   z.beat=beat;p.nextBeat=n+7
   emit(s,p,'beat',z.parts[beat]?.b||z.center,beat)
   s.events.at(-1).instrument=z.design
  }
 }
 const within=(part,o)=>part.live&&!part.broken&&seg(o,part.b,part.c)<part.w+o.r
 if(mode==='magnet'||mode==='drag'){
  const force=(mode==='magnet'?z.sign:1)*1250/HZ
  for(let o of [t,...s.shots]){
   if(o.p?.team===p.team||o.dead||dist(o,z.center)>406)continue
   const a=aim(o,z.center)
   o.vx+=cos(a)*force;o.vy+=sin(a)*force
  }
 }
 const isFragile=mode==='snare'||mode==='freeze'||mode==='drain'
 const blades=isFragile?weapons(t,n):[]
 let resting=false
 for(let j=0;j<z.parts.length;j++){
  let q=z.parts[j]
  if(z.lost?.has(j)){q.broken=true;continue}
  if(!q.live||q.broken)continue
  if(s.impact&&z.next&&within(q,t)){
   resting=true
   if(!z.resting&&mode!=='drag'&&mode!=='vortex')rebound(t,surface(t,q,z.prev?.[j]),n)
  }
  function sever(w,title){
   q.broken=true;(z.lost??=new Set()).add(j)
   react(s,t,w,title);fx(s,t,'cleave',w,.27,{a:t.angle})
  }
  if(blades.length){
   let w=blades.find(v=>v.type!=='scale'&&within(q,v))
   if(w){sever(w,'SEVERED');continue}
  }
  for(let m of s.shots){
   if(m.p.team===p.team||m.dead||m.frozen>n||m.turned||!within(q,m))continue
   if(isFragile&&hot(m)){sever(m,'MELT');m.dead=true;break}
   if(z.spent>=min(4,1+floorLevel(p)))continue
   if(mode==='cut'||mode==='smash'||mode==='armor'||mode==='shade'){
    if(!reroll(s,m)){m.dead=true;react(s,p,m,mode==='armor'?'BLOCK':'CARVED')}
   }else if(mode==='bat'||mode==='push'){returnShot(s,p,m,'BAT BACK')}
   else if(isFragile&&!m.snag){m.snag=true;m.frozen=n+48;m.end+=48;react(s,p,m,'TRAPPED','arc',q.b)}
   else continue
   z.spent++
  }
  // A distant segment can hit someone other than the original aim target.
  if(s.squads&&!z.next&&!q.broken)t=s.balls.find(b=>b.team!==p.team&&b.hp&&b.shield<=n&&within(q,b))||t
  if(!q.broken&&!z.next&&within(q,t)&&t.shield<=n){
   const tag=({snare:'web',freeze:'ice',burn:'burn',stun:'stun',drain:'drain'})[mode]||''
   const impact=s.impact?surface(t,q,z.prev?.[j]):dist(q.b,t)<dist(q.c,t)?q.b:q.c
   damage(s,p,t,z.d,tag,impact,true);z.next=Infinity;z.struck=n
   if(z.design==='Nova'){
    // Preserve the original ceiling for saved pre-signature replays.
    p.starlight=(p.starlight||0)+1
    if(!s.signature)p.starlight=min(9,p.starlight)
    p.stat=(4+p.starlight)+' STAR DMG';z.next=n+108
   }
   if(z.design==='Toot'){z.next=n+(p.followTrack?76:160);emit(s,p,'rattle',impact,1)}
   if(z.design==='Pip'&&q.skin==='apple'){(z.lost??=new Set()).add(j);q.broken=true}
   if(z.fan){z.next=n+78;break}
   if(z.trap){z.ringOut=true;z.end=n+30}
   if(z.design==='Zip'){t.stun=n+62;emit(s,p,'slam',t)}
   if(z.design==='Tilt')emit(s,p,'rattle',impact,3)
   if(!s.impact&&(mode==='push'||mode==='smash')){
    const a=aim(z.o,t)
    t.vx=cos(a)*1030;t.vy=sin(a)*1030
   }
   if(mode==='drain')fx(s,p,'heart',t,.33,{target:p})
   if(s.impact){
    resting=true
    if(z.next===Infinity){
     if(z.reworked&&z.design==='Chime'){
      // A struck bell keeps swinging. Spent heads can ring but cannot hit.
      z.ringOut=true
      z.end=min(z.end,n+68)
      if(!(p.rang>n-6)){
       p.rang=n
       emit(s,p,'beat',q.b,Math.floor(j/2));s.events.at(-1).instrument='Chime'
      }
     }
     z.retired=n
     break
    }
   }
  }
 }
 if(s.impact)z.resting=resting
}
function floorLevel(p){return Math.floor(p.casts/4)}

function field(s,z){
 const p=z.p,t=enemy(s,p,z),n=s.n
 if(z.broken)return
 if(z.type==='piece')return
 if(z.type==='drawing'){
  if(z.linked&&z.points.some(m=>m.dead||m.end<n||m.turned)){z.end=n;return}
  if(z.cinch&&n>=z.start){
   const r=269*(z.end-n)/(z.end-z.start)
   z.points.forEach((o,j)=>Object.assign(o,at(z.cinch,tau*j/24,r)))
  }
  if(z.rise&&n>=z.start)for(const q of z.points){
   const f=(n-z.start)/(z.end-z.start)
   q.y=900-f*z.rise+sin(f*10+q.x*.012)*74*sin(PI*f)
  }
  drawing(s,z,t);return
 }
 sceneryStep(s,z,t)
 if(z.type==='triangle'&&n>=z.start){
  z.a+=s.signature?.036:.012
  if(s.signature)z.r=max(68,z.r-1.25)
 }
 if(z.type==='block'&&n>=z.start){
  z.y=900*((n-z.start)/(z.end-z.start))**2
  if(z.end===n){emit(s,p,'slam',z,z.level);zone(s,p,z,'wave',420,4,0,.41,'',{once:true})}
 }
 if(z.wing){
  z.home??=xy(z)
  let u=(n-z.born)*.023+z.wing*1.57
  Object.assign(z,inside(at(z.home,u,92),26))
 }
 if(z.carrier){
  Object.assign(z,xy(p))
  if(z.arm){
   let a=z.theta+(n-z.born)*z.spin/HZ,r=z.arm
   if(z.type==='gold')r=80+(n-z.born)*.91
   if(z.type==='plasma')r+=64*sin(n*.09)
   Object.assign(z,at(p,a,r))
   if(z.type==='eight')z.y=p.y+sin(a*2)*112
  }
 }
 if(n<z.start)return
 if(n===z.start&&!z.arm&&!z.fire&&z.type!=='tile'){if(!(p.lastRelease>n)){emit(s,p,'release',z);p.lastRelease=n+6}fx(s,p,'spark',z,.17)}
 intercept(s,z)
 if(z.broken||z.p!==p)return
 if(z.fire){
  if((n-z.start)%z.fire===0){
   z.fired=n
   let dir=aim(z,t)
   let type=z.type==='skull'?'bone':z.type==='drone'?'drop':'slug'
   let heavy=z.wing&&((n-z.start)/z.fire+(z.wing>0?1:0))%2
   spawn(s,p,z,type,z.d+(heavy?2:0),heavy?575:701,dir,1.75,1,heavy?21:12)
   emit(s,p,'shot',z);fx(s,p,'spark',z,.18)
  }
  return
 }
 if(z.type==='gate')return
 if(z.type==='seam'||z.type==='brick'||z.p.name==='Poles'&&z.force){
  for(let m of s.shots){
   if(m.dead||m.p.team===p.team||m.immune>n)continue
   if(z.type==='well'){
    let a=aim(m,z),f=z.force/(HZ*(1+(dist(z,m)/250)**2))
    m.vx+=f*cos(a);m.vy+=f*sin(a)
   }else if(z.to?seg(m,z,z.to)<m.r+z.r:dist(z,m)<m.r+z.r){
    m.dead=true;fx(s,p,'cleave',m,.25,{a:aim(z,m)});emit(s,p,'cut',m,1)
    if(z.type==='brick'&&++z.blocked>=3){z.end=n;fx(s,p,'explode',z,.31);break}
   }
  }
 }
 // Advance the field once, then test its footprint against each opponent.
 if(!s.squads)return touchField(s,z,t)
 for(const target of s.balls)if(target.hp&&target.team!==p.team){
  touchField(s,z,target)
  if(z.end<=n||z.broken)break
 }
}
function touchField(s,z,t){
 const p=z.p,n=s.n
 let d=dist(t,z),hit=d<t.r+z.r
 if(z.force&&d<z.r+90){
  let f=z.force/HZ,a=aim(t,z);t.vx+=f*cos(a);t.vy+=f*sin(a)
 }
 if(z.next>n||!z.d||z.broken)return
 if(z.type==='vault'&&n-z.start>40&&dist(z,p)<p.r+z.r){
  heal(s,p,5);z.end=n;react(s,p,z,'CASH IN','turn');return
 }
 if(z.type==='pressure'){
  if(t.pressure>n)return
  if(hit)t.pressure=n+120
 }
 if(z.type==='tile')hit=max(abs(t.x-z.x),abs(t.y-z.y))<z.r+t.r*.58
 let point=z
 if(z.type==='hand'){hit=seg(t,p,z)<t.r+11;if(s.impact)point=closest(t,p,z)}
 if(z.type==='wedge'){
  let a=aim(z,t)-z.a
  hit=hit&&abs(atan2(sin(a),cos(a)))<z.angle+t.r/max(d,1)
 }
 if(z.to){
  let tip=z.to
  if(isArm(z.type))tip=at(z,z.a,dist(z,z.to)*extension((n-z.start)/(z.end-z.start)))
  hit=seg(t,z,tip)<z.r+t.r
  if(s.impact)point=closest(t,z,tip)
 }
 if(z.type==='spike'){
  const tip=at(z,z.a,z.r*.91)
  if(dist(t,tip)<t.r+10&&!(t.quill>n)){
   if(s.latch&&(s.latch.p===t||s.latch.t===t))unlatch(s)
   let u=aim(tip,t)
   t.vx=cos(u)*780;t.vy=sin(u)*780
   if(s.signature&&p.name==='Thorn'){
    z.r+=28;z.d+=3
   }
   t.quill=n+38;z.flex=n;z.next=n+68;damage(s,p,t,z.d,'',tip,true)
   emit(s,p,'rattle',tip,2)
  }
  return
 }
 if(z.type==='triangle'){
  for(let j=0;j<3;j++){let u=z.a+(j+.5)*tau/3;if((t.x-z.x)*cos(u)+(t.y-z.y)*sin(u)>z.r/2)hit=false}
 }
 if(['discharge','meteor','quake','atom','stamp','burst','snare','fuse','portal','clock'].includes(z.type))
  hit=d<t.r+z.r*(1-(1-(n-z.start)/(z.end-z.start))**4)
 if(z.type==='pool'&&p.name==='Inky')hit=hit&&t.y+t.r>=z.y+z.r*(1-2*min(1,(n-z.start)/86))
 if(z.type==='wave')hit=abs(d-z.r*(n-z.start)/(z.end-z.start))<t.r+18
 if(hit){
  if(z.type==='fist'||z.type==='hammer')fx(s,p,'punch',t,.29,{a:z.a})
  if(z.type==='brick'||z.type==='bumper'){
   let a=aim(z,t);t.vx=cos(a)*880;t.vy=sin(a)*880
  }
  if(z.trip&&z.to.end>n&&!z.to.broken)detonate(s,z.to)
  let dHit=z.d,tag=z.tag
  if(z.type==='stamp'&&p.name==='Centurion'&&d<108)dHit+=10
  if(z.type==='fuse'&&d<171)dHit+=5
  if(z.type==='stamp'&&p.name==='Cubit'&&z.label==='27'){tag='ice';dHit=18}
  if(z.type==='drill'&&p.name==='Auger'){dHit=3;z.once=false;z.period=8}
  if(['web','wire','thread'].includes(z.type)){z.touched=n;emit(s,p,'rattle',t,2)}
  damage(s,p,t,dHit,tag,point,p.spec.weapon||z.once||!!z.to||z.type==='hand'||z.type==='wave'||z.type==='bumper');z.next=z.once?Infinity:n+z.period
  if(['bubble','coil','pip','vault','flower','spore','target','float','cake','tile','barb','mine','decoy','bumper'].includes(z.type)){z.end=n;fx(s,p,'explode',z,.35)}
 }
}
// Weapon upgrades are earned independently of the recurring ultimate clock.
function earn(s,p,points){
 if(!p.spec.weapon||(!s.signature&&p.rank>=2))return
 const gained=points*(s.impact?1.45:1)
 p.power=s.signature?p.power+gained:min(40,p.power+gained)
 // Preserve the opening upgrades. Each subsequent step costs ten more power.
 const threshold=r=>20*(r+1)+(s.signature?5*r*(r-1):0)
 while((s.signature||p.rank<2)&&p.power>=threshold(p.rank)){
  p.rank++;p.rankedAt=s.n
  if(p.name==='Foil'&&!s.signature)p.reach=min(510,p.reach+44)
  emit(s,p,'upgrade',p,p.rank)
 }

}
function finaleStep(s){
 const n=s.n
 if(!s.finale){
  if(s.impact&&s.nextFinale>n)return
  const p=s.balls.filter(p=>p.hp&&!p.specialist&&!(p.name==='Prism'&&s.zones.some(z=>z.p===p&&z.fan))&&(!s.signature||p.meter>=1)&&(!s.impact||s.signature||!p.ultimates)&&p.spec.weapon&&n>=p.readyAt&&p.silence<=n&&p.stun<=n)
    .sort((a,b)=>a.readyAt-b.readyAt||((s.seed&1)?b.i-a.i:a.i-b.i))[0]
  if(!p||s.latch||s.balls.some(b=>b.spell?.ultimate))return
  const t=enemy(s,p)
  p.readyAt=n+(p.interval||8*HZ);p.ultimates++;p.cue=n
  if(s.signature){
   // Spend only the caster's charge. A ready opponent retains their full meter.
   p.pips=0;p.meter=0
  }else if(s.impact){
   p.spent=true
   s.nextFinale=n+600
   for(const b of s.balls)if(!b.spent&&b.spec.weapon)b.readyAt=max(b.readyAt,s.nextFinale)
  }
  s.finale={p,o:xy(p),x:clamp(t.x+t.vx*.32,165,735),y:clamp(t.y+t.vy*.32,165,735),born:n,start:n+44,end:n+239,parts:[]}
  const f=s.finale
  f.dir=p.x<450?1:-1
  if(s.showcase&&p.name==='Chime'){
   f.peal=true
   s.zones=s.zones.filter(q=>q.p!==p||q.design!=='Chime')
  }
  if(p.name==='Doodle'){
   const book=[0,1,2,3,4,5]
   f.sketches=Array.from({length:3},()=>book.splice(Math.floor(s.rand()*book.length),1)[0])
  }
  if(p.name==='Nova'||p.name==='Toot'){
   const zones=s.zones.filter(z=>z.p===p&&z.design===p.name)
   if(p.name==='Nova'){
    f.stars=zones.flatMap(z=>z.parts.filter(q=>!q.broken).map(q=>xy(q.b)))
    for(const z of zones)z.end=n-1
    s.zones=s.zones.filter(z=>!zones.includes(z))
   }else if(p.followTrack)f.route=p.track.slice()
   else f.rails=zones.filter(z=>!z.lost?.size).map(z=>({y:z.center.y,sign:z.sign}))
  }
  if(p.name==='Anchor'){
   p.moor=null
   s.shots=s.shots.filter(m=>m.p!==p||m.model!=='Anchor')
  }
  if(p.name==='Drift')for(let i=0;i<6;i++)later(s,.61+.19*i,()=>emit(s,p,'hoof',p,i))
  if(p.name==='Toot')for(let j=0;j<8;j++)later(s,.39+j*.143,()=>{
   emit(s,p,'beat',p,j);s.events.at(-1).instrument='Toot'
  })
  if(p.name==='Nova')for(let j=0;j<f.stars.length;j+=4)later(s,.53+.10*j/4,()=>emit(s,p,'slam',p))
  if(p.name==='Anchor'||p.name==='Tilt')later(s,1.54,()=>emit(s,p,'slam',p))
  p.next=max(p.next,n+(s.impact?130:270))
  emit(s,p,'ultimate',p,p.spec.ultimate)
 }
 const z=s.finale,p=z.p,t=enemy(s,p)
 if(n>z.end||s.impact&&!s.squads&&z.struck&&n-z.struck>14){
  if(s.signature)s.nextFinale=n+90
  s.finale=null;return
 }
 z.progress=clamp((n-z.start)/(z.end-z.start),0,1)
 if(s.impact)z.prev=z.parts
 z.parts=finaleParts(z,z.progress)
 if(n<z.start)return
 if(n===z.start)emit(s,p,'unleash',p)
 if(z.peal&&[0,29,58,87].includes(n-z.start)){
  const i=(n-z.start)/29
  emit(s,p,'beat',z.parts.filter(q=>q.type)[i].b,i)
  s.events.at(-1).instrument='Chime'
 }
 if(p.name==='Vortex'){
  const b=z.parts[0].b,a=aim(t,b)
  t.vx+=cos(a)*29;t.vy+=sin(a)*29
 }
 if(p.name==='Tilt'&&n<=z.start+140&&(n-z.start)%28===0&&n>z.start)emit(s,p,'pulse',z.parts[0].b,(n-z.start)/28)
 if(p.name==='Pip')for(const [i,q] of z.parts.entries()){
  if(z.picked?.size>=2)break
  if(z.picked?.has(i))continue
  if(dist(p,q.b)<p.r+q.r&&p.hp<p.maxHp){heal(s,p,3);(z.picked??=new Set()).add(i)}
 }
 for(const t of s.balls){
 if(!t.hp||t.team===p.team||z.victims?.has(t.i)||t.shield>n)continue
 const hit=z.parts.find((b,i)=>!z.picked?.has(i)&&b.live!==false&&seg(t,b.b,b.c)<=b.r+t.r)
 if(!hit)continue
 ;(z.victims??=new Set()).add(t.i)
 z.victim=t.i;z.struck=n
 const tag=['Mist','Drift','Doze'].includes(p.name)?'ice':['Hiss','Ember','Cinder'].includes(p.name)?'burn':['Crypt','Inky'].includes(p.name)?'drain':['Tether','Bobber','Anchor'].includes(p.name)?'hook':['Chime','Nimbus'].includes(p.name)?'stun':''
 damage(s,p,t,p.name==='Tilt'?34:tag?16:19,tag,s.impact?surface(t,hit,z.prev[z.parts.indexOf(hit)]):hit.b,true)
 emit(s,p,'resolve',t)
 }
}
export function castDelay(p,s){
 if(s.signature&&abilityInterval(p)!=null)return HZ*abilityInterval(p)
 if(s.signature&&hasTempo(p))return p.spec.cd*HZ*.80/haste(p)/(tuning[p.name]||1)**.28
 const interval=s.signature&&p.rank>2 ? .764/(1+.066*(p.rank-2)) : .86-.048*p.rank
 return p.spec.cd*HZ*(s.signature?.93:1)*(s.impact&&p.spec.weapon?interval:1)/(tuning[p.name]||1)**.28
}
export function step(s){
 if(s.done)return
 let n=++s.n
 if(s.signature&&n===1)s.closeCombat=s.balls.every(p=>['blade','strike'].includes(p.spec.style))
 if(s.impact&&n===1)for(const p of s.balls)if(p.spec.weapon){
  p.interval=960
  p.spent=!!p.ultimates
  p.readyAt=min(p.readyAt,p.interval)
  p.vx*=1.22;p.vy*=1.22
  p.next=round(p.next*(s.signature?.36:.54))
 }
 s.effects=s.effects.filter(e=>n<e.born+e.life)
 let q=s.queue;s.queue=[]
 for(let job of q)if(job.n<=n)job.f();else s.queue.push(job)
 for(let p of s.balls){
  if(!p.hp)continue
  if(s.signature&&p.name==='Knuckle'&&n-p.lastJab>=165)p.chain=0
  if(p.form&&p.shed<=n)p.form=null
  let t=enemy(s,p)
  if(p.counterstep&&n<=p.counterstep.until){
   const dest=p.counterstep
   p.vx=(dest.x-p.x)*10;p.vy=(dest.y-p.y)*10;p.dash=n+1
  }
  move(s,p,t)
  if(p.followTrack)layTrack(p)
  if(p.spec.boss){if(p.hp)bossStep(s,p,t,{damage,emit,seg,react,returnShot});continue}
  if(p.hp&&s.finale?.p!==p&&(!s.latch||s.squads&&s.latch.p!==p&&s.latch.t!==p)&&!passive.has(p.name)&&n>=p.next&&n>=max(p.stun,p.silence)){
   p.cast=n;p.casts++;const roll=.88+.24*s.rand()
   p.next=n+max(1,round(castDelay(p,s)*(s.signature&&abilityInterval(p)!=null?1:roll)))
   emit(s,p,'cast',p,p.casts);cast(s,p,t)
  }
 }
 for(const a of s.balls)for(const b of s.balls){
  if(a.i<b.i&&a.hp&&b.hp)collidePair(s,a,b)
 }
 if(s.impact){
  for(const p of s.balls)if(p.hp)Object.assign(p,inside(p,p.r+s.inset))
  physicalWeapons(s)
 }
 for(let p of s.balls)if(p.hp){Object.assign(p,inside(p,p.r+s.inset));melee(s,p,enemy(s,p))}
 const pieces=s.zones.filter(z=>z.p.hp&&z.type==='piece')
 for(const z of pieces){
  if(s.impact&&z.retired&&!z.ringOut)continue
  if(s.impact)z.prev=z.parts
  if(z.method==='sling')aimSling(z,enemy(s,z.p),n)
  pose(z,n)
  if(z.reworked&&z.design==='Chime'){
   const p=z.p
   for(let i=1;i<z.parts.length;i+=2){
    const q=z.parts[i],prev=z.prev?.[i]
    if(prev&&cos(q.phase)*cos(prev.phase)<=0&&n>z.start){
     if(p.rang>n-6)continue
     p.rang=n
     emit(s,p,'beat',q.b,(i-1)/2)
     s.events.at(-1).instrument='Chime'
    }
   }
  }
 }
 for(const z of pieces){
  if(z.start<=n&&!z.retired)for(const u of pieces)if(!u.retired&&u.p.team!==z.p.team&&u.start<=n)crossPieces(s,z,u)
 }
 for(const z of pieces)pieceContact(s,z,enemy(s,z.p,z.center||z))
 for(let z of s.zones)if(z.p.hp)field(s,z)
 s.zones=s.zones.filter(z=>n<z.end&&(!z.retired||z.ringOut||n-z.retired<9))
 collideShots(s)
 s.shots.forEach(m=>projectile(s,m))
 s.shots=s.shots.filter(m=>!m.dead&&n<m.end)
 if(s.balls.some(p=>p.hp&&!p.team)&&s.balls.some(p=>p.hp&&p.team))finaleStep(s)
 // Overtime applies equal pressure to both sides.
 if(n>=HZ*42&&n%HZ===0)for(let p of s.balls)p.hp=max(0,p.hp-max(5,Math.ceil(p.maxHp/35)))
 for(const p of s.balls)if(!p.hp&&!p.out){
  p.out=true;fx(s,p,'ko',p,1.1)
  if(s.squads){
   p.spell=null;p.orbit=[];p.trail=[]
   if(s.latch?.p===p||s.latch?.t===p)s.latch=null
   if(s.finale?.p===p)s.finale=null
  }
 }
 if(s.squads){
  s.shots=s.shots.filter(m=>m.p.hp)
  s.zones=s.zones.filter(z=>z.p.hp)
 }
 const a=s.balls.find(p=>p.hp&&!p.team),b=s.balls.find(p=>p.hp&&p.team)
 if(!a||!b){
  s.done=true;s.winner=a?0:b?1:-1
  emit(s,a||b||s.balls[0],'finish')
 }
}

function collidePair(s,a,b){
 const n=s.n
 let d=dist(a,b),u=aim(a,b)
 if(s.latch&&[a,b].includes(s.latch.p)&&[a,b].includes(s.latch.t)){
  const {p,t,start}=s.latch
  if(d>p.r+t.r+96||p.stun>n||p.silence>n||t.shield>n)unlatch(s)
  else{
   for(let axis of ['x','y']){
    let off=(axis==='x'?cos(u):sin(u))*(d-a.r-b.r+4)*.5
    a[axis]+=off;b[axis]-=off
    let v='v'+axis;a[v]=b[v]=(a[v]+b[v])*.5
   }
   if(n-start===22||n-start===44)sip(s,p,t,(n-start)/22)
   if(n-start>=51)unlatch(s)
  }
 }else if(d<a.r+b.r){
  let x=cos(u),y=sin(u),k=max(0,(a.vx-b.vx)*x+(a.vy-b.vy)*y)
  for(let p of [a,b]){
   p.incoming=hypot(p.vx,p.vy);let sign=p===b?1:-1
   p.x+=sign*x*((a.r+b.r-d)/2+.1);p.y+=sign*y*((a.r+b.r-d)/2+.1)
   p.vx+=sign*x*(k+110);p.vy+=sign*y*(k+110)
  }
  if(k>105&&s.n-(s.lastClack??-100)>12){
   s.lastClack=s.n;emit(s,a,'clack',{x:(a.x+b.x)/2,y:(a.y+b.y)/2},k)
  }
  if(a.team===b.team)return
  for(const p of [a,b])if(p.moor&&n>=p.moor.go&&!p.moor.hit&&p.stun<=n){
   p.moor.hit=true;damage(s,p,p===a?b:a,s.signature?ramPower(p):14+2*p.rank,'',p,true);emit(s,p,'slam')
  }
  if(s.rand()<.5){contact(s,a,b);contact(s,b,a)}else{contact(s,b,a);contact(s,a,b)}
 }
}
