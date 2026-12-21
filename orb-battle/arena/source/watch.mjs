import {HZ,setup,step} from './fight.mjs'
import {roster} from './roster.mjs'
import {loadArt,paint} from './art.mjs'
import {haveTakes} from './hybrid.mjs'
import {warmVoice} from './voices.mjs'
import {sound,compress} from './audio.mjs'
const $=q=>document.querySelector(q),canvas=$('canvas'),ctx=canvas.getContext('2d'),dialog=$('dialog')
const everyone=Object.keys(roster).sort(),params=new URLSearchParams(location.search)
const view={plain:params.get('plain')==='1',light:params.get('light')==='1',banner:params.get('banner')!=='0',hybrid:haveTakes&&params.get('hybrid')!=='0'}
if(!haveTakes)$('#hybrid').style.display='none'
function appearance(){
 document.body.classList.toggle('light',view.light)
 for(const key of Object.keys(view))$('#'+key).setAttribute('aria-pressed',view[key])
}
appearance()
for(const key of Object.keys(view))$('#'+key).onclick=()=>{
 view[key]=!view[key];appearance()
 if(run){syncURL();paint(ctx,run,post,false,view)}
}
const fresh=()=>crypto.getRandomValues(new Uint32Array(1))[0]
const lookup=(key,fallback)=>everyone.find(n=>n.toLowerCase()===key?.toLowerCase())||fallback
let pair=[lookup(params.get('a'),'Dusk'),lookup(params.get('b'),'Zenith')]
let run,playing=false,post=0,carry=0,prev=performance.now(),ac,bus,enabled=true,voice=false,editing=0
const elite=everyone.filter(n=>roster[n].weapon)
let names,featured
const lineup=[
 ['Dusk','Zenith',24,'Moonfall'],
 ['Fold','Bloom',16,'Paper garden'],
 ['Drift','Anchor',2,'Stag vs ship'],
 ['Nova','Tilt',12,'Stars vs jackpot'],
 ['Toot','Arc',4,'Rainbow express'],
 ['Lance','Mason',35,'Joust the fortress'],
 ['Knuckle','Tether',32,'Gloves vs mace'],
 ['Brine','Fold',19,'Gold vs paper'],
 ['Pip','Zip',18,'Trapped orchard'],
 ['Flare','Vortex',30,'Solar storm'],
 ['Doodle','Ember',39,'Sketch vs fire'],
 ['Rift','Grove',2,'World split'],
 ['Crypt','Bang',41,'Grave march'],
 ['Mason','Butter',12,'Fortress'],
 ['Dune','Drift',18,'Sand and ice'],
 ['Knuckle','Brine',6,'Hook and net'],
 ['Doze','Toot',26,'Moonlight express'],
 ['Drift','Cinder',31,'Blizzard vs extinction'],
 ['Hiss','Buzz',23,'Fangs vs swarm'],
 ['Nimbus','Mist',14,'Thunder vs high tide'],
 ['Brine','Anchor',16,'Battle at sea'],
 ['Bobber','Flare',26,'Catch the sun'],
 ['Skitter','Fold',33,'Web vs paper'],
 ['Ember','Wisp',10,'Phoenix and bear'],
 ['Wisp','Pack',32,'Great bear vs feeding frenzy'],
 ['Pack','Ember',28,'Sharks vs phoenix'],
 ['Ember','Drift',6,'Fire and frost'],
 ['Hiss','Toad',23,'Fangs vs tongue'],
 ['Bang','Zip',25,'Keys vs teeth'],
 ['Skitter','Buzz',16,'Spider vs hive'],
 ['Pack','Halo',8,'Reef orbit'],
 ['Thorn','Mist',9,'Thorns vs tide'],
 ['Nimbus','Poles',26,'Thunder magnets'],
 ['Pip','Toad',3,'Orchard hop'],
 ['Lucky','Tilt',5,'Arcade duel'],
 ['Dune','Vortex',9,'Sand spiral'],
 ['Flare','Nova',16,'Binary stars'],
 ['Crash','Stack',21,'Ram the fortress'],
 ['Prism','Cinder',5,'Volcanic glass'],
 ['Bloom','Fold',19,'Paper roses'],
 ['Brine','Zenith',22,'Trident vs glaive'],
 ['Scope','Rift',21,'Deadeye'],
 ['Grove','Hiss',16,'Bamboo ambush'],
 ['Anchor','Skitter',23,'Hook vs web'],
 ['Pixel','Foil',28,'Parry the burst'],
 ['Brine','Ember',22,'Tide vs fire'],
 ['Lance','Nova',28,'Star joust'],
 ['Chime','Buzz',7,'Bells & bees'],
 ['Mist','Ember',24,'High tide'],
 ['Nova','Arc',4,'Starlight crossing'],
 ['Rift','Prism',19,'Broken light'],
 ['Thud','Toot',2,'Heavy rail'],
 ['Inky','Doodle',19,'Ink & pencil'],
 ['Cinder','Drift',6,'Fire & ice'],
 ['Foil','Pack',24,'Shark hunt'],
 ['Tether','Mason',12,'Demolition'],
 ['Ember','Mist',17,'Steam burst'],
 ['Skitter','Grove',23,'Spider forest'],
 ['Halo','Bobber',3,'Moon fishing'],
 ['Pip','Butter',10,'Apple pancakes'],
 ['Brine','Anchor',16,'Deep sea'],
 ['Chime','Buzz',26,'Bells & bees'],
 ['Nova','Arc',33,'Starlight crossing'],
 ['Fold','Bloom',33,'Paper garden'],
 ['Buzz','Toad',7,'Honey pond'],
 ['Doze','Butter',21,'Midnight breakfast'],
 ['Flush','Stack',34,'House of cards'],
 ['Halo','Thorn',23,'Moon trap'],
 ['Ember','Mist',34,'Steam bath'],
 ['Knuckle','Toot',36,'Train breaker'],
 ['Tether','Bang',6,'Piano & pendulums'],
 ['Zip','Pop',27,'Zipper & popcorn'],
 ['Atlas','Drift',11,'Columns of ice'],
 ['Spot','Blink',13,'Searchlight'],
 ['Solo','Pop',9,'Musical popcorn'],
 ['Flare','Drift',31,'Snowmelt'],
 ['Doodle','Skitter',3,'Web sketch'],
 ['Vortex','Skitter',17,'Spiral trap'],
 ['Tether','Filings',3,'Iron storm'],
 ['Loop','Solo',3,'Sound wave'],
 ['Poles','Cinder',24,'Meteor shower'],
 ['Chance','Grind',36,'Flip the die'],
 ['Mist','Ember',36,'Steam burst'],
 ['Patch','Rivet',17,'Cannon theft'],
 ['Null','Salvo',30,'Wormholes'],
 ['Coil','Fury',6,'Closing walls'],
 ['Halo','Bobber',37,'Moon theft'],
 ['Doorway','Salvo',24,'Return fire'],
 ['Puff','Salvo',16,'Bubble traps'],
 ['Drift','Ember',9,'Meltdown'],
 ['Nimbus','Spool',9,'Live wires']
]
const menu=$('#featured')
function rosterMode(full){
 names=full?everyone:elite
 $('#all').setAttribute('aria-pressed',full)
 $('#elite').setAttribute('aria-pressed',!full)
 featured=lineup.filter(([a,b])=>names.includes(a)&&names.includes(b))
 menu.replaceChildren(new Option('Featured battles…',''))
featured.forEach(([a,b,seed,title],j)=>menu.add(new Option(title+' · '+a+' vs '+b,String(j))))
}
function changeMode(full){
 if(full===(names===everyone))return
 rosterMode(full)
 if(!pair.every(n=>names.includes(n))){
  pair=pair.map((n,i)=>names.includes(n)?n:featured[0][i])
  if(pair[0]===pair[1])pair[1]=names.find(n=>n!==pair[0])
  reset(run.seed)
 }else{
  const current=run
 const warm=k=>{
  if(run!==current||k>=8)return
  warmVoice(pair[k%2],Math.floor(k/2))
  setTimeout(()=>warm(k+1),8)
 }
 setTimeout(()=>warm(0),0)
 menu.selectedIndex=1+featured.findIndex(([a,b,seed])=>pair[0]===a&&pair[1]===b&&run.seed===seed)
  refresh();syncURL()
 }
}
function syncURL(){
 if(!location.protocol.startsWith('http'))return
 const q=new URLSearchParams({a:pair[0],b:pair[1],seed:run.seed,pool:names===elite?'arsenal':'all'})
 for(const key of Object.keys(view))if(view[key]!==['hybrid','banner'].includes(key))q.set(key,Number(view[key]))
 history.replaceState(null,'','?'+q)
}
rosterMode(params.get('pool')==='all'||pair.some(n=>!roster[n].weapon))
$('#elite').onclick=()=>changeMode(false)
$('#all').onclick=()=>changeMode(true)
function showMatch(j){
 const [a,b,seed]=featured[j]
 pair=[a,b];reset(seed,true)
}
menu.onchange=()=>{if(menu.value!=='')showMatch(Number(menu.value))}
$('#next').onclick=()=>showMatch(menu.selectedIndex%featured.length)
const thumbnails=new Map()
function portrait(name){
 if(!thumbnails.has(name)){
  const icon=document.createElement('canvas');icon.width=icon.height=216
  let state=setup(name,'Maw',9);state.balls[0].angle=-.68
  state.balls[1].y=state.balls[0].y-140;state.n=23;state.balls[0].next=240
  paint(icon.getContext('2d'),state,0,true)
  thumbnails.set(name,icon.toDataURL())
 }
 return thumbnails.get(name)
}
let focusName='',sampleAC
function moveText(p){
 return p.detail+(p.weapon?' <b>'+p.weapon+' → '+p.ultimate+'</b>':'')
}
function inspect(name){
 focusName=name;const fighter=roster[name]
 $('#special').hidden=!fighter.weapon
 $('#inspect p').innerHTML='<strong style="color:'+fighter.c+'">'+name+' · '+fighter.rule+'</strong>'+moveText(fighter)
 const el=$('#roster [data-current]');if(el)el.removeAttribute('data-current')
 const item=$('#roster [data-name="'+name+'"]');if(item)item.setAttribute('data-current','')
}
function demo(ultimate=false){
 if(!focusName)return
 sampleAC?.close();sampleAC=new AudioContext();sampleAC.resume()
 const schedule=ultimate?[['ultimate',0],['unleash',44],['resolve',142]]:[['cast',0]]
 const start=sampleAC.currentTime+.035
 for(const [kind,n] of schedule){
  const pcm=sound({kind,n,hybrid:view.hybrid,name:focusName,x:450,value:1})
  const src=sampleAC.createBufferSource();src.buffer=sampleAC.createBuffer(2,pcm[0].length,48000)
  for(let i=0;i<2;i++)src.buffer.copyToChannel(pcm[i].map(compress),i)
  src.connect(sampleAC.destination);src.start(start+n/HZ)
 }
}
function startAudio(){
 if(!enabled)return
 if(!ac){ac=new AudioContext();bus=ac.createDynamicsCompressor();bus.threshold.value=-9;bus.ratio.value=10;bus.knee.value=5;bus.attack.value=.002;bus.release.value=.11;bus.connect(ac.destination)}
 ac.resume()
}
function play(e){
 if(!ac||!enabled)return
 const samples=sound({...e,hybrid:view.hybrid}),buf=ac.createBuffer(2,samples[0].length,48000)
 for(let i=0;i<2;i++)buf.copyToChannel(samples[i].map(compress),i)
 const src=ac.createBufferSource();src.buffer=buf;src.connect(bus);src.start()
}
function speak(){
 window.speechSynthesis?.cancel();let v=window.speechSynthesis?.getVoices().find(v=>v.localService&&v.lang.startsWith('en'))
 if(!v){voice=false;$('#voice').textContent='Voice unavailable';return}
 const phrase=new SpeechSynthesisUtterance(pair.join(' versus '));phrase.voice=v;phrase.rate=1.08;speechSynthesis.speak(phrase)
}
function refresh(){
 $('#go').textContent=playing?'Pause':post>=186?'Replay':run.n?'Resume':'Fight'
 $('#sound').textContent=enabled?'Sound on':'Sound off'
 $('#sound').setAttribute('aria-pressed',enabled)
 $('#voice').setAttribute('aria-pressed',voice)
 $('#status').textContent=post>=186?(run.winner<0?'Draw':pair[run.winner]+' wins')+' · '+(run.n/HZ).toFixed(1)+'s':playing?'Live simulation · 120 Hz':run.n?'Paused · '+(run.n/HZ).toFixed(1)+'s':names===elite?'54 fighters · No body damage · 60 charge unlocks an ultimate':'143 fighters · Pick either card to change fighters.'
}
function toggle(){
 if(post>=186)return reset(run.seed,true)
 playing=!playing;prev=performance.now()
 if(playing){startAudio();if(enabled&&voice&&!run.n)speak()}
 else{ac?.suspend();if(voice)window.speechSynthesis?.cancel()}
 refresh()
}
function reset(seed,start=false){
 if(ac){ac.close();ac=null}
 if(voice)window.speechSynthesis?.cancel()
 playing=false;post=carry=0;run=setup(...pair,seed>>>0)
 const current=run
 const warm=k=>{
  if(run!==current||k>=8)return
  warmVoice(pair[k%2],Math.floor(k/2))
  setTimeout(()=>warm(k+1),8)
 }
 setTimeout(()=>warm(0),0)
 menu.selectedIndex=1+featured.findIndex(([a,b,seed])=>pair[0]===a&&pair[1]===b&&run.seed===seed)
 $('#seed').value=run.seed
 syncURL()
 for(let i=0;i<2;i++){
  let el=$(i?'#right':'#left'),p=roster[pair[i]]
  el.style.setProperty('--team',p.c)
  el.innerHTML='<img alt="" src="'+portrait(p.name)+'"><span><small>Fighter 0'+(i+1)+'</small><strong>'+p.name+'</strong>'+p.rule+'</span><i>›</i>'
 }
 $('#moves').innerHTML=pair.map(n=>'<p><strong style="--team:'+roster[n].c+';color:'+roster[n].c+'">'+n+'</strong>'+moveText(roster[n])+'</p>').join('')
 canvas.setAttribute('aria-label',pair.join(' versus '))
 paint(ctx,run,0,false,view);refresh()
 if(start)toggle()
}
function advance(ms){
 if(!playing)return
 carry+=ms*HZ/1000
 const before=run.events.length
 while(carry>=1&&post<186){if(!run.done)step(run);else post++;carry--}
 if(ms<250)for(let e of run.events.slice(before))play(e)
 paint(ctx,run,post,false,view)
 if(post>=186){playing=false;refresh()}
}
function frame(t){
 let ms=Math.max(0,Math.min(65,t-prev));prev=t
 advance(ms);requestAnimationFrame(frame)
}
function search(){
 let term=$('#search').value.toLowerCase().replace(/[- ]/g,'')
 let found=names.filter(n=>{let p=roster[n];return [n,p.key,p.title,p.rule,p.detail,p.weapon,p.ultimate,p.style==='form'?'creature':p.weapon?'weapon':''].join(' ').toLowerCase().replace(/[- ]/g,'').includes(term)})
 $('#count').textContent=found.length+' / '+names.length
 $('#roster').innerHTML=found.map(n=>'<button style="--rim:'+roster[n].c+'" data-name="'+n+'"><img alt="" loading="lazy" src="'+portrait(n)+'">'+n+'<small>'+roster[n].rule+'</small></button>').join('')||'No fighters found.'
 $('#roster').scrollTop=0
 if(found.length)inspect(term?found[0]:pair[editing])
 $('#inspect').style.display=found.length?'flex':'none'
}
function choose(i){
 if(playing)toggle()
 editing=i;$('#title').textContent='Fighter 0'+(i+1);$('#search').value='';search();dialog.showModal();$('#search').focus()
}
function select(name){pair[editing]=name;dialog.close();reset(fresh())}
window.advanceTime=advance
window.render_game_to_text=()=>JSON.stringify({view,pool:names.length,ultimate:run.finale?.p.spec.ultimate,playing,seed:run.seed,tick:run.n,post,winner:pair[run.winner]||null,done:run.done,coordinates:'900 square from top left, y down',fighters:run.balls.map(p=>({name:p.name,x:p.x,y:p.y,hp:p.hp,weapon:p.spec.weapon,style:p.spec.style,power:p.power,ultimateSeconds:Math.max(0,p.readyAt-run.n)/HZ,ultimates:p.ultimates,rank:p.rank,casts:p.casts,banks:p.banks,stat:p.stat,counter:p.caption?.until>run.n?p.caption.title:null,moons:p.orbit.length})),attacks:run.shots.map(m=>[m.model||m.type,m.x,m.y]),zones:run.zones.map(z=>z.design||z.style||z.type),enabled,voice})
await loadArt(async svg=>{let img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await img.decode();return img})
$('#go').disabled=false
$('#left').onclick=()=>choose(0);$('#right').onclick=()=>choose(1)
$('#sample').onclick=()=>demo()
$('#special').onclick=()=>demo(true)
dialog.onclose=()=>{sampleAC?.close();sampleAC=null}
$('#roster').onpointerover=$('#roster').onfocusin=e=>{let name=e.target.closest('button')?.dataset.name;if(name&&name!==focusName)inspect(name)}
$('#search').oninput=search
$('#search').onkeydown=e=>{if(e.key==='Enter'&&$('#roster button'))select($('#roster button').dataset.name)}
$('#roster').onclick=e=>{let b=e.target.closest('button');if(b)select(b.dataset.name)}
$('#close').onclick=()=>dialog.close()
$('#go').onclick=canvas.onclick=toggle
$('#replay').onclick=()=>reset(run.seed,true)
$('#rematch').onclick=()=>reset(fresh(),true)
$('#mix').onclick=()=>{let first=names[fresh()%names.length],others=names.filter(n=>n!==first);pair=[first,others[fresh()%others.length]];reset(fresh(),true)}
$('form').onsubmit=e=>{e.preventDefault();reset(+$('#seed').value,true)}
$('#sound').onclick=()=>{enabled=!enabled;if(enabled&&playing)startAudio();if(!enabled){ac?.suspend();if(voice)window.speechSynthesis?.cancel()}refresh()}
$('#voice').onclick=()=>{voice=!voice;$('#voice').textContent=voice?'Voice on':'Voice off';if(!voice)window.speechSynthesis?.cancel();if(voice&&enabled)speak();refresh()}
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():canvas.requestFullscreen()
window.onkeydown=e=>{if(dialog.open||['INPUT','SELECT'].includes(e.target.tagName)||e.code==='Space'&&e.target.tagName==='BUTTON')return;if(e.code==='Space'){e.preventDefault();toggle()}if(e.repeat)return;if(e.code==='KeyF')$('#full').click();if(e.code==='KeyL')$('#light').click();if(e.code==='KeyU')$('#banner').click();if(e.code==='KeyE'&&haveTakes)$('#hybrid').click();if(e.code==='KeyP')$('#plain').click()}
window.speechSynthesis?.getVoices()
reset(params.has('seed')?Number(params.get('seed')):fresh());requestAnimationFrame(frame)
