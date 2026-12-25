// Body, accent, secondary, scoreboard. Keep the middle band open for HP.
const skins={
 Foil:'ffcc28 fff6be b36a19 ffd32c',Knuckle:'e43752 fff8ee 9b1839 ff6176',Thud:'515b72 ffa340 c9d9e3 ff9144',
 Dusk:'282555 8ea6ff 5954b6 8b95ff',Lance:'327ce2 bdf2ff ffffff 5aaaff',Rift:'3e145d f851da 913dea e965ff',
 Slice:'ee3450 ffb8c2 b51d40 ff4463',Zenith:'ff8042 fff071 ffd32e ff9635',Mason:'c75b36 f1b463 7a352b f2a456',
 Doodle:'fff2cb 353344 ff5353 5ae4aa',Butter:'e59b49 fff38e 9d532b ffc169',Tether:'485269 7ad9e7 c6f9ff 4dd4eb',
 Rivet:'33486a 75beff ff563e 63b7ff',Scope:'65874b 26372b ffc84a a5ca72',Brine:'109cb8 8dfaff ffd54b 18e2db',
 Anchor:'2e5876 93bbc9 ffffff 79bdd6',Pixel:'252340 ff3449 2cff8a 16f1ff',Inky:'442364 a180ef 16142f aa82ff',
 Grove:'458347 aadd4b 794e27 92d969',Dealer:'fff4e3 df243a 2b1f38 ff4762',Bobber:'fc5a33 ffffff ffc744 ff9257',
 Pack:'2789de 88edff 025aaf 45c8ff',Halo:'202452 ffd641 fff4c9 ffd14b',Zip:'ffd83a 383440 ff7435 ffd632',
 Flare:'2487ff 73efff fffaff 6cefff',Hiss:'59ad48 f5dd51 1a532f 8acc40',Crypt:'513179 e9dfff a9ff86 c5b4ff',
 Toad:'a4dd36 388239 ef60ef 9bea51',Thorn:'448349 b4eb47 205338 abdc42',Pip:'ed3538 85d34d 8f262c ff5241',
 Buzz:'ffca24 302036 fff090 ffce21',Nimbus:'393968 fff131 928aff ffe536',Chime:'cb8726 ffdc58 fffcc2 ffc244',
 Toot:'cc3443 323148 e6dfcd f04454',Lucky:'147451 ffd749 fff4cb ffd149',Wisp:'26968b a0ffdc ffffff 82ffda',
 Bloom:'f46094 ffbacb 9d2752 ff88a9',Stack:'faf2df 211c35 c2c2d3 cdbdee',Doze:'8470ce ffffff ffd969 b5a4ff',
 Prism:'9edbf5 ffffff 6354ac 6ef8df',Bang:'272240 ffa42c ff5071 ff6c63',Arc:'50ddae ffff79 f780ef 5beab7',
 Poles:'ef3d5a 398afb ffffff ff506d',Crash:'f77528 242339 fff195 ff963c',Cinder:'211c26 ff3526 ff922f ff4931',
 Nova:'6c299e d760ff fde6ff c477ff',Drift:'e1faff 66c4ff ffffff b9f5ff',Mist:'5687cc 94edff e3f5ff 8acbff',
 Skitter:'182630 31deb9 ff4361 3adab0',Vortex:'583497 b07aff 311257 a980ff',Tilt:'b1bed7 ffffff 536084 becde7',
 Fold:'fffdfa b2c8dc 7699bd e4f3ff',Dune:'e7ac51 2b7999 55311f f8bc7b',Ember:'be2a2c ff8515 ffee4e ff8a22'
}
export const colors=Object.fromEntries(Object.entries(skins).map(([n,s])=>[n,s.split(' ').map(c=>'#'+c)]))
export function body(c,p,x,y,r,n=0){
 const [base,a,b]=colors[p.name]||[p.c,p.c,p.c]
 c.save();c.translate(x,y);c.scale(r/8,r/8)
 // Only silhouette accents extend past the physical circle. Keep them short
 // and separate from the swing or projectile that can actually land a hit.
 const ink='#171329'
 const lift=beats=>Math.max(0,1-Math.abs(n-(p.cast??-999)-beats*.36)/beats)
 function shape(fill,points,stroke=.65){
  c.beginPath();for(const [u,v] of points)c.lineTo(u,v)
  c.closePath();c.lineJoin='round';c.lineWidth=stroke;c.strokeStyle=ink;c.stroke()
  c.fillStyle=fill;c.fill()
 }
 function round(u,v,d,fill){
  c.beginPath();c.arc(u,v,d,0,Math.PI*2);c.fillStyle=fill;c.fill()
 }
 function pair(fn){for(const dir of [-1,1]){c.save();c.scale(dir,1);fn();c.restore()}}
 round(0,0,8,base)
 function sparkle(u,v,size,color){
  c.save();c.translate(u,v);c.scale(size,size)
  shape(color,[[0,-1],[.28,-.25],[1,0],[.28,.25],[0,1],[-.28,.25],[-1,0],[-.28,-.25]],0.18)
  c.restore()
 }
 // Keep the HP field open. Silhouette cues belong to the fighter, and
 // props stay on the separate rotating layer.
 switch(p.name){
 case 'Zenith':case 'Flare':case 'Nova':{
  const violet=p.name==='Nova',blue=p.name==='Flare',rays=blue?8:violet?6:10
  const age=p.cast==null?0:Math.max(0,n-p.cast)
  const beat=violet?.5+.5*Math.cos(2*Math.PI*Math.max(0,age-27)/132):Math.max(0,1-age/65)
  c.save();c.rotate((violet?-1:1)*n/320)
  for(let i=0;i<rays;i++){
   c.rotate(Math.PI*2/rays)
   const h=10.5+(i%2?-.6:.6)+beat*(violet?1.7:1)
   if(violet)shape(a,[[-2,-8],[-1,-10],[.5,-h],[.5,-10],[2,-8],[1,-7]])
   else if(blue)shape(i%2?a:b,[[-1.7,-7.8],[0,-h-.6],[1.7,-7.8],[0,-7]])
   else shape('#ffbd1f',[[-2,-7.9],[-1.2,-9.3],[0,-h-.45],[1.2,-9.3],[2,-7.9]])
  }
  c.restore()
  round(0,0,8.9,ink);round(0,0,8.2,a);round(0,0,7.4,base)
  break
 }
 case 'Pack':{
  // The small bubbles divide just as the next copy leaves.
  const f=lift(36)
  if(f>0)pair(()=>{
   round(6+2*f,-5-f,1+1.1*f,ink)
   round(6+2*f,-5-f,.6+f,a)
  })
  break
 }
 case 'Dealer':{
  const f=lift(56)
  for(let i=-1;i<=1;i++){
   c.save();c.rotate(i*(.23+.22*f))
   shape('#fffcf6',[[-2,-7],[-2,-11],[2,-11],[2,-7]])
   shape(i?ink:a,[[0,-10.6],[.9,-9.6],[0,-8.6],[-.9,-9.6]],.1)
   c.restore()
  }
  break
 }
 case 'Drift':{
  const f=lift(42)
  for(let i=0;i<3;i++){
   c.save();c.rotate((i-1)*.61)
   const d=9+(i===1?2:0)+f*1.5
   shape(a,[[-2,-7],[0,-d],[2,-7],[0,-6.6]])
   shape('#ffffff',[[0,-d+.6],[1.2,-7.2],[0,-7.5]],.05);c.restore()
  }
  break
 }
 case 'Doodle':
  shape('#302a45',[[-6,-6],[-7,-8],[-4,-10],[1,-10],[2,-11],[3,-11],[3,-10],[7,-9],[5,-7]])
  shape('#cf344d',[[-5,-7],[5,-8],[5,-6.5],[-4,-5.5]],.42)
  break
 case 'Lucky':{
  const angle=1.3*lift(48)
  c.save();c.translate(6,-4);c.rotate(angle)
  shape('#e69e38',[[0,0],[2,-6],[3,-6],[1.4,0]])
  round(2.5,-6,1.85,ink);round(2.5,-6,1.3,'#fc4c44');round(2,-6.5,.42,'white');c.restore()
  break
 }
 case 'Poles':{
  const f=lift(45)
  // Opposite terminals flex together when attraction starts.
  for(const j of [-1,1]){
   c.save();c.scale(j,1);c.rotate(-.22*f)
   shape(j===1?a:base,[[2,-7],[2,-11],[6,-11],[6,-6]])
   shape('#e2ebf9',[[2,-9],[2,-11],[6,-11],[6,-9]],.26)
   c.restore()
  }
  break
 }
 case 'Fold':{
  const h=7+3*lift(52)
  pair(()=>{
   shape('#f4fbff',[[5,-4],[12,-h],[10,-2],[7,0]])
   shape(a,[[7,-2],[12,-h],[10,-2]],.25)
  });break
 }
 case 'Rift':pair(()=>{
  shape('#a54acc',[[3,-6],[7,-10],[7,-7],[5,-4]])
  shape('#fba6ed',[[5,-7],[7,-10],[6,-7]],.12)
 });break
 case 'Pip':case 'Grove':
  shape('#81452c',[[-.5,-7.5],[-1.3,-11],[.2,-11],[.6,-7.6]])
  shape('#8edd49',[[0,-9],[2,-11],[5,-11],[4,-9],[2,-8],[0,-8]])
  if(p.name==='Grove')shape('#47b357',[[-1,-9],[-3,-12],[-6,-12],[-5,-10],[-3,-9]])
  break
 case 'Bloom':{
  // Five notched cherry petals. The leading bud opens on the cast.
  const bud=Math.max(0,1-Math.abs(n-p.cast-38)/48)
  c.save();c.rotate(.05*Math.sin(n/42))
  for(let j=0;j<5;j++){
   const d=10.8+bud
   shape('#ff93b1',[[-3,-6],[-4,-9],[-2.5,-d],[0,-d+1.2],[2.5,-d],[4,-9],[3,-6]],.55)
   shape('#ffe0dd',[[-2,-d+.6],[0,-d+1.6],[2,-d+.6],[0,-7]],.1)
   c.rotate(Math.PI*2/5)
  }
  c.restore()
  round(0,0,8.6,ink);round(0,0,8,base)
  pair(()=>shape('#ffb1c9',[[4,6],[7,5],[10,6],[9,8],[6,8]],.47))
  break
 }
 case 'Buzz':pair(()=>{shape(ink,[[3,-7],[4,-10],[4.6,-10],[3.7,-7]]);round(4.5,-10,1.3,ink);round(4.5,-10,.75,base)
  shape('#a5faff',[[7,-4],[10,-7],[11,-6],[11,-4],[8,-2]])});break
 case 'Thorn':{
  const f=p.bank>0?Math.max(0,1-(n-p.bank)/72):0
  for(let i=0;i<8;i++){
   c.save();c.rotate(i*Math.PI/4)
   const d=11.1+f*2
   shape(a,[[-1.7,-7],[0,-d],[1.7,-7]])
   shape(f>.15?'#fff490':b,[[0,-d+.7],[1.3,-7.3],[0,-7.3]],.08)
   c.restore()
  }
  break
 }
 case 'Toad':pair(()=>{round(4.6,-7.8,2.7,ink);round(4.6,-7.8,2.1,'white');round(4.6,-7.8,1.1,ink)});break
 case 'Chime':{
  round(0,-9,1.8,ink);round(0,-9,1,a)
  shape(a,[[-6,4],[6,4],[7,6],[-7,6]])
  const u=3*Math.sin(n/8)*lift(77)
  round(u,7.9,1.9,ink);round(u,7.9,1.35,a);break
 }
 case 'Brine':
  shape('#ffbc25',[[-5,-6],[-6,-11],[-2.5,-9],[0,-13],[2.5,-9],[6,-11],[5,-6],[0,-5.5]])
  shape('#fff293',[[-4.6,-7],[-5,-9.5],[-3,-8],[3,-8],[5,-9.5],[4.6,-7]],.12)
  shape('#20dffc',[[0,-10],[1.5,-8.2],[0,-6.6],[-1.5,-8.2]],.45)
  break
 case 'Dusk':
  shape('#403777',[[-6,-5],[-3,-9],[1,-11],[6,-10],[3,-8],[5,-5],[1,-7],[-2,-7]])
  round(-1,-6,1.6,a);round(-.35,-6.5,1.45,'#403777')
  break
 case 'Mason':
  shape('#ffad1e',[[-6,-6],[-5,-9],[-3,-10],[3,-10],[5,-9],[6,-6]])
  shape('#ffd958',[[-1,-6],[-1,-10.5],[1,-10.5],[1,-6]],.35)
  shape('#ffbd34',[[-7,-6.8],[7,-6.8],[7,-5],[3,-5],[-7,-5]],.5)
  break
 case 'Butter':
  shape('#b96a27',[[-6,-6],[-5,-8],[5,-8],[6,-6],[2,-5],[-3,-5]])
  shape('#fff78c',[[-2,-7.4],[-2,-9],[1.5,-9.5],[2,-7.5]],.36)
  break
 case 'Anchor':
  shape('white',[[-5,-6],[-6,-9],[-2,-10],[5,-8],[4,-5]])
  shape('#4773ac',[[-5,-7],[4,-6],[5,-5],[-5,-5]],.45)
  break
 case 'Halo':{
  c.save();c.rotate(-.32)
  for(const [color,w] of [[ink,1.7],[a,.85]]){
   c.beginPath();c.ellipse(0,0,11.7,3.5,0,0,Math.PI*2)
   c.lineWidth=w;c.strokeStyle=color;c.stroke()
  }
  round(0,0,8,base);c.restore()
  const t=n/45
  round(10.9*Math.cos(t),-3.5*Math.cos(t)+3*Math.sin(t),1.45,ink)
  round(10.9*Math.cos(t),-3.5*Math.cos(t)+3*Math.sin(t),.9,b)
  break
 }
 case 'Crypt':
  shape('#382457',[[-6,-5],[-5,-9],[0,-12],[5,-9],[6,-5],[0,-7]])
  round(0,-8,2,b);round(-.8,-8,.53,ink);round(.8,-8,.53,ink)
  break
 case 'Nimbus':
  pair(()=>{
   shape('#fff4bb',[[2,-6],[4,-9],[6,-9],[5,-7],[8,-8],[6,-5],[3,-5]])
   shape(a,[[1,-6],[3,-10],[3,-7],[5,-7],[4,-5]],.4)
  });break
 case 'Toot':
  shape(a,[[-5,-6],[-5,-9],[-6,-9],[-6,-11],[-1,-11],[-1,-9],[-2,-9],[-2,-7]])
  shape('#ffd360',[[0,-7],[1,-9],[4,-9],[5,-6]])
  break
 case 'Wisp':
  pair(()=>{
   c.scale(.96+.05*Math.cos(n*.125),1)
   shape(a,[[6,-4],[9,-8],[12,-9],[11,-4],[8,-1],[10,1],[9,4],[7,3]])
   round(9,-5,.8,'white')
  });sparkle(2,-6,1.6,'#fff299');break
 case 'Doze':
  for(const [u,v,d] of [[-6,-5,2.3],[6,-5,2.3],[-3,-7,2.55],[3,-7,2.55],[0,-8,2.5]])round(u,v,d+.4,ink)
  for(const [u,v,d] of [[-6,-5,2.3],[6,-5,2.3],[-3,-7,2.55],[3,-7,2.55],[0,-8,2.5]])round(u,v,d,a)
  break
 case 'Bang':
  shape(b,[[-8,-1],[-8,-6],[-5,-9],[0,-10],[5,-9],[8,-6],[8,0],[7,0],[7,-5],[4,-8],[0,-8.5],[-4,-8],[-7,-5],[-7,0]])
  pair(()=>shape(a,[[7,-3],[9,-3],[10,-2],[10,2],[9,3],[7,3]]));break
 case 'Skitter':pair(()=>{
  shape(a,[[7,-4],[9,-6],[11,-2],[9,-4],[8,-2]])
  shape(a,[[7,3],[10,4],[9,7],[8,5],[6.5,5]])
  round(3,-5,1,b)
 });break
 case 'Dune':
  pair(()=>shape(a,[[4,-6],[7,-5],[10,6],[6,5],[7,1]]))
  shape('#f7c247',[[-6,-6],[-5,-8],[5,-8],[6,-6]])
  shape(a,[[0,-11],[1.6,-9],[0,-6],[-1.6,-9]]);break
 case 'Ember':
  shape(a,[[-5,-6],[-6,-10],[-3,-8],[0,-13],[1,-9],[5,-10],[4,-6],[0,-5]])
  shape(b,[[-2,-6],[0,-9],[2,-6]],.18);break
 }
 c.beginPath();c.arc(0,0,8,0,Math.PI*2);c.clip()
 const box=(u,v,w,h,color)=>{c.fillStyle=color;c.fillRect(u,v,w,h)}
 switch(p.name){
 // Plain fills keep elaborate weapons and cast effects readable.
 case 'Knuckle':case 'Thud':case 'Lance':case 'Slice':case 'Tether':
 case 'Rivet':case 'Scope':case 'Grove':case 'Thorn':case 'Bloom':case 'Toad':
 case 'Chime':case 'Drift':case 'Arc':break
 case 'Foil':box(-4.5,-6,2,1,a);box(3.5,-6,2,1,a);box(-3,6,6,1,b);break
 case 'Pip':round(-4,-4.7,1,'#ffddd9');round(-5.3,-3.4,.48,'white');break
 case 'Pack':round(-2,-5.4,1.24,a);round(1,-5.6,.91,a);round(3.2,-5,.54,a);break
 case 'Rift':sparkle(0,-5.4,2,a);break
 case 'Hiss':pair(()=>{round(3,-5,1.5,a);box(2.7,-6,.65,2,b)});break
 case 'Buzz':box(-8,4,16,2,a);break
 case 'Zip':for(let j=-1;j<=1;j++)shape(ink,[[j*3-1.3,4],[j*3+1.3,4],[j*3,6.6]],.15);break
 case 'Stack':for(const u of [-2,2])for(const v of [-5.3,5.3])round(u,v,1,a);break
 case 'Dealer':round(-1,-6,1.28,a);round(1,-6,1.28,a);shape(a,[[-2,-5.6],[2,-5.6],[0,-3.6]],.1);break
 case 'Inky':for(const [u,v,d] of [[-3,6,1.4],[.4,5,1],[3,6,1.6]])round(u,v,d,b);break
 case 'Bobber':box(-8,3,16,5,a);break
 case 'Pixel':for(let i=0;i<3;i++)box(-4.5+i*3,-7,3,3,[a,b,'#318aff'][i]);break
 case 'Doodle':for(let i=0;i<4;i++)round(-4.2+2.8*i,i===0||i===3?4.4:5.6,1.15,[b,'#ffd125','#32bc79','#2f6fe6'][i]);break
 case 'Lucky':round(0,-5.3,2.25,a);box(-1.35,-6.5,2.7,.9,base);box(.34,-6,.9,2,base);break
 case 'Prism':shape(a,[[-3,-4],[0,-7.8],[3,-4]],.2)
  for(let j=0;j<4;j++)box(-8,4+j,16,1,['#ff4566','#ffe648','#56deae','#7860ff'][j]);break
 case 'Poles':box(0,-8,8,16,a);break
 case 'Crash':pair(()=>shape(b,[[1,-6],[3,-7],[5,-4],[3,-4]],.4));break
 case 'Cinder':
  for(const [u,v,turn] of [[-3,-7,.6],[7,-4,1.8],[2,8,3.9],[-7,5,4.5]]){
   c.save();c.translate(u,v);c.rotate(turn)
   shape(a,[[-2,-1],[.7,-1],[1,1],[3,3],[0,2],[-1,4],[-1,1]],.1)
   round(0,0,.92,b);c.restore()
  }break
 case 'Mist':shape(a,[[-8,5],[-5,4],[-1,5],[3,4],[8,5],[8,8],[-8,8]],.2);break
 case 'Vortex':{
  c.rotate(-n/80)
  for(let j=0;j<3;j++){
   c.rotate(2*Math.PI/3);shape(a,[[-7,-4],[-4,-7],[0,-8],[5,-6],[7,-3],[2,-6],[-3,-5]],.12)
  }break
 }
 case 'Tilt':round(-3,-5,1.66,'white');round(.4,-6,.67,'white');break
 case 'Fold':shape(a,[[0,-8],[5,-3],[8,-3],[8,-8]],.35);break
 }
 c.restore()
}
