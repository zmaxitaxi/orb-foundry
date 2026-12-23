import {displayName} from "/__BASE__source/display-names.mjs"
import {releases} from './releases.mjs'
import {recommendations} from './recommend.mjs'
import {savedRuns} from '/__BASE__source/saved.mjs'
const $=s=>document.querySelector(s)
const racing=new URLSearchParams(location.search).get('mode')==='race'
const game=racing?'race':'battle',mode=racing?'&mode=race':''
document.body.classList.toggle('racing',racing)
$('#'+game).setAttribute('aria-current','page')
$('#back').href=racing?'/?site=racer':'/'
$('#fromYT').href=racing?'/play?mode=race':'/play'
document.title=(racing?'Orb Racer':'Orb Battle')+' · Watch'
const shelf=savedRuns(),canvas=$('canvas'),ctx=canvas.getContext('2d'),log=window.orbLog
let client,user,make,tick,draw,wave,model,view,post,carry,last,playing=false
let ac,bus,note,sorted='trending',index=0,items=[],offset=0,more=true,version=0,loading
const taste=recommendations(game)
let frontier=-1
let watched=0,reported=false,official=[]
async function loadVideos(){
 try{
  official=(await releases()).filter(v=>v.game===game&&v.config.mode!=='long')
  if(items[index])showOriginal(items[index])
 }catch{}
}
loadVideos()
const save=document.createElement('button')
async function engine(){
 const src='/__BASE__source/'
 if(racing){
  const [{race,raceTick},{raceDraw},{raceSound,scoreLength}]=await Promise.all(['race','raceart','raceaudio'].map(n=>import(src+n+'.mjs')))
  tick=raceTick;draw=raceDraw;wave=raceSound
  make=c=>{
   const song=c.song||'elise'
   view={night:c.night==='1'}
   return race({names:[c.racer0,c.racer1],seed:+c.raceSeed,wide:false,course:c.course||'Classic',layers:c.layers?.split('.').map(Number),song:song==='fx'?null:song,startNote:Math.max(0,Math.min(scoreLength(song)-1,Number(c.note)>>>0))})
  }
 }else{
  const [battle,{roster},{loadArt},{sound,compress},{haveTakes}]=await Promise.all(['series','roster','art','audio','hybrid'].map(n=>import(src+n+'.mjs')))
  await loadArt(async svg=>{const image=new Image();image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await image.decode();return image})
  tick=battle.tick;draw=battle.drawSeries
  wave=e=>sound({...e,hybrid:view.hybrid}).map(ch=>ch.map(compress))
  const entry=(name,hp,r)=>({name,hp:name==='Rime'?1:Math.max(1,Math.min(9999,+hp||roster[name].health||100)),radius:Math.min(144,Math.max(26,+r||roster[name].radius||54))})
  make=c=>{
   view={broadcast:c.light==='1'&&c.plain==='1',displayName,light:c.light==='1',plain:c.plain==='1',hybrid:haveTakes&&c.hybrid!=='0',banner:c.banner!=='0'}
   const relay=c.mode==='relay'
   const teams=[c.a,c.b].map((name,i)=>[entry(name,c['hp'+i],c['r'+i]),...relay&&c['q'+i]?c['q'+i].split(',').slice(0,11).map(x=>entry(...x.split('.'))):[]])
   return battle.series({wide:false,inset:0,together:false,relay,teams,seed:+c.seed>>>0})
  }
 }
}
function resetAudio(){
 if(!ac)return
 bus?.disconnect();note=null
 bus=ac.createDynamicsCompressor()
 bus.threshold.value=-9;bus.attack.value=.002
 if(!racing){bus.ratio.value=10;bus.knee.value=5;bus.release.value=.11}
 bus.connect(ac.destination)
}
function audio(events){
 if(!ac||!events.length)return
 const base=ac.currentTime
 let first
 for(const e of events){
  if(racing&&e.song&&e.note==null)continue
  first??=e.n
  const data=wave(e)
  if(!data[0].length)continue
  const buf=ac.createBuffer(2,data[0].length,48000)
  data.forEach((v,i)=>buf.copyToChannel(v,i))
  const src=ac.createBufferSource()
  src.buffer=buf
  if(!racing||e.note==null){src.connect(bus);src.start();continue}
  const at=Math.max(ac.currentTime,base+(e.n-first)/120)
  if(note){
   note.gain.gain.setValueAtTime(1,at)
   note.gain.gain.linearRampToValueAtTime(0,at+.003)
   note.src.stop(at+.003)
  }
  const gain=ac.createGain()
  src.connect(gain);gain.connect(bus);src.start(at);note={gain,src}
 }
}
function sync(){
 last=performance.now()
 if(playing&&!document.hidden)ac?.resume()
 else ac?.suspend()
 $('#pause').hidden=playing||!model
 $('#pause').textContent=post>=186?'Replay':playing?'Pause':'Resume'
 canvas.setAttribute('aria-label',$('#pause').textContent+' matchup')
}
$('#audio').onclick=()=>{
 if(ac){ac.close();ac=null}
 else{ac=new AudioContext();resetAudio();sync()}
 $('#audio').setAttribute('aria-pressed',!!ac)
 $('#audio').setAttribute('aria-label',ac?'Mute':'Turn sound on')
}
function end(){
 if(model&&!reported){
  log('feed_end',items[index].config,Math.min(3600,Math.round(watched/1000)))
  reported=true
 }
}
function frame(now){
 if(playing&&!document.hidden&&model){
  const ms=Math.max(0,Math.min(65,now-last))
  last=now;watched+=ms;carry+=ms*.12
  const from=model.events.length
  while(carry>=1&&post<186){
   if(model.over)post++
   else tick(model)
   carry--
  }
  if(ac)audio(model.events.slice(from))
  draw(ctx,model,post,view)
  if(post>=186){
   taste.record(items[index],'finish')
   playing=false;sync();end();log('finish',items[index].config)
  }
 }
 requestAnimationFrame(frame)
}
function heart(item){
 $('#like span').textContent=item.likes
 $('#like').setAttribute('aria-pressed',item.liked)
 $('#like').setAttribute('aria-label',(item.liked?'Unlike':'Like')+' · '+item.likes)
 $('#like').disabled=!!item.busy
}
function showOriginal(item){
 const c=item.config
 const clip=official.find(v=>item.studio&&Object.entries(v.config).every(([key,value])=>String(value)===String(c[key]??({night:0,shape:'short',pool:'arsenal',hp0:100,hp1:100,r0:54,r1:54})[key]))&&!c.q0&&!c.q1&&!c.layers&&!Number(c.note))
 const original=$('#original')
 original.hidden=!clip
 if(clip)original.href='https://www.youtube.com/watch?v='+clip.id
}
function show(i,replay=false,swiped=false){
 clearTimeout(tap);tap=null
 const direction=i<index?-1:1
 end()
 if(i>frontier){
  if(sorted==='trending'){
   const chosen=i+taste.pick(items.slice(i),items.slice(Math.max(0,i-3),i).reverse())
   if(chosen!==i)items.splice(i,0,items.splice(chosen,1)[0])
  }
  frontier=i
 }
 const item=items[i],c=item.config
 const next=make(c)
 index=i;model=next;carry=post=watched=0;reported=false
 const query=String(new URLSearchParams(c))
 const title=[c.a?displayName(c.a):c.racer0,c.b?displayName(c.b):c.racer1].join(' vs ')
 $('h1').textContent=title
 $('#author').href='/?'+(item.ref?'creator='+encodeURIComponent(item.ref):'discover=1')+mode
 $('#edit').href='/?'+query
 shelf.bind(save,racing,{query,type:racing?c.course||'Classic':c.mode==='relay'?'Team relay':'Duel',result:'Saved matchup'})
 $('#avatar').href=$('#author').href
 $('#author').textContent=item.studio?'@orb_studio':item.handle?'@'+item.handle:'Community'
 $('#track').textContent='♫  '+(racing&&c.song!=='fx'?(c.song||'elise').replace(/^./,v=>v.toUpperCase())+' · '+(c.layers?'Custom':c.course||'Classic'):'Original sound · Orb '+(racing?'Racer':'Battle'))
 showOriginal(item)
 markSaved()
 heart(item)
 $('#previous').disabled=i===0
 $('#next').disabled=!more&&i===items.length-1
 $('#loading').hidden=true
 for(const el of ['#actions','#info','#steps'])$(el).hidden=false
 resetAudio()
 playing=true;sync()
 draw(ctx,model,0,view)
 if(!replay&&!matchMedia('(prefers-reduced-motion:reduce)').matches)$('#clip').animate([{transform:'translateY('+direction*68+'%)',opacity:.55},{transform:'none',opacity:1}],{duration:290,easing:'cubic-bezier(.18,.8,.2,1)'})
 if(replay||swiped)log(replay?'replay':'swipe',c)
 log('feed',c)
 if(items.length-i<=4&&more)fetchMore().catch(()=>{})
}
async function fetchMore(){
 if(loading)return loading
 const v=version
 loading=(async()=>{
  const count=items.length
  while(more&&v===version&&count===items.length){
   const rows=await client.discover(game,sorted,'',offset)
   if(v!==version)return
   offset+=12;more=rows.length>12
   const batch=rows.slice(0,12)
   if(sorted==='trending'){
    // Mix posts with the same score so each visit opens a little differently.
    for(let i=batch.length-1;i>0;i--){
     const j=Math.floor(Math.random()*(i+1))
     if(batch[i].likes===batch[j].likes)[batch[i],batch[j]]=[batch[j],batch[i]]
    }
   }
   for(const row of batch){
    const c=row.config
    if(c.mode!=='long'&&c.shape!=='wide'&&!items.some(x=>x.id===row.id))items.push(row)
   }
  }
 })().finally(()=>{if(v===version)loading=null})
 return loading
}
async function channel(sort){
 if(sort==='following'&&!user)return login()
 end();playing=false;model=null;sync();sorted=sort
 const v=++version
 frontier=-1;index=offset=0;items=[];more=true;loading=null
 ctx.clearRect(0,0,1080,1920)
 for(const key of ['following','trending'])$('#'+key).setAttribute('aria-pressed',key===sort)
 for(const el of ['#actions','#info','#steps'])$(el).hidden=true
 $('#loading').hidden=false
 $('#loading').textContent='Loading matchups…'
 try{
  await fetchMore()
  if(v!==version)return
  if(items.length)show(0)
  else{
   $('#loading').textContent='No portrait posts yet. '
   const a=document.createElement('a')
   a.href='/?discover=1'+mode;a.textContent='Find creators ↗'
   $('#loading').append(a)
  }
 }catch{if(v===version)failure()}
}
function failure(){
 playing=false;sync()
 $('#loading').hidden=false
 $('#loading').textContent='Could not load this feed. '
 const b=document.createElement('button')
 b.textContent='Retry';b.onclick=()=>location.reload()
 $('#loading').append(b)
}
async function move(delta){
 if(!model||$('dialog[open]')||index+delta<0)return
 const v=version,target=index+delta
 try{
  if(target>=items.length&&more)await fetchMore()
  if(v!==version||target!==index+delta||$('dialog[open]'))return
  if(items[target]){
   if(delta>0&&!reported)taste.record(items[index],watched<2500?'skip':'seen')
   show(target,false,true)
  }
  else shelf.notify('You’ve reached the last matchup.')
 }catch{shelf.notify('Could not open the next matchup. Try again.')}
}
function toggle(){
 if(!model)return
 if(post>=186)show(index,true)
 else{playing=!playing;sync()}
}
let resume=false
const tuning=$('#tuning')
function updateTuning(){
 $('#tuneGame').textContent=racing?'Orb Racer':'Orb Battle'
 $('#personalize').checked=taste.active()
 $('#personalize').disabled=taste.blocked
 $('#tuneInfo').textContent=taste.blocked?'Privacy settings are on. You’ll see trending matchups.':
  taste.active()?'Starting with trending picks, we mix in orbs and formats based on what you finish, skip, like, save or remix in this tab. Turning this off clears that history.':
  'You’ll see trending matchups. Turn this on to tailor upcoming picks to what you watch in this tab.'
 $('#less').hidden=!taste.active()||!model
 $('#clearTaste').hidden=!taste.active()
 $('#clearTaste').disabled=!taste.hasHistory()
 $('#clearTaste').textContent='Clear feed history'
}
function tune(){
 clearTimeout(tap);tap=null
 resume=playing;playing=false;sync();updateTuning();tuning.showModal()
}
$('#personalize').onchange=e=>{taste.enable(e.target.checked);updateTuning()}
$('#clearTaste').onclick=()=>{
 taste.clear();updateTuning()
 $('#clearTaste').textContent='Feed history cleared'
}
$('#less').onclick=()=>{
 taste.record(items[index],'less')
 tuning.returnValue='next'
 tuning.close()
}
$('#doneTuning').onclick=()=>tuning.close()
tuning.onclose=()=>{
 playing=resume;sync()
 if(tuning.returnValue==='next'){
  tuning.returnValue=''
  move(1)
 }
}
function login(){
 resume=playing;playing=false;sync();$('dialog').showModal()
}
$('#login').onclick=async()=>{
 sessionStorage.setItem('orb.return',racing?'/watch?mode=race':'/watch')
 try{await client.signIn(racing,true)}catch{$('dialog').close();shelf.notify('Could not sign in. Please retry.')}
}
$('#close').onclick=()=>$('dialog').close()
$('dialog').onclose=()=>{playing=resume;sync()}
$('#like').onclick=async()=>{
 if(!user)return login()
 const item=items[index]
 item.busy=true;heart(item)
 try{
  item.likes=await client.react(item.id,item.liked?'unlike':'like')
  item.liked=!item.liked
  taste.record(item,item.liked?'like':'unlike')
  if(item.liked)log('like',item.config)
 }catch{shelf.notify('Like failed. Please retry.')}
 finally{item.busy=false;if(item===items[index])heart(item)}
}
$('#share').onclick=async()=>{
 const c=items[index].config,url=location.origin+'/?play=1&'+new URLSearchParams(c)
 try{
  if(navigator.share)await navigator.share({title:$('h1').textContent,url})
  else{await navigator.clipboard.writeText(url);shelf.notify('Matchup link copied')}
  log('share',c)
 }catch(e){if(e.name!=='AbortError')prompt('Copy matchup link',url)}
}
function markSaved(){
 $('#keep').disabled=save.disabled
 $('#keep span').textContent=save.disabled?'Saved':'Save'
}
$('#keep').onclick=()=>{
 save.click()
 markSaved()
 if(save.disabled){taste.record(items[index],'save');log('save',items[index].config)}
}
$('#edit').onclick=()=>{taste.record(items[index],'remix');log('remix',items[index].config)}
$('#pause').onclick=toggle
$('#previous').onclick=()=>move(-1)
$('#next').onclick=()=>move(1)
document.addEventListener('visibilitychange',sync)
addEventListener('pagehide',end)
addEventListener('keydown',e=>{
 if($('dialog[open]')||e.repeat)return
 if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();move(e.key==='ArrowDown'?1:-1)}
 if(e.target.matches('body,canvas')&&[' ','Enter'].includes(e.key)){e.preventDefault();toggle()}
})
let y,scrollAt=-Infinity,tap
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);y=e.clientY}
canvas.onpointermove=e=>{
 if(!canvas.hasPointerCapture(e.pointerId)||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 $('#clip').style.transform='translateY('+Math.max(-120,Math.min(120,(e.clientY-y)*.6))+'px)'
}
canvas.onpointercancel=()=>$('#clip').style.transform=''
canvas.onpointerup=e=>{
 $('#clip').style.transform=''
 const dy=y-e.clientY
 if(Math.abs(dy)>42)move(Math.sign(dy))
 else if(Math.abs(dy)<12&&model){
  if(tap){
   clearTimeout(tap);tap=null
   if(!items[index].liked&&!items[index].busy)$('#like').click()
   if(user&&!matchMedia('(prefers-reduced-motion:reduce)').matches)$('#like svg').animate([{transform:'scale(1)'},{transform:'scale(1.6)'},{transform:'scale(1)'}],300)
  }else tap=setTimeout(()=>{tap=null;toggle()},220)
 }
}
addEventListener('wheel',e=>{
 if(e.ctrlKey||Math.abs(e.deltaY)<15||performance.now()-scrollAt<550)return
 scrollAt=performance.now();move(Math.sign(e.deltaY))
},{passive:true})
try{
 ;[client]=await Promise.all([shelf.connect(),engine()])
 user=await client.user()
 for(const key of ['following','trending'])$('#'+key).onclick=()=>{if(sorted!==key)channel(key);else if(key==='trending')tune()}
 await channel(sorted)
 requestAnimationFrame(frame)
}catch{failure()}
