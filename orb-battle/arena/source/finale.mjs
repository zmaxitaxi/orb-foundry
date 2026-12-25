import {onRail} from './track.mjs'
// Frozen aim point. Every entry emits the same capsules the painter reads.
// No simulation random numbers consumed by animation or sampling.
const {PI,sin,cos,abs,min,max,sqrt}=Math,T=2*PI
const sat=v=>max(0,min(1,v)),rainbow=['#ff5060','#ffa637','#ffed61','#51eda3','#4bc6ff','#aa83ff']
export function finaleParts(z,time){
 const {x,y,p,o}=z,u=sat(time),v=sin(PI*u),q=1-(1-u)**3,h=p.c
 const parts=[],each=(n,f)=>{for(let i=0;i<n;i++)f(i)}
 const ring=(n,f)=>each(n,i=>f(T*i/n,i)),pt=(x,y)=>({x,y})
 const bar=(a,b,c,d,r=14,color=h)=>parts.push({b:pt(a,b),c:pt(c,d),r,color})
 const orb=(a,b,r=38,color=h,type='orb',angle=0)=>parts.push({b:pt(a,b),c:pt(a,b),r,color,type,angle})
 const W=(a,b,r=60,angle=0)=>orb(a,b,r,h,'weapon',angle)
 const path=(n,F,r=11,color=h)=>{let b=F(0);each(n,i=>{let d=F((i+1)/n);bar(...b,...d,r,color);b=d})}
 const circle=(a,b,r,w=10,color=h,from=0,len=T)=>path(32,t=>[a+r*cos(from+len*t),b+r*sin(from+len*t)],w,color)
 const drop=(i,delay=.07)=>sat((u-i*delay)*1.6)**2
 switch(p.name){
 case 'Dusk':{
  orb(x,148,127,h,'moon')
  bar(x,208,x,208+730*sat(u*5),44+104*v)
  break}
 case 'Zenith':
  each(4,i=>{let a=PI*i/2+u*PI,r=656-568*v;W(x+r*cos(a),y+r*sin(a),124,a+PI);bar(x+r*cos(a),y+r*sin(a),x+(r+200)*cos(a),y+(r+200)*sin(a),16,'#ffe98d')})
  break
 case 'Foil':
  for(let j of [-1,1]){let b=1250*sat((u-(j+1)*.15)*1.7)-630;bar(x+b-435,y+j*(b-435),x+b,y+j*b,22);W(x+b,y+j*b,90,j*.785)}
  break
 case 'Pack':
  ring(7,a=>{let r=680-820*u;orb(x+r*cos(a),y+r*sin(a),58,h,'shark',a+PI)})
  break
 case 'Halo':
  for(let j of [-1,1]){let a=j*u*T;circle(450,450,305-134*j*v,6);ring(3,b=>orb(450+(305-134*j*v)*cos(a+b),450+(305-134*j*v)*sin(a+b),48,'#ffe05c'))}
  break
 case 'Rivet':
  each(6,i=>{let b=i%2?840:60,d=80+143*i;W(b,d,59,i%2?PI:0);let f=sat(2*u-i*.17);if(f>0&&f<1)bar(b+(x-b)*f,d+(y-d)*f,b+(x-b)*f*1.5,d+(y-d)*f*1.5,19)})
  break
 case 'Crypt':{
  each(9,i=>{
   let a=1650*u-i*71-88,b=450+226*sin(a*.009+u*3)+24*sin(29*u+i)
   W(a,b,60,.28*cos(a*.009+u*3))
   if(i%2===0)W(a,b+(b>450?-164:164),46,-.22)
  })
  break}
 case 'Thorn':
  ring(22,a=>{let r=610-378*v;bar(450+620*cos(a),450+620*sin(a),450+r*cos(a),450+r*sin(a),13);orb(450+r*cos(a),450+r*sin(a),34,h,'spike',a+PI)})
  break
 case 'Bobber':{
  let a=220+470*u,b=850-730*u
  for(let j of [-1,1]){bar(a,0,a+j*248*v,b,9);bar(a+j*248*v,b,a,b+105,14)}
  W(a,b+105,64);break}
 case 'Nimbus':
  each(5,i=>{let a=90+i*180,b=sin(PI*sat(u*2-i*.22));if(b>.02)path(10,t=>[a+41*sin(t*51+i),t*935*b],16,'#fff38c')})
  break
 case 'Mist':
  for(let j of [-1,1])path(44,t=>[t*900,450+j*(496-416*v)+47*sin(t*17+u*9)],29)
  break
 case 'Ember':
  for(let j of [-1,1])for(let k=0;k<3;k++)path(12,t=>[450+j*t*(441-k*55),942-u*1010+t*(k*83+240*cos(7*u))-163*sin(PI*t)],17,rainbow[k])
  W(450,942-u*1010,78,-1.57);break
 case 'Knuckle':
  each(10,i=>{let f=sin(PI*sat(u*4-i*.33));if(f>.01)W(i%2?950-f*622:-50+f*622,87+81*i,91,i%2?PI:0)})
  break
 case 'Thud':{
  let b=840*sat(1.85*u)**3;W(x,b,151,PI/2)
  if(u>.54)for(let j of [-1,1])each(5,i=>{
   let f=(u-.54)/.46;orb(x+j*f*(196+163*i),875-4*f*(1-f)*(295+196*sin(i*2)),42,h,'rock',i+u*12)
  })
  break}
 case 'Zip':{
  const f=sat((u-.32)*3.7)
  orb(x,y,252,h,'trap');parts[0].live=f>.72
  break}
 case 'Scope':
  circle(x,y,588*(1-u)+33,12)
  if(u>.64){bar(0,y,900,y,22);bar(x,0,x,900,22)}break
 case 'Dealer':
  each(5,i=>{let a=(i-2)*(.06+.51*v);W(450+sin(a)*925*u,910-cos(a)*925*u,89,a-1.57)})
  break
 case 'Flare':
  ring(9,a=>{a+=u*3;bar(450+83*cos(a),450+83*sin(a),450+476*v*cos(a+.44),450+476*v*sin(a+.44),18,rainbow[1])});orb(450,450,94);break
 case 'Hiss':
  each(21,i=>{let a=T*(u*1.46-i*.031),r=476-364*u+5*i;orb(x+r*cos(a),y+r*sin(a),i?32:56,h,i?'orb':'weapon',a+1.57)})
  break
 case 'Pip':
  each(8,i=>{let a=57+112*i,b=840-784*abs(cos(4.8*sat(u*1.45-i*.057)))*(1-.4*u);orb(a,b,54,h,'apple')})
  break
 case 'Buzz':
  ring(6,(a,i)=>{a+=u;let r=154+276*abs(cos(u*PI));let b=x+r*cos(a),d=y+r*sin(a);bar(b,d,x+r*cos(a+T/6),y+r*sin(a+T/6),13);W(b,d,55,a+PI)})
  break
 case 'Chime':
  if(z.peal){
   each(4,i=>{
    const elapsed=195*u-i*29,pivot=112+i*226
    const a=.27*sin(elapsed*.049),x=pivot+150*sin(a),y=150*cos(a)
    W(x,y,68,-a)
    if(elapsed>0&&elapsed<106)circle(pivot,150,834*elapsed/106,12,h,.95,PI-1.9)
   })
   break
  }
  each(4,i=>{let a=112+i*226,b=150+82*sin(8*u+i),f=sat(1.78*u-i*.24);W(a,b,75);if(f>0&&f<1)circle(a,b,667*f,12,h,.74,1.66)})
  break
 case 'Brine':{
  const a=Math.atan2(y-o.y,x-o.x),d=1560*u-50
  const thrust=(f,k)=>[o.x+cos(a)*f-sin(a)*k,o.y+sin(a)*f+cos(a)*k]
  bar(...thrust(d-486,0),...thrust(d,0),26)
  for(let j of [-1,1])bar(...thrust(d-221,j*108),...thrust(d-37,j*108),28)
  break}
 case 'Anchor':{
  const b=-345+1050*sat(u/.72)**2
  bar(156,b,744,b,113)
  if(u>.70)for(let j of [-1,1]){
   const f=(u-.7)/.30
   bar(450+j*145,823,450+j*(185+348*f),834-382*sin(PI*f),52)
  }
  break}
 case 'Toot':{
  if(z.route?.length>1){
   const path=z.route,from=path[0].at,span=path.at(-1).at-from
   each(5,i=>{
    const b=onRail(path,from+(span+410)*u-100*i)
    if(b)orb(b.x,b.y,50,h,i?'car':'engine',b.angle)
   })
   break
  }
  const rails=z.rails??[{y:450,sign:1}]
  rails.forEach((rail,k)=>each(4,i=>{
   const h=rail.sign,d=(u-.047*k)*(1450+min(550,p.casts*67))-90-i*105
   orb(h===1?d:900-d,rail.y,57,h===1?'#f34350':'#295acb',i?'car':'engine',h===1?0:PI)
  }))
  break}
 case 'Wisp':{
  const points=[[46,188],[218,138],[338,311],[466,352],[822,319],[749,632],[451,620],[466,352]]
  each(7,i=>{let [a,b]=points[i],[c,d]=points[i+1],f=sat(u*9-i);if(f){bar(a,b,a+(c-a)*f,b+(d-b)*f,13);orb(a,b,46,h,'star',u*4)}});break}
 case 'Bloom':
  ring(7,a=>{a+=u*1.7;path(16,t=>{let r=434*sin(PI*t)*v;return [450+r*cos(a+.65*t),450+r*sin(a+.65*t)]},15)});orb(450,450,63,'#ffd152');break
 case 'Stack':
  each(12,i=>{let a=i*75+33,b=450+(i%2?-1:1)*140;W(a,b,80,PI*sat(2*u-i*.1)*.5-.85)})
  break
 case 'Lance':
  for(let j of [-1,1]){let a=450+j*(1210*u-600),b=y+101*j;bar(a-j*520,b,a,b,19);W(a,b,111,j===1?0:PI)}
  break
 case 'Doze':
  circle(450,450,355,11,h,PI,PI)
  each(6,i=>{let a=1160*u-88-i*138;orb(a,791-542*abs(sin(a*.007)),64,h,'sheep')});break
 case 'Rift':
  for(let j of [-1,1])path(18,t=>[450+j*(365*v+20)+31*sin(t*64),t*900],25)
  break
 case 'Pixel':
  each(4,i=>each(6,j=>{if(['011110','101101','111111','010010'][i][j]==='1')orb(165+112*j+82*sin(12*u),i*101-348+1124*u,45,h,'block')}));break
 case 'Arc':{
  ring(4,a=>each(6,i=>path(22,t=>{
   const d=t*615*sat(u*2.2),k=sin(t*PI)*96+(i-2.5)*19
   return [450+cos(a)*d-sin(a)*k,450+sin(a)*d+cos(a)*k]
  },11,rainbow[i])))
  break}
 case 'Crash':
  for(let i of [-1,1]){const b=449*abs(1-2*u);orb(450+i*(b+55),y,86,h,'train',i===1?PI:0)}
  if(u>.5)ring(11,a=>orb(450+(u-.5)*1200*cos(a),y+(u-.5)*1200*sin(a),27,h,'block',a+u*6));break
 case 'Mason':{
  for(let j of [-1,1])each(6,i=>{
   const a=450+j*(573-509*v),b=75+i*150
   orb(a,b,69,h,'brick')
   if(i%2===(j+1)/2)orb(a+j*140,b,69,h,'brick')
  })
  break}
 case 'Nova':{
  const stars=z.stars??[{x:x-147,y:y-147},{x:x+147,y:y-147},{x:x+147,y:y+147},{x:x-147,y:y+147}]
  stars.forEach((m,i)=>{
   const f=sat((u-.14-.105*Math.floor(i/4))*2.05)
   orb(m.x,m.y,22+122*sin(f*PI),h,'burst',f)
   parts.at(-1).live=f>.06&&f<.91
  })
  break}
 case 'Butter':{
  each(8,i=>{
   const f=sat(u*1.7-i*.094)
   orb(o.x+(450-o.x)*f+sin(PI*f)*(i%2?280:-280),o.y+(827-i*81-o.y)*f-250*sin(PI*f),78,h,'cake',T*f)
  })
  break}
 case 'Grove':{
  for(let j of [-1,1])each(4,i=>{
   let a=450+j*463,b=88+i*229,f=sat(2.1*u-.24*i),d=a-j*638*f,e=b+137*j*f
   bar(a,b,d,e,16);for(let k of [-1,1])bar(d,e,d-j*132*f,e+k*107*f,11)
  })
  break}
 case 'Fold':
  for(let j of [-1,1])each(7,i=>{let a=450+j*(1450*u-625-i*43);orb(a,450+(i-3)*99*cos(PI*u)+118*sin(u*7+i*.4),57,h,'crane',j===1?0:PI)})
  break
 case 'Dune':{
  // Run sand through a tilting hourglass.
  const pt=(a,b)=>[450+a*cos(u*PI)-b*sin(u*PI),450+a*sin(u*PI)+b*cos(u*PI)]
  for(let j of [-1,1]){
   bar(...pt(-268,j*338),...pt(268,j*338),24)
   for(let k of [-1,1])bar(...pt(k*268,j*338),...pt(0,0),14)
  }
  each(12,i=>{let b=((u*2+i/12)%1-.5)*620;W(...pt(b*.44*sin(i*43),b),25,u*8)})
  break}
 case 'Doodle':{
  // Each pen follows a distinct closed contour. Unfinished ink has no hitbox.
  const shapes=[
   [[-1,-.25],[-.9,-.9],[-.4,-.53],[.36,-.53],[.84,-.92],[1,.08],[.66,.65],[0,.85],[-.71,.6],[-1,-.25]],
   [[-.17,-1],[.79,-1],[.14,-.15],[.84,-.15],[-.51,1],[-.16,.19],[-.82,.19],[-.17,-1]],
   [[-1,.14],[-1,-.55],[-.47,0],[0,-1],[.47,0],[1,-.55],[.85,.64],[-.85,.64],[-1,.14]],
   [[-1,.4],[-.45,-.06],[-.29,-.74],[.09,-1],[.38,-.76],[.49,-.05],[1,.4],[.29,.3],[0,1],[-.31,.3],[-1,.4]],
   [[0,1],[-1,-.12],[-.88,-.73],[-.44,-.94],[0,-.52],[.44,-.94],[.88,-.73],[1,-.12],[0,1]],
   Array.from({length:11},(_,i)=>[cos(i*PI/5-PI/2)*(i%2?.46:1),sin(i*PI/5-PI/2)*(i%2?.46:1)])]
  ;(z.sketches||[0,1,2]).forEach((id,j)=>{
   const pts=shapes[id],g=sat(u*2.15-j*.52)*(pts.length-1),cx=[225,675,450][j],cy=[251,292,650][j]
   for(let i=0;i<g;i++){
    let [a,b]=pts[i],[c,d]=pts[i+1],r=sat(g-i)
    bar(cx+170*a,cy+170*b,cx+170*(a+(c-a)*r),cy+170*(b+(d-b)*r),15,['#fa5371','#16becb','#a466ef'][j])
    parts.at(-1).pen=r<1
   }
  })
  break}
 case 'Skitter':
  ring(8,(a,i)=>{let b=450+241*cos(a+.48),d=450+241*sin(a+.48),r=426-246*sin(u*7+i)**2;bar(450,450,b,d,10);bar(b,d,450+r*cos(a),450+r*sin(a),17)});break
 case 'Poles':
  for(let j of [-1,1]){W(450+j*349,450,87,j===1?PI:0);each(6,i=>{let f=(u+i/6)%1;orb(100+700*f,450+j*331*sin(PI*f)*v,31,j===1?'#ff607b':'#64eaff','block',u*6)})}
  break
 case 'Vortex':{
  orb(450+275*cos(T*u),450+182*sin(2*T*u),106+54*v,h,'storm')
  break}
 case 'Drift':{
  const side=z.dir||1,a=450+side*(1530*u-765),b=max(475,min(627,y))+32*sin(8*PI*u)
  bar(a-side*133,b,a+side*95,b,100)
  bar(a+side*95,b,a+side*172,b-143,66)
  for(let j of [-1,1])bar(a+side*j*95,b+45,a+side*j*(140+79*sin(8*PI*u)),b+192,28)
  break}
 case 'Slice':
  for(let j of [-1,1]){let a=j*(.08+.74*(1-v));bar(56,y,56+895*cos(a),y+895*sin(a),23);circle(56,y-j*79,48,14)}
  break
 case 'Lucky':
  each(3,i=>{const b=442+(1-sat(u*2-i*.35))*355*sin(u*21+i),a=164+286*i;bar(a-91,b-128,a+91,b-128,25);bar(a+91,b-128,a-52,b+131,26)})
  break
 case 'Tether':
  each(3,i=>{const a=1.57+1.13*cos(PI*2*u+i*.82),b=450+657*cos(a),d=657*sin(a);bar(450,0,b,d,9);W(b,d,89,u*6)})
  break
 case 'Tilt':{
  const score=min(500,100*Math.floor(u*195/28)),f=sat((u*195-140)/55)
  const points=[[450,760],[120,237],[756,506],[121,661],[780,156],[450,450]]
  const k=min(4,score/100),g=sat((u*195-k*28)/28)
  const [a,b]=points[k],[c,d]=points[k+1]
  orb(a+(c-a)*g,b+(d-b)*g,48+f*556,h,'jackpot',score)
  parts[0].live=score===500
  break}
 case 'Inky':
  each(7,i=>{let b=drop(i,.05);orb(86+118*i,78+710*b,32+61*b,h,'ink',i)});break
 case 'Prism':
  bar(0,450,364,450,17,'#ffffff');W(374,450,94)
  each(6,i=>bar(390,450,942,450+(i-2.5)*202*v,14,rainbow[i]));break
 case 'Bang':{
  ring(18,(a,i)=>{
   let b=a+u*1.45,r=202+218*Math.max(0,sin(3*a-12*u))**3
   bar(450+119*cos(b),450+119*sin(b),450+r*cos(b),450+r*sin(b),22,i%3===1?h:'#fff6d8')
  })
  break}
 case 'Cinder':
  each(8,i=>{const a=i*129-323+u*501,b=1146*drop(i)-115;bar(a,b,a-68,b-151,13,'#ff572c');orb(a,b,54,'#ffbf38','rock',3*u+i)});break
 case 'Toad':
  each(5,i=>{let a=74+i*188,b=i%2?305:649;orb(a,b,68,h,'lily');let f=sat(5*u-i);if(f>0&&f<1)W(a+188*f,b+(i%2?344:-344)*f-191*sin(f*PI),70)})
  break
 default:throw Error('Missing ultimate for '+p.name)
 }
 return parts
}
