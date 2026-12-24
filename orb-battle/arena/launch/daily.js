;(() => {
 const params=new URLSearchParams(location.search)
 if(params.get('daily')!=='1'||params.has('play')||params.has('code')||params.has('error')||location.hash)return
 window.orbDailyActive=true
 const race=params.get('mode')==='race', game=race?'race':'battle'
 const label=name=>race?name:(__BATTLE_LABELS__[name]||name)
 const day=86400000, index=Math.floor(Date.now()/day)
 const iso=i=>new Date(i*day).toISOString().slice(0,10)
 const today=iso(index)
 // Fixed community highlights from migration 00700. Rotate in UTC without an API dependency.
 const battles=[["Dusk","Scope","1098727795"],
  ["Zip","Doodle","3089396427"],
  ["Halo","Pixel","2379395907"],
  ["Zip","Dusk","4150622021"],
  ["Bloom","Slice","3442333091"],
  ["Pip","Lucky","3529992711"],
  ["Rivet","Zip","1014723483"],
  ["Flare","Inky","3756623291"],
  ["Zip","Zenith","4266446623"],
  ["Stack","Zenith","4228422903"],
  ["Toot","Zip","1014390545"],
  ["Bobber","Doodle","3055566909"],
  ["Skitter","Flare","1258449799"],
  ["Doze","Crash","2487576711"],
  ["Foil","Tether","3599830383"],
  ["Doze","Thud","884822311"],
  ["Poles","Pip","1400700841"],
  ["Nova","Pip","1355180233"],
  ["Butter","Doze","2178477397"],
  ["Buzz","Doze","2223485483"],
  ["Poles","Doze","2164595471"],
  ["Pip","Rift","2297957601"],
  ["Doze","Tether","3624117845"],
  ["Bloom","Thud","898057189"],
  ["Doze","Cinder","4036242253"],
  ["Nova","Slice","3462223057"],
  ["Butter","Toot","1775702675"],
  ["Poles","Lance","2076164675"],
  ["Stack","Mason","2573769545"],
  ["Brine","Bang","3923322509"],
  ["Bobber","Bloom","1911410791"],
  ["Mist","Dune","3012467187"],
  ["Bloom","Buzz","1471238629"],
  ["Skitter","Mason","2587465475"],
  ["Slice","Crypt","333502219"],
  ["Crypt","Tether","3603745851"],
  ["Dune","Scope","1111552627"],
  ["Chime","Stack","2011434883"],
  ["Skitter","Pixel","2378769217"],
  ["Lance","Foil","60930741"],
  ["Doodle","Lance","2144841033"],
  ["Pixel","Stack","2035314827"],
  ["Rift","Nimbus","577960541"],
  ["Ember","Lance","2074851821"],
  ["Bloom","Rivet","289152027"]]
 const races=[["Saw","Carry","2898298551","Classic","stomp"],
  ["Flare","Drill","1517319959","Classic","arcade"],
  ["Factorial","Golden Ratio","321670019","Classic","metamorphosis"],
  ["Pack","Comet","3329997491","Classic","stomp"],
  ["Grow","Saw","3080063317","Sprint","canon"],
  ["Prism","Golden Ratio","244680435","Sprint","elise"],
  ["Fuse","Carry","3008444075","Classic","canon"],
  ["Halo","Saw","3108793841","Sprint","arcade"],
  ["Golden Ratio","Pascal","3775256861","Classic","stomp"],
  ["Carry","Halo","1282652175","Sprint","canon"],
  ["Grow","Comet","3305484345","Classic","metamorphosis"],
  ["Flare","Prism","4038803989","Classic","canon"],
  ["Tempo","Frost","3594933519","Sprint","stomp"],
  ["Comet","Dice","984025523","Classic","elise"],
  ["Saw","Dice","993649757","Sprint","arcade"],
  ["Fibonacci","Portal","3458060969","Sprint","canon"],
  ["Flare","Pack","1728210899","Sprint","arcade"],
  ["Flare","Bolt","1184480575","Sprint","canon"],
  ["Fuse","Saw","3203579215","Classic","elise"],
  ["Square","Golden Ratio","333416025","Sprint","arcade"],
  ["Flare","Double","480237043","Classic","canon"],
  ["Frost","Comet","3328886487","Sprint","metamorphosis"],
  ["Pack","Fibonacci","135541169","Sprint","stomp"],
  ["Pack","Fuse","2382844947","Classic","stomp"],
  ["Fuse","Comet","3313860029","Sprint","metamorphosis"],
  ["Bolt","Golden Ratio","352540031","Classic","metamorphosis"],
  ["Pendulum","Grow","1980055049","Sprint","elise"],
  ["Magnet","Halo","1386440079","Classic","canon"],
  ["Fibonacci","Prism","4055949875","Sprint","metamorphosis"],
  ["Pascal","Halo","1395734347","Sprint","arcade"],
  ["Flare","Pascal","3801845889","Classic","stomp"],
  ["Factorial","Dice","980652869","Sprint","elise"],
  ["Echo","Saw","3151653137","Sprint","arcade"],
  ["Fuse","Grow","2118790771","Classic","arcade"],
  ["Saw","Portal","3441567517","Sprint","canon"],
  ["Factorial","Flare","1906984497","Classic","canon"],
  ["Prism","Halo","1271745217","Sprint","elise"],
  ["Pendulum","Tempo","2310227455","Sprint","stomp"],
  ["Grow","Portal","3566797449","Classic","metamorphosis"],
  ["Dice","Grow","2050232739","Classic","elise"],
  ["Pascal","Factorial","716071373","Sprint","arcade"],
  ["Magnet","Portal","3536496043","Sprint","metamorphosis"],
  ["Fuse","Dice","1007777295","Classic","arcade"],
  ["Carry","Frost","3664897987","Sprint","arcade"],
  ["Bolt","Pack","1736381147","Sprint","stomp"]]
 const picks=race?races:battles
 const [a,b,seed,course,song]=picks[index%picks.length]
 const config=race?{mode:'race',racer0:a,racer1:b,raceSeed:seed,course,song}:{a,b,seed,pool:'arsenal',light:'1'}
 const q=new URLSearchParams(config)
 for(const key of ['src','campaign','utm_source','utm_campaign'])if(params.has(key))q.set(key,params.get(key))
 history.replaceState(null,'','?'+q)
 const $=s=>document.querySelector(s)
 const ready=new MutationObserver(()=>{
  if(!$('#studioAccount'))return
  ready.disconnect()
  queueMicrotask(mount)
 })
 ready.observe(document.documentElement,{subtree:true,childList:true})

 function mount(){
  const start=$(race?'#drive':'#go')
  const baseline=new URLSearchParams(location.search)
  baseline.set('daily','1')
  history.replaceState(history.state,'','?'+baseline)
  const modal=document.createElement('dialog')
  modal.id='orbDaily'
  modal.setAttribute('aria-labelledby','dailyHeading')
  modal.addEventListener('keydown',event=>event.stopPropagation())
  document.body.append(modal)
  const key=id=>'orb.daily.v1.'+game+'.'+id
  let owner='guest',days=new Set(),writable=true,synced=false,client,finished=false
  function read(){
   try{days=new Set(JSON.parse(localStorage.getItem(key(owner))||'[]'))}
   catch{writable=false;days=new Set()}
  }
  function save(){
   try{localStorage.setItem(key(owner),JSON.stringify([...days]))}
   catch{writable=false}
  }
  function progress(){
   if(!modal.open||!$('#dailySync'))return
   const complete=days.has(today)
   let count=0
   while(days.has(iso(index-(complete?0:1)-count)))count++
   $('#dailyStreak').textContent=count?count+' day'+(count===1?'':'s')+' in a row':'Start your streak'
   $('#dailyWeek').innerHTML=Array.from({length:7},(_,i)=>{
    const date=iso(index+i-6),done=days.has(date)
    const label=new Date(date).toLocaleDateString('en-US',{weekday:'short',timeZone:'UTC'})
    return '<span class="'+(done?'earned':'')+'" aria-label="'+date+(done?' completed':' incomplete')+'">'+label+'<i>'+(done?'✓':date.slice(-2))+'</i></span>'
   }).join('')
   const left=Math.max(0,Math.ceil(((index+1)*day-Date.now())/60000))
   const clock=left?'Next in '+Math.floor(left/60)+'h '+left%60+'m':'New daily available'
   $('#dailySync').textContent=(synced?'Account synced':writable?'On this device':'Session only')+' · '+clock
   if(complete)extras()
   if(complete&&!finished){
    $('#dailyHeading').textContent='Daily complete'
    $('#dailyHint').textContent='You earned today’s mark. Pick a side to replay for fun.'
   }else if(!finished){
    $('#dailyHeading').textContent='Pick a winner'
    $('#dailyHint').textContent='Watch to the finish without skipping. Either pick counts toward your streak.'
   }
  }
  async function sync(){
   if(!client)return
   const write=days.has(today)
   try{
    const account=await client.user()
    if(account?.id!==owner)return
    const remote=await client.daily({p_game:game,p_day:write?today:null})
    for(const date of remote)days.add(date)
    save()
    synced=!days.has(today)||remote.includes(today)
   }catch{synced=false}
   progress()
  }
  async function connect(){
   for(let tries=0;tries<60&&!window.orbDailyClient;tries++)await new Promise(resolve=>setTimeout(resolve,100))
   const db=window.orbDailyClient
   if(!db)return
   try{
    const account=await db.user()
    if(!account||finished)return
    owner=account.id
    client=db
    read()
    progress()
    await sync()
   }catch{/* A guest can play offline. */}
  }
  function extras(){
   if($('#dailyExtras'))return
   const panel=document.createElement('section')
   panel.id='dailyExtras'
   panel.innerHTML='<button id="dailyInvite">Copy invite</button><button id="dailyCalendar">Daily reminder</button><small role="status"></small>'
   $('#dailyStats').after(panel)
   const note=panel.querySelector('small')
   const link=code=>location.origin+'/?daily=1'+(race?'&mode=race':'')+'&src=shared&campaign='+code
   $('#dailyInvite').onclick=async()=>{
    const url=link('daily_invite')
    try{
     await navigator.clipboard.writeText(url)
     note.textContent='Copied · Opens the current daily without spoilers'
     window.orbLog?.('invite',config)
    }catch{prompt('Copy the daily challenge link',url)}
   }
   $('#dailyCalendar').onclick=()=>{
    if(panel.querySelector('a'))return
    const url=link('daily_calendar')
    const stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
    const tomorrow=new Date()
    tomorrow.setDate(tomorrow.getDate()+1)
    const date=[tomorrow.getFullYear(),String(tomorrow.getMonth()+1).padStart(2,'0'),String(tomorrow.getDate()).padStart(2,'0')].join('')
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Orb Studio//Daily//EN','BEGIN:VEVENT',
     'UID:daily-'+game+'@'+location.hostname,'DTSTAMP:'+stamp,'DTSTART:'+date+'T180000','DURATION:PT5M',
     'RRULE:FREQ=DAILY','TRANSP:TRANSPARENT','SUMMARY:Orb '+(race?'Racer':'Battle')+' daily challenge',
     'URL:'+url,'DESCRIPTION:'+url,'BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT0M','DESCRIPTION:Daily challenge',
     'END:VALARM','END:VEVENT','END:VCALENDAR','']
    const file=document.createElement('a')
    file.download='orb-'+game+'-daily.ics'
    file.href='data:text/calendar;charset=utf-8,'+encodeURIComponent(lines.map(line=>line.replace(/(.{72})(?=.)/g,'$1\r\n ')).join('\r\n'))
    file.textContent='Download calendar · 6 PM daily'
    file.onclick=()=>window.orbLog?.('reminder',config)
    panel.append(file)
    note.textContent='Import to your calendar. Starts tomorrow at 6 PM local time.'
    file.focus()
   }
  }
  let clockTimer
  function refreshClock(){
   if(!modal.open)return
   if(Math.floor(Date.now()/day)!==index){
    clearInterval(clockTimer)
    modal.innerHTML='<h2 id="dailyHeading">New daily ready</h2><a href="/?daily=1'+(race?'&mode=race':'')+'">Play today’s challenge →</a>'
    return
   }
   progress()
  }
  function show(title,hint,content){
   modal.innerHTML=`<button id="dailyDismiss" aria-label="Close">×</button>
    <small>${race?'Orb Racer':'Orb Battle'} · Daily</small>
    <h2 id="dailyHeading">${title}</h2>
    <p id="dailyHint">${hint}</p>
    ${content}
    <div id="dailyStats"><strong id="dailyStreak"></strong>
    <div id="dailyWeek"></div><span id="dailySync"></span></div>`
   $('#dailyDismiss').onclick=()=>modal.close()
   modal.onclose=()=>{
    if(modal.open)return
    clearInterval(clockTimer)
    if(!playingDaily)window.orbDailyActive=false
   }
   modal.showModal()
   modal.scrollTop=0
   clearInterval(clockTimer)
   clockTimer=setInterval(refreshClock,30000)
   progress()
  }
  let playingDaily=false
  function play(pick){
   playingDaily=true
   modal.close()
   const controller=new AbortController()
   const cancel=()=>{controller.abort();observer.disconnect();playingDaily=false;window.orbDailyActive=false}
   document.addEventListener('click',e=>{
    if(e.target.closest('#skip,#resultR,#mix,#shuffleR,#setupR,#newR,#setup,header nav button,.brand'))cancel()
   },{capture:true,signal:controller.signal})
   const observer=new MutationObserver(()=>{
    if(start.classList.contains(race?'live':'running'))return
    const state=JSON.parse(window.render_game_to_text())
    const current=new URLSearchParams(location.search)
    const keys=race?['mode','racer0','racer1','course','shape','raceSeed','layers']:['mode','a','b','seed','hp0','hp1','r0','r1']
    if(keys.some(k=>current.get(k)!==baseline.get(k))||String(state.seed)!==seed)return cancel()
    if(!state.done||state.playing||(!race&&state.post<186))return
    cancel()
    if(Math.floor(Date.now()/day)!==index){
     show('New daily ready','The UTC day changed during your run.',`<a href="/?daily=1${race?'&mode=race':''}">Start today’s challenge</a>`)
     return
    }
    window.orbDailyActive=true
    const winner=race?[a,b][state.winner]:state.winner
    const repeat=days.has(today)
    finished=true
    if(!repeat)window.orbLog?.('daily_complete',config)
    days.add(today)
    save()
    synced=false
    show(winner===pick?'Called it!':'Daily complete',
     (winner?label(winner)+' wins.':'It’s a draw.')+(repeat?' Today’s mark is already yours.':' You earned today’s mark.'),
     `<a href="/?daily=1${race?'':'&mode=race'}">Try the ${race?'battle':'race'} daily →</a>
     <button id="dailyReturn">Back to results</button>`)
    $('#dailyReturn').onclick=()=>modal.close()
    sync()
   })
   observer.observe(start,{attributes:true,attributeFilter:['class','aria-label']})
   start.click()
  }
  read()
  show('Pick a winner','',
   '<div id="dailyPicks"><button>'+label(a)+'</button><b>VS</b><button>'+label(b)+'</button></div>')
  // Reuse the same consent control as Settings. A streak never requires analytics.
  const consent=$('select.studioConsent')
  if(consent&&!consent.disabled&&consent.value!=='off'){
   const option=document.createElement('label')
   option.id='dailyConsent'
   option.innerHTML='<input type="checkbox"><span>Include return visits in Studio insights<small>Optional · Uses a random browser ID. Change in Settings.</small></span>'
   const box=option.querySelector('input')
   box.checked=consent.value==='return'
   box.onchange=()=>{
    consent.value=box.checked?'return':'session'
    consent.dispatchEvent(new Event('change'))
   }
   modal.append(option)
  }
  const portraits=document.querySelectorAll(race?'.trackIcon img':'.hero img')
  modal.querySelectorAll('#dailyPicks button').forEach((button,i)=>{
   if(portraits[i])button.prepend(portraits[i].cloneNode())
   button.onclick=()=>play(i?b:a)
  })
  try{
   if(window.orbDailyClient||Object.keys(localStorage).some(k=>/^sb-.*-auth-token$/.test(k)))connect()
  }catch{}
 }
})()
