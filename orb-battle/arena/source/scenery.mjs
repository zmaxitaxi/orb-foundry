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
 el.style.backgroundImage='url('+tile.toDataURL()+')'
 el.replaceChildren()
 for(let j=0;j<8;j++){
  const spark=document.createElement('i')
  spark.textContent=motif
  spark.style.cssText='left:'+rand()*94+'%;top:'+(22+rand()*48)+'%;animation-delay:-'+rand()*6+'s'
  el.append(spark)
 }
}
