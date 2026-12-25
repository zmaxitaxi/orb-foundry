// Local, deterministic animation. Phase age is sampled from the renderer,
// never from a wall clock. No simulation RNG or full-lane tint.
const {sin,cos,max,min,PI}=Math,T=2*PI
const sat=n=>max(0,min(n,1)),smooth=n=>sat(n)**2*(3-2*sat(n))
const identity={
 speed:['#1957ff','#03edff'], orbital:['#0150cb','#15fcd2'],
 vampire:['#a70441','#ff3988'], breaker:['#ac0d39','#ff722a'],
 commander:['#182aab','#25ceff'], bouncer:['#b30072','#ff53c4'],
 grower:['#02985c','#c4ff15'], duplicator:['#631bb2','#ff53f0'],sawblade:['#cb3000','#ff9515']
}
function palette(id,level){
 const [edge,light]=identity[id]
 return level===1?[edge,light,'#f5ffff']:[id==='vampire'||id==='breaker'?'#d11b2e':'#ef5007','#ffc400','#fffee0']
}
function fill(c,col,line,w){
 c.fillStyle=col;c.fill()
 if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke()}
}
function glow(c,x,y,r,col,alpha){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,col);g.addColorStop(.45,col+'c9');g.addColorStop(1,col+'00')
 c.save();c.globalAlpha*=alpha;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
}
function ray(c,x,y,a,l,w,f){
 c.save();c.translate(x,y);c.rotate(a)
 c.beginPath();c.moveTo(-.18*l,0);c.lineTo(0,-w);c.lineTo(l,0);c.lineTo(.05*l,w);c.closePath();fill(c,f);c.restore()
}
// Nested scalloped flame envelopes with a taller windward tip. Teeth travel
// up the sides rather than blinking, and flow back past the rim.
function flame(c,z,clock,amount,palette,final){
 const [edge,light,hot]=palette
 const tall=final?1.62:1.22
 for(const [scale,col] of [[1,edge],[.85,light],[.6,hot]]){
  const r=z*(1+scale*amount*.44)
  c.beginPath()
  const n=16
  for(let i=0;i<=n;i++){
   const a=i*T/n,up=(1-sin(a))*.5
   const f=.5+.5*sin(clock+3*a+.85*sin(clock*.64+5*a))
   const peak=amount*z*scale*(.34+.48*f+tall*up**4*(.55+.63*f))
   const x=cos(a)*(r+peak*.58),y=sin(a)*(r+peak*.7)-.52*peak*up
   if(!i)c.moveTo(x,y)
   else{
    const m=a-PI/n
    c.quadraticCurveTo(cos(m)*r*.76,sin(m)*r*.76-peak*.18*up,x,y)
   }
  }
  c.closePath();fill(c,col)
 }
}
function bolt(c,x,y,angle,length,k,col){
 c.save();c.translate(x,y);c.rotate(angle)
 c.beginPath();c.moveTo(0,0)
 for(let i=1;i<7;i++){
  const offset=sin(i*15.1+k)*length*(i===6?.02:.12)
  c.lineTo(i*length/6,offset)
 }
 c.lineWidth=8;c.strokeStyle=col;c.stroke()
 c.lineWidth=3;c.strokeStyle='white';c.stroke()
 c.restore()
}
export function charge(c,x,y,z,b,h,s,t,id){
 const {age:u,level}=s
 if(!level||u>1.48)return
 const final=level===2,colors=palette(id,level),[edge,light,hot]=colors
 const r=min(z,58),strength=final?1.26:1
 c.save();c.beginPath();c.rect(b.x+6,b.y+6,b.width-12,h-12);c.clip()
 c.lineJoin='round';c.lineCap='round'
 if(u<.195){
  const q=smooth(u/.195)
  glow(c,x,y,z+2.25*r,light,.35+.56*q)
  for(let j=0;j<13;j++){
   const a=j*T/13+q*.43,dist=z+(1-q)*r*(2.5+1.2*sin(45*j))
   ray(c,x+dist*cos(a),y+dist*sin(a),a,r*(1.2-.9*q),5+q*2,edge)
  }
  c.beginPath();c.arc(x,y,z+(1-q)*r*1.3,0,T)
  c.strokeStyle=light;c.lineWidth=4+q*8;c.stroke()
 }
 if(u>=.167){
  if(!s.impact)s.impact={x,y}

  const v=sat((u-.167)/.66),flash=1-smooth(v/.52)
  const fx=s.impact.x,fy=s.impact.y
  const R=z+r*(final?6.9:5.25)*(1-(1-v)**3)
  if(v<1){
   // Anchor the shockwave to the impact site, with the flame following
   // the live actor through bounces. Each fragment has its own trajectory.
   c.save();c.translate(fx,fy)
   c.globalAlpha=1-smooth(v)
   glow(c,0,0,R*1.08,light,.8*flash)
   const count=final?22:16
   for(let j=0;j<count;j++){
    const a=j*T/count+.04*sin(23*j),l=R*(.75+.21*sin(j*17.23))
    const at=l*(.36+.6*v)
    const span=l*(1-v)*(.82+.31*sin(67*j))
    const px=at*cos(a),py=at*sin(a)+v*v*55
    ray(c,px,py,a,span,max(1,span*.14),edge)
    ray(c,px,py,a,span*.92,max(.9,span*.1),light)
    ray(c,px,py,a,span*.7,max(.8,span*.053),hot)
   }
   c.scale(1,.74)
   for(const [m,w,col] of [[1,17,edge],[.985,10,light],[.965,5,hot]]){
    c.beginPath();c.arc(0,0,R*m,0,T)
    c.strokeStyle=col;c.lineWidth=w*(1-v);c.stroke()
   }
   c.restore()
  }
  const power=(.8+.26*flash)*(1-smooth((u-.59)/.89))
  c.save();c.translate(x,y)
  c.globalAlpha=min(1,power*1.88)
  glow(c,0,-.55*r,z+strength*r*2.6,light,.74)
  const radius=min(z,64)
  flame(c,radius,17*t,power*strength*min(1.6,z/radius),colors,final)
  if(u<.84)for(let j=0;j<(final?5:3);j++){
   const a=T*j/(final?5:3)+u*2
   bolt(c,z*cos(a),z*sin(a),a,r*power*(1.6+.54*sin(j*54+u*25)),Math.floor(u*14)+j*2.2,final?'#633eea':edge)
  }
  for(let j=0;j<15;j++){
   const life=(u*1.95+j*.618)%1
   const xx=(j%2?1:-1)*(z*(.68+.5*sin(17*j))+r*life*1.72)
   ray(c,xx,z*.28-life*r*3.5,-PI/2+.34*sin(j),r*(.11+.38*life),4*sin(life*PI),j%3?edge:light)
  }
  c.restore()
 }
 c.restore()
}
// Shards and a white rim carry the flash over the silhouette. Keep the
// center unobstructed so the change of form remains visible.
export function release(c,x,y,z,s,t,id){
 const age=s.age
 if(!s.level||age<.16||age>.66||!s.impact)return
 const u=sat((age-.16)/.5),f=1-u
 const [edge,light,hot]=palette(id,s.level)
 c.save();c.globalAlpha=f*f
 c.beginPath();c.arc(x,y,z*(1+.3*u),0,T)
 c.lineWidth=5+8*f;c.strokeStyle=hot;c.stroke()
 c.globalAlpha=f
 for(let j=0;j<10;j++){
  const a=j*2.39996+u*.43
  const d=z+u*min(z,52)*(1.4+(j%4))
  const X=s.impact.x+cos(a)*d,Y=s.impact.y+sin(a)*d+110*u*u
  const l=(8+(j%4)*3)*(1-u)
  ray(c,X,Y,a+u*4,l,l*.43,edge);ray(c,X,Y,a+u*4,l*.7,l*.24,light)
 }
 c.restore()
}
