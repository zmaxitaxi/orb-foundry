// Impact space is centered at the contact. Local +X points into the target.
// Marks travel out to either side so they never compete with the HP label.
const {sin,cos,PI}=Math
export function imprint(name,e,age,tools){
 const {arc,dot,local,line,path,star,alpha}=tools
 const ink='#151023',milk='#fffdf6',gold='#ffcc43',blue='#73e6ff',col=e.c
 const t=age/e.life,g=1-t,d=24+83*t,w=2+6*g
 function stroke(pts,color=col,width=w){
  path(pts,null,ink,width+5,false);path(pts,null,color,width,false)
 }
 function ring(x,y,r,a,b,color=col){
  arc(x,y,r,ink,w+4,a,b);arc(x,y,r,color,w,a,b)
 }
 function fleck(x,y,r,color=col){dot(x,y,r+2,ink);dot(x,y,r,color)}
 function cut(x,y,r,color=col){
  path([[x,y-r],[x+w,y],[x,y+r],[x-w,y]],color,ink,2.5)
 }
 function burst(x,y,r,color=gold,k=4){
  star(x,y,r+6,ink,k,.4);star(x,y,r,color,k,.38)
 }
 const both=fn=>{for(const j of [-1,1])fn(j)}
 function spray(count,r,bend,fn){
  for(let i=0;i<count;i++){
   const a=PI+(i-(count-1)/2)*bend
   local(r*cos(a),r*sin(a),a,()=>fn(i))
  }
 }
 const q=15*g+5
 // One held frame of ink and a short, weapon-specific follow-through.
 alpha(Math.min(1,2.9*g),()=>{
  if(age<5)burst(0,0,11+e.weight*5,milk,4)
  switch(name){
   case 'Foil':local(0,0,-.55,()=>cut(0,0,64+50*t,milk));break
   case 'Rift':ring(28,0,d+23,2.05+t,4.75+t);break
   case 'Dusk':both(j=>ring(2,0,d+j*10,PI*.7-t,PI*1.25-t,blue));break
   case 'Zenith':spray(5,d,.72,i=>cut(0,0,q*(i%2?1:1.55),gold));break
   case 'Slice':both(j=>local(0,0,j*(.12+.77*t),()=>cut(0,0,d,milk)));break
   case 'Lance':both(j=>stroke([[-d-43,j*d*.57],[0,j*8],[21,0]],milk));break
   case 'Thud':both(j=>stroke([[0,j*16],[-16,j*d],[-8,j*d],[-31,j*(d+31)]]));break
   case 'Knuckle':ring(24,0,d+24,1.76,4.52,milk);burst(-d,0,q,gold,6);break
   case 'Tether':for(let j=0;j<3;j++)ring(-d+j*23,0,13,0,PI*2,blue);break
   case 'Butter':both(j=>{fleck(-d,j*d,q,gold);fleck(-d-21,j*d*.56,q*.42,gold)});break
   case 'Mason':spray(3,d,1.1,i=>local(0,0,i+t,()=>path([[-q,-10],[q,-10],[q,10],[-q,10]],col,ink)));break
   case 'Doodle':stroke([[-d,-d],[-5,-d*.43],[-35,d*.5],[3,d]],ink);break
   case 'Scope':both(j=>stroke([[-d-39,j*12],[-d,j*6]],milk));ring(0,0,d*.5,0,2*PI);break
   case 'Rivet':spray(3,d,.49,()=>stroke([[0,0],[q*2,0]],gold));break
   case 'Brine':for(const j of [-1,0,1])cut(-d-j*j*16,j*d*.78,q,gold);break
   case 'Dealer':both(j=>local(-d*.52,j*d,j*t*2,()=>cut(0,0,q+6,j>0?ink:'#ff3554')));break
   case 'Pixel':spray(3,d,1.18,i=>local(0,0,1.18*(1-i),()=>path([[-q,-q],[q,-q],[q,q],[-q,q]],['#ff3366','#43ff91','#3891ff'][i],ink)));break
   case 'Grove':both(j=>local(-d*.4,j*d,-j*.8,()=>cut(0,0,q*1.6,'#74da5b')));break
   case 'Inky':spray(5,d, .65,i=>fleck(0,0,q*(i%2?.45:.86),ink));break
   case 'Anchor':ring(-d,0,q+11,0,PI*1.5,milk);stroke([[-d-24,0],[0,0]]);break
   case 'Bobber':ring(-110*g,0,21,-1.3,2.7);fleck(-110*g,-19,9,'#ff544e');break
   case 'Arc':for(const i of [0,1,2])ring(0,0,d+14*i,2,4.28,[gold,col,blue][i]);break
   case 'Crypt':spray(3,d,.83,i=>ring(0,0,q,i+t,i+t+4.7,'#b7ff71'));break
   case 'Chime':both(j=>ring(0,0,d+j*10,2.28,4,gold));break
   case 'Pack':both(j=>stroke([[-d-28,j*d*.58],[-d,j*8],[-d+28,j*d*.58]],milk));break
   case 'Halo':both(j=>local(0,0,t*1.7,()=>fleck(0,j*d,q,blue)));break
   case 'Zip':both(j=>stroke([[0,j*d],[-18,0],[-52,j*d]],gold));break
   case 'Flare':burst(-d,0,q*1.7,blue,7);break
   case 'Nova':for(let j=0;j<8;j++)local(0,0,j*PI/4+t,()=>stroke([[d*.59,0],[d,0]],col,4));break
   case 'Hiss':both(j=>path([[-d,j*25],[-d,j*42],[12,j*21]],milk,ink));break
   case 'Toad':spray(4,d,1,i=>ring(0,0,q*(i%2?.48:.75),0,PI*2,'#90e642'));break
   case 'Thorn':spray(4,d,.91,()=>path([[q*2,0],[-13,-10],[-13,10]],col,ink));break
   case 'Pip':both(j=>local(-d,j*d*.56,j*t,()=>{cut(0,0,q,ink);fleck(0,0,3,milk)}));break
   case 'Buzz':spray(3,d,.9,()=>path(Array.from({length:6},(_,j)=>[q*cos(j*PI/3),q*sin(j*PI/3)]),gold,ink));break
   case 'Nimbus':both(j=>stroke([[0,0],[-33,j*d*.54],[-13,j*d*.49],[-56,j*d]],gold));break
   case 'Toot':for(let j=0;j<3;j++)fleck(-d-20*j,-t*j*25,q+j*3,milk);break
   case 'Lucky':both(j=>local(-d*.68,j*d,t*5,()=>{fleck(0,0,q,gold);line(0,-q*.6,0,q*.6,ink,4)}));break
   case 'Wisp':spray(3,d,1.15,i=>burst(0,0,q*(.65+.3*i),milk));break
   case 'Bloom':spray(5,d,.89,()=>{fleck(0,0,q*.7);fleck(q*.5,0,q*.5,'#ff92ac')});break
   case 'Stack':both(j=>{stroke([[-d,j*29],[-d,j*70]],milk,17);fleck(-d,j*38,4,ink);fleck(-d,j*59,4,ink)});break
   case 'Doze':both(j=>ring(-d*.7,j*d*.79,q+3,-1,3.1,milk));break
   case 'Prism':spray(3,d,1.1,i=>cut(0,0,q*1.5,['#f74398',gold,blue][i]));break
   case 'Bang':both(j=>{fleck(-d,j*d*.7,10);stroke([[-d+8,j*d*.7],[-d+8,j*d*.7-34],[-d+23,j*d*.7-26]])});break
   case 'Poles':both(j=>stroke([[-78*g,j*51],[-113*g,j*51],[-113*g,j*14],[-78*g,j*14]],j>0?'#ff4555':blue));break
   case 'Crash':both(j=>stroke([[-d-39,j*d*.7],[-d,0],[-d+39,j*d*.7]]));break
   case 'Cinder':spray(3,d,1,i=>{fleck(0,0,q,ink);burst(0,0,q*.59,'#ff631a',5)});break
   case 'Drift':for(let j=0;j<6;j++)local(0,0,j*PI/3+t*.33,()=>cut(0,d,q,blue));break
   case 'Mist':both(j=>ring(-d,j*d*.46,q+6,1.22*j+t,1.22*j+t+3.6,blue));break
   case 'Skitter':spray(5,d,.66,()=>stroke([[-d,0],[0,0],[-d*.22,d*.6]],milk,3));break
   case 'Vortex':for(let j=0;j<3;j++)ring(0,0,21+78*g,t*3+j*2.09,t*3+j*2.09+1.38);break
   case 'Tilt':stroke([[-d-45,-d],[-d,0],[-d-45,d]],gold);fleck(-d,0,q,milk);break
   case 'Fold':both(j=>path([[-d,j*20],[-d-31,j*d],[-d+14,j*d*.69]],milk,ink));break
   case 'Dune':spray(5,d,.7,i=>fleck(-i*5,sin(i)*t*22,q*(i%2?.39:.61),gold));break
   case 'Ember':spray(3,d,.7,()=>path([[q*2,0],[0,-q*.75],[-q,0],[0,q*.75]],'#ff6b27',ink));break
  }
 })
}
