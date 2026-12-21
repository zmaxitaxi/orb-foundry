import {bosses} from './bosses.mjs'
import {series,tick,drawSeries} from './series.mjs'
import {movie} from './movie.mjs'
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
 if(run){syncURL();drawSeries(ctx,match,post,view)}
}
const fresh=()=>crypto.getRandomValues(new Uint32Array(1))[0]
const lookup=(key,fallback)=>everyone.find(n=>n.toLowerCase()===key?.toLowerCase())||fallback
let pair=[lookup(params.get('a'),'Dusk'),lookup(params.get('b'),'Zenith')]
let run,playing=false,post=0,carry=0,prev=performance.now(),ac,bus,enabled=true,voice=false,editing=0
const elite=everyone.filter(n=>roster[n].weapon)
let names,featured
let mode=['relay','long'].includes(params.get('mode'))?params.get('mode'):'duel'
// Earlier links with reserves always described a relay.
let together=params.has('format')?params.get('format')==='teams':!(mode==='long'&&(params.has('q0')||params.has('q1')))
const simultaneous=()=>mode==='long'&&together
let match,exportJob,slotIndex=0,focusName='',sampleAC
const health=(name,v)=>name==='Rime'?1:Math.max(1,Math.min(9999,Math.round(+v||roster[name].health||100)))
const radius=(name,v)=>Math.min(144,Math.max(26,Math.round(+v||roster[name].radius||54)))
const allowed=n=>everyone.includes(n)||mode==='long'&&bosses.includes(n)
const entry=(name,hp,r)=>({name,hp:health(name,hp),radius:radius(name,r)})
pair=pair.map((n,i)=>allowed(params.get(i?'b':'a'))?params.get(i?'b':'a'):n)
const hp=pair.map((n,i)=>health(n,params.get('hp'+i))),sizes=pair.map((n,i)=>radius(n,params.get('r'+i)))
const queues=[0,1].map(i=>(params.get('q'+i)||'').split(',').slice(0,11).map(item=>item.split('.')).filter(([n])=>allowed(n)).map(v=>entry(...v)))
if(['60','120'].includes(params.get('size')))$('#size').value=params.get('size')
const team=i=>[entry(pair[i],hp[i],sizes[i]),...mode==='duel'?[]:queues[i]]
function settings(seed){
 return {together:simultaneous(),wide:mode==='long',seed,inset:mode==='long'?+$('#size').value:0,teams:[team(0),team(1)]}
}
function put(i,j,v){
 if(j)queues[i][j-1]=v
 else {pair[i]=v.name;hp[i]=v.hp;sizes[i]=v.radius}
}
function setMode(next){
 mode=next
 if(next!=='long')for(let i of [0,1]){
  if(bosses.includes(pair[i]))put(i,0,entry(i?'Zenith':'Dusk'))
  queues[i]=queues[i].filter(e=>!bosses.includes(e.name))
 }
 reset(match.config.seed)
}
function inspect(i,j){
 if(playing)toggle()
 editing=i;slotIndex=j
 const v=team(i)[j],f=roster[v.name]
 focusName=v.name
 $('#avatar').src=portrait(v.name)
 $('#title').textContent=v.name
 $('#rule').textContent=f.rule
 $('#slot').textContent='TEAM 0'+(i+1)+'  /  '+(simultaneous()?'FIGHTER '+(j+1):j?'RESERVE '+j:'STARTER')
 $('#detail').textContent=f.detail+(f.ultimate?' Ultimate · '+f.ultimate+'.':'')
 $('#hp').value=v.hp;$('#radius').value=v.radius
 $('#hp').disabled=v.name==='Rime'
 $('#sample').hidden=v.name==='Oath'
 $('#special').hidden=!f.ultimate
 $('#promote').hidden=!j;$('#remove').hidden=!j&&!queues[i].length||mode==='duel'
 dialog.showModal()
}
$('#editor').onsubmit=e=>{
 e.preventDefault();put(editing,slotIndex,entry(focusName,$('#hp').value,$('#radius').value))
 dialog.close();reset(match.config.seed)
}
$('#promote').onclick=()=>{
 const list=team(editing)
 put(editing,slotIndex,list[slotIndex-1]);put(editing,slotIndex-1,list[slotIndex])
 dialog.close();reset(match.config.seed)
}
$('#remove').onclick=()=>{
 if(slotIndex)queues[editing].splice(slotIndex-1,1)
 else put(editing,0,queues[editing].shift())
 dialog.close();reset(match.config.seed)
}
$('#replace').onclick=e=>{e.stopPropagation();dialog.close();closePops();openPicker(editing,slotIndex)}
function openPicker(i,j){
 if(playing)toggle()
 const d=$('#team'+i+' details')
 d.dataset.slot=j
 d.open=true
 const room=innerHeight-d.getBoundingClientRect().bottom-28
 d.querySelector('.list').style.maxHeight=innerWidth>950?Math.max(138,Math.min(innerHeight*.42,room-96))+'px':'42vh'
 const search=d.querySelector('input')
 search.value=''
 search.oninput()
 search.focus({preventScroll:true})
}
function closePops(except){
 for(const d of document.querySelectorAll('details[open]'))if(d!==except)d.open=false
}
document.addEventListener('click',e=>closePops(e.target.closest('details')))
document.addEventListener('keydown',e=>{if(e.key==='Escape')closePops()})
function studio(){
 document.body.classList.toggle('wide',mode==='long')
 for(const id of ['duel','relay','long'])$('#'+id).setAttribute('aria-pressed',mode===id)
 $('#format').hidden=mode!=='long'
 $('#together').setAttribute('aria-pressed',together)
 $('#sequential').setAttribute('aria-pressed',!together)
 $('#fill').hidden=!together||queues.some(q=>q.length>1)||queues.every(q=>q.length)
 $('#raid').hidden=$('#size').hidden=mode!=='long'
 for(const i of [0,1]){
  const el=$('#team'+i),list=team(i)
  el.innerHTML=`<h2><span>Team 0${i+1}</span><small>${list.length} orb${list.length>1?'s':''}</small></h2>
   <details><summary>${list[0].name}</summary>
   <div class="pop"><div class="row"><input type="search" aria-label="Search team ${i+1}" placeholder="Search fighters or abilities"><button aria-label="Close picker">×</button></div><div class="list"></div></div></details>
   <div class="lineup">${list.map(({name,hp,radius},j)=>`<button id="${j?'slot'+i+'-'+j:i?'right':'left'}" class="orb ${(simultaneous()?list.length>2:j)?'reserve':''}" style="--orb:${roster[name].c}" title="View ability and edit ${name}" data-slot="${j}"><img alt="" src="${portrait(name)}"><strong>${name}</strong><small>${hp} HP · ${radius} px</small><em>⋯</em></button>`).join('')}</div>
   ${mode!=='duel'&&list.length<12?'<button class="add">＋ Add orb</button>':''}`
  const picker=el.querySelector('details'),input=el.querySelector('input'),grid=el.querySelector('.list')
  picker.querySelector('summary').onclick=e=>{
   e.preventDefault()
   if(picker.open)picker.open=false
   else openPicker(i,0)
  }
  picker.querySelector('.row button').onclick=()=>picker.open=false
  input.oninput=()=>{
   const q=input.value.toLowerCase().replace(/[- ]/g,'')
   const pool=mode==='long'?[...bosses,...names]:names
   grid.innerHTML=pool.filter(n=>[n,roster[n].rule,roster[n].ultimate,roster[n].detail,roster[n].weapon,roster[n].boss?'boss':roster[n].style==='form'?'creature':roster[n].weapon?'weapon':'',roster[n].key,roster[n].title].join(' ').toLowerCase().replace(/[- ]/g,'').includes(q)).map(n=>`<button data-name="${n}" title="${roster[n].rule}"><img alt="" src="${portrait(n)}">${n}</button>`).join('')||'No matches'
   grid.scrollTop=0
  }
  input.onkeydown=e=>{if(e.key==='Enter')grid.querySelector('button')?.click()}
  grid.onclick=e=>{
   const n=e.target.closest('button')?.dataset.name
   if(!n)return
   put(i,+picker.dataset.slot,entry(n));reset(match.config.seed)
  }
  for(const b of el.querySelectorAll('.orb'))b.onclick=()=>inspect(i,+b.dataset.slot)
  const add=el.querySelector('.add')
  if(add)add.onclick=e=>{e.stopPropagation();closePops();openPicker(i,list.length)}
 }
}
for(const id of ['duel','relay','long'])$('#'+id).onclick=()=>setMode(id)
$('#together').onclick=()=>{together=true;reset(match.config.seed)}
$('#sequential').onclick=()=>{together=false;reset(match.config.seed)}
$('#fill').onclick=()=>{
 for(const i of [0,1])if(!queues[i].length){
  const n=['Foil','Ember','Arc','Halo','Drift'].find(name=>!pair.includes(name)&&!queues.flat().some(v=>v.name===name))
  queues[i].push(entry(n))
 }
 reset(match.config.seed)
}
$('#size').onchange=()=>reset(match.config.seed)
const raids=[
 ['Lance','Anchor','Foil','Dusk','Drift'],
 ['Ember','Nova','Vortex','Toot','Zip'],
 ['Brine','Mist','Arc','Pip','Knuckle'],
 ['Doodle','Mason','Tilt','Fold','Zenith'],
 ['Tether','Flare','Halo','Thorn','Pack']
]
bosses.forEach((n,i)=>$('#raid').add(new Option(n+' vs five · '+roster[n].ultimate,i)))
$('#raid').onchange=()=>{
 if(!$('#raid').value)return
 const i=+$('#raid').value
 pair=[bosses[i],raids[i][0]];hp[0]=health(pair[0]);hp[1]=100
 queues[0]=[];queues[1]=raids[i].slice(1).map(name=>entry(name))
 sizes[0]=radius(pair[0]);sizes[1]=54;$('#settings').open=false;$('#raid').value=''
 reset(101+i)
}
$('#skip').onclick=()=>{
 if(playing)toggle()
 while(!match.over)tick(match)
 run=match.s;post=186;drawSeries(ctx,match,post,view);refresh()
}
$('#cancel').onclick=()=>exportJob?.abort()
$('#download').onclick=async()=>{
 const job=exportJob=new AbortController(),btn=$('#download'),m=match
 btn.disabled=true;$('#cancel').hidden=false
 try{
  const blob=await movie(m,{...view},v=>btn.textContent='Rendering '+v+'%',job.signal)
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob);a.download=m.config.teams.map(q=>m.s.squads?q.map(v=>v.name).join('-'):q[0].name).join('-vs-')+'-'+m.config.seed+'.mp4'
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  $('#message').textContent='MP4 ready · '+(blob.size/1e6).toFixed(1)+' MB'
 }catch(e){$('#message').textContent=e.message}
 finally{btn.disabled=false;btn.textContent='Download MP4';$('#cancel').hidden=true;exportJob=null;refresh()}
}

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
 if(!full)for(const q of queues)for(let j=q.length-1;j>=0;j--)if(!elite.includes(q[j].name)&&!bosses.includes(q[j].name))q.splice(j,1)
 if(!pair.every(n=>names.includes(n)||bosses.includes(n))){
  pair=pair.map((n,i)=>names.includes(n)||bosses.includes(n)?n:featured[0][i])
  if(pair[0]===pair[1])pair[1]=names.find(n=>n!==pair[0])
  reset(match.config.seed)
 }else{
  reset(match.config.seed)
 }
}
function syncURL(){
 if(!location.protocol.startsWith('http'))return
 const q=new URLSearchParams({a:pair[0],b:pair[1],seed:match.config.seed,pool:names===elite?'arsenal':'all'})
 for(const key of Object.keys(view))if(view[key]!==['hybrid','banner'].includes(key))q.set(key,Number(view[key]))
 if(mode!=='duel')q.set('mode',mode)
 if(mode==='long')q.set('format',together?'teams':'relay')
 if(mode==='long')q.set('size',$('#size').value)
 for(const i of [0,1]){
  if(sizes[i]!==radius(pair[i]))q.set('r'+i,sizes[i])
  if(hp[i]!==100||roster[pair[i]].boss)q.set('hp'+i,hp[i])
  if(mode!=='duel'&&queues[i].length)q.set('q'+i,queues[i].map(e=>e.name+'.'+e.hp+(e.radius!==radius(e.name)?'.'+e.radius:'')).join(','))
 }
 history.replaceState(null,'','?'+q)
}
rosterMode(params.get('pool')==='all'||pair.some(n=>!roster[n].weapon&&!roster[n].boss)||queues.flat().some(e=>!roster[e.name].weapon&&!roster[e.name].boss))
$('#elite').onclick=()=>changeMode(false)
$('#all').onclick=()=>changeMode(true)
function showMatch(j){
 const [a,b,seed]=featured[j]
 pair=[a,b];hp.fill(100);sizes.fill(54);reset(seed,true)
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
function demo(ultimate=false){
 if(!focusName)return
 sampleAC?.close();sampleAC=new AudioContext();sampleAC.resume()
 const schedule=ultimate?[['ultimate',0],[bosses.includes(focusName)?'releaseBoss':'unleash',bosses.includes(focusName)?92:44],['resolve',142]]:[['cast',0]]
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
 const phrase=new SpeechSynthesisUtterance(match.config.teams.map(t=>t.map(p=>p.name).join(' and ')).join(' versus '));phrase.voice=v;phrase.rate=1.08;speechSynthesis.speak(phrase)
}
function refresh(){
 const label=playing?'Pause':post>=186?'Replay':match.tick?'Resume':'Play'
 $('#go').setAttribute('aria-label',label)
 $('#go').title=label
 $('#go').classList.toggle('running',playing)
 $('#go').hidden=post>=186
 $('#sound').textContent=enabled?'Sound on':'Sound off'
 $('#sound').setAttribute('aria-pressed',enabled)
 $('#voice').setAttribute('aria-pressed',voice)
 $('#skip').hidden=match.over
 $('#download').hidden=!match.over&&!exportJob
 const elapsed=(match.tick/HZ).toFixed(1)+'s'
 $('#status').textContent=post>=186?(run.winner<0?'Draw':(run.squads||match.round>1?'Team '+(run.winner+1):run.balls[run.winner].name)+' wins')+' · '+elapsed:playing?(run.squads?'Live team battle':'Live simulation · Round '+match.round):match.tick?'Paused · '+elapsed:'Ready · '+(mode==='long'?'Landscape':'Shorts')+' · Seed '+match.config.seed
}
function toggle(){
 closePops()
 if(post>=186)return reset(match.config.seed,true)
 playing=!playing;prev=performance.now()
 if(playing){startAudio();if(enabled&&voice&&!run.n)speak()}
 else{ac?.suspend();if(voice)window.speechSynthesis?.cancel()}
 refresh()
}
function reset(seed,start=false){
 if(ac){ac.close();ac=null}
 if(voice)window.speechSynthesis?.cancel()
 playing=false;post=carry=0;match=series(settings(seed>>>0));run=match.s
 canvas.width=match.config.wide?1920:1080;canvas.height=match.config.wide?1080:1920
 $('#message').textContent=run.squads&&run.balls.some(p=>p.r!==match.config.teams[p.team][p.slot].radius)?'Fighters scaled to fit the starting formation.':''
 studio()
 const current=run
 const warm=k=>{
  if(run!==current||k>=8)return
  warmVoice(pair[k%2],Math.floor(k/2))
  setTimeout(()=>warm(k+1),8)
 }
 setTimeout(()=>warm(0),0)
 menu.selectedIndex=1+featured.findIndex(([a,b,seed])=>pair[0]===a&&pair[1]===b&&match.config.seed===seed)
 $('#seed').value=match.config.seed
 syncURL()
 canvas.setAttribute('aria-label',match.config.teams.map(t=>t.map(p=>p.name).join(' and ')).join(' versus '))
 drawSeries(ctx,match,0,view);refresh()
 if(start)toggle()
}
function advance(ms){
 if(!playing)return
 carry+=ms*HZ/1000
 const before=match.events.length
 while(carry>=1&&post<186){if(!match.over)tick(match);else post++;carry--}
 if(run!==match.s||match.over&&$('#download').hidden){run=match.s;refresh()}
 if(ms<250)for(let e of match.events.slice(before))play(e)
 drawSeries(ctx,match,post,view)
 if(post>=186){playing=false;refresh()}
}
function frame(t){
 let ms=Math.max(0,Math.min(65,t-prev));prev=t
 advance(ms);requestAnimationFrame(frame)
}
window.advanceTime=advance
window.render_game_to_text=()=>JSON.stringify({view,pool:names.length,ultimate:run.finale?.p.spec.ultimate||run.balls.find(p=>p.spell?.ultimate)?.spec.ultimate,playing,seed:match.config.seed,tick:run.n,post,together:match.config.together,winner:run.squads&&run.winner>=0&&run.done?"Team "+(run.winner+1):run.balls[run.winner]?.name||null,done:match.over,round:match.round,mode,upNext:run.upNext,elapsed:match.tick,coordinates:'900 square from top left, y down',fighters:run.balls.map(p=>({team:p.team,slot:p.slot,name:p.name,x:p.x,y:p.y,radius:p.r,hp:p.hp,weapon:p.spec.weapon,style:p.spec.style,power:p.power,ultimateSeconds:Math.max(0,p.readyAt-run.n)/HZ,ultimates:p.ultimates,rank:p.rank,casts:p.casts,banks:p.banks,stat:p.stat,counter:p.caption?.until>run.n?p.caption.title:null,moons:p.orbit.length})),attacks:run.shots.map(m=>[m.model||m.type,m.x,m.y]),zones:run.zones.map(z=>z.design||z.style||z.type),enabled,voice})
await loadArt(async svg=>{let img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await img.decode();return img})
$('#go').disabled=false

$('#sample').onclick=()=>demo()
$('#special').onclick=()=>demo(true)
dialog.onclose=()=>{sampleAC?.close();sampleAC=null}
$('#close').onclick=()=>dialog.close()
$('#go').onclick=toggle
canvas.onclick=e=>{
 if(!match.tick&&!playing&&!document.fullscreenElement){
  const rect=canvas.getBoundingClientRect(),wide=match.config.wide
  const scale=wide?916/1032:1
  const x=((e.clientX-rect.left)*canvas.width/rect.width-(wide?444:90))*scale-(wide?8:0)
  const y=((e.clientY-rect.top)*canvas.height/rect.height-(wide?24:478))*scale-(wide?8:0)
  const p=run.balls.find(v=>Math.hypot(v.x-x,v.y-y)<=v.r+10)
  if(p)return inspect(p.team,p.slot)
 }
 toggle()
}
$('#replay').onclick=()=>reset(match.config.seed,true)
$('#rematch').onclick=()=>reset(fresh(),true)
$('#mix').onclick=()=>{let first=names[fresh()%names.length],others=names.filter(n=>n!==first);hp.fill(100);sizes.fill(54);pair=[first,others[fresh()%others.length]];reset(fresh(),true)}
$('form').onsubmit=e=>{e.preventDefault();reset(+$('#seed').value,true)}
$('#sound').onclick=()=>{enabled=!enabled;if(enabled&&playing)startAudio();if(!enabled){ac?.suspend();if(voice)window.speechSynthesis?.cancel()}refresh()}
$('#voice').onclick=()=>{voice=!voice;$('#voice').textContent=voice?'Voice on':'Voice off';if(!voice)window.speechSynthesis?.cancel();if(voice&&enabled)speak();refresh()}
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():canvas.requestFullscreen()
window.onkeydown=e=>{if(dialog.open||['INPUT','SELECT'].includes(e.target.tagName)||e.code==='Space'&&e.target.tagName==='BUTTON')return;if(e.code==='Space'){e.preventDefault();toggle()}if(e.repeat)return;if(e.code==='KeyF')$('#full').click();if(e.code==='KeyL')$('#light').click();if(e.code==='KeyU')$('#banner').click();if(e.code==='KeyE'&&haveTakes)$('#hybrid').click();if(e.code==='KeyP')$('#plain').click()}
window.speechSynthesis?.getVoices()
reset(params.has('seed')?Number(params.get('seed')):fresh());requestAnimationFrame(frame)
