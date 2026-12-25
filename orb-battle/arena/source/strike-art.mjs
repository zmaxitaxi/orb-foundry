// Visual cues for signature duels. Everything is reconstructed from the live
// contact, projectile and grip states so seeking a replay needs no particle log.
import {stance} from './action.mjs'
import {solarBolts} from './growth.mjs'
const {cos,sin,PI,min,max,hypot,atan2,abs}=Math
const ink='#151322',white='#ffffff',silver='#a6bad1',gold='#ffc52e',yellow='#fff58b',
 orange='#ff8241',red='#f14248',pink='#ff61b4',blue='#3286ec',cyan='#59dfff',
 mint='#52edc9',lime='#8ee941',green='#2eb868',violet='#5949be',purple='#b256ec'
const rgb=[red,lime,blue]
function at(c,x,y,a,draw){
 c.save();c.translate(x,y);c.rotate(a);draw();c.restore()
}
function box(c,x,y,w,h,color){
 c.fillStyle=color;c.fillRect(x,y,w,h)
}
function path(c,pts,color,width=0){
 c.beginPath();c.moveTo(pts[0],pts[1])
 for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
 if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 else{c.closePath();c.fillStyle=color;c.fill()}
}
function dot(c,x,y,r,color){
 c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=color;c.fill()
}
function facet(c,x,y,r,color){
 path(c,[x-r,y,x,y-r,x+r,y,x,y+r],ink)
 path(c,[x-r*.7,y,x,y-r*.75,x+r*.7,y,x,y+r*.7],color)
}
function flare(c,x,y,r,color){
 path(c,[x-r,y,x-r*.23,y-r*.23,x,y-1.45*r,x+r*.23,y-r*.23,x+r,y,x+r*.23,y+r*.23,x,y+1.45*r,x-r*.23,y+r*.23],color)
 box(c,x-4,y-4,8,8,white)
}
function arc(c,x,y,r,a,b,w,color){
 c.beginPath();c.arc(x,y,r,a,b);c.lineWidth=w;c.strokeStyle=color;c.stroke()
}
function melee(c,p,w,n){
 const id=p.name,age=n-p.cast,l=w.length,direction=Math.sign(p.omega)||1
 const last=n-(p.deflect?.n??-500)
 const hits=p.bladeHits||0
 // The work is in weapon coordinates. Local Y follows the gripped sprite.
 const side=w.flip||1
 c.scale(1,side)
 switch(id){
 case 'Foil':
  // A gold edge runs down the newly extended blade once per landed cut.
  if(last>=0&&last<34&&p.cue===p.deflect?.n&&p.riposte){
   const u=last/34,x=100+(l-100)*u
   const half=14+4*Math.log2(max(1,l/280))
   for(const j of [-1,1])path(c,[max(99,x-76),j*half,x,j*(half+11),min(x+20,l),j*half],gold)
   flare(c,x,half+4,13+8*sin(PI*u),gold)
  }
  break
 case 'Knuckle':
  if(w.active){
   const strength=w.kick,combo=p.chain||0
   // A compressed shock front opens with the jab and folds back on recovery.
   if(combo&&strength>.3){
    const f=sin((age-6)/31*PI)
    at(c,l-19,0,0,()=>{
     c.scale(.60,1)
     arc(c,0,0,57+20*f,-1.15,1.15,10,combo>2?orange:red)
     arc(c,0,0,55+17*f,-.82,.82,5,white)
    })
   }
   // The length under the fist is the same extension used by the jab.
   for(const j of [-1,1]){
    const end=l-29,tail=max(48,end-(76+strength*94))
    path(c,[tail,j*19,end,j*29,end-16,j*13],red)
    path(c,[tail+19,j*20,end-23,j*15,end-42,j*22],white)
    if(combo)path(c,[tail+11,35*j,end-41,j*42,end-52,j*35],combo>2?orange:pink)
   }
  }
  break
 case 'Thud':
  if(p.weight>0){
   // Hot slag lifts off the striking face as the hammer stores banks.
   const heat=1-Math.exp(-p.weight*.45),sign=-direction*side
   for(let i=0;i<4;i++){
    const t=(n/37+i*.31)%1,x=l-80+i*20
    const y=sign*(55+heat*(13+25*t)+sin(i*7+n*.22)*7)
    path(c,[x-12,sign*45,x+4,y,x+15,sign*45],p.weight>3?red:orange)
    path(c,[x-8,sign*48,x+3,y-sign*9,x+9,sign*48],yellow)
    if(p.weight>1)box(c,x+9*t,y+sign*22*t,7,7,gold)
   }
  }
  break
 case 'Dusk':
  // The scythe gathers two drops before the next harvest.
  for(let i=0;i<hits%3;i++){
   const a=n/16+PI*i,x=102+17*cos(a),y=28*sin(a)
   facet(c,x,y,13,pink)
   if(hits%3===2&&w.active){
    const sweep=(age-7)/30
    const u=(i===0?1:-1)*(1-sweep)*.6
    // Pale crescents fold into the blade before the healing strike.
    arc(c,l-88,0,95+6*i,u-.32,u+.32,9,i?pink:cyan)
   }
  }
  break
 case 'Lance':
  if(p.joust>n&&age>=0&&age<54){
   if(age<18){
    // Compress towards the point as the rider pulls back.
    for(const j of [-1,1]){
     const x=l-91+age*4,y=j*(68-2.5*age)
     path(c,[x-32,y+j*9,x,y,x-17,y+j*15],blue)
    }
   }else{
    const t=(age-18)/36
    for(const j of [-1,1]){
     path(c,[l-5,0,l-116,37*j,l-70,16*j],cyan)
     const x=-(n*8%68)
     path(c,[x-90,j*44,x+82,j*37,x+24,51*j],blue)
     path(c,[x-61,j*19,x+12,j*11,x+40,j*23],cyan)
    }
    if(t<.74){
     c.save();c.translate(l-322*t-20,0);c.scale(.34,1)
     c.globalAlpha*=1-t/.74
     arc(c,0,0,34+113*t,-1.28,1.28,13,blue)
     arc(c,0,0,43+113*t,-1.28,1.28,10,cyan)
     c.restore()
    }
   }
  }
  break
 case 'Rift':{
  // At speed the trailing tooth tears a tapering violet seam in the air.
  const bend=min(.99,abs(p.omega||0)*.052),spin=-direction*side
  const r=l-8
  for(let i=0;i<7;i++){
   const a=bend*spin*i/7,b=bend*spin*(i+1)/7
   const x=r*cos(a),y=r*sin(a),x1=r*cos(b),y1=r*sin(b)
   path(c,[x,y,x1,y1],violet,19-i*2)
   path(c,[x,y,x1,y1],i<3?pink:purple,9-i)
  }
  if(p.hooks>2&&bend>.35){
   // A tear opens briefly along the trailing edge as its speed increases.
   const width=7+min(16,(p.hooks-2)*2)
   const u=spin*bend*.61
   at(c,r*cos(u),r*sin(u),u,()=>{
    path(c,[0,-41,width,0,0,41,-width,0],violet)
    path(c,[0,-32,width*.7,0,0,32,-width*.7,0],ink)
    facet(c,0,0,10+sin(n*.15)*3,pink)
   })
  }
  break
 }
 case 'Slice':
  if(w.kick>.76){
   // Close two glints on the actual opening angle of the shears.
   const a=.45-.42*w.kick
   for(const j of [-1,1])flare(c,l-5,j*(11+104*sin(a)),11,cyan)
  }
  break
 case 'Zenith':
  if(age>=12&&age<44){
   // Gather a bolt for each actual projectile before the backhand releases.
   const count=solarBolts(p),f=(age-12)/32
   for(let i=0;i<count;i++){
    const a=-direction*side*(.86+.67*(1-f)+i*.31),r=92+(1-f)*55
    const x=cos(a)*r,y=sin(a)*r
    dot(c,x,y,7+f*7,orange);dot(c,x,y,4+f*5,yellow)
   }
  }
  break
 case 'Mason':{
  // Sparks gather at the flat striking face on the final bank of a cycle.
  const charge=p.banks%6
  if(charge>=2)for(let i=0;i<2;i++){
   const u=(n/26+i*.5)%1,x=134+21*i
   box(c,x,-64-u*charge*6,9,9,charge===5?orange:gold)
  }
  break
 }
 case 'Doodle':
  // Graphite left by the moving tip. Its connecting snare only appears
  // once another stroke has landed, so this mark cannot look like a hitbox.
  if(w.active){
   const bend=-side*direction*min(.37,abs(p.omega||0)*.035)
   for(let j=0;j<3;j++){
    const a=bend*j/3,b=bend*(j+1)/3
    const paint=rgb[(hits+j)%3]
    path(c,[l*cos(a),l*sin(a),l*cos(b),l*sin(b)],paint,14-j*3)
    if(j===2)dot(c,(l+13)*cos(b),(l+13)*sin(b),6,paint)
   }
  }
  break
 case 'Butter':
  if(w.active){
   // Melt off the outer lip during a flip.
   const t=(age-7)/30
   for(let i=0;i<3;i++){
    const y=side*direction*(-42-43*t*(i+1)/3)
    dot(c,l-20-i*15,y,9-i,orange);dot(c,l-22-i*15,y,5,yellow)
   }
  }
  break
 case 'Tether':
  if(hits||p.rank){
   const d=l-57,q=(n%78)/78
   if(w.active){
    // Pinwheel the tips of the mace through the sweep.
    for(let j=0;j<3;j++){
     const a=side*n/60+j*2*PI/3
     arc(c,l-40,0,58,a,a+.64,8,cyan)
    }
   }
   // A pulse runs back towards the handle, in the direction of the reel.
   const x=d-(d-52)*q
   for(const j of [-1,1])path(c,[x+32,j*29,x,j*13,x+24,j*14],cyan)
  }
  break
 }
}
// Follow-through is locked to confirmed contacts, including strikes between
// cast windows. Effects hang at the original hit point, never on the HP label.
function followHit(c,s,p,n){
 const recent=s.effects.findLast(e=>e.i===p.i&&e.kind==='number'&&e.born===p.deflect?.n)
 if(!recent)return
 const t=(n-recent.born)/42
 if(t<0||t>=1)return
 const {x,y}=recent
 c.save()
 c.globalAlpha*=min(1,4*(1-t))
 if(p.name==='Butter'){
  // A small pancake tumbles off the spatula in the victim's launch direction.
  const lift=sin(t*PI)*(82+min(48,(p.bladeHits||0)*5))
  const side=x<450?1:-1
  at(c,x+side*(43+86*t),y-lift,side*PI*t,()=>{
   c.scale(1,.62+.38*abs(cos(t*PI)))
   path(c,[-34,-3,-24,-13,24,-13,34,-3,34,5,24,14,-24,14,-34,5],ink)
   box(c,-29,-4,58,10,orange);box(c,-23,-9,46,10,gold)
   box(c,-9,-15,18,10,yellow)
  })
 }else if(p.name==='Thud'){
  // Slammy redirects momentum down even when the hammer hits from the side.
  for(const side of [-1,1]){
   const u=x+side*(52+32*t),v=y+34+t*126
   path(c,[u-9,y+12,u+11,v-27,u,v,u-9,v-24],orange)
   path(c,[u-4,v-51,u+5,v-24,u,v-9],yellow)
   box(c,u+side*16,v-47,9,9,ink)
  }
 }else if(p.name==='Slice'&&s.balls[recent.victim]?.silence>=recent.born+36){
  // The two halves peel apart only when the blades actually interrupt a cast.
  for(const side of [-1,1])at(c,x+side*(36+t*68),y-70*sin(PI*t),side*t*2.8,()=>{
   c.scale(side,1)
   path(c,[0,-25,29,-25,29,25,0,25,7,9,0,-4,6,-15],ink)
   path(c,[6,-20,24,-20,24,20,7,20,12,9,6,-4,11,-15],white)
   box(c,14,-10,7,18,red)
  })
 }
 c.restore()
}
function recover(c,s,p,n){
 const pulse=s.effects.findLast(e=>e.kind==='heal'&&e.i===p.i&&n-e.born<44)
 if(!pulse)return
 const impact=s.effects.findLast(e=>e.i===p.i&&e.kind==='number'&&e.born===pulse.born)
 // Heal events outlive their contact. The captured point is the original hit.
 if(!impact)return
 const f=(n-pulse.born)/44
 for(const j of [-1,1]){
  const x=impact.x+(p.x-impact.x)*f,y=impact.y+(p.y-impact.y)*f+43*j*sin(f*PI)
  facet(c,x,y,14,p.name==='Dusk'?pink:purple)
 }
}
function rangefinder(c,p,target,n){
 const left=p.next-n
 if(!target?.hp||left<=0||left>30||p.stun>n||p.silence>n)return
 const a=stance(p,target,n,true).angle
 const dist=hypot(target.x-p.x,target.y-p.y)
 if(dist<248)return
 // Brackets close along the live sight line, including the lead for motion.
 at(c,p.x+dist*cos(a),p.y+dist*sin(a),a,()=>{
  const h=target.r+7+left*.9
  for(let i=0;i<4;i++){
   c.rotate(PI/2)
   path(c,[h-18,h,h,h,h,h-18],red,6)
  }
 })
}
function winch(c,p,n){
 const m=p.moor,a=atan2(m.y-p.y,m.x-p.x),d=hypot(m.y-p.y,m.x-p.x)
 at(c,p.x,p.y,a,()=>{
  path(c,[0,0,d,0],ink,9)
  const shift=n>=m.go?(n-m.go)*6%31:0
  for(let x=28+shift;x<d-19;x+=31){
   box(c,x,-6,19,12,silver);box(c,x+4,-2,11,4,ink)
  }
  if(n>=m.go)for(const j of [-1,1]){
   path(c,[-82,j*31,28,j*40,9,j*25],cyan)
   const u=(n-m.go)%24/24
   // The chain bites into the anchor socket as it reels in.
   path(c,[d-33-18*u,22*j,d-9,0,d-43-18*u,14*j],gold)
  }
 })
}
export function drawStrikes(c,s,n){
 for(const p of s.balls){
  if(!p.hp)continue
  const w=p.arm
  if(w&&p.stun<=n&&p.silence<=n)
   at(c,p.x,p.y,w.angle,()=>melee(c,p,w,n))
  switch(p.name){
  case 'Butter':case 'Thud':case 'Slice':followHit(c,s,p,n);break
  case 'Scope':if(!s.squads)rangefinder(c,p,s.balls[1-p.i],n);break
  case 'Dusk':case 'Inky':recover(c,s,p,n);break
  case 'Doodle':
   if(p.mark)at(c,p.mark.x,p.mark.y,0,()=>{
    // Thumbtack at the saved end of the next snare.
    path(c,[0,0,16,-29],ink,7)
    dot(c,13,-25,15,ink);dot(c,13,-25,10,rgb[(p.bladeHits||0)%3])
    box(c,8,-32,7,6,white)
   })
   break
  case 'Anchor':if(p.moor)winch(c,p,n);break
  case 'Mason':for(const z of s.zones)if(z.p===p&&z.type==='brick'&&n-z.born<32){
   // A small fan of thrown chips settles with the wall.
   const f=(n-z.born)/32
   for(const j of [-1,1])at(c,z.x+j*(52+42*f),z.y-45*sin(PI*f)+40*f,j*f*3,()=>{
    box(c,-11,-7,22,14,orange);box(c,-11,-7,22,4,yellow)
   })
  }break
  case 'Rivet':for(const z of s.zones)if(z.p===p&&z.type==='cannon'&&n>=z.start){
   const q=((n-z.start)%z.fire)/z.fire
   for(let i=0;i<3;i++){
    const a=i*PI*2/3-PI/2
    // Three planted feet settle into place in the first firing cycle.
    at(c,z.x,z.y,a,()=>{
     const x=26+15*min(1,(n-z.start)/18)-6*max(0,1-(n-(z.fired??-50))/10)
     box(c,18,-5,x-18,10,ink);box(c,x-6,-12,14,24,ink)
     box(c,x-2,-8,6,16,q>.78?orange:silver)
    })
   }
  }break
  }
 }
}
// Returning true replaces the regular projectile only. Golden Tide and
// Grappler keep their hand-authored weapon sprites on top of these wakes.
export function drawShot(c,m,n){
 const {x,y,vx,vy,r,p,type,model}=m
 const id=model||(type==='fire'&&p.name==='Zenith'?'Zenith':
  type==='slug'&&p.name==='Rivet'?'Rivet':type==='hook'&&p.name==='Bobber'?'Bobber':'')
 if(!id)return false
 const angle=atan2(vy,vx),age=n-m.born,home=m.back&&age>m.back
 if(id==='Bobber'){
  // A slack cast bows into a taut line as the hook returns.
  const slack=min(1,max(0,((m.back||64)-age)/17))
  const drop=slack*min(51,hypot(x-p.x,y-p.y)*.14)
  // A cast float slides along the line with the outgoing arc.
  const u=.83-.12*slack
  const floatX=p.x+u*(x-p.x),floatY=p.y+u*(y-p.y)+2*u*(1-u)*drop
  c.beginPath();c.moveTo(p.x,p.y);c.quadraticCurveTo((p.x+x)/2,(p.y+y)/2+drop,x,y)
  c.strokeStyle=ink;c.lineWidth=4;c.stroke()
  if(!home&&hypot(x-p.x,y-p.y)>305){
   dot(c,floatX,floatY,15,ink);dot(c,floatX,floatY,10,white)
   box(c,floatX-10,floatY-8,20,9,red)
  }
 }
 at(c,x,y,angle,()=>{
  switch(id){
  case 'Zenith':
   // Each bolt rolls its own tongue of flame on the return slash.
   path(c,[-75,8*sin(age*.35),-26,-9,-47,-19,4,-18,20,0,1,17,-57,14,-32,4],orange)
   path(c,[-54,0,-9,-11,8,0,-9,11],yellow)
   dot(c,0,0,16,gold);dot(c,4,-2,10,white)
   box(c,-65+age%19,-16+6*sin(age*.25),8,8,orange)
   break
  case 'Rivet':{
   const slug=type==='slug'
   // Distinguish the short copper turret rounds from the central burst.
   if(slug)c.scale(.71,.71)
   path(c,[-49,-9,-19,-12,-12,0,-24,8,-49,5,-36,-1],gold)
   path(c,[-28,-14,7,-14,18,-4,18,4,7,14,-28,14],ink)
   path(c,[-23,-9,5,-9,13,0,5,9,-23,9],slug?orange:silver)
   box(c,-18,-9,7,18,slug?red:blue);box(c,-5,-9,10,5,white)
   break
  }
  case 'Scope':{
   // Banking preserves the bonus. Longer shots pull a hotter, longer core.
   const d=min(m.travel||0,410),len=38+.33*d
   path(c,[-len,0,-6,-12,17,0,-6,12],ink)
   path(c,[-len+9,0,-6,-8,11,0,-6,8],d>300?gold:mint)
   path(c,[-len*.6,0,-5,-4,8,0,-5,4],white)
   if(d>220)for(const j of [-1,1])path(c,[-len*.7,j*20,-34,j*9,-59,j*10],d>300?orange:green)
   break
  }
  case 'Pixel':{
   // Every pulse is the next color in the burst, with an unscaled highlight.
   const color=rgb[Math.round((r-14)/3)%3]||cyan
   c.rotate(-angle+age*.022)
   const bevel=min(10,r*.29)
   path(c,[-r,-r,r,-r,r+bevel,-r+bevel,r+bevel,r+bevel,-r+bevel,r+bevel,-r,r],ink)
   box(c,4-r,4-r,2*r-8,2*r-8,color)
   if(r>22)path(c,[-r+7,r,r,r,r,-r+7],violet,4)
   box(c,5-r,5-r,r*.66,5,white);box(c,5-r,5-r,5,r*.5,white)
   break
  }
  case 'Dealer':{
   const ace=m.d>5
   c.rotate(age*.057*(m.id%2?1:-1))
   // Brief narrow profile when the side cards tumble around their long axes.
   if(!ace)c.scale(.36+.64*abs(cos(age*.079)),1)
   box(c,-20,-26,40,52,ink);box(c,-16,-22,32,44,white)
   if(ace){
    box(c,-16,-22,32,5,gold);box(c,-16,17,32,5,gold)
   }
   if(ace){
    path(c,[0,-3,-6,-9,-11,-4,-10,2,0,12,10,2,11,-4,6,-9],red)
    box(c,-13,-18,6,6,red);box(c,7,12,6,6,red)
   }else{
    path(c,[0,-11,11,0,0,11,-11,0],ink)
    if(m.banks>0){box(c,-13,-18,6,6,ink);box(c,7,12,6,6,ink)}
   }
   break
  }
  case 'Inky':
   for(let j=0;j<3;j++){
    const u=(age/26+j/3)%1
    dot(c,-20-62*u,14*sin(u*7+j),9-5*u,j%2?purple:ink)
   }
   // A flexible ink tail narrows back towards the pen.
   path(c,[-60,8*sin(age*.3),-21,-10,-11,-17,6,-17,18,0,6,17,-11,17,-25,8],ink)
   path(c,[-34,0,-9,-12,4,-11,11,0,4,11,-9,12],violet)
   box(c,-5,-11,10,5,pink)
   break
  case 'Grove':
   // The lead arrow carries the wire. Show it paying out before the bank.
   if(m.pin&&m.banks>0){
    const dx=m.pin.x-x,dy=m.pin.y-y
    path(c,[-71,0,dx*cos(angle)+dy*sin(angle),dy*cos(angle)-dx*sin(angle)],green,4)
   }
   box(c,-81,-5,80,10,ink);box(c,-75,-3,67,5,gold)
   for(const j of [-1,1]){
    const y=j*(17+4*sin(age*.23))
    path(c,[-45,0,-63,y,-92,y,-80,0],m.pin?green:lime)
    path(c,[-51,0,-84,y*.75],m.pin?lime:green,4)
   }
   path(c,[-24,-15,15,0,-24,15,-13,0],ink)
   path(c,[-17,-9,6,0,-17,9,-9,0],m.pin?gold:white)
   break
  case 'Brine':
   if(home)for(const j of [-1,1]){
    const crest=53+8*sin(age*.25)
    path(c,[3,j*4,-74,j*crest,-159,j*51,-96,j*41],cyan)
    path(c,[-4,j*11,-75,j*(crest-2),-93,j*51],gold)
    const u=(age%24)/24
    dot(c,-83-63*u,j*(crest+21*u),10-6*u,cyan)
   }
   break
  case 'Anchor':
   if(age<21)for(const j of [-1,1])path(c,[-122,j*48,-41,j*33,-27,j*42],cyan)
   break
  case 'Bobber':{
   const color=m.d>11?gold:silver
   arc(c,-5,0,18,-PI*.6,PI*.75,15,ink)
   arc(c,-5,0,18,-PI*.6,PI*.75,6,color)
   path(c,[-25,8,-21,24,-5,14],ink);path(c,[-20,13,-18,20,-12,16],color)
   // The line guide changes color as tension reverses. Long casts have a
   // gold hook with a second barb.
   if(m.d>11)path(c,[11,3,26,-9,18,12],gold)
   dot(c,-25,-17,14,ink);dot(c,-25,-17,10,home?cyan:red)
   box(c,-32,-22,14,5,white)
   break
  }
  }
 })
 return id!=='Anchor'&&id!=='Brine'
}
