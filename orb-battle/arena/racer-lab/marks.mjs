const signs={'x-squared':'x²',cubed:'x³',factorial:'!',integral:'∫',pi:'π',phi:'φ','square-root':'√',infinity:'∞',double:'×2',tripler:'×3','100x':'×100',multiplier:'×','x-power':'xˣ',random:'?',trifecta:'△',critical:'!',gravity:'↓',speed:'»',hacker:'<>',professor:'Σ',prime:'#',charger:'ϟ',duplicator:'+', 'hydrogen-bomb':'H','antimatter-bomb':'±','reality-bomb':'◇', 'tsar-bomb':'★', jackpot:'7'}
export function mark(c,id,x,y,r,color,phase=0,points=null){
 const wind=id==='whirlwind',tau=2*Math.PI
 const ink='#15141c'
 const [a,b,d]=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16))
 const fg=a*.299+b*.587+d*.114>149?ink:'#fff'
 c.save();c.translate(x,y);c.scale(r,r)
 c.lineCap='round';c.lineJoin='round';c.strokeStyle=fg;c.fillStyle=fg
 function arc(x,y,r,start=0,end=tau,width=.13){
 c.beginPath();c.arc(x,y,r,start,end);c.lineWidth=width;c.stroke()
 }
 if(wind||id==='orbital'){
 const n=wind?6:3
 const dots=points??Array.from({length:n},(_,i)=>[phase+i*tau/n,wind?1.82:2.29,wind?.29:.32])
 if(!wind&&dots.length){c.strokeStyle='#15141c80';arc(0,0,dots[0][1],0,tau,.06)}
 for(const [angle,rho,size] of dots){
 c.save();c.rotate(angle)
 if(wind){
 c.strokeStyle='#167d99';arc(0,0,rho,-.69,-.08,.12)
 c.strokeStyle='#167d9999';arc(0,0,rho,-.88,-.61,.06)
 }
 c.fillStyle=wind?color:'#fff';c.strokeStyle=ink
 c.beginPath();c.arc(rho,0,size,0,tau);c.fill();c.lineWidth=.083;c.stroke()
 if(!wind){c.beginPath();c.arc(rho,0,size*.56,0,tau);c.fillStyle=color;c.fill()}
 c.restore()
 }
 if(wind){
 c.rotate(dots[0]?.[0]||0)
 for(let i=0;i<3;i++){c.rotate(tau/3);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(.2,-.46,.55,-.39,.66,-.1);c.quadraticCurveTo(.35,-.33,0,0);c.fill()}
 }else{c.beginPath();c.arc(0,0,.2,0,tau);c.fill()}
 }else if(id==='time-bomb'){
 arc(0,0,.59);c.rotate(phase);c.beginPath();c.moveTo(0,-.39);c.lineTo(0,0);c.lineTo(.25,.12);c.lineWidth=.12;c.stroke()
 }else if(id==='black-hole'){
 c.rotate(-.4);c.beginPath();c.ellipse(0,0,.72,.26,0,0,tau);c.lineWidth=.12;c.stroke()
 }else if(['lag','twins','scissor','sniper','trifecta','reality-bomb','tsar-bomb','gravity','charger','ying-yang','magnet','boomerang','drill','sawblade','needle','piercer','lazer','flash','countdown'].includes(id)){
 const line=(...pts)=>{c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.lineWidth=.135;c.stroke()}
 if(id==='lag'){line(-.2,-.4,-.2,.4);line(.2,-.4,.2,.4)}
 if(id==='twins'){arc(-.29,0,.29);arc(.29,0,.29)}
 if(id==='scissor'){arc(-.37,.33,.18);arc(.37,.33,.18);line(-.24,.19,.45,-.48);line(.24,.19,-.45,-.48)}
 if(id==='sniper'){arc(0,0,.47);for(let j=0;j<4;j++){line(0,.32,0,.68);c.rotate(tau/4)}}
 if(id==='trifecta')line(0,-.61,.57,.38,-.57,.38,0,-.61)
 if(id==='reality-bomb')line(0,-.6,.5,0,0,.6,-.5,0,0,-.6)
 if(id==='tsar-bomb'){for(let i=0;i<3;i++){line(0,-.55,0,.55);c.rotate(tau/6)}}
 if(id==='gravity'){line(0,-.54,0,.48);line(-.35,.14,0,.5,.35,.14)}
 if(id==='charger'||id==='flash')line(.15,-.58,-.31,.04,.29,-.04,-.12,.58)
 if(id==='ying-yang'){c.beginPath();c.arc(0,0,.81,-tau/4,tau/4);c.arc(0,.405,.405,tau/4,-tau/4);c.arc(0,-.405,.405,tau/4,-tau/4,true);c.fill();for(const i of [-1,1]){c.fillStyle=i>0?ink:fg;c.beginPath();c.arc(0,i*.405,.12,0,tau);c.fill()}}
 if(id==='magnet'){arc(0,.12,.38,0,Math.PI);for(const i of [-1,1])line(i*.38,.12,i*.38,-.44)}
 if(id==='boomerang')line(-.36,-.5,.4,0,-.36,.5)
 if(id==='drill'){line(-.45,-.33,.45,-.33);line(-.29,0,.29,0);line(-.1,.33,.1,.33)}
 if(id==='sawblade'){arc(0,0,.38);for(let i=0;i<8;i++){line(0,.38,.16,.59);c.rotate(tau/8)}}
 if(id==='needle'||id==='piercer'){line(-.4,.4,.4,-.4);if(id==='piercer')line(.03,-.4,.4,-.4,.4,-.03)}
 if(id==='lazer')line(-.55,0,.55,0)
 if(id==='countdown'){arc(0,0,.48,-1.57,3.2);line(0,-.22,0,.04,.18,.2)}
 }else if(signs[id]){
 c.scale(.01,.01);c.font='bold '+(signs[id].length>1?95:128)+'px Arial';c.textAlign='center'
 const m=c.measureText(signs[id]);c.fillText(signs[id],0,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2,143)
 }
 c.restore()
}
