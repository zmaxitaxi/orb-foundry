import {race,racers,raceTick} from './race.mjs'
import {raceOrb} from './raceart.mjs'

const rosterNames=Object.keys(racers)
const shades=['#68ffde','#ffd369','#ff7376','#aa96ff','#f69258','#fd9bde','#e6f56a','#86cfff','#db9877','#889aff','#ff548e','#8ae072','#69caed','#e56532','#b487ca','#fa9f9b','#6ab994','#a3b1c1','#ffc77c','#8583fb','#85f6ff','#54bd83','#e49bef','#c98258']
const compact=new Intl.NumberFormat('en',{notation:'compact',maximumSignificantDigits:3})
const seconds=ticks=>(ticks/120).toFixed(2)+'s'
const percent=x=>(100*x).toFixed(1)+'%'
const percentile=(arr,q)=>{
 const i=q*(arr.length-1),a=Math.floor(i)
 return arr[a]+(i-a)*(arr[Math.ceil(i)]-arr[a])
}

// Each lane has its own clocked movement and RNG. Isolate the initialized lane so
// that a finish on the opposite side cannot censor its finishing time.
export function profileRun(config,name,side=0,trace=false){
 const m=race({...config,names:[name,name]})
 const l=m.lanes[side]
 m.lanes=[l]
 const points=[[0,1,0,0]]
 let cleared=0,level=0
 while(!m.over&&m.tick<72000){
  raceTick(m)
  if(!trace)continue
  while(level<l.level)cleared+=m.walls[level++]
  const power=Math.round(Math.max(...l.balls.map(b=>b.power)))
  const damage=cleared+(m.walls[level]||0)-l.hp
  const last=points.at(-1)
  if(last[1]!==power||last[2]!==level||last[3]!==damage)points.push([m.tick,power,level,damage])
 }
 if(!m.over)throw Error('A run exceeded 600 seconds. Choose a shorter course.')
 return {ticks:m.tick,points}
}
export function raceSamples(config,seed){
 return rosterNames.map(name=>[0,1].map(side=>profileRun({...config,seed},name,side).ticks))
}
export function duelStats(trials,a,b){
 let wins=0,draws=0,closest=null
 const gaps=[]
 for(const {seed,times} of trials){
  for(const side of [0,1]){
   const gap=times[b][1-side]-times[a][side]
   if(gap>0)wins++
   if(!gap)draws++
   if(!closest||Math.abs(gap)<Math.abs(closest.gap))closest={gap,seed,side}
   gaps.push(gap)
  }
 }
 return {wins,draws,total:gaps.length,rate:wins/gaps.length,closest}
}
function icon(name){
 const el=document.createElement('canvas')
 el.width=el.height=96
 raceOrb(el.getContext('2d'),name,48,44,31)
 return el.toDataURL()
}

export function scalingChart(host,initial,replay){
 const $=s=>host.querySelector(s)
 const rows=rosterNames.map((name,i)=>({name,i,color:shades[i]||racers[name][0],icon:icon(name)}))
 let course=initial.layers?'Custom':initial.course,seed=initial.seed
 let config,visible=new Set(rows),metric=1,focus=null,frame,lastTime,job=0,finished=[],pinned=false
 let [a,b]=initial.names.map(n=>rosterNames.indexOf(n))
 if(a===b)b=(b+1)%rows.length
 const choices=rows.map(row=>`<option value="${row.i}">${row.name}</option>`).join('')
 host.style.setProperty('--racerCount',rows.length)
 host.classList.toggle('expandedRoster',rows.length>12)
 host.innerHTML=`
 <div class="chartHead"><div><small>ORB RACER &nbsp; / &nbsp; ANALYTICS</small><h1>Power scaling</h1></div>
 <div class="experiments"><select id="scenario" aria-label="Course"><option>Sprint</option><option>Classic</option><option>Marathon</option>${initial.layers?'<option>Custom</option>':''}</select>
 <label>Seed <input id="sampleSeed" type="number" min="0" max="4294967295" value="${seed}"></label>
 <button id="randomize">Shuffle seed</button></div></div>
 <div id="findings"></div>
 <section class="labPanel">
 <div class="labRow"><nav id="measures" aria-label="Chart metric"><button data-m="1" aria-pressed="true">Power</button><button data-m="2">Layers cleared</button><button data-m="3">Damage</button></nav>
 <div class="experiments"><button id="scaleType">Log scale</button><button id="compare">Current pair</button><button id="resetLines">All orbs</button></div></div>
 <div id="graphs"><div class="lines"><div id="plot"><canvas role="img" aria-label="Power over time"></canvas><div id="chartTip" hidden></div></div>
 <div id="scrub"><button id="tracePlay" aria-label="Play chart">▶</button><input type="range" min="0" step="1" aria-label="Race time"><output></output></div></div><div id="legend"></div></div>
 <p id="axisHint"></p><div id="passes"></div></section>
 <div class="chartHead trialsHead"><div><small>REPEATED TRIALS</small><h2>Matchup explorer</h2></div>
 <div class="experiments"><select id="trialCount" aria-label="Seed count"><option>12 seeds</option><option selected>32 seeds</option><option>64 seeds</option><option>128 seeds</option></select><button id="csv" disabled>Export CSV ↓</button></div></div>
 <div id="runProgress" role="status"></div>
 <div class="trialGrid"><section class="labPanel"><h3>Head-to-head win rate</h3><p>Row vs column · Select a square to inspect the matchup.</p>
 <div id="matrix"></div><div class="ramp">0% <i></i> 100%</div></section>
 <section class="labPanel"><div class="duelChoice"><select id="sideA" aria-label="First racer">${choices}</select> VS <select id="sideB" aria-label="Second racer">${choices}</select></div>
 <div id="duelData"></div></section></div>
 <section id="distribution" class="labPanel"><div class="labRow"><h3>Finish time spread</h3><select id="rankBy" aria-label="Rank by"><option>Fastest median</option><option>Most consistent</option></select></div>
 <p>Each bar spans the 10th to 90th percentile. The white mark shows the median. Select a racer to isolate its curve.</p><div id="ranges"></div></section>
 <details class="labPanel"><summary>How these numbers are calculated</summary>
 <p>Each curve follows a solo run in lane 1 at the displayed seed. Power is the strongest ball’s rounded base power, excluding extra strikes. Damage counts HP removed, capped at the remaining HP of each layer. Values freeze at the finish.</p>
 <p>Trials use the chosen seed, then advance by 104,729 per sample with 32-bit wraparound. Each racer runs independently in both lanes. We compare their finish ticks in both lane orders. A tie counts as a draw, so opposing win rates may add to less than 100%. Each seed contributes two correlated races. These results describe the sample and do not predict a guaranteed winner.</p>
 <p>Consistency is the difference between the 90th and 10th percentile times. Percentiles use linear interpolation. Changing filters here leaves your race setup intact until you choose a replay.</p></details>`
 const canvas=$('#plot canvas'),context=canvas.getContext('2d'),slider=$('#scrub input')
 let log=true
 const fmt=value=>compact.format(value)
 function stop(){
  cancelAnimationFrame(frame);lastTime=null
  $('#tracePlay').textContent='▶';$('#tracePlay').setAttribute('aria-label','Play chart')
 }
 function play(now){
  if(lastTime)slider.value=+slider.value+Math.max(1,Math.round((now-lastTime)*.24))
  lastTime=now
  paint()
  if(+slider.value>=+slider.max)stop()
  else frame=requestAnimationFrame(play)
 }
 $('#tracePlay').onclick=()=>{
  $('#chartTip').hidden=true
  if(lastTime)return stop()
  if(+slider.value>=+slider.max)slider.value=0
  pinned=false
  $('#tracePlay').textContent='Ⅱ';$('#tracePlay').setAttribute('aria-label','Pause chart')
  frame=requestAnimationFrame(play)
 }
 function paint(){
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(2,devicePixelRatio)
  if(!w||!h)return
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
   canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
  }
  const c=context
  c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h)
  const maxT=+slider.max,time=+slider.value
  const top=Math.max(1,...Array.from(visible,r=>r.points.at(-1)[metric]))
  const base=metric===1?0:1,logTop=Math.max(1,Math.ceil(Math.log10(top+base)))
  const x=t=>48+(w-69)*t/maxT
  const y=v=>h-33-(h-54)*(log?Math.log10(v+base)/logTop:v/top)
  c.font='12px system-ui';c.textAlign='right'
  const steps=log?Math.min(logTop,6):Math.min(top,5)
  for(let i=0;i<=steps;i++){
   const value=log?10**Math.round(i*logTop/steps)-base:Math.round(i*top/steps)
   c.fillStyle='#b8bfd7';c.fillText(fmt(value),41,y(value)+4)
   c.fillStyle='#ffffff19';c.fillRect(48,y(value),w-69,1)
  }
  c.textAlign='center'
  const xSteps=Math.min(w<600?4:8,Math.ceil(maxT/120))
  for(let i=0;i<=xSteps;i++){
   const tick=maxT*i/xSteps
   c.fillStyle='#b8bfd7';c.fillText(+(tick/120).toFixed(1)+'s',x(tick),h-10)
  }
  c.fillStyle='#ffffff77';c.fillRect(x(time),10,1,h-42)
  $('#scrub output').value=seconds(time)
  const snapshot=[]
  for(const row of rows){
   const {points,color,button}=row
   const value=points.findLast(p=>p[0]<=time)[metric]
   button.querySelector('strong').textContent=fmt(value)
   button.title=racers[row.name][1]+' · '+value.toLocaleString('en')+' at '+seconds(time)
   button.setAttribute('aria-pressed',visible.has(row))
   if(!visible.has(row))continue
   snapshot.push({row,value})
   c.globalAlpha=focus&&row!==focus ? .14 : 1
   c.lineWidth=row===focus?3.4:2
   c.strokeStyle=color;c.beginPath()
   let prev=points[0][metric]
   for(const p of points){
    c.lineTo(x(p[0]),y(prev));c.lineTo(x(p[0]),y(p[metric]));prev=p[metric]
   }
   c.lineTo(x(row.ticks),y(prev));c.stroke()
   c.fillStyle=color;c.beginPath();c.arc(x(Math.min(time,row.ticks)),y(value),4,0,Math.PI*2);c.fill()
  }
  c.globalAlpha=1
  const tip=$('#chartTip')
  if(!tip.hidden){
   tip.style.left=x(time)<w/2?'auto':'6px'
   tip.style.right=x(time)<w/2?'6px':'auto'
   tip.innerHTML='<small>'+seconds(time)+(pinned?' · Pinned':'')+'</small>'+snapshot.sort((a,b)=>b.value-a.value).slice(0,4).map(({row,value})=>`<div style="color:${row.color}">${row.name} <b>${fmt(value)}</b></div>`).join('')
  }
 }
 function checkpoints(){
  const list=$('#passes')
  list.replaceChildren()
  if(visible.size!==2)return
  const [x,y]=visible
  const times=[...new Set([x,y].flatMap(row=>row.points.map(p=>p[0])))].sort((i,j)=>i-j)
  let leader=null
  const changes=[]
  for(const tick of times){
   if(tick>Math.min(x.ticks,y.ticks))break
   const [first,second]=[x,y].map(row=>row.points.findLast(p=>p[0]<=tick)[metric])
   if(first===second)continue
   const next=first>second?x:y
   if(leader&&leader!==next)changes.push({tick,next})
   leader=next
  }
  const title=document.createElement('small')
  title.textContent=changes.length+' lead change'+(changes.length===1?'':'s')+' · '+['','Power','Layers','Damage'][metric]
  list.append(title)
  for(const {tick,next} of changes){
   const btn=document.createElement('button')
   btn.style.color=next.color
   btn.textContent=seconds(tick)+' · '+next.name
   btn.onclick=()=>{
    stop()
    slider.value=tick;pinned=true;$('#chartTip').hidden=false;paint()
   }
   list.append(btn)
  }
 }
 function selectRows(list){
  focus=null;visible=new Set(list);checkpoints();paint()
 }
 for(const row of rows){
  const el=row.button=document.createElement('button')
  el.innerHTML=`<i style="background:${row.color}"></i><img alt="" src="${row.icon}">${row.name}<strong></strong>`
  el.onclick=()=>{
   if(visible.has(row)&&visible.size>1)visible.delete(row)
   else visible.add(row)
   focus=null;checkpoints();paint()
  }
  el.onpointerenter=()=>{if(visible.has(row)){focus=row;paint()}}
  el.onpointerleave=()=>{focus=null;paint()}
  $('#legend').append(el)
 }
 $('#compare').onclick=()=>selectRows([rows[a],rows[b]])
 $('#resetLines').onclick=()=>selectRows(rows)
 function axes(){
  $('#scaleType').textContent=log?'Log scale':'Linear scale'
  const metricName=['','Power','Layers cleared','Damage'][metric]
  canvas.setAttribute('aria-label',metricName+' over time')
  $('#axisHint').textContent=metricName+(metric!==1&&log?' + 1':'')+' · Lane 1 · Select names to toggle lines. Click the chart to pin a time.'
  checkpoints();paint()
 }
 $('#scaleType').onclick=()=>{log=!log;axes()}
 $('#measures').onclick=e=>{
  if(!e.target.dataset.m)return
  metric=+e.target.dataset.m;log=metric!==2
  for(const el of $('#measures').children)el.setAttribute('aria-pressed',el===e.target)
  axes()
 }
 slider.oninput=()=>{stop();pinned=false;$('#chartTip').hidden=true;paint()}
 function inspectTime(e){
  stop();slider.value=slider.max*(e.offsetX-48)/(canvas.clientWidth-69)
  $('#chartTip').hidden=false;paint()
 }
 canvas.onpointermove=e=>{if(!pinned)inspectTime(e)}
 canvas.onclick=e=>{pinned=!pinned;inspectTime(e)}
 canvas.onpointerleave=()=>{if(!pinned)$('#chartTip').hidden=true}
 function isolate(row){
  selectRows([row]);$('#graphs').scrollIntoView({block:'center'})
 }
 function run(){
  stop();pinned=false;$('#chartTip').hidden=true
  config={...initial,seed,course:course==='Custom'?initial.course:course,layers:course==='Custom'?initial.layers:null}
  for(const row of rows)Object.assign(row,profileRun(config,row.name,0,true))
  slider.max=Math.max(...rows.map(r=>r.ticks))
  slider.value=slider.max
  const sorted=[...rows].sort((x,y)=>x.ticks-y.ticks)
  const peak=[...rows].sort((x,y)=>y.points.at(-1)[1]-x.points.at(-1)[1])[0]
  const first=sorted[0],second=sorted[1]
  const fastestLayer=[...rows].sort((x,y)=>x.points.find(p=>p[2])[0]-y.points.find(p=>p[2])[0])[0]
  $('#findings').replaceChildren()
  for(const [title,row,value] of [['First layer',fastestLayer,seconds(fastestLayer.points.find(p=>p[2])[0])],['Fastest finish',first,seconds(first.ticks)],['Peak power',peak,fmt(peak.points.at(-1)[1])]]){
   const btn=document.createElement('button')
   btn.innerHTML=`<img src="${row.icon}" alt=""><span><small>${title}</small><b>${row.name}</b></span><strong style="color:${row.color}">${value}</strong>`
   btn.onclick=()=>isolate(row);$('#findings').append(btn)
  }
  $('#findings').title='Single seed, lane 1. Runner-up '+second.name+' finished '+seconds(second.ticks-first.ticks)+' behind.'
  axes();sample()
 }
 function sample(){
  const id=++job,n=parseInt($('#trialCount').value)
  finished=[]
  $('#csv').disabled=true
  $('#matrix').replaceChildren();$('#ranges').replaceChildren();$('#duelData').replaceChildren()
  function batch(){
   if(id!==job)return
   const start=performance.now()
   do{
    const next=(seed+finished.length*104729)>>>0
    finished.push({seed:next,times:raceSamples(config,next)})
   }while(finished.length<n&&performance.now()-start<14)
   $('#runProgress').textContent='Simulating '+finished.length+' / '+n+' seeds…'
   if(finished.length<n){setTimeout(batch,1);return}
   $('#runProgress').textContent=n+' seeds · Both lane orders · '+(n*rows.length*2).toLocaleString('en')+' solo runs'
   $('#csv').disabled=false
   matrix();distribution();pair()
  }
  setTimeout(batch,1)
 }
 function matrix(){
  const table=$('#matrix')
  table.innerHTML='<span></span>'+rows.map(r=>`<img title="${r.name}" alt="${r.name}" src="${r.icon}">`).join('')
  for(const row of rows){
   const label=document.createElement('span');label.textContent=row.name;table.append(label)
   for(const rival of rows){
    const cell=document.createElement('button')
    const i=row.i,j=rival.i
    if(i===j){cell.textContent='–';cell.disabled=true}
    else{
     const stats=duelStats(finished,i,j)
     cell.textContent=Math.round(100*stats.rate)
     cell.title=row.name+' vs '+rival.name+' · '+percent(stats.rate)+' wins'
     cell.setAttribute('aria-label',cell.title)
     cell.style.background='color-mix(in srgb,'+(stats.rate>=.5?'#67fcd6':'#fa709b')+' '+(10+Math.abs(stats.rate-.5)*174)+'%,#171a29)'
     if(Math.abs(stats.rate-.5)>.27)cell.style.color='#0c1020'
     cell.dataset.match=i+'-'+j
     cell.onclick=()=>{a=i;b=j;pair()}
    }
    table.append(cell)
   }
  }
 }
 function pair(){
  $('#sideA').value=a;$('#sideB').value=b
  if($('#csv').disabled)return
  for(const cell of host.querySelectorAll('[data-match]'))cell.classList.toggle('picked',cell.dataset.match===a+'-'+b)
  const {wins,draws,total,rate,closest}=duelStats(finished,a,b)
  const x=rows[a],y=rows[b],loss=total-wins-draws
  const order=closest.side?[y.name,x.name]:[x.name,y.name]
  $('#duelData').innerHTML=`<div class="pairStats"><img alt="" src="${x.icon}"><b>${percent(rate)}</b><b>${percent(loss/total)}</b><img alt="" src="${y.icon}"></div>
  <div class="splitBar"><i style="width:${rate*100}%"></i><i style="width:${loss/total*100}%"></i></div>
  <p>${wins} wins for ${x.name} · ${loss} for ${y.name} · ${draws} draws</p>
  <button id="curves">Compare curves ↑</button>
  <div class="finish"><small>CLOSEST FINISH</small><strong>${Math.abs(closest.gap)} ticks · ${(Math.abs(closest.gap)*1000/120).toFixed(1)} ms</strong>
  <p>${closest.gap===0?'Draw':(closest.gap>0?x.name:y.name)+' wins'} · Seed ${closest.seed}</p>
  <button class="cta" id="replayTrial">▶ Watch this race</button></div>`
  $('#curves').onclick=()=>{$('#compare').click();$('#graphs').scrollIntoView({block:'center'})}
  $('#replayTrial').onclick=()=>replay({...config,names:order,seed:closest.seed})
 }
 function distribution(){
  if($('#csv').disabled)return
  const stats=rows.map(row=>{
   const ticks=finished.flatMap(t=>t.times[row.i]).sort((x,y)=>x-y)
   const [low,mid,high]=[.1,.5,.9].map(q=>percentile(ticks,q))
   return {row,low,mid,high,width:high-low}
  })
  const left=Math.floor(Math.min(...stats.map(s=>s.low))/120)*120
  const right=Math.max(left+120,Math.ceil(Math.max(...stats.map(s=>s.high))/120)*120)
  const pos=t=>100*(t-left)/(right-left)
  const key=$('#rankBy').selectedIndex?'width':'mid'
  stats.sort((x,y)=>x[key]-y[key])
  $('#ranges').innerHTML=`<small><span>Racer</span><span>${seconds(left)} — ${seconds(right)}</span><span>Median</span><span>Spread</span></small>`
  for(const {row,low,mid,high,width} of stats){
   const btn=document.createElement('button')
   btn.title='P10 '+seconds(low)+' · P90 '+seconds(high)
   btn.innerHTML=`<span>${row.name}</span><i><b style="left:${pos(low)}%;width:${pos(high)-pos(low)}%;background:${row.color}"></b><em style="left:${pos(mid)}%"></em></i><span>${seconds(mid)}</span><span>${seconds(width)}</span>`
   btn.onclick=()=>isolate(row);$('#ranges').append(btn)
  }
 }
 $('#sideA').onchange=e=>{if(+e.target.value===b)b=a;a=+e.target.value;pair()}
 $('#sideB').onchange=e=>{if(+e.target.value===a)a=b;b=+e.target.value;pair()}
 $('#rankBy').onchange=distribution
 $('#trialCount').onchange=sample
 $('#scenario').value=course
 $('#scenario').onchange=e=>{course=e.target.value;run()}
 $('#sampleSeed').onchange=e=>{seed=Number(e.target.value)>>>0;e.target.value=seed;run()}
 $('#randomize').onclick=()=>{seed=crypto.getRandomValues(new Uint32Array(1))[0];$('#sampleSeed').value=seed;run()}
 $('#csv').onclick=()=>{
  const csv=['course,custom_hp,seed,racer,lane,finish_ticks,finish_seconds']
  for(const trial of finished)for(const row of rows)for(const side of [0,1]){
   const ticks=trial.times[row.i][side]
   csv.push([config.course,config.layers?.join('|')||'',trial.seed,row.name,side+1,ticks,(ticks/120).toFixed(6)].join(','))
  }
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([csv.join('\n')],{type:'text/csv'}))
  link.download='orb-scaling-'+course+'-'+seed+'.csv';link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),10000)
 }
 const observer=new ResizeObserver(paint)
 run();observer.observe(canvas)
 return ()=>{job++;stop();observer.disconnect()}
}
