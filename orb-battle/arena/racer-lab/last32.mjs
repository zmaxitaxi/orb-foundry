const tau=Math.PI*2,cap=x=>Math.max(0,Math.min(1,x)),ink='#171428'
function stroke(c,color,w,...pts){
 c.beginPath();c.moveTo(...pts[0]);for(const q of pts.slice(1))c.lineTo(...q)
 c.lineWidth=w;c.strokeStyle=color;c.stroke()
}
function dot(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function arc(c,d,a,b,w,col){c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.arc(0,0,d,a,b);c.stroke()}
function fan(c,n,f){c.save();for(let i=0;i<n;i++){f(i);c.rotate(tau/n)}c.restore()}
export const notes={
 bouncer:'A little spring recoils as each mini launches.',
 'blue-sun':'Blue currents fork and converge along the live laser paths.',
 'purple-sun':'Eight rotating beams light up the chamber and spark at the walls.',
 'phase-three-sun':'Gold rays carry travelling white pulses across a solar eclipse.',
 'phase-two-sun':'Ember jets leave a burning edge on the affected layer.',
 snake:'A forked tongue follows the head as new segments grow.',
 vampire:'A crimson droplet rises into the fangs on a steal.',
 cubed:'A wire cube turns a quarter face with each hit.',
 double:'The two halves kick apart on impact.',
 tripler:'Three short dashes unfold around the rim.',
 turret:'A radar sweep locks onto a shot as it fires.',
 leech:'A siphon draws three beads from the wall.',
 crusher:'Two heavy pressure plates stamp the contact point.',
 berserker:'Twin slashes fill with rage and flare on the swing.',
 reactor:'The three vanes accelerate with charge, then vent.',
 parasite:'New spores bud from the rim and detach.',
 draftmaster:'The blade leaves a short arc on its actual swing.',
 needle:'A fine thread follows the piercing point.',
 multiplier:'Multiplier teeth advance around the rim on contact.',
 sniper:'A directional muzzle flash follows the barrel.',
 snowball:'Small ice crystals roll with the growing ball.',
 countdown:'A fuse loses a notch each count, then bursts.',
 copycat:'An offset silhouette folds into the copied form.',
 critical:'A sharp four-point star snaps open on a critical hit.',
 '100x':'Two expanding zeroes peel off the sides on a hit.',
 grappler:'A travelling knot tightens along the hook line.',
 artists:'A short brushstroke changes pigment with the painting.',
 pancake:'Syrup or butter flicks off the turning edge.',
 tree:'Branching roots spread beneath the orb while rooted.',
 rain:'A ripple spreads where a raindrop lands.',
 hacker:'A scan line resolves into a brief result tick.',
 miner:'Stone chips jump from the active jackhammer.'
}
export function solarStyles(r){
 for(const [name,hue,deep] of [['Blue','#4aedff','#052555'],['PhaseTwo','#ff7823','#451429'],['PhaseThree','#ffd844','#27134b']]){
  const key='race'+name+'Sun'
  r['drawRace'+name+'SunLasers']=(c,p,rect,x,y,z,t)=>{
   const fire=p[key+'Active'],burn=name==='PhaseTwo'&&p.racePhaseTwoSunBurnUntil>t
   if(!fire&&!burn)return
   const top=rect.y,base=top+rect.height*(.25+.1425*Math.min(p.raceLayerIndex,4))
   c.save();c.beginPath();c.rect(rect.x,top,rect.width,base-top);c.clip()
   const f=fire?cap((5+t-p[key+'ActiveUntil'])*4):cap(p.racePhaseTwoSunBurnUntil-t)*.46
   c.globalAlpha=f
   const g=c.createLinearGradient(x,top,x,base);g.addColorStop(0,deep);g.addColorStop(.78,deep);g.addColorStop(1,hue+'9d')
   c.fillStyle=g;c.fillRect(rect.x,top,rect.width,base-top)
   if(name==='PhaseThree'){
    c.save();c.translate(x,y);c.rotate(t*.27)
    fan(c,12,()=>stroke(c,'#ffcb5842',z*.31,[z,0],[z*4,0]))
    arc(c,z*1.56,0,tau,2,hue);c.restore()
   }
   if(burn||name==='PhaseTwo'){
    for(let j=0;j<42;j++){
     const u=(j*.618+t*1.45)%1,xx=rect.x+rect.width*(j+.5)/42
     c.globalAlpha=f*(1-u);c.fillStyle=j%3?hue:'#ffda63';c.fillRect(xx,base-4-u*28,4,4+8*(1-u))
    }
    c.globalAlpha=f
   }
   if(fire)for(const [i,ray] of (p[key+'Lasers']||[]).entries()){
    const dx=rect.x+ray.endX*rect.width-x,dy=rect.y+ray.endY*rect.height-y,L=Math.hypot(dx,dy)
    if(!Number.isFinite(L))continue
    c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx))
    stroke(c,hue+'66',17,[0,0],[L,0]);stroke(c,hue,8,[0,0],[L,0]);stroke(c,'white',3,[0,0],[L,0])
    if(name==='Blue'){
     const pts=[[0,0]]
     for(let k=1;k<8;k++)pts.push([L*k/8,Math.sin(k*19+Math.floor(t*18)+i)*11])
     stroke(c,hue,2,...pts,[L,0])
    }else{
     const x0=L*((t*2.1+i*.33)%1)
     stroke(c,'#fff8ae',9,[x0,0],[Math.min(x0+21,L),0])
    }
    dot(c,L,0,9,hue);dot(c,L,0,5,'#fff');c.restore()
   }
   c.restore()
  }
 }
}
export function last32(c,p,x,y,z,t,rect,event){
 const id=p.raceOrbId,age=event?t-event.time:10,u=cap(age/.38),q=Math.sin(Math.PI*u),fade=1-u
 const ground=(rect.y+rect.height*(.25+.1425*p.raceLayerIndex)-y)/z
 const kind=event?.type||'',s=Math.sin,co=Math.cos
 c.translate(x,y);c.scale(z,z);c.lineCap='round';c.lineJoin='round'
 if(p.raceLayerIndex>=4)return
 switch(id){
 case 'bouncer':
  if(kind.endsWith('spawn')&&fade)stroke(c,'#c51e65',.105,[0,-.96],[-.3,-1.15],[.3,-1.3-q*.3],[-.22,-1.55-q*.46],[0,-1.74-q*.6]);break
 case 'snake':{
  c.scale(p.raceVx<0?-1:1,1);const l=1.03+.31*Math.max(0,s(13*t))
  dot(c,.43,-.32,.115,'#eaffcb');stroke(c,'#f43c52',.086,[.94,0],[l,0],[l+.12,-.12]);stroke(c,'#f43c52',.086,[l,0],[l+.12,.12]);break}
 case 'vampire':
  if(kind.includes('steal')&&fade){c.globalAlpha=q;dot(c,.2*s(u*tau),(.5+Math.min(ground,4)*(1-u)),.21,'#de003a')}break
 case 'cubed':{
  c.translate(0,-1.5);c.scale(.51,.51);const a=u*tau/4
  for(let i=0;i<4;i++){const b=a+i*tau/4,h=co(b),v=.4*s(b);stroke(c,'#6436c4',.115,[h,v+.6],[h,v-.6],[co(b+tau/4),.4*s(b+tau/4)-.6]);stroke(c,'#6436c4',.115,[h,v+.6],[co(b+tau/4),.4*s(b+tau/4)+.6])}break}
 case 'double':if(fade){c.globalAlpha=q;fan(c,2,()=>arc(c,1.08+.52*u,-.71,.71,.12,'#118cc4'))}break
 case 'tripler':if(fade){c.rotate(u*1.3);c.globalAlpha=q;fan(c,3,()=>stroke(c,'#da650a',.15,[1.08,0],[1.16+q*.58,0]))}break
 case 'turret':c.rotate(kind.includes('fire')?u*3:t*3);arc(c,.58,-1.2,0,.09,'#fff');stroke(c,ink,.11,[0,0],[.65,0]);break
 case 'leech':if(fade){for(let i=0;i<3;i++){let v=(u+i/3)%1;dot(c,.16*s(v*tau),.63+Math.min(3,ground)*(1-v),.1+v*.048,'#57d278')}}break
 case 'crusher':if(kind.includes('impact')&&fade){c.globalAlpha=fade;for(let j of [-1,1])stroke(c,ink,.17,[j*(.6+u),ground-.08],[j*(1.6+u),ground-.08],[j*(1.81+u),ground-.35])}break
 case 'berserker':for(let j of [-1,1]){let h=p.raceBerserkerRageActive?1:cap(p.raceBerserkerRage/100);stroke(c,'#5c0808',.17,[j*.72,-.32],[j*.18,.04]);stroke(c,'#ffdb68',.13,[j*.72,-.32],[j*(.72-.54*h),-.32+.36*h])}break
 case 'reactor':{const n=cap(p.raceReactorCharge/100);c.rotate(t*1.7+n*3);fan(c,3,()=>arc(c,.54,-.56,.56,.35,n>.75?'#ffe744':'#133a82'));if(kind.includes('explosion')&&fade){c.globalAlpha=fade;fan(c,3,()=>arc(c,1+3*u,-.46,.46,.2,'#36baf4'))}break}
 case 'parasite':if(kind.includes('spawn')&&fade){c.rotate(t*3);fan(c,3,()=>dot(c,.91+u*.8,0,.24*fade,'#945525'))}break
 case 'draftmaster':if(p.raceDraftSwordSwingUntil>t){c.translate(.9,.23);arc(c,1.64,-.8,1.54,.14,'#3776c3a8')}break
 case 'needle':if(kind.includes('pierce')&&fade){c.globalAlpha=fade;stroke(c,'#424e69',.064,[-.38,.38],[-.68,1+u],[-.34,1.6+u],[-.46,2.5+u])}break
 case 'multiplier':c.rotate(u*.785);fan(c,4,()=>arc(c,.74,0,.23+q*.33,.12,'#0a613f'));break
 case 'sniper':if(kind.includes('fire')&&age<.12){c.rotate(p.raceSniperGunAngle);c.translate(2.85,0);c.globalAlpha=1-age/.12;fan(c,4,()=>stroke(c,'#ffab12',.18,[0,0],[.61,0]))}break
 case 'snowball':c.rotate(p.raceSnowballRotation||t);fan(c,6,()=>{stroke(c,'#609bd3',.077,[0,0],[.63,0]);stroke(c,'#609bd3',.069,[.52,-.17],[.36,0],[.52,.17])});break
 case 'countdown':fan(c,5,i=>{if(i<p.raceCountdown)arc(c,1.13,0,.88,.122,'#ba2716')});if(kind.includes('blast')&&fade){c.globalAlpha=fade;fan(c,5,()=>stroke(c,'#fa6021',.2,[1+u,0],[1+3*u,0]))}break
 case 'copycat':if(kind.includes('transform')&&fade){c.translate(-1.4*fade,0);c.globalAlpha=.48*fade;arc(c,.94,0,tau,.16,'#531853')}break
 case 'critical':if(kind.includes('critical-hit')&&fade){c.rotate(-.2);c.globalAlpha=fade;fan(c,4,()=>stroke(c,'#f29100',.19,[1.1,0],[1.22+q*1.04,0]))}break
 case '100x':if(fade){c.globalAlpha=q;for(const j of [-1,1]){c.save();c.translate(j*(1+u),0);arc(c,.24+.31*u,0,tau,.09,'#d30b4a');c.restore()}}break
 case 'grappler':if(p.raceGrapplerAttached||p.raceGrapplerPull){c.rotate(p.raceGrapplerGunAngle);stroke(c,ink,.19,[1,0],[1.36,0]);dot(c,1.28,0,.14,'#ffc948')}break
 case 'artists':if(p.raceArtistActivePainting||fade){c.rotate(-.5+t*.7);for(let i=0;i<3;i++)arc(c,1.1+i*.13,1,1.4+1.55*(.5+.5*s(6*t)),.12,['#e44c42','#ffc900','#2084d2'][(i+p.raceArtistPaintingsCompleted)%3])}break
 case 'pancake':if(kind.includes('flip')&&fade){c.globalAlpha=fade;for(const j of [-1,1])dot(c,j*(1+.8*u),-.95*q,.16,p.racePancakeLandingPatch==='syrup'?'#a7520e':'#e9b515')}break
 case 'rain':if(kind.includes('drop')&&fade){c.translate((rect.x+(p.raceRainDrops?.at(-1)?.x??p.raceX)*rect.width-x)/z,ground);c.scale(1,.23);c.globalAlpha=fade;arc(c,.35+u,0,tau,.14,'#2485da')}break
 case 'hacker':if(p.raceHackerPhase==='typing')stroke(c,'#58ec76',.067,[-.61,s(t*16)*.54],[.61,s(t*16)*.54]);else if(kind.includes('result')&&fade)stroke(c,'#1bc945',.13,[.8,-.74],[1,-.43],[1.6,-1.14]);break
 case 'miner':if(p.raceMinerAttached){for(let j=0;j<4;j++){const f=(t*4.1+j*.36)%1;dot(c,.95+(j%2?1:-1)*f,ground-.59*s(f*Math.PI),.106*(1-f),'#6d4c2f')}}break
 }
}
