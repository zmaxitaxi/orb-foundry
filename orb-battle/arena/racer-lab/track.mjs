import {identified} from './signatures.mjs'
import {builder,parseRace,raceLink} from './builder.mjs'
import {preloadFinish,hush,announce,soundEvent,charge} from './live-sound.mjs'
import {core} from './lineup.mjs'
import {ids,label,family} from './ids.mjs'
import {createSimulation,stepSimulation} from './legacy/simulation.js'
import {SocialBattleRenderer} from './legacy/social-renderer.js'
import {ORB_RACERS} from './legacy/orb-race.js'
import {layout} from './rstyle.mjs'
import {finish} from './fx.mjs'
const $=s=>document.querySelector(s), lanes=[$('#a'),$('#b')], canvas=$('canvas'),c=canvas.getContext('2d')
const courses=[[100,250,500,1000],[5000,10000,50000,100000],[1000,10000,1000000,1000000000]]
const modes={duel:'Pick two racers and a course. Break all four walls and cross the checkered line first.',cup:'Four Suns take on four Bombs. Each surviving racer advances to the next round.',king:'The winner holds the crown. Pick a challenger to try to end their streak.'}
const seeds=['purple-sun','time-bomb','blue-sun','reality-bomb','phase-two-sun','antimatter-bomb','phase-three-sun','hydrogen-bomb']
const query=new URLSearchParams(location.search)
if(query.has('saved')){
 const clean=new URL(location.href)
 clean.searchParams.delete('saved')
 history.replaceState(null,'',clean)
}
let initial=parseRace(query)
const skin=ids.includes(query.get('racer'))&&/^[a-z][a-z0-9 ]{2,21}$/i.test(query.get('concept')||'')&&/^[a-f0-9]{6}$/i.test(query.get('color')||'')?{name:query.get('concept'),racer:query.get('racer'),color:'#'+query.get('color')}:null
const featured = [
 ["purple-sun", "black-hole", [100, 500, 2000, 150000], 1],
 ["meteor", "reactor", [100, 250, 1000, 10000], 3],
 ["whirlwind", "orbital", [1000, 2000, 4000, 8000], 3],
 ["berserker", "draftmaster", [100, 250, 500, 1000], 3],
 ["time-bomb", "antimatter-bomb", [5000, 10000, 50000, 100000], 3]
]
for (const race of featured) {
 const link=document.createElement('a')
 const target=raceLink(race)
 for(const key of ['concept','racer','color'])target.searchParams.delete(key)
 link.href=target.href
 link.textContent=label(race[0])+' vs '+label(race[1])
 $('#pairs').append(link)
}
const savedKey='orb-racer-saves-v1'
function saved(){
 try{
  const list=JSON.parse(localStorage.getItem(savedKey)||'[]')
  return list.filter(v=>typeof v==='string'&&v.startsWith('?')).slice(0,50)
 }catch{return []}
}
function saveList(list){
 try{localStorage.setItem(savedKey,JSON.stringify(list));return true}
 catch{return false}
}
function updateSave(){
 const b=$('#saveRace')
 b.hidden=mode!=='duel'||!m.finished
 b.disabled=saved().includes(raceLink(args).search)
 b.textContent=b.disabled?'Saved':'Save'
}
$('#saveRace').onclick=()=>{
 const link=raceLink(args).search
 if(saveList([link,...saved().filter(v=>v!==link)].slice(0,50)))updateSave()
 else $('#saveRace').textContent='Storage full'
}
function bookmarks(){
 const list=saved()
 $('#bookmarks').hidden=!list.length
 $('#mine').replaceChildren()
 for(const query of list){
  const [a,b,,n]=parseRace(new URLSearchParams(query))
  const row=document.createElement('div'),link=document.createElement('a'),remove=document.createElement('button')
  link.href=query
  link.textContent=label(a)+' vs '+label(b)+' · '+n
  remove.textContent='Remove'
  remove.setAttribute('aria-label','Remove '+link.textContent)
  remove.onclick=()=>{if(saveList(list.filter(q=>q!==query))){bookmarks();updateSave()}}
  row.append(link,remove);$('#mine').append(row)
 }
}
$('#featured').onclick=()=>{
 if(playing)toggle()
 bookmarks()
 $('#presets').showModal()
}
const name=k=>(skin?.racer===k?skin.name:label(k))+(k==='scissor'?' + Speedster':'')
let mode='duel',course=1,seed=1,m,r,args,playing=false,tick=0,after=0,bank=0,prev=0,sound=true,ctx,log=[],champ='trifecta',wins=0,bracket,round,heat,advancers,won
const remember=()=>{try{localStorage.setItem('orb-crown-v1',JSON.stringify([champ,wins]))}catch{}}
try{const [id,n]=JSON.parse(localStorage.getItem('orb-crown-v1'));if(ids.includes(id)&&Number.isSafeInteger(n)&&n>=0){champ=id;wins=n}}catch{}

function setCourse(walls){
 course=courses.slice(0,3).findIndex(ls=>ls.join()===walls.join())
 if(course<0){courses[3]=walls;course=3}
}
function choose(i,id){
 if(id===args[i])return
 if(lanes[1-i].value===id){
  if(lanes[1-i].disabled)return
  lanes[1-i].value=args[i]
 }
 lanes[i].value=id
 prepare(...lanes.map(l=>l.value))
}
const initBuilder=()=>builder({lanes,choose,getArgs:()=>args,custom:w=>{setCourse(w);prepare(...args)}})
function paint(){
 r.drawOrbRace(c,m,{now:(tick/120+after)*1000},1080,1920)
 if(m.finished)finish(c,m,args,tick,after)
 $('#timer').textContent=(tick/120).toFixed(2)+' s'
}
function controls(){
 updateSave()
 $('#signal').textContent=m.finished?'FINISH':playing?'RACING':tick?'PAUSED':'ON GRID'
 $('#go').textContent=m.finished?(mode==='cup'?(won?'New cup':'Next heat →'):mode==='king'?'Next challenger →':'Race again ↻'):playing?'Pause Ⅱ':tick?'Resume ▶':'Start race ▶'
 lanes.forEach((l,i)=>l.disabled=playing||mode==='cup'||(mode==='king'&&(!i||m.finished)))
 $('#walls').querySelectorAll('button').forEach((b,i)=>{b.disabled=playing||mode!=='duel';b.setAttribute('aria-pressed',i===course)})
 $('#stage').textContent=mode==='cup'?(won?'Cup complete':['Quarterfinal','Semifinal','Final'][round]+' · '+(heat+1)+' / '+bracket.length/2):mode==='king'?name(champ)+' · '+wins+' wins':'Course'
 refresh(args,mode,playing)
 $('#record').replaceChildren(...log.slice(-7).reverse().map(text=>{const d=document.createElement('div');d.textContent=text;return d}))
}
function prepare(a,b){
 hush()
 playing=false;bank=0;tick=0;after=0
 if(a===b)b=core.find(k=>k!==a)
 if(mode==='duel')initial=[a,b,courses[course],seed]
 $('#hint').classList.toggle('optional',mode==='duel'&&![a,b].includes('scissor'))
 const pool=[...ids].sort((x,y)=>name(x).localeCompare(name(y)))
 for(const lane of lanes)lane.replaceChildren(...pool.map(id=>new Option(name(id),id)))
 $('#hint').textContent=[a,b].includes('scissor')?'Scissor splits walls. Speedster joins its lane to deal damage.':modes[mode]
 args=[a,b,courses[course],seed,name(a),name(b),skin]
 lanes.forEach((l,i)=>{l.value=args[i];l.style.setProperty('--car',skin?.racer===l.value?skin.color:ORB_RACERS[l.value].color)})
 m=createSimulation({gameplayMode:'orb-race',raceTeams:[a,b].map(id=>id==='scissor'?[id,'speed']:[id]),raceLayerCount:4,raceLayerStrengths:args[2],seed,spawnSeed:seed})
 r=Object.create(SocialBattleRenderer.prototype);r.format='portrait';layout(r,args)
 $('#result').textContent=''
 controls();paint()
}
function change(newMode){
 mode=newMode;log=[];bracket=[...seeds];round=heat=0;advancers=[];won=false;seed=1
 course=mode==='king'?0:1
 if(mode==='duel'){seed=initial[3];if(initial[2])setCourse(initial[2])}
 $('#hint').textContent=modes[mode]
 for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',b.dataset.mode===mode)
 $('#lane0').textContent=mode==='king'?'01  DEFENDING':'01  TOP LANE'
 $('#lane1').textContent=mode==='king'?'02  CHALLENGER':'02  BOTTOM LANE'
 prepare(...(mode==='cup'?bracket.slice(0,2):mode==='king'?[champ,'duplicator']:[skin?.racer||initial[0],initial[1]]))
}
function record(){
 window.orbLog?.('finish',{racer0:args[4],racer1:args[5]})
 const winner=args[m.winner.raceTeamIndex??+m.winner.id.at(-1)]
 playing=false
 if(mode==='cup'){
  advancers.push(winner)
  won=bracket.length===2
 }else if(mode==='king'){wins=champ===winner?wins+1:1;champ=winner;remember()}
 log.push(name(args[0])+' vs '+name(args[1])+'  ·  '+name(winner)+'  /  '+(tick/120).toFixed(2)+' s')
 $('#result').textContent=name(winner)+(won?' wins the cup!':mode==='king'?' holds the crown!':' wins!')
 controls()
}
function enableSound(){
 if(!window.AudioContext)return false
 ctx??=new AudioContext()
 ctx.resume();preloadFinish(ctx)
 return true
}
function toggle(){
 if(sound&&!playing)sound=enableSound()
 if(m.finished){
  seed++
  if(mode==='cup'){
   if(won)return change(mode)
   if(++heat>=bracket.length/2){bracket=advancers;advancers=[];heat=0;round++}
   return prepare(bracket[2*heat],bracket[2*heat+1])
  }
  if(mode==='king')return prepare(champ,core[(core.indexOf(champ)+wins+core.length)%core.length])
  prepare(args[0],args[1])
 }
 if(playing)hush();else if(sound&&!tick)announce(ctx,args)
 if(!playing&&!tick)window.orbLog?.('start',{racer0:args[4],racer1:args[5]})
 playing=!playing;prev=performance.now();controls()
}
function step(ms){
 if(playing){
  bank+=ms*120/1000
  while(bank>=1&&!m.finished){
   bank--;stepSimulation(m,1/120);tick++
   if(sound)charge(ctx,m)
   for(const e of m.events.splice(0)){r.observe(e);if(sound)soundEvent(ctx,identified(e,m))}
  }
  if(m.finished)record()
  paint()
 }else if(m.finished&&after<.6){after+=ms/1000;paint()}
}
function animate(t){step(Math.max(0,Math.min(100,t-prev)));prev=t;requestAnimationFrame(animate)}
window.advanceTime=step
window.render_game_to_text=()=>JSON.stringify({mode,playing,tick,round,heat,champ,wins,won,lanes:args.slice(0,2),seed,course:args[2],sound,phases:m.fighters.map(p=>(p.racePhase||0)+1),walls:m.fighters.map(p=>p.raceLayerIndex),result:$('#result').textContent})
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{if(mode!==b.dataset.mode)change(b.dataset.mode)}
for(const [i,text] of ['1,000','100,000','1 billion','Custom'].entries()){
 const b=document.createElement('button');b.textContent=text;if(i===3)b.id='custom';else b.onclick=()=>{course=i;prepare(...args.slice(0,2))};$('#walls').append(b)
}
for(const [i,l] of lanes.entries())l.onchange=()=>{if(l.value===lanes[1-i].value){if(mode==='king'){l.value=args[1];return}lanes[1-i].value=args[i]}prepare(...lanes.map(l=>l.value))}
$('#go').onclick=toggle
$('#reset').onclick=()=>mode==='duel'?prepare(...args.slice(0,2)):change(mode)
$('#sound').onclick=()=>{sound=!sound&&enableSound();if(!sound)hush();else if(playing&&tick<120)announce(ctx,args);$('#sound').textContent=sound?'Sound on':'Sound off';$('#sound').setAttribute('aria-pressed',sound)}
onkeydown=e=>{if(e.code==='Space'&&!$('dialog[open]')&&e.target===document.body){e.preventDefault();toggle()}}
const refresh=initBuilder()
change(mode);document.fonts.ready.then(paint);requestAnimationFrame(animate)

if(query.get('saved')==='1')$('#featured').click()
