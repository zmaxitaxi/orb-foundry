// Run in screen space. The destination is already interactive underneath.
export function crossover(toRace,origin,oldSwitch){
 const logo=document.querySelector('.logo'),tab=document.querySelector('#racer')
 const target=logo.getBoundingClientRect(),track=tab.querySelector('i').getBoundingClientRect()
 const w=innerWidth,h=innerHeight,scale=Math.min(w/355,h/285,2.35)
 const center=r=>[r.left+r.width/2,r.top+r.height/2]
 const [ox,oy]=center(origin),[tx,ty]=center(target),[sx,sy]=center(oldSwitch)
 const root=document.createElement('div')
 root.className='crossover'
 root.setAttribute('aria-hidden','true')
 const ns='http://www.w3.org/2000/svg'
 const stage=document.createElementNS(ns,'svg')
 stage.setAttribute('viewBox','0 0 '+w+' '+h)
 root.append(stage)
 // Reuse the header artwork, including wheel symbols, with local paint IDs.
 function actor(selector,x,y){
  const group=document.createElementNS(ns,'g')
  const copy=logo.querySelector(selector).cloneNode(true)
  const art=document.createElementNS(ns,'g')
  art.setAttribute('transform','translate('+x+' '+y+')')
  for(const el of copy.querySelectorAll('[id]'))el.id='flight-'+el.id
  for(const el of copy.querySelectorAll('[fill],[href]')){
   for(const key of ['fill','href']){
    const v=el.getAttribute(key)
    if(v?.startsWith('url(#')||key==='href'&&v)el.setAttribute(key,v.replace('#','#flight-'))
   }
  }
  art.append(...copy.children)
  group.append(art);stage.append(group)
  return group
 }
 const car=actor('.formula',-75,-38),orb=actor('.champion',-40,-51)
 const driver=car.querySelector('.driver'),helmet=orb.querySelector('.helmet')
 const sparks=document.createElement('div')
 root.append(sparks)
 document.body.append(root)
 logo.style.visibility='hidden'
 const duration=toRace?1480:1640
 const dx=sx-center(track)[0],dy=sy-center(track)[1]
 const slide=tab.animate([{translate:dx+'px '+dy+'px'},{translate:dx+'px '+dy+'px',offset:.19},{translate:'0 0',offset:.42},{translate:'0 0'}],{duration})
 function burst(x,y,r){
  for(let i=0;i<18;i++){
   const el=document.createElement('i')
   sparks.append(el)
   const turn=i*137,reach=r*(.5+(i*17%11)/13)
   const base='translate('+x+'px,'+y+'px) rotate('+turn+'deg)'
   el.animate([{transform:base+' translateX(4px)'},{transform:base+' translateX('+reach+'px) scaleX(.15)',opacity:0}],{duration:310+i%4*50,fill:'forwards',easing:'ease-out'})
  }
 }
 const mix=(a,b,t)=>a+(b-a)*t
 const clamp=n=>Math.max(0,Math.min(n,1))
 const smooth=t=>t*t*(3-2*t)
 const arc=t=>4*t*(1-t)
 function place(el,x,y,s,angle=0){
  el.setAttribute('transform','translate('+x+' '+y+') rotate('+angle+') scale('+s+')')
 }
 let frame,start,hit=false,landed=false,finished=false
 function stop(){
  if(finished)return
  finished=true
  cancelAnimationFrame(frame)
  slide.cancel()
  root.remove()
  logo.style.visibility=''
  window.removeEventListener('resize',stop)
 }
 function draw(now){
  start??=now
  const t=clamp((now-start)/duration)
  const phase=(a,b)=>clamp((t-a)/(b-a))
  root.style.backgroundColor='rgba(7,5,12,'+(.79*phase(.09,.38)*(1-phase(.73,.99)))+')'
  const cx=w*(toRace?.36:.46),cy=h*.54
  const contact=phase(0,.19)
  const x=mix(ox,sx,contact),y=mix(oy,sy,contact)-arc(contact)*Math.min(17,sy*.36)
  if(t>=.19&&!hit){
   hit=true
   burst(sx,sy,58)
   tab.querySelector('i').animate([{scale:'1.25 .63'},{scale:'.88 1.26'},{scale:'1'}],{duration:300})
  }
  if(toRace){
   const jump=phase(.19,.53),launch=phase(.6,.92)
   const carX=mix(-90*scale,cx,smooth(phase(.12,.43)))+(w+100*scale-cx)*launch**2
   const carY=cy+Math.sin(phase(.53,.64)*Math.PI)*6*scale
   driver.style.display='none'
   place(car,carX,carY,scale)
   const airborne=t<.53
   const px=airborne?mix(x,cx-3*scale,jump):carX-3*scale
   const py=airborne?mix(y,cy-11*scale,jump*jump):carY-11*scale
   place(orb,px,py,mix(origin.width/80,.77*scale,smooth(jump)),360*smooth(jump))
   if(!airborne&&!landed){landed=true;burst(cx,cy,65*scale)}
   if(t>.88){
    const u=phase(.88,1)
    orb.style.display='none';driver.style.display=''
    place(car,mix(-target.width,tx,1-(1-u)**3),ty,target.width/150)
   }
  }else{
   const brake=phase(.19,.43),exit=phase(.46,.74),leap=phase(.43,.72),returning=phase(.77,1)
   const carX=mix(x,cx,smooth(brake))+(w-cx+100*scale)*exit**2
   place(car,carX,mix(y,cy,smooth(brake)),mix(origin.width/150,scale,smooth(brake)),arc(brake)*16)
   orb.style.display=t<.43?'none':''
   if(t>=.43)driver.style.display='none'
   const ax=mix(cx-3*scale,w*.55,leap),ay=mix(cy-11*scale,h*.62,leap)-arc(leap)*h*.29
   const size=mix(.77*scale,scale,leap)
   const helmetDrop=phase(.46,.6)
   helmet.setAttribute('transform','translate(0 '+(-h/scale*(1-helmetDrop)**2)+') rotate('+(helmetDrop-1)*100+' 40 45)')
   place(orb,mix(ax,tx,returning),mix(ay,ty+target.width*.1125,returning)-arc(returning)*h*.17,mix(size,target.width/80,returning),-360*smooth(returning))
   if(t>=.72&&!landed){landed=true;burst(ax,ay+22*scale,83*scale)}
  }
  if(t<1)frame=requestAnimationFrame(draw)
  else stop()
 }
 window.addEventListener('resize',stop)
 frame=requestAnimationFrame(draw)
 return stop
}
