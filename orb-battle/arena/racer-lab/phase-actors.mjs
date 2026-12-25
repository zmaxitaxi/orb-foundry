// Draw at the actual drone / parent positions. Weapons and their impacts
// continue to be drawn from live projectile data in the original renderer.
const navy='#0a1534',gold='#ffbe22',white='#fffbea',blue='#39ddff'
const {sin,PI,max,min}=Math
function paint(c,color,edge,w){
 c.fillStyle=color;c.fill()
 if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
}
function path(c,color,points,edge=navy,w=.08){
 c.beginPath();c.moveTo(points[0],points[1])
 for(let j=2;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
 c.closePath();paint(c,color,edge,w)
}
function dot(c,x,y,r,color,edge,w=.08){
 c.beginPath();c.arc(x,y,r,0,2*PI);paint(c,color,edge,w)
}
function place(c,x,y,s){
 c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round'
}
function jet(c,x,y,r,t){
 place(c,x,y,r)
 const len=1.75+.44*sin(t*51)
 path(c,'#0d6cff',[-.63,0,0,len,.63,0],null)
 path(c,'#88fdff',[-.42,0,0,.77*len,.42,0],null)
 path(c,white,[-.25,0,0,.46*len,.25,0],null)
 c.restore()
}
export function fleet(c,p,i,pos,tilt,b,t,z){
 const {second:a,third:d}=p.visualStage
 const r=z*(.7+.17*a+.11*d),space=r*(1.21+.43*a+.35*d)
 const floor=b.y+b.height*(.25+.1425*min(4,p.raceLayerIndex))
 const x=b.x+max(space,min(b.width-space,b.width*pos.x))
 const y=max(b.y+r*1.1,min(floor-r*1.02,b.y+b.height*pos.y))
 const trim=i?'#f62c38':'#047aff',armor=d>.5?gold:'#d1e6ff'
 const since=i?4-p.raceCommanderMissileCooldown:2-p.raceCommanderBombCooldown
 const recoil=max(0,1-since/.18)
 place(c,x,y-recoil*r*.16,r);c.rotate(tilt*.65)
 for(const side of [-1,1]){
  c.save();c.scale(side,1)
  const reach=1.12+a*.44+d*.31
  path(c,armor,[.08,-.32,reach,-.49-a*.28-d*.22,reach-.16,.04-d*.25,.25,.38],navy,.103)
  if(a>.1)path(c,trim,[.44,-.12,reach-.15,-.4-a*.2,reach-.22,-.16-d*.18,.44,.13],null)
  if(d>.1)path(c,'#ffa210',[.34,-.39,.37,-1.05*d,.84,-.48,.81,.06])
  c.translate(.84+.23*a+.22*d,.01-.12*d)
  jet(c,0,.14,.25+.14*a+.08*d,t+side)
  path(c,navy,[-.23,-.43,.23,-.55,.24,.16,-.23,.16])
  path(c,blue,[-.16,.02,.15,.02,.16,.14,-.15,.14],null)
  c.restore()
 }
 path(c,armor,[-.51,-.1,-.26,-.61-.35*a,.26,-.61-.35*a,.51,-.1,.36,.43,0,.69+.26*a,-.36,.43],navy,.11)
 dot(c,0,0,.36,trim,navy,.09);dot(c,-.1,-.12,.117,'#fff')
 if(recoil>0)dot(c,0,.72+.26*a,.43*recoil,'#fffda0','#ff8517')
 c.restore()
}
export function admiral(c,p,x,y,z,t){
 const {second:a,third:d}=p.visualStage
 place(c,x,y,z)
 if(a>0)for(const side of [-1,1]){
  c.save();c.scale(side,1);c.translate(.66,0)
  c.rotate(-.09+.09*sin(12*t)*d);c.scale(a,a)
  jet(c,.35,.5,.38+.19*d,t)
  for(let j=2;j>=0;j--){
   const h=-.49+.43*j
   const span=1.05+d*(1.03-.25*j)-j*.17
   path(c,d>.5?(j===1?'#ff9b15':gold):'#81cbff',
    [0,h+.12,span,h-.38-d*.42,span-.27,h+.17,.15,h+.62],navy,.094)
   path(c,white,[.02,h+.16,span-.08,h-.29-d*.42,.49,h+.16],null)
  }
  c.restore()
 }
 dot(c,0,0,.96,'#1d3369',navy,.1)
 dot(c,0,-.11,.85,'#4477d7')
 if(a<1)path(c,gold,[-.56,0,0,-.41,.56,0,.56,.36,0,-.03,-.56,.36])
 if(a>0){
  place(c,0,0,a)
  path(c,navy,[-.94,-.33,.94,-.33,.83,.25,0,.47,-.83,.25])
  for(const side of [-1,1]){
   c.save();c.scale(side,1)
   path(c,d>.5?white:blue,[.12,.045,.72,-.12,.55,.16,.12,.23],null)
   path(c,d>.5?gold:'#c6edff',[.77,-.34,1.08,-.27,1.02,.42,.62,.7,.79,.12])
   c.restore()
  }
  path(c,gold,[-.44,.63,0,.4,.44,.63,0,.86])
  if(d>0){
   place(c,0,-.35,d)
   path(c,'#192b57',[-.92,-.1,-1.21,-.77,0,-1.3,1.21,-.77,.92,-.1])
   path(c,gold,[-1.16,-.72,0,-1.23,1.16,-.72,1.08,-.56,0,-1.01,-1.08,-.56],null)
   path(c,navy,[-1.05,-.21,1.05,-.21,.72,.24,-.72,.24])
   path(c,gold,[-.95,-.23,.95,-.23,.85,-.04,-.85,-.04],null)
   path(c,gold,[0,-.99,.13,-.68,.47,-.66,.2,-.45,.29,-.12,0,-.32,-.29,-.12,-.2,-.45,-.47,-.66,-.13,-.68],null)
   c.restore()
  }else{
   path(c,'#83cbff',[-.97,-.27,-.66,-.91,0,-1.12,.66,-.91,.97,-.27,0,-.08])
   path(c,'#116dd5',[-.23,-.97,.23,-.97,.18,-.19,-.18,-.19],null)
  }
  c.restore()
 }
 c.restore()
}
export function broodChamber(c,p,fill){
 const n=p.visualStage.level+1
 const slots=[null,[[0,0]],[[-.38,0],[.38,0]],[[0,-.39],[-.36,.25],[.36,.25]]][n]
 dot(c,0,0,n===1?.68:.82,'#700439',n===3?gold:'#ff98bc',.095)
 for(const [x,y] of slots){
  const r=n===1?.58:.325
  dot(c,x,y,r,'#3d0b32','#ff9bb7',.06)
  const size=r*(.4+.6*fill*fill*(3-2*fill))
  dot(c,x,y,size,'#ff861f')
  dot(c,x,y-size*.15,size*.81,'#ffdf31')
  dot(c,x-size*.22,y-size*.4,size*.3,white)
 }
}

// Duplicator's mother cell divides twice within one continuous membrane.
// The actual roaming copies keep the existing single-cell drawing.
export function mother(c,s){
 const {second:a,third:d,age}=s
 if(!a){
  dot(c,0,0,.98,'#ad168e',navy,.09)
  dot(c,0,0,.51,'#f9deff','#6e075d',.06)
  dot(c,-.1,-.14,.2,white)
  return
 }
 c.save();c.rotate(age*.92)
 const gap=.64*a+.09*d+.05*Math.sin(age*8)
 for(const pass of [0,1,2])for(const side of [-1,1]){
  for(const j of d>0?[-1,1]:[0]){
   const x=gap*side,y=d*.67*j
   if(!pass)dot(c,x,y,.83-.1*d,navy)
   if(pass===1)dot(c,x,y,.74-.1*d,d>.55?'#f81cd4':'#970aab')
   if(pass===2){
    dot(c,x,y,.5-.07*d,'#ffccfc','#6d064a',.064)
    dot(c,x,y,.27,d>.5?'#bb008e':'#ff36bc')
    dot(c,x-.12,y-.15,.136,'#fff')
   }
  }
 }
 if(d>0)path(c,white,[0,-.6*d,.18,-.17,.6*d,0,.18,.17,0,.6*d,-.18,.17,-.6*d,0,-.18,-.17],'#ffad00',.09)
 c.restore()
}
// Lighter, silver projectiles stay unchanged. Only the parent heats up.
export function turbine(c,s,t){
 const {second:a,third:d}=s
 if(!a)return
 c.save();c.globalAlpha=a;c.rotate(t*(3.5+1.55*d))
 const rim=d>.5?'#f33508':'#ffa91c'
 for(let j=0;j<8;j++){
  c.rotate(PI/4)
  const length=1.03+.28*a+.43*d
  path(c,rim,[-.48,-.76,.58,-length,.31,-.79,.11,-.54])
  path(c,white,[-.33,-.8,.48,-length+.12,.04,-.8],null)
 }
 dot(c,0,0,.92,navy);dot(c,0,0,.77,rim)
 for(let j=0;j<3;j++){
  c.rotate(2*PI/3)
  path(c,navy,[-.45,-.48,.17,-.71,-.09,-.31],null)
 }
 dot(c,0,0,.41+d*.09,d>.4?'#fffddd':'#80604b',navy,.09)
 if(d>.4)dot(c,0,0,.22,'#ffbc0b')
 c.restore()
}
