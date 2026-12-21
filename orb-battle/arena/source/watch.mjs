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
let bossTab=false,selected=pair[0],match,exportJob
const health=(name,v)=>name==='Rime'?1:Math.max(1,Math.min(9999,Math.round(+v||roster[name].health||100)))
const allowed=n=>everyone.includes(n)||mode==='long'&&bosses.includes(n)
pair=pair.map((n,i)=>allowed(params.get(i?'b':'a'))?params.get(i?'b':'a'):n)
selected=pair[0];bossTab=bosses.includes(selected)
const hp=pair.map((n,i)=>health(n,params.get('hp'+i)))
const queues=[0,1].map(i=>(params.get('q'+i)||'').split(',').slice(0,11).map(item=>item.split('.')).filter(([n])=>allowed(n)).map(([name,v])=>({name,hp:health(name,v)})))
if(['60','120'].includes(params.get('size')))$('#size').value=params.get('size')
function settings(seed){
 return {wide:mode==='long',seed,inset:mode==='long'?+$('#size').value:0,teams:pair.map((name,i)=>[{name,hp:hp[i]},...mode==='duel'?[]:queues[i]])}
}
function library(){
 const list=bossTab?bosses:names
 const q=$('#filter').value.trim().toLowerCase()
 const items=list.filter(n=>[n,roster[n].rule,roster[n].detail,roster[n].weapon,roster[n].ultimate].join(' ').toLowerCase().includes(q))
 $('#total').textContent=items.length+' / '+list.length
 $('#regular').textContent=names===elite?'Arsenal · 54':'All · 143'
 $('#regular').setAttribute('aria-pressed',!bossTab)
 $('#bossList').setAttribute('aria-pressed',bossTab)
 if(!items.includes(selected))selected=items[0]
 $('#tiles').innerHTML=items.map(n=>`<button data-fighter="${n}" style="--team:${roster[n].c}" class="${selected===n?'active':''}"><img alt="" src="${portrait(n)}">${n}${pair.includes(n)?'<b>P'+(1+pair.indexOf(n))+'</b>':''}</button>`).join('')||'No fighters found.'
 profile()
}
function profile(){
 const box=$('#profile')
 box.hidden=!selected
 if(!selected)return
 const f=roster[selected]
 box.innerHTML=`<div class="lead"><strong>${selected}</strong><button id="hear">♪ ${f.ultimate?'Ultimate':'Attack'}</button></div><small>${f.weapon||f.rule}${f.ultimate?' → '+f.ultimate:''}</small><p>${f.detail}</p>
 ${f.boss&&mode!=='long'?'<button id="switchLong">Open long form</button>':'<div class="row"><button id="set0">Fighter 1</button><button id="set1">Fighter 2</button></div>'+(mode==='duel'?'':'<div class="row" style="margin-top:6px"><button id="add0">+ Team 1</button><button id="add1">+ Team 2</button></div>')}`
 $('#hear').onclick=()=>{focusName=selected;demo(!!f.ultimate)}
 if($('#switchLong')){$('#switchLong').onclick=()=>setMode('long');return}
 for(let i of [0,1]){
  $('#set'+i).onclick=()=>assign(i,selected)
  if($('#add'+i)){
   $('#add'+i).disabled=queues[i].length>=11
   $('#add'+i).onclick=()=>{queues[i].push({name:selected,hp:health(selected)});reset(match.config.seed)}
  }
 }
}
function assign(i,n){
 if(roster[n].boss||roster[pair[i]].boss)hp[i]=health(n)
 pair[i]=n;reset(match.config.seed)
}
function setMode(next){
 mode=next
 if(next!=='long'){
  for(let i of [0,1]){
   if(bosses.includes(pair[i])){pair[i]=i?'Zenith':'Dusk';hp[i]=100}
   queues[i]=queues[i].filter(e=>!bosses.includes(e.name))
  }
  bossTab=false
 }
 reset(match.config.seed)
}
function studio(){
 document.body.classList.toggle('wide',mode==='long')
 for(const id of ['duel','relay','long'])$('#'+id).setAttribute('aria-pressed',mode===id)
 $('#raid').hidden=$('#size').hidden=mode!=='long'
 $('#dimensions').textContent=(mode==='long'?'1920 × 1080':'1080 × 1920')+' · 60 FPS'
 $('#modeHint').textContent=mode==='duel'?'Shorts · Set each fighter’s starting HP.':(mode==='long'?'Landscape · Choose bosses or regular fighters. ':'Shorts · ' )+'Use + Team to queue up to 11 reserves. Survivors keep HP.'
 for(const i of [0,1]){
  const field=$('#hp'+i)
  field.value=hp[i];field.disabled=pair[i]==='Rime'
  const el=$('#q'+i)
  el.hidden=mode==='duel'
  el.innerHTML=queues[i].map(({name,hp},j)=>`<div class="queue"><img src="${portrait(name)}" alt=""><span>${j?j+2+'. ':'Next · '}${name}</span><input aria-label="${name} health" type="number" min="1" max="9999" value="${hp}" ${name==='Rime'?'disabled':''}><button title="Move up" aria-label="Move ${name} up">↑</button><button aria-label="Remove ${name}">×</button></div>`).join('')
  Array.from(el.children).forEach((row,j)=>{
   const q=queues[i],v=q[j]
   row.querySelector('input').onchange=e=>{v.hp=health(v.name,e.target.value);reset(match.config.seed)}
   row.querySelector('button').onclick=()=>{
    if(j)[q[j],q[j-1]]=[q[j-1],q[j]]
    else{q[0]={name:pair[i],hp:hp[i]};pair[i]=v.name;hp[i]=v.hp}
    reset(match.config.seed)
   }
   row.lastChild.onclick=()=>{q.splice(j,1);reset(match.config.seed)}
  })
 }
 library()
}
for(let i of [0,1])$('#hp'+i).onchange=e=>{hp[i]=health(pair[i],e.target.value);reset(match.config.seed)}
for(const id of ['duel','relay','long'])$('#'+id).onclick=()=>setMode(id)
$('#filter').oninput=library
$('#tiles').onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 $('#tiles .active')?.classList.remove('active');b.classList.add('active')
 selected=b.dataset.fighter;profile()
}
for(const id of ['regular','bossList'])$('#'+id).onclick=()=>{bossTab=id==='bossList';$('#filter').value='';library()}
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
 queues[0]=[];queues[1]=raids[i].slice(1).map(name=>({name,hp:100}))
 selected=pair[0];bossTab=true;$('#filter').value='';$('#raid').value=''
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
  a.href=URL.createObjectURL(blob);a.download=m.config.teams.map(q=>q[0].name).join('-vs-')+'-'+m.config.seed+'.mp4'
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
 if(mode==='long')q.set('size',$('#size').value)
 for(const i of [0,1]){
  if(hp[i]!==100||roster[pair[i]].boss)q.set('hp'+i,hp[i])
  if(mode!=='duel'&&queues[i].length)q.set('q'+i,queues[i].map(e=>e.name+'.'+e.hp).join(','))
 }
 history.replaceState(null,'','?'+q)
}
rosterMode(params.get('pool')==='all'||pair.some(n=>!roster[n].weapon&&!roster[n].boss)||queues.flat().some(e=>!roster[e.name].weapon&&!roster[e.name].boss))
$('#elite').onclick=()=>changeMode(false)
$('#all').onclick=()=>changeMode(true)
function showMatch(j){
 const [a,b,seed]=featured[j]
 pair=[a,b];hp.fill(100);reset(seed,true)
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
 $('#skip').hidden=match.over
 $('#download').hidden=!match.over&&!exportJob
 const elapsed=(match.tick/HZ).toFixed(1)+'s'
 $('#status').textContent=post>=186?(run.winner<0?'Draw':(match.round>1?'Team '+(run.winner+1):run.balls[run.winner].name)+' wins')+' · '+elapsed:playing?'Live simulation · Round '+match.round:match.tick?'Paused · '+elapsed:'Ready · '+(mode==='long'?'Landscape':'Shorts')+' · Seed '+match.config.seed
}
function toggle(){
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
 $('#message').textContent=''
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
 for(let i=0;i<2;i++){
  let el=$(i?'#right':'#left'),p=roster[pair[i]]
  el.style.setProperty('--team',p.c)
  el.innerHTML='<img alt="" src="'+portrait(p.name)+'"><span><small>Fighter 0'+(i+1)+'</small><strong>'+p.name+'</strong>'+p.rule+'</span><i>›</i>'
 }
 $('#moves').innerHTML=pair.map(n=>'<p><strong style="--team:'+roster[n].c+';color:'+roster[n].c+'">'+n+'</strong>'+moveText(roster[n])+'</p>').join('')
 canvas.setAttribute('aria-label',pair.join(' versus '))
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
function search(){
 let term=$('#search').value.toLowerCase().replace(/[- ]/g,'')
 let found=names.filter(n=>{let p=roster[n];return [n,p.key,p.title,p.rule,p.detail,p.weapon,p.ultimate,p.style==='form'?'creature':p.weapon?'weapon':''].join(' ').toLowerCase().replace(/[- ]/g,'').includes(term)})
 $('#count').textContent=found.length+' / '+names.length
 $('#roster').innerHTML=found.map(n=>'<button style="--rim:'+roster[n].c+'" data-name="'+n+'"><img alt="" loading="lazy" src="'+portrait(n)+'">'+n+'<small>'+roster[n].rule+'</small></button>').join('')||'No fighters found.'
 $('#roster').scrollTop=0
 if(found.length)inspect(term||!found.includes(pair[editing])?found[0]:pair[editing])
 $('#inspect').style.display=found.length?'flex':'none'
}
function choose(i){
 if(playing)toggle()
 editing=i;$('#title').textContent='Fighter 0'+(i+1);$('#search').value='';search();dialog.showModal();$('#search').focus()
}
function select(name){dialog.close();assign(editing,name)}
window.advanceTime=advance
window.render_game_to_text=()=>JSON.stringify({view,pool:names.length,ultimate:run.finale?.p.spec.ultimate,playing,seed:match.config.seed,tick:run.n,post,winner:run.balls[run.winner]?.name||null,done:match.over,round:match.round,mode,upNext:run.upNext,elapsed:match.tick,coordinates:'900 square from top left, y down',fighters:run.balls.map(p=>({name:p.name,x:p.x,y:p.y,hp:p.hp,weapon:p.spec.weapon,style:p.spec.style,power:p.power,ultimateSeconds:Math.max(0,p.readyAt-run.n)/HZ,ultimates:p.ultimates,rank:p.rank,casts:p.casts,banks:p.banks,stat:p.stat,counter:p.caption?.until>run.n?p.caption.title:null,moons:p.orbit.length})),attacks:run.shots.map(m=>[m.model||m.type,m.x,m.y]),zones:run.zones.map(z=>z.design||z.style||z.type),enabled,voice})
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
$('#replay').onclick=()=>reset(match.config.seed,true)
$('#rematch').onclick=()=>reset(fresh(),true)
$('#mix').onclick=()=>{let first=names[fresh()%names.length],others=names.filter(n=>n!==first);hp.fill(100);pair=[first,others[fresh()%others.length]];reset(fresh(),true)}
$('form').onsubmit=e=>{e.preventDefault();reset(+$('#seed').value,true)}
$('#sound').onclick=()=>{enabled=!enabled;if(enabled&&playing)startAudio();if(!enabled){ac?.suspend();if(voice)window.speechSynthesis?.cancel()}refresh()}
$('#voice').onclick=()=>{voice=!voice;$('#voice').textContent=voice?'Voice on':'Voice off';if(!voice)window.speechSynthesis?.cancel();if(voice&&enabled)speak();refresh()}
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():canvas.requestFullscreen()
window.onkeydown=e=>{if(dialog.open||['INPUT','SELECT'].includes(e.target.tagName)||e.code==='Space'&&e.target.tagName==='BUTTON')return;if(e.code==='Space'){e.preventDefault();toggle()}if(e.repeat)return;if(e.code==='KeyF')$('#full').click();if(e.code==='KeyL')$('#light').click();if(e.code==='KeyU')$('#banner').click();if(e.code==='KeyE'&&haveTakes)$('#hybrid').click();if(e.code==='KeyP')$('#plain').click()}
window.speechSynthesis?.getVoices()
reset(params.has('seed')?Number(params.get('seed')):fresh());requestAnimationFrame(frame)
