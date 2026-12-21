// One move, one accumulating quantity. Here "cast" also handles borrowed powers.
// Geometry is evaluated once per tick and shared by the painter and collisions.
const {sin,cos,PI,min,max,round,ceil,floor,atan2,hypot,abs,sqrt}=Math,T=PI*2
const pt=(x,y)=>({x,y}),ray=(o,a,r)=>pt(o.x+r*cos(a),o.y+r*sin(a))
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const sat=x=>min(1,max(0,x)),mix=(x,y,t)=>x+(y-x)*t
const clampY=y=>max(167,min(y,733))
const towards=(p,t)=>atan2(t.y-p.y,t.x-p.x)
const ease=t=>1-(1-sat(t))**3
const designs={
 Melty:[60,22,300,'px',1.29,11,'burn'],
 Scope:[145,28,410,'px',1.29,11,'cut'],
 Hiss:[4,2,30,'scales',1.29,14,'burn'],
 Toad:[2,1,9,'pads',1.29,8,'push'],
 Achoo:[2,1,7,'rows',1.29,14,'snare'],
 Pip:[2,1,10,'apples',1.29,8,'push'],
 Buzz:[1,1,12,'cells',1.29,11,'snare'],
 Chime:[2,1,10,'bells',1.29,11,'stun'],
 Snip:[3,1,16,'teeth',1.29,11,'cut'],
 Brine:[3,2,13,'forks',1.29,11,'cut'],
 Lux:[2,1,10,'panels',1.29,8,'shade'],
 Anchor:[44,10,146,'px',1.29,14,'drag'],
 Floe:[1,1,9,'floes',1.29,11,'freeze'],
 Mitt:[38,12,154,'degrees',1.29,11,'bat'],
 Daub:[44,17,225,'px',1.29,14,'freeze'],
 Wisp:[3,1,13,'stars',1.29,11,'stun'],
 Scout:[3,2,13,'planes',1.29,11,'cut'],
 Dart:[2,1,12,'darts',1.29,11,'cut'],
 Sprout:[2,1,10,'pairs',1.29,11,'snare'],
 Bloom:[3,1,14,'petals',1.29,11,'snare'],
 Seedling:[3,2,21,'seeds',1.29,8,'push'],
 Stack:[2,1,11,'blocks',1.29,11,'smash'],
 Triad:[32,16,202,'px',1.29,11,'cut'],
 Quake:[2,1,12,'peaks',1.29,11,'smash'],
 Lance:[205,64,811,'px',1.29,11,'cut'],
 Doze:[1,1,8,'sheep',1.29,14,'freeze'],
 Rift:[41,21,268,'px',1.29,11,'shade'],
 Twirl:[2,1,9,'bends',1.29,11,'push'],
 Pixel:[13,3,45,'px',1.29,11,'stun'],
 Amp:[75,31,360,'px',1.29,11,'push'],
 Curl:[1,1,10,'stones',1.29,11,'smash'],
 Arc:[2,1,7,'colors',1.29,11,'bat'],
 Crust:[1,1,7,'slices',1.29,8,'cut'],
 Drop:[2,1,12,'spikes',1.29,11,'smash'],
 Crash:[2,2,16,'bolts',1.29,11,'smash'],
 Mason:[1,1,8,'rows',1.29,11,'armor'],
 Buzzcut:[2,1,10,'blades',1.29,11,'cut'],
 Penny:[2,1,14,'coins',1.29,11,'bat'],
 Knot:[2,1,7,'lobes',1.29,11,'snare'],
 Pogo:[113,42,730,'px',1.29,11,'bat'],
 Nova:[4,2,28,'shards',1.29,8,'burn'],
 Dawn:[88,22,320,'px',1.29,11,'burn'],
 Ton:[1,1,7,'pairs',1.29,11,'smash'],
 Nibble:[1,1,10,'mouths',1.29,6,'drain'],
 Times:[1,1,8,'factors',1.29,11,'cut'],
 Tick:[135,41,525,'px',1.29,11,'stun'],
 Ditto:[1,1,7,'copies',1.29,11,'shade'],
 Butter:[2,1,15,'cakes',1.29,11,'push'],
 Grove:[1,1,10,'shoots',1.29,11,'snare'],
 Nacre:[2,1,14,'pearls',1.29,11,'armor'],
 Bastion:[337,64,808,'px',1.29,14,'armor'],
 Flush:[1,1,8,'pairs',1.29,11,'cut'],
 Fold:[1,2,15,'birds',1.29,11,'cut'],
 Dune:[1,1,8,'dunes',1.29,14,'snare'],

// Starting value, gain per use, limit, unit, active seconds, damage, interaction.
 Knuckle:[1,1,8,'rings',1.16,11,'smash'],
 Zip:[2,1,12,'teeth',.91,8,'cut'],
 Cling:[2,1,11,'suckers',1.28,10,'drain'],
 Doodle:[3,1,12,'corners',1.36,11,'snare'],
 Bruise:[90,14,258,'px grip',.78,11,'stun'],
 Atlas:[1,1,7,'pillars',1.22,11,'smash'],
 Taffy:[1,1,7,'folds',1.16,9,'bat'],
 Duo:[32,7,109,'° sweep',.68,9,'bat'],
 Skitter:[2,1,12,'legs',1.09,15,'snare'],
 Dusk:[58,18,318,'px night',1.23,8,'shade'],
 Vault:[1,1,8,'arches',1.08,10,'bat'],
 Plummet:[70,15,300,'kg',.98,16,'smash'],
 Poles:[2,1,9,'bands',1.38,9,'magnet'],
 Undertow:[80,19,302,'px tide',1.11,10,'drag'],
 Rush:[1,1,9,'lanes',.92,8,'push'],
 Vortex:[1,0.25,4,'turns',1.14,13,'drag'],
 Tecton:[2,1,10,'plates',1.06,12,'smash'],
 Crack:[1,1,9,'splits',.98,9,'cut'],
 Flint:[1,1,8,'sparks',1.17,8,'burn'],
 Auger:[2,1,12,'threads',.83,10,'cut'],
 Drift:[1,1,9,'flakes',1.52,12,'freeze'],
 Radish:[1,1,8,'roots',1.28,9,'drag'],
 Zenith:[70,19,320,'px shadow',1.24,12,'shade'],
 Flare:[3,1,13,'rays',1.04,11,'burn'],
 Slice:[32,6,111,'° open',.75,9,'cut'],
 Surge:[2,2,24,'kV',.84,11,'stun'],
 Solo:[1,1,13,'beats',.69,7,'cut'],
 Filings:[6,3,36,'needles',1.23,12,'magnet'],
 Pop:[2,1,10,'kernels',.94,8,'bat'],
 Buck:[2,1,11,'tines',.75,10,'push'],
 Dealer:[1,1,8,'cards',1.05,8,'cut'],
 Skip:[2,1,10,'skips',1.27,9,'push'],
 Flak:[3,1,14,'plates',1.58,9,'armor'],
 Lucky:[1,1,9,'wilds',1.34,14,'bat'],
 Toot:[1,1,11,'cars',1.44,18,'push'],
 Cinder:[2,1,10,'embers',1.39,11,'burn'],
 Cubit:[1,1,7,'cubes',1.2,11,'freeze'],
 Tether:[1,1,7,'weights',1.56,11,'drag'],
 Tilt:[1,1,9,'pegs',1.47,10,'bat'],
 Rollo:[64,11,203,'px wheel',1.5,16,'armor'],
 Trio:[56,12,194,'px jaws',1.21,10,'cut'],
 Centurion:[1,1,10,'ranks',1.38,17,'push'],
 Thud:[1,1,5,'beats',1.17,12,'push'],
 Hitch:[2,1,9,'knots',1.4,11,'drag'],
 Boom:[2,1,10,'links',1.66,17,'burn'],
 Inky:[1,1,10,'blots',1.89,10,'snare'],
 Blink:[1,1,9,'eyes',1.23,15,'stun'],
 Echo:[1,1,6,'echoes',1.51,14,'push'],
 Spot:[8,3,38,'° beam',1.38,8,'shade'],
 Facet:[3,1,12,'facets',1.42,10,'bat'],
 Prism:[2,1,7,'colors',1.02,8,'cut'],
 Bang:[1,1,11,'keys',1.43,14,'stun'],
 Spin:[2,1,10,'spokes',1.31,10,'bat'],
 Chalk:[2,1,10,'steps',1.23,10,'snare'],
 Molt:[1,1,7,'skins',1.48,15,'armor'],
 Gum:[1,1,9,'strands',1.41,7,'snare'],
 Jitter:[2,1,10,'blinks',1.02,8,'cut'],
 Loop:[1,1,7,'loops',1.16,7,'bat'],
}
export function construct(s,p,t,name,pred){
 const def=designs[name]
 if(!def)return false
 const [base,gain,cap,unit,seconds,d,method]=def
 const level=min(cap,base+gain*(p.casts-1+p.rank))
 const o=pt(p.x,p.y),a=towards(o,pred),sign=p.casts%2?1:-1
 const z={p,type:'piece',design:name,o,a,level,sign,center:pt(min(790,max(110,pred.x)),min(790,max(110,pred.y))),
  born:s.n,start:s.n+27,end:s.n+27+round(seconds*120),d,method,parts:[],next:0,spent:0,
  path:p.trail.map(q=>pt(q.x,q.y)),heading:atan2(t.vy,t.vx)}
 p.stat=level+' '+unit
 s.zones.push(z)
 return true
}
export function pose(z,n){
 const {o,a,sign:S,level:L,center:C,p}=z
 const u=sat((n-z.start)/(z.end-z.start)),r=ease(4*u),wave=sin(PI*u),parts=z.parts=[]
 const x=C.x,y=C.y,flip=S<0
 const from=(x,y)=>flip?pt(900-x,y):pt(x,y)
 function bar(b,c,w=12,skin='rod',color,live=true){
  parts.push({b,c,w,skin,color,live})
 }
 const node=(b,w,skin,color,live=true)=>bar(b,b,w,skin,color,live)
 function chain(points,w,skin,color){
  for(let j=1;j<points.length;j++)bar(points[j-1],points[j],w,skin,color)
 }
 const poly=(o,a,R,count,w,skin,color)=>chain(range(count+1,i=>ray(o,a+T*i/count,R)),w,skin,color)
 const across=(i,total,space)=> (i-(total-1)/2)*space
 const rainbow=['#ff4361','#ff9b46','#ffed59','#6dfc81','#33efff','#898aff','#ef83ff']
 const B=bar,N=node,R=ray,P=pt
 const each=f=>{for(let i=0;i<L;i++)f(i)}
 const each4=f=>{for(let i=0;i<4;i++)f(i*PI/2,i)}
 const X=j=>(x+across(j,L,min(147,840/L))+1800)%900
 switch(z.design){
 case 'Melty':{
  for(let j=0;j<3;j++)for(let i=-4;i<=4;i++){let h=j*T/3+u*3+i*.12;B(R(C,h,48),R(C,h,86+L*r),11,'light','#beff33')}N(C,35,'bomb')
  break}
 case 'Scope':{
  each4(h=>{let b=R(C,h,L*(1-r)+42);B(b,R(b,h,156),7,'needle');N(b,18,'target')});N(C,24,'target',null,u>.33)
  break}
 case 'Hiss':{
  each(j=>{let X=(1020+L*29)*u-j*29;N(from(X,y+132*sin(.012*X+u*3)),j?32:47,j?'scale':'snake')})
  break}
 case 'Toad':{
  each(j=>{let b=P((j+.5)*900/L,y+75*cos(j*3));N(b,53,'lily');let q=u*L-j;if(q>=0&&q<1)N(P(b.x+900/L*q,b.y-194*sin(q*PI)),39,'frog')})
  break}
 case 'Achoo':{
  each(j=>{for(let i=0;i<5;i++)N(R(R(o,a,880*u-i*41),a+PI/2,across(j,L,112)*u+24*sin(12*u+i)),22,'pollen')})
  break}
 case 'Pip':{
  B(P(x,920),P(x,180),14,'twig');each(j=>{let b=P(X(j),126+74*(j%2));B(P(x,336),b,7,'twig',null,false);N(P(b.x,b.y+800*sat((u-.24-j*.025)*2)**2),44,'apple')})
  break}
 case 'Buzz':{
  each(j=>{let b=j?R(C,a+(j-1)*T/6+(j>6?.52:0),j>6?235:135):C;poly(b,PI/6,78*r,6,9,'rod','#ffba22');N(R(b,u*T+j,46),21,'wasp')})
  break}
 case 'Chime':{
  each(j=>{let b=P(X(j),0),v=R(b,PI/2+.42*sin(7*u+j),y+93*sin(j));B(b,v,4,'cord',null,false);N(v,47,'bell')})
  break}
 case 'Snip':{
  let q=900*u;B(from(q,0),from(q,900),14,'rod');each(j=>{let b=from(q,(j+.5)*900/L);B(b,from(q+122,b.y),18,'knife')})
  break}
 case 'Brine':{
  let q=950-660*wave;B(P(x,q),P(x,940),18);B(P(x-33*(L-1),q),P(x+33*(L-1),q),14);each(j=>{let b=P(x+66*across(j,L,1),q);B(b,P(b.x,q-147-56*cos(j*PI)),15,'spear')})
  break}
 case 'Lux':{
  let pts=range(L+1,j=>P(900*j/L,y+(j%2?1:-1)*(59+170*wave)));chain(pts,10,'light');for(let b of pts)B(R(b,0,-31),R(b,0,31),8,'glass')
  break}
 case 'Anchor':{
  let b=from(1100*u-100,y+122*sin(PI*u));B(o,b,6,'chain',null,false);B(R(b,-PI/2,L),b,14);chain(range(13,i=>R(b,PI*i/12,L)),14,'rod');for(let h of [-1,1])N(P(b.x+h*L,b.y),22,'spark')
  break}
 case 'Floe':{
  each(j=>{let b=P((j%2?1-u:u)*1140-120,(y+j*173)%900);N(b,85,'berg')})
  break}
 case 'Mitt':{
  let h=a+cos(PI*u)*L*.01745;N(R(o,h,320),112,'glove');B(o,R(o,h,320),16,'cord')
  break}
 case 'Daub':{
  let h=1120*u-94;B(from(h,y-L),from(h,y+L),37,'paint');each4((a,i)=>B(from(max(0,h-230),y+across(i,4,L*.5)),from(h,y+across(i,4,L*.5)),L*.2,'ink',rainbow[i]))
  break}
 case 'Wisp':{
  let pts=range(L,j=>R(C,T*j/L+u,114+146*(j%2)));chain(pts,5,'rod');for(let b of pts)N(b,33,'spark')
  break}
 case 'Scout':{
  each(j=>N(from(u*1700-105-abs(across(j,L,55)),y+across(j,L,72)),46,'jet'))
  break}
 case 'Dart':{
  N(C,54,'target',null,false);each(j=>{let h=a+T*j/L,b=R(C,h,620-840*u);B(R(b,h,101),b,14,'needle');N(R(b,h,95),21,'flight')})
  break}
 case 'Sprout':{
  let stem=range(L+1,i=>P(x+82*sin(i*.63+u*3),900-i*74*r));chain(stem,11,'twig');each(j=>{for(let h of [-1,1])N(R(stem[j+1],h>0?-.45:PI+.45,53),40,'leaf')})
  break}
 case 'Bloom':{
  each(j=>{let h=T*j/L+u;B(R(C,h,54),R(C,h,89+168*wave),32,'petal')});N(C,64,'pivot','#ffcb32')
  break}
 case 'Seedling':{
  each(j=>{let h=a+T*j/L,b=R(C,h,71+u*u*433);B(b,R(b,h,46),4,'rod');N(R(b,h,46),21,'seedhead')})
  break}
 case 'Stack':{
  each(j=>{let b=P(X(j),y+115);B(b,R(b,-PI/2+1.49*ease((u-j*.64/L)*4),218),29,'domino')})
  break}
 case 'Triad':{
  for(let j=0;j<3;j++)poly(R(C,j*T/3+u,L),j*T/3-u*2,151,3,11,'glass')
  break}
 case 'Quake':{
  chain(range(2*L+1,j=>P(j*450/L,y+(j%2?1:-1)*202*max(.12,1-3*abs(u-j/(2*L))))),16,'rock')
  break}
 case 'Lance':{
  let tip=from((1070+L)*u,y);B(P(tip.x-S*L,y),tip,23,'lance');N(P(tip.x-S*L,y),51,'shield')
  break}
 case 'Doze':{
  B(P(x,y+90),P(x,900),14,'twig');each(j=>{let X=(1110+142*L)*u-j*142-100;N(P(X,y+100-232*max(0,1-((X-x)/234)**2)),56,'sheep')})
  break}
 case 'Rift':{
  for(let h of [-1,1])chain(range(13,j=>P(x+h*L*wave+sin(j*4)*51,j*75)),14,'crystal')
  break}
 case 'Twirl':{
  chain(range(81,j=>P(11.25*j,y+154*sin(j*L*PI/80+T*u)*sin(j*PI/80))),18,'rubber')
  break}
 case 'Pixel':{
  ['10001','01110','10101','11111','01010'].forEach((row,i)=>[...row].forEach((v,j)=>{if(v==='1')N(P(x+(j-2)*L*2,1040*u-80+(i-2)*L*2),L,'pixel',rainbow[i])}))
  break}
 case 'Amp':{
  for(let h of [-1,1]){N(P(450+h*401,y),68,'speaker');chain(range(21,j=>P(450+h*(373-665*u+51*sin(j*.9)),y+L*(j/10-1))),12,'rod')}
  break}
 case 'Curl':{
  N(C,112,'target',null,false);each(j=>N(R(C,a+j*2.4+u*.9,655*(1-r)+79*sqrt(j)),39,'stone2'))
  break}
 case 'Arc':{
  each(j=>chain(range(29,i=>P(450+515*cos(PI*i/28),875-(397+46*j)*sin(PI*i/28)*wave)),14,'light',rainbow[j]))
  break}
 case 'Crust':{
  each(j=>{let h=a+j*PI/4+u*2;for(let i=-3;i<=3;i++)B(C,R(C,h+i*.111,218),14,'cheese','#ffbd50');N(R(C,h,158),29,'pepper')})
  break}
 case 'Drop':{
  each(j=>{let b=P(X(j),860*sat((u-.36)*2)**2);B(b,P(b.x,b.y+143+78*cos(j)),36,'claw')})
  break}
 case 'Crash':{
  for(let h of [-1,1]){let b=P(x+h*(71+822*abs(u-.52)),y);B(b,R(b,h>0?0:PI,118),41,'car')}each(j=>N(R(C,j*T/L,747*max(0,u-.52)),23,'bolt2',null,u>.52))
  break}
 case 'Mason':{
  each(j=>{for(let i=0;i<3;i++){let b=P(x+(i-1)*131+53*(j%2),900-(j+1)*87*r);B(b,P(b.x+115,b.y),39,'brick')}})
  break}
 case 'Buzzcut':{
  each(j=>N(from(1080*u-86,y+across(j,L,66)),36,'saw2'))
  break}
 case 'Penny':{
  each(j=>{let q=sat(u*1.25-j*.25/L);N(P(x+across(j,L,77)*q,920-2830*q*(1-q)),37,'coin2')})
  break}
 case 'Knot':{
  chain(range(121,i=>R(C,i*T/120+u,152+117*cos(i*T*L/120))),12,'rope2')
  break}
 case 'Pogo':{
  let h=853-L*abs(sin(T*u));for(let j of [-1,1])chain(range(17,i=>P(x+j*116+12*cos(PI*i),900+(h-900)*i/16)),6,'rod');B(P(x-186,h),P(x+186,h),24,'slab')
  break}
 case 'Nova':{
  each(j=>N(R(C,a+T*j/L+.34*u,404*wave),28,'spark',rainbow[j%7]))
  break}
 case 'Dawn':{
  let b=P(x,1080-1240*u);N(b,L,'sun2');each4(h=>B(R(b,h+u,L),R(b,h+u,L+94),13,'flame'))
  break}
 case 'Ton':{
  let h=914*u*u;B(P(x-331,h),P(x+331,h),12,'rod');each(j=>{for(let k of [-1,1]){let X=x+k*(116+32*j);B(P(X,h-81),P(X,h+81),14,'slab')}})
  break}
 case 'Nibble':{
  each(j=>N(P(X(j),y+58*sin(j*2+u*T)),39,'teeth'))
  break}
 case 'Times':{
  each(j=>{let b=P(X(j),y+177*cos(u*T+j));for(let h of [-1,1])B(R(b,h*.78,-65),R(b,h*.78,65),13,'rod')})
  break}
 case 'Tick':{
  N(C,67,'timer');each4(h=>B(C,R(C,h,L*sat((u-.55)*4)),29,'flame',null,u>.55))
  break}
 case 'Ditto':{
  each(j=>N(R(P(450,450),z.heading+T*j/L+u,212*wave),57,'double'))
  break}
 case 'Butter':{
  each(j=>N(P(x+96*sin(j*.6+u*T),849-j*53*r),45,'cake2'))
  break}
 case 'Grove':{
  each(j=>{let b=P(X(j),902),tip=P(b.x,900-734*ease(u*1.7-j*.65/L));B(b,tip,17,'bamboo');N(tip,34,'leaf')})
  break}
 case 'Nacre':{
  let b=P(x,min(840,y+188));each(j=>{let v=R(b,-PI/2+across(j,L,2.5*wave/(L-1)),325);B(b,v,9,'rod');N(v,31,'pearl2')})
  break}
 case 'Bastion':{
  let b=from(41,y);B(b,R(b,(flip?PI:0)-S*1.57*(1-ease(u*1.57)),L),39,'bridge');N(b,72,'castle')
  break}
 case 'Flush':{
  // A row of tents folds outwards, shifting the dangerous ends across the floor.
  const size=min(119,760/L),base=min(810,y+92)
  each(j=>{
   const hinge=min(900-L*size/2,max(L*size/2,x))+across(j,L,size)
   const fall=ease((u-.31-.19*j/L)*2.2)
   const foot=P(hinge,base+(940-base)*fall**4)
   for(const side of [-1,1])B(foot,R(foot,-PI/2+side*(.38+fall*1.39),size*1.2),17,'playing',side>0?'#fb395b':'#19142c')
  })
  break}
 case 'Fold':{
  each(j=>N(from(1290*u-115-abs(across(j,L,31)),y+across(j,L,73)+96*sin(T*u+j*.34)),43,'crane2'))
  break}
 case 'Dune':{
  chain(range(81,j=>P(11.25*j,782-227*wave+173*cos(j*T*L/80+u*T))),38,'sand')
  break}

 case 'Knuckle':{
  const h=935-724*sin(PI*u),w=55+L*6
  for(let j=0;j<L;j++){
   const b=pt(x,h+72+j*56)
   bar(ray(b,0,-w*.8),ray(b,0,w*.8),24,'cuff')
  }
  node(pt(x,h),w,'uppercut');break}
 case 'Zip':{
  const seam=900*sat(u*1.5)
  for(let j=0;j<L;j++){
   const v=900*(j+.5)/L,t=sat((seam-v+75)/130)
   for(const h of [-1,1]){let start=pt(x+h*(25+(1-t)*190),v+19*h)
    bar(start,ray(start,h>0?PI:0,69),min(19,230/L),'tooth')}
  }
  node(pt(x,seam),38,'slider');break}
 case 'Cling':
  for(let j=0;j<L;j++){
   const angle=j*T/L+u*S*1.7,anchor=ray(C,angle,294-190*wave)
   bar(C,anchor,6,'cord',null,false);node(anchor,35,'sucker')
  }break
 case 'Doodle':{
  const pts=range(L+1,j=>ray(C,a+j*T/L,167+63*cos(j*4.8)))
  for(let j=0;j<L;j++){
   const k=sat(u*1.65*L-j)
   if(!k)break
   const b=pts[j],c=pts[j+1],tip=pt(mix(b.x,c.x,k),mix(b.y,c.y,k))
   bar(b,tip,14,'ink');if(k<1)node(tip,28,'pen')
  }break}
 case 'Bruise':
  for(let j of [-1,1]){
   const b=pt(x+j*(350-316*ease(u*1.8)),y)
   bar(pt(b.x,y-L),pt(b.x,y+L),45,'vise')
   node(b,65,'mitt')
  }break
 case 'Atlas':
  for(let j=0;j<L;j++){
   let X=min(844,max(56,x+across(j,L,121))),top=900-800*sat(sin(PI*sat((u-j*.049)*1.42)))
   bar(pt(X,936),pt(X,top),39,'column')
   bar(pt(X-55,top),pt(X+55,top),15,'slab')
  }break
 case 'Taffy':{
  let pts=range(2*L+1,j=>pt(j*450/L,y+S*(j%2?-1:1)*(19+181*wave)))
  chain(pts,17,'rubber');break}
 case 'Duo':
  for(let h of [-1,1]){
   const dir=a+h*L*PI/180*cos(u*PI)
   bar(o,ray(o,dir,518),17,'leg')
   bar(ray(o,dir,488),ray(ray(o,dir,504),dir+PI/2*h,89),36,'boot')
  }break
 case 'Skitter':
  for(let j=0;j<L;j++){
   const h=j*T/L+S*.48*u,knee=ray(C,h,258+40*sin(u*11+j))
   bar(ray(C,h-.18,443),knee,10,'bone')
   bar(knee,ray(C,h+.22,239-191*wave),17,'claw')
  }break
 case 'Dusk':{
  const q=mix(-360,1260,u)
  bar(from(q-144,0),from(q+144,900),L*.5,'shadow');break}
 case 'Vault':
  for(let j=0;j<L;j++){
   const X=(j+.5)*900/L,h=210+583*sat(sin(PI*u+j*.54))
   chain(range(11,i=>pt(X+450/L*cos(i*PI/10),900-h*sin(i*PI/10))),14,'arch')
  }break
 case 'Plummet':{
  let w=L*.51,Y=799*sat((u*1.47)**2)
  bar(pt(x,-55),pt(x,Y),6,'chain',null,false)
  bar(pt(x-w,Y),pt(x+w,Y),62,'weight')
  node(pt(x,Y),46,'mass');break}
 case 'Poles':
  for(let j=0;j<L;j++){
   const h=across(j,L,133)
   chain(range(19,i=>pt(55+790*i/18,y+sin(i*PI/18)*h*wave)),7,'flux',j%2?'#ff5871':'#4cbfff')
  }
  for(const h of [-1,1])node(pt(450+h*398,y),47,'pole',h*S>0?'#ff5871':'#4cbfff')
  break
 case 'Undertow':{
  const X=930-920*u
  const pts=range(30,i=>{let q=i/29;return from(X+L*q*cos(q*4.86),900-q*713+L*q*sin(q*4.86))})
  chain(pts,29,'foam');node(pts.at(-1),49,'curl');break}
 case 'Rush':
  for(let j=0;j<L;j++){
   const v=900*(j+.5)/L,h=(j%2?-1:1)*S,X=450+h*(u*1380-690)
   bar(pt(X-h*232,v),pt(X,v),min(37,272/L),'arrow')
  }break
 case 'Vortex':
  chain(range(64,i=>ray(C,2.8*S*u+i*T*L/63,16+i*5.65)),13,'spiral');break
 case 'Tecton':
  for(let j=0;j<L;j++){
   let X=900*(j+.5)/L,w=425/L,h=sin(u*PI*2+j*1.7)*222
   bar(pt(X-w,y+h-38),pt(X+w,y+h+38),32,'rock')
  }break
 case 'Crack':
  for(let j=0;j<L;j++){
   const dir=a+j*T/L
   chain(range(7,i=>ray(C,dir+sin(i*16+j)*.136,i*68*r)),9,'crystal')
  }break
 case 'Flint':
  for(let j=0;j<L;j++){
   const v=across(j,L,165),q=sat(u*1.34)
   const here=f=>pt(x+v*f,y-860*f+1380*f*f)
   bar(here(max(0,q-.067)),here(q),14,'ember');node(here(q),24,'spark')
  }break
 case 'Auger':{
  const end=ray(o,a,997*r)
  bar(o,end,12,'shaft')
  for(let j=1;j<=L;j++){
   let b=ray(o,a,997*r*j/L),h=85*cos(u*17+j)
   bar(ray(b,a-1.25,h),ray(b,a+1.89,h),18,'bit')
  }break}
 case 'Drift':
  for(let j=0;j<L;j++){
   let X=(x+across(j,L,163)+1800+64*sin(j+u*5))%900
   let b=pt(X,((u*1.27+j*.39)%1)*1020-60)
   node(b,47,'flake')
  }break
 case 'Radish':
  for(let j=0;j<L;j++){
   const X=(x+across(j,L,152)+1800)%900,h=866-663*sat(sin(PI*sat(u*1.48-j*.076)))
   bar(pt(X,900),pt(X,h),8,'vine',null,false);node(pt(X,h),58,'root')
  }break
 case 'Zenith':{
  const orb=pt(x+S*280*(.5-u),y)
  node(orb,L,'eclipse');break}
 case 'Flare':
  for(let j=0;j<L;j++){
   const dir=T*j/L+a+u*S*.89
   bar(ray(o,dir,83),ray(o,dir,100+535*wave),18,'flame')
  }break
 case 'Slice':{
  const hinge=ray(C,a,-216)
  for(const h of [-1,1]){
   const dir=a+h*L*PI/360*(1-ease(u*1.45))
   bar(ray(hinge,dir,-90),ray(hinge,dir,690),18,'knife')
   node(ray(hinge,dir,-117),44,'handle',null,false)
  }
  node(hinge,21,'pivot');break}
 case 'Surge':{
  let gap=48+L*12
  for(let j of [-1,1]){
   const b=pt(x,y+j*gap)
   node(b,45,'electrode')
   chain(range(10,i=>pt(x+sin(i*18+floor(u*17))*sin(i*PI/9)*gap*.56,y+j*gap*i/9)),13,'bolt')
  }break}
 case 'Solo':{
  for(let j=0;j<L;j++){
   const X=900*(j+.5)/L,q=sat(u*2-j/L)
   bar(pt(X,y-155),pt(X,y+155),3,'staff',null,false)
   node(pt(X,y+132*cos(PI*q)),33,'note')
  }break}
 case 'Filings':
  for(let j=0;j<L;j++){
   const h=T*j/L+S*u,dir=h+sin(j*6.88+u*8)*.86
   const b=ray(C,h,300-215*wave)
   bar(b,ray(b,dir,97),9,'needle')
  }break
 case 'Pop':
  for(let j=0;j<L;j++){
   const b=pt((x+across(j,L,138)+1800)%900,y+63*sin(j*2.5))
   const q=sat(1.6*u-.56*j/L)
   if(q<1){
    const popped=q>.34
    node(pt(b.x,b.y+116-(popped?355*sin(PI*(q-.34)/.66):0)),popped?44:22,popped?'corn':'seed',null,popped)
   }
  }break
 case 'Buck':
  for(let h of [-1,1]){
   let prev=ray(o,a,62)
   for(let j=0;j<L;j++){
    const q=(j+1)/L,b=ray(o,a+h*(.58*q+.11),65+556*q*r)
    bar(prev,b,16,'bone')
    bar(b,ray(b,a-h*.83,95),13,'tine')
    prev=b
   }
  }break
 case 'Dealer':
  for(let j=0;j<L;j++){
   const b=ray(C,a+T*j/L+u*S*1.64,257-167*wave)
   node(b,54,'card',j%2?'#ff487c':'#81daff')
  }break
 case 'Skip':
  for(let j=0;j<L;j++){
   let q=u*L-j
   if(q<0||q>1.5)continue
   const b=from(min(1,u)*900,y-152*abs(sin(PI*u*L)))
   node(b,51,'stone')
   bar(from(900*j/L-69,y),from(900*j/L+69,y),14,'wake')
  }break
 case 'Flak':
  for(let j=0;j<L;j++){
   const dir=j*T/L+a+u*S*1.8,h=103+sat((u-.48)*2.6)*514
   bar(ray(p,dir-.29,h),ray(p,dir+.29,h),16,'shield')
  }break
 case 'Lucky':
  for(let j=0;j<L;j++){
   const X=(x+across(j,L,119)+1800)%900,h=sin(j+u*14)*171*(1-ease((u-.42)*3))
   node(pt(X,y+h),54,'seven',null,u>.34)
  }break
 case 'Toot':
  for(let j=0;j<L;j++){
   const X=-116+u*(1200+L*92)-j*93
   const v=X=>pt(X,clampY(y)+126*sin(X*.009+S))
   bar(v(X-43),v(X+43),34,j?'car':'engine')
  }break
 case 'Cinder':
  for(let j=0;j<L;j++){
   let q=(u+j*.631)%1,b=pt((x+across(j,L,164)+1800)%900,1010*q*q-22)
   bar(ray(b,-1.32,143),b,19,'comet');node(b,32,'lava')
  }break
 case 'Cubit':
  for(let j=0;j<L;j++){
   const b=pt(x+across(j,L,101),y+152*sin(u*5+j))
   node(b,61,'cube')
  }break
 case 'Tether':
  for(let j=0;j<L;j++){
   let b=pt((x+across(j,L,187)+1800)%900,0)
   let ball=ray(b,PI/2+.67*cos(u*PI*2+j),max(226,y))
   bar(b,ball,8,'chain',null,false);node(ball,59,'mace')
  }break
 case 'Tilt':
  for(let j=0;j<L;j++)node(ray(C,a+j*2.4,78*sqrt(j)),39,'stud')
  bar(ray(C,u*1.6*S-.8*S,-370),ray(C,u*1.6*S-.8*S,370),19,'plank');break
 case 'Rollo':{
  const b=from(-L+(900+L*2)*u,y+S*134*sin(u*T))
  node(b,L,'tire');break}
 case 'Trio':
  for(let j=0;j<3;j++){
   const h=a+T*j/3+.8*u,b=ray(C,h,332-279*wave)
   bar(ray(b,h+1.13,L),b,18,'jaw')
   bar(ray(b,h-1.13,L),b,18,'jaw')
  }break
 case 'Centurion':
  for(let j=0;j<L;j++){
   const b=from(-180+1380*u,(y+across(j,L,116)+1800)%900)
   bar(b,ray(b,flip?PI:0,132),8,'spear')
   node(b,42,'helm')
  }break
 case 'Thud':
  for(let j=0;j<L;j++){
   const q=u*L-j
   if(q<0||q>1)continue
   const b=pt(x,max(y,324)-288*abs(cos(q*PI)))
   bar(pt(b.x-135,b.y),pt(b.x+135,b.y),53,'hammer')
  }break
 case 'Hitch':
  for(let j=0;j<L;j++){
   const b=ray(C,a+j*T/L,287-234*r)
   bar(b,ray(C,a+(j+1)*T/L,287-234*r),9,'rope')
   node(b,29,'knot')
  }break
 case 'Boom':
  for(let j=0;j<L;j++){
   const b=ray(C,a+j*2.4,j*38),q=u*1.44-.87*j/L
   if(j)bar(b,ray(C,a+(j-1)*2.4,(j-1)*38),6,'cord',null,false)
   if(q<.46)node(b,q<.2?38:105,q<.2?'bomb':'blast',null,q>=.2)
  }break
 case 'Inky':
  for(let j=0;j<L;j++)node(ray(C,j*2.4+a,92*sqrt(j)),42+44*r,'blot')
  break
 case 'Blink':
  for(let j=0;j<L;j++){
   let q=sin(PI*sat(1.35*u-j*.42/L))
   node(ray(C,j*2.4+a,j*35),32+54*q,'eye',null,q>.53)
  }break
 case 'Echo':
  for(let j=0;j<L;j++){
   let q=(u*1.2-j*.13)
   if(q>=0&&q<=1)node(ray(o,a,q*982),61,'clone')
  }break
 case 'Spot':
  const lamp=pt(450,0),angle=towards(lamp,C)+S*.89*cos(PI*u),width=L*PI/360
  for(let j=-5;j<=5;j++){
   const h=angle+width*j/5
   bar(lamp,ray(lamp,h,1150),10+width*65,'spotlight')
  }
  node(lamp,51,'lamp');break
 case 'Facet':
  poly(C,a+S*u*2.1,266-155*wave,L,14,'glass')
  break
 case 'Prism':{
  const tip=ray(o,a,dist2(o,C)*.51)
  bar(o,tip,10,'light','#fff')
  for(let j=0;j<L;j++)bar(tip,ray(tip,a+across(j,L,.26)*wave,940),12,'light',rainbow[j])
  break}
 case 'Bang':
  for(let j=0;j<L;j++){
   const X=(x+across(j,L,83)+1800)%900,b=sin(PI*sat((u-.62*j/L)*3))
   bar(pt(X,915),pt(X,885-799*b),33,'key',j%2?'#af9fff':'#fff',b>.05)
  }break
 case 'Spin':
  node(C,54,'hub');for(let j=0;j<L;j++){
   const h=a+T*j/L+S*5*(1-(1-u)**2)
   bar(ray(C,h,50),ray(C,h,300),24,'paddle',rainbow[j%7])
  }break
 case 'Chalk':
  chain(range(2*L+1,j=>pt(x+(ceil(j/2)-L/2)*min(172,900/L),y-(floor(j/2)-L/2)*min(129,680/L)+S*124*cos(PI*u))),15,'chalk')
  break
 case 'Molt':
  for(let j=0;j<L;j++){
   const b=z.path.at(-1-floor(j*z.path.length/L))||o
   node(ray(b,towards(b,C),hypot(C.x-b.x,C.y-b.y)*r*(1-j*.092)),54,'husk')
  }break
 case 'Gum':
  for(let j=0;j<L;j++)bar(ray(C,T*j/L,397),p,15,'gum')
  break
 case 'Jitter':
  for(let j=0;j<L;j++){
   const b=ray(C,a+T*j/L,208)
   const lit=floor(u*L)===j
   node(b,37,'ghost',null,lit)
   if(lit)bar(b,C,24,'blink')
  }break
 case 'Loop':
  chain(range(L*13+1,j=>pt(900*j/(L*13)+82*cos(T*j/13+T*u),y+125*sin(T*j/13+T*u))),13,'spring')
  break
 }
}
function dist2(b,c){return hypot(b.x-c.x,b.y-c.y)}
