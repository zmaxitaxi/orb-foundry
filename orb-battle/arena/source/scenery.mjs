// Decorative pixel landscapes for the setup screen only.
const regions={
 tide:'Anchor Bobber Brine Cling Drop Gulp Gum Inky Mist Nacre Pack Puff Reef Sip Skip Toad Undertow Vortex',
 garden:'Achoo Bloom Buck Buzz Buzzcut Grove Hiss Knot Nectar Pip Radish Seedling Skitter Sprout Tangle Thorn Wisp Grow',
 frost:'Cubit Curl Drift Floe Rime Facet',
 solar:'Boom Cinder Dawn Ember Flare Flint Fuse Lux Melty Sol Zenith',
 spires:'Bastion Centurion Crypt Dealer Foil Lance Mason Oath Tether Thud Loom Dusk',
 cosmos:'Arc Blink Doze Echo Halo Jitter Nova Null Parallax Prism Rift Vault Doorway',
 dunes:'Atlas Auger Chance Dune Quake Tecton Ton Plummet',
 circuit:'Amp Bank Bolt Dice Double Drill Factorial Fibonacci Golden_Ratio Square Pixel Tilt Surge Loop Pace Patch Rivet Salvo Scope Scout Rush Rollo Spin Toot Poles',
}
export function backdrop(el,name,color,motif,side){
 const type=Object.keys(regions).find(key=>regions[key].split(' ').includes(name.replace(' ','_')))||'skyline'
 let seed=[...name].reduce((a,c)=>(a*31+c.charCodeAt(0))%2147483647,17)
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const tile=document.createElement('canvas')
 tile.width=320;tile.height=240
 const c=tile.getContext('2d')
 const ink='#090b23',accent=name==='Dusk'?'#867aff':name==='Zenith'?'#ff8757':color
 el.style.setProperty('--tint',accent)
 const box=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))}
 const gradient=c.createLinearGradient(0,0,0,214)
 gradient.addColorStop(0,ink);gradient.addColorStop(.68,accent);gradient.addColorStop(1,ink)
 box(0,0,320,240,gradient)
 for(let j=0;j<120;j++){
  const x=rand()*320,y=rand()*136
  box(x,y,1,1,'#ffffff99')
  if(j%11===0){box(x-1,y,3,1,'#fff9');box(x,y-1,1,3,'#fff9')}
 }
 const sunX=side?240:80,sunY=66+rand()*18,r=22+rand()*12
 for(let y=-r;y<r;y++){
  const w=Math.sqrt(r*r-y*y)
  if(type==='circuit'&&y>0&&Math.floor(y)%4===0)continue
  box(sunX-w,sunY+y,name==='Dusk'?Math.min(2*w,11+Math.abs(y)*.24):2*w,1,type==='solar'?'#ffeeba':'#e1eaffaa')
 }
 for(let k=0;k<3;k++){
  const tone=['#11102f44','#100f36aa','#090b23'][k]
  let drift=0
  const offset=rand()*10
  for(let x=0;x<320;x+=2){
   drift=drift*.92+rand()*4-2
   const y=132+22*k+Math.sin(x/21+offset)*12+Math.sin(x/10)*5+drift
   box(x,y,2,240,tone)
   if(type==='frost')box(x,y,2,rand()*9,'#dffeffad')
  }
 }
 if(type==='tide'||type==='cosmos'){
  box(0,145,320,100,ink)
  for(let j=0;j<245;j++)box(rand()*320,145+rand()*55,rand()*21,1,accent+'74')
 }else if(type==='garden'||type==='spires'||type==='skyline'||type==='circuit'){
  for(let j=0;j<32;j++){
   const x=rand()*320,y=85+rand()*87,w=5+rand()*16
   if(type==='garden'){
    for(let i=0;i<58;i+=2)box(x-i*.32,y+i,i*.64,2,ink)
    box(x-2,y+50,4,140,ink)
   }else{
    box(x,y,w,140,ink)
    if(type==='spires')for(let i=0;i<w*2;i++)box(x+i/4,y-i,w-i/2,1,ink)
    for(let i=0;i<8;i++)box(x+rand()*(w-2),y+3+rand()*36,1,2,accent+'aa')
   }
  }
 }
 if(type==='circuit'){
  for(let j=-12;j<=12;j++){
   c.beginPath();c.moveTo(160,144);c.lineTo(160+j*60,240);c.strokeStyle=accent+'9a';c.stroke()
  }
  for(let j=1;j<10;j++)box(0,145+j*j,320,1,accent+'99')
 }
 const shade=c.createLinearGradient(0,105,0,206)
 shade.addColorStop(0,'#090b2300');shade.addColorStop(1,ink)
 box(0,105,320,135,shade)
 if(el.closest('#arena')){
  c.save()
  c.globalAlpha=.86
  c.translate(side?-248:0,0)
  colosseum(c,568,240,rand,accent)
  c.restore()
 }else{
  // Pit wall, illuminated kerbs and lane markings.
  for(let j=0;j<28;j++){
   box(j*12,129,12,5,j%2?'#ff322a':'#edf3ff')
   box(j*12,136,12,4,'#06080d')
   box(j*22,148,12,2,'#ecf3ff90')
  }
  for(let i=0;i<5;i++){
   const x=32+i*66
   box(x,60,2,69,'#131826')
   for(let j=0;j<8;j++)box(x-10+j%4*5,60+Math.floor(j/4)*4,4,3,'#f0faff')
  }
 }
 el.style.backgroundImage='url('+tile.toDataURL()+')'
 el.replaceChildren()
 for(let j=0;j<8;j++){
  const spark=document.createElement('i')
  spark.textContent=motif
  spark.style.cssText='left:'+rand()*94+'%;top:'+(22+rand()*48)+'%;animation-delay:-'+rand()*6+'s'
  el.append(spark)
 }
}

// Painted once per resize, shared by the title and the matchup backgrounds.
export function colosseum(c,w,h,rand,tint){
 const rect=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(x,y,a,b)}
 const path=(points,color)=>{
  c.fillStyle=color;c.beginPath()
  for(const [x,y] of points)c.lineTo(x,y)
  c.closePath();c.fill()
 }
 const sky=c.createLinearGradient(0,0,0,h)
 for(const [y,color] of [[0,'#160d16'],[.22,'#51212a'],[.42,'#bc452b'],[.58,'#ffae48'],[.76,'#ffce77'],[1,'#3d1510']])sky.addColorStop(y,color)
 rect(0,0,w,h,sky)
 const sun=c.createRadialGradient(.5*w,.55*h,0,.5*w,.55*h,.43*h)
 for(const [f,color] of [[0,'#fff9c2'],[.23,'#ffe284'],[.24,'#ffbf5088'],[1,'#ef693300']])sun.addColorStop(f,color)
 rect(0,0,w,h,sun)
 for(let i=0;i<110;i++){
  const x=rand()*w,y=h*(.24+rand()*.34)
  rect(x,y,w*(.02+rand()*.18),1+rand()*3,i%2?'#ffe08818':'#6216251a')
 }
 for(let i=0;i<80;i++){
  const x=i*w/80,y=h*(.58+rand()*.043)
  rect(x,y,w/70,h*.1,'#a74424')
  if(i%7===0)path([[x-7,y],[x+2,y-6],[x+11,y]],'#a74424')
 }
 const crest=x=>h*(.63-.29*Math.pow(Math.abs(x/w-.5)*2,2.1))
 const count=Math.max(12,Math.round(w/h*24)),step=w/count
 for(let i=-1;i<=count;i++){
  const x=step*i,y=crest(x+step/2)
  rect(x,y,step+1,h,'#421716')
  for(let tier=0;tier<3;tier++){
   const top=y+tier*h*.084
   rect(x,top,step+1,h*.08,'#69261c')
   rect(x,top,step+1,2,'#f28a46')
   rect(x,top+3,step+1,2,'#32161b')
   rect(x+1,top+5,step*.11,h*.071,'#ac4828')
   const r=step*.31
   c.fillStyle='#250f16';c.beginPath()
   c.arc(x+step*.55,top+7+r,r,Math.PI,Math.PI*2)
   c.lineTo(x+step*.55+r,top+h*.082);c.lineTo(x+step*.55-r,top+h*.082);c.fill()
   if(rand()>.43)rect(x+step*.5,top+h*.068,1.5,3,'#ffc055')
  }
  if(i%3===0){
   rect(x,y-h*.065,1,h*.066,'#381313')
   path([[x,y-h*.065],[x+step*.85,y-h*.049],[x,y-h*.033]],'#940f18')
  }
 }
 for(let i=0;i<4400;i++){
  const x=rand()*w,y=crest(x)+h*(.16+.21*rand())
  rect(x,y,1+rand()*2,2,rand()>.91?'#ffad4a':'#301213')
 }
 for(const side of [0,1]){
  c.save()
  if(side){c.translate(w,0);c.scale(-1,1)}
  const a=Math.min(w*.115,h*.175),top=.19*h
  rect(a*.6,top-8,3,h,'#2e1314')
  rect(0,top,a*1.18,4,'#f4b654')
  path([[a*.12,top+4],[a*1.09,top+4],[a*1.09,.46*h],[a*.60,.54*h],[a*.12,.46*h]],'#620f17')
  rect(a*.21,top+4,a*.035,h*.26,'#eda44b')
  rect(a*.96,top+4,a*.035,h*.26,'#eda44b')
  c.translate(a*.6,.35*h)
  for(const d of [-1,1]){
   c.save();c.rotate(d*.65)
   rect(-a*.03,-a*.4,a*.06,a*.8,'#ffc35f')
   rect(-a*.13,a*.22,a*.26,a*.045,'#ffc35f')
   c.restore()
  }
  c.restore()
 }
 const floor=c.createLinearGradient(0,.55*h,0,h)
 floor.addColorStop(0,'#1a080c00');floor.addColorStop(.68,'#180c0eeb');floor.addColorStop(1,'#0d090b')
 rect(0,0,w,h,floor)
 if(tint){
  const g=c.createRadialGradient(.5*w,.43*h,0,.5*w,.43*h,.58*h)
  g.addColorStop(0,tint+'d0');g.addColorStop(1,tint+'00')
  rect(0,0,w,h,g)
 }
}
