// Attack sprites use a 120-unit cell. World-space placement always comes from the
// collision primitive. The clock is simulation time, including on paused frames.
const {sin,cos,abs,PI,atan2,hypot,min,max}=Math,turn=PI*2
const K='#17142f',W='#fffbea',Y='#ffcb39',R='#f54252',B='#2471c7',C='#71eaff',M='#63edac',V='#9254df',D='#572758'
export function effects(c,t,{line:L,dot:O,path:P,local:at,star:S,arc:A,alpha,flat=false}){
 const pair=f=>{for(const s of [-1,1])f(s)}
 const radial=(n,a,f)=>{for(let i=0;i<n;i++)at(0,0,a+i*turn/n,()=>f(i))}
 const box=(x,y,w,h,col,edge=K)=>P([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],col,edge,4)
 function bead(x,y,r,h){
  O(x,y,r+4,K);O(x,y,r,h);if(!flat)O(x-r*.3,y-r*.4,r*.22,W)
 }
 function leaf(x,y,a,h){
  at(x,y,a,()=>{P([[0,0],[13,-14],[46,-10],[31,5],[15,9]],h,K,3);L(3,0,34,-7,W,3)})
 }
 function crown(y){
  P([[-29,y],[-36,y-33],[-14,y-22],[0,y-42],[14,y-22],[36,y-33],[29,y]],Y,K,5)
  O(0,y-14,6,R)
 }
 function sprite(name,h,j,u,kind){
  if(flat)switch(name){
   case 'Flare':O(0,0,59,B);O(0,0,46,C);O(0,0,27,W);return true
   case 'Buzz':pair(s=>O(0,s*29,26,C));O(0,0,48,K,33);O(0,0,40,Y,26);box(-12,-26,13,52,K);O(24,-4,6,K);return true
   case 'Fold':if(kind==='crane'||kind==='crane2'||kind==='paperCrane'){
    P([[-59,-23],[-15,-5],[-27,-57],[18,-12],[47,-44],[62,-27],[47,-30],[19,28],[-22,18]],W,K,7)
    P([[-32,-6],[14,5],[-13,46]],'#a6bad1',K,6);return true
   }break
   case 'Rivet':box(-53,-30,61,60,B);box(6,-17,51,34,K);box(-38,-10,20,20,Y);return true
   case 'Halo':O(0,0,60,K);O(0,0,48,Y);O(-15,-12,17,W);return true
   case 'Cinder':P([[-46,-33],[0,-58],[47,-31],[56,17],[18,53],[-34,46],[-55,4]],'#211c26',R,10);P([[-21,-39],[2,-4],[-13,7],[19,48]],null,R,13,false);return true
   case 'Thorn':P([[-51,-33],[61,0],[-51,33]],M,K,8);return true
  }
  const wave=sin(12*t+j*2.7),beat=sin(26*t+j),a=t*3+j
  switch(name){
   case 'Foil':
    P([[-39,0],[32,-21],[74,0],[32,21]],C,K,5);P([[-37,0],[28,-14],[66,0]],W)
    box(-39,-38,15,76,Y);bead(-29,0,13,R)
    pair(s=>P([[-44,0],[-61,s*30],[-29,s*10]],Y,K))
    break
   case 'Zenith':
    radial(8,a,i=>P([[22,0],[50,10],[65,0],[47,22]],i%2?Y:h,K))
    bead(0,0,34,Y);O(7,-5,26,K);S(-22,15,13,W)
    break
   case 'Doodle':
    box(-60,-19,87,38,Y);box(-60,-19,21,38,R);box(-42,-19,12,38,'#b8cce2')
    P([[25,-19],[62,0],[25,19]],'#e5ad84',K,4);P([[47,-8],[62,0],[47,8]],K)
    L(-25,-9,21,-9,W,6);break
   case 'Lance':
    P([[-51,-49],[10,-35],[49,-48],[42,16],[0,65],[-44,21]],Y,K,6)
    P([[-39,-35],[8,-25],[37,-34],[30,14],[0,49],[-32,10]],h,K,4)
    crown(9);break
   case 'Scope':
    A(0,0,49,K,13);A(0,0,49,h,7)
    radial(4,0,()=>{L(32,0,65,0,K,10);L(32,0,65,0,Y,4)})
    O(0,0,8+wave*3,R);break
   case 'Lucky':
    box(-45,-55,90,110,K);box(-38,-48,76,96,'#fff6cf')
    P([[-27,-32],[26,-32],[26,-14],[-3,33],[-22,33],[6,-14],[-27,-14]],R,K,3)
    pair(s=>{for(let i=-1;i<=1;i++)O(41*s,30*i,5,i*wave>0?Y:W)})
    break
   case 'Bang':
    O(-12,19,28,K,20);L(12,16,12,-55,K,11)
    P([[14,-53],[46,-31],[48,-6],[11,-25]],h,K,5);O(-21,13,8,Y,4)
    break
   case 'Halo':
    bead(0,0,47,j%2?Y:'#ffa45e')
    at(0,0,a*.5,()=>{O(-16,-14,12,'#d5773a');O(16,11,8,'#df8040');O(-13,24,5,W)
     c.scale(1,.37);A(0,0,73,K,15,-.49,PI+.49);A(0,0,73,W,7,-.49,PI+.49)})
    break
   case 'Rivet':
    box(-43,-29,56,58,'#444568');box(-12,-18,64,36,h)
    for(let x=-5;x<=33;x+=15)L(x,-15,x,15,K,5)
    box(39,-22,16,44,'#9899b4');bead(-22,0,13,Y)
    if(wave>.1)S(61,0,19*wave,W,6)
    break
   case 'Crypt':
    P([[-50,18],[-53,-19],[-31,-47],[7,-52],[42,-37],[55,0],[33,24],[27,43],[-28,43],[-33,21]],W,K,6)
    pair(s=>{O(s*22,-6,15,K,18);O(s*22,0,7,h);L(s*14,26,s*14,45,K,5)})
    P([[-7,17],[0,3],[7,17]],K);L(0,29,0,45,K,5)
    if(kind==='weapon')crown(-41)
    break
   case 'Thorn':
    P([[-54,0],[-20,-29],[22,-26],[69,0],[19,24],[-30,27]],'#247a5e',K,6)
    pair(s=>P([[-14,0],[-40,46*s],[21,18*s]],M,K))
    P([[-19,-5],[6,-21],[67,0],[0,6]],h);S(6,0,17,Y)
    break
   case 'Bobber':
    at(0,0,wave*.25,()=>{
     P([[-26,-4],[-77,-42],[-65,0],[-77,42],[-21,9]],Y,K,5)
     P([[-42,0],[-13,-38],[12,-55],[13,-35],[51,-21],[66,7],[31,35],[-15,33]],'#ef612a',K,6)
     P([[-31,9],[55,12],[27,30],[-11,29]],Y);bead(32,-9,10,W);O(36,-10,5,K)
     for(let i=-18;i<=4;i+=12)A(i,-6,8,Y,4,1,5)
    });break
   case 'Nimbus':
    for(const [x,y,r] of [[-34,0,26],[0,-14,38],[36,0,23]])O(x,y,r,K)
    for(const [x,y,r] of [[-34,0,21],[0,-14,33],[36,0,18]])O(x,y,r,'#7874ac')
    P([[-12,-18],[21,-21],[2,5],[21,3],[-17,55],[-9,19],[-29,22]],Y,K,4)
    break
   case 'Knuckle':
    box(-71,-33,36,66,h);box(-59,-35,9,70,Y)
    P([[-37,-29],[-4,-54],[35,-51],[60,-26],[60,27],[37,48],[-15,42],[-39,22]],'#de2341',K,6)
    for(let i=-30;i<=20;i+=23){O(34,i,22,K,16);O(31,i,20,R,12);L(32,i-6,41,i-5,W,4)}
    P([[-26,21],[4,-5],[22,1],[12,31],[-14,38]],'#ff5666',K,5)
    S(-9,-26,13,Y);break
   case 'Thud':
    if(kind==='rock'){P([[-55,-32],[9,-53],[63,4],[21,57],[-38,42]],'#595774',K,6);L(-38,-22,8,-37,Y,9);break}
    P([[-72,-36],[65,-36],[44,-7],[13,1],[13,17],[48,34],[48,46],[-60,46],[-60,31],[-29,16],[-29,3],[-57,-5]],'#49506e',K,6)
    box(-71,-39,141,14,'#c3d4ee');L(-53,-18,40,-18,h,6);S(-8,1,15,Y)
    break
   case 'Zip':
    P([[-43,-46],[41,-46],[56,1],[27,43],[-27,43],[-56,1]],'#a4abc7',K,7)
    box(-26,-34,52,40,h);at(0,-2,.27*wave,()=>{box(-15,0,30,68,Y);box(-8,28,16,28,K)})
    break
   case 'Dealer':
    at(0,0,PI/2,()=>{
     box(-44,-57,88,114,W);box(-35,-47,70,94,W,h)
     const red=j%2?K:R
     if(j%3===0)P([[0,-31],[22,0],[0,31],[-22,0]],red)
     else{if(j%2)c.rotate(PI);O(-11,-10,14,red);O(11,-10,14,red);P([[-25,-9],[25,-9],[0,23]],red);if(j%2)P([[-9,-31],[9,-31],[0,-8]],red)}
     pair(s=>S(26*s,36*s,8,red))
    });break
   case 'Flare':
    radial(12,a*.28,i=>P([[32,-12],[62+8*sin(i+t*7),-9],[43,14]],Y,K))
    bead(0,0,42,'#ff7226');O(0,0,29,Y);S(0,0,32,W,6,.42,-a)
    break
   case 'Pip':
    L(0,-25,8,-61,K,8);leaf(5,-48,.12+wave*.3,M)
    P([[0,-35],[-26,-43],[-51,-24],[-53,8],[-29,47],[0,42],[21,48],[45,23],[52,-17],[30,-42]],j%4===3?'#aecd22':R,K,5)
    P([[-40,12],[-16,27],[19,25],[44,-2],[34,23],[17,41],[0,35],[-24,40]],'#a61c44');O(-22,-17,9,W,12)
    break
   case 'Buzz':
    pair(s=>{O(-14,s*35,28,K,14+6*beat);O(-14,s*35,24,C,11+6*beat);O(-22,s*35,10,W,5)})
    P([[-70,0],[-33,-19],[-33,19]],K);O(-6,0,50,K,32);O(-6,0,45,Y,27)
    for(let x=-30;x<4;x+=20)L(x,-20,x,20,K,12)
    bead(32,0,23,'#392647');O(41,-4,6,W)
    if(kind==='weapon')crown(-23)
    break
   case 'Chime':
    at(0,0,.28*wave,()=>{
     bead(0,-44,12,Y);bead(13*beat,41,12,R)
     P([[-53,34],[-36,4],[-31,-25],[0,-42],[31,-25],[36,4],[53,34]],Y,K,6)
     P([[12,-28],[29,-20],[36,20],[12,20]],'#be5b34');L(-19,-14,-25,10,W,7)
     box(-52,22,104,13,'#ffd975');S(0,-5,15,h)
    });break
   case 'Anchor':
    A(0,-38,16,K,15);A(0,-38,16,Y,7)
    for(const [col,w] of [[K,23],[h,13],[W,4]]){L(0,-21,0,47,col,w);L(-30,-13,30,-13,col,w);A(0,-4,50,col,w,.26,PI-.26)}
    pair(s=>P([[s*28,17],[s*61,-14],[s*64,26]],Y,K,4));break
   case 'Toot':
    box(-52,-25,103,52,'#a52b43');box(-56,-50,53,60,h);box(-62,-56,65,11,K)
    box(-47,-41,32,26,C);box(17,-48,19,25,K);box(9,-51,34,10,h)
    box(42,-18,14,37,Y);L(-49,14,47,14,Y,5)
    pair(s=>{bead(s*30,29,17,K);A(s*30,29,12,W,4)})
    L(-30+10*cos(a*5),29+10*sin(a*5),30+10*cos(a*5),29+10*sin(a*5),Y,6)
    for(let i=0;i<3;i++){let k=(t*2+i/3)%1;alpha(1-k,()=>O(25-k*67,-57-k*55,9+15*k,W))}
    break
   case 'Bloom':
    radial(7,t*.43,i=>{O(25,0,28,K,18);O(25,0,25,i%2?h:R,15);L(20,0,41,0,W,3)})
    bead(0,0,19,Y);break
   case 'Stack':
    box(-32,-64,64,128,'#393154');box(-28,-59,56,118,W);L(-26,0,26,0,h,6)
    pair(s=>{const n=kind==='weapon'?6:1+(j+6)%6
     if(n%2)O(0,s*30,6,K)
     if(n>=2)for(let i of [-1,1])O(i*14,s*30+i*16,5,K)
     if(n>=4)for(let i of [-1,1])O(i*14,s*30-i*16,5,K)
     if(n===6)for(let i of [-1,1])O(i*14,s*30,5,K)
    });break
   case 'Doze':
    pair(s=>{L(s*22,13,s*31+10*beat,46,K,11)})
    O(0,0,48,K,31)
    radial(8,0,()=>{O(34,0,20,K);O(31,0,19,W)})
    O(0,0,34,W);O(34,1,23,K,28);O(45,-3,5,W);O(20,-15,11,h);A(20,-15,7,D,4,0,4.6)
    S(-16,-10,12,h);break
   case 'Pixel':
    for(let i=-2;i<=2;i++)for(let k=-2;k<=2;k++){
     if(abs(i)+abs(k)>3)continue
     const col=k===-2||i===-2?W:k===2||i===2?D:h
     box(i*20-10,k*20-10,20,20,col,null)
    }
    box(-27,-12,12,20,K);box(15,-12,12,20,K);box(-10,18,20,6,W,null);break
   case 'Crash':
    if(kind==='block'){P([[-48,-5],[-20,-42],[47,-32],[25,41],[-22,48]],h,K,7);P([[-20,-42],[47,-32],[-2,-2]],Y);break}
    O(0,0,54,K,42);O(0,0,48,'#aa5363',36)
    P([[17,-10],[49,-33],[43,-8],[63,11],[44,28],[12,15]],h,K,5)
    bead(36,0,6,W)
    for(let i=0;i<3;i++){A(-7,-14,37-10*i,i===0?K:Y,i===0?32:11,-1.4,4.2-i*.56)}
    L(-28,-44,-19,-27,W,5);break
   case 'Mason':
    box(-58,-48,116,96,'#8d3947');box(-54,-43,108,71,h)
    L(-44,-32,39,-32,W,7);L(-45,37,43,37,Y,4)
    pair(s=>{O(s*32,7,8,K);O(s*32,5,5,Y)})
    if(j%3===1)P([[9,-43],[-6,-6],[13,-3],[0,28]],null,K,5,false)
    break
   case 'Nova':
    S(0,0,68,K,5,.55);S(0,0,59,h,5,.54);S(0,0,40,W,5,.39)
    bead(0,0,11,Y);S(33*cos(a),33*sin(a),12,W)
    break
   case 'Butter':
    for(let i=1;i>=0;i--){O(0,6+i*16,66,K,24);O(0,5+i*16,62,'#ac5229',20);O(0,i*16-4,61,'#ffc060',18)}
    O(0,-5,49,'#de792e',14);L(34,1,34,19+wave*5,'#a43c17',9);box(-18,-22,34,20,Y);L(-13,-18,7,-18,W,4)
    break
   case 'Fold':
    pair(s=>{const b=s*(44+28*wave)
     P([[-30,0],[-51,b],[22,0]],W,K,5);P([[-25,0],[-42,b*.75],[-8,0]],h)})
    P([[-68,-9],[8,-4],[39,-32],[61,-18],[39,-18],[25,13],[-12,18]],W,K,4)
    P([[-48,-5],[14,1],[-8,14]],h);O(40,-26,4,K);break
   case 'Dune':
    radial(6,t*.28,()=>L(0,0,56,0,K,8))
    O(0,0,47,K,55);O(0,0,41,'#10787e',49)
    pair(s=>{O(s*(18+5*wave),6,17,Y,35);L(s*18,-16,s*24,18,'#c6672e',6)})
    bead(0,-31,14,C);break
   case 'Poles':
    if(kind==='block'){P([[-57,0],[-20,-32],[55,-11],[42,31],[-26,32]],K);L(-38,0,36,0,h,25);L(-30,-7,19,-7,W,6);break}
    A(0,0,37,K,39,PI/2,PI*1.5);A(0,0,37,h,29,PI/2,PI*1.5)
    pair(s=>{box(-5,s*37-16,53,32,s>0?B:R);box(33,s*37-16,19,32,W)})
    break
   case 'Drift':
    radial(6,0,()=>{P([[0,-8],[44,-7],[62,0],[44,7],[0,8]],C,'#315999',4)
     pair(s=>L(23,0,39,17*s,W,6))})
    S(0,0,25,W,6,.48);O(0,0,8,B);break
   case 'Tether':
    radial(8,0,()=>P([[33,-14],[63,0],[33,14]],C,K,4))
    bead(0,0,44,'#1931a6');A(0,0,34,C,6,.3,5.4)
    pair(s=>L(-12,s*12,12,-12*s,W,6));break
   case 'Tilt':
    bead(0,0,51,'#464074');O(-6,-7,42,'#8faad6');O(-14,-17,30,C);O(-18,-21,21,W)
    A(0,0,38,h,8,.1,2);S(25*cos(a),26*sin(a),17,W);break
   case 'Inky':
    radial(7,a*.2,i=>{const d=50+11*sin(t*6+i);L(22,0,d,0,K,12);O(d,0,8,h)})
    bead(0,0,45,h);O(-2,5,35,K);O(-14,-16,9,W);O(13,14,6,V);break
   case 'Prism':
    P([[-54,48],[0,-61],[54,48]],C,K,7)
    P([[-46,42],[0,-48],[0,17]],W);P([[0,17],[46,42],[-46,42]],V)
    P([[0,17],[0,-48],[46,42]],h);S(0,12,19+wave*5,W);break
   case 'Cinder':
    S(0,0,64,R,9,.72);S(0,0,50,Y,8,.67)
    radial(5,0,()=>P([[8,3],[18,-19],[42,-13],[44,8],[29,21]],'#6e3441',K,4))
    O(0,0,12,W);break
   case 'Toad':
    if(kind==='lily'){
     O(0,0,57,K,42);O(0,0,53,'#28a876',38)
     for(let i=-2;i<=2;i++)L(0,0,45*cos(i*1.28),30*sin(i*1.28),M,4)
     for(let i=-1;i<=1;i++)at(-18,-16,i*.72,()=>O(0,-9,9,'#ff80bb',16))
     O(-18,-16,7,Y);break
    }
    pair(s=>{L(s*21,19,s*51,42+12*wave,K,13);L(s*21,19,s*51,42+12*wave,M,7)})
    O(0,0,53,K,36);O(0,0,48,M,31);O(0,10,31,W,17)
    pair(s=>{bead(s*26,-26,17,Y);O(s*26,-26,8,K)})
    L(-15,6,15,6,K,5);break
   default:return false
  }
  return true
 }
 // Paint a capsule in its local frame. Adjacent short segments form continuous
 // arcs; space decorations by part index to keep the contours legible.
 function rib(name,h,j,u,d,r,k){
  const draw=(col,w,y=0)=>L(0,y,d,y,col,w)
  const band=(col,edge=K)=>{draw(edge,r*2+3);draw(col,r*1.62);if(!flat)draw(W,max(3,r*.31),-r*.36)}
  const blink=(t*1.8+j*.17)%1
  switch(name){
   case 'Anchor':case 'Tether':
    draw(K,7)
    for(let x=10;x<d;x+=30)at(x,0,0,()=>{
     c.scale(1,.68+.27*sin(x*.11+t*7))
     for(let [color,w] of [[K,12],[name==='Anchor'?Y:'#a6b3d5',6]])A(0,0,15,color,w)
    });break
   case 'Halo':
    draw('#673225',14);draw(Y,8)
    if(j%4===1)S(0,0,10,W)
    break
   case 'Dusk':{
    const s=sin(PI*(j%32)/32)
    draw(K,9+42*s);draw(h,5+35*s);draw('#c8bcff',5+14*s,-7*s)
    if(j%8===3)S(d*.5,0,11+6*sin(t*10+j),W)
    break}
   case 'Rivet':band(Y);P([[d-14,-r],[d+18,0],[d-14,r]],R,K);break
   case 'Crypt':
    draw(K,19);draw('#bf9c78',11)
    for(let x=32;x<d;x+=41){box(x,-12,11,24,W);if(x%3===2)pair(s=>L(x,0,x-11,s*25,W,7))}
    break
   case 'Thorn':band('#369b68')
    for(let x=40;x<d-20;x+=65)leaf(x,0,(x%2?1:-1)*(.83+.17*sin(t*7+x)),M)
    break
   case 'Bobber':
    band(r<11?'#daedf2':'#b07039')
    if(r>10)for(let x=5;x<d-18;x+=29)P([[x,-11],[x+14,8],[x+29,-11]],null,Y,4,false)
    else for(let x=52;x<d;x+=128)bead(x,0,8,R)
    break
   case 'Nimbus':
    draw('#513b9f',r*2+7);draw(Y,r*1.62);draw(W,9)
    if(j%3===0)P([[0,0],[d*.3,36],[d*.2,45],[d*.84,65+23*sin(29*t+j)],[d*.36,42],[d*.49,33]],C)
    break
   case 'Mist':
    draw(B,56);draw('#25bdeb',41);draw(C,24,-8)
    if(j%4===0){O(0,-21,17,W);O(13,-30,11,W);A(3,-15,18,W,8,.2,4.4);O(11,-49-11*sin(10*t+j),5,C)}
    break
   case 'Thud':
    band('#a14739');for(let x=4;x<d;x+=61)P([[x,-32],[x+51,19],[x+21,4],[x+38,32]],Y)
    P([[d-32,-r],[d+22,2],[d-29,r]],R,K)
    break
   case 'Zip':
    band(r<16?'#e4e7ef':h)
    if(r<16)box(d-21,-17,23,34,'#8179a2')
    else for(let x=0;x<d;x+=42)L(x,-12,x+10,9,K,5)
    break
   case 'Scope':
    if(d>200){draw(K,32);draw(R,20);draw(W,7);S(blink*d,0,34,Y);break}
    draw(K,19);draw(h,10)
    if(j%4===0)P([[-13,-29],[13,-29],[0,8]],Y,K)
    break
   case 'Flare':
    if(flat){draw(B,2*r);draw(C,1.4*r);draw(W,.6*r);break}
    P([[0,-r],[d*.61,-r*1.25],[d+9,0],[d*.4,r],[0,r]],'#ef502e',K,4)
    P([[0,-r*.6],[d*.85,0],[0,r*.6]],Y)
    S(blink*d,0,14,W);break
   case 'Buzz':band('#ed8d11')
    for(let x=24;x<d;x+=45)P([[x-9,-10],[x+4,-10],[x+10,0],[x+4,11],[x-9,10],[x-14,0]],Y,D)
    break
   case 'Chime':
    draw('#974c26',19);draw(Y,13);draw(W,4)
    if(j%8===4){L(0,0,0,24,K,4);O(0,23,9,h,6);O(-3,21,3,W)}
    break
   case 'Brine':
    band('#157398')
    if(j%2===0)pair(s=>P([[d-63,s*7],[d-34,s*31],[d+7,s*33],[d-31,s*17]],Y,K))
    else for(let x=30;x<d;x+=98)A(x,0,9,C,4)
    break
   case 'Bloom':
    draw('#7f2444',30);draw(h,23);draw('#ffbfd9',7,-4)
    if(j%16===7)leaf(0,0,1.4+.28*sin(t*6),M)
    break
   case 'Lance':
    band('#bc5a32')
    for(let x=0;x<d-30;x+=46)L(x,-13,x+19,13,Y,8)
    P([[20,0],[76,58+sin(t*13)*18],[41,52],[14,83]],h,K,4)
    break
   case 'Doze':
    draw('#574481',23);draw(h,13)
    if(j%4===1){S(d*.5,0,17,Y);if(j===17){O(0,-33,32,Y);O(12,-45,26,'#554387')}}
    break
   case 'Rift':
    if(flat){draw(K,54);draw(V,32);break}
    draw(K,52);draw(V,39);draw('#221930',27);draw(C,4,-18)
    if(j%2)P([[0,4],[d*.44,18],[d*.63,42+23*sin(j+t*9)],[d*.28,23]],h,K)
    break
   case 'Arc':draw(h,r*2);if(j%22===Math.floor(u*22))S(0,0,19,W);break
   case 'Nova':band(h);for(let x=blink*69;x<d;x+=69)S(x,0,10,W)
    break
   case 'Grove':
    band('#3c9b5d')
    for(let x=32;x<d;x+=90){
     L(x,-r,x,r,K,10);L(x,-r,x,r,M,5);leaf(x,0,(x%4?1:-1)*(.9+sin(t*5+x)*.2),M)
    }break
   case 'Dune':
    band('#c5793a')
    if(r<30){draw(Y,5);break}
    for(let x=10;x<d-10;x+=49){L(x,-55,x,53,'#874434',6);box(x+5,-39,30,54,'#ecb456','#bc6e38');L(x+11,-30,x+11,9,Y,5)}
    break
   case 'Doodle':
    draw(K,26);draw(h,18);draw(W,4,3*sin(j))
    if(j%11===4)P([[0,-12],[11,-26],[23,-8],[34,-25]],null,h,5,false)
    break
   case 'Skitter':
    P([[-4,-r],[d*.66,-r*1.28],[d+4,0],[d*.61,r],[0,r]],'#382447',K,6)
    L(3,-r*.57,d*.64,-r*.8,h,5)
    bead(0,0,r+3,R)
    for(let x=32;x<d-16;x+=43)P([[x,2],[x+20,0],[x+7,24]],h,K)
    break
   case 'Vortex':
    draw('#392887',36);draw(B,27);draw(C,11,-5)
    if(j%6===2)A(0,9,12,W,6,t*4,t*4+4)
    break
   case 'Slice':
    if(d<22){draw(K,30);draw(R,19);return true}
    P([[0,-23],[d*.87,-21],[d,0],[0,21]],'#829aba',K,6)
    P([[0,6],[d*.9,-9],[d,0],[0,19]],W);bead(12,0,19,Y)
    break
   case 'Lucky':
    band(R)
    for(let x=8;x<d;x+=41)bead(x,0,8,sin(x+t*19)>0?Y:W)
    break
   case 'Prism':draw(K,2*r+3);draw(h,1.8*r);draw(W,4,-5);S(d*blink,0,17,W)
    break
   case 'Bang':
    box(0,-r,d,r*2,h)
    box(max(0,d-34),-r,34,r*2,j%3===1?'#553480':'#bfbbd3')
    if(j%3!==1)box(0,r*.39,d*.51,21,K)
    O(d-44,0,9,j%3===1?W:K,13)
    break
   case 'Cinder':P([[0,-22],[d*.6,-12],[d+19*blink,0],[d*.49,14],[0,23]],R);P([[0,-14],[d*.61,0],[0,14]],Y);break
   case 'Zenith':case 'Foil':
    P([[0,-r],[d*.69,-r],[d+11,0],[d*.69,r],[0,r]],h,K,4)
    P([[0,0],[d*.78,-r*.66],[d,0],[0,r*.8]],W)
    S(blink*d,0,19,Y,4,.33,t*4)
    break
   default:return false
  }
  return true
 }
 const point=(p,x,y,r,a,j,u,k)=>at(x,y,a,()=>{
  c.scale(r/60,r/60)
  if(['Fold','Toot','Crash'].includes(p.name)&&cos(a)<0)c.scale(1,-1)
  sprite(p.name,p.c,j,u,k)
 })
 // Trace both collision lips in opposite directions, keeping space inside the cut.
 function cosmos(parts,u,full=false){
  if(!parts.length)return
  const m=parts.length/2
  c.save();c.beginPath()
  for(const v of parts.slice(0,m))c.lineTo(v.b.x,v.b.y)
  for(const v of [parts[m-1].c,parts.at(-1).c,...parts.slice(m).reverse().map(s=>s.b)])c.lineTo(v.x,v.y)
  c.closePath();c.clip()
  c.fillStyle='#100f32';c.fillRect(0,0,900,900)
  const pixel=(x,y,d,h)=>{c.fillStyle=h;c.fillRect(4*Math.round(x/4),4*Math.round(y/4),d,d)}
  for(let i=0;i<680;i++){
   const x=(i*307+u*156)%1072-86,y=717-.62*x+82*sin(x*.009+u*2)
   pixel(x,y+146*sin(i*191),56,'#221953')
   pixel(x,y+80*sin(i*29),32,'#41247a')
   pixel(x,y+46*sin(i*67),12,i%3?'#6631ae':'#b158d4')
  }
  for(let i=0;i<243;i++){
   const x=(i*197+u*(50+i%4*91))%900,y=(i*i*397+i*11)%900
   if(i%21===0)S(x,y,9+5*sin(i+t*6),i%2?C:W)
   else pixel(x,y,i%4?4:7,i%3?W:C)
  }
  if(full)at(431+74*u,362+46*sin(u*4),-.31,()=>{
   O(0,0,130,'#301d57');O(0,0,121,'#ec745d')
   c.save();c.beginPath();c.arc(0,0,121,0,turn);c.clip()
   for(let i=-8;i<9;i++)L(-131,i*16,131,i*16,['#ffb443','#ffd27d','#cc464e','#ff9371'][(i+8)%4],8+5*sin(i))
   alpha(.48,()=>O(92,68,133,'#5b2069'));c.restore()
   for(let i=0;i<3;i++){
    c.beginPath();c.ellipse(0,0,193+i*16,37+i*5,0,-.91,PI+.91);c.strokeStyle=[C,W,V][i];c.lineWidth=i===0?12:6;c.stroke()
   }
   bead(214*cos(u*turn),53*sin(u*turn),17,C)
  })
  c.restore()
 }
 function finale(z){
  const {p,progress:u,parts}=z,h=p.c
  if(['Pack','Wisp','Ember'].includes(p.name))return false
  const wave=sin(u*PI)
  if(!flat&&p.name==='Rift')cosmos(parts,u,true)
  if(!flat&&p.name==='Dusk')pair(j=>at(450+j*(560-575*wave),450,u*turn,()=>{
   alpha(.12,()=>O(0,0,293,'#252058'))
   for(let i=0;i<13;i++)S(264*cos(i*2.4),265*sin(i*2.4),5+6*abs(sin(t*5+i)),W)
  }))
  if(p.name==='Halo')at(450,450,0,()=>{
   alpha(.2,()=>radial(12,t*.5,()=>P([[43,-8],[96,0],[43,8]],Y)))
   O(0,0,41,Y);O(0,0,29,W)
  })
  if(p.name==='Scope')at(z.x,z.y,t,()=>{
   const radius=588*(1-u)+33
   radial(4,0,()=>P([[radius+28,-22],[radius-14,0],[radius+28,22]],R,K))
   alpha(.5,()=>A(0,0,26+8*sin(t*12),R,5))
  })
  if(!flat&&p.name==='Skitter')at(450,450,0,()=>{
   alpha(.28,()=>{for(let r=50;r<220;r+=53)P(Array.from({length:8},(_,i)=>[r*cos(i*.785+.48),r*sin(i*.785+.48)]),null,h,4)})
  })
  if(!flat&&p.name==='Drift')alpha(.38,()=>{
   for(let i=0;i<42;i++){
    const x=(i*571+1320*u)%1040-70,y=(i*229+1704*u)%998-50
    L(x,y,x+18,y+24,C,5)
   }
  })
  if(p.name==='Tilt')for(let i=0;i<6;i++){
   const f=u*7+i*4,g=u*12+i
   for(let k=1;k<=6;k++)alpha(.3-.04*k,()=>O(450+409*sin(f-k*.062),450+412*2/PI*Math.asin(sin(g-k*.107)),50-k*6,h))
  }
  if(p.name==='Crash'&&u>.45)at(450,z.y,0,()=>{
   const q=(u-.45)/.55
   alpha((1-q)**2,()=>radial(11,u,()=>P([[40+q*140,-23],[200+q*240,0],[40+q*140,23]],Y)))
  })
  if(p.name==='Zip')alpha(.17,()=>P([[383,0],[517,0],[517,935*(1-(1-u)**3)],[383,935*(1-(1-u)**3)]],h))
  if(p.name==='Poles')pair(j=>alpha(.25,()=>P(Array.from({length:40},(_,i)=>[100+i*700/39,450+j*331*sin(PI*i/39)*wave]),null,j>0?R:B,6,false)))
  if(!flat&&p.name==='Flare')alpha(.14,()=>O(450,450,410*wave,Y))
  if(!flat&&p.name==='Vortex')alpha(.2,()=>O(450,450,153*wave,'#402276'))
  if(p.name==='Brine')alpha(.13,()=>P([[0,912],[900,912],[900,900-859*wave],[0,900-859*wave]],C))
  if(p.name==='Hiss')return false

  // Soft washes never block the fighter or its HP.
  if(p.name==='Bloom')for(let j=0;j<112;j+=16){
   alpha(.19,()=>P(parts.slice(j,j+16).map(o=>[o.b.x,o.b.y]),j%32?R:h))
  }
  if(p.name==='Nimbus')for(let i=0;i<5;i++)point(p,90+i*180,25,75,0,i,u)
  if(p.name==='Mist')for(let j=0;j<2;j++){
   const edge=j*900
   alpha(.13,()=>P([[0,edge],...parts.slice(j*44,j*44+44).map(o=>[o.b.x,o.b.y]),[900,edge]],B))
  }
  if(p.name==='Bobber'&&parts.length){
   const [l,,r]=parts
   const end=parts.at(-1).b
   alpha(.18,()=>P([[l.c.x,l.c.y],[r.c.x,r.c.y],[end.x,end.y]],C))
  }
  for(const [j,{b,c:e,r,color,type,angle}] of parts.entries()){
   if(z.picked?.has(j))continue
   const d=hypot(e.x-b.x,e.y-b.y)
   if(!type){
    at(b.x,b.y,atan2(e.y-b.y,e.x-b.x),()=>rib(p.name,color,j,u,d,r))
    continue
   }

   if(p.name==='Pip'||p.name==='Cinder'||p.name==='Inky'){
    const sign=p.name==='Pip'?sin(u*13+j):1
    for(let i=1;i<(flat?2:4);i++)alpha(.3/i,()=>O(b.x-(p.name==='Cinder'?i*21:0),b.y-29*i*sign,r*(1-.18*i),h))
   }
   point(p,b.x,b.y,r,angle,j,u,type)
  }
  if(!flat&&p.name==='Skitter')at(450,450,.17*sin(t*6),()=>{
   bead(0,0,61,'#522d69');O(0,8,40,K)
   pair(s=>{O(s*16,5,10,R);O(s*33,-11,6,W);P([[s*14,29],[s*24,53],[s*33,31]],W)})
   S(0,-35,14,h)
  })
  return true
 }
 // Reuse each material on its regular attack with a smaller silhouette.
 const nodes={Knuckle:'uppercut',Zip:'slider',Dealer:'card',Pip:'apple',Buzz:'wasp',Chime:'bell',Doze:'sheep',Pixel:'pixel',Cinder:'lava',Nova:'spark',Butter:'cake2',Fold:'crane2',Drift:'flake',Tether:'mace',Tilt:'pinball',Inky:'blot',Scope:'target',Lucky:'seven',Doodle:'pen',Lance:'shield',Dune:'digger',Poles:'pole',Bang:'note'}
 const strokes={Flare:'flame',Zip:'tooth',Rift:'crystal',Slice:'knife',Prism:'light',Bang:'key',Tether:'chain',Anchor:'chain',Vortex:'spiral',Doodle:'ink',Brine:'spear'}
 function regular(z,k,h,d,r,j,u){
  const name=z.design
  if(d===0&&(nodes[name]===k||name==='Toad'&&['frog','lily'].includes(k))){
   const a=name==='Fold'&&z.sign<0?PI:name==='Dealer'?-1.57+.3*sin(t*11+j):name==='Knuckle'?z.a+z.sign*.92*(u-.5):name==='Butter'?turn*2*u:name==='Dune'?t*4+j:name==='Doodle'?-.7:name==='Nova'?t*2:0
   point(z.p,0,0,max(13,r),a,j,u,k)
   return true
  }
  if(d>0&&(strokes[name]===k||name==='Skitter'&&['claw','bone'].includes(k)))return rib(name,h,j,u,d,r,k)
  if(name==='Dune'&&k==='sand'){
   alpha(.52,()=>{L(0,0,d,0,'#eda845',r);for(let i=0;i<4;i++)O(i*d/4,13*sin(i+j+t*8),4,Y)})
   return true
  }
  if(name==='Thud'&&k==='hammer'){
   box(0,-r,d,r*2,'#47435e')
   for(let x=16;x<d-16;x+=45)P([[x-12,-r],[x+8,-r],[x+29,r-10],[x+9,r-10]],Y)
   box(0,r-11,d,14,'#e46a2b');bead(d/2,0,23,h);S(d/2,0,19,W)
   return true
  }
  if(name==='Stack'&&k==='domino'){
   at(d/2,0,PI/2,()=>{c.scale(r/32,d/128);sprite(name,h,j,u,k)})
   return true
  }
  if(name==='Toot'&&k==='engine'){
   if(z.sign<0)c.scale(1,-1)
   at(d/2,0,0,()=>{c.scale(d/120,d/120);sprite(name,h,j,u,k)})
   return true
  }
  if(name==='Mason'&&k==='brick'){
   at(d/2,0,0,()=>{c.scale(d/116,r/48);sprite(name,h,j,u,k)})
   return true
  }
  if(name==='Drift'&&k==='crystal'){
   P([[0,-r],[d*.7,-r],[d+4,0],[d*.7,r],[0,r]],C,B,4)
   P([[0,0],[d*.66,-r],[d,0]],W)
   S(d*.7,0,7+4*sin(t*13+j),W)
   return true
  }
  if(name==='Poles'&&k==='flux'){
   const col=j%2?R:B
   L(0,0,d,0,col,2*r);L(0,-2,d,-2,W,3)
   if(j%6===1)P([[0,-9],[d,0],[0,9]],col)
   return true
  }
  if(name==='Dune'&&k==='sand'){
   L(0,0,d,0,'#a75d28',2*r);L(0,0,d,0,Y,r*1.4);L(0,-r*.24,d,-r*.24,W,3)
   if(!(j%6))P([[0,0],[d,-r-18],[d*2,3]],'#ce753a')
   return true
  }
  if(name==='Arc'&&k==='light'){
   L(0,0,d,0,h,2*r);L(0,-r*.3,d,-r*.3,W,3)
   if((j+Math.floor(u*33))%13===0)S(0,0,20,W)
   return true
  }
  if(name==='Grove'&&k==='bamboo')return rib(name,h,j,u,d,r,k)
  if(name==='Crash'&&k==='ram'){
   at(d/2,0,PI,()=>{c.scale(d/120,r/43);sprite(name,h,j,u,k)})
   return true
  }
  if(name==='Bloom'&&k==='petal'){
   O(d/2,0,d*.53,K,r+3);O(d/2,0,d*.5,h,r)
   P([[0,0],[d*.7,-r*.77],[d,0],[d*.6,r*.33]],'#ffa2c3')
   for(const x of [.25,.48,.71])pair(s=>L(x*d,0,(x+.12)*d,s*r*.62,W,3))
   return true
  }
  if(name==='Dusk'&&k==='shadow'){
   L(0,0,d,0,K,r*2);L(0,0,d,0,h,r*1.82)
   for(let x=30;x<d;x+=80){O(x,0,19,Y);O(x+13*sin(t*4+x),-5,16,K);S(x+34,r*.5,8,W)}
   return true
  }
  if(name==='Zenith'&&k==='eclipse'){
   point(z.p,0,0,r,0,j,u,k);return true
  }
  if(name==='Tilt'&&k==='plank'){
   L(0,0,d,0,K,r*2);L(0,0,d,0,h,r*1.54)
   for(let x=15;x<d;x+=40)bead(x,0,6,sin(x+t*11)>0?Y:W)
   return true
  }
  return false
 }
 return {sprite,point,rib,finale,regular,cosmos}
}
