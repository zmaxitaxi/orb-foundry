import {masonry} from './masonry.mjs'
import {starWeave} from './star-weave.mjs'
import {finaleParts} from './finale.mjs'
import {finishArt} from './finish-art.mjs'
import {castArt} from './cast-art.mjs'
import {drawStrikes,drawShot} from './strike-art.mjs'
import {gardenRail} from './garden-rail.mjs'
import {body} from './heraldry.mjs'
import {drawGrip,loadouts} from './loadout.mjs'
import {tuning} from './tuning.mjs'
import {bossArt} from './bosses.mjs'
import {effects} from './effects.mjs'
import {pixels,meter,edgeText,smoothLabel} from './hud.mjs'
import {creature} from './creatures.mjs'
import {relic as oldRelic,cleanRelic} from './regalia.mjs'
import {imprint} from './contact-art.mjs'
import {stance} from './action.mjs'
import {roster} from './roster.mjs'
import {enemy,weapons,HZ,dist,extension,CAPTURE} from './fight.mjs'
const {PI,sin,cos,min,max,abs,exp,hypot,atan2}=Math,TAU=PI*2
const ink='#171126',white='#fffdf4',sun='#ffdc32',pink='#ff5268',ice='#3cdeff',mint='#76ffba'
const clamp=v=>max(0,min(1,v))
import {equipment} from './armory.mjs'
import {pose,growthUnit} from './setpieces.mjs'
const sprites={}
// Use a hand prop for tool users, preserve existing large wings, crowns and armor.
const handProps=new Set(('Thud Zip Scope Toad Pip Gulp Skip Brine Lux Anchor Toot Lucky Daub Wisp Dart Auger Tile Sprout Stack Plummet Gum Quake Lance Doze Rift Crack Radish Pace Jitter Pixel Amp Surge Bang Solo Inky Arc Crust Loop Poles Drop Crash Bank Mason Cinder Penny Pogo Cubit Ton Stitch Tick Ditto Spot Centurion Grove Patch Flint Bobber Bastion Undertow Taffy Fold Dune Facet').split(' '))
// Logical pixel surfaces are shared only by a single output canvas.
// Labels stay on the full-resolution layer so HP is legible at phone size.
const targets=new WeakMap(),rims=new WeakMap()
function surface(out,w,h){
 const el=typeof document==='undefined'?new out.canvas.constructor(w,h):document.createElement('canvas')
 el.width=w;el.height=h
 return el.getContext('2d')
}
// Quantize only arena art. Keep circular fighters, HP and scoreboard at native resolution.
const swatches=['151322','545369','a6bad1','ffffff','f14248','ff8241','ffc52e','fff58b',
 'ae6737','8ee941','2eb868','52edc9','59dfff','3286ec','5949be','b256ec','ff61b4']
const colors=swatches.map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)))
const lookup=new Uint8Array(32768)
function flatInk(c){
 const side=c.canvas.width,frame=c.getImageData(0,0,side,side),d=frame.data
 for(let i=0;i<d.length;i+=4){
  const a=d[i+3]
  if(a<32){d[i+3]=0;continue}
  const r=d[i],g=d[i+1],b=d[i+2],k=(r>>3)*1024+(g>>3)*32+(b>>3)
  if(!lookup[k]){
   let best=Infinity
   for(let j=0;j<colors.length;j++){
    const [x,y,z]=colors[j],dist=((r|7)-x)**2+((g|7)-y)**2+((b|7)-z)**2
    if(dist<best){best=dist;lookup[k]=j+1}
   }
  }
  const color=colors[lookup[k]-1]
  d[i]=color[0];d[i+1]=color[1];d[i+2]=color[2]
  d[i+3]=a<185?a:255
 }
 c.save();c.resetTransform();c.putImageData(frame,0,0);c.restore()
}
function stage(out,portrait,chunky=false){
 const side=portrait?72:chunky?225:300
 let layer=targets.get(out)
 if(!layer||layer.canvas.width!==side){layer=surface(out,side,side);targets.set(out,layer)}
 layer.setTransform(1,0,0,1,0,0)
 layer.clearRect(0,0,side,side)
 layer.scale(portrait?1/3:side/900,portrait?1/3:side/900)
 layer.lineCap=chunky?'butt':'round';layer.lineJoin=chunky?'bevel':'round'
 return layer
}
// 8x8 hand-drawn silhouettes with a two-pixel bevel, an ink rim and a bottom shade.
const badges=new Map()
function badge(out,spec){
 if(badges.has(spec.name))return badges.get(spec.name)
 const g=surface(out,20,20),has=(x,y)=>x>=0&&x<8&&!!(spec.mask[y]&(128>>x))
 for(let pass=0;pass<2;pass++)for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(has(x,y)){
  const u=2+x*2,v=2+y*2
  if(!pass){g.fillStyle='#100e21';g.fillRect(u-1,v-1,4,5);continue}
  g.fillStyle=spec.c;g.fillRect(u,v,2,2)
  if(!has(x,y+1)){g.fillStyle=spec.dark;g.fillRect(u,v+1,2,1)}
  if(!has(x,y-1)){g.fillStyle=white;g.fillRect(u,v,has(x-1,y)?1:2,1)}
 }
 badges.set(spec.name,g.canvas)
 return g.canvas
}

const passives=new Set('Pack Halo Grind Foil Coil Thorn Tangle Spool'.split(' '))
export async function loadArt(load,names=Object.keys(roster)){
 await Promise.all(names.map(async name=>{
  let frames=await Promise.all(roster[name].art.map(load))
  sprites[name]=frames
 }))
}
export function paint(c,s,post=0,portrait=false,{plain=false,circles=false,light=false,banner=true,displayName=name=>name}={}){
 const relic=s.signature?cleanRelic:oldRelic
 const [A,B]=s.balls,n=s.n+post,T=n/HZ
 const matchColor=!s.signature&&!s.squads&&[1,3,5].reduce((d,j)=>d+Math.abs(parseInt(A.c.slice(j,j+2),16)-parseInt(B.c.slice(j,j+2),16)),0)<152
 const line=(x,y,u,v,col,w)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 function local(x,y,a,fn){c.save();c.translate(x,y);if(a)c.rotate(a);fn();c.restore()}
 function alpha(a,fn){c.save();c.globalAlpha*=clamp(a);fn();c.restore()}
 function dot(x,y,r,col,h=r){c.beginPath();c.ellipse(x,y,max(0,r),max(0,h),0,0,TAU);c.fillStyle=col;c.fill()}
 function arc(x,y,r,col,w,a=0,b=TAU){c.beginPath();c.arc(x,y,max(.01,r),a,b);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 function path(pts,col,stroke,w=3,close=true){
  c.beginPath();for(let [x,y] of pts)c.lineTo(x,y);if(close)c.closePath()
  if(col){c.fillStyle=col;c.fill()}if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
 }
 function star(x,y,r,col,points=4,inner=.27,a=0){let pts=[]
  for(let i=0;i<points*2;i++){let u=i*PI/points+a,d=i%2?r*inner:r;pts.push([x+d*cos(u),y+d*sin(u)])}
  path(pts,col)
 }
 function glow(x,y,r,col){
  if(s.signature)return
  let g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col+'ad');g.addColorStop(1,col+'00');dot(x,y,r,g)
 }
 const label=(...args)=>(plain?smoothLabel:pixels)(c,...args)
 const caption=(...args)=>edgeText(c,plain,...args)
 function art(name,j,x,y,r=110){
  let img=sprites[name]?.[j];if(img)c.drawImage(img,x-r,y-r,r*2,r*2)
 }
 function trail(points,col,width,limit=11){
  let arr=points.slice(s.signature?-4:-limit)
  for(let i=1;i<arr.length;i++){
   let f=i/arr.length,u=arr[i-1],v=arr[i]
   if(dist(u,v)<125)alpha(f*f*.52,()=>line(u.x,u.y,v.x,v.y,col,width*f))
  }
 }
 function roller(x,y,r,theta,col){
  local(x,y,theta,()=>{
   star(0,0,r,white,12,.75);dot(0,0,r*.72,ink);arc(0,0,r*.53,col,r*.23)
   for(let j=0;j<3;j++){c.rotate(TAU/3);dot(r*.45,0,r*.1,white)}
  })
 }
 function lightning(x,y,u,v,col,w){
  let pts=[[x,y]]
  for(let j=1;j<9;j++){let i=j/9;pts.push([x+(u-x)*i+12*sin(j*23+n*.68),y+(v-y)*i+15*cos(j*83+n*.65)])}
  pts.push([u,v]);path(pts,null,col,w,false);path(pts,null,white,w*.32,false)
 }
 function pearl(x,y,r,col){dot(x,y,r+2,ink);dot(x,y,r,col);dot(x-r*.26,y-r*.35,r*.31,white)}
 function hand(x,y,r,col){
  local(x,y,0,()=>{
   c.scale(r/40,r/40)
   dot(0,0,39,ink,35);dot(0,0,35,col,31)
   for(let j=-1;j<=1;j++){dot(15,j*19,17,ink,14);dot(13,j*19,15,col,11)}
   line(-30,-22,-30,22,ink,22);line(-30,-22,-30,22,white,14)
   arc(0,2,25,white,5,3.7,4.52);dot(-2,21,19,ink,15);dot(-2,20,16,col,12)
  })
 }
 // Anticipation and follow-through are driven by the cast clock.
 function flourish(p,name,ready,fire){
  const col=roster[name].c,age=(n-p.cast)/HZ,spec=roster[name],u=spec.action
  const q=clamp(age/.48),amt=sin(PI*q),r=p.r+14
  const rival=enemy(s,p),aim=atan2(rival.y-p.y,rival.x-p.x)
  if(s.done)return
  local(p.x,p.y,0,()=>{
   if(p.name==='Halo'){
    alpha(.32,()=>{c.setLineDash([5,14]);c.lineDashOffset=-T*99;arc(0,0,146+min(74,p.banks*5)+18*p.rank,col,3)})
   }
   if(p.name==='Pack'){
    for(let j=0;j<2;j++)arc(0,0,r+3,j<p.banks%2?sun:col,4,4.1+j*.65,4.67+j*.65)
   }
   if(p.name==='Grind')for(let j of [1,-1])arc(0,0,111,col,3,p.angle*j+(j<0?PI:0)-.9,p.angle*j+(j<0?PI:0))
   if(name==='Ton'||name==='Butter'||name==='Knuckle'||name==='Drift'){
    for(let j=0;j<min(6,name==='Knuckle'?p.charge:p.casts);j++){
     if(name==='Drift')arc(0,0,p.r+j*2,white,2,j*.89,j*.89+.68)
     else if(name==='Butter'){dot(0,-54-j*8,30,'#f19927',10);dot(0,-58-j*8,30,'#ffdf82',8);if(j===min(6,p.casts)-1)line(-8,-62-j*8,9,-62-j*8,white,6)}
     else line(-29,48+j*6,29,48+j*6,j%2?white:col,5)
    }
   }
   if(name==='Fury'||name==='Ember'||name==='Cinder'||name==='Zenith'){
    let v=name==='Fury'?1-p.hp/p.maxHp:.16+ready
    for(let j=0;j<8;j++){
     let f=(T*1.84+j*.618)%1
     alpha((1-f)*v,()=>star(sin(j*9)*51,-39-76*f,6+v*7,j%2?sun:col))
    }
   }
   if(name==='Vortex'||name==='Dusk'||name==='Poles'||name==='Null'){
    let a=T*4+ready*2.4
    for(let j of [-1,1]){
     let x=j*cos(a)*r*1.25,y=j*sin(a)*r*1.25,tone=j<0?ice:pink
     glow(x,y,33,tone);pearl(x,y,10+ready*5,tone)
    }
   }
   if(name==='Doze'||name==='Tick'||name==='Hiss'||name==='Boom'){
    let f=clamp((p.next-n)/max(1,p.next-max(0,p.cast)))
    for(let j=0;j<12*f;j++)arc(0,0,r+7,j<3?pink:col,5,-PI/2+j*PI/6,-PI/2+j*PI/6+.37)
    star(cos(f*TAU-PI/2)*(r+7),sin(f*TAU-PI/2)*(r+7),13,sun)
   }
   if(name==='Lucky'||name==='Chance'||name==='Spin'||name==='Crust'||name==='Pixel'){
    let count=name==='Pixel'?3:6
    for(let j=0;j<count;j++){
     let a=TAU*j/count+fire*6+ready*8
     arc(0,0,r,['#ff5749',ice,mint,sun,'#cd87ff',white][j],6,a,a+TAU/count-.14)
    }
   }
   if(name==='Scope'||name==='Spot'||name==='Lux'||name==='Salvo'){
    local(0,0,aim,()=>{
     let d=84+ready*19
     arc(d,0,13,pink,3);line(d-19,0,d+19,0,white,2);line(d,-18,d,18,white,2)
     if(ready>.05)alpha(ready*.7,()=>{c.setLineDash([7,15]);line(d+22,0,dist(p,rival),0,pink,3)})
    })
   }
   if(name==='Coil'||name==='Foil'||name==='Pack'||name==='Thorn'||name==='Halo'||name==='Grind')return
  })
 }
 // A brief silhouette at the turn from anticipation to release.
 function signature(p,name,ready){
  const spec=roster[name],{shape,count:N,c:col}=spec
  let start=max(p.cast,p.cue??-500),elapsed=n-start
  let span=clamp((elapsed+4)/51),body=p.r
  let q=ready>0?-ready:span,force=ready>0?ready:1-span**2
  if(force<=.001||s.done)return
  let t=enemy(s,p),a=atan2(t.y-p.y,t.x-p.x),b=body+15,w=max(0,q),r=b+23*sin(PI*w)+12*(1-force)
  const each=(n,fn)=>{for(let j=0;j<n;j++)fn(j)}
  function radial(n,angle,fn){each(n,j=>local(0,0,angle+TAU*j/n,()=>fn(j)))}
  const petal=(at,wide,reach,tone)=>path([[at,-wide],[at+reach,0],[at,wide],[at-8,0]],tone,ink,2)
  const stroke=(x,y,u,v)=>{line(x,y,u,v,col,8);line(x,y,u,v,white,3)}
  const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x-w/2,y-h/2,w,h)}
  alpha(force,()=>local(p.x,p.y,0,()=>{
   switch(shape){
    case 'blade':arc(0,0,p.reach,white,4,p.angle-.5,p.angle);star(p.reach*cos(p.angle),p.reach*sin(p.angle),17,sun);break
    case 'fin':each(N,j=>local((j?1:-1)*r,-22*w,j?-.38:.38,()=>{path([[-20,6],[4,-24],[19,8]],col,white);arc(0,22,20,ice,3,3.4,5.96)}));break
    case 'moon':arc(0,0,64+w*82,sun,4);break
    case 'wrap':each(N,j=>local(0,0,a+(j-(N-1)/2)*.42,()=>{stroke(b+j*3,-10,b+8+j*3,10);star(r+8,0,10,sun)}));break
    case 'weight':case 'tower':case 'cake':
     each(N,j=>{let y=-b-j*12-26*(1-w)**(j+1)
      if(shape==='cake'){dot(0,y,36-j*4,'#ee7819',9);dot(0,y-4,34-j*4,'#ffcf64',6)}
      else {box(0,y,74-9*j,10,col);box(0,y-3,65-9*j,3,white)}});break
    case 'heart':each(2,j=>local((j?1:-1)*r,-11,(j?1:-1)*q,()=>{dot(-6,0,8,pink);dot(6,0,8,pink);path([[-14,0],[14,0],[0,16]],pink)}));break
    case 'gear':case 'shell':arc(0,0,r,col,6);radial(8,6*q,j=>{stroke(r-7,-8,r+7,8)});break
    case 'bolt':case 'glitch':
     each(N,j=>local(0,0,a+(j-(N-1)/2)*.6,()=>{
      if(shape==='bolt')lightning(body,0,r+25+17*sin(j*5),0,col,7)
      else {box(r,j*7,36,10,ice);box(r+18,j*7+8,26,5,pink)}
     }));break
    case 'atom':case 'eight':case 'eclipse':
     radial(N,q*2,j=>{c.save();c.scale(1,.48);arc(0,0,r+26,j%2?ice:col,5);pearl(r+26,0,9,j%2?white:sun);c.restore()});break
    case 'sight':local(0,0,a,()=>radial(4,.2*w,j=>{line(r,0,r+14,0,pink,5)}));break
    case 'cards':case 'formula':each(N,j=>local(0,0,a+(j-(N-1)/2)*(.15+w*.33),()=>{box(r,0,33,24,white);if(shape==='cards')star(r,0,9,pink);else label(['+','×','π'][j%3],r,0,21,ink)}));break
    case 'rays':case 'swelling':case 'teeth':case 'shards':case 'glass':case 'flake':
     radial(N,shape==='shards'?p.angle:q*.72,j=>{
      if(shape==='flake'){stroke(b,0,r+22,0);stroke(r-8,0,r+4,10);stroke(r-8,0,r+4,-10)}
      else petal(b,shape==='shards'?12:8,(shape==='rays'?47:27)*(1+.28*sin(j*7+q*6)),j%2?col:white)
     });break
    case 'stitch':case 'silk':case 'loops':
     each(N,j=>{let u=a+(j-(N-1)/2)*.6;arc(0,0,b+11*j,col,4,u-.95,u+.95);star((b+11*j)*cos(u+.95),(b+11*j)*sin(u+.95),11,white)});break
    case 'wick':case 'flame':case 'meteor':case 'steam':
     each(N,j=>{let t=(j/N+w)%1,x=sin(j*2.4+3*t)*43,y=-body-72*t
      if(shape==='steam')arc(x,y,7+18*t,white,4)
      else {dot(x,y,16*(1-t),pink);star(x,y,15*(1-t),sun)}});break
    case 'bones':case 'claw':case 'wing':case 'feather':
     each(N,j=>local(0,0,a+(j%2?1:-1)*(1.08+.38*sin(q*9)+.21*j),()=>{
      if(shape==='bones'){stroke(b,0,r+24,0);for(let v of [-1,1])dot(r+24,v*5,7,white)}
      else if(shape==='claw')path([[body,0],[r,-10],[r+19,6],[r,0]],white,col)
      else {petal(b,11,31+j*3,white);line(b,0,b+21,0,col,3)}
     }));break
    case 'drops':case 'seed':case 'germ':case 'sand':
     each(N,j=>{let v=(w+j*.61)%1,x=sin(j*4.2)*(b+22),y=cos(j*4.2)*b+v*v*49
      if(shape==='germ')star(x,y,16,col,8,.57,T*9)
      else pearl(x,y,shape==='sand'?5:9,col)});break
    case 'leaf':case 'scale':case 'brush':radial(N,q*1.8,j=>local(r,0,.63,()=>{
     dot(0,0,18,shape==='brush'?[pink,ice,sun][j%3]:col,8);line(-11,0,9,0,white,2)
    }));break
    case 'muzzle':local(0,0,a,()=>{
     let j=min(N-1,Math.floor(w*N))
     each(N,i=>{if(i>=j)line(b-13,-30+60*(i+.5)/N,b,-30+60*(i+.5)/N,sun,5)})
     star(r,0,28*(1-(w*N)%1),white,7)
    });break
    case 'scissors':case 'fork':local(0,0,a,()=>each(N,j=>local(body,0,(j-(N-1)/2)*(.98-.94*w),()=>{petal(13,6,57,white);dot(7,0,6,col)})));break
    case 'door':each(2,j=>{c.save();c.translate(j?r:-r,0);c.scale(.3,1);arc(0,0,57,j?col:ice,7);arc(0,0,66,white,5,q*5,q*5+3);c.restore()});break
    case 'chain':each(N,j=>arc((b+j*15)*cos(a),(b+j*15)*sin(a),10,j%2?white:col,4));break
    case 'reels':case 'die':case 'coin':case 'pie':case 'clock':
     radial(N,q*2.4,j=>{if(shape==='die')dot(r,0,7,white);else arc(0,0,b+8,col,7,.04,TAU/N-.061)})
     star(0,-b-9,15,white);break
    case 'star':case 'prism':radial(N,q*3,j=>star(r,0,15,shape==='prism'?[pink,mint,ice][j]:sun,5,.46,q*5));break
    case 'helix':case 'sink':case 'spiral':
     each(N,j=>{let pts=[]
      each(18,i=>{let u=i*.106+j*TAU/N+w*4,d=r+36-i*2;pts.push([d*cos(u),d*sin(u)])})
      path(pts,null,j%2?white:col,4,false)});break
    case 'brick':case 'grid':each(N,j=>{box((j-N/2+.5)*23,-r+(w*j%1)*12,21,18,col);box((j-N/2+.5)*23,-r+(w*j%1)*12,17,3,white)});break
    case 'quake':radial(N,q,j=>lightning(b,0,r+49,0,col,5));break
    case 'twin':for(let j of [-1,1])local(j*r,0,0,()=>{art(name,0,0,0,52);art(name,1,0,0,42)});break
    case 'arc':path(Array.from({length:15},(_,i)=>[(i-7)*13,-b-35+i*(i-14)*-.56]),null,col,5,false);break
    case 'magnet':for(let j of [-1,1])arc(0,0,r,j===1?pink:ice,8,a+j*1.57-1.2,a+j*1.57+1.2);break
    case 'spring':local(0,0,a,()=>path(Array.from({length:12},(_,j)=>[body+j*(2+w*4),j%2?11:-11]),null,col,5,false));break
    case 'shield':arc(0,0,r,col,14,a-.88,a+.88);arc(0,0,r+6,white,4,a-.81,a+.81);break
   }
  }))
 }
 // A small keyed prop stays attached to the shoulder, away from the eyes.
 // Clamp displacement to keep it visually distinct from a damage source.
 function crest(p,spec,ready,fire){
  const phase=Math.floor(n/6)*.05,f=sin(phase*5),beat=fire-ready
  const held=handProps.has(spec.name)
  let x=held?79:-40,y=held?0:-40,a=0,w=1,h=1
  if(held){line(43,12,74,0,ink,14);line(43,12,74,0,spec.dark,8)}
  switch(spec.motion){
   case 'cut':a=-.42+beat*1.12;x+=beat*14;break
   case 'punch':x+=beat*17;y-=fire*8;w+=fire*.25;break
   case 'kick':x-=fire*14;a=-.15-fire*.41;break
   case 'spin':a=Math.floor((phase*1.9+fire)*8/PI)*PI/8;break
   case 'leap':y-=abs(f)*6+beat*18;h+=beat*.24;break
   case 'drop':y+=beat*18-f*3;h-=fire*.21;break
   case 'rise':y-=beat*15+f*3;h+=beat*.29;break
   case 'swim':x+=f*6;y+=cos(phase*5)*5;a=f*.28;break
   case 'swing':a=f*.44+beat*.66;x+=14*sin(a);break
   case 'snap':w=1+.31*ready-.37*fire;h=1+.22*fire;break
   case 'flap':w=.87+.19*sin(phase*14)+.17*fire;y+=f*5;break
   case 'sink':a=-phase*1.7;w=h=1+.2*ready-.38*fire;break
  }
  if(held)x=max(73,x)
  local(x,y,a,()=>{
   c.imageSmoothingEnabled=false
   const radius=held?39:27
   c.scale(w,h);c.drawImage(badge(c,spec),-radius,-radius,2*radius,2*radius)
  })
 }
 function debris(e,f){
  const spec=s.balls[e.i].spec
  const reach=min(152,68+6*e.v),spread=1-(1-f)**3,heading=e.a||0
  // Shatter a handful of actual pixels from the attacker's crest.
  let j=0
  for(let y=0;y<8;y++)for(let x=0;x<8;x++){
   if(!(spec.mask[y]&(128>>x))||++j%2)continue
   let a=heading+(y-3.5)*.49+sin(x*4.8)*.4
   let d=reach*(.54+.07*x)*spread
   if(['spin','sink','swim'].includes(spec.motion))a+=f*2
   if(spec.motion==='sink')d=reach*(1-f)
   if(spec.motion==='rise')a-=1.1
   if(spec.motion==='drop')a+=1.1
   const u=e.x+cos(a)*d,v=e.y+sin(a)*d+36*f*f
   const size=3*Math.ceil((1-f)*(j%4===1?4:2))
   c.fillStyle=j%3?spec.c:white;c.fillRect(u,v,size,size)
  }
 }
 function grip(p){
  if(s.signature&&!drawGrip(p,n))return
  const other=enemy(s,p),w=p.arm??stance(p,other,n,s.signature),id=p.name
  if(id==='Knuckle'){
   for(let j of [-1,1]){
    const reach=w.active&&j===Math.sign(cos(w.angle))?w.length-17:78
    const a=w.active&&reach>100?w.angle:j<0?PI:0
    if(s.signature)local(p.x+reach*cos(a),p.y+reach*sin(a)+7*sin(T*8+j),a,()=>{
     c.translate(-78,0);relic(c,p,T,114,w.kick)
    })
    else fx.point(p,p.x+reach*cos(a),p.y+reach*sin(a)+7*sin(T*8+j),36,a,1,T,'glove')
   }
   return
  }
  if(id==='Anchor'&&p.moor){
   local(p.moor.x,p.moor.y,PI/2,()=>{c.translate(-128,0);relic(c,p,T,152)})
   return
  }
  if(s.signature&&id==='Rift')sweep(p,w.angle,w.length,.042)
  if(s.signature&&w.active&&p.spec.style==='strike'&&id!=='Rift'&&id!=='Lance')sweep(p,w.angle,w.length,.033)
  if(!s.signature&&id==='Lance'&&w.age<66){
   // A charging destrier leans into the pass, its feet alternating in pairs.
   local(p.x,p.y,0,()=>{
    c.scale(cos(p.bearing)<0?-1:1,1)
    const gallop=(w.age-18)*.29
    for(let side of [-1,1])for(let back of [1,0]){
     const q=sin(gallop+back*PI+side*.65)
     const x=49*side,d=x+38*q,y=112-18*abs(q)
     path([[x-13,55],[x+11,55],[x+14*q,80],[d+7,y],[d-9,y],[x-14+14*q,82]],back?'#654637':'#bc7441',ink,5)
     line(d-8,y,d+8,y,ink,9)
    }
    path([[-48,27],[-83,20],[-118,40+12*sin(gallop)],[-86,38],[-62,59]],'#67332c',ink,5)
    path([[-76,34],[-54,21],[45,28],[62,-22],[83,-44],[85,-24],[122,8],[112,24],[82,12],[72,59],[20,77],[-61,68]],'#c57a46',ink,6)
    path([[48,18],[51,-14],[82,-40],[67,8]],'#ffde78',ink,4)
    dot(91,-6,6,ink);line(105,0,97,16,sun,7)
    path([[-43,34],[32,36],[26,74],[-8,87],[-43,69]],p.c,ink,4)
    star(-9,60,19,sun,5,.5)
   })
   local(p.x,p.y,p.bearing,()=>{
    for(let j of [-1,1])for(let i=0;i<4;i++){
     const f=(T*6+i*.28)%1
     line(-62-f*156,j*(31+i*19),-47-f*83,j*(31+i*19),i%2?sun:p.c,7)
    }
    path([[-17,-35],[-124,-71],[-103,-26],[-160,-11],[-37,16]],pink,ink,6)
    line(-40,-29,-119,-54,sun,6)
   })
  }
  if(p.thrown&&s.shots.includes(p.thrown)){
   if(id==='Anchor'){
    const m=p.thrown
    line(p.x,p.y,m.x,m.y,ink,8)
    c.setLineDash([8,7]);line(p.x,p.y,m.x,m.y,ice,4);c.setLineDash([])
   }
   return
  }
  if(w.active&&!s.impact){
   const last=stance(p,other,n-10),delta=last.angle-w.angle
   if(abs(delta)>.12){
    const start=min(last.angle,w.angle),end=max(last.angle,w.angle)
    alpha(.33,()=>arc(p.x,p.y,w.length-27,p.c,46,start,end))
    arc(p.x,p.y,w.length-7,white,5,start,end)
   }
   for(let lag of [9,5,2]){
    const past=stance(p,other,n-lag)
    alpha(.17,()=>local(p.x,p.y,past.angle,()=>{
     line(w.from,0,past.length,0,p.c,w.r*1.6)
     line(past.length-16,0,past.length,0,white,9)
    }))
   }
  }
  local(p.x,p.y,w.angle,()=>{
   c.scale(1,w.flip??(w.age<43&&p.swingSide?p.swingSide:p.side))
   if(w.age<32&&['Scope','Rivet'].includes(id)){
    const age=w.age/32
    local(95-99*age,-25-52*sin(age*PI),age*8,()=>{
     c.fillStyle=sun;c.fillRect(-10,-5,20,10);c.fillStyle=white;c.fillRect(-9,-5,3,10)
    })
   }
   if(id==='Scope'&&p.next>n&&p.next-n<30){
    alpha(.68,()=>{line(223,0,1200,0,pink,3);star(227,0,14,white)})
   }
   relic(c,p,T,w.length,w.kick,id==='Grove'&&w.kick>.12)
   if(n-p.fired<10&&['Rivet','Pixel','Scope'].includes(id)){
    const r=1-(n-p.fired)/10
    glow(w.length,0,67*r,sun);star(w.length+6,0,43*r,sun,6)
    path([[w.length,-10],[w.length+84*r,0],[w.length,10]],white)
   }
   if(w.active&&!s.impact)star(w.length,0,11+7*w.kick,white)
  })
 }
 function emblem(p,q){
  if(p.spec.style==='form'){
   c.save();c.scale(.76,.76);creature(c,p,T,q);c.restore()
  }else local(-88,0,0,()=>relic(c,p,T,139,q))
 }
 function serpent(head,h){
  if(!head){
   path([[-32,0],[-15,-29],[14,-29],[32,0],[12,29],[-14,29]],h,ink,4)
   path([[-25,0],[-12,-19],[11,-19],[-2,0],[11,19],[-12,19]],'#8f3c24')
   path([[-12,0],[0,-10],[10,0],[0,10]],sun)
   return
  }
  for(let i of [-1,1]){
   path([[-25,0],[-49,i*53],[-19,i*65],[13,i*44],[28,0]],'#843452',ink,5)
   path([[-23,i*17],[-36,i*48],[-8,i*36]],sun)
  }
  path([[-28,-23],[-6,-48],[23,-35],[52,0],[23,35],[-6,48],[-28,23]],h,ink,6)
  for(const j of [-1,1]){
   path([[-14,j*19],[10,j*34],[23,j*13]],ink)
   dot(9,19*j,7,white);dot(12,19*j,4,ink)
   path([[28,9*j],[36,25*j],[45,10*j]],white,ink)
   line(54,0,72,10*j+7*sin(28*T),pink,5)
  }
  line(39,0,57,0,pink,6);star(-8,0,13,sun)
 }
 function ultimateBanner(z){
  const {p}=z,age=n-z.born,release=n-z.start
  const ease=clamp(age/10)*clamp((z.end-n)/22)
  const hue=tone(p)
  alpha(ease,()=>local(450,-94,0,()=>{
   c.fillStyle='#070713';c.fillRect(-454,-96,908,175)
   const dir=p.i?-1:1
   local(0,0,0,()=>{
    c.scale(dir,1)
    path([[-450,-88],[440,-88],[408,60],[-450,60]],hue)
    path([[-450,-79],[435,-79],[406,51],[-450,51]],'#14132c')
    for(let j=0;j<12;j++){
     let x=-450+((age*14+j*253)%650)
     alpha(.23,()=>line(x,-65+j*10,x+45+(j%4)*18,-65+j*10,hue,4))
    }
    local(-326-(1-ease)*130,-9,0,()=>{c.scale(1.19,1.19);emblem(p,Math.max(0,1-age/56))})
   })
   label(p.name+' / ULTIMATE',dir*88,-47,36,sun,4,585)
   label(p.spec.ultimate,dir*87,10,63+15*exp(-abs(release)/11),white,6,610)
  }))
 }
 function ultimateFX(z){
  const {p,start,born}=z,age=n-born,live=n-start
  const hue=tone(p),q=clamp(age/44),flash=exp(-abs(live)/12)
  const power=live<0?q:.35*clamp((z.end-n)/48)
  alpha((light?.32:.17)+.32*power,()=>{c.fillStyle='#070720';c.fillRect(0,0,900,900)})
  if(live<0){
   local(p.x,p.y,0,()=>{
    for(let i=0;i<18;i++)local(0,0,i*2.4+q*.6,()=>{
     const d=65+((i*.618+1-q)%1)*241
     line(d,0,d+18,0,i%3?hue:white,4+4*q)
    })
    arc(0,0,185-110*q,hue,6)
   })
  }
  alpha(flash*.21,()=>{c.fillStyle=hue;c.fillRect(0,0,900,900)})
  for(let j=0;j<42;j++)local(450,450,j*TAU/42,()=>{
   const d=450/max(abs(cos(j*TAU/42)),abs(sin(j*TAU/42)))
   alpha(.25+.55*power,()=>path([[d+6,-6],[d-(38+27*sin(j*54+T*17))*(power+flash*2.6),0],[d+6,6]],j%3?hue:white))
  })
 }
 // Creature effects are painted on the same pixel surface as the combatants.
 function flame(x,y,r,a,phase){
  local(x,y,a,()=>{
   c.scale(r/24,r/24)
   const bend=9*sin(T*24+phase)
   path([[-75,bend],[-32,-12],[-45,-24],[-8,-21],[12,-20],[24,-5],[21,10],[8,22],[-15,21],[-52,28],[-31,13]],'#ef3b18','#801432',4)
   path([[-56,bend],[-8,-15],[11,-12],[18,2],[9,14],[-30,16],[-16,6]],'#ffab10')
   path([[-21,1],[5,-9],[14,1],[6,10]],'#fff8a2')
   for(let j=0;j<4;j++){
    const q=(T*4+j*.25+phase)%1
    dot(-20-q*72,19*sin(j*7+phase)+bend*q,5-4*q,j%2?sun:'#fc5023')
   }
  })
 }
 function phoenix(z){
  // Follow the six simulated wing contours, including the changing downstroke.
  const u=z.progress,body=z.parts.at(-1).b,ruby='#8b1932',red='#ee3520',gold='#ffac0d',cream='#fff6ae'
  const wing=(side,row,t)=>{
   const v=min(11.999,t*12),seg=z.parts[(side<0?0:36)+12*row+Math.floor(v)],q=v%1
   return [seg.b.x+(seg.c.x-seg.b.x)*q,seg.b.y+(seg.c.y-seg.b.y)*q]
  }
  for(const side of [-1,1]){
   // Translucent vanes bridge the ribs without hiding the safe gaps.
   for(let j=0;j<12;j++){
    const root=wing(side,0,j/12),edge=wing(side,0,(j+1)/12)
    const low=wing(side,2,(j+1)/12),inner=wing(side,2,j/12)
    const end=[low[0]+side*(34+j*1.8),low[1]+14+8*sin(u*14+j)]
    alpha(.38,()=>path([root,edge,end,inner],j%2?red:'#fe8a1f',ruby,3))
    alpha(.61,()=>path([root,[root[0]+side*8,root[1]],end],gold))
   }
   for(let row=2;row>=0;row--){
    const edge=Array.from({length:13},(_,i)=>wing(side,row,i/12))
    path(edge,null,ruby,32,false);path(edge,null,red,24,false)
    for(let i=11;i>=0;i--){
     const [x,y]=edge[i],[ex,ey]=edge[i+1],lift=sin(i*.7-13*u)*7
     const h=19+row*7+lift
     path([[x-side*9,y-10],[ex,ey-10],[ex+side*11,ey+h],[ex-side*12,ey+h*.52],[x,y+21]],row===0?gold:row===1?'#ff6814':red,ruby,3)
     path([[x,y-6],[ex,ey-5],[ex+side*5,ey+h*.57]],row===0?cream:row===1?sun:gold)
     if(row===2&&i%2){
      const k=(T*2+i*.23)%1
      alpha(1-k,()=>star(ex+side*k*21,ey+40+74*k,11*(1-k),gold))
     }
    }
   }
  }
  local(body.x,body.y,0,()=>{
   for(let i=-2;i<=2;i++){
    const d=i*32+sin(13*u+i)*21,h=145-abs(i)*27
    path([[-32,16],[32,16],[d+13,h*.71],[d,h],[d-14,h*.58]],red,ruby,4)
    path([[0,15],[d+6,h*.65],[d,h-19],[d-14,h*.53]],sun)
   }
   path([[0,-86],[38,-45],[61,0],[48,38],[0,79],[-48,38],[-61,0],[-38,-45]],red,ruby,6)
   for(const i of [-1,1]){
    path([[i*15,-39],[i*74,-85],[i*55,-34],[i*26,-11],[i*40,9],[0,59],[0,-24]],gold,ruby,4)
    path([[i*8,-32],[i*47,-51],[i*32,-25],[i*13,-18]],ink)
    dot(i*21,-32,5,white)
    path([[i*8,10],[i*47,-1],[i*27,26],[0,49]],cream)
   }
   path([[-16,-48],[0,-82],[16,-48],[0,-23]],cream,ruby,4)
   star(0,16,21,white)
  })
 }
 function spirit(r,phase){
  const wobble=sin(T*13+phase)*8
  c.scale(r/32,r/32)
  path([[-22,15],[-26,-5],[-9,-21],[wobble-6,-44],[11,-22],[23,-28],[26,1],[18,20],[0,28]],mint,'#163355',4)
  path([[-16,6],[-3,-18],[2,-5],[14,-14],[17,8],[6,19],[-9,18]],'#156693')
  dot(-6,6,3,white,6);dot(8,6,3,white,6)
  star(-22+wobble,-20,8,white)
 }
 function bear(z){
  const u=z.progress,navy='#14214a',teal='#18708a'
  // Only the illuminated constellation is solid. The bear is a fading apparition.
  alpha(.68*clamp((u-.19)*3.7),()=>local(597,473,0,()=>{
   const scale=.86+.14*sin(u*PI)
   c.scale(scale,scale)
   const jaw=44+39*sin(u*PI)**4
   for(const i of [-1,1]){
    dot(i*114,-108,57,navy);dot(i*114,-108,45,mint);dot(i*114,-108,30,teal)
   }
   path([[-148,-77],[-76,-142],[0,-152],[76,-142],[148,-77],[172,15],[133,99],[68,157],[0,183],[-68,157],[-133,99],[-172,15]],navy,mint,7)
   for(const i of [-1,1]){
    local(0,0,0,()=>{
     c.scale(i,1)
     path([[4,-127],[75,-119],[132,-62],[119,-11],[157,4],[105,36],[139,41],[65,118],[79,47],[39,13],[25,-70]],teal)
     path([[33,-68],[113,-79],[91,-48],[42,-28]],navy)
     path([[39,-55],[99,-65],[67,-39],[43,-39]],mint)
     dot(60,-50,8,white)
     path([[24,1],[56,-19],[93,41],[61,68],[31,44]],mint)
     path([[41,39],[70,48],[49,85]],white)
     for(let j=0;j<3;j++)path([[88+j*21,46],[101+j*21,25],[74+j*21,103+12*sin(T*8+j)]],teal)
    })
   }
   path([[-47,32],[47,32],[35,45+jaw],[0,62+jaw],[-35,45+jaw]],'#0b0f2a',teal,6)
   path([[-21,jaw+33],[0,jaw+16],[21,jaw+33],[0,jaw+47]],mint)
   path([[-39,1],[-19,-12],[19,-12],[39,1],[0,32]],navy,mint,6)
   star(0,-89,27,mint)
  }))
  for(const {b,c:e,type} of z.parts)if(!type){
   line(b.x,b.y,e.x,e.y,navy,25);line(b.x,b.y,e.x,e.y,mint,14)
   const q=(u*4+b.x*.007)%1
   star(b.x+(e.x-b.x)*q,b.y+(e.y-b.y)*q,16,white)
  }
  for(const {b,type} of z.parts)if(type){
   dot(b.x,b.y,41,navy);arc(b.x,b.y,39,mint,6)
   star(b.x,b.y,51,mint,4,.4,u*2);star(b.x,b.y,31,white,4,.32,u*2)
  }
 }
 function shark(t,q){
  const blue='#1682cd',deep='#11224d',a=sin(t*21)*21,open=7+17*q
  local(-45,0,.012*a,()=>{
   path([[16,-13],[-22,-9],[-54,-45],[-46,0],[-54,32],[-20,9],[14,15]],blue,deep,5)
   path([[-44,-23],[-21,-5],[-30,0]],ice)
  })
  path([[-46,-15],[-22,-34],[-42,-68],[-9,-56],[14,-38],[43,-31],[67,-6],[59,8],[42,30],[-11,37],[-51,16]],blue,deep,6)
  path([[-41,-14],[-8,-33],[38,-25],[56,-9],[5,-15]],ice)
  path([[-48,5],[-4,12],[44,-2],[61,8],[38,32],[-11,32]],white)
  path([[-3,4],[65,-6],[49,open],[22,open+2]],'#851d42',deep,4)
  for(let i=0;i<4;i++)path([[10+i*12,3-i*2],[21+i*12,1-i*2],[16+i*12,12-i]],white)
  path([[-26,5],[1,15],[-36,49]],blue,deep,4)
  path([[7,-28],[41,-16],[23,-8],[14,-11]],deep);dot(23,-17,4,sun)
  for(let i=0;i<3;i++)line(-24+i*8,-12,-28+i*8,0,deep,3)
  for(let j=0;j<5;j++){
   const k=(t*2+j*.2)%1
   alpha(1-k,()=>arc(-66-k*93,31*sin(j*7+t*5),4+6*k,ice,4))
  }
 }
 // Material details for the travelling attacks. The same functions draw their oversized releases.
 function moonlight(x,y,r){
  glow(x,y,r*1.88,'#8aa1ff');dot(x,y,r+6,ink);dot(x,y,r,'#e1ebff')
  for(let i=0;i<9;i++)dot(x+r*.63*sin(2.5*i),y+r*.54*cos(i*5),r*(.07+i%4*.04),'#b3bcdf')
  arc(x,y,r*.89,white,r*.12,2.2,5.2)
  for(let i=0;i<5;i++)star(x+cos(i*2.51)*r,y+sin(i*2.51)*r,9+8*sin(T*6+i),sun)
 }
 function beam(d,r,night){
  if(s.signature&&!night){
   if(r<6){c.setLineDash([18,15]);line(0,0,d,0,ice,8);c.setLineDash([]);return}
   line(0,0,d,0,'#3286ec',r*2);line(0,0,d,0,'#59dfff',r*1.5)
   line(0,0,d,0,white,r*.75);star(0,0,r*1.7,ice,8,.5,T);return
  }
  const fringe=night?'#7261ea':'#ef431b',middle=night?'#8edfff':'#ffb413'
  if(r<6){c.setLineDash([16,17]);line(0,0,d,0,fringe,6);return}
  for(const [color,f] of [[fringe,2],[middle,1.66],[white,1.06]])line(0,0,d,0,color,r*f)
  for(let i=0;i<19;i++){
   const x=d*((T*2+i*.618)%1),y=(i%2?1:-1)*r*(.65+.21*sin(i*9+T*11))
   line(x,y,x-35,y,white,5)
   if(i%4===0)star(x,y,13+6*sin(i+T*6),white)
  }
  if(!night){star(0,0,r*1.72,sun,12,.62,T*4);dot(0,0,r*.82,white)}
 }
 function funnel(x,y,r){
  if(s.signature)return local(x,y,0,()=>{
   c.scale(r/100,r/100)
   for(let j=0;j<5;j++){
    const w=23+19*j,offset=13*sin(T*9-j*.92),y=82-j*39
    dot(offset,y,w+7,ink,28);dot(offset,y,w,j%2?'#5949be':'#b256ec',21)
    const x=offset+w*.58*sin(T*12+j)
    line(x-10,y-4,x+10,y-4,white,9)
   }
  })
  local(x,y,0,()=>{
   c.scale(r/100,r/100)
   for(let i=0;i<12;i++){
    const a=i*2.4+T*3,d=278-161*((T+i*.23)%1)
    local(d*cos(a),d*sin(a),a,()=>path([[-24,0],[6,-13],[0,0],[6,13]],'#7698f0',ink,3))
   }
   for(let j=0;j<7;j++){
    let f=j/6,w=23+86*f,b=95-30*j,a=17*cos(j*.63+T*7)
    local(a,b,-.11+.14*sin(T*8+j),()=>{
     dot(0,0,w+5,ink,26);dot(0,0,w,'#6544bd',20)
     dot(0,-6,w*.93,'#b1a2ff',15);dot(0,-9,w*.72,'#45378f',10)
     const x=sin(j*2.5+T*19)*w*.64
     line(x-13,8,x+13,9,white,6)
    })
   }
  })
 }
 function trap(x,y,r,q){
  local(x,y,0,()=>{
   c.scale(r/100,r/100)
   dot(0,0,33,ink);dot(0,0,26,'#dc3346');dot(0,0,14,sun)
   for(let j of [-1,1])local(j*(88-74*q),0,j*.04,()=>{
    line(0,-70,0,70,ink,27);line(0,-70,0,70,'#ef4b62',14)
    for(let k=-2;k<=2;k++){
     const y=k*29+j*6
     path([[0,y-14],[-j*39,y],[0,y+14]],white,ink,5)
    }
    for(let k of [-1,1])dot(0,70*k,9,sun)
   })
   if(q>.6)star(0,0,92*(q-.6),white,8)
  })
 }
 function rail(a,b){
  local(a.x,a.y,atan2(b.y-a.y,b.x-a.x),()=>{
   const d=dist(a,b)
   for(let i=7;i<d;i+=40){line(i,-25,i,25,'#714234',15);line(i-3,-23,i-3,23,'#bc7744',5)}
   for(let k of [-14,14]){line(0,k,d,k,ink,10);line(0,k,d,k,'#a0b6c7',5)}
  })
 }
 function stag(z){
  const {parts,progress:u}=z,dir=z.dir||1
  const a=parts[0].b,x=a.x+dir*133,y=a.y,beat=8*PI*u
  local(x,y,0,()=>{
   c.scale(dir,1)
   const blue='#3463b0',aqua='#6bfff5',frost='#e6ffff',dark='#20295f'
   for(let i=0;i<25;i++){
    const f=(u*3+i*.318)%1
    star(-112-378*f,-68+174*sin(i*51)+f*78,18*(1-f),i%3?ice:white,6)
   }
   // Two staggered pairs of articulated legs. Front hooves mark the collision tips.
   for(let back of [1,0])for(let j of [-1,1]){
    const h=beat+back*PI*.76,k=j*(144+69*sin(h)),l=195-back*34-32*cos(h)
    const knee=j*(91+58*sin(h+.54))-27
    path([[j*92-33,11],[j*92+32,10],[knee+17,115],[k+9,l],[k-13,l],[knee-16,117]],back?blue:frost,dark,7)
    line(k-10,l,k+11,l,sun,16)
    if(!back&&cos(h)<-.6)for(let i=0;i<5;i++)star(k-i*23,l+19*sin(i*7),12,ice)
   }
   path([[-133,-61],[-232,-137],[-207,-76],[-255,-72],[-130,5]],aqua,dark,7)
   path([[-151,-58],[-98,-86],[43,-61],[126,-172],[202,-137],[130,28],[84,77],[-72,60],[-132,91],[-171,13]],frost,dark,9)
   path([[-151,-58],[-94,-48],[11,-18],[123,-127],[54,27],[-73,49],[-145,17]],'#8acffd')
   path([[117,-157],[20,-111],[56,-109],[-27,-61],[98,-83]],aqua,blue,5)
   for(let j=0;j<5;j++)star(-102+j*39,4-15*sin(j*3),16,white)
   local(161,-148,.07*sin(beat),()=>{
    // Golden nimbus and two branching racks of ice.
    arc(-23,-78,114,sun,8);arc(-23,-78,129,white,4,PI,TAU)
    for(let j of [-1,1]){
     const pts=[[0,-18],[55*j,-82],[122*j,-122],[157*j,-205]]
     for(let [h,w] of [[dark,23],[sun,14],[white,5]])path(pts,null,h,w,false)
     for(let i=1;i<=3;i++){
      let [x,y]=pts[i]
      path([[x-9,y],[x-34*j,y-77],[x+9,y]],aqua,blue,5)
      star(x-34*j,y-77,14+6*sin(T*11+i),white)
     }
    }
    path([[-12,-22],[-93,-48],[-49,9]],aqua,dark,7)
    path([[-45,-13],[22,-43],[105,24],[86,49],[37,40],[-6,53]],white,dark,8)
    path([[3,-11],[49,2],[16,13]],blue);dot(26,3,7,ice);dot(98,26,10,dark)
    star(-12,-28,25,sun,5,.45)
   })
   star(94,-25,42,sun,5,.47);star(94,-25,25,white,5)
  })
 }
 function ship(z){
  const {parts,progress:u}=z,b=parts[0].b.y
  const anchorY=840*clamp(u*4)
  line(450,b,450,anchorY,ink,18)
  for(let y=anchorY-34;y>b;y-=32)arc(450,y,13,sun,5)
  local(450,anchorY,-.05,()=>{line(0,-86,0,5,ink,17);line(-42,-58,42,-58,ink,14);arc(0,-35,54,ink,16,.3,PI-.3)})
  local(450,b,0,()=>{
   for(let i=-1;i<=1;i++){
    const x=i*177,y=-340+abs(i)*74
    line(x,y,x,-55,'#542b29',18)
    path([[x,y],[x+92,y+27],[x,y+48]],pink,ink,6)
    path([[x-70,y+47],[x+66,y+47],[x+89,-89],[x-87,-89],[x-57,-161]],'#fff0bc',ink,8)
    path([[x+26,y+55],[x+58,y+55],[x+82,-102],[x+47,-102]],'#e8b775')
   }
   path([[-392,-99],[348,-99],[421,-147],[346,22],[253,106],[-265,106],[-360,18]],'#75412d',ink,12)
   for(let y of [-71,-25,27,73])line(-304+abs(y)*.28,y,302-abs(y)*.28,y,'#bd7344',10)
   for(let i=-3;i<=3;i++){dot(i*83,-22,29,ink);dot(i*83,-22,20,sun);dot(i*83,-22,13,'#203768')}
   line(-346,-94,365,-94,sun,16)
   star(0,48,44,sun,5,.52)
  })
  for(const {b,c:crest} of parts.slice(1)){
   const sign=b.x<450?-1:1,w=abs(crest.x-b.x),rise=b.y-crest.y
   local(b.x,b.y,0,()=>{
    c.scale(sign,1)
    // A broad breaking wave rises from the waterline, with detached foam at the crest.
    const face=(x,y)=>[w*x,-rise*y]
    path([[-162,82],[-119,-12],face(.1,.12),face(.24,.43),face(.22,.62),face(.52,.55),face(.65,.86),face(.93,1.1),face(1.28,.96),face(1.37,.65),face(1.12,.76),face(1.01,.54),face(1.05,.25),[w+119,-37],[w+148,88]],'#1d83cd','#164485',7)
    path([[-114,33],face(.23,.15),face(.39,.46),face(.42,.31),face(.83,.94),face(1,.86),face(.74,.47),face(.75,.19),[w+87,47],[w+82,83],[-135,83]],ice)
    path([face(.57,.68),face(.68,.98),face(1,1.14),face(1.31,.97),face(1.38,.67),face(1.14,.74),face(1.02,.5),face(.95,.83),face(.76,.85)],white)
    for(let i=0;i<16;i++){
     const [x,y]=face(.5+i*.053,.63+.41*sin(i*.21))
     dot(x,y,9+16*abs(sin(T*13+i)),white)
     const f=(u*4+i*.27)%1
     dot(x-f*110,y-121*sin(PI*f),11*(1-f)+4,i%2?ice:white)
    }
   })
  }
 }
 // Draw the storm on the live collision footprint. Jitter is tied to the game
 // clock, so hitstop freezes the branches and a replay has identical forks.
 function cloud(x,y,size,lit){
  local(x,y,0,()=>{
   c.scale(size,size)
   for(const [r,col] of [[8,ink],[0,lit?'#9789ff':'#545369']]){
    dot(-48,0,36+r,col);dot(1,-18,51+r,col);dot(49,0,34+r,col)
    c.fillStyle=col;c.fillRect(-50,0,101,35+r)
   }
   line(-56,20,53,20,lit?white:'#b256ec',11)
  })
 }
 function fork(pts,phase,width){
  const lead=pts[0],tip=pts.at(-1)
  for(const [col,w] of [[ink,width+9],[sun,width],[white,width*.42]])path(pts,null,col,w,false)
  for(let i=2;i<pts.length-1;i+=3){
   const [x,y]=pts[i],side=(i+phase)%2?1:-1
   const branch=[[x,y],[x+side*38,y+12],[x+side*31,y+33],[x+side*70,y+54]]
   path(branch,null,ink,14,false);path(branch,null,sun,8,false)
  }
  star(...tip,33,sun);star(...tip,18,white)
 }
 function storm(z,wait){
  const phase=Math.floor((n-z.born)/10),pulse=(n-z.start)%54
  const pts=Array.from({length:3},(_,i)=>[z.x+cos(z.a+i*TAU/3)*z.r,z.y+sin(z.a+i*TAU/3)*z.r])
  const x=z.x,y=z.y,top=max(56,y-z.r-110)
  // Ground sparks mark the contracting perimeter, leaving clear air between forks.
  for(let i=0;i<3;i++){
   const [u,v]=pts[i],[a,b]=pts[(i+1)%3]
   for(const f of [.25,.5,.75])dot(u+(a-u)*f,v+(b-v)*f,5,wait?'#5949be':'#ffbf23')
  }
  for(const [u,v] of pts)dot(u,v,12,wait?'#5949be':sun)
  if(!wait){
   const target=enemy(s,z.p)
   const hit=target.hit===n&&z.next>n
   const tx=hit?target.x:x,ty=hit?target.y:y
   const bolt=[[x,top]]
   for(let i=1;i<8;i++){
    const q=i/8
    bolt.push([x+(tx-x)*q+sin(i*17+phase*9)*35+(i%2?12:-12),top+(ty-top)*q])
   }
   bolt.push([tx,ty])
   if(!wait)fork(bolt,phase,pulse<9||hit?32:19)
   for(let i=0;i<3;i++){
    const [u,v]=pts[i],dx=u-x,dy=v-y
    const branch=[[x,y],[x+.43*dx-.12*dy,y+.43*dy+.12*dx],[x+.54*dx+.07*dy,y+.54*dy-.07*dx],[u,v]]
    path(branch,null,'#5949be',17,false);path(branch,null,sun,10,false)
   }
   if(pulse<10||hit){star(tx,ty,70,white,7,.33,T);star(tx,ty,44,sun)}
  }
  cloud(x,top,wait?.65+.35*clamp((n-z.born)/27):1,!wait&&pulse<12)
 }
 function specialFinale(z){
  if(s.signature&&z.p.name==='Nimbus'){
   for(let i=0;i<z.parts.length;i+=10){
    const row=z.parts.slice(i,i+10)
    fork([[row[0].b.x,row[0].b.y],...row.map(q=>[q.c.x,q.c.y])],Math.floor(n/10)+i,30)
   }
   for(let i=0;i<5;i++)cloud(90+180*i,41,1.12,z.parts.some(q=>Math.abs(q.b.x-90-180*i)<58))
   return true
  }
  const {p,parts,progress:u}=z,{b,c:e,r,angle}=parts[0]||{}
  switch(p.name){
   case 'Drift':stag(z);break
   case 'Anchor':ship(z);break
   case 'Brine':local(e.x,e.y,atan2(e.y-b.y,e.x-b.x),()=>{
    for(let i=0;i<(s.signature?4:16);i++)arc(-231-i*25,92*sin(i*4+T*5),9+i*.8,ice,6)
    if(!s.signature)c.scale(1,2.94)
    c.translate(-521,0);relic(c,p,T,521,1,true)
   });break
   case 'Dusk':local(b.x,208,PI/2,()=>beam(parts[1].c.y-208,parts[1].r,true));moonlight(b.x,b.y,r);break
   case 'Zip':trap(b.x,b.y,r,clamp((u-.32)*3.7));break
   case 'Vortex':funnel(b.x,b.y,r);break
   case 'Nova':
    for(const {b,r,angle:f} of parts)if(f<1){
     alpha(1-f*.8,()=>{glow(b.x,b.y,1.4*r,p.c);star(b.x,b.y,r,ink,8,.48);star(b.x,b.y,r*.94,sun,8,.49);star(b.x,b.y,r*.64,white,8,.39);arc(b.x,b.y,162*f,p.c,6)})
    }break
   case 'Tilt':{
    for(const [i,[x,y]] of [[120,237],[756,506],[121,661],[780,156],[450,450]].entries()){
     const lit=i<angle/100
     dot(x,y,56,ink);dot(x,y,48,lit?sun:p.c);dot(x,y,32,ink)
     star(x,y,26,lit?white:sun,5,.54)
    }
    if(angle===500){alpha(.27,()=>dot(b.x,b.y,r,sun));arc(b.x,b.y,r,sun,20)
     for(let i=0;i<19;i++)star(b.x+r*cos(i*2.4),b.y+r*sin(i*2.4),27,white)}
    fx.point(p,b.x,b.y,55,T,1,u,'pinball')
    // Keep the rolling score on the table, shifting only when a fighter covers it.
    const crowded=s.balls.some(p=>abs(p.x-450)<175&&p.y<218)
    const scoreY=crowded?746:90
    label(angle,450,scoreY,angle===500?107:75,sun,10,333);break}
   case 'Toot':
    for(const [j,q] of parts.entries()){
     const {x,y}=q.b
     if(q.type==='engine')fx.point(p,x,y,q.r,q.angle,j,u,'train')
     else local(x,y,0,()=>{
      path([[-47,-36],[47,-36],[47,24],[-47,24]],q.color,ink,6)
      line(-47,-36,47,-36,sun,9)
      for(let i of [-1,1]){dot(i*27,27,16,ink);dot(i*27,27,8,white);line(i*27,-21,i*27,1,ice,18)}
     })
    }break
   case 'Doodle':
    for(const [j,id] of (z.sketches||[0,1,2]).entries()){
     if(u*2.15-j*.52<1)continue
     local([225,675,450][j],[251,292,650][j],0,()=>{
      if(id===0){
       for(let side of [-1,1]){
        dot(58*side,-7,19,ink);dot(54*side,-11,7,white)
        for(let k of [-1,1])line(104*side,30+k*12,197*side,30+k*28,ink,7)
       }
       path([[-15,18],[15,18],[0,37]],pink,ink,5)
      }
      if(id===3){dot(0,-61,33,ink);dot(0,-61,24,ice);star(0,119,46,sun)}
      if(id===2)for(let k=-1;k<=1;k++)star(k*88,41,28,sun,5,.55)
      if(id===4)arc(-78,-51,28,white,10,PI,PI*1.6)
      if(id===5)star(0,0,61,sun,5,.52,-PI/2)
     })
    }
    for(const {b,c:e,color,pen} of parts){
     line(b.x,b.y,e.x,e.y,ink,36);line(b.x,b.y,e.x,e.y,color,26)
     if(pen)fx.point(p,e.x+37,e.y-37,57,2.35,1,u,'pen')
    }break
   default:return false
  }
  return true
 }
 function spectacle(z){
  const {p,parts,start,end,progress}=z
  const wait=n<start
  const strength=(wait?.35+.32*(1-(start-n)/44):z.struck?.43+.57*exp(-(n-z.struck)/17):1)*clamp((end-n)/16)
  if(s.showcase&&p.name==='Wisp')return starWeave(c,z,n)
  if(s.showcase&&p.name==='Mason'&&!wait)return masonry(c,z,n,true)
  if(s.signature&&(gardenRail(c,z,n,true)||finishArt(c,z,n)))return
  if(wait){
   const r=107+(start-n)*2
   alpha(.4,()=>glow(z.x,z.y,r*1.55,p.c))
   for(let j=0;j<4;j++)arc(z.x,z.y,r,p.c,7,j*PI/2+T,j*PI/2+T+.82)
   local(z.x,z.y,0,()=>{c.scale(1.65,1.65);emblem(p,0)})
   return
  }
  // Keep the moving silhouette legible after an early hit.
  if(p.name==='Ember'||p.name==='Wisp'){
   alpha((z.struck?.79:1)*clamp((end-n)/16),()=>p.name==='Ember'?phoenix(z):bear(z))
   return
  }
  alpha(z.struck?strength*.51+.46*clamp((end-n)/16):strength,()=>{
   if(s.signature&&p.name==='Foil'){
    for(const {b,c:e,type} of parts)if(!type)local(b.x,b.y,atan2(e.y-b.y,e.x-b.x),()=>{
     const len=dist(b,e)
     line(0,0,len,0,sun,38)
     c.translate(-40,0);relic(c,p,T,len+40)
    })
    return
   }
   if(s.signature&&p.name==='Slice'){
    for(const {b,c:e} of parts)if(dist(b,e)>400)local(b.x,b.y,atan2(e.y-b.y,e.x-b.x),()=>{
     const len=dist(b,e)
     path([[0,-24],[len-94,-24],[len,0],[len-94,24],[0,24]],'#a6bad1',ink,9)
     line(10,-12,len-94,-12,white,10)
    })
    for(const side of [-1,1]){
     arc(56,z.y+side*79,48,ink,37);arc(56,z.y+side*79,48,'#f14248',21)
    }
    dot(56,z.y,31,ink);dot(56,z.y,17,sun)
    return
   }
   if(specialFinale(z)||fx.finale(z))return
   if(p.name==='Hiss'){
    // Overlap scales toward the head so the eyes and fangs stay visible.
    for(let j=parts.length-1;j>=0;j--){
     const {b,angle,color}=parts[j]
     local(b.x,b.y,angle,()=>{c.scale(j?.68:.98,j?.74:1);serpent(j===0,color)})
    }
   }else for(const {b,r,angle} of parts)local(b.x,b.y,angle,()=>{
    c.scale(r/60,cos(angle)<0?-r/60:r/60)
    shark(T+angle,exp(-abs(progress-.76)*14))
   })
  })
 }
 function hero(p){
  if(!p.hp)return
  const other=enemy(s,p),name=p.form||p.name,spec=roster[name],col=spec.c
  let hurt=exp(-(n-p.hit)/18),bank=exp(-(n-p.bank)/11),fire=exp(-(n-max(p.cast,p.cue??-500))/19)
  let ready=clamp(1-(p.next-n)/28)*(p.next>n&&!passives.has(p.name)?1:0),bounce=sin(T*7+p.i*2),q=clamp((post-28)/56)
  let ease=q*q*(3-2*q),x=p.x+(450-p.x)*ease,y=p.y+(404-p.y)*ease
  if(p.spec.boss)return bossArt(c,p,n,true,x,y,portrait?39:p.r*(1+.5*ease),plain)
  let size=p.r/54*(1+.81*ease+.055*bounce+.14*fire-.067*ready)
  if(!plain&&(!spec.style||spec.style==='blade')){flourish(p,name,ready,fire);signature(p,name,ready)}
  if(p.i&&matchColor&&!portrait&&!s.done){arc(x,y,p.r+9,white,5);arc(x,y,p.r+14,ice,2)}
  if(!s.done&&(p.shield>n||p.reflect>n)){
   let col=p.shield>n?ice:'#da8bff'
   alpha(.19,()=>dot(x,y,p.r+25,col));arc(x,y,p.r+24,col,5)
   for(let j=0;j<3;j++)arc(x,y,p.r+30,white,4,T*5+2.09*j,T*5+2.09*j+.67)
  }
  if(ready>.01&&!s.done&&!s.signature)alpha(ready*.53,()=>glow(x,y,133,col))
  if(!plain&&!s.done&&p.dash>n)for(let j=1;j<5;j++){
   let o=p.trail.at(-j*2);if(o)alpha(.27/j,()=>{art(name,0,o.x,o.y,109);art(name,1,o.x,o.y,94)})
  }
  if(plain){
   const radius=p.r*(1+.81*ease)
   // B1 circles are painted with their HP on the high-resolution layer.
   if(circles){
    return
   }
   // Keep the number clear. All identifying marks sit behind the body.
   local(x,y,0,()=>{
    c.scale(radius/54,radius/54)
    const gold='#ffbf2b',mint='#46dc98',rim='#211833'
    if(name==='Thorn')for(let i=0;i<9;i++)local(0,0,i*TAU/9+T*.53,()=>path([[43,-12],[72+fire*9,0],[43,12]],tone(p),rim,4))
    if(name==='Pip')local(0,-48,.12*sin(T*5),()=>{line(0,1,-4,-20,rim,6);path([[0,-9],[12,-24],[31,-23],[20,-9]],mint,rim,4)})
    if(name==='Halo')local(0,-66+3*sin(5*T),-.14,()=>{
     c.beginPath();c.ellipse(0,0,37,9,0,0,TAU);c.strokeStyle=rim;c.lineWidth=10;c.stroke();c.strokeStyle=gold;c.lineWidth=5;c.stroke()
    })
    if(name==='Bloom')for(let i=-2;i<=2;i++)local(0,0,i*.47,()=>{dot(0,-54,16,rim);dot(0,-54,12,'#ff7195')})
    if(name==='Toot'){path([[-22,-45],[-26,-74],[-8,-74],[-8,-45]],rim);line(-30,-71,-4,-71,gold,5);dot(-17,-87-8*sin(T*8),7,'#96accb')}
    if(name==='Pack')path([[-21,-44],[-7,-67],[16,-80],[13,-44]],tone(p),rim,4)
    if(name==='Nimbus')path([[-19,-44],[1,-79],[23,-78],[6,-62],[21,-62],[0,-42]],gold,rim,4)
    for(let j of [-1,1])local(0,0,0,()=>{
     c.scale(j,1)
     if(name==='Buzz'){line(18,-42,36,-65,rim,5);dot(36,-65,7,rim);dot(36,-65,4,gold);local(44,-17,-.54+.38*sin(37*T),()=>{dot(15,0,23,rim,13);dot(15,0,20,'#adf6ff',10)})}
     if(name==='Toad'){dot(32,-43,19,rim);dot(32,-43,15,white);dot(32,-46,8,rim)}
     if(name==='Doze'){dot(54,-22,18,rim,12);dot(54,-22,14,'#ffc1bc',8)}
     if(name==='Ember'||name==='Crash')path([[14,-46],[37,-61],[49,-77],[48,-55],[36,-33]],name==='Crash'?'#fae4ab':gold,rim,4)
     if(name==='Drift'){line(24,-40,34,-76,rim,9);line(30,-54,51,-63,rim,9);line(24,-40,34,-76,'#8ceaff',5);line(30,-54,51,-63,'#8ceaff',5)}
     if(name==='Nova')star(67,-23+6*sin(T*4+j),12,gold)
    })
   })
   dot(x,y,radius+3,ink);dot(x,y,radius-2,hurt>.61?white:tone(p))
   return
  }
  local(x,y,p.stun>n?.2*sin(32*T):p.dash>n&&name==='Rollo'?T*17:.08*bounce+clamp(p.vx/1100)*.08,()=>{
   let squash=1+.18*bank-.15*hurt+.09*fire
   c.scale(size*squash*p.side,size/squash)
   if(name==='Maw'){
    local(0,0,-.28,()=>{
     c.beginPath();c.ellipse(0,0,89,24,0,0,TAU);c.strokeStyle='#ff9032';c.lineWidth=9;c.stroke()
    })
   }
   if(!plain&&name==='Nectar'){
    for(let j of [-1,1])local(j*38,0,j*(s.latch?.p===p?-.74:.38*sin(T*16)),()=>{
     c.scale(j,1);path([[0,-6],[56,-42],[49,-10],[58,6],[32,4],[22,30],[0,7]],'#982466',pink,3)
     line(1,1,38,-17,pink,3)
    })
   }

   if(spec.style==='form'){
    const current=p.form?{...p,name,spec,c:col}:p
    const beat=max(fire,passives.has(name)?bank:exp(-abs(n-p.cast-27)/11))
    creature(c,current,T,beat,ready,hurt,(n+spec.j*31)%347<9)
    if(hurt>.26)alpha(hurt*.36,()=>dot(0,0,51,white))
    return
   }
   art(name,0,0,0)
   let blink=(n+spec.j*31)%347<10
   local(4+min(6,abs(other.x-p.x)/70),1+clamp((other.y-p.y)/450)*5-fire*3,0,()=>{
    if(hurt>.47){
     for(let j of [-1,1])for(let u of [-1,1])line(19*j-8,-7*u,19*j+8,7*u,ink,5)
     dot(0,21,9,ink,6)
    }else if(blink){for(let j of [-1,1])arc(j*19,-3,11,ink,5,.33,2.81);arc(0,14,11,ink,4,.3,2.84)}
    else art(name,1,0,0,95)
    if(name==='Nimbus')path([[-13,-58],[10,-58],[0,-44],[11,-44],[-9,-24],[-4,-39],[-17,-39]],sun,ink,2)
    if(p.pull>CAPTURE){for(let f of [-1,1])line(7*f,-10,30*f,-21,sun,5);dot(0,21,23,ink,22*p.pull);for(let j of [-1,1])path([[j*7,12],[j*19,11],[j*12,25]],white)}
   })
   const u=spec.action
   if(!spec.weapon&&!handProps.has(name)&&!['Foil','Halo','Grind','Coil','Maw','Nectar','Thorn','Nimbus','Ember','Vortex'].includes(name)){
    let swing=fire*1.05+ready*-.42
    local((u==='jab'||u==='stretch'?28*fire:u==='recoil'?-16*fire:0),u==='slam'?17*fire:4*bounce,
       u==='spin'?T*2.9+fire*1.7:u==='cut'?swing-.22:u==='wiggle'?bounce*.16:.06*bounce,()=>{
      let grow=1+.32*fire-.11*ready;c.scale(grow,grow);art(name,2,0,0)
    })
   }
   if(name==='Maw')local(0,0,-.28,()=>{
    c.beginPath();c.ellipse(0,0,89,24,0,0,PI);c.strokeStyle='#ff9734';c.lineWidth=8;c.stroke()
    for(let j=0;j<p.charge;j++){let a=T*4+j*TAU/p.charge;pearl(89*cos(a),24*sin(a),8,sun)}
   })
   if(!spec.weapon&&!['Foil','Maw','Thorn','Nectar','Grind','Halo','Coil','Zenith','Drift','Nimbus','Ember','Filings','Bloom','Achoo','Flare','Atlas','Nacre','Puff','Butter','Nova'].includes(name))crest(p,spec,ready,fire)
   if(hurt>.16)alpha(hurt*.49,()=>dot(0,0,56,white))
  })
  if(!s.done&&p.slow>n){arc(x,y,p.r+9,ice,4);for(let j=0;j<5;j++)star(x+cos(j*1.25)*p.r,y+sin(j*1.25)*p.r,12,ice,6)}
  if(p.silence>n)label('×',x,y-64,42,pink,6)
  if(!s.done&&p.stun>n)for(let j=0;j<3;j++)star(x+cos(2.1*j+T*7)*47,y-p.r-18+sin(2.1*j+T*7)*10,12,sun,5,.5,T*6)
 }
 // A short fan follows the measured angular velocity, including reversals.
 function sweep(p,a,length,seconds){
  const turn=clamp(Math.abs(p.omega||0)*seconds,0,.65)*Math.sign(p.omega||0)
  if(!turn||p.deflect?.n>n-4)return
  local(p.x,p.y,a,()=>{
   // Two short arcs at the tip leave the blade's cutting edge unobstructed.
   for(let j=0;j<2;j++){
    const r=length*(j?.80:.96)
    for(let i=0;i<8;i++){
     const u=-turn*i/8,v=-turn*(i+1)/8
     alpha((j?.32:.58)*(1-i/8),()=>line(r*cos(u),r*sin(u),r*cos(v),r*sin(v),p.c,j?4:7))
    }
   }
  })
 }
 function weapon(p,w){
  if(w.type==='blade'){
   if(s.signature)sweep(p,w.a,p.arm?.length??p.reach,.039)
   if(!s.impact)for(let j=1;j<=5;j++)alpha((6-j)*.047,()=>local(p.x,p.y,w.a-j*.102,()=>{
    path([[57,-9],[p.reach-25,-10],[p.reach,0],[p.reach-25,11],[57,11]],ice,white)
   }))
   local(p.x,p.y,w.a,()=>{
    relic(c,p,T,p.arm?.length??p.reach)
    if(s.impact)return
    star(p.reach-8,0,12+4*sin(T*28),white)
    if(p.name==='Foil')for(let j=0;j<3;j++)star(62+(p.reach-70)*((j/3+T*.9)%1),0,8,white,4,.34,T*4)
   })
  }else if(w.type==='saw')roller(w.x,w.y,w.r,w.a,p.c)
  else pearl(w.x,w.y,w.r,p.c)
 }
 function missile(m){
  let {x,y,r,type,p}=m,col=m.color||p.c,a=atan2(m.vy,m.vx),age=(n-m.born)/HZ
  trail(m.trail,col,r*1.43)
  if(m.turned){arc(x,y,r+7,white,3);star(x,y-r-8,10,col)}
  if(m.frozen>n){arc(x,y,r+10,ice,4);star(x,y,r*1.4,white,6)}
  if(s.signature&&(drawShot(c,m,n)||castArt(c,m,n)))return
  if(type==='arcblade')return local(x,y,a,()=>{
   path([[-21,-52],[14,-21],[22,0],[14,21],[-21,52],[1,0]],ice,white,5)
  })
  if(m.model)return local(x,y,a,()=>{
   const id=m.model
   if(['Dealer','Inky','Pixel'].includes(id))return fx.point(p,0,0,max(21,r),id==='Dealer'?T*12:0,m.born,age,'shot')
   if(id==='Grove'){
    line(-86,0,-8,0,'#295849',10);line(-86,0,-8,0,sun,4)
    for(const j of [-1,1])path([[-54,0],[-76,j*15],[-94,j*12],[-79,0]],mint,ink)
    path([[-25,-11],[15,0],[-25,11]],white,ink);return
   }
   if(id==='Brine'||id==='Anchor'){
    for(let i=1;i<=4;i++)arc(-64-i*28,21*sin(i*3+T*12),3+2*i,ice,4)
   }
   if(['Anchor','Brine'].includes(id)){
    if(id==='Anchor')c.rotate(T*10)
    const length=s.signature?(id==='Anchor'?184:213):174
    c.translate(id==='Anchor'?-120:9-length,0);relic(c,m.source,T,length);return
   }
   const g=id==='Scope'?mint:sun
   line(-57,0,0,0,g,7);path([[-28,-11],[0,-11],[14,0],[0,11],[-28,11]],g,ink)
   line(-21,-5,1,-5,white,5)
  })
  if(type==='fire'&&p.name==='Ember')return flame(x,y,r,a,age)
  if(type==='fire'){
   for(let i=0;i<7;i++){
    let g=(i*.39+age*5)%1
    alpha(1-g,()=>dot(x-cos(a)*78*g+sin(i*4)*13,y-sin(a)*78*g+cos(i*4)*13,15*(1-g),i%2?sun:pink))
   }
  }
  if(type==='hook'){
   line(p.x,p.y,x,y,col,3)
   if(p.name==='Bobber')local(x,y,a,()=>{arc(-8,0,19,ink,11,-1.6,2);arc(-8,0,19,sun,6,-1.6,2);path([[-23,21],[-7,19],[-17,6]],white,ink)})
  }
  if(type==='star'&&p.name==='Wisp')trail(m.trail,white,12)
  local(x,y,a,()=>{
   c.scale(r/20,r/20)
   switch(type){
    case 'bat':
     c.rotate(-a);for(let i of [-1,1]){let h=23*sin(T*32);path([[0,-6],[i*29,-12+h],[i*21,11+h*.65],[i*13,6+h*.4],[i*8,15],[0,8]],col,white,2)}
     dot(0,0,9,ink);dot(3,-1,3,pink);break
    case 'mini':
     if(p.name!=='Pack'){
      c.rotate(-a);art(p.name,0,0,0,44);art(p.name,1,0,0,37)
      if(m.d>6)arc(0,0,25,sun,3);break
     }
     c.scale(.36,cos(a)<0?-.36:.36);shark(T+x*.001,.5+.5*sin(T*18));break
    case 'paint':
     c.rotate(-a);star(0,0,25,col,7,.7,T*3);dot(-6,-1,5,white);dot(6,-1,5,white);dot(-5,0,2,ink);dot(7,0,2,ink);arc(0,4,7,ink,2,.2,2.9);break
    case 'germ':star(0,0,25,col,8,.58,T*4);dot(0,0,13,ink);c.rotate(-a);dot(-5,0,3,white);dot(5,0,3,white);break
    case 'egg':c.rotate(-a+sin(T*14)*.25);dot(0,0,17,white,22);path([[-15,1],[-6,-4],[0,4],[8,-1],[16,5]],null,col,4,false);break
    case 'tick':
     if(p.name==='Sip'){arc(0,0,15,pink,8);dot(0,0,8,ink);arc(0,0,20,white,3,T*12,T*12+3)}
     else{for(let j of [-1,0,1])line(j*10+4,-22,j*10-4,22,col,5);pearl(0,0,16,ink);dot(9,0,5,pink)}break
    case 'copy':
     c.rotate(-a);c.scale(cos(a)<0?-1:1,1);art(m.copy||p.name,0,0,0,42);art(m.copy||p.name,1,0,0,38);break
    case 'bee':if(p.name==='Dune'){dot(0,0,22,sun,16);arc(0,0,15,ink,3);line(-15,0,14,0,ink,3);break}dot(-6,-12,7,white,10+6*sin(T*45));dot(0,0,18,sun,13);line(-4,-11,-4,11,ink,6);dot(8,-2,4,ink);break
    case 'petal':
     if(p.name==='Bloom'){c.rotate(T*7);dot(0,0,20,col,10);line(-15,0,12,0,white,2);break}
     c.rotate(T*8);arc(0,0,17,col,8,-2,2);break
    case 'boomer':
     if(p.name==='Undertow'){arc(0,0,21,col,7,-1.6,1.6);arc(0,0,25,white,3,-1.62,1.62);break}
     c.rotate(15*T);path([[-22,-22],[20,-8],[24,5],[-18,23],[-9,4],[-9,-5]],col,white,3);break
    case 'bone':line(-20,0,20,0,white,9);for(let j of [-1,1])for(let i of [-1,1])dot(i*18,j*6,7,white);break
    case 'crane':path([[-21,-17],[0,-3],[22,-14],[9,3],[17,19],[-19,5]],white,col);break
    case 'wing':path([[-24,-22],[23,0],[-17,23],[-11,5]],col,white);break
    case 'rgb':star(0,0,26,col,6,.8,age*6);dot(0,0,10,white);break
    case 'bank':pearl(0,0,m.r,col);c.rotate(-a);label(m.d,0,0,23,ink);break
    case 'plane':path([[26,0],[-17,-17],[-6,0],[-17,17]],white,col);line(-6,0,16,0,col,2);break
    case 'saw':roller(0,0,23,19*T,col);break
    case 'spark':case 'star':star(0,0,24,sun,5,.51,T*7);star(0,0,12,white);break
    case 'drop':case 'fire':path([[-38,0],[0,-15],[7,15]],col);dot(0,0,16,col);dot(2,0,10,type==='fire'?sun:white);break
    case 'shell':c.rotate(7*T);pearl(0,0,20,col);arc(0,0,14,ink,3,0,5);arc(2,0,7,ink,3,-2,3);break
    case 'x':c.rotate(-a);for(let j of [-1,1]){line(-19,19*j,19,-19*j,col,13);line(-19,19*j,19,-19*j,white,4)}break
    case 'pie':case 'coin':case 'token':case 'die':
     c.rotate(-a);if(type==='die'){c.fillStyle=white;c.fillRect(-18,-18,36,36)}else pearl(0,0,20,type==='coin'?sun:col)
     if(m.label!==undefined)label(m.label,0,0,26,ink,0,36);else arc(0,0,14,white,3);break
    case 'seed':dot(0,0,19,col,11);arc(0,0,11,white,3,4.1,5.8);break
    case 'feather':path([[-21,-14],[10,-8],[23,0],[6,11],[-8,14],[-1,5],[-20,7]],col,white,2);line(-20,0,16,0,white,3);break
    case 'shard':c.rotate(T*9);path([[-14,-12],[22,-5],[-17,18]],col,white,3);break
    case 'needle':line(-23,0,25,0,white,6);arc(-17,0,6,col,4);if(m.pin)line(-18,0,-53,4*sin(T*29),pink,4);break
    case 'slug':for(let j=0;j<m.banks;j++)line(-30-j*10,-7,-30-j*10,7,col,4)
    case 'round':
     path([[-29,-7],[5,-11],[24,0],[5,11],[-29,7]],col,white,3);break
    case 'ice':star(0,0,26,white,6,.46,T*6);pearl(0,0,13,ice);break
    case 'glass':case 'ink':case 'pearl':
     glow(0,0,36,col);pearl(0,0,19,col);arc(0,0,23,white,2,T*6,T*6+4);star(7,-8,11,white);break
    case 'card':c.rotate(T*11);c.fillStyle=white;c.fillRect(-14,-22,28,44);path([[0,-14],[10,0],[0,14],[-10,0]],pink);break
    case 'hook':arc(0,0,17,white,6,-1.65,2.84);path([[-21,12],[-11,-6],[-7,13]],sun);break
    case 'lasso':arc(0,0,20,sun,4);arc(0,0,15,col,2);break
    case 'fork':for(let j of [-1,0,1])line(-10,14*j,20,14*j,white,5);line(-10,-15,-10,15,col,6);line(-26,0,-10,0,col,6);break
    case 'cake':c.rotate(-a+sin(T*12)*.33);dot(0,2,24,'#ca671e',11);dot(0,-3,24,'#ffca68',9);line(-5,-7,5,-7,white,7);break
    case 'code':c.rotate(-a);label('[ ]',0,0,36,mint,5);break
    case 'apple':dot(0,0,19,pink);dot(-4,-17,5,mint,10);dot(5,-5,4,white);break
    default:pearl(0,0,19,col);art(p.name,3,0,0,40)
   }
  })
 }
 function piece(z){
  const age=clamp((n-z.start)/(z.end-z.start)),wait=n<z.start
  const col=tone(z.p),pulse=1-clamp((n-(z.struck??-100))/19)
  const flash=wait?.35:1
  if(wait&&!s.impact){
   const q=clamp((z.start-n)/27)
   alpha(.68*q,()=>{c.save();c.imageSmoothingEnabled=false
    const d=60+36*q
    c.drawImage(badge(c,roster[z.design]),z.center.x-d/2,z.center.y-d/2,d,d);c.restore()})
  }
  // Use the actual collision endpoints. Anticipation previews stay translucent.
  c.save()
  c.globalAlpha*=flash*min(1,(1-age)*8)*(1-(z.ringOut?.31:.58)*Number(z.next===Infinity)+pulse*.51)
  c.lineCap='round';c.lineJoin='round'
  if(s.signature&&(gardenRail(c,z,n)||castArt(c,z,n))){c.restore();return}
  if(z.design==='Rift')fx.cosmos(z.parts,age)
  if(!s.signature&&z.design==='Bang')alpha(.35,()=>{
   for(let k=-2;k<=2;k++)line(0,z.center.y+k*43,900,z.center.y+k*43,col,4)
  })
  if(z.design==='Spot'){
   const [first,last]=[z.parts[0],z.parts[10]]
   const {x,y}=first.b
   alpha(.32,()=>path([[x,y],[first.c.x,first.c.y],[last.c.x,last.c.y]],col))
   for(const b of [first,last])line(x,y,b.c.x,b.c.y,white,4)
  }

  if(z.design==='Nova'){
   const a=z.parts.map(q=>[q.b.x,q.b.y])
   alpha(.34,()=>path([a[0],a[1],a[3],a[2]],null,col,5))
  }
  if(z.design==='Knuckle'){
   const tip=z.parts.at(-1).b
   const d=dist(z.o,tip)
   local(z.o.x,z.o.y,atan2(tip.y-z.o.y,tip.x-z.o.x),()=>{
    const spring=Array.from({length:23},(_,i)=>[i*d/22,i%2?18:-18])
    path(spring,null,ink,14,false);path(spring,null,'#9eaac5',7,false)
    line(0,0,d,0,col,6)
   })
  }

  if(z.design==='Spin'){
   const {x,y}=z.center
   arc(x,y,318,col,7)
   for(let j=0;j<32;j++)pearl(x+318*cos(j*TAU/32),y+318*sin(j*TAU/32),6,(j+Math.floor(T*15))%4?ink:sun)
  }
  if(z.design==='Hiss'){
   for(let i=z.parts.length-1;i>=0;i--){
    const q=z.parts[i],prev=z.parts[i-1],next=z.parts[i+1]
    if(q.broken)continue
    const a=next?atan2(q.b.y-next.b.y,q.b.x-next.b.x):prev?atan2(prev.b.y-q.b.y,prev.b.x-q.b.x):0
    local(q.b.x,q.b.y,a,()=>serpent(i===0,col))
   }
   c.restore();return
  }
  for(const [partIndex,part] of z.parts.entries()){
   if(part.broken||part.skin==='spotlight')continue
   const {b,c:end,w:r,skin:k}=part,h=part.color||col,d=dist(b,end),a=atan2(end.y-b.y,end.x-b.x)
   local(b.x,b.y,a,()=>{
    const bar=(w,fill)=>line(0,0,d,0,fill,w)
    const box=(x,y,w,h,fill,stroke=ink,j=4)=>path([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],fill,stroke,j)
    if(s.signature&&z.design==='Toot'&&k==='domino'){
     fx.point(z.p,d/2,-10,46,0,0,age,'train');return
    }
    if(k==='joust')return
    if(k==='sunbeam'||k==='moonbeam'){if(part.live||k==='sunbeam'&&age<.31)beam(d,r,k==='moonbeam');return}
    if(k==='moonDisc'){moonlight(0,0,r);return}
    if(k==='twister'){funnel(0,0,r);return}
    if(k==='rails'){rail({x:0,y:0},{x:d,y:0});return}
    if(k==='wing'){
     const spread=15+10*Math.abs(sin(age*21+partIndex))
     for(const side of [-1,1]){
      const wing=(x,y,w,h,color)=>box(side*x-(side<0?w:0),y,w,h,color,ink,4)
      wing(2,-21,spread,22,'#ff79c5')
      wing(2,1,spread*.7,14,'#c696ff')
      wing(7,-16,6,7,white)
     }
     box(-3,-10,6,22,ink);return
    }
    if(k==='pixieStar'){
     local(0,0,age*3,()=>{
      star(0,0,r+5,ink,4,.46);star(0,0,r,'#ffd235',4,.45)
      star(0,0,r*.6,white,4,.4)
     });return
    }
    if(k==='littleStar'){
     const flash=part.live
     if(flash)glow(0,0,92,sun)
     star(0,0,r+6,ink,5,.5,-PI/2);star(0,0,r,flash?sun:col,5,.49,-PI/2)
     star(0,0,r*.52,white);return
    }
    if(k==='jawTrap'){trap(0,0,r,z.snapped==null?0:clamp((n-z.snapped)/17));return}
    if(k==='mooring'){
     if(z.p.moor){
      const d=dist(z.p,b)
      local(0,0,atan2(z.p.y-b.y,z.p.x-b.x),()=>{
       line(0,0,d,0,ink,10)
       for(let x=8;x<d;x+=23){arc(x,0,10,ink,7);arc(x,0,10,sun,3)}
      })
      arc(0,0,51,sun,9);star(0,0,40,col)
     }
     return
    }
    if(k==='sunEdge'){line(0,0,d,0,'#f05e19',32);line(0,0,d,0,sun,22);line(0,0,d,0,white,9);return}
    if(k==='paperBoat'){
     path([[-69,-12],[0,5],[67,-13],[37,32],[-33,32]],white,ink,5)
     path([[-39,-4],[8,-54],[37,-7],[0,5]],ice,ink,5);line(-32,34,30,34,col,8);return
    }
    if(k==='paperFrog'){
     for(let j of [-1,1]){path([[0,18],[j*57,40],[j*40,-44],[0,-19]],mint,ink,5);dot(29*j,-17,7,ink)}
     path([[-36,12],[0,0],[36,12],[0,31]],white,ink,4);return
    }
    if(!part.live)c.globalAlpha*=.41
    if(fx.regular(z,k,h,d,r,partIndex,age))return
    if(d>0){
     switch(k){
     case 'ram':
      local(d*.5,0,PI,()=>{c.scale(.8,.8);creature(c,z.p,T,1)});return
     case 'domino':box(0,-r,d,r*2,white);line(d*.5,-r,d*.5,r,ink,4);for(let j of [.18,.33,.74])dot(d*j,0,8,ink);return
     case 'cheese':bar(28,h);dot(d,0,19,'#c6742e');return
     case 'bamboo':
      bar(2*r,'#367552');bar(r*1.45,h);line(0,-7,d,-7,mint,6)
      for(let i=36;i<d;i+=81){
       line(i,-r-2,i,r+2,ink,10);line(i,-r,i,r,sun,5)
       const j=i%2?1:-1
       path([[i,0],[i+23,j*32],[i+57,j*45],[i+30,12*j]],h,ink)
      }
      return
     case 'twig':bar(2*r,'#ad7948');for(let i=0;i<d;i+=61)line(i,-r,i,r,ink,4);return
     case 'petal':dot(d/2,0,d*.61,h,r);dot(d*.55,-r*.24,d*.45,'#ff96bd',r*.58)
      line(0,0,d*.72,0,white,4);line(.4*d,0,d*.62,-r*.54,white,3);return
     case 'playing':box(0,-r,d,r*2,white);path([[d*.5-16,0],[d*.5,-12],[d*.5+16,0],[d*.5,12]],h);dot(9,0,5,h);dot(d-9,0,5,h);return
     case 'brick':box(0,-r,d,r*2,z.p.spec.dark);box(0,-r,d-6,r*2-8,h);line(5,-r+7,d-6,-r+7,white,5);dot(d*.73,7,4,z.p.spec.dark);return
     case 'paint':bar(2*r,h);line(0,-r*.56,d,-r*.56,white,8)
      for(let j=0;j<7;j++)line(d*j/7,r-5,d*j/7,r+4+13*sin(j*8+age*5),h,10);return
     case 'bridge':
      box(0,-r,d,r*2,'#925031')
      for(let i=0;i<d;i+=46){box(i,-r,min(45,d-i),r*2,'#e39c55');line(i,-r+6,min(i+41,d),-r+6,sun,5);dot(i+7,12,4,ink)}
      line(0,r-3,d,r-3,h,7);return
     case 'lance':
      path([[0,-r],[d-33,-11],[d+14,0],[d-33,11],[0,r]],h,ink,5)
      for(let i=27;i<d-39;i+=37){const width=r*(1-.53*i/d);line(i-9,-width,i+9,width,white,11)}
      path([[d-40,-16],[d+17,0],[d-40,16]],ice,white);line(d-40,0,d,0,ink,3)
      path([[9,-18],[10,-52],[70,-35],[55,-20]],'#f74865',ink,4);return
     case 'sand':bar(2*r,'#bc672b');bar(1.56*r,'#ffa94a');bar(.9*r,'#ffdf8e')
      if(Math.floor(b.x/11.25)%3===0)box(0,-r-19-13*cos(age*13+b.x),8,7,'#ffe1a4',null);return
     case 'gum':
      bar(20,h);bar(6,white);dot(0,0,31,h);dot(-8,-7,9,white);return
     case 'chain':case 'rope':case 'cord':
      bar(5,h)
      if(k!=='cord')for(let i=0;i<d;i+=25)arc(i,0,11,h,5)
      return
     case 'car':case 'engine':
      box(0,-23,d,47,h);box(6,-37,d-17,26,h);line(7,10,d-6,10,ink,5)
      for(let i=14;i<d-17;i+=22)box(i,-31,14,15,ice,ink,3)
      for(let i of [15,d-16]){dot(i,26,14,ink);arc(i,26,11,white,4);dot(i+6*cos(T*13),26+6*sin(T*13),4,h)}
      if(k==='engine'){box(d-19,-58,15,45,h);box(d-23,-64,23,10,white)
       for(let j=0;j<4;j++){const q=(T*2+j*.25)%1;alpha(1-q,()=>dot(d-12-86*q,-69-68*q,9+20*q,white))}
       path([[d,0],[d+23,25],[d,25]],h,white)}
      return
     case 'key':
      box(0,-r,d,2*r,h)
      box(max(0,d-79),-r,65,2*r,sun)
      line(8,0,d-8,0,ink,4);return
     case 'spear':
      if(z.design==='Brine'){
       bar(r*1.8,h);line(3,-6,d-22,-6,white,4)
       path([[d-51,-25],[d+10,0],[d-51,25],[d-35,0]],sun,ink)
       path([[d-39,-18],[d+8,0],[d-32,0]],white);return
      }
     case 'arrow':case 'needle':case 'tine':case 'claw':case 'knife':case 'flame':
      path([[0,-r],[d*.74,-r*.84],[d+9,0],[d*.74,r],[0,r]],h,white,3)
      if(k==='arrow')path([[d-60,-51],[d,0],[d-60,51]],null,white,9,false)
      if(k==='flame')path([[0,-10],[d*.61,0],[0,10]],sun)
      if(k==='knife')line(0,-r,d*.8,-r*.86,white,8)
      return
     case 'bolt':lightning(0,0,d,0,h,19);return
     case 'comet':case 'ember':
      path([[0,0],[d,-r],[d,r]],h);bar(6,sun);return
     case 'cuff':case 'column':case 'slab':case 'vise':case 'rock':case 'plank':case 'shield':case 'hammer':case 'weight':case 'tooth':
      box(0,-r,d,r*2,h)
      line(1,-r*.72,d-1,-r*.72,white,5)
      if(k==='cuff'){pearl(17,0,7,sun);pearl(d-17,0,7,sun)}
      if(k==='column')for(let j of [-1,0,1])line(0,j*18,d,j*18,ink,6)
      if(k==='rock'||k==='vise'||k==='hammer'||k==='weight')for(let i=20;i<d;i+=46)line(i,-r*.36,i-15,r*.4,ink,10)
      if(k==='shield'||k==='plank')for(let i of [14,d-14])pearl(i,0,7,white)
      return
     case 'shadow':
      for(let j=0;j<9;j++){const t=(j+.5)/9;star(d*t,r*.5*sin(j*7),4+6*abs(cos(age*9+j)),white)}
      alpha(.49,()=>bar(r*2,h));for(let j of [-1,1])line(0,j*r,d,j*r,white,5)
      for(let i=24;i<d;i+=86)star(i,sin(i+T)*r*.63,15,h)
      return
     case 'crystal':
      if(z.design==='Rift'){bar(r*2.3,'#733d98');line(0,-r*.6,d,-r*.6,pink,9);line(0,0,d,0,white,5)}
      else{bar(r*1.8,h);bar(4,white);path([[d*.3,0],[d*.57,-23],[d*.45,0]],h)}
      return
     case 'glass':
      if(z.design==='Triad'){bar(2*r,h);line(0,-4,d,-4,white,4);path([[-14,0],[14,17],[14,-17]],sun,ink);return}
      if(z.design==='Facet'){path([[0,0],[d*.5,-r*1.3],[d,0],[d*.45,r]],h,white,4);path([[0,0],[d*.5,-r],[d,0]],white);star(0,0,12+13*abs(cos(T*5+b.x*.01)),h);return}
      path([[0,0],[d*.53,-22],[d,0],[d*.42,21]],ice,white,3);star(0,0,22,h);return
     case 'light':
      if(z.design==='Wisp'){
       path([[0,-7],[d*.5,-4],[d,0],[0,7]],mint,'#16648b',2)
       for(let i=0;i<d;i+=65){
        const x=i+((T*4+b.x*.03)%1)*61
        if(x<d)star(x,6*sin(x*.2),9,white)
       }
       return
      }
      bar(r*1.68,h);bar(4,white)
      if(z.design==='Arc'&&b.y<840&&cos(age*10+b.x*.015+b.y*.05)>.992)star(0,0,20,white)
      return
     case 'flux':case 'arch':case 'spiral':case 'spring':case 'chalk':case 'foam':case 'ink':
      bar(r*1.68,h);bar(k==='ink'?2:4,white)
      if(k==='foam')dot(d,0,12,white)
      if(k==='chalk')dot(d,0,9,sun)
      return
     case 'boot':bar(2*r,ink);bar(r*1.72,h);line(0,r*.68,d,r*.68,white,9);return
     case 'paddle':bar(2*r,h);dot(d,0,15,white);return
     default:bar(2*r+4,ink);bar(1.9*r,h);bar(4,white);return
     }
    }
    switch(k){
    case 'apple':dot(0,5,r,'#952044');for(let j of [-1,1])dot(j*12,-4,r*.72,pink,r*.92)
     line(0,-r*.7,6,-r*1.22,ink,8);path([[4,-39],[19,-58],[40,-57],[31,-42]],mint,ink);dot(-17,-19,7,white);break
    case 'snake':case 'scale':
     pearl(0,0,r,h);if(k==='snake'){for(let j of [-1,1]){dot(j*16,-6,12,white);dot(j*15,-5,6,ink)}path([[0,16],[0,55],[14,65]],null,pink,7,false);line(0,55,-14,65,pink,7)}break
    case 'frog':case 'sheep':case 'wasp':
     if(k==='sheep'){
      for(let j=0;j<9;j++)dot(31*cos(j*.7),24*sin(j*.7),23,white)
      dot(0,0,28,ink);for(let j of [-1,1])line(21*j,31,25*j,54,h,9)
     }else if(k==='wasp'){
      for(let j of [-1,1])local(j*11,-10,j*(.9+.62*cos(T*45+b.x)),()=>dot(0,-14,9,'#b0f5ff',18))
      dot(0,0,r,sun);line(-9,-16,-9,16,ink,7);line(0,8,0,18,ink,7)
     }else{dot(0,0,r,mint);arc(0,0,17,ink,6,0,PI)}
     for(let j of [-1,1]){let v=k==='frog'?-29:-7;dot(j*r*.41,v,r*.3,white);dot(j*r*.41,v,r*.14,ink)}
     break
    case 'lily':dot(0,0,r,'#5ac988',23);path([[0,0],[r,-16],[r,10]],ink);star(-15,-8,19,pink,6);break
    case 'pollen':star(0,0,r,h,9,.69,T);dot(0,0,9,sun);break
    case 'bell':{
     const tilt=sin(age*7+Math.floor(z.parts.indexOf(part)/2))
     c.rotate(.42*tilt)
     dot(-19*tilt,32,12,'#fb8834')
     dot(0,-8,34,'#e38922')
     path([[-33,-10],[-46,28],[46,28],[31,-14]],'#cc6825')
     dot(-5,-10,27,sun);path([[-32,-12],[-39,17],[20,17],[18,-14]],sun)
     box(-44,18,88,10,'#fff1a3');box(-21,-26,8,24,white);break}
    case 'berg':path([[-80,18],[-33,-37],[-20,-21],[21,-80],[87,18],[57,57],[-53,44]],ice,white,5);path([[-13,-31],[21,-80],[51,-30],[17,-47]],white);line(-78,20,81,20,white,5);break
    case 'glove':hand(0,0,r,h);arc(0,0,r*.84,white,7);break
    case 'jet':case 'crane2':
     c.rotate(z.sign===1?0:PI)
     if(k==='jet')path([[-38,-15],[-17,-10],[-7,-39],[6,-39],[10,-10],[43,0],[10,10],[6,39],[-7,39],[-17,10],[-38,15]],h,white,4)
     else{let v=36*cos(T*11+b.y*.014);path([[-43,-11],[-8,9],[4,-v],[19,4],[39,-29],[35,4],[6,22]],white,h,4);path([[6,22],[-31,v],[20,6]],h,white);path([[6,22],[1,v*.33],[20,6]],'#79a5d4');line(32,-19,40,-30,sun,5)}
     break
    case 'flight':path([[-24,-18],[24,0],[-24,18],[-10,0]],h,white);break
    case 'leaf':local(0,0,b.x<z.center.x?-2.7:-.5,()=>{path([[-43,0],[-9,-23],[51,0],[-6,22]],mint,white);line(-37,0,37,0,ink,4)});break
    case 'seedhead':for(let j=0;j<10;j++)line(0,0,21*cos(j*.63),21*sin(j*.63),white,3);dot(0,0,7,h);break
    case 'pixel':box(-r,-r,2*r,2*r,h,ink,2);break
    case 'speaker':box(-47,-78,94,156,h);for(let j of [-1,1]){dot(0,37*j,36,ink);arc(0,j*37,21+4*cos(T*31),white,6)}break
    case 'stone2':dot(0,0,42,h,24);line(-40,0,40,0,white,8);line(-16,-21,15,-34,sun,10);break
    case 'pepper':dot(0,0,r,'#ce3735');for(let j=0;j<4;j++)dot(15*cos(j*1.6),15*sin(j*1.6),4,'#ffad75');break
    case 'bolt2':star(0,0,r,white,6,.84,T*7);dot(0,0,10,ink);break
    case 'saw2':
     box(-24,-33,48,66,z.p.spec.dark)
     roller(0,0,r,T*14,h)
     for(let j=0;j<3;j++){const q=(age*6+j/3)%1;line(-z.sign*(29+36*q),-14+15*j,-z.sign*(33+43*q),-24+15*j,mint,5)}break
    case 'coin2':c.scale(.16+.84*abs(cos(T*8+b.x*.01)),1);dot(0,0,r,sun);arc(0,0,r-6,white,4);label('$',0,0,r*1.5,ink);break
    case 'sun2':glow(0,0,r*1.46,sun);dot(0,0,r,sun);for(let i=1;i<=5;i++){let v=i*r/6,w=Math.sqrt(r*r-v*v);line(-w,v,w,v,pink,6+i)}break
    case 'teeth':dot(0,0,r,h);dot(0,0,r*.82,ink,10+25*abs(sin(T*10+b.x)));for(let j of [-1,1])for(let i=-1;i<=1;i++)path([[i*21-9,j*22],[i*21+9,j*22],[i*21,j*6]],white);break
    case 'timer':dot(0,0,r,ink);arc(0,0,r,h,8);label(max(0,3-Math.floor(age*5.46)),0,0,83,white);break
    case 'double':{let who=(s.balls[z.victim]||enemy(s,z.p)).name;art(who,0,0,0,105);art(who,1,0,0,98);arc(0,0,r,h,6);break}
    case 'cake2':dot(0,0,51,'#b86320',29);dot(0,-10,51,'#ffcf78',22)
     if(part===z.parts.at(-1)){dot(0,-14,33,'#bd5928',12);line(22,-9,22,14,'#bd5928',9);box(-15,-32-12*abs(sin(age*14)),32,16,sun,white,2)}break
    case 'pearl2':pearl(0,0,r,'#ffe0eb');arc(0,0,r,h,5);break
    case 'castle':box(-54,-56,108,128,h);for(let j of [-1,0,1])box(j*42-12,-77,24,36,h);box(-17,-14,34,58,ink);break
    case 'suit':label(['♠','♥','♦','♣'][Math.abs(Math.floor(b.x/103))%4],0,0,106,h,4);break
    case 'corn':
     for(let j=0;j<5;j++){const a=T*4+j*TAU/5;dot(cos(a)*22,sin(a)*22,23,j%2?'#fff3bc':white)}
     dot(0,0,21,sun);star(0,0,21,h,5);break
    case 'seed':dot(0,0,r,sun,1.2*r);dot(-5,-4,8,white);break
    case 'uppercut':
     box(-r*.91,-r*.55,1.82*r,1.26*r,h,white,5);line(-r*.82,r*.52,r*.7,r*.52,sun,10)
     for(let j=-1.5;j<2;j++)box((j-.5)*r*.5,-r,r*.5,r*.82,h,ink,5)
     box(-r*.18,-r*.18,r*1.24,r*.56,h,ink,6)
     line(-r*.75,-r*.86,r*.75,-r*.86,white,6);break
    case 'lamp':pearl(0,0,46,col);dot(0,14,21,white);break
    case 'hub':pearl(0,0,52,sun);path([[-14,7],[0,-76],[14,7]],white,ink);break
    case 'flake':
     for(let j=0;j<6;j++)local(0,0,j*PI/3+T*1.6,()=>{line(0,0,r,0,ice,10);line(0,0,r,0,white,4);path([[r*.77,-12],[r*.5,0],[r*.77,12]],null,white,5,false)})
     break
    case 'clone':case 'ghost':case 'husk':
     alpha(k==='husk'?.46:.85,()=>{art(z.p.name,0,0,0,2*r);art(z.p.name,1,0,0,1.74*r)})
     if(k==='husk')path([[-r,-5],[-14,-8],[3,9],[17,-4],[r,5]],null,white,6,false)
     else arc(0,0,r,h,5,-PI/2,PI);break
    case 'pole':box(-38,-33,76,66,h,white);label(part.color==='#ff5871'?'N':'S',0,0,43,ink);break
    case 'slider':
     box(-32,-38,64,69,h,white);box(-13,-30,26,60,ink,white);dot(0,18,7,h);break
    case 'helm':
     dot(0,0,r,h);box(-r,-10,2*r,23,ink)
     for(let j of [-1,1])dot(j*18,-1,6,sun)
     box(-9,-21,18,50,h);arc(-4,0,r+6,pink,12,PI,PI*1.76);break
    case 'sucker':dot(0,0,r,h);arc(0,0,r*.67,white,6);dot(0,0,r*.39,ink);break
    case 'stone':dot(0,0,r,h,r*.51);arc(0,0,r*.6,white,6,3.48,5.34);break
    case 'cube':
     path([[-52,-23],[0,-54],[52,-23],[52,27],[0,56],[-52,27]],h,white,5)
     path([[-52,-23],[0,6],[52,-23]],null,white,5,false);line(0,6,0,56,white,5);star(0,-25,24,white);break
    case 'eye':
     path([[-r,0],[-.46*r,-.56*r],[0,-r*.64],[.46*r,-.56*r],[r,0],[0,.78*r]],white,h,7)
     dot(0,0,r*.54,h);dot(sin(T*7)*14,0,r*.2,ink,r*.51);break
    case 'mitt':hand(0,0,r,h);break
    case 'pen':line(-23,20,25,-39,h,23);line(-23,20,25,-39,white,6);star(-23,20,15,sun);break
    case 'bubble':alpha(.19,()=>dot(0,0,r,h));arc(0,0,r,h,6);arc(0,0,r*.8,white,7,-2.67,-1.98);dot(r*.39,r*.31,6,white);break
    case 'root':
     for(let i of [-1,0,1])local(0,-32,i*.61,()=>dot(0,-21,15,mint,33))
     path([[-39,0],[39,0],[0,78]],white);dot(0,-4,45,pink,38);line(-18,28,18,28,white,7);break
    case 'tire':
     dot(0,0,r,ink);arc(0,0,r-5,h,10)
     for(let j=0;j<12;j++)local(0,0,T*7+j*PI/6,()=>{line(r*.78,0,r*.92,-9,white,8);if(j%2===0)line(0,0,r*.64,0,h,12)})
     arc(0,0,r*.65,h,10);pearl(0,0,r*.21,sun);break
    case 'mass':box(-47,-50,94,100,ink);label(z.level,0,0,46,white,0,87);break
    case 'eclipse':
     glow(0,0,r*1.44,h);dot(0,0,r,'#130e20');arc(0,0,r,white,8)
     for(let j=0;j<4;j++)arc(0,0,r+14,h,11,T+j*PI/2,T+j*PI/2+1.1)
     star(cos(T*3)*r,sin(T*3)*r,48,white);break
    case 'card':
     c.rotate(.12*sin(T*6));box(-35,-50,70,100,white,h,6)
     path([[0,-30],[22,0],[0,30],[-22,0]],h,ink,2)
     dot(-24,-38,5,h);dot(24,38,5,h);break
    case 'digger':c.scale(.76,.76);creature(c,z.p,T,age);break
    case 'pinball':pearl(0,0,r,'#9aaaca');arc(0,0,r-9,white,6,3.4,5.1);break
    case 'seven':box(-48,-57,96,114,ink,sun,6);label('7',0,0,84,pink,5);break
    case 'note':dot(0,0,r,h,.71*r);line(27,0,27,-86,h,10);line(27,-86,53,-71,white,9);break
    case 'mace':star(0,0,r+12,h,10,.67,6*T);pearl(0,0,r*.71,ink);arc(0,0,r*.69,white,5);break
    case 'target':dot(0,0,r,h);arc(0,0,r*.64,white,9);dot(0,0,r*.32,ink);break
    case 'blot':dot(0,0,r,h);for(let i=0;i<6;i++)dot(r*.88*cos(i),r*.88*sin(i),r*.27,h);break
    case 'bomb':dot(0,0,r,ink);arc(0,0,r,white,4);line(12,-34,33,-56,h,6);star(33,-56,19,sun);break
    case 'spark':
     if(z.design==='Wisp'){spirit(r,b.x*.006);break}
     if(z.design==='Nova'){
      const dir=atan2(b.y-z.center.y,b.x-z.center.x)
      local(0,0,dir,()=>{const tail=58*cos(age*PI)
       path([[0,-13],[-tail,0],[0,13]],h);star(0,0,r+4,h,5,.55,T*4);star(0,0,r*.59,white,5,.53,T*4)})
     }else{dot(0,0,r*.52,h);star(0,0,r,white,4,.26,T);dot(0,0,6,sun)}break
    case 'blast':case 'lava':star(0,0,r,h,9,.68,T*6);dot(0,0,r*.48,sun);break
    case 'handle':arc(0,0,r*.78,h,13);break
    case 'curl':arc(0,0,r,h,17,-PI/2,PI);arc(0,0,r*.54,white,9,0,PI*1.5);break
    default:pearl(0,0,r,h);arc(0,0,r*.74,white,4)
    }
   })
  }
  c.restore()
 }

 function field(z){
  if(z.type==='piece')return piece(z)
  if(s.signature&&castArt(c,z,n))return
  const {p,x,y,r,to,type:k}=z,col=p.c,wait=n<z.start,age=clamp((n-z.start)/(z.end-z.start)),charge=clamp((n-z.born)/max(1,z.start-z.born))
  if(k==='drawing'){
   const pts=z.points,style=z.style,tint=z.hue||col
   const count=pts.length-1
   const point=q=>{
    let u=min(count-.00001,q*count),j=Math.floor(u),l=pts[j],h=pts[j+1]
    return {x:l.x+(h.x-l.x)*(u-j),y:l.y+(h.y-l.y)*(u-j)}
   }
   const fraction=wait?1:z.fraction||0
   const tip=point(fraction),first=pts[0]
   const route=pts.slice(0,Math.ceil(count*fraction)).concat(tip).map(o=>[o.x,o.y])
   if(wait){
    c.save();c.setLineDash([13,14]);c.lineDashOffset=-n*.9
    alpha(.6,()=>path(route,null,tint,4,false));c.restore()
    arc(first.x,first.y,17*(1-charge)+7,tint,4);return
   }
   alpha((z.next===Infinity?.28:1)*min(1,(1-age)*6),()=>{
    const L=pts.slice(1).reduce((d,v,i)=>d+dist(v,pts[i]),0)*fraction
    if(style==='wick'&&p.name==='Ember'){
     path(route,null,'#9c1e21',24,false);path(route,null,'#ff7818',16,false)
     for(let j=0;j<L;j+=38){
      const o=point(j/max(1,L)*fraction)
      flame(o.x,o.y,14+3*sin(T*12+j),-PI/2+sin(T*9+j)*.24,j)
     }
     path(route,null,'#fff098',6,false)
     flame(tip.x,tip.y,18,-PI/2,T)
     return
    }
    if(style==='flood'||style==='sunrise'){
     const y=first.y
     if(style==='flood'){
      alpha(.26,()=>path([...route,[tip.x,920],[0,920]],tint))
      path(route,null,tint,32,false);path(route,null,white,7,false)
      for(let j=0;j<22;j++){const v=point(j*fraction/22),g=(j*.41+T*1.9)%1
       arc(v.x,v.y+11,16,ice,7,PI,TAU);dot(v.x,v.y+9,9,white);alpha(1-g,()=>dot(v.x+16*g,v.y-g*44,7-g*5,ice))}
      return
     }
     alpha(.18,()=>{c.fillStyle=tint;c.fillRect(0,y,900,900-y)})
     if(style==='sunrise'){glow(450,y,188,tint);arc(450,y,98,tint,12,PI,TAU)}
     for(let j=0;j<18;j++)arc(j*50+25,y,25,tint,8,PI,TAU)
    }else if(style==='press'||style==='pixel'){
     path(route,null,ink,r*2+6,false);path(route,null,tint,r*2,false)
     for(let j=0;j<L;j+=36){let u=point(j/max(1,L)*fraction)
      c.fillStyle=style==='press'?ink:white;c.fillRect(u.x-6,u.y-6,12,12)}
    }else if(style==='circuit'){
     for(let j=1;j<route.length;j++)lightning(...route[j-1],...route[j],tint,9)
    }else{
     const jag=style==='fault'||style==='claw',fill=style==='ink'||style==='kick'
     path(route,null,tint,fill?r*1.9:jag?17:10,false)
     if(style!=='ink')path(route,null,white,jag?5:3,false)
     for(let j=0;j<L;j+=style==='snow'?67:47){
      const o=point(j/max(1,L)*fraction),u=point(min(1,j/max(1,L)*fraction+.012))
      local(o.x,o.y,atan2(u.y-o.y,u.x-o.x),()=>{
       const sign=j%2?1:-1
       switch(style){
       case 'snow':star(0,0,19,white,6,.25,T);break
       case 'vine':case 'feather':path([[0,0],[5,-26*sign],[32,-31*sign],[21,-9*sign]],tint,white,2);break
       case 'honey':path(Array.from({length:6},(_,i)=>[19*cos(PI*i/3),19*sin(PI*i/3)]),'#ffbd34',white,3);break
       case 'mirror':case 'prism':path([[-21,0],[0,13],[21,0],[0,-13]],tint,white);break
       case 'spring':arc(0,0,15+sin(j+T*9)*5,tint,7);break
       case 'slot':label('7',0,0,42,sun,6);break
       case 'math':case 'target':case 'tick':line(0,-17,0,17,white,4);break
       case 'wick':path([[-16,0],[10,0],[sin(T*18+j)*13,-22-9*sin(j+T*13)]],sun,pink,3);break
       case 'pop':case 'ink':arc(0,0,9+7*sin(j+T*7),tint,6);break
       case 'march':case 'gust':case 'eclipse':path([[-14,-15],[7,0],[-14,15]],null,tint,8,false);break
       default:star(0,0,10,tint,4)
       }
      })
     }
    }
    star(tip.x,tip.y,23,white,4,.26,T*6)
   })
   return
  }
  if(['cake','vault','pip','float','flower','target','spore'].includes(k)){
   local(x,y,0,()=>alpha(wait?.32:.95,()=>{
    const b=r*(wait?charge:1)
    if(k==='cake'){dot(0,4,b,'#cc8442',16);dot(0,-5,b,'#ffe29d',16);dot(4,-10,b*.37,sun,7)}
    if(k==='vault'){pearl(0,0,b,sun);arc(0,0,b*.79,ink,4);label('$',0,0,b,ink)}
    if(k==='pip'){arc(0,0,b,col,5);dot(0,0,b*.65,white)}
    if(k==='float'){if(p.name==='Bobber'){local(0,0,0,()=>{c.scale(1,.31);arc(0,0,55+13*sin(T*8),ice,6);arc(0,0,31,white,5)})}line(0,0,p.x-x,p.y-y,col,2);pearl(0,0,b,white);dot(0,-10,b,pink,18);line(0,-9,0,-41,col,7)}
    if(k==='flower'){for(let j=0;j<7;j++)local(0,0,j*TAU/7+T,()=>dot(b*.62,0,b*.38,col,b*.24));pearl(0,0,b*.35,sun)}
    if(k==='target'){for(let j=3;j>0;j--)arc(0,0,b*j/3,j%2?col:white,8);dot(0,0,b*.17,pink)}
    if(k==='spore'){alpha(.35,()=>dot(0,0,b,col));for(let j=0;j<7;j++){let a=T+j*TAU/7;dot(b*.68*cos(a),b*.68*sin(a),8+4*cos(T*7+j),col)}}
   }));return
  }
  if(k==='wheel'){
   roller(x,y,r,T*z.dir*14,col)
   if(age>.68){const t=enemy(s,p);alpha((age-.68)*1.5,()=>{line(x,y,t.x,t.y,col,4);star(x,y,r*1.6,white,4,.11,T*7)})}
   return
  }
  if(k==='bubble'){
   const b=r*(wait?charge:1)
   alpha(.13,()=>dot(x,y,b,col));arc(x,y,b,col,6);arc(x,y,b*.88,white,7,3.67,4.37);arc(x,y,b*.92,ice,4,.1,1.94)
   dot(x+b*.31,y-b*.53,6,white);return
  }
  if(k==='coil'){
   if(wait)alpha(.28,()=>arc(z.center.x,z.center.y,247,col,2,z.theta,z.theta+.37))
   local(x,y,z.theta+age*2.1,()=>path([[-r,0],[0,-r],[r,0],[0,r*1.36]],wait?ink:col,white,3));return
  }
  if(k==='pressure'){
   local(x,y,z.rim*PI/1800,()=>{
    alpha(wait?.065:.22,()=>{c.fillStyle=col;c.fillRect(0,0,900,wait?z.depth:r)})
    let h=wait?z.depth:r
    line(0,h,900,h,col,6)
    for(let j=0;j<900;j+=45)path([[j,h],[j+22,h-21],[j+45,h]],null,wait?col:white,4,false)
   });return
  }
  if(k==='track'||k==='rail'){
   local(x,y,atan2(to.y-y,to.x-x),()=>{
    const d=dist(z,to)
    alpha(wait?.42:z.next===Infinity?.2:.86,()=>{
     for(let j of [-1,1])line(0,r*j,d,r*j,col,wait?2:5)
     if(k==='rail')for(let j=0;j<d;j+=28)line(j,-r-6,j,r+6,white,4)
     else if(!wait){lightning(0,0,d,0,col,7);star(d*((T*2)%1),0,25,white)}
    })
   });return
  }
  if(k==='gate'){
   for(let u of [z,to])local(u.x,u.y,.29*sin(T*4),()=>{
    c.scale(.52,1);arc(0,0,r,col,13);arc(0,0,r-8,white,5,T*6,T*6+4);alpha(.3,()=>dot(0,0,r,col))
   });return
  }
  if(k==='tile'){
   let size=75*charge
   local(x,y,(1-charge)*.51,()=>{
    alpha(wait?.11:age*.22+.27,()=>{c.fillStyle=col;c.fillRect(-size/2,-size/2,size,size)})
    c.strokeStyle=wait?col:white;c.lineWidth=3;c.strokeRect(-size/2,-size/2,size,size)
    if(!wait)star(0,0,21*(1-age),col)
   });return
  }
  if(k==='block'){
   alpha(.32,()=>dot(x,877,r*charge,white,16))
   local(x,y,0,()=>{c.fillStyle=col;c.fillRect(-r,-r*.79,2*r,1.58*r)
    c.strokeStyle=white;c.lineWidth=6;c.strokeRect(-r,-r*.79,2*r,1.58*r);label(z.level+1,0,0,64,white,6)})
   return
  }
  if(k==='wedge'){
   let pts=[[x,y]]
   for(let j=0;j<=32;j++){
    let u=z.a-z.angle+j*z.angle/16;pts.push([x+r*cos(u),y+r*sin(u)])
   }
   alpha(wait?.15:.44,()=>path(pts,col))
   path(pts,null,wait?col:white,wait?3:8)
   arc(x,y,r,col,wait?6:20,z.a-z.angle,z.a+z.angle)
   label(z.label,x+r*.68*cos(z.a),y+r*.68*sin(z.a),55,white,6);return
  }
  if(to){
   const d=dist(z,to),a=atan2(to.y-y,to.x-x)
   local(x,y,a,()=>{
    if(wait){c.setLineDash([18,13]);line(0,0,d,0,col,3+charge*3);c.setLineDash([])
     if(k==='ray'||k==='slice')star(55,0,13+21*charge,white);return}
    if(['wire','web'].includes(k)){
     for(let i=k==='web'?-1:0;i<2;i++)line(0,0,d,6*i,white,2)
     line(0,0,d,0,col,4);pearl(0,0,13,col);pearl(d,0,13,col);star(d*((T*1.7)%1),0,12,white);return
    }
    const b=d*extension(age)
    if(['ray','slice','seam'].includes(k)){
     const width=r*2*(.25+.75*sin(PI*age)**.5)
     alpha(.29,()=>line(0,0,d,0,col,width+30));line(0,0,d,0,col,width);line(0,0,d,0,white,width*.4)
     for(let i=0;i<8;i++)star(((i*.131+age)%1)*d,(i%2?1:-1)*width*.58,13,col)
    }else if(k==='chain'||k==='root'){
     for(let j=0;j<b;j+=24){
      let y=8*sin(j*.02+age*10)
      if(k==='chain')arc(j,y,13,col,5)
      else{line(j,y,j+24,8*sin((j+24)*.02+age*10),col,13);let h=j%48?-1:1;path([[j,y],[j+7,y+h*30],[j+21,y+h*8]],mint)}
     }
     star(b,0,31,white,5)
    }else if(k==='spear'||k==='drill'){
     path([[0,-14],[b*.79,-r],[b+30,0],[b*.79,r],[0,14]],col,white,4)
     if(k==='drill'){for(let i=1;i<6;i++){let u=b*.8-i*14+(T*128)%14;line(u,-r*.64,u+18,r*.64,white,4)}}
     else {path([[b*.72,0],[b*.79,-r],[b+26,0]],white);line(0,0,b*.84,0,ink,3)}
    }else{
     line(0,0,b,0,ink,27);line(0,0,b,0,col,19);line(0,-5,b,-5,white,4)
     if(k==='hammer'){line(b,-r,b,r,ink,68);line(b,-r,b,r,col,56);line(b-10,-r,b-10,r,white,8)}
     else if(p.name==='Duo'){dot(b,0,r*1.17,col,r*.66);line(b-r,-r*.48,b+r,-r*.48,white,8)}
     else if(p.name==='Atlas'){hand(b,0,r,col);line(b-r,-r*.52,b-r,r*.52,sun,9)}
     else hand(b,0,r,col)
    }
   });return
  }
  if(z.fire){
   let u=enemy(s,p)
   let kick=exp(-(n-(z.fired??-500))/10)
   local(x,y+sin(n*.13)*3,atan2(u.y-y,u.x-x),()=>{
    if(p.name==='Crypt'||p.name==='Rivet'){
     fx.point(p,0,0,36+5*kick,p.name==='Crypt'?-PI/2:0,0,age,'turret')
    }else if(k==='skull'){
     dot(0,0,29,white,24);for(let j of [-1,1])dot(7,10*j,7,ink)
     line(26+11*kick,-14,26+11*kick,14,white,8)
    }else if(k==='drone'){
     for(let j of [-1,1])path([[-29,38*j],[14,14*j],[-9,5*j]],ice,white)
     pearl(0,0,18,col);dot(8,0,7,ink)
    }else{
     for(let j=0;j<6;j++)line(0,0,33*cos(j*TAU/6),33*sin(j*TAU/6),col,9)
     let tip=44-kick*15;line(0,0,tip,0,white,16);line(0,0,tip,0,col,10)
     pearl(0,0,21,col)
    }
    if(kick>.06)star(41,0,22*kick,sun)
   });return
  }
  if(z.arm){
   const a=atan2(y-p.y,x-p.x)
   if(k==='hand'){
    alpha(.36,()=>arc(p.x,p.y,z.arm,col,3))
    for(let j=0;j<12;j++)arc(p.x,p.y,z.arm,white,6,j*PI/6,j*PI/6+.03)
    line(p.x,p.y,x,y,col,16);line(p.x,p.y,x,y,white,5);pearl(x,y,15,sun);return
   }
   if(k==='bladeguard'){local(x,y,a,()=>path([[-29,-8],[22,-10],[49,0],[22,10],[-29,8]],white,col,4));return}
   if(k==='wind'){arc(p.x,p.y,dist(z,p),mint,11,a-.83,a);star(x,y,21,white);return}
   if(k==='saw'){roller(x,y,r+6,T*12,col);return}
   alpha(.46,()=>arc(p.x,p.y,dist(z,p),col,7,a-1.1,a))
   glow(x,y,49,col);star(x,y,r,white,6,.5,T*8);pearl(x,y,13,col);return
  }
  if(k==='barb'){local(x,y,z.a,()=>{for(let j of [-1,0,1])path([[0,j*12-5],[42,j*19],[0,j*12+5]],ice,white,2)});return}
  if(k==='spike'){
   local(x,y,z.a,()=>{c.scale((z.r/65)*(.26+charge*.74-.35*exp(-(n-(z.flex??-300))/18)),1)
    if(p.name==='Thorn')return fx.point(p,28,0,39,0,0,age,'quill')
    for(let j of [-1,0,1])path([[0,j*24-16],[68-abs(j)*19,34*j],[0,j*24+16]],p.c,white,3)
   });return
  }
  if(k==='mine'||k==='bumper'||k==='decoy'){
   if(k==='decoy'){alpha(.6,()=>art(p.name,2,x,y,77))}
   if(k==='mine'){alpha(.57,()=>{c.setLineDash([6,9]);arc(x,y,r,col,3)});if(!wait)star(x,y-41,13+sin(T*18)*5,pink)}
   arc(x,y,r*.59,col,4);dot(x,y,r*.48,ink)
   if(k==='bumper')star(x,y,34,sun,5,.6,T)
   else{art(p.name,0,x,y,68);art(p.name,1,x,y,62);star(x+27,y-29,11+sin(T*24)*6,pink)}
   return
  }
  if(k==='brick'){
   if(s.showcase&&p.name==='Mason')return masonry(c,z,n)
   if(z.blocked)lightning(x-54,y-42,x+36,y+42,ink,6)
   for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
    c.fillStyle=j===0?col:p.spec.dark;c.fillRect(x+i*46-21,y+j*40-18-95*(1-charge),42,36)
    line(x+i*46-15,y+j*40-13-95*(1-charge),x+i*46+9,y+j*40-13-95*(1-charge),white,3)
   }return
  }
  if(s.signature&&k==='triangle'&&p.name==='Nimbus')return storm(z,wait)
  if(k==='triangle'){
   let pts=Array.from({length:3},(_,i)=>[x+cos(z.a+i*TAU/3)*r,y+sin(z.a+i*TAU/3)*r])
   alpha(wait?.045:.17,()=>path(pts,col));for(let i=0;i<3;i++){
    let u=pts[i],v=pts[(i+1)%3];wait?line(...u,...v,col,3):lightning(...u,...v,col,12)
    if(p.name==='Nimbus')fx.point(p,...u,wait?22:39,0,i,age,'cloud')
    else{star(...u,wait?12+charge*16:36,white);pearl(...u,12,col)}
   }return
  }
  if(k==='well'){
   if(p.name==='Null'){
    const twin=s.zones.find(u=>u.type==='well'&&u.p===p&&u!==z)
    if(twin&&twin.x>x)alpha(.55,()=>lightning(x,y,twin.x,twin.y,ice,6))
    local(x,y,T*6,()=>{
     dot(0,0,61,ink);arc(0,0,61,white,5)
     for(let i=0;i<3;i++){arc(0,0,73+i*9,i===1?ice:col,7,i*TAU/3,i*TAU/3+1.84)}
    })
   }
   glow(x,y,r,col)
   for(let j=0;j<28;j++){
    const f=(j*.766+T*1.59)%1,rad=(z.force>0?1-f:f)*(r-53)+53,a=j*1.47+f*2
    alpha(sin(f*PI)*.83,()=>arc(x,y,rad,j%4?col:white,3+f*3,a,a+.24))
   }return
  }
  if(k==='pool'&&p.name==='Inky'){
   c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip()
   let surf=y+r*(1-2*min(1,(n-z.start)/86))
   alpha(.42,()=>{c.fillStyle=col;c.fillRect(x-r,surf,2*r,2*r)})
   line(x-r,surf,x+r,surf,white,4);c.restore();arc(x,y,r,col,3);return
  }
  if(k==='pool'&&p.name==='Toot'){for(let j=0;j<4;j++)alpha((1-age)*.49,()=>dot(x+sin(j*5)*r*.46,y-r*age+j*12,r*.5,white));return}
  if(k==='ghost'||k==='pool'){
   alpha(.4,()=>dot(x,y,r,col));arc(x,y,r,col,3);if(k==='ghost'){alpha(.38,()=>art(p.name,0,x,y,109));art(p.name,1,x,y,101)}
   else for(let j=0;j<11;j++)arc(x+cos(j*5)*r*.7,y+sin(j*2)*r*.7,5+(j+T*27)%22,col,4)
   return
  }
  if(wait){
   c.save();c.setLineDash([16,13]);c.lineDashOffset=-n*1.8;arc(x,y,r,col,3);c.restore()
   alpha(.09,()=>dot(x,y,r,col));arc(x,y,r*(1-charge),col,5)
   if(k==='meteor'){let h=(1-charge*charge)*730;line(x-26,y-h-186,x,y-h,pink,49);pearl(x,y-h,55,col);star(x-30,y-h-35,24,sun)}
   if(k==='stamp'&&p.name==='Centurion')arc(x,y,108,pink,4)
   if(k==='fuse'){arc(x,y,171,pink,4);star(x+cos(TAU*charge)*65,y+sin(TAU*charge)*65,20,sun)}
   if(k==='clock'||k==='fuse'){arc(x,y,65,white,7);line(x,y,x+59*sin(TAU*charge),y-59*cos(TAU*charge),col,9)}
   return
  }
  let d=r*(k==='wave'?age:1-(1-age)**4)
  alpha(1-age,()=>{
   alpha(.22,()=>dot(x,y,d,col));arc(x,y,d,col,14);arc(x,y,d*.89,white,5)
   if(k==='snare'){
    for(let j=0;j<3;j++)arc(x,y,max(10,d-j*19)*(1-age*.7),sun,6)
   }else if(k==='clock'){
    arc(x,y,62,ice,5);line(x,y,x+41,y,white,5);line(x,y,x,y-54,white,5)
   }else if(k==='discharge'){
    for(let j of [-1,1])lightning(x-j*d,y-d,x+j*d,y+d,sun,9)
   }else if(k==='atom'){
    for(let j=0;j<3;j++)local(x,y,j*PI/3+age,()=>{c.scale(1,.34);arc(0,0,d,white,6)})
   }else if(k==='stamp'&&p.name==='Cubit'){
    for(let j=0;j<(z.label==='27'?3:2);j++){let y0=y-j*27+24;path([[x-d*.68,y0],[x,y0-d*.46],[x+d*.68,y0],[x,y0+d*.46]],p.spec.dark,white,3)}
    label(z.label,x,y,66,white,7)
   }else if(k==='stamp'){
    let scale=min(5,Math.ceil(Math.sqrt(z.label)))||3
    for(let i=1;i<scale;i++){let v=(i/scale-.5)*d*1.4;line(x+v,y-d*.7,x+v,y+d*.7,col,3);line(x-d*.7,y+v,x+d*.7,y+v,col,3)}
    label(z.label,x,y,98,white,9)
   }else if(k==='quake')for(let i=0;i<7;i++)lightning(x,y,x+d*cos(i*TAU/7),y+d*sin(i*TAU/7),col,6)
   else for(let i=0;i<9;i++)star(x+d*cos(i*TAU/9),y+d*sin(i*TAU/9),19,white)
  })
 }
 function effect(e){
  let f=(n-e.born)/e.life,g=1-f,{x,y,c:col,kind:k,v,a}=e
  if(g<=0)return
  alpha(min(1,g*2),()=>{
   if(k==='reaction'){
    if(e.mode==='arc'&&e.to)lightning(x,y,e.to.x,e.to.y,col,11*g)
    if(e.mode==='turn')for(let j of [-1,1])local(x,y,f*5+(j<0?PI:0),()=>{
     let r=24+f*60;arc(0,0,r,col,10*g,-2,0);path([[r-15,0],[r+14,0],[r,22]],white)
    })
    else for(let j=0;j<8;j++)local(x,y,j*TAU/8+.27,()=>{
     const d=(1-g*g)*(j%2?77:113)
     if(e.mode==='steam')alpha(.72*g,()=>dot(d,-f*41,18+29*f,j%2?white:ice))
     else path([[d,0],[d+24*g,-8*g],[d+52*g,0],[d+24*g,8*g]],j%2?col:white)
    })
   }else if(k==='hit'){
    if(f<.22)star(x,y,34+v*2,white,6,.31,a)
    debris(e,f)
   }else if(k==='bubbleTrap'){
    const u=e.target,b=e.size*(1-.64*f)+5*sin(18*f)
    arc(u.x,u.y,b,col,7);arc(u.x,u.y,b*.85,white,5,3.5,4.9)
   }else if(k==='scramble'){
    let u=e.target
    for(let j of [-1,1]){line(u.x+70*j,u.y-38,u.x+70*j,u.y+38,mint,6);for(let i of [-1,1])line(u.x+70*j,u.y+38*i,u.x+52*j,u.y+38*i,mint,6)}
    label((Math.floor(10*f)%2?'10':'01'),u.x,u.y-69,26,mint,4)
   }else if(k==='cleave'){
    for(let j of [-1,1])local(x,y,a||0,()=>{arc(0,j*f*51,22,col,8,j>0?0:PI,j>0?PI:TAU);line(-63*g,0,63*g,0,white,6*g)})
   }else if(k==='link'){
    if(e.p.link!==e.token)return
    let u=e.target,v=e.p
    if(e.straw){
     line(u.x,u.y,v.x,v.y,ice,13);line(u.x,u.y,v.x,v.y,ink,7)
     let t=(f*6)%1;pearl(u.x+(v.x-u.x)*t,u.y+(v.y-u.y)*t,14,mint)
    }
    else{let a=atan2(v.y-u.y,v.x-u.x);art(v.name,0,u.x+u.r*cos(a),u.y+u.r*sin(a),49);arc(u.x,u.y,u.r+7,pink,5,a-.6,a+.6)}
   }else if(k==='mark'){
    let u=e.target;for(let j=0;j<Math.ceil(v*g);j++){
     let a=PI*1.5+.39*(j-(v-1)/2),x0=u.x+(u.r+18)*cos(a),y0=u.y+(u.r+18)*sin(a)
     if(e.mark==='card')local(x0,y0,a,()=>{c.fillStyle=white;c.fillRect(-12,-9,24,18);star(0,0,9,pink)})
     else if(e.mark==='burn')star(x0,y0,12+sin(T*18)*4,sun)
     else pearl(x0,y0,9,col)
    }
   }else if(k==='discharge'||k==='punch'||k==='fold'){
    for(let i=0;i<(v||7);i++){
     let u=(a||0)+(i-(v||7)/2)*.38,r=(54+120*Math.sqrt(f))
     local(x,y,u,()=>{line(54,0,r,0,col,7*g);star(r,0,17*g,k==='discharge'?sun:white)})
    }
   }else if(k==='number'||k==='heal'){
    const body=s.balls[k==='heal'?e.i:e.victim??(1-e.i)],side=e.slot===0?-1:1
    let tx=clamp((x+side*(81+34*f))/900)*804+48,ty=max(34,min(868,y+(y<150?1:-1)*(62+88*f)))
    if(hypot(tx-body.x,ty-body.y)<body.r+33||s.balls.some(b=>hypot(tx-b.x,ty-b.y)<b.r+24))return
    label(k==='heal'?'+'+v:'−'+v,tx,ty,(v>8?51:38)*(1+.33*g**6),k==='heal'?mint:v>8?sun:white,7)

   }else if(k==='heart'||k==='copy'){
    x+=(e.target.x-x)*f;y+=(e.target.y-y)*f-84*sin(f*PI)
    if(k==='copy'){art(e.other,0,x,y,52);art(e.other,1,x,y,46)}
    else if(e.food)pearl(x,y,20*g,sun)
    else{dot(x-9,y,12,pink);dot(x+9,y,12,pink);path([[x-21,y],[x,y+25],[x+21,y]],pink)}
   }else if(k==='bite'){
    for(let j of [-1,1])path([[x+j*7,y-55*g],[x+j*38,y-55*g],[x+j*23,y+8-25*g]],white,ink,3)
   }else if(k==='portal'||k==='guard'||k==='bank'){
    arc(x,y,41+f*61,col,7*g);if(k==='portal')arc(x,y,94*g,white,5)
   }else if(k==='chain'||k==='cord'||k==='sight'){
    line(x,y,e.target.x,e.target.y,col,6);star(e.target.x,e.target.y,14,white)
   }else if(k==='dash'){
    for(let j of [-1,1])line(x+j*37*sin(a),y-j*37*cos(a),e.target.x,e.target.y,col,10*g)
   }else if(k==='drip')pearl(x,y+82*f,12*g,col)
   else{
    let big=k==='ko',r=big?363:k==='hit'?72+v*4:64
    arc(x,y,r*Math.sqrt(f),col,11*g)
    for(let j=0;j<(big?48:10);j++){
     let u=j*2.4+e.born,d=r*(.51+abs(sin(j*13))*.83)*Math.sqrt(f)
     star(x+cos(u)*d,y+sin(u)*d,(big?29:15)*g,j%3?col:white,4,.27,u)
    }
   }
  })
 }
 const out=c
 let fx
 if(portrait){
  c=stage(out,true)
  fx=effects(c,T,{line,dot,path,local,star,arc,alpha,flat:s.signature})
  c.save();c.lineCap='round';c.lineJoin='round';c.translate(108-A.x,108-A.y)
  if(['blade','fire','strike','focus'].includes(A.spec.style)){
   c.translate(A.x-38,A.y+29);c.scale(.76,.76);c.translate(-A.x,-A.y)
   if(A.spec.style!=='blade')grip(A)
  }
  for(let w of weapons(A,n))weapon(A,w)
  hero(A);c.restore()
  out.save();out.imageSmoothingEnabled=false;out.drawImage(c.canvas,0,0,216,216);out.restore();return
 }
 c.save();c.lineCap='round';c.lineJoin='round';c.fillStyle=light?'#e6e6eb':'#06060c';c.fillRect(0,0,1080,1920);c.translate(90,478)
 const tone=p=>p.i&&matchColor?(parseInt(A.c.slice(1,3),16)>202?ice:'#ff689a'):p.c
 for(let p of s.balls){
  if(s.squads)continue
  caption(p,displayName(p.name),s.upNext?.[p.i]?-99:-63,70,tone(p),9,412)
  if(s.upNext?.[p.i])alpha(.60,()=>caption(p,'NEXT  '+s.upNext[p.i],-34,32,tone(p),4,412))
 }
 if(banner&&!s.impact&&s.finale&&!s.done)ultimateBanner(s.finale)
 c.save();c.beginPath();c.rect(0,0,900,900);c.clip()
 c=stage(out,false,s.signature)
 fx=effects(c,T,{line,dot,path,local,star,arc,alpha,flat:s.signature})
 if(light){
  out.fillStyle='#ffffff';out.fillRect(0,0,900,900)
 }else{
  c.fillStyle='#101027';c.fillRect(0,0,900,900)
  c.fillStyle='#161632'
  for(let i=0;i<900;i+=90)for(let j=0;j<900;j+=90)c.fillRect(i+42,j+42,6,6)
 }
 if(!s.done){
  for(const e of s.effects)if(e.kind==='hit'&&e.v>=8&&n-e.born<17)
   alpha(.25*(1-(n-e.born)/17),()=>glow(e.x,e.y,310,e.c))
 }
 if(!s.done){
  if(s.release){
   // Complete the spent motion behind the live combat, without adding
   // a second active collider or another hit. Ease out of the strike.
   const z=s.release,f=clamp((n-z.struck-14)/56)
   const u=clamp(z.progress+.24*f*(2-f))
   const after={...z,progress:u,parts:finaleParts(z,u),end:n+20}
   alpha(.78*(1-f*f),()=>spectacle(after))
  }
  if(s.finale){if(!s.impact)ultimateFX(s.finale);c.save();c.globalAlpha=s.showcase?.68:s.impact?1:.52}
  for(let p of s.balls){
   if(s.impact){
    if(p.launch>n)trail(p.trail,p.c,p.r*.85,4)
   }else trail(p.trail,p.c,p.r*1.49,p.dash>n?19:10)
   if(p.name==='Toot'&&!p.followTrack&&p.casts)local(p.x,p.y,atan2(p.vy,p.vx),()=>{
    for(let i=0;i<min(8,p.casts+1);i++){
     let x=-(i*43+T*p.v)%130-43,y=(i%2?1:-1)*(25+5*i)
     line(x,y,x-15-min(7,p.casts)*4,y,p.c,5)
    }
   })
  }
  for(const z of s.settle||[]){
   const q=(n-z.retired)/40
   const remnant={...z,retired:undefined,next:0}
   const target=z.parts.find(part=>part.live&&!part.broken)?.b||z.center
   c.save();c.translate(target.x,target.y);c.scale(1-.23*q*q,1-.23*q*q);c.translate(-target.x,-target.y)
   alpha(.84*(1-q*q),()=>piece(remnant));c.restore()
  }
  for(let z of s.zones){
   if(s.showcase&&z.retired&&!z.ringOut)continue
   if(s.showcase&&z.design==='Toot'&&s.finale?.p===z.p){alpha(.31,()=>field(z));continue}
   // Reconstruct fading poses on a clone. Echoes never enter the collision list.
   if(!s.impact&&z.design&&['Lance','Knuckle','Slice','Mitt','Auger','Buck','Fold','Triad','Scout','Arc','Twirl','Hiss','Loop','Tether','Thud','Pogo','Crash','Rush'].includes(z.design)&&n-z.start>=12&&!z.struck){
    for(const lag of [12,6]){
     const ghost={...z};pose(ghost,n-lag)
     alpha(lag===12?.09:.19,()=>piece(ghost))
    }
   }
   if(z.retired&&!z.ringOut)alpha(.65*(1-(n-z.retired)/9),()=>field(z))
   else field(z)
  }
  if(s.signature&&!s.finale)drawStrikes(c,s,n)
  for(let p of s.balls){
   if(p.hp)for(let w of weapons(p,n))weapon(p,w)
   for(let m of p.orbit){
    if(s.signature&&p.name==='Halo'&&castArt(c,{...m,type:'moon',p},n))continue
    trail(m.trail,sun,19);glow(m.x,m.y,32,sun);p.name==='Halo'?fx.point(p,m.x,m.y,20,T,1,T,'moon'):pearl(m.x,m.y,15,sun)}
  }
  for(let p of s.balls)if(p.hp&&p.spec.boss)bossArt(c,p,n,false)
  for(let m of s.shots){
   missile(m)
   if(m.webbed>n||m.frosted>n)local(m.x,m.y,T*2,()=>{
    const r=m.r+14
    for(let i=0;i<3;i++){c.rotate(PI/3);line(-r,0,r,0,m.webbed>n?"#ffd0ff":ice,4)}
    arc(0,0,r,white,3)
   })
  }
  if(s.finale){
   c.restore();spectacle(s.finale)
   const z=s.finale,hit=n-z.struck
   if(!s.impact&&hit>=0&&hit<31){
    const t=(s.balls[z.victim]||enemy(s,z.p)),q=hit/31
    alpha(1-q,()=>{arc(t.x,t.y,75+q*248,white,11-8*q);star(t.x,t.y,219*(1-q),z.p.c,8,.2,.18)})
   }
  }
 }
 for(let e of s.effects)if(e.kind!=='number'&&e.kind!=='contact'&&(!s.showcase||!s.finale||['heal','hit'].includes(e.kind)))effect(e)
 if(!s.done)for(const p of s.balls)if(p.hp&&['strike','fire','focus'].includes(p.spec.style))grip(p)
 for(let p of s.balls)hero(p)
 if(s.squads)for(const p of s.balls)if(p.hp){
  arc(p.x,p.y,p.r+6,ink,11)
  arc(p.x,p.y,p.r+6,p.team?'#ff7067':'#45dcff',6)
 }
 // Ink silhouette at contact, then tapered slivers separating along the normal.
 for(const e of s.effects)if(e.kind==='contact'&&n-e.born<e.life){
  const age=n-e.born,f=age/e.life,g=1-f
  local(e.x,e.y,e.a,()=>{
   const scale=.4+.14*e.weight
   c.scale(scale,scale)
   if(s.signature){
    // Meeting edges throw neutral sparks. HP flashes are reserved for damage.
    if(s.balls[e.i].clash===e.born){
     for(let j=0;j<4;j++)local(0,0,.7+j*PI/2,()=>{
      const d=12+79*f
      path([[d,0],[d+11,-7*g],[d+59*g,0],[d+11,7*g]],sun,ink,3*g)
     })
    }else imprint(s.balls[e.i].name,e,age,{arc,dot,local,line,path,star,alpha})
    return
   }
   if(age<5&&e.weight===3){
    const r=1-age*.07
    c.scale(r,r)
    path([[-71,0],[-15,-9],[-35,-52],[0,-18],[27,-77],[17,-11],[64,-17],[28,3],[43,29],[8,16],[-15,79],[-17,13]],white,ink,6)
    path([[-34,0],[-4,-6],[15,-39],[6,-3],[29,2],[2,6],[-9,36],[-7,6]],e.c)
   }
   // After the two exposures, the shape and travel show the force direction.
   const k=e.material,col=e.c
   if(k==='cut'){
    for(const j of [-1,1])path([[-10*g,j*25],[12*g,j*34],[j*50,j*(75+96*f)]],white,ink,3*g)
   }else if(k==='crush'||k==='bank'){
    for(const j of [-1,1]){
     const d=37+f*85
     arc(0,0,d,ink,10*g,j*1.4-.72,j*1.4+.72)
     arc(0,0,d,col,6*g,j*1.4-.72,j*1.4+.72)
    }
    if(k==='crush')for(let j=0;j<6;j++)local(0,0,j*1.05+.25,()=>{
     const x=45+f*(j%2?95:70)
     path([[x,0],[x+13*g,-7*g],[x+20*g,8*g],[x+2*g,9*g]],col,ink,3*g)
    })
   }else if(k==='pull'||k==='pin'){
    for(let j=0;j<4;j++)local(0,0,j*PI/2+f*(k==='pull'?1.8:.14),()=>{
     const r=22+95*g
     path([[r,0],[r+35*g,-15*g],[r+21*g,0],[r+35*g,15*g]],col,ink,3*g)
    })
   }else if(k==='shock'){
    for(let j=0;j<5;j++)local(0,0,j*TAU/5+.27,()=>{
     const x=23+f*47
     path([[x,0],[x+36*g,-19*g],[x+30*g,0],[x+90*g,-5*g],[x+16*g,15*g],[x+19*g,0]],white,col,5*g)
    })
   }else if(k==='chill'){
    for(let j=0;j<6;j++)local(0,0,j*PI/3+f*.41,()=>{
     const x=31+f*63
     path([[x,0],[x+16*g,-9*g],[x+50*g,0],[x+16*g,9*g]],ice,ink,3*g)
    })
   }else if(k==='shot'){
    for(const j of [-1,0,1])local(0,0,j*.43,()=>{
     const d=39+95*f
     path([[d,-6*g],[d+68*g,0],[d,6*g]],white,ink,3*g)
    })
   }else for(const a of [-1.97,-1.1,-.48,.61,1.46,2.3]){
    local(0,0,a,()=>{
     const d=25+(92+26*sin(7*a))*f
     path([[d,0],[d+14*g,-5*g],[d+51*g,0],[d+14*g,5*g]],e.weight===3?'#ffd357':e.c,ink,3*g)
    })
   }
  })
 }
 if(s.signature)flatInk(c)
 out.imageSmoothingEnabled=false
 if(light&&(!s.finale||s.impact)){
  // One logical pixel of ink under the transparent sprite layer keeps ice,
  // paper and white-hot projectile cores legible on a pure white surface.
  let rim=rims.get(out)
  const size=c.canvas.width
  if(!rim||rim.canvas.width!==size){rim=surface(out,size,size);rims.set(out,rim)}
  rim.clearRect(0,0,size,size)
  rim.imageSmoothingEnabled=false;rim.drawImage(c.canvas,0,0)
  rim.globalCompositeOperation='source-in'
  rim.fillStyle=s.signature?'#151322dc':'#201d4cb0';rim.fillRect(0,0,size,size)
  rim.globalCompositeOperation='source-over'
  for(const [x,y] of (s.signature?[[-1,0],[1,0],[0,-1],[0,1]]:[[-3,0],[3,0],[0,-3],[0,3]]))out.drawImage(rim.canvas,x,y,900,900)
 }
 out.drawImage(c.canvas,0,0,900,900)
 c=out
 // Draw HP at output resolution, above the nearest-neighbor sprite layer.
 if(plain){
  const q=clamp((post-28)/56),ease=q*q*(3-2*q)
  for(const p of s.balls)if(p.hp>0){
   const r=p.r*(1+.81*ease)
   const x=p.x+(450-p.x)*ease,y=p.y+(404-p.y)*ease
   if(circles){
    dot(x,y,r+2,ink)
    if(s.signature)body(c,p,x,y,r-3,n);else dot(x,y,r-3,tone(p))
    if(s.signature&&!s.done&&loadouts.bare.includes(p.name)){
     const age=n-(passives.has(p.name)?p.bank:p.cast)
     if(age>=0&&age<17){
      const a=atan2(B.y-A.y,B.x-A.x)+(p.i?PI:0)
      alpha(.88*(1-age/17),()=>arc(x,y,r-8,white,5,a-.84,a+.84))
     }
    }
    if(!s.done&&n-p.hit<11)alpha(.45*(1-(n-p.hit)/11),()=>dot(x,y,r-3,white))
   }
   label(p.hp,x,y,r*1.08,'#ffffff',r*.119,1.61*r)
  }
 }
 if(!s.done){
  if(s.latch){let {p,t,start}=s.latch,angle=atan2(t.y-p.y,t.x-p.x)
   local(p.x,p.y,angle,()=>{let f=((n-start)%22)/22;for(let j of [-1,1])path([[42,j*14],[58,j*34],[77-14*f,j*9]],white,ink,3)})
  }
  for(let e of s.effects)if(e.kind==='number'&&!s.impact)effect(e)
  for(let p of s.balls){
   if(plain||!p.hp)continue
   let other=enemy(s,p),dy=p.y+p.r+65>900?-1:1
   if(abs(p.x-other.x)<129&&(other.y-p.y)*dy>0&&dist(p,other)<225&&p.y>p.r+66&&p.y<834-p.r)dy*=-1
   const dir=p.name==='Foil'?p.angle:p.spec.style&&p.spec.style!=='form'?stance(p,other,n).angle:0
   if(sin(dir)*dy>.72&&p.y-dy*96>34&&p.y-dy*96<866)dy*=-1
   let x=p.x,y=p.y+dy*(p.r+38)
   if(abs(x-other.x)<100&&abs(y-other.y)<92)x+=p.x>=other.x?80:-80
   label(p.hp,min(850,max(50,x)),y,55+10*exp(-(n-p.hit)/15),n-p.hit<18?pink:white,9)
  }
 }else if(post>61)alpha((post-61)/24,()=>{
  let p=s.balls[s.winner]
  label(p?displayName(p.name).toUpperCase()+' WINS':'DRAW',450,p?628:450,104,p?tone(p):white,9,790)
  if(p&&!s.showcase)label(p.hp+' HP',450,723,62,white)
 })
 // The held pose stays still while the ink exposure advances in real time.
 // Keep the inversion on the fighters, never the screen or HUD.
 if(s.signature&&!post)for(const p of s.balls){
  if(p.inkAt==null||!p.hp)continue
  const age=n-p.inkAt
  const time=age===0?(s.freeze||0)-(s.hold||0):age+9
  if(time>=15||time>=4&&time<7||time>=10&&time<13)continue
  const dark=time>=7&&time<10
  dot(p.x,p.y,p.r+2,'#07070b')
  dot(p.x,p.y,p.r-3,dark?'#07070b':'#fff')
  label(p.hp,p.x,p.y,p.r*.94,'#fff',dark?0:5,p.r*1.65)
 }
 const hit=s.flash
 if(hit&&hit.born===s.n&&!post){
  const elapsed=(s.freeze||0)-(s.hold||0)
  if(elapsed<6){
   const neg=elapsed<3,black='#050509',paper='#ffffff'
   const fill=neg?black:paper,edge=neg?paper:black
   const fighters=s.balls.filter(p=>p.i===hit.victim||hit.block&&p.i===hit.i)
   for(const p of fighters){
    if(!hit.block||!p.geometry||hypot(p.x-hit.x,p.y-hit.y)>p.arm.length+60)continue
    for(const poly of p.geometry)path(poly.map(q=>[q.x,q.y]),fill,edge,4)
   }
   for(const p of fighters){
    const a=atan2(hit.y-p.y,hit.x-p.x)
    local(p.x,p.y,a,()=>{
     const r=p.r
     dot(0,0,r+5,black);dot(0,0,r+2,edge);dot(0,0,r-2,fill)
     if(plain)local(0,0,-a,()=>label(p.hp,0,0,r*.95,edge,0,1.65*r))
     arc(0,0,r-9,edge,4,-1.15,1.15)
     for(const j of [-1,1])path([[-r*.85,j*r*.32],[-r*.2,j*r*.68],[-r*.56,j*r*.32]],edge)
    })
   }
   local(hit.x,hit.y,hit.a,()=>{
    if(!hit.block&&hit.weight<3){
     const col=s.balls[hit.victim]?.c||black
     for(let j=-2;j<=2;j++)local(0,0,PI+j*.46+.18*cos(hit.born+j),()=>{
      const d=12+elapsed*7+8*sin(j*5)
      path([[d,-4],[d+35+16*cos(j*3),0],[d,4]],j%2?col:black)
     })
     return
    }
    const power=(.29+hit.weight*.092)*(neg?1:1.12)
    c.scale(power,power)
    for(let j=0;j<16;j++){
     const a=j*TAU/16+.14*sin(j*15+hit.born)
     const len=65+84*(.5+.5*cos(j*13+hit.born))
     local(0,0,a,()=>{
      const x=neg?35:62
      path([[x,-3],[x+len*.32,-5],[x+len,0],[x,2]],edge,fill,1.8)
     })
    }
    path([[-114,-6],[-17,-12],[-63,-80],[-6,-26],[25,-138],[17,-21],[75,-57],[27,-7],[117,4],[20,14],[45,71],[1,24],[-36,146],[-21,23],[-78,54],[-32,4]],edge,fill,5)
    path([[-64,-3],[-6,-6],[12,-66],[8,-4],[51,3],[4,6],[-17,78],[-11,6]],fill)
   })
  }
 }
 if(s.inset){
  const m=s.inset
  c.fillStyle=light?'#e6e6eb':'#06060c'
  for(let i=0;i<4;i++){c.fillRect(0,0,900,m);c.translate(900,0);c.rotate(PI/2)}
  c.strokeStyle=light?ink:'#85859e';c.lineWidth=6;c.strokeRect(m,m,900-2*m,900-2*m)
 }
 c.restore();c.lineWidth=s.finale&&!s.done?10:5;c.strokeStyle=s.finale&&!s.done?tone(s.finale.p):light?'#090718':'#55576c';c.strokeRect(0,0,900,900)
 if(s.squads){c.restore();return}
 for(let p of s.balls){
  const x=p.i?680:220
  const casting=s.finale?.p===p&&!s.done
  if(p.spec.weapon||p.spec.boss)meter(c,plain,p,n,casting?s.finale:p.spell?.ultimate?p.spell:null,tone(p))
  else caption(p,p.spec.rule,955,43,tone(p))
  let active=!passives.has(p.name)
  let txt=p.stat||({Nectar:p.stolen+' STOLEN',Spool:s.zones.filter(z=>z.p===p).length+' WIRES',Thorn:s.zones.filter(z=>z.p===p).length+' SPIKES',Rivet:s.zones.filter(z=>z.p===p).length+' GUNS',Halo:p.orbit.length+(p.orbit.length===1?' MOON':' MOONS'),Maw:(6+p.charge*2)+' DMG',Foil:p.reach+' REACH',Pack:s.shots.filter(m=>m.p===p).length+(s.shots.filter(m=>m.p===p).length===1?' SHARK':' SHARKS'),Puff:p.r+' PX',Drift:'0 FLAKES',Knuckle:(6+p.charge*2)+' DMG',Dart:Math.round(p.v)+' PX/S',Coil:weapons(p,n).length+' SCALES'}[p.name])||(active?p.hits+(p.hits===1?' HIT':' HITS'):p.banks+(p.banks===1?' BANK':' BANKS'))
  const k=p.casts
  // Use the exact gameplay quantities, including the interval before the first cast.
  if(!p.form){
   if(p.name==='Mist')txt=min(470,66*(k+p.rank))+' PX FLOOD'
   if(p.name==='Ember'&&!k)txt='0 FLAMES'
   if(p.name==='Patch')txt=min(8,2+Math.floor(k/2))+' BANKS'
   if(p.name==='Stitch')txt=min(7,3+Math.floor(k/3))+' BANKS'
   if(p.name==='Tangle')txt=s.zones.filter(z=>z.p===p&&z.type==='web').length+' STRANDS'
   if(p.name==='Fury')txt=Math.round(64+2*(100-100*p.hp/p.maxHp))+' PX DEPTH'
   if(p.name==='Gulp'&&p.form==null&&enemy(s,p).name!=='Gulp')txt='COPY '+enemy(s,p).name
  }
  if(p.caption?.until>n&&!s.done&&!casting&&n<p.readyAt&&!(n-p.rankedAt<106)){
   const f=clamp((p.caption.until-n)/92)
   alpha(min(1,f*5),()=>caption(p,p.caption.title,1108,36+12*f**8,tone(p),6,395))
  }

  if(p.stat&&s.zones.some(z=>z.p===p&&z.design)&&!s.done){
   txt=String(txt).replace(/^1 (.*)S$/, '1 $1')
  }
  if(!s.done&&p.spec.weapon&&n-p.rankedAt<92&&n<p.readyAt)
   caption(p,'UPGRADE '+p.rank,1108,37,sun,6)
  if(p.spec.style==='form'&&!p.stat&&!['Mist','Ember','Pack','Halo','Thorn'].includes(p.name))txt='0 '+(growthUnit(p.name)||'PX')
  if(p.spec.weapon&&/^[0-9]+ .*DMG$/.test(txt)){
   const amount=Math.round(parseInt(txt)*(tuning[p.name]||1)**.72*(n>4200?1.65:1))
   txt=txt.replace(/^[0-9]+/,amount)
  }
  caption(p,String(txt).toUpperCase(),1038,46,tone(p),7,425)
  if(active&&!p.spec.weapon&&!s.done){
   line(x-154,1090,x+154,1090,'#2b2934',8)
   line(x-154,1090,x-154+308*clamp(1-(p.next-n)/max(1,p.next-max(0,p.cast))),1090,tone(p),8)
  }
 }
 if(s.n>=4200&&!s.done)label('OVERTIME',450,1160,38,sun,6)
 c.restore()
}
