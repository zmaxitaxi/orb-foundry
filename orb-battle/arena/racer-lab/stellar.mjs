// These layers read elapsed simulation time and charge, never the wall clock.
// Effects are clipped inside the revealed chamber, including during camera zoom.
const sun={'purple-sun':'Purple','blue-sun':'Blue','phase-two-sun':'PhaseTwo'}
const ids=new Set([...Object.keys(sun),'time-bomb','antimatter-bomb','meteor','reactor','black-hole'])
const {cos,sin,PI}=Math, tau=2*PI,sat=n=>Math.max(0,Math.min(n,1))
function begin(c,p,b,z){
 if(!ids.has(p.raceOrbId)||p.raceLayerIndex>=4||!(z>0)||p.raceFinishExploded||p.raceCageActive)return
 const h=b.height*(.25+.1425*p.raceLayerIndex)
 c.save();c.beginPath();c.rect(b.x+4,b.y+4,b.width-8,h-6);c.clip()
 c.lineCap='round';c.lineJoin='round'
 return b.y+h
}
function pen(c,col,w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function line(c,col,w,...v){
 c.beginPath();for(let j=0;j<v.length;j+=2)c.lineTo(v[j],v[j+1]);pen(c,col,w)
}
function disk(c,x,y,r,col){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill()}
function arc(c,x,y,r,a,b,col,w){c.beginPath();c.arc(x,y,r,a,b);pen(c,col,w)}
function glow(c,x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,col+'cc');g.addColorStop(.48,col+'55');g.addColorStop(1,col+'00')
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
export function sky(c,p,d,x,y,z,t,b){
 const base=begin(c,p,b,z);if(!base)return
 const id=p.raceOrbId
 if(sun[id]){
  const k='race'+sun[id]+'Sun',heat=sat(1-(p[k+'NextReadyAt']-t)/5)
  if(!p[k+'Active']&&heat>.24){
   c.globalAlpha=heat**2
   glow(c,x,y,z*(1.7+heat),id==='purple-sun'?'#bd41ff':id==='blue-sun'?'#16c9fc':'#ff6f14')
  }
 }else if(id==='meteor'){
  const f=sat((p.raceMeteorAbilityProgress-72)/28)
  if(f>0&&!p.raceMeteorGiantProjectiles.length){
   const g=c.createLinearGradient(0,b.y,0,base)
   g.addColorStop(0,'#ff5823');g.addColorStop(1,'#ffa33300')
   c.globalAlpha=.62*f*f;c.fillStyle=g;c.fillRect(b.x,b.y,b.width,base-b.y)
  }
 }else if(id==='reactor'){
  c.globalAlpha=sat(p.raceReactorCharge/100)**2;glow(c,x,y,3.6*z,'#11bdff')
 }else if(id==='time-bomb'&&p.raceTimeBombFreezeUntil>t){
  // A stationary midnight dial appears only through the active freeze.
  const left=p.raceTimeBombFreezeUntil-t,fade=sat((5-left)*3)*sat(left*2.6)
  const cx=b.x+b.width*.5,cy=(base+b.y)*.5,r=(base-b.y)*.44
  c.globalAlpha=fade
  const g=c.createRadialGradient(cx,cy,0,cx,cy,b.width*.61)
  g.addColorStop(0,'#f3fbff');g.addColorStop(1,'#88beda')
  c.fillStyle=g;c.fillRect(b.x,b.y,b.width,base-b.y)
  c.translate(cx,cy);c.globalAlpha=.48*fade
  arc(c,0,0,r,0,tau,'#658eaa',3)
  line(c,'#6592b5',6,0,0,0,-r*.77)
  disk(c,0,0,7,'#628eac')
  for(let i=0;i<12;i++){
   line(c,'#436d97',i%3?3:6,0,-r*.94,0,-r*(i%3?.86:.79))
   c.rotate(tau/12)
  }
 }else if(id==='time-bomb'){
  // The two bombs can go fifteen seconds without changing a wall.
  // Let the second hand and the unfilled arc carry the countdown.
  const f=sat(p.raceTimeBombCycleElapsed/15),a=f*tau-PI/2
  const cx=b.x+b.width/2,cy=(base+b.y)/2,r=Math.min((base-b.y)*.42,b.width*.21)
  c.globalAlpha=sat(f*3)*.9
  c.fillStyle=f>.8?'#ffd5bc':'#ffedc8';c.fillRect(b.x,b.y,b.width,base-b.y)
  c.globalAlpha=.54*sat(f*6)
  arc(c,cx,cy,r,0,tau,'#a47645',3)
  arc(c,cx,cy,r,-PI/2,a,f>.8?'#dd4225':'#ef970d',9)
  for(let i=0;i<12;i++){
   const v=i*PI/6
   line(c,'#815427',4,cx+r*.89*cos(v),cy+r*.89*sin(v),cx+r*.72*cos(v),cy+r*.72*sin(v))
  }
  line(c,'#6c3a13',5,cx,cy-r*.55,cx,cy,cx+r*.84*cos(a),cy+r*.84*sin(a))
  disk(c,cx,cy,6,'#83400b')
 }else if(id==='antimatter-bomb'){
  const f=sat(p.raceAntimatterCountdownElapsed/p.raceAntimatterCooldownSeconds)
  if(!p.raceTimeBombFreezeActive&&f>.05){
   c.globalAlpha=sat((f-.05)*1.2)**1.4
   const g=c.createLinearGradient(b.x,b.y,b.x+b.width,base)
   g.addColorStop(0,'#22115d');g.addColorStop(.55,'#150e2b');g.addColorStop(1,'#790e43')
   c.fillStyle=g;c.fillRect(b.x,b.y,b.width,base-b.y)
   for(let j=0;j<14;j++){
    const k=(j*.618+f*(3+f*6))%1,theta=j*2.4+k*1.6
    const dist=z*(2+(1-k)**2*9)
    line(c,j%2?'#ff779b':'#8ea6ff',3,x+cos(theta)*dist,y+sin(theta)*dist*.54,x+cos(theta+.08)*dist*.92,y+sin(theta+.08)*dist*.5)
   }
  }
 }
 c.restore()
}
function corona(c,p,x,y,z,t,b,id){
 const key='race'+sun[id]+'Sun',level=sat((p[key+'PowerLevel']-1)/3)
 if(!p[key+'Active'])return
 if(id==='purple-sun'){
  // An eclipsed rim carries a series of plasma strands behind the white core.
  const r=z*(1.21+level*.14)
  arc(c,x,y,r,0,tau,'#2d063b99',z*.21)
  for(let j=0;j<4;j++){
   const a=j*PI/2-t*.96,f=.5+.5*sin(4*t+1.7*j)
   arc(c,x,y,r+f*6,a,a+.42+f*.83,'#ff83ff',3+2*level)
   arc(c,x,y,r+f*6,a,a+.23,'#fff',3)
  }
  disk(c,x,y,z*(.59+level*.14),'#fffbff')
 }else if(id==='blue-sun'){
  // A fork leaps between adjacent live beam paths, not to an invented hit.
  const lasers=p.raceBlueSunLasers||[]
  if(lasers.length<2)return
  const n=Math.floor(t*4),phase=(t*4)%1
  const a=lasers[n%lasers.length],q=lasers[(n+1)%lasers.length]
  const X=b.x+a.endX*b.width,Y=b.y+a.endY*b.height
  const xx=b.x+q.endX*b.width,yy=b.y+q.endY*b.height
  c.globalAlpha=sin(PI*phase)*(.62+.38*level)
  c.beginPath();c.moveTo(X,Y)
  for(let i=1;i<11;i++){
   const u=i/11,A=sin(i*8+n)*sin(PI*u)
   c.lineTo(X+(xx-X)*u+11*A,Y+(yy-Y)*u+17*A-20*sin(PI*u))
  }
  c.lineTo(xx,yy);pen(c,'#248aff99',8);pen(c,'#c6ffff',2.8)
 }else{
  // Prominences rise from two points on the surface and curl back down.
  c.translate(x,y);c.scale(z,z);c.rotate(t*.67)
  for(let i=0;i<3;i++){
   c.rotate(tau/3)
   const a=(t*.88+i/3)%1,f=sin(a*PI),h=1+f*(1.3+level*.85)
   c.globalAlpha=f
   c.beginPath();c.moveTo(.93,-.35);c.bezierCurveTo(h+.34,-1.8*f,h+.41,1.42*f,.93,.35)
   pen(c,'#ff541c99',.24);pen(c,'#ffdc68',.076)
  }
 }
}
function lens(c,p,x,y,z,t,b,base){
 if(!p.raceBlackHoleActive)return
 const f=sat((p.raceBlackHoleScale-6.4)/1.15),r=z*(3.1+.65*f)
 for(const side of [-1,1]){
  const edge=b.x+b.width*(side===1?1:0)-side*7
  for(let i=0;i<3;i++){
   const shift=side*(i*6+18+f*29)
   c.beginPath();c.moveTo(edge,b.y)
   c.bezierCurveTo(edge,y-30,edge-shift,y-22,edge-shift,y)
   c.bezierCurveTo(edge-shift,y+22,edge,y+30,edge,base)
   pen(c,i===0?'#d9baff':'#b078fc77',3-i*.5)
  }
 }
 c.translate(x,y);c.rotate(-.32)
 for(let i=0;i<6;i++){
  const a=t*(2+i*.13)+i*2.35
  c.beginPath();c.ellipse(0,0,r+i*4,1.02*z+i*2,0,a,a+.7+i*.09)
  pen(c,i%2?'#fdbfff':'#9755ff',i%2?2:4)
 }
}
export function stellar(c,p,d,x,y,z,t,b,e){
 const base=begin(c,p,b,z);if(!base)return
 const id=p.raceOrbId
 if(sun[id])corona(c,p,x,y,z,t,b,id)
 else if(id==='black-hole')lens(c,p,x,y,z,t,b,base)
 else if(id==='meteor'){
  for(const q of p.raceMeteorGiantProjectiles){
   const X=b.x+b.width*q.x,Y=b.y+b.height*(q.y<.25?q.y:.25+.75*(q.y-.25))
   const heat=sat(1-Math.abs(Y-base)/(z*4))
   if(heat){
    c.globalAlpha=heat
    glow(c,X,base,4*z,'#ff8420')
    line(c,'#fff6a2',6,X-heat*100,base-6,X+heat*100,base-6)
   }
  }
  for(const fx of p.raceBounceEffects||[])if(fx.meteor&&fx.age<.44){
   const u=fx.age/.44,X=b.x+fx.x*b.width,Y=b.y+fx.y*b.height
   c.globalAlpha=(1-u)**2
   c.beginPath();c.ellipse(X,Y,8+440*u,5+74*u,0,PI,tau)
   pen(c,'#fa541b',13);pen(c,'#fff5af',5)
  }
 }else if(id==='reactor'){
  const f=sat(p.raceReactorCharge/100),burst=p.raceReactorEffects?.at(-1)
  for(let i=0;i<3;i++){
   const open=sat(f*4-i-1)
   if(!open)continue
   const a=i*tau/3+t*2.4
   arc(c,x,y,z*(1.17+.42*open),a,a+1.74,'#154f98',6)
   arc(c,x,y,z*(1.17+.42*open),a,a+1.44,'#65faff',3)
  }
  if(burst?.age<.38){
   const u=burst.age/.38,X=b.x+b.width*burst.x
   c.globalAlpha=(1-u)**2
   for(let s of [-1,1]){
    const k=X+s*b.width*u*.71
    line(c,'#13adff',14,X,base-10,k,base-10,k+s*36,base-46)
    line(c,'#ecfeff',5,X,base-10,k,base-10,k+s*36,base-46)
   }
  }
 }else if(id==='time-bomb'){
  const left=p.raceTimeBombFreezeUntil-t
  if(left>0){
   const f=sat(left*2)*sat((5-left)*3)
   c.globalAlpha=f*.77
   for(let i=0;i<4;i++){
    const X=b.x+(i%2?b.width:0),Y=i<2?b.y:base,s=i%2?-1:1,v=i<2?1:-1
    const reach=(1+.15*sin(i*3))*f
    line(c,'#65d9ff',4,X,Y,X+41*s*reach,Y+30*v*reach,X+67*s*reach,Y+26*v*reach,X+130*s*reach,Y+68*v*reach)
    line(c,'#eaffff',3,X+67*s*reach,Y+26*v*reach,X+112*s*reach,Y+21*v*reach)
   }
  }
 }else if(id==='antimatter-bomb'){
  const elapsed=p.raceAntimatterCountdownElapsed,f=sat(elapsed/p.raceAntimatterCooldownSeconds)
  const a=t*2.9+f**4*tau,r=z*(1.71+.63*sin(PI*f)-.32*f**12)
  if(p.raceAntimatterDetonationCount&&elapsed<.32){
   const u=elapsed/.32
   c.globalAlpha=.59*(1-u)**2;c.globalCompositeOperation='difference'
   c.fillStyle='#ffffff';c.fillRect(b.x,b.y,b.width,base-b.y)
   c.globalCompositeOperation='source-over';c.globalAlpha=(1-u)**2
   arc(c,x,y,z+u*230,0,tau,'#ec37ad',9)
  }else for(let i=0;i<2;i++){
   const q=a+i*PI*(1-f**12),hue=i?'#fa1b63':'#5252fb',X=x+cos(q)*r,Y=y+sin(q)*r
   arc(c,x,y,r,q-.27-f*.86,q,hue+'90',4)
   disk(c,X,Y,7+f*3,hue);disk(c,X,Y,3,'#fff')
  }
 }
 c.restore()
}
