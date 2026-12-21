import {mixTake} from './hybrid.mjs'
import {signature} from './voices.mjs'
import {rng,HZ} from './fight.mjs'
import {roster} from './roster.mjs'
const RATE=48000,turn=Math.PI*2
// Fundamental, transient pitch bend, air, inharmonic overtones, release, note spacing
const voices={
 steel:[812,.13,.34,1.1,.29,.054],bubble:[395,-.83,.04,.12,.22,.071],bell:[925,.006,.01,.56,.42,.048],
 drum:[137,1.67,1.12,.05,.2,.081],bass:[87,2.12,.84,.2,.32,.065],bite:[211,1.21,2.41,.22,.145,.047],
 wood:[422,1.4,.55,.36,.096,.063],zip:[693,-.96,.95,0,.18,.037],synth:[370,-.33,.02,.11,.19,.055],
 paper:[519,.51,2.35,.45,.083,.042],warp:[228,2.2,.27,.04,.4,.106],string:[437,.3,.1,.21,.3,.064],
 boom:[93,3.54,1.7,.16,.45,.096],chirp:[739,-.8,.16,.04,.18,.061],crack:[676,.2,1.5,.84,.119,.034],
 buzz:[145,-.56,1.54,.96,.229,.05],spark:[956,1.6,1.65,.63,.13,.076],pop:[223,3.3,1.3,.1,.102,.07],
 horn:[285,-.27,.14,.26,.32,.093],ice:[1175,.08,.32,.79,.35,.062],coin:[988,.05,.21,.85,.32,.048]
}
export function sound(e){
 const custom=signature(e)
 if(custom)return mixTake(e,custom)
 const spec=roster[e.name],{kind,n,i:id}=e,x=Math.max(0,Math.min(900,e.x)),rand=rng(n+spec.j*93)
 let [f,bend,noise,metal,d,gap]=voices[spec.tone]
 f*=2**((spec.j%7-3)/12)
 let length=kind==='ultimate'?1.23:kind==='finish'?1.48:kind==='cast'?Math.max(.54,spec.score.at(-1)[2]/1000+.44,spec.name==='Maw'?1.58:0):.46
 const L=new Float32Array(Math.ceil(length*RATE)),R=new Float32Array(L.length)
 function layer(f,d,amp,bend=0,noise=0,metal=0,delay=0,pan=(x-450)/760){
  const off=Math.round(delay*RATE),l=Math.sqrt(.5-pan*.5),r=Math.sqrt(.5+pan*.5)
  let low=0,prev=0
  for(let i=0;i<Math.min(d*RATE,L.length-off);i++){
   let t=i/RATE,q=t/d,phase=turn*f*(t+.023*bend*(1-Math.exp(-t/.023)))
   let z=rand()*2-1;low+=.32*(z-low)
   let tonal=Math.sin(phase)+.16*Math.sin(phase*2)+metal*(.58*Math.sin(2.73*phase)+.35*Math.sin(4.18*phase))
   let sample=amp*Math.min(1,i/32)*(1-q)**3*(tonal+noise*(low-prev)*Math.exp(-q*5))
   prev=low;L[i+off]+=sample*l;R[i+off]+=sample*r
  }
 }
 function air(d,vol){
  let a=0,b=0
  for(let i=0;i<d*RATE;i++){
   let q=i/(d*RATE),j=rand()*2-1
   a+=(j-a)*(.07+.37*q);b+=(j-b)*.04
   let v=(a-b)*Math.sin(q*Math.PI)**2*vol
   L[i]+=v*(1-q*.55);R[i]+=v*(.45+q*.55)
  }
 }
 // A band-limited noise bed with a separate transient for each electrical arc.
 function texture(mode,length,gain,offset=0){
  let start=Math.round(offset*RATE)
  let l=0,h=0,slow=0,gate=1
  for(let i=0;i<Math.min(L.length-start,length*RATE);i++){
   const q=i/(length*RATE),t=i/RATE,z=rand()*2-1
   l+=(z-l)*.064;h+=(z-h)*.59;slow+=(z-slow)*.009
   if(rand()<.00083)gate=1
   gate*=.995
   let v=0
   if(mode==='spark')v=(h-l)*(.19+.81*gate)+.11*Math.sin(turn*(880*t+42*q*q))*(1-q)**6
   if(mode==='fire')v=(slow*4+l*1.9)*(.8+.15*Math.sin(29*t))+(h-l)*.39*gate
   if(mode==='sand')v=(h-l)*.71+l*.5
   if(mode==='gear')v=l*(Math.sin(turn*60*t)>.17?1.7:.32)+.13*Math.sin(turn*(132*t+15*t*t))
   let m=v*gain*Math.min(1,t*450)*(1-q)**1.45
   L[i+start]+=m*(.75+(450-x)/1850);R[i+start]+=m*(.75-(450-x)/1850)
  }
 }
 // Scores use independent offsets, so the tail of a bell can ring across a drum hit.
 function note([voice,hz,ms],level=1,ratio=1){
  let freq=hz*ratio,t=ms/1000
  const strike=(seconds,gain,bend=0,air=0,over=0)=>layer(freq,seconds,gain*level,bend,air,over,t)
  switch(voice){
   case 's':strike(.31,.176,.035,.93,1.18);layer(freq*1.492,.198,.064*level,.015,.3,.37,t+.012);break
   case 'g':strike(.435,.17,.008,.022,.45);layer(freq*2.005,.312,.057*level,0,0,.1,t);break
   case 'b':strike(.16,.24,-.88,.042,.17);break
   case 'p':strike(.109,.29,2.58,2.05,.16);break
   case 'r':strike(.083,.245,.57,1.14,.52);break
   case 'f':strike(.097,.085,.16,5,.28);texture('sand',.115,.16*level,t);break
   case 'd':strike(.31,.4,1.93,1.13,.13);layer(freq*.72,.32,.1*level,.57,0,0,t+.027);break
   case 't':strike(.26,.206,-.38,.14,.22);layer(freq*2,.14,.095*level,.07,.23,0,t+.007);break
   case 'v':strike(.32,.19,-.44,.7,1);texture('gear',.29,.34*level,t);break
   case 'z':strike(.173,.14,-.99,.47);texture('sand',.15,.155*level,t);break
   case 'e':strike(.119,.125,2.4,1.82,.8);texture('spark',.245,.51*level,t);break
   case 'h':strike(.369,.203,-.14,.18,.31);layer(freq*1.006,.324,.085*level,0,0,.1,t+.013);break
   case 'u':strike(.231,.168,-.19,.018);layer(freq*1.5,.23,.075*level,-.16,0,.17,t+.021);break
   case 'w':strike(.412,.272,2.51,.13,.1);break
   default:throw Error(voice)
  }
 }
 if(spec.boss&&['ultimate','unleash','cast','molten','releaseBoss'].includes(kind)){
  const big=kind==='ultimate',release=kind==='unleash'||kind==='releaseBoss'
  if(e.name==='Oath'){
   for(const [j,h] of [132,264,396,667,909].entries())layer(h,big?1:.41,.14,.6,.18,.75,j*.022)
   if(release){air(.36,.48);layer(56,.44,.45,4,.28)}
  }else if(e.name==='Rime'){
   for(let i=0;i<(big?9:5);i++)layer(740*2**(i/7),.28,.114,-.2,.09,.4,.041*i,i%2?.6:-.6)
   if(release)layer(356,.42,.24,-.72,.32,.1)
  }else if(e.name==='Sol'){
   texture('fire',.45,.35)
   for(let j=0;j<4;j++)layer(77+j*11,big?.87:.33,.131,2,.77,.36,.06*j)
  }else if(e.name==='Loom'){
   for(let j=0;j<6;j++)layer(196*2**(j/5),.24,.16,-.37,.04,.31,j*.053,Math.sin(j*3))
  }else{
   for(let j=0;j<3;j++)layer(85*1.5**j,big?1:.38,.182,.63,.39,.16,.064*j)
   if(release)air(.28,.42)
  }
  return mixTake(e,[L,R])
 }
 switch(kind){
 case 'launch':{
  const gun=['Rivet','Scope','Pixel'].includes(e.name)
  if(gun){
   const pitch={Scope:72,Rivet:114,Pixel:410}[e.name]
   layer(pitch,.19,.29,3.8,e.name==='Pixel'?.04:.73,.16)
   layer(pitch*4,.09,.11,.7,.14,.42,.047)
  }else{air(.16,.26);note([spec.score[0][0],spec.score[0][1],0],.68,1.55)}
  break}
 case 'swing':
  air(.21,.32);layer(f*.84,.21,.16,1.64,.12,.45);layer(f*2,.19,.08,.56,.13,.31,.054);break
 case 'upgrade':
  note(spec.score[0],.66,e.value===1?1.24:1.5);layer(e.value===1?659:988,.27,.095,.018,.02,.11,.063);break
 case 'ultimate':
  for(let j=0;j<3;j++)layer([330,494,659][j],.18,.092,-.14,.01,.2,j*.074)
  air(.39,.38);layer(69,.46,.22,-.6,.13,.19)
  spec.score.slice(0,4).forEach(([m,k],j)=>note([m,k,j*72],.73,1+j*.18))
  break
 case 'unleash':
  layer(54,.41,.27,3.9,.03,.07);note(spec.score.at(-1),.8,.74);layer(92,.38,.32,3,.42,.28);air(.21,.39);break
 case 'resolve':
  layer(57,.41,.45,2.6,.64,.29);layer(f,.31,.15,bend,noise,metal,.035);break
 case 'hoof':
  layer(105,.109,.21,1.8,.66,.16);layer(191,.068,.13,.7,.56,.1,.056)
  layer(1046*2**(e.value/12),.26,.064,0,.01,.12,.025);break
 case 'solar':texture('fire',.35,.52);layer(378,.36,.2,1.3,.16,.1);break
 case 'lunar':layer(659,.44,.13,.02,.01,.09);layer(987,.38,.071,.001,.01,.03,.04);break
 case 'beat':{
  const j=e.value,t=e.instrument
  const key=261.63*2**([0,2,4,7,9,12,14,16,19,21,24,26,28][j%13]/12)
  if(t==='Chime'||t==='Penny'){layer(key*2,.32,.085,.02);layer(key*4.08,.16,.032,0)}
  else if(t==='Flush'||t==='Stack')note(['d',170+j*21,0],.55)
  else if(t==='Fold')note(['r',490+51*j,0],.42)
  else if(t==='Bang'||t==='Solo'){
   layer(key,.39,.134,.021,.14,.04);layer(key*2.002,.26,.063,0,.04,.14,.008)
   if(t==='Bang')layer(key/2,.4,.065,.08,.2,.23)
  }else if(t==='Toot'){
   layer(126,.124,.16,1.5,2.19,.82);layer(209,.094,.089,1,.33,.6,.042)
   if(!j){layer(522,.42,.112,-.21);layer(656,.38,.083,-.23)}
  }else if(t==='Zip')note(['r',682+j*81,0],.72)
  else if(t==='Pop'||t==='Skip')note(['b',key*1.24,0],.78)
  else if(t==='Thud'||t==='Atlas')note(['d',105-j*5,0],.65)
  else {texture('fire',.21,.32);layer(97,.2,.15,2,.66)}
  break
 }
 case 'counter':{
  const pitch=1+(spec.j%6)*.045
  if(e.mode==='arc'){texture('spark',.23,.56);layer(93,.26,.25,1.4,.4,.7);layer(746,.24,.13,-.54,.3,.4,.065)}
  else if(e.mode==='turn'){layer(370*pitch,.19,.23,-.84,.11,.23);layer(740*pitch,.26,.18,-.55,.06,.24,.061);layer(1109*pitch,.19,.09,0,0,.12,.12)}
  else if(e.mode==='steam'){air(.38,.72);layer(154,.31,.28,2,.62,.14)}
  else{layer(112,.21,.27,3,2,.38);layer(1327*pitch,.21,.106,.31,.29,.84,.021);layer(788,.19,.096,.11,.33,.95,.05)}
  break
 }
 case 'pulse':note(['b',220+e.value*54,0]);note(['g',440*2**((e.value%4)*.25),32],.7);break
 case 'wind':note(spec.score[0],.68,1+.095*e.value);break
 case 'slam':note(['d',74,0]);note(['s',590,42],.69);texture('fire',.245,.43);break
 case 'split':note(['b',425,0]);note(spec.score.at(-1).slice(0,2).concat(58),.73,1.19);break
 case 'rattle':if(e.name==='Stitch'){note(['t',587+e.value*74,0],.91);break}if(e.name==='Coil'||e.name==='Grind'){spec.score.forEach(c=>note(c,.77));break}note([spec.score[0][0],spec.score[0][1],0],.74,1+Math.min(7,e.value)*.077);break
 case 'sting':note(['s',1175,0]);note(['g',880,39]);break
 case 'clack':layer(628,.047,.116,.56,.17,.24);layer(226,.067,.114,.73);break
 case 'bank':{
  const gain=spec.weapon?.52:1
  layer(id?392:294,.076,.108*gain,.29,.43,.12);layer(146,.084,.074*gain,.9);break
 }
 case 'hit':{
  // A short wood transient over a round bass drop. Damage controls weight,
  // and the owner's last note supplies the quieter material tail.
  const weight=Math.min(1,e.value/16)
  const [voice,hz]=spec.score.at(-1)
  layer(1540,.029,.048+weight*.066,.5,.77,.06)
  layer(242,.058,.10+weight*.135,.95,.32,.15,.004)
  layer(108-31*weight,.117+.092*weight,.125+.26*weight,1.75,.065,.02,.007)
  note([voice,hz,28],.15+weight*.17,.84)
  break}
 case 'cast':{
  const pitch=spec.name==='Dusk'&&e.value%2?1.5:1
  spec.score.forEach((cue,j)=>note(cue,(j===0?1:.84)*Math.min(1,1.75/Math.sqrt(spec.score.length)),pitch))
  if(spec.tone==='boom')texture('fire',.39,.29)
  if(['zip','warp','paper','boom','buzz'].includes(spec.tone))air(.22,.25)
  if(spec.name==='Maw'||spec.name==='Twirl'||spec.name==='Vortex'){
   let low=0
   for(let j=0;j<L.length;j++){
    let t=j/RATE,q=j/L.length
    low+=.059*(rand()*2-1-low)
    let v=(Math.sin(turn*(134*t-24*t*t))*.151+low*.4)*Math.sin(Math.PI*q)**1.4
    L[j]+=v*(.87+.13*Math.sin(t*8));R[j]+=v*(.87-.13*Math.sin(t*8))
   }
  }
  break}
 case 'release':{
  let [material,pitch]=spec.score[0]
  note([material,pitch,0],.35,1.32)
  }
  if(spec.tone==='spark'){texture('spark',.43,.71);layer(80,.362,.469,2.1,1.1,.05)}
  else{layer(f*.69,.213,.187,.35,noise,metal);air(.115,.179)}
  break
 case 'shot':note([spec.score[0][0],spec.score[0][1]*1.52,0],.83);layer(272,.1,.163,1.64,.51,.12);break
 case 'heal':layer(740,.26,.15,-.2);layer(988,.28,.14,0,0,.21,.078);break
 case 'moon':note(spec.score[1],.54,1+e.value*.072);layer(552*2**(e.value/8),.27,.22,-.29,.1,.36);break
 case 'eat':layer(132,.26,.39,5,.13);layer(345,.24,.18,-.93,0,.14,.059);break
 case 'block':layer(532,.36,.23,.1,.76,1.3);layer(148,.17,.26,1.3,.9);break
 case 'cut':if(e.name==='Foil')note(spec.score[1],.47);air(.08,.27);layer(784*2**(Math.min(e.value,7)/7),.32,.2,.04,.63,1.1);break
 case 'finish':layer(71,.61,.62,3.4,.85,.4,.042,0)
 ;[392,494,587,784,988].forEach((v,j)=>{layer(v,.63,.24,.04,.11,.3,.27+.085*j,0);layer(v/4,.44,.28,.14,.13,0,.27+.085*j,0)});break
 }
 return mixTake(e,[L,R])
}
export const compress=x=>.62*Math.tanh(x*1.68)
export function track(events,count,hybrid=true){
 const out=new Float32Array(count*1600)
 for(const e of events){
  let o=Math.round(e.n/HZ*RATE)*2,[l,r]=sound({...e,hybrid})
  for(let i=0;i<l.length&&o+2*i<out.length;i++){out[o+i*2]+=l[i];out[o+i*2+1]+=r[i]}
 }
 return out.map(compress)
}
