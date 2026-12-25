import {backdrop} from './scenery.mjs'
import {race,racers,goals,raceTick,validLayers} from './race.mjs'
import {raceDraw,raceOrb} from './raceart.mjs'
import {raceSound,scoreLength} from './raceaudio.mjs'
import {movie} from './movie.mjs'
export function installRace({params,pause,restore,pick,shelf}){
 const $=q=>document.querySelector(q),body=document.body,brand=$('.brand')
 const tab=$('#racer')
 const style=document.createElement('style')
 style.textContent=`
 body.racing main,body:not(.racing) #circuit{display:none!important}
 #settingsButton{justify-self:end;display:flex;gap:6px}
 #circuit{width:min(96%,1270px);margin:12px auto 22px;display:grid;grid-template-columns:minmax(0,1fr) clamp(290px,min(48vw,calc((100dvh - 265px)*1080/1420)),560px) minmax(0,1fr);align-items:center;gap:16px 3vw}
 #track{grid-column:2;grid-row:1;position:relative;aspect-ratio:1080/1420;border-radius:17px;overflow:hidden;box-shadow:0 0 0 1px var(--line)}
 #track canvas{top:0;width:100%;height:100%;left:0}
 .lane{display:grid;text-align:center;justify-items:center;gap:12px;min-width:0}
 .lane .choose{width:min(100%,268px);font-size:clamp(17px,2.1vw,26px);font-weight:800;text-align:center}
 .lane img{width:min(100%,156px)}
 .lane small{letter-spacing:.18em;font-size:12px;font-weight:800}
 .lane p{margin:0;color:var(--muted);font-variant-numeric:tabular-nums}
 .lane strong{font-size:clamp(15px,1.6vw,23px)}
 .lane .trackIcon{background:none;padding:0;border:none}
 #circuit.landscape:not(.gridStart){width:min(96%,1700px);grid-template-columns:minmax(0,1fr) min(100% - 432px,max(540px,(100dvh - 242px)*16/9)) minmax(0,1fr);gap:16px}
 #circuit.landscape #track{width:100%;aspect-ratio:16/9;justify-self:center}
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
 #circuit,#circuit.landscape:not(.gridStart){grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
 #track{grid-row:2;grid-column:1/-1;width:min(100%,max(320px,(100dvh - 280px)*1080/1420),460px);justify-self:center}
 .lane{gap:5px}.lane small,.lane .trackIcon,.lane p{display:none}
 .lane strong{display:none}.lane .choose{padding:8px;font-size:16px}
 #settingsButton button{font-size:12px;padding:7px}
 header>nav{max-width:100%}header>nav button{font-size:12px;padding:9px 7px;white-space:nowrap}
 #raceTools>*{font-size:12px;padding:8px}
 }
 @media(max-width:390px){header>nav button{font-size:11px;padding:9px 5px}}
 #circuit #musicR{display:flex;align-items:center;gap:9px;font-size:14px;color:var(--muted)}
 #musicR select{width:178px;color:#f3f5ff}
 body.light #musicR select{color:#161827}
 #gridControls #shuffleR{display:flex;gap:8px;align-items:center;justify-content:center}
 #gridControls #shuffleR svg{width:18px;height:18px}
 #circuit.gridStart #raceActions{display:flex}
 #circuit.gridStart #raceActions #drive{max-width:320px}
 #layersR #course{font-size:14px;padding:8px;width:38%}
 #layersR .bar h2{font-size:19px}
 @media(max-width:720px){
  #circuit.gridStart #gridControls{display:grid;grid-template-columns:1fr 1fr;width:min(100%,430px)}
  #circuit #gridControls #editR{grid-column:auto}
  #gridControls>*{width:100%;min-width:0;height:42px}
  #circuit #musicR{font-size:0;gap:0}
  #circuit #musicR select{width:100%;height:100%}
 }
 `
 document.head.prepend(style)
 const section=document.createElement('section')
 section.id='circuit'
 const names=Object.keys(racers)
 section.innerHTML='<div id="startR"><div class="scenery" aria-hidden="true"><div></div><div></div></div>'+[0,1].map(i=>`<div class="lane" id="lane${i}"><small>LANE 0${i+1}</small><button class="choose"></button><button class="trackIcon" aria-label="Choose racer in lane ${i+1}"><img alt=""></button><p></p></div>`).join('<div class="vs">VS</div>')+`</div>
 <div id="raceActions"></div>
 <div id="gridControls"></div>
 <div id="raceQuick" class="quick" role="group" aria-label="Race options">
 <button id="quickNight">Midnight track</button>
 <button id="quickSound">Sound</button>
 <label id="trackSeed">Seed </label>
 </div><div id="raceOptions"></div>
 <div id="track"><canvas width="1080" height="1920" aria-label="Block race"></canvas><button id="drive"></button></div>
 <div class="player" id="racePlayer"></div><div id="raceTools"><select id="shape" aria-label="Video format"><option value="short">Shorts · 9:16</option><option value="wide">Long form · 16:9</option></select><select id="course" aria-label="Goal"><option value="Sprint">Sprint · 1K</option><option value="Classic">Classic · 1M</option><option value="Marathon">Marathon · 1T</option></select>
 <button id="setupR">← Setup</button><button id="swapR">Swap lanes</button><button id="shuffleR">Shuffle</button><button id="newR">New seed</button><input id="rSeed" type="number" min="0" max="4294967295" aria-label="Race seed">
 <button id="editR">Layers</button>
 <select id="songR" aria-label="Race soundtrack"><option value="fx">Effects only</option><optgroup label="Synth &amp; bass"><option value="metamorphosis">METAMORPHOSIS</option><option value="countdown">The Final Countdown</option><option value="dreams">Sweet Dreams (Are Made of This)</option><option value="dust">Another One Bites the Dust</option></optgroup><optgroup label="Pop piano"><option value="runaway">Runaway</option><option value="clocks">Clocks</option><option value="blinding">Blinding Lights</option></optgroup><optgroup label="Bounce piano"><option value="elise">♫ Für Elise</option><option value="joy">♫ Ode to Joy</option><option value="canon">♫ Canon in D</option><option value="star">♫ Twinkle Twinkle</option></optgroup>
 <optgroup label="Electronic arrangements"><option value="army">Seven Nation Army · bass</option><option value="smoke">Smoke on the Water · guitar</option></optgroup>
 <optgroup label="Beats and melodies"><option value="stomp">Stadium stomp · drums</option><option value="arcade">Korobeiniki · arcade</option><option value="king">Mountain King · plucks</option><option value="fifth">Fifth · I · brass</option><option value="cancan">Can-can · reeds</option></optgroup></select>
 <button id="continueR" hidden>Continue song</button><button id="resultR">Skip to result</button><button id="expandR">Full screen</button><button id="keepRace" hidden>Save race</button><button class="cta" id="saveR" hidden>Download MP4</button><button id="abortR" hidden>Cancel</button></div>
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
 const selectors=[{},{}],course=$('#course'),seed=$('#rSeed')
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
  $('#editR').textContent='Layers · '+(custom?.length||race({names:[],course:preset}).walls.length)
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
  course.value=preset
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
  if(course.value!=='Custom')preset=course.value
  custom=values()
  if(custom.join()===race({names:[],course:preset}).walls.join())custom=null
  course.value=preset;markLayers();editor.close();updateRace()
 }
 const roll=()=>crypto.getRandomValues(new Uint32Array(1))[0]
 seed.value=params.has('raceSeed')?+params.get('raceSeed')>>>0:params.get('mode')==='race'&&params.has('seed')?+params.get('seed')>>>0:44
 const view={night:params.get('night')==='1'}
 const original={key:window.onkeydown,text:window.render_game_to_text,advance:window.advanceTime,title:document.title,word:brand.querySelector('b').textContent}
 let animation,battleQuery,m,active=false,live=false,mute=false,last,carry,post,ac,limiter,job
 function raceQuery(){
  const q=new URLSearchParams({mode:'race',racer0:selectors[0].value,racer1:selectors[1].value,shape:shape.value,course:preset,song:song.value,raceSeed:seed.value,night:+view.night})
  if(startNote)q.set('note',startNote)
  if(custom)q.set('layers',custom.join('.'))
  return q
 }
 function sync(){
  if(!active||!location.protocol.startsWith('http'))return
  const q=raceQuery()
  if(body.matches('.preferences'))q.set('settings','1')
  history.replaceState({battleQuery},'','?'+q)
 }
 $('#shuffleR').prepend($('#mix svg').cloneNode(true))
 $('#swapR').prepend($('#swap svg').cloneNode(true))
 $('#expandR').replaceChildren($('#full svg').cloneNode(true))
 $('#expandR').setAttribute('aria-label','Full screen')
 $('#racePlayer').append(info,$('#expandR'))
 $('#layerTitle').after(course)
 const music=document.createElement('label')
 music.id='musicR';music.textContent='Music';music.append(song)
 $('#trackSeed').append(seed)
 $('#quickNight').onclick=()=>$(view.night?'#rPaper':'#rLight').click()
 $('#quickSound').onclick=()=>$('#rSound').click()
 seed.onkeydown=e=>{if(e.key==='Enter')seed.blur()}
 $('#gridControls').append(shape,$('#editR'),music)
 function preferences(open){
  body.classList.toggle('preferences',open)
  $('#settingsButton').setAttribute('aria-pressed',open)
  if(open&&!active)return
  if(open){
   $('#seedPref').append(seed)
   $('#formatPref').append(shape);$('#songPref').append(song)
   $('#trackPreview').src=canvas.toDataURL()
   $('#donePrefs').focus()
  }else if(shape.closest('#formatPref')){
   $('#trackSeed').append(seed)
   $('#gridControls').prepend(shape);music.append(song)
  }
  sync()
 }
 let started=false
 function buttons(){
  const ready=!started&&!live&&!m.tick
  section.classList.toggle('gridStart',ready)
  section.classList.toggle('pausedRace',!ready&&!live&&!m.over)
  if(ready!==($('#drive').parentElement.id==='raceActions')){
   if(ready){
    $('#raceActions').append($('#shuffleR'),drive,$('#swapR'))
    $('#raceOptions').append($('#resultR'))
   }else{
    $('#racePlayer').prepend(drive)
    $('#raceTools').prepend($('#setupR'),$('#shuffleR'),$('#newR'),$('#resultR'))
   }
  }
  $('#quickSound').setAttribute('aria-pressed',!mute)
  $('#quickNight').setAttribute('aria-pressed',view.night)
  $('#rSound').setAttribute('aria-pressed',!mute)
  $('#rLight').setAttribute('aria-pressed',view.night)
  $('#rPaper').setAttribute('aria-pressed',!view.night)
  drive.textContent=ready?'Start race':live?'Pause':m.over?'Replay':'Resume'
  drive.classList.toggle('live',live)
  drive.setAttribute('aria-label',live?'Pause race':m.over?'Replay race':ready?'Start race':'Resume race')

  $('#resultR').hidden=m.over;$('#saveR').hidden=!m.over;$('#saveR').disabled=!!job
  const total=scoreLength(song.value),next=total?(startNote+m.notes)%total:0
  const more=$('#continueR')
  more.hidden=!m.over||!total
  more.textContent='Continue song · '+(next+1)+'/'+total
  $('#abortR').hidden=!job
  $('#rSound').title=mute?'Enable preview sound':'Mute preview sound'
  if(body.matches('.preferences'))$('#trackPreview').src=canvas.toDataURL()
  shelf.bind($('#keepRace'),true,m.over?{
   query:String(raceQuery()),type:(custom?'Custom':preset)+' · '+m.walls.length+' layers',
   result:(m.winner<0?'Tie':m.lanes[m.winner].name+' wins')+' · '+(m.tick/120).toFixed(2)+' s'
  }:null)
  if(!job)info.textContent=m.over?(m.winner<0?'Tie':m.lanes[m.winner].name+' wins')+' · '+(m.tick/120).toFixed(2)+' s':live?'First across the line wins':!ready?'Paused':'Pick two racers and press play'
 }
 const rights=document.createElement('small')
 rights.id='songInfo'
 $('#songPref').after(rights)
 function musicInfo(){
  const length=scoreLength(song.value)
  rights.hidden=!length
  rights.textContent=length?'Layer bounces only · '+(startNote?'From note '+(startNote+1)+' of ':'')+length+(startNote?'':' notes'):''
  if(['army','smoke','runaway','clocks','blinding','metamorphosis','countdown','dreams','dust'].includes(song.value))rights.textContent+=' · Synth arrangement included in MP4. Check music rights before publishing.'
  if(song.value==='canon')rights.append(' · ',Object.assign(document.createElement('a'),{href:'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1700',textContent:'Adapted from Jim Paterson · CC BY 3.0',target:'_blank',rel:'noopener'}))
 }
 // Reframe the studio view. Full screen and exports retain the full Short.
 const draw=()=>{
  const wide=m.config.wide
  const width=wide?1920:1080,height=wide?1080:document.fullscreenElement===canvas?1920:1420
  if(canvas.width!==width)canvas.width=width
  if(canvas.height!==height)canvas.height=height
  raceDraw(ctx,m,post,view)
 }
 document.addEventListener('fullscreenchange',()=>{if(active&&m)draw()})
 function updateRace(){
  const resume=live||m.over&&!body.matches('.preferences')
  reset(!section.matches('.gridStart'))
  if(resume)toggle()
 }
 function reset(inPlayer=false){
  if(ac){ac.close();ac=null}
  started=inPlayer;live=false;carry=post=0;seed.value=Number(seed.value)>>>0
  const wide=shape.value==='wide'
  section.classList.toggle('landscape',wide)
  m=race({wide,startNote,names:selectors.map(e=>e.value),course:preset,layers:custom,song:song.value==='fx'?null:song.value,seed:+seed.value})
  for(const l of m.lanes){
   const lane=$('#lane'+l.i)
   lane.querySelector('.trackIcon img').src=portrait(l.name)
   const choice=lane.querySelector('.choose')
   const label=document.createElement('span')
   label.textContent=l.name
   const rule=document.createElement('small')
   rule.className='rule'
   rule.textContent=l.rule
   label.append(rule)
   choice.replaceChildren(lane.querySelector('.trackIcon img').cloneNode(),label)
   lane.querySelector('.choose').setAttribute('aria-label','Change '+l.name)
   lane.style.setProperty('--accent',racers[l.name][0])
   backdrop($('#startR .scenery').children[l.i],l.name,racers[l.name][0],({fib:'∞',phi:'φ',die:'⚄',orbit:'◎',sun:'☀',bolt:'ϟ',drill:'▼',pack:'∴',grow:'✳',tempo:'»',fuse:'✹',echo:'◉',magnet:'∩',carry:'+',saw:'⚙',comet:'☄',portal:'◎',frost:'❄',pascal:'△',prism:'◭',pendulum:'◒'})[racers[l.name][4]]||racers[l.name][4],l.i)
   lane.querySelector('p').replaceChildren(Object.assign(document.createElement('b'),{textContent:l.rule}),l.detail)
  }
  musicInfo();sync();draw();buttons()
 }
 function audio(){
  if(mute)return
  if(!ac){ac=new AudioContext();limiter=ac.createDynamicsCompressor();limiter.threshold.value=-9;limiter.attack.value=.002;limiter.connect(ac.destination)}
  ac.resume()
 }
 let lastNote
 function play(e,when){
  const wav=raceSound(e)
  if(!wav[0].length)return
  const buf=ac.createBuffer(2,wav[0].length,48000)
  wav.forEach((a,j)=>buf.copyToChannel(a,j))
  const src=ac.createBufferSource()
  src.buffer=buf
  if(e.note==null){src.connect(limiter);src.start();return}
  // Release the previous voice over a few samples to avoid a hard cut.
  // The new attack starts in the very frame that draws the collision.
  const at=Math.max(when,ac.currentTime)
  if(lastNote?.src.context===ac){
   lastNote.gain.gain.setValueAtTime(1,at)
   lastNote.gain.gain.linearRampToValueAtTime(0,at+.003)
   lastNote.src.stop(at+.003)
  }
  const gain=ac.createGain()
  src.connect(gain);gain.connect(limiter)
  lastNote={src,gain}
  src.start(at)
 }
 function toggle(){
  if(m.over)reset(true)
  started=true;live=!live
  if(live){last=performance.now();audio()}else ac?.suspend()
  buttons()
 }
 function advance(ms){
  if(!live||!active)return
  carry+=ms*.12
  const from=m.events.length
  while(carry>=1&&post<186){if(m.over)post++;else raceTick(m);carry--}
  if(ac&&!mute&&ms<250){
   // Preserve sub-frame spacing when two landings occur in one repaint.
   const base=ac.currentTime
   let first
   for(let i=from;i<m.events.length;i++){
    const e=m.events[i]
    if(e.song&&e.note==null)continue
    first??=e.n
    play(e,base+(e.n-first)/120)
   }
  }
  draw()
  if(post>=186){live=false;buttons()}
 }
 function frame(now){
  if(!active)return
  advance(Math.max(0,Math.min(80,now-last)));last=now
  animation=requestAnimationFrame(frame)
 }
 const portraits=new Map()
 function portrait(name){
  if(!portraits.has(name)){
   const icon=document.createElement('canvas')
   icon.width=icon.height=360
   raceOrb(icon.getContext('2d'),name,180,165,111)
   portraits.set(name,icon.toDataURL())
  }
  return portraits.get(name)
 }
 // Broad Classic pace labels, not predictions of the selected seed.
 const pace=n=>['Echo','Tempo','Pendulum','Magnet','Halo','Frost','Portal'].includes(n)?'Slow':
  ['Double','Square','Factorial','Bolt','Golden Ratio','Pascal','Flare','Drill'].includes(n)?'Fast':
  n==='Dice'?'Variable':'Steady'
 const group=n=>['Fibonacci','Golden Ratio','Double','Square','Factorial','Pascal'].includes(n)?'Sequences':
  ['Pack','Drill','Halo','Flare','Echo'].includes(n)?'Multi-hit':'Special'
 for(const [i,el] of selectors.entries()){
  const lane=$('#lane'+i)
  lane.querySelector('.choose').onclick=lane.querySelector('.trackIcon').onclick=()=>{
   if(live)toggle()
   pick({
    title:'Choose an orb · Lane '+(i+1),filters:['All','Sequences','Multi-hit','Special'],
    current:el.value,total:names.length,plural:'racers',placeholder:'Search racers, abilities or pace',
    portrait,rule:n=>pace(n)+' · '+racers[n][1],
    search:(filter,q)=>names.filter(n=>(filter==='All'||filter===group(n))&&
     [n,pace(n),...racers[n].slice(1,3)].join(' ').toLowerCase().includes(q.trim().toLowerCase())),
    choose:name=>{el.value=name;updateRace();lane.querySelector('.choose').focus({preventScroll:true})}
   })
  }
 }
 $('#setupR').onclick=()=>reset()
 $('#swapR').onclick=()=>{
  const [a,b]=selectors
  const value=a.value
  a.value=b.value
  b.value=value
  reset()
 }
 course.onchange=()=>{
  const list=course.value==='Custom'?custom:race({names:[],course:course.value}).walls
  fillWalls(list);$('#firstR').value=list[0];$('#countR').value=list.length
 }
 editor.onclose=()=>{course.value=custom?'Custom':preset}
 shape.onchange=updateRace
 seed.onchange=()=>{
  if(seed.value===''||!seed.validity.valid)seed.value=m.config.seed
  else if(+seed.value!==m.config.seed)updateRace()
 }
 song.onchange=()=>{
  startNote=m.config.startNote=0
  musicInfo()
  const selected=song.value==='fx'?null:song.value
  // Re-score past contacts for export without advancing the race.
  const replay=race({...m.config,song:selected})
  while(replay.tick<m.tick&&!replay.over)raceTick(replay)
  m=replay
  if(ac){ac.close();ac=null;lastNote=null}
  if(live)audio()
  sync();buttons()
 }
 $('#rSound').onclick=()=>{mute=!mute;if(mute){ac?.close();ac=null;lastNote=null}else if(live)audio();buttons()}
 for(const id of ['rPaper','rLight'])$('#'+id).onclick=()=>{view.night=id==='rLight';sync();draw();buttons()}
 $('#expandR').onclick=()=>document.fullscreenElement?document.exitFullscreen():canvas.requestFullscreen()
 $('#resultR').onclick=()=>{live=false;ac?.close();ac=null;while(!m.over)raceTick(m);post=186;draw();buttons()}
 $('#continueR').onclick=()=>{
  startNote=(startNote+m.notes)%scoreLength(song.value);seed.value=roll();reset(true);toggle()
 }
 $('#newR').onclick=()=>{startNote=0;seed.value=roll();updateRace()}
 $('#shuffleR').onclick=()=>{
  startNote=0
  const i=roll()%names.length
  selectors[0].value=names[i]
  selectors[1].value=names[(i+1+roll()%(names.length-1))%names.length]
  seed.value=roll();updateRace()
 }
 $('#abortR').onclick=()=>job?.abort()
 $('#saveR').onclick=async()=>{
  const session={...m,config:{...m.config},events:m.events.map(e=>({...e}))}
  job=new AbortController();buttons()
  try{
   const blob=await movie(session,{...view},v=>info.textContent='Rendering '+v+'%',job.signal,{series:race,tick:raceTick,drawSeries:raceDraw,sound:raceSound,alignAudio:true})
   const a=document.createElement('a')
   a.href=URL.createObjectURL(blob);a.download=session.config.names.join('-vs-')+'-'+session.config.course+'-'+session.config.seed+(session.config.wide?'-wide':'-short')+'.mp4';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
   info.textContent='MP4 ready · '+(blob.size/1e6).toFixed(1)+' MB'
  }catch(e){info.textContent=e.message}
  finally{job=null;$('#saveR').disabled=false;$('#abortR').hidden=true}
 }
 drive.onclick=canvas.onclick=()=>{toggle();drive.focus({preventScroll:true})}
 function switchMode(on){
  if(active===on)return
  active=on
  body.classList.toggle('racing',on)
  if(on)$('main').before(section);else body.append(section)
  tab.setAttribute('aria-checked',on)
  tab.querySelector('span').textContent=on?'Orb Battle':'Orb Racer'
  tab.title=on?'Switch to Orb Battle Ground':'Switch to Orb Racer'
  tab.setAttribute('aria-label',tab.title)
  brand.setAttribute('aria-label',on?'Orb Racer':'Orb Battle Ground')
  const wordmark=brand.querySelector('b')
  wordmark.textContent=on?'Orb ':original.word
  if(on){
   const name=document.createElement('em')
   name.textContent='Racer'
   wordmark.append(name)
  }
  brand.href=on?'?site=racer':'./'
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   for(const el of brand.querySelectorAll('b'))el.animate([{opacity:0,transform:'translateX(-23px) skew(-28deg)'},{}],{duration:410,easing:'ease-out'})
  }
  if(on){
   battleQuery=location.search
   pause()

   document.title='Orb Racer · Block race'
   window.onkeydown=e=>{if(editor.open||$('#picker').open||body.matches('.home,.dashboard,.preferences,.library')||e.target.matches('input,select,button'))return;if(e.code==='Space'){e.preventDefault();toggle()}if(e.code==='KeyF')$('#expandR').click()}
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
  preferences,portrait,
  watch(){reset(true);toggle()},
  pause(){if(live)toggle()},
  leave(){switchMode(false)},
  enter(){switchMode(true);sync();buttons()},
  setup(){switchMode(true);reset()},
  config(){return m.config},
  replay(trial){
   selectors.forEach((el,i)=>el.value=trial.names[i])
   seed.value=trial.seed
   preset=course.value=trial.course
   custom=trial.layers
   markLayers()
   reset(true);toggle()
  }
 }
}
