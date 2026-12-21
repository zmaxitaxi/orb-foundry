// Decorative title sequence. Only the studio owns the recording canvas.
export function titleScene(host, portraits) {
 const screen = document.createElement('canvas')
 screen.setAttribute('aria-hidden','true')
 host.prepend(screen)
 const ctx = screen.getContext('2d')
 const sky = document.createElement('canvas')
 const reduced = matchMedia('(prefers-reduced-motion: reduce)')
 const fighters = portraits.map(src => {
  const img = new Image()
  img.src = src
  return img
 })
 const {sin,cos,PI} = Math
 let w,h,frame,last,elapsed = 0,paused = reduced.matches
 let seed = 27
 const random = () => (seed = seed*16807%2147483647)/2147483647
 const stars = Array.from({length:320},()=>[random(),random(),random(),random()])
 function glow(c,x,y,r,color) {
  const g = c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color)
  g.addColorStop(1,color.slice(0,7)+'00')
  c.fillStyle = g
  c.fillRect(x-r,y-r,r*2,r*2)
 }
 function landscape() {
  seed = 81
  w = screen.width = sky.width = Math.round(host.clientWidth/2)
  h = screen.height = sky.height = Math.round(host.clientHeight/2)
  ctx.imageSmoothingEnabled = false
  const c = sky.getContext('2d')
  const horizon = c.createLinearGradient(0,0,0,h)
  for(const [y,color] of [[0,'#06071b'],[.35,'#15173f'],[.61,'#44328a'],[.76,'#f387b0'],[1,'#180f3c']])horizon.addColorStop(y,color)
  c.fillStyle = horizon
  c.fillRect(0,0,w,h)
  glow(c,w*.12,h*.57,h*.65,'#256bff90')
  glow(c,w*.89,h*.6,h*.65,'#ff357d70')
  // A banded planet on the horizon and thin, windblown clouds.
  const r = Math.min(w*.24,h*.24)
  for(let i=-r;i<r;i++){
   const dx = Math.sqrt(r*r-i*i)
   if(i>r*.06 && Math.floor(i)%7<2)continue
   c.fillStyle = i<0?'#ffecc3':'#ffbb98'
   c.fillRect(Math.round(w/2-dx),Math.round(.74*h+i),Math.ceil(2*dx),1)
  }
  for(let i=0;i<74;i++){
   const x = random()*w,y = (.42+random()*.32)*h
   c.fillStyle = i%2?'#f5beff22':'#39196844'
   for(let j=0;j<5;j++)c.fillRect(Math.floor(x+random()*30),Math.floor(y+random()*6),random()*w*.12,1+Math.floor(random()*2))
  }
  for(let layer=0;layer<4;layer++){
   let noise = 0
   for(let x=0;x<w;x+=2){
    const a = x/w
    noise = noise*.95+random()*4-2
    const altitude = Math.abs(a-.5)*(.32+.06*layer)+.048*sin(19*a+layer)+.024*cos(42*a+layer)
    const y = Math.round(h*(.79+layer*.058-altitude)+noise)
    c.fillStyle = ['#573688','#332464','#17183e','#090b22'][layer]
    c.fillRect(x,y,2,h)
    c.fillStyle = ['#eb8dc6','#a95fae','#6344a4','#2f2666'][layer]
    c.fillRect(x,y,2,random()*3)
   }
  }
  const shade = c.createLinearGradient(0,h*.65,0,h)
  shade.addColorStop(0,'#06071b00')
  shade.addColorStop(1,'#06071b')
  c.fillStyle = shade
  c.fillRect(0,0,w,h)
 }
 function draw(time) {
  const phase = time%5
  const impact = phase-2.25
  const rush = impact<0 ? Math.pow(Math.max(0,1+impact/.68),3) : Math.pow(Math.max(0,1-impact/1.15),3)
  const size = Math.min(w*.41,h*.34)
  const mid = w/2, y = h*.50
  const distance = Math.min(w*.255,h*.46)
  const dx = distance*(1-rush)+size*.43*rush
  // Exchange alternating volleys before crossing blades, then recoil into a beam lock.
  const bolt=(x1,y1,x2,y2,color,width,offset)=>{
   ctx.beginPath()
   ctx.moveTo(x1,y1)
   for(let j=1;j<15;j++){
    const t=j/15
    ctx.lineTo(x1+(x2-x1)*t,y1+(y2-y1)*t+sin(t*PI)*sin(j*43+offset)*width)
   }
   ctx.lineTo(x2,y2)
   ctx.strokeStyle=color
   ctx.lineWidth=width*.46
   ctx.stroke()
   ctx.strokeStyle='#fff'
   ctx.lineWidth=Math.max(1,width*.13)
   ctx.stroke()
  }
  const lock=Math.max(0,1-Math.abs(phase-4.12)/.69)
  const focus=mid+sin(time*13)*distance*.22*lock
  const power=Math.max(0,1-Math.abs(impact)*3.4)
  const shake=sin(impact*98)*power*size*.036
  ctx.save()
  ctx.translate(shake,shake*.65)
  ctx.drawImage(sky,-5,-5,w+10,h+10)
  for(const [u,v,k,m] of stars){
   const x = Math.round(w*u), sy = Math.round(h*(v*.67))
   ctx.fillStyle = 'rgba(255,255,255,'+(.47+.4*sin(time*2+40*k))+')'
   ctx.fillRect(x,sy,1,1)
   if(m>.95){ctx.fillRect(x-2,sy,5,1);ctx.fillRect(x,sy-2,1,5)}
  }
  const bob=sin(time*2.51)*size*.08*(1-rush)
  for(const [i,dir] of [-1,1].entries()){
   const color=i?'#ff457f':'#48baff'
   const from=mid+dir*dx,cy=y+dir*bob
   for(let j=0;j<3;j++){
    const t=(phase-.16-i*.45-j*.17)/.74
    if(t<0||t>1)continue
    const x=from-dir*distance*2*t
    const py=cy-dir*(2*t*bob+size*(.19+j*.075)*sin(t*PI))
    const r=size*(.038+j*.009)
    glow(ctx,x,py,r*4,color)
    ctx.fillStyle=color
    ctx.beginPath()
    ctx.moveTo(x+dir*r*6,py-r*.65)
    ctx.lineTo(x,py-r)
    ctx.lineTo(x,py+r)
    ctx.fill()
    ctx.fillStyle='#fffbc8'
    ctx.beginPath()
    ctx.arc(x,py,r*.72,0,2*PI)
    ctx.fill()
   }
   if(lock){
    const beamY=y-size*.1
    glow(ctx,from,cy,size*.6*lock,color)
    bolt(from,cy,focus,beamY,color,size*lock*.14,time*54)
    bolt(from,cy,focus,beamY,color,size*lock*.065,-time*37)
    glow(ctx,focus,beamY,size*.42*lock,'#fff6d2')
   }
   if(rush>.02){
    ctx.save()
    ctx.translate(from,cy)
    ctx.scale(-dir,1)
    ctx.rotate((impact+.15)*3.5)
    ctx.beginPath()
    ctx.arc(0,0,size*.57,-2.1,.25)
    ctx.arc(0,0,size*(.57-.11*rush),.25,-2.1,true)
    ctx.closePath()
    ctx.fillStyle=color
    ctx.fill()
    ctx.strokeStyle='#fff'
    ctx.lineWidth=1.6
    ctx.stroke()
    ctx.restore()
   }
  }
  for(const [i,dir] of [-1,1].entries()){
   const x = mid+dir*dx
   const cy = y+dir*bob
   const color = i?'#ff457f':'#48baff'
   glow(ctx,x,cy,size*.82,color+'b0')
   ctx.save()
   ctx.translate(x,cy)
   ctx.scale(-dir,1)
   for(const [u,v,k] of stars.slice(0,70)){
    const t = (time*(.3+k*.6)+u)%1
    ctx.fillStyle = k>.8?'#fff4c6':color
    ctx.globalAlpha = 1-t
    ctx.fillRect(-size*(.05+t*.88),size*(v-.5)*(.58+t*.36),2+size*rush*.35,1+k*2)
   }
   ctx.globalAlpha = 1
   ctx.rotate(.055*cos(time*2.51)+rush*.32-.27*lock)
   const img = fighters[i]
   if(img.naturalWidth){
    for(let j=3;j>0&&rush>.1;j--){
     ctx.globalAlpha=rush*(.4-j*.08)
     ctx.drawImage(img,-size*(.5+j*.22),-size/2,size,size)
    }
    ctx.globalAlpha=1
    ctx.drawImage(img,-size/2,-size/2,size,size)
   }
   ctx.restore()
  }
  if(impact>=0 && impact<.96){
   const t = impact/.96
   ctx.save()
   ctx.translate(mid,y-size*.17)
   ctx.globalAlpha = (1-t)**2
   glow(ctx,0,0,size,'#fff6c4')
   for(const [u,v,k] of stars.slice(0,54)){
    ctx.rotate(u*PI*2)
    ctx.fillStyle = k>.6?'#fff':'#ffdf72'
    ctx.fillRect(size*Math.sqrt(t)*v*1.5,0,size*(1-t)*.22,1+k*3)
   }
   ctx.strokeStyle = '#fff'
   ctx.lineWidth = 1+4*(1-t)
   ctx.beginPath()
   ctx.arc(0,0,size*Math.sqrt(t),0,2*PI)
   ctx.stroke()
   ctx.restore()
  }
  ctx.restore()
 }
 function animate(now){
  if(last && !paused)elapsed += Math.min(50,now-last)/1000
  last = now
  draw(elapsed)
  if(!paused)frame = requestAnimationFrame(animate)
 }
 function resize(){
  // Keep the wordmark inside the screen on devices without Impact.
  const title = host.querySelector('h1')
  ctx.font = '100px Impact, monospace'
  const width = ctx.measureText('Orb Battle Ground').width
  ctx.font = '100px monospace'
  title.classList.toggle('fallback',width===ctx.measureText('Orb Battle Ground').width)
  landscape()
  draw(elapsed)
 }
 const motion = host.querySelector('#motion')
 function update(){
  last = 0
  motion.setAttribute('aria-label',paused?'Play animation':'Pause animation')
  motion.textContent = paused?'▶':'Ⅱ'
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(animate)
 }
 motion.onclick = ()=>{paused=!paused;update()}
 function preference(){
  paused = reduced.matches
  update()
 }
 reduced.addEventListener('change',preference)
 window.addEventListener('resize',resize)
 resize()
 for(const img of fighters)img.onload=()=>draw(0)
 update()
 return ()=>{
  cancelAnimationFrame(frame)
  window.removeEventListener('resize',resize)
  reduced.removeEventListener('change',preference)
  motion.onclick = null
  screen.remove()
 }
}
