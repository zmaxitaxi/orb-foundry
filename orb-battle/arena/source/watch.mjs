import {displayName} from './display-names.mjs'
import {community} from './community.mjs'
import {savedRuns} from './saved.mjs?v=144'
import {crossover} from './crossover.mjs'
import {createPicker} from './picker.mjs'
import {backdrop} from './scenery.mjs?v=131'
import {sortable} from './order.mjs'
import {scalingChart} from './analysis.mjs'
import {speedway} from './speedway.mjs?v=131'
import {installRace} from './racestudio.mjs?v=138'
import {lore,idleAnimation} from './lore.mjs?v=121'
import {titleScene} from './home.mjs?v=132'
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
const shelf=savedRuns()
const raceParams=new URLSearchParams(location.search)
const everyone=Object.keys(roster).sort(),params=raceParams.get('mode')==='race'&&history.state?.battleQuery
 ?new URLSearchParams(history.state.battleQuery):raceParams
const freshDuel=!params.has('plain')&&!params.has('light')&&!params.has('a')&&!params.has('b')&&!params.has('q0')
const view={plain:freshDuel||params.get('plain')==='1',light:freshDuel||params.get('light')==='1',banner:params.get('banner')!=='0',hybrid:haveTakes&&params.get('hybrid')!=='0'}
const presentation=()=>({...view,displayName,broadcast:view.plain&&view.light&&mode==='duel'})
if(!haveTakes)$('#hybrid').style.display='none'
// Setup shortcuts and Settings share a single set of handlers.
const quickControls=document.querySelectorAll('#battleQuick [data-control]')
for(const button of quickControls)button.onclick=()=>$('#'+button.dataset.control).click()
function syncQuick(){
 for(const button of quickControls){
  const target=$('#'+button.dataset.control)
  button.setAttribute('aria-pressed',target.getAttribute('aria-pressed')||'false')
 }
}
function appearance(){
 document.body.classList.toggle('light',view.light)
 for(const key of Object.keys(view))$('#'+key).setAttribute('aria-pressed',view[key])
 syncQuick()
}
appearance()
for(const key of Object.keys(view))$('#'+key).onclick=()=>{
 view[key]=!view[key];appearance()
 if(run){syncURL();drawSeries(ctx,match,post,presentation());previewBattle()}
}
const fresh=()=>crypto.getRandomValues(new Uint32Array(1))[0]
const lookup=(key,fallback)=>everyone.find(n=>n.toLowerCase()===key?.toLowerCase())||everyone.find(n=>displayName(n).toLowerCase()===key?.toLowerCase())||fallback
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
 return {relay:mode==='relay'||mode==='long'&&!together,together:simultaneous(),wide:mode==='long',seed,inset:mode==='long'?+$('#size').value:0,teams:[team(0),team(1)]}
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
 $('#title').textContent=displayName(v.name)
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
 dialog.close();updateMatch()
}
$('#promote').onclick=()=>{
 const list=team(editing)
 put(editing,slotIndex,list[slotIndex-1]);put(editing,slotIndex-1,list[slotIndex])
 dialog.close();updateMatch()
}
$('#remove').onclick=()=>{
 if(slotIndex)queues[editing].splice(slotIndex-1,1)
 else put(editing,0,queues[editing].shift())
 dialog.close();updateMatch()
}
$('#replace').onclick=e=>{e.stopPropagation();dialog.close();openPicker(editing,slotIndex)}
const picker=$('#picker')
const clean=text=>text.toLowerCase().replace(/[- ]/g,'')
const pick=createPicker(picker)
function openPicker(i,j){
 if(playing)toggle()
 const pool=mode==='long'?[...bosses,...everyone]:everyone
 pick({
  title:'Choose an orb · Team '+(i+1),
  filters:['All','Arsenal','Creatures','Classic',...(mode==='long'?['Bosses']:[])],
  current:team(i)[j]?.name,total:pool.length,plural:'orbs',
  placeholder:'Search orbs or abilities',displayName,portrait,rule:n=>roster[n].rule,
  search:(filter,q)=>searchOrbs(pool,filter,clean(q)),
  choose:n=>{
   if(!bosses.includes(n)&&!names.includes(n))rosterMode(true)
   put(i,j,entry(n))
   updateMatch()
   $('#team'+i+' .choose').focus({preventScroll:true})
  }
 })
}
function orbType(n){
 const f=roster[n]
 return f.boss?'Bosses':f.style==='form'?'Creatures':f.weapon?'Arsenal':'Classic'
}
function searchOrbs(pool,filter,query){
 return pool.filter(n=>{
  const f=roster[n]
  const type=orbType(n)
  if(filter!=='All'&&filter!==type&&!(filter==='Arsenal'&&f.weapon))return false
  return clean([n,displayName(n),f.rule,f.ultimate,f.detail,f.weapon,type,type==='Arsenal'?'weapon':'',f.key,f.title].join(' ')).includes(query)
 })
}
for(const modal of [dialog,picker,$('#bio')])modal.addEventListener('click',e=>{
 if(e.target===modal){
  const r=modal.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()
 }
})

document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return
 if(picker.open){e.preventDefault();picker.close()}
})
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
  const lead=list[0]
  el.style.setProperty('--aura',roster[lead.name].c)
  backdrop($('#arena .scenery').children[i],lead.name,roster[lead.name].c,lore[lead.name].motif,i)
  el.innerHTML=`<h2>Team 0${i+1}</h2>
   <button class="hero" aria-label="Choose team ${i+1} orb"><img alt="" src="${portrait(lead.name)}"></button>
   <button class="choose" aria-label="Change ${displayName(lead.name)}"><img alt="" src="${portrait(lead.name)}"><span>${displayName(lead.name)}</span></button>
   <div class="lineup">${list.map(({name,hp,radius},j)=>`<button id="${j?'slot'+i+'-'+j:i?'right':'left'}" class="orb ${j?'reserve':'starter'}" aria-label="Edit ${displayName(name)}, ${hp} HP, radius ${radius}" data-slot="${j}"><img alt="" src="${portrait(name)}"><strong>${displayName(name)}</strong><small>${hp} HP · ${radius} px</small><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/></svg></button>`).join('')}</div>
   ${mode!=='duel'&&list.length<12?'<button class="add">＋ Add orb</button>':''}`
  el.querySelector('.choose').onclick=el.querySelector('.hero').onclick=()=>openPicker(i,0)
  for(const b of el.querySelectorAll('.orb'))b.onclick=e=>e.target.matches('img')&&!document.body.matches('.ready')?openPicker(i,+b.dataset.slot):inspect(i,+b.dataset.slot)
  if(mode!=='duel'&&!simultaneous())sortable(el.querySelector('.lineup'),(from,to)=>{
   const order=team(i)
   order.splice(to,0,order.splice(from,1)[0])
   order.forEach((value,j)=>put(i,j,value))
   updateMatch()
   el.querySelectorAll('.orb')[to].focus()
  })
  const add=el.querySelector('.add')
  if(add)add.onclick=e=>{e.stopPropagation();openPicker(i,list.length)}
 }
}
for(const id of ['duel','relay','long'])$('#'+id).onclick=()=>{leaveCatalog();if(body.matches('.home,.preferences,.library'))studioPage();if(mode!==id)setMode(id)}
$('#together').onclick=()=>{if(!together){together=true;updateMatch()}}
$('#sequential').onclick=()=>{if(together){together=false;updateMatch()}}
$('#fill').onclick=()=>{
 for(const i of [0,1])if(!queues[i].length){
  const n=['Foil','Ember','Arc','Halo','Drift'].find(name=>!pair.includes(name)&&!queues.flat().some(v=>v.name===name))
  queues[i].push(entry(n))
 }
 updateMatch()
}
$('#size').onchange=()=>updateMatch()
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
 sizes[0]=radius(pair[0]);sizes[1]=54;$('#raid').value=''
 studioPage();reset(101+i)
}
$('#skip').onclick=()=>{
 if(playing)toggle()
 while(!match.over)tick(match)
 run=match.s;post=186;drawSeries(ctx,match,post,presentation());refresh()
}
$('#cancel').onclick=()=>exportJob?.abort()
$('#download').onclick=async()=>{
 const job=exportJob=new AbortController(),btn=$('#download'),m=match
 btn.disabled=true;$('#cancel').hidden=false
 try{
  const blob=await movie(m,presentation(),v=>btn.textContent='Rendering '+v+'%',job.signal)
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
featured.forEach(([a,b,seed,title],j)=>menu.add(new Option(title+' · '+displayName(a)+' vs '+displayName(b),String(j))))
}
function changeMode(full){
 if(full===(names===everyone))return
 rosterMode(full)
 const reserveCount=queues[0].length+queues[1].length
 if(!full)for(const q of queues)for(let j=q.length-1;j>=0;j--)if(!elite.includes(q[j].name)&&!bosses.includes(q[j].name))q.splice(j,1)
 if(!pair.every(n=>names.includes(n)||bosses.includes(n))){
  pair=pair.map((n,i)=>names.includes(n)||bosses.includes(n)?n:featured[0][i])
  if(pair[0]===pair[1])pair[1]=names.find(n=>n!==pair[0])
  updateMatch()
 }else if(reserveCount!==queues[0].length+queues[1].length){
  updateMatch()
 }else{
  syncURL()
 }
}
function battleQuery(){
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
 return q
}
function syncURL(){
 if(!location.protocol.startsWith('http'))return
 const q=battleQuery()
 if(document.body.matches('.preferences:not(.racing)'))q.set('settings','1')
 history.replaceState(null,'','?'+q)
}
rosterMode(params.get('pool')==='all'||pair.some(n=>!roster[n].weapon&&!roster[n].boss)||queues.flat().some(e=>!roster[e.name].weapon&&!roster[e.name].boss))
$('#elite').onclick=()=>changeMode(false)
$('#all').onclick=()=>changeMode(true)
function showMatch(j){
 const [a,b,seed]=featured[j]
 studioPage();pair=[a,b];hp.fill(100);sizes.fill(54);reset(seed,true)
}
menu.onchange=()=>{if(menu.value!=='')showMatch(Number(menu.value))}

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
 const phrase=new SpeechSynthesisUtterance(match.config.teams.map(t=>t.map(p=>displayName(p.name)).join(' and ')).join(' versus '));phrase.voice=v;phrase.rate=1.08;speechSynthesis.speak(phrase)
}
let hasStarted=false
function refresh(){
 const ready=!playing&&!match.tick&&!hasStarted
 document.body.classList.toggle('ready',ready)
 const target=ready?$('#actions'):$('#battlePlayer')
 if($('#go').parentElement!==target){
  target.append($('#go'))
  const controls=$('.transport')
  if(ready){
   $('#actions').prepend($('#mix'))
   $('#shortcuts').append($('#skip'))
  }else{
   controls.querySelector('#back').after($('#mix'))
   controls.append($('#skip'))
  }
 }
 const label=playing?'Pause':post>=186?'Replay':hasStarted?'Resume':'Play'
 $('#go').setAttribute('aria-label',label)
 $('#go').title=label+' (Space)'
 $('#go').textContent=ready?'Play battle':label
 $('#go').classList.toggle('running',playing)
 $('#go').hidden=false
 $('#replay').hidden=playing||post>=186
 $('#sound').textContent='Battle sounds'
 $('#sound').setAttribute('aria-pressed',enabled)
 syncQuick()
 $('#voice').setAttribute('aria-pressed',voice)
 $('#skip').hidden=match.over
 $('#download').hidden=!match.over&&!exportJob
 const elapsed=(match.tick/HZ).toFixed(1)+'s'
 $('#status').textContent=post>=186?(run.winner<0?'Draw':(match.config.relay?'Team 0'+(run.winner+1):run.squads?'Team '+(run.winner+1):displayName(run.balls[run.winner].name))+' wins')+' · '+elapsed:playing?(run.squads?'Live team battle':'Live simulation · Round '+match.round):hasStarted?'Paused · '+elapsed:'Ready · '+(mode==='long'?'Landscape':'Shorts')+' · Seed '+match.config.seed
 shelf.bind($('#keepBattle'),false,post>=186?{
  query:String(battleQuery()),type:mode==='long'?'Long form':mode==='relay'?'Team relay':'Duel',result:$('#status').textContent
 }:null)
}
function toggle(){
 if(post>=186)return reset(match.config.seed,true)
 playing=!playing;prev=performance.now()
 if(playing){hasStarted=true;startAudio();if(enabled&&voice&&!run.n)speak()}
 else{ac?.suspend();if(voice)window.speechSynthesis?.cancel()}
 refresh()
}
// Editing a matchup keeps the player open. Only Setup leaves the player.
function updateMatch(seed=match.config.seed){
 reset(seed,playing||post>=186,hasStarted||match.tick>0)
}
function reset(seed,start=false,inPlayer=false){
 if(ac){ac.close();ac=null}
 if(voice)window.speechSynthesis?.cancel()
 playing=false;hasStarted=inPlayer||start;post=carry=0;match=series(settings(seed>>>0));run=match.s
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
 $('#quickSeed').value=$('#seed').value=match.config.seed
 syncURL()
 canvas.setAttribute('aria-label',match.config.teams.map(t=>t.map(p=>displayName(p.name)).join(' and ')).join(' versus '))
 drawSeries(ctx,match,0,presentation());refresh();previewBattle()
 if(start)toggle()
}
function advance(ms){
 if(!playing)return
 carry+=ms*HZ/1000
 const before=match.events.length
 while(carry>=1&&post<186){if(!match.over)tick(match);else post++;carry--}
 if(run!==match.s||match.over&&$('#download').hidden){run=match.s;refresh()}
 if(ms<250)for(let e of match.events.slice(before))play(e)
 drawSeries(ctx,match,post,presentation())
 if(post>=186){playing=false;refresh()}
}
function frame(t){
 let ms=Math.max(0,Math.min(65,t-prev));prev=t
 advance(ms);requestAnimationFrame(frame)
}
window.advanceTime=advance
window.render_game_to_text=()=>JSON.stringify({view,pool:names.length,ultimate:run.finale?.p.spec.ultimate||run.balls.find(p=>p.spell?.ultimate)?.spec.ultimate,playing,seed:match.config.seed,tick:run.n,post,together:match.config.together,winner:match.config.relay&&run.done&&run.winner>=0?"Team 0"+(run.winner+1):run.squads&&run.winner>=0&&run.done?"Team "+(run.winner+1):run.balls[run.winner]?.name||null,done:match.over,round:match.round,mode,upNext:run.upNext,elapsed:match.tick,coordinates:'900 square from top left, y down',fighters:run.balls.map(p=>({team:p.team,slot:p.slot,name:p.name,x:p.x,y:p.y,radius:p.r,hp:p.hp,weapon:p.spec.weapon,style:p.spec.style,power:p.power,ultimateSeconds:Math.max(0,p.readyAt-run.n)/HZ,ultimates:p.ultimates,rank:p.rank,casts:p.casts,banks:p.banks,stat:p.stat,counter:p.caption?.until>run.n?p.caption.title:null,moons:p.orbit.length})),attacks:run.shots.map(m=>[m.model||m.type,m.x,m.y]),zones:run.zones.map(z=>z.design||z.style||z.type),enabled,voice})
await loadArt(async svg=>{let img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await img.decode();return img})
$('#go').disabled=false

$('#sample').onclick=()=>demo()
$('#special').onclick=()=>demo(true)
dialog.onclose=()=>{sampleAC?.close();sampleAC=null}
$('#close').onclick=()=>dialog.close()
$('#go').onclick=()=>{toggle();$('#go').focus({preventScroll:true})}
canvas.onclick=e=>{
 if(!match.tick&&!playing&&!document.fullscreenElement){
  const rect=canvas.getBoundingClientRect(),wide=match.config.wide
  const broadcast=presentation().broadcast,scale=wide?916/1032:broadcast?896/948:1
  const x=((e.clientX-rect.left)*canvas.width/rect.width-(wide?444:broadcast?66:90))*scale-(wide?8:broadcast?-2:0)
  const y=((e.clientY-rect.top)*canvas.height/rect.height-(wide?24:broadcast?466:478))*scale-(wide?8:broadcast?-2:0)
  const p=run.balls.find(v=>Math.hypot(v.x-x,v.y-y)<=v.r+10)
  if(p)return inspect(p.team,p.slot)
 }
 toggle()
}
$('#back').onclick=()=>reset(match.config.seed)
$('#replay').onclick=()=>reset(match.config.seed,true)
$('#rematch').onclick=()=>updateMatch(fresh())
$('#swap').onclick=()=>{
 const sides=[team(0),team(1)]
 for(const i of [0,1])put(i,0,sides[1-i][0])
 if(mode!=='duel')queues.reverse()
 reset(match.config.seed)
}
$('#mix').onclick=()=>{
 const first=names[fresh()%names.length]
 const others=names.filter(n=>n!==first)
 hp.fill(100);sizes.fill(54)
 pair=[first,others[fresh()%others.length]]
 updateMatch(fresh())
}
for(const input of [$('#quickSeed'),$('#seed')]){
 input.onchange=()=>{
  if(!input.validity.valid)input.value=match.config.seed
  else if(+input.value!==match.config.seed)updateMatch(+input.value)
 }
 input.onkeydown=e=>{if(e.key==='Enter')input.blur()}
}
$('#sound').onclick=()=>{enabled=!enabled;if(enabled&&playing)startAudio();if(!enabled){ac?.suspend();if(voice)window.speechSynthesis?.cancel()}refresh()}
$('#voice').onclick=()=>{voice=!voice;if(!voice)window.speechSynthesis?.cancel();if(voice&&enabled)speak();refresh()}
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():canvas.requestFullscreen()
window.onkeydown=e=>{if(document.body.matches('.home,.browsing,.preferences,.library')||dialog.open||picker.open||['INPUT','SELECT'].includes(e.target.tagName)||e.code==='Space'&&e.target.tagName==='BUTTON')return;if(e.code==='Space'){e.preventDefault();toggle()}if(e.repeat)return;if(e.code==='KeyF')$('#full').click();if(e.code==='KeyL')$('#light').click();if(e.code==='KeyU')$('#banner').click();if(e.code==='KeyE'&&haveTakes)$('#hybrid').click();if(e.code==='KeyP')$('#plain').click()}
window.speechSynthesis?.getVoices()
reset(params.has('seed')?Number(params.get('seed')):fresh());requestAnimationFrame(frame)

let stopScene,stopChart
const body=document.body
const racerSite=()=>body.classList.contains('racing')
const battleTitle=$('#intro h1').innerHTML
let stopCrossover
function clearScene(){
 document.querySelector('#saveNotice').replaceChildren()
 stopCrossover?.()
 stopScene?.()
 stopScene=null
 stopChart?.()
 stopChart=null
 $('#scaling').replaceChildren()
 if(body.matches('.library')){
  $('#savedTab').setAttribute('aria-pressed',false)
  $('#'+(racerSite()?'raceSetup':mode)).setAttribute('aria-pressed',true)
  $('#savedList').replaceChildren()
  if(!racerSite())refresh()
 }
 body.classList.remove('dashboard','library','discover')
 circuit.preferences(false)
 window.scrollTo(0,0)
}
function home(){
 leaveCatalog()
 clearScene()
 if(playing)toggle()
 circuit.pause()
 body.classList.add('home')
 const race=racerSite()
 if(location.protocol.startsWith('http'))history.replaceState(history.state,'',location.pathname+(race?'?site=racer':''))
 $('#intro h1').classList.remove('fallback')
 $('#intro h1').innerHTML=race?'<span>Orb</span> <span>Racer</span>':battleTitle
 $('#racer').setAttribute('aria-checked',race)
 $('#racer').title=race?'Switch to Orb Battle Ground':'Switch to Orb Racer'
 $('#racer').setAttribute('aria-label',$('#racer').title)
 stopScene=race?speedway($('#intro')):titleScene($('#intro'),[portrait('Dusk'),portrait('Zenith')])
}
function studioPage(){
 clearScene()
 body.classList.remove('home')
 if(!racerSite())syncURL()
}
function toRace(scaling=false){
 studioPage()
 circuit.enter()
 $('#raceSetup').setAttribute('aria-pressed',!scaling)
 $('#raceStats').setAttribute('aria-pressed',scaling)
 if(scaling){
  circuit.pause()
  body.classList.add('dashboard')
  stopChart=scalingChart($('#scaling'),circuit.config(),trial=>{
   toRace()
   circuit.replay(trial)
  })
  if(location.protocol.startsWith('http'))history.replaceState(history.state,'',location.search+'&scaling=1')
 }
}
function switchSite(){
 const keepFeed=body.matches('.discover')
 stopCrossover?.()
 const origin=$('.logo').getBoundingClientRect()
 const track=$('#racer i').getBoundingClientRect()
 leaveCatalog()
 const race=racerSite()
 if(race)circuit.leave()
 else circuit.enter()
 home()
 if(keepFeed)document.dispatchEvent(new Event('resumeDiscovery'))
 if(!still.matches)stopCrossover=crossover(!race,origin,track)
}
$('#racer').onclick=switchSite
let returnTo='setup'
function previewBattle(){
 if(!document.body.matches('.preferences:not(.racing)'))return
 $('#trackPreview').src=canvas.toDataURL()
}
function openPreferences(){
 if(body.matches('.preferences'))return closePreferences()
 returnTo=body.matches('.discover')?'discover':body.matches('.library')?'library':body.matches('.home')?'home':body.matches('.dashboard')?'dashboard':body.matches('.browsing')?'catalog':'setup'
 if(playing)toggle()
 circuit.pause()
 leaveCatalog()
 studioPage()
 const race=racerSite()
 $('#prefsSite').textContent=race?'Orb Racer':'Orb Battle Ground'
 $('#trackPreview').alt=$('#preferences figcaption').textContent=race?'Race preview':'Battle preview'
 circuit.preferences(true)
 if(!race){syncURL();previewBattle();$('#donePrefs').focus()}
}
function closePreferences(){
 if(returnTo==='home')home()
 else if(returnTo==='catalog')showCatalog()
 else if(returnTo==='discover')document.dispatchEvent(new Event('resumeDiscovery'))
 else if(returnTo==='library')showSaved()
 else if(racerSite())toRace(returnTo==='dashboard')
 else studioPage()
 $('#settingsButton').focus({preventScroll:true})
}
$('#settingsButton').onclick=openPreferences
$('#donePrefs').onclick=closePreferences
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&body.classList.contains('preferences'))closePreferences()
})
$('#watchRace').onclick=()=>{toRace();circuit.watch()}
$('#goHome').onclick=e=>{e.preventDefault();if(!body.matches('.home'))home()}
$('#raceSetup').onclick=()=>{if(body.matches('.home'))$('#musicRace').click();else if(racerSite()&&body.matches('.dashboard,.preferences,.library'))toRace()}
$('#raceBuilder').onclick=$('#makeRace').onclick=()=>location.assign(new URL('racer-lab/',location.href))
$('#musicRace').onclick=()=>{toRace();circuit.setup()}
$('#raceStats').onclick=$('#showStats').onclick=()=>{if(!body.matches('.dashboard'))toRace(true)}
$('#create').onclick=()=>{studioPage();reset(match.config.seed)}
$('#watch').onclick=()=>{
 studioPage()
 setMode('duel')
 showMatch(fresh()%featured.length)
}
const catalog=$('#catalog'),bio=$('#bio')
const allOrbs=[...everyone,...bosses].sort()
const still=matchMedia('(prefers-reduced-motion: reduce)')
const running=new Map()
const observer=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  if(isIntersecting&&!still.matches&&target.isConnected&&!running.has(target)){
   running.set(target,idleAnimation(target))
  }else if(!isIntersecting){
   stopIdle(target)
  }
 }
})
function stopIdle(el){
 running.get(el)?.forEach(animation=>animation.cancel())
 running.delete(el)
}
function clearPortraits(parent){
 for(const el of parent.querySelectorAll('.idle')){
  observer.unobserve(el)
  stopIdle(el)
 }
}

function idlePortrait(n){
 return `<span class="idle" data-orb="${n}" aria-hidden="true"><img alt="" src="${portrait(n)}"><i></i><i></i><i></i></span>`
}
function showCatalog(){
 if(!catalog.hidden)return
 if(playing)toggle()
 studioPage()
 body.classList.add('browsing')
 for(const id of ['duel','relay','long','stageTab'])$('#'+id).setAttribute('aria-pressed',id==='stageTab')
 catalog.hidden=false
 if(location.protocol.startsWith('http'))history.replaceState(null,'',location.search+'&catalog=1')
 $('#findOrb').value=''
 renderCatalog()
}
function renderCatalog(){
 const filter=$('#catalogTools [aria-pressed=true]').textContent
 const query=clean($('#findOrb').value)
 const results=searchOrbs(allOrbs,filter,query)
 $('#total').textContent=results.length+' of '+allOrbs.length+' orbs'
 const cards=$('#cards')
 clearPortraits(cards)
 cards.innerHTML=results.map(n=>`<button data-id="${n}" style="--accent:${roster[n].c}">${idlePortrait(n)}${displayName(n)}<small>${roster[n].rule}</small></button>`).join('')||'<p>No matches. Try a different filter.</p>'
 for(const el of cards.querySelectorAll('.idle'))observer.observe(el)
}
function leaveCatalog(){
 if(catalog.hidden)return
 clearPortraits(catalog)
 $('#cards').replaceChildren()
 catalog.hidden=true
 body.classList.remove('browsing')
 $('#stageTab').setAttribute('aria-pressed',false)
 $('#'+mode).setAttribute('aria-pressed',true)
 syncURL()
 window.scrollTo(0,0)
}
$('#findOrb').oninput=renderCatalog
$('#catalogTools').onclick=e=>{
 if(e.target.tagName!=='BUTTON')return
 for(const button of $('#catalogTools').querySelectorAll('button'))button.setAttribute('aria-pressed',button===e.target)
 renderCatalog()
}
$('#cards').onclick=e=>{
 const n=e.target.closest('button')?.dataset.id
 if(!n)return
 const f=roster[n]
 bio.style.setProperty('--accent',f.c)
 $('#display').innerHTML=idlePortrait(n)
 $('#kind').textContent=orbType(n)+'  /  '+health(n)+' HP'
 $('#bioName').textContent=displayName(n)
 $('#story').textContent=lore[n].story
 $('#move').textContent=f.rule
 $('#description').textContent=f.detail+(f.ultimate?' Ultimate · '+f.ultimate+'.':'')
 for(const i of [0,1])$('#join'+i).textContent='Join Team '+(i+1)
 $('#destination').textContent=f.boss?'Start a long-form boss battle':'Choose a starting side'
 for(const i of [0,1])$('#join'+i).onclick=()=>{
  bio.close()
  leaveCatalog()
  if(f.boss)mode='long'
  if(!f.boss&&!names.includes(n))rosterMode(true)
  put(i,0,entry(n))
  studioPage()
  reset(match.config.seed)
 }
 bio.showModal()
 bio.scrollTop=0
 observer.observe($('#display .idle'))
}
$('#bioClose').onclick=()=>bio.close()
bio.onclose=()=>clearPortraits(bio)
still.onchange=()=>{
 for(const el of document.querySelectorAll('.idle')){
  stopIdle(el)
  observer.unobserve(el)
  observer.observe(el)
 }
}
$('#browse').onclick=showCatalog


$('#stageTab').onclick=showCatalog
function enterDiscovery(){
 if(playing)toggle()
 circuit.pause()
 leaveCatalog()
 studioPage()
 body.classList.add('library','discover')
 for(const button of document.querySelectorAll('header>nav button'))button.setAttribute('aria-pressed',false)
 history.replaceState(history.state,'','?discover=1'+(racerSite()?'&mode=race':''))
}
function showSaved(){
 if(body.matches('.library:not(.discover)'))return
 if(playing)toggle()
 circuit.pause()
 leaveCatalog()
 studioPage()
 body.classList.add('library')
 for(const button of document.querySelectorAll('header>nav button'))button.setAttribute('aria-pressed',button.id==='savedTab')
 shelf.show(racerSite(),racerSite()?circuit.portrait:portrait)
 if(location.protocol.startsWith('http'))history.replaceState(history.state,'',location.search+'&saved=1')
}
$('#savedTab').onclick=showSaved
const circuit=installRace({params:raceParams,pick,shelf,pause:()=>{if(playing)toggle()},restore:()=>{appearance();syncURL();studio();refresh()}})
if(raceParams.get('site')==='racer'){circuit.enter();home()}
else if(raceParams.get('mode')==='race'){
 toRace(raceParams.has('scaling'))
 if(raceParams.has('settings'))openPreferences()
}
else if(params.has('settings')){studioPage();openPreferences()}
else if(params.has('catalog'))showCatalog()
else if(params.get('home')!=='1'&&[...params.keys()].some(key=>key!=='v'&&key!=='catalog'))studioPage()
else home()

if(raceParams.has('saved'))showSaved()
else if(raceParams.get('savedRun')==='result')$(racerSite()?'#resultR':'#skip').click()
else if(raceParams.get('savedRun')==='replay')$(racerSite()?'#drive':'#go').click()

community({enterDiscovery,shelf,raceParams,racerSite,portrait,circuit,showSaved,battleQuery})
if(raceParams.get('account')==='1')$('#studioAccount')?.click()
