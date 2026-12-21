import {backdrop} from './scenery.mjs'
import {race,racers,goals,raceTick,validLayers} from './race.mjs'
import {raceDraw,raceOrb} from './raceart.mjs'
import {raceSound,scoreLength} from './raceaudio.mjs'
import {movie} from './movie.mjs'
export function installRace({params,pause,restore}){
 const $=q=>document.querySelector(q),body=document.body,brand=$('.brand')
 const tab=$('#racer')
 const style=document.createElement('style')
 style.textContent=`
 body.racing main,body.racing #settings,body:not(.racing) #raceSettings,body:not(.racing) #circuit{display:none!important}
 #raceSettings{justify-self:end;display:flex;gap:6px}
 .racing .brand b:last-child{color:#66cbb5}body.light.racing .brand b:last-child{color:#216658}
 .racing .logo{background:#52edc2;box-shadow:inset 0 -4px #16ae91;transform:rotate(15deg)}
 .racing .logo:before{left:6px;top:8px;width:20px;height:9px;box-shadow:none;border-radius:2px 2px 10px 10px;background:linear-gradient(110deg,#161830 36%,white 37% 44%,#161830 45%)}
 .racing .logo:after{content:'';position:absolute;width:20px;height:3px;top:14px;left:-16px;background:currentColor;box-shadow:4px -6px currentColor,7px 6px currentColor}
 #circuit{width:min(95%,1150px);margin:12px auto 22px;display:grid;grid-template-columns:1fr minmax(290px,min(42vw,calc((100dvh - 208px)*.5625))) 1fr;align-items:center;gap:16px 3vw}
 #track{grid-column:2;grid-row:1;position:relative;aspect-ratio:9/16;border-radius:15px;overflow:hidden;box-shadow:0 0 0 1px var(--line)}
 #track canvas{top:0;width:100%;height:100%;left:0}
 #drive{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:#20262e;color:white;border:3px solid white;border-radius:50%;width:72px;height:72px;font-size:29px;box-shadow:0 4px 18px #0002;padding:0 0 0 5px}
 #track #drive.live{opacity:0;pointer-events:none}#track #drive.live:focus-visible{opacity:.84}
 .lane{display:grid;text-align:center;justify-items:center;gap:12px;min-width:0}
 .lane select{width:min(100%,268px);font-size:clamp(17px,2.1vw,26px);font-weight:800;text-align:center}
 .lane img{width:min(100%,156px)}
 .lane small{letter-spacing:.18em;font-size:12px;font-weight:800}
 .lane p{margin:0;color:var(--muted);font-variant-numeric:tabular-nums}
 .lane strong{font-size:clamp(15px,1.6vw,23px)}
 .lane .trackIcon{background:none;padding:0;border:none}
 #circuit.landscape{width:min(95%,1420px);grid-template-columns:1fr 1fr;gap:18px;padding-top:10px}
 #circuit.landscape #track{grid-row:2;grid-column:1/-1;width:min(100%,calc((100dvh - 290px)*1.7778));min-width:min(100%,540px);aspect-ratio:16/9;justify-self:center}
 #circuit.landscape .lane{display:flex;justify-content:center}
 #circuit.landscape .lane p,#circuit.landscape .lane strong{display:none}
 #circuit.landscape .lane img{width:54px}
 #circuit.landscape .lane select{font-size:18px}
 #circuit.landscape .lane small{display:none}
 #raceTools{grid-column:1/-1;display:flex;gap:7px;flex-wrap:wrap;justify-content:center;align-items:center}
 #raceTools>*{padding:9px 11px;font-size:14px}
 #raceTools input{width:113px}
 #layersR{width:min(470px,94vw);max-height:92dvh;padding:22px}
 #layersR h2{margin:0;font-size:24px}
 #layersR p{color:var(--muted);font-size:14px;margin:10px 0}
 #layersR .bar{display:flex;align-items:center;justify-content:space-between;gap:8px}
 #layersR .bar input{width:100%;padding:9px}
 #layersR label{min-width:0;display:grid;gap:4px;font-size:12px;color:var(--muted)}
 #layersR .bar button{align-self:end;white-space:nowrap}
 #wallRows{max-height:40dvh;overflow:auto;margin:14px 0 8px;padding-right:5px}
 #wallRows>div{gap:6px;font-size:13px;color:var(--muted);display:grid;grid-template-columns:63px 1fr 40px;align-items:center;padding-bottom:5px}
 #wallRows input{font-size:15px;padding:9px 12px;font-variant-numeric:tabular-nums}
 #wallRows button{padding:8px}
 #layerError{color:#eb7459;min-height:17px;font-size:13px}
 #raceInfo{color:var(--muted);text-align:center;grid-column:1/-1;font-size:13px}

 @media(max-width:1050px){header>nav button{padding:10px 11px}}
 @media(max-width:800px){
 #circuit{grid-template-columns:1fr 1fr;gap:10px}
 #track{grid-row:2;grid-column:1/-1;width:min(95%,max(265px,35dvh));justify-self:center}
 .lane{gap:5px}.lane small,.lane .trackIcon,.lane p{display:none}
 .lane strong{display:none}.lane select{padding:8px;font-size:16px}
 #raceSettings button{font-size:12px;padding:7px}
 header>nav{max-width:100%}header>nav button{font-size:12px;padding:9px 7px;white-space:nowrap}
 #raceTools>*{font-size:12px;padding:8px}
 }
 @media(max-width:390px){header>nav button{font-size:11px;padding:9px 5px}}
 `
 document.head.prepend(style)
 $('header').insertAdjacentHTML('beforeend','<div id="raceSettings"><button id="rSound">Sound</button><button id="rLight">Night</button></div>')
 const section=document.createElement('section')
 section.id='circuit'
 const options=Object.keys(racers).map(n=>'<option>'+n+'</option>').join('')
 section.innerHTML='<div id="gridControls"></div><div id="startR"><div class="scenery" aria-hidden="true"><div></div><div></div></div>'+[0,1].map(i=>`<div class="lane" id="lane${i}"><small>LANE 0${i+1}</small><select aria-label="Racer ${i+1}">${options}</select><button class="trackIcon" aria-label="Choose racer in lane ${i+1}"><img alt=""></button><strong></strong><p></p></div>`).join('<div class="vs">VS</div>')+`</div>
 <div id="raceActions"></div><div id="raceOptions"><label for="rSeed">Seed</label></div>
 <div id="track"><canvas width="1080" height="1920" aria-label="Block race"></canvas><button id="drive"></button></div>
 <div id="raceTools"><select id="shape" aria-label="Video format"><option value="short">Shorts · 9:16</option><option value="wide">Long form · 16:9</option></select><select id="course" aria-label="Goal"><option value="Sprint">Sprint · 1K</option><option value="Classic">Classic · 1M</option><option value="Marathon">Marathon · 1T</option></select>
 <select id="featuredR" aria-label="Featured races"><option value="">Highlights…</option></select>
 <button id="setupR">← Setup</button><button id="swapR">Swap lanes</button><button id="shuffleR">Shuffle</button><button id="again">Replay</button><button id="newR">New seed</button><input id="rSeed" type="number" min="0" max="4294967295" aria-label="Race seed">
 <button id="editR">Layers</button>
 <select id="songR" aria-label="Race soundtrack"><option value="fx">Effects only</option><optgroup label="Bounce piano"><option value="elise">♫ Für Elise</option><option value="joy">♫ Ode to Joy</option><option value="canon">♫ Canon in D</option><option value="star">♫ Twinkle Twinkle</option></optgroup>
 <optgroup label="Electronic arrangements"><option value="army">Seven Nation Army · bass</option><option value="smoke">Smoke on the Water · guitar</option></optgroup>
 <optgroup label="Beats and melodies"><option value="stomp">Stadium stomp · drums</option><option value="arcade">Korobeiniki · arcade</option><option value="king">Mountain King · plucks</option><option value="fifth">Fifth · I · brass</option><option value="cancan">Can-can · reeds</option></optgroup></select>
 <button id="continueR" hidden>Continue song</button><button id="resultR">Skip to finish</button><button id="expandR">Full screen</button><button class="cta" id="saveR" hidden>Download MP4</button><button id="abortR" hidden>Cancel</button></div>
 <div id="raceInfo" role="status"></div>
 <dialog id="layersR" aria-labelledby="layerTitle">
 <div class="bar"><h2 id="layerTitle">Custom layers</h2><button id="closeLayers" aria-label="Close layer editor">×</button></div>
 <p>Set the HP of each layer for both lanes. Higher values take more damage to break.</p>
 <div class="bar"><label>First HP<input type="number" id="firstR" min="1" value="10"></label><label>Multiply by<input type="number" id="growthR" min="1" step=".1" value="3"></label><label>Layers<input type="number" id="countR" min="1" max="32" value="10"></label><button id="generateR">Fill</button></div>
 <div id="wallRows"></div><div id="layerError" role="alert"></div>
 <div class="bar"><button id="addWall">＋ Layer</button><button id="defaultWalls">Reset</button><button class="cta" id="applyWalls">Apply</button></div>
 </dialog>`
 body.append(section)
 const canvas=$('#track canvas'),ctx=canvas.getContext('2d'),drive=$('#drive'),info=$('#raceInfo')
 const selectors=Array.from(section.querySelectorAll('.lane select')),course=$('#course'),seed=$('#rSeed')
 selectors.forEach((el,i)=>el.value=Object.hasOwn(racers,params.get('racer'+i))?params.get('racer'+i):['Fibonacci','Golden Ratio'][i])
 course.value=Object.hasOwn(goals,params.get('course'))?params.get('course'):'Classic'
 const shape=$('#shape')
 shape.value=params.get('shape')==='wide'?'wide':'short'
 const song=$('#songR'),editor=$('#layersR'),rows=$('#wallRows'),error=$('#layerError')
 song.value=Array.from(song.options).some(o=>o.value===params.get('song'))?params.get('song'):'elise'
 let startNote=Math.min(scoreLength(song.value)-1,Number(params.get('note'))>>>0)
 startNote=Math.max(0,startNote)
 const incoming=params.get('layers')?.split('.').map(Number)
 let custom=validLayers(incoming)?incoming:null
 function markLayers(){
  $('#editR').textContent=custom?'Edit '+custom.length+' layers':'Custom layers'
  course.options[3].hidden=!custom
  if(custom)course.value='Custom'
 }
 course.add(new Option('Custom','Custom'))
 let preset=course.value
 markLayers()
 const values=()=>Array.from(rows.querySelectorAll('input'),x=>Number(x.value))
 function fillWalls(list){
  error.textContent=''
  rows.replaceChildren()
  list.forEach((v,i)=>{
   const row=document.createElement('div')
   row.innerHTML='<span>Layer '+(i+1)+'</span><input type="number" min="1" max="1000000000000" aria-label="Layer '+(i+1)+' HP"><button aria-label="Remove layer '+(i+1)+'">−</button>'
   row.querySelector('input').value=v
   const del=row.querySelector('button')
   del.disabled=list.length===1
   del.onclick=()=>fillWalls(values().filter((_,j)=>j!==i))
   rows.append(row)
  })
  $('#addWall').disabled=list.length>=32
 }
 $('#editR').onclick=()=>{
  if(live)toggle()
  fillWalls(m.walls);$('#firstR').value=m.walls[0];$('#countR').value=m.walls.length
  editor.showModal();rows.scrollTop=0
 }
 $('#closeLayers').onclick=()=>editor.close()
 $('#defaultWalls').onclick=()=>{
  const defaults=race({...m.config,layers:null,course:preset}).walls
  fillWalls(defaults)
  $('#firstR').value=defaults[0];$('#countR').value=defaults.length
 }
 $('#addWall').onclick=()=>{
  const list=values();list.push(Math.min(1e12,list.at(-1)*2))
  fillWalls(list);rows.lastChild.querySelector('input').focus()
 }
 $('#generateR').onclick=()=>{
  const a=+$('#firstR').value,g=+$('#growthR').value,k=+$('#countR').value
  if(!Number.isInteger(k)||k<1||k>32||!validLayers([a])||g<1||!Number.isFinite(g)){error.textContent='Use 1–32 layers, whole HP and a multiplier of at least 1.';return}
  fillWalls(Array.from({length:k},(_,j)=>Math.min(1e12,Math.round(a*g**j))))
  rows.scrollTop=0
 }
 $('#applyWalls').onclick=()=>{
  if(!validLayers(values())){error.textContent='Each layer needs 1 to 1 trillion whole HP.';return}
  custom=values();markLayers();editor.close();reset()
 }
 const roll=()=>crypto.getRandomValues(new Uint32Array(1))[0]
 seed.value=params.has('raceSeed')?+params.get('raceSeed')>>>0:params.get('mode')==='race'&&params.has('seed')?+params.get('seed')>>>0:44
 const view={night:params.get('night')==='1'}
 const original={key:window.onkeydown,text:window.render_game_to_text,advance:window.advanceTime,title:document.title,word:brand.innerHTML}
 let animation,battleQuery,m,active=false,live=false,mute=false,last,carry,post,ac,limiter,job
 function sync(){
  if(!active||!location.protocol.startsWith('http'))return
  const q=new URLSearchParams({mode:'race',racer0:selectors[0].value,racer1:selectors[1].value,shape:shape.value,course:preset,song:song.value,raceSeed:seed.value,night:+view.night})
  if(startNote)q.set('note',startNote)
  if(custom)q.set('layers',custom.join('.'))
  history.replaceState({battleQuery},'','?'+q)
 }
 function buttons(){
  const ready=!live&&!m.tick
  section.classList.toggle('gridStart',ready)
  if(ready!==($('#drive').parentElement.id==='raceActions')){
   if(ready){
    $('#gridControls').append(shape,course,$('#editR'),song)
    $('#raceActions').append($('#shuffleR'),drive,$('#swapR'))
    $('#raceOptions').append(seed,$('#newR'),$('#resultR'),featured)
   }else{
    $('#track').append(drive)
    $('#raceTools').prepend($('#setupR'),shape,course,$('#editR'),song,featured,$('#shuffleR'),$('#swapR'),seed,$('#newR'),$('#resultR'))
   }
  }
  $('#rSound').setAttribute('aria-pressed',!mute)
  $('#rLight').setAttribute('aria-pressed',view.night)
  drive.textContent=ready?'▶  Start race':live?'Ⅱ':m.over?'↻':'▶'
  drive.classList.toggle('live',live)
  drive.setAttribute('aria-label',live?'Pause race':m.over?'Replay race':m.tick?'Resume race':'Start race')
  drive.hidden=m.over
  $('#resultR').hidden=m.over;$('#saveR').hidden=!m.over;$('#saveR').disabled=!!job
  const next=startNote+(m.notes||0),total=scoreLength(song.value)
  const more=$('#continueR')
  more.hidden=!m.over||next>=total
  more.textContent='Continue song · '+(next+1)+'/'+total
  $('#abortR').hidden=!job
  $('#rSound').textContent=mute?'Sound off':'Sound on'
  $('#rLight').textContent=view.night?'Day':'Night'
  if(!job)info.textContent=m.over?(m.winner<0?'Tie':m.lanes[m.winner].name+' wins')+' · '+(m.tick/120).toFixed(2)+' s':live?'First across the line wins':m.tick?'Paused':'Pick two racers and press play'
 }
 const rights=document.createElement('small')
 rights.style.cssText='grid-column:1/-1;text-align:center;color:var(--muted)'

 section.append(rights)
 function musicInfo(){
  const length=scoreLength(song.value)
  rights.hidden=!length
  rights.textContent=length?'One note per bounce · '+(startNote?'From note '+(startNote+1)+' of ':'')+length+(startNote?'':' notes'):''
  if(['army','smoke'].includes(song.value))rights.textContent+=' · Synth arrangement included in MP4. Check music rights before publishing.'
  if(song.value==='canon')rights.append(' · ',Object.assign(document.createElement('a'),{href:'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1700',textContent:'Adapted from Jim Paterson · CC BY 3.0',target:'_blank',rel:'noopener'}))
 }
 const draw=()=>raceDraw(ctx,m,post,view)
 function reset(){
  if(ac){ac.close();ac=null}
  live=false;carry=post=0;seed.value=Number(seed.value)>>>0
  const wide=shape.value==='wide'
  section.classList.toggle('landscape',wide)
  canvas.width=wide?1920:1080;canvas.height=wide?1080:1920
  m=race({wide,startNote,names:selectors.map(e=>e.value),course:preset,layers:custom,song:song.value==='fx'?null:song.value,seed:+seed.value})
  for(const l of m.lanes){
   const lane=$('#lane'+l.i),icon=document.createElement('canvas')
   icon.width=icon.height=360
   raceOrb(icon.getContext('2d'),l.name,180,165,111)
   lane.querySelector('img').src=icon.toDataURL()
   lane.style.setProperty('--accent',racers[l.name][0])
   backdrop($('#startR .scenery').children[l.i],l.name,racers[l.name][0],({fib:'∞',phi:'φ',die:'⚄',orbit:'◎',sun:'☀',bolt:'ϟ',drill:'▼',pack:'∴',grow:'✳',tempo:'»',fuse:'✹',echo:'◉',magnet:'∩',carry:'+',saw:'⚙',comet:'☄',portal:'◎',frost:'❄',pascal:'△',prism:'◭',pendulum:'◒'})[racers[l.name][4]]||racers[l.name][4],l.i)
   lane.querySelector('strong').textContent=l.rule
   lane.querySelector('p').textContent=l.detail
  }
  musicInfo();sync();buttons();draw()
 }
 function audio(){
  if(mute)return
  if(!ac){ac=new AudioContext();limiter=ac.createDynamicsCompressor();limiter.threshold.value=-9;limiter.attack.value=.002;limiter.connect(ac.destination)}
  ac.resume()
 }
 function play(e,delay){
  const wav=raceSound(e),buf=ac.createBuffer(2,wav[0].length,48000)
  wav.forEach((a,j)=>buf.copyToChannel(a,j))
  const src=ac.createBufferSource();src.buffer=buf;src.connect(limiter);src.start(ac.currentTime+delay)
 }
 function toggle(){
  if(m.over)reset()
  live=!live
  if(live){last=performance.now();audio()}else ac?.suspend()
  buttons()
 }
 function advance(ms){
  if(!live||!active)return
  carry+=ms*.12
  const from=m.events.length
  while(carry>=1&&post<186){if(m.over)post++;else raceTick(m);carry--}
  if(ms<250&&ac&&!mute)for(const e of m.events.slice(from))play(e,(e.n-m.events[from].n)/120)
  draw()
  if(post>=186){live=false;buttons()}
 }
 function frame(now){
  if(!active)return
  advance(Math.max(0,Math.min(80,now-last)));last=now
  animation=requestAnimationFrame(frame)
 }
 for(const [i,el] of selectors.entries()){
  el.onchange=reset
  $('#lane'+i+' button').onclick=()=>{if(el.showPicker)el.showPicker();else el.focus()}
 }
 $('#setupR').onclick=reset
 $('#swapR').onclick=()=>{
  const [a,b]=selectors
  const value=a.value
  a.value=b.value
  b.value=value
  reset()
 }
 course.onchange=()=>{if(course.value==='Custom')return;custom=null;preset=course.value;markLayers();reset()}
 const featured=$('#featuredR')
 const picks=[
  ['Flare','Halo',14,'wide','elise'],
  ['Fibonacci','Golden Ratio',69,'short','joy'],
  ['Pack','Drill',65,'short','canon'],
  ['Square','Dice',31,'wide','star'],
  ['Pendulum','Prism',18,'short','arcade'],
  ['Frost','Fuse',4,'wide','army'],
  ['Portal','Echo',4,'short','smoke'],
  ['Magnet','Comet',76,'wide','king'],
  ['Pascal','Carry',4,'short','fifth'],
  ['Tempo','Saw',27,'short','stomp']
 ]
 picks.forEach(([a,b,,,track],i)=>featured.add(new Option(a+' vs '+b+' · '+song.querySelector('[value="'+track+'"]').textContent,i)))
 featured.onchange=()=>{
  if(featured.value==='')return
  const [a,b,id,format,track]=picks[+featured.value]
  featured.selectedIndex=0
  selectors[0].value=a;selectors[1].value=b;seed.value=id
  custom=null;preset=course.value='Classic';markLayers()
  startNote=0;shape.value=format;song.value=track
  reset();toggle()
 }
 shape.onchange=seed.onchange=reset
 song.onchange=()=>{
  startNote=m.config.startNote=0
  musicInfo()
  const selected=song.value==='fx'?null:song.value
  m.config.song=selected
  let note=0
  for(const e of m.events){
   e.song=selected
   if(e.note!=null)e.note=note++
  }
  sync();buttons()
 }
 $('#rSound').onclick=()=>{mute=!mute;if(mute)ac?.suspend();else if(live)audio();buttons()}
 $('#rLight').onclick=()=>{view.night=!view.night;sync();draw();buttons()}
 $('#expandR').onclick=()=>document.fullscreenElement?document.exitFullscreen():canvas.requestFullscreen()
 $('#resultR').onclick=()=>{live=false;ac?.close();ac=null;while(!m.over)raceTick(m);post=186;draw();buttons()}
 $('#continueR').onclick=()=>{
  startNote+=m.notes||0;seed.value=roll();reset();toggle()
 }
 $('#again').onclick=()=>{reset();toggle()}
 $('#newR').onclick=()=>{startNote=0;seed.value=roll();reset()}
 $('#shuffleR').onclick=()=>{
  startNote=0
  const [a,b]=selectors;a.selectedIndex=roll()%a.length
  b.selectedIndex=(a.selectedIndex+1+roll()%(a.length-1))%a.length
  seed.value=roll();reset()
 }
 $('#abortR').onclick=()=>job?.abort()
 $('#saveR').onclick=async()=>{
  const session={...m,config:{...m.config},events:m.events.map(e=>({...e}))}
  job=new AbortController();buttons()
  try{
   const blob=await movie(session,{...view},v=>info.textContent='Rendering '+v+'%',job.signal,{series:race,tick:raceTick,drawSeries:raceDraw,sound:raceSound})
   const a=document.createElement('a')
   a.href=URL.createObjectURL(blob);a.download=session.config.names.join('-vs-')+'-'+session.config.course+'-'+session.config.seed+(session.config.wide?'-wide':'-short')+'.mp4';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
   info.textContent='MP4 ready · '+(blob.size/1e6).toFixed(1)+' MB'
  }catch(e){info.textContent=e.message}
  finally{job=null;$('#saveR').disabled=false;$('#abortR').hidden=true}
 }
 drive.onclick=canvas.onclick=toggle
 function switchMode(on){
  if(active===on)return
  active=on
  body.classList.toggle('racing',on)
  if(on)$('main').before(section);else body.append(section)
  tab.setAttribute('aria-checked',on)
  brand.title=on?'Switch to Orb Battle Ground':'Switch to Orb Racer'
  brand.setAttribute('aria-label',brand.title)
  brand.innerHTML=on?'<span class="logo"></span><b>Orb</b> <b>Racer</b>':original.word
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   brand.querySelector('.logo').animate([{transform:'translateX(-12px) rotate(-280deg) scale(.6)'},{transform:'translateX(9px) rotate(30deg) scale(1.16)',offset:.72},{}],{duration:550,easing:'ease-out'})
   for(const el of brand.querySelectorAll('b'))el.animate([{opacity:0,transform:'translateX(-23px) skew(-28deg)'},{}],{duration:410,easing:'ease-out'})
  }
  if(on){
   battleQuery=location.search
   pause()

   document.title='Orb Racer · Block race'
   window.onkeydown=e=>{if(editor.open||body.matches('.home,.dashboard')||e.target.matches('input,select,button'))return;if(e.code==='Space'){e.preventDefault();toggle()}if(e.code==='KeyF')$('#expandR').click()}
   window.advanceTime=advance
   window.render_game_to_text=()=>JSON.stringify({mode:'race',wide:m.config.wide,layers:m.walls,song:song.value,startNote,notes:m.notes||0,playing:live,seed:m.config.seed,course:course.value,tick:m.tick,done:m.over,winner:m.winner,coordinates:'lane local pixels, y down from top',lanes:m.lanes.map(l=>({name:l.name,cleared:l.level,hp:l.hp,balls:l.balls.map(b=>({x:b.x,y:b.y-l.scroll,power:Math.round(b.power)}))}))})
   if(!m)reset();else {sync();buttons();draw()}
   last=performance.now();animation=requestAnimationFrame(frame)
  }else{
   cancelAnimationFrame(animation);live=false;ac?.suspend()
   document.title=original.title;window.onkeydown=original.key;window.render_game_to_text=original.text;window.advanceTime=original.advance
   restore()
  }
 }
 return {
  pause(){if(live)toggle()},
  leave(){switchMode(false)},
  enter(){switchMode(true);sync()},
  setup(){switchMode(true);reset()},
  config(){return m.config},
  replay(trial){
   selectors.forEach((el,i)=>el.value=trial.names[i])
   seed.value=trial.seed
   preset=course.value=trial.course
   custom=trial.layers
   markLayers()
   reset();toggle()
  }
 }
}
