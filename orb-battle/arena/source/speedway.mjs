import {raceOrb} from './raceart.mjs'

// Title sequence only. Camera tracks the leaders, then pushes in at the tape.
export function speedway(host){
 const canvas=document.createElement('canvas')
 canvas.setAttribute('aria-hidden','true')
 host.prepend(canvas)
 const c=canvas.getContext('2d')
 const still=matchMedia('(prefers-reduced-motion: reduce)')
 const {sin,cos,PI}=Math
 let frame,last,t=0,w,h,paused=still.matches
 const rect=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(x,y,a,b)}
 const clamp=v=>Math.max(0,Math.min(1,v))
 const smooth=v=>clamp(v)**2*(3-2*clamp(v))
 function draw(){
  const phase=t%8,close=smooth((phase-3.6)/2.8)*(1-smooth((phase-6.6)/1.4))
  const speed=t*1.6-.7*close
  const gradient=c.createLinearGradient(0,0,0,h)
  for(const [offset,color] of [[0,'#090b11'],[.25,'#15213a'],[.43,'#b42d31'],[.52,'#ff9669'],[.55,'#092139'],[1,'#07090d']])gradient.addColorStop(offset,color)
  rect(0,0,w,h,gradient)
  for(let j=1;j<130;j++){
   const x=((j*.618+50-speed*.005)%1)*w
   rect(x,h*.4*((j*.743)%1),j%3+1,1,'#fff9')
  }
  for(let layer=0;layer<3;layer++){
   const step=h*(.026+layer*.018)
   const shift=(speed*(.035+.065*layer)*h)%(step*60)
   for(let i=0;i<60+w/step;i++){
    const x=i*step-shift,k=i%60
    if(x<-step||x>w)continue
    const y=h*(.32+.044*layer+.098*sin(k*13.2+layer)+.033*sin(49*k))
    rect(x,y,step-1,h*.58-y,['#4f2639','#1f2434','#070b16'][layer])
    rect(x,y,step-1,1,'#95dbff')
    if(k%4===0)rect(x+step*.5,y-h*.04,2,h*.04,'#fd7699')
    for(let j=0;j<8;j++)if((k+j)%3)rect(x+step*.12,y+6+j*7,step*.5,2,k%2?'#81e8fd77':'#ffb8df88')
   }
  }
  const mid=h*.49
  const r=Math.min(w*.097,h*.079)
  c.save()
  c.translate(w*.5,mid)
  c.scale(1+close*.45,1+close*.45)
  for(let i=0;i<2;i++){
   const y=(i?1:-1)*r*1.25
   const tint=i?'#ffd06b':'#71ffdf'
   rect(-w,y-r*1.14,w*2,r*2.28,'#161b25fc')
   rect(-w,y+r*1.10,w*2,2,tint)
   for(let j=0;j<24;j++){
    const x=w*((j/12+100-speed*.68)%2-1)
    rect(x,y+r*.95,w*.052,3,tint)
    rect(x,y-r*.88,w*.042,1,tint+'aa')
   }
  }
  for(const sign of [-1,1]){
   const y=sign*r*2.48
   for(let i=-1;i<2*w/(r*.65)+2;i++){
    const x=-w+i*r*.65-(speed*r*12)%(r*1.3)
    rect(x,y-r*.07,r*.65+1,r*.14,i%2?'#ff3327':'#f6eee4')
   }
   rect(-w,y+sign*r*.15,w*2,2,'#eaf2ff')
  }
  for(let j=0;j<6;j++){
   const x=w*((j/3+40-speed*.24)%2-1),y=-r*2.6
   rect(x,y-r*.78,r*.04,r*.78,'#101521')
   c.shadowColor='#a9dfff';c.shadowBlur=11
   for(let k=0;k<10;k++)rect(x-r*.32+(k%5)*r*.14,y-r*.78+Math.floor(k/5)*r*.12,r*.11,r*.09,'#f4ffff')
   c.shadowBlur=0
  }
  const line=phase<3.6?w:w*(.64-.233*(phase-3.6))-(phase>6?Math.pow(phase-6,2)*w:0)
  const step=r*.38
  for(let j=-7;j<7;j++)for(let k=0;k<3;k++)rect(line+k*step,j*step,step+1,step+1,(j+k)%2?'#f1ffff':'#161833')
  for(let i=0;i<2;i++){
   const dir=i?1:-1,tint=i?'#ffb745':'#54ffe7'
   const x=w*(-.1+dir*.123*cos(t*2.1)*(1-close*.86)+.09*close)
   const y=dir*r*1.24+sin(9*t+i)*r*.14
   const trail=c.createLinearGradient(x-w*.57,0,x,0)
   trail.addColorStop(0,tint+'00');trail.addColorStop(1,tint)
   rect(x-w*.57,y-r*.48,w*.57,r*.96,trail)
   for(let j=0;j<30;j++){
    const u=(j*.618+t*1.2)%1
    rect(x-u*w*.62,y+sin(j*17)*r*.83,w*.095,1+j%3,tint+'aa')
   }
   c.save()
   c.translate(x,y)
   c.shadowBlur=20;c.shadowColor=tint
   c.rotate(i ? .1*sin(6*t) : t*3.6)
   raceOrb(c,i?'Bolt':'Fibonacci',0,0,r,Math.floor(t*120))
   c.restore()
  }
  if(phase>6.1){
   for(let j=0;j<95;j++){
    const u=phase-6.1,angle=j*2.4
    rect(u*w*.4*cos(angle),u*h*.37*sin(angle)+h*u*u*.08,5,9,['#ffe483','#78ffdf','#fff'][j%3])
   }
  }
  c.restore()
  const shade=c.createLinearGradient(0,h*.6,0,h*.86)
  shade.addColorStop(0,'#07090d00');shade.addColorStop(1,'#07090d')
  rect(0,h*.6,w,h*.4,shade)
 }
 function resize(){
  const d=Math.min(2,devicePixelRatio)
  w=host.clientWidth;h=host.clientHeight
  canvas.width=w*d;canvas.height=h*d;c.scale(d,d)
  draw()
 }
 function animate(now){
  if(last)t+=Math.min(50,now-last)/1000
  last=now
  draw()
  frame=requestAnimationFrame(animate)
 }
 function update(){
  cancelAnimationFrame(frame)
  last=0
  if(!paused)frame=requestAnimationFrame(animate)
 }
 function preference(){paused=still.matches;update()}
 window.addEventListener('resize',resize)
 still.addEventListener('change',preference)
 resize();update()
 return ()=>{
  cancelAnimationFrame(frame)
  window.removeEventListener('resize',resize)
  still.removeEventListener('change',preference)
  canvas.remove()
 }
}
