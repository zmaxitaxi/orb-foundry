import {displayName} from './display-names.mjs'
import {discovery} from './discovery.mjs'
// Website controls only. An unconfigured offline export still plays shared matches.
export function community({enterDiscovery,shelf,raceParams,racerSite,portrait,circuit,showSaved,battleQuery}){
 const $=s=>document.querySelector(s)
 const body=document.body
 if(raceParams.get('play')==='1'&&!body.matches('.home,.library,.preferences')){
  const play=$(racerSite()?'#raceActions #drive':'#actions #go')
  if(play){
   play.textContent='Play this matchup'
   play.setAttribute('aria-label',play.textContent)
  }
 }
 if(!shelf.configured)return
 const tools=document.createElement('div')
 tools.id='studioTools'
 tools.innerHTML=`
 <button id="shareMatch" aria-label="Copy matchup link" title="Copy matchup link"><svg viewBox="0 0 24 24"><path d="M10 14l4-4m-6 2-2 2a4 4 0 0 0 6 6l4-4a4 4 0 0 0 0-6m0 2 2-2a4 4 0 0 0-6-6l-4 4a4 4 0 0 0 0 6"/></svg></button>
 <button id="weeklyVote" aria-label="Community vote" title="Community vote"><svg viewBox="0 0 24 24"><path d="m5 9 7-7 7 7-7 7zM5 13H4l-2 8h20l-2-8h-1M9 9l2 2 4-4"/></svg><span>Vote</span></button>
 <button id="studioAccount" aria-label="Sign in" title="Sign in"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 7 0 0 1 16 0"/></svg><span>Sign in</span></button>`
 const settings=$('#settingsButton')
 settings.before(tools)
 tools.append(settings)
 const modal=document.createElement('dialog')
 modal.id='community'
 modal.setAttribute('aria-labelledby','communityHeading')
 body.append(modal)
 modal.addEventListener('keydown',e=>e.stopPropagation())
 modal.onclick=e=>{
  if(e.target!==modal)return
  const r=modal.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()
 }
 const base='https://orb-battle-ground.vercel.app/'
 const policies='<a href="'+base+'terms" target="_blank" rel="noopener">Terms</a> · <a href="'+base+'privacy" target="_blank" rel="noopener">Privacy</a>'
 const account=$('#studioAccount')
 const vote=$('#weeklyVote')
 const key='orb-poll-return',resume='orb-discovery-return'
 const page=()=>racerSite()?'race':'battle'
 let accountId
 function identify(user){
  if(accountId!==user?.id&&modal.open&&$('#identityLine'))modal.close()
  accountId=user?.id
  account.title=user?'My account':'Sign in'
  account.setAttribute('aria-label',account.title)
  account.querySelector('span').textContent=user?'Account':'Sign in'
  account.classList.toggle('member',!!user)
 }
 function open(title,content){
  modal.innerHTML='<button id="dismissCommunity" aria-label="Close">×</button><small class="eyebrow">'+(racerSite()?'Orb Racer':'Orb Battle Ground')+'</small><h2 id="communityHeading">'+title+'</h2>'+content
  $('#dismissCommunity').onclick=()=>modal.close()
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
 }
 function fail(retry){
  open('Connection lost','<p>Couldn’t reach Orb Studio. Your local saves are safe.</p><button class="cta" id="retryCommunity">Try again</button>')
  $('#retryCommunity').onclick=retry
 }
 async function profile(back=false){
  open('Account','<p role="status">Checking your account…</p>')
  const target=modal.firstChild
  try{
   const client=await shelf.connect(),user=await client.user()
   if(!modal.open||!target.isConnected)return
   identify(user)
   if(user){
    open('My account','<p id="identityLine"></p><button class="cta" id="myCreator">My creator profile</button><button id="manageSaves">Saved '+(racerSite()?'races':'battles')+' &amp; account settings</button><p class="fine">Manage your display name, backups and account in Saved.</p><footer>'+policies+'</footer>')
    const identity=$('#identityLine')
    identity.textContent=user.email
    $('#myCreator').onclick=()=>{modal.close();gallery.show('new','me')}
    $('#manageSaves').onclick=()=>{
     modal.close()
     showSaved()
     const details=$('#cloudShelf details')
     if(details){details.open=true;details.querySelector('summary').focus()}
    }
    // Check on each open. A slow response must never outlive its user or dialog.
    client.dashboardAccess().then(allowed=>{
     if(allowed!==true||!modal.open||!identity.isConnected||accountId!==user.id)return
     const link=document.createElement('a')
     link.id='adminDashboard'
     link.href='/admin'
     link.textContent='Admin dashboard'
     $('#manageSaves').after(link)
    }).catch(()=>{}) // Other account features still work offline.
   }else{
    open(back?'Sign in to vote':'Sign in to Orb Studio',`
     <p>${back?'Return to this ballot after signing in to confirm your pick.':'Keep your battles and races in sync across devices and vote for the next matchup.'}</p>
     <button class="googleEntry"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285f4" d="M22.6 12.3c0-.8-.1-1.5-.2-2.2H12v4.2h6a5 5 0 0 1-2.2 3.3v2.8h3.6c2-1.9 3.2-4.6 3.2-8.1"/><path fill="#34a853" d="M12 23c3 0 5.5-1 7.4-2.6l-3.6-2.8a6.6 6.6 0 0 1-10-3.5H2.1V17A11 11 0 0 0 12 23"/><path fill="#fbbc05" d="M5.8 14.1a7 7 0 0 1 0-4.2V7H2.1a11 11 0 0 0 0 10z"/><path fill="#ea4335" d="M12 5.3c1.7 0 3.1.6 4.2 1.7l3.2-3.1A11 11 0 0 0 2.1 7l3.7 2.9A6.5 6.5 0 0 1 12 5.3"/></svg>Continue with Google</button>
     <button id="guestEntry">${back?'Back to voting':'Continue as guest'}</button>
     <footer>For ages 13+. By signing in, you agree to the <a href="${base}terms" target="_blank" rel="noopener">Terms</a> and acknowledge the <a href="${base}privacy" target="_blank" rel="noopener">Privacy Policy</a>.</footer>`)
    $('#guestEntry').onclick=()=>back?ballot():modal.close()
    $('#community .googleEntry').onclick=async e=>{
     e.currentTarget.disabled=true
     try{
      if(!back&&body.matches('.discover'))sessionStorage.setItem(resume,JSON.stringify({game:page(),ref:gallery.ref,sort:gallery.sort}))
      else sessionStorage.removeItem(resume)
      if(back)sessionStorage.setItem(key,page())
      else sessionStorage.removeItem(key)
      await client.signIn(racerSite())
     }catch{fail(()=>profile(back))}
    }
   }
  }catch{if(target.isConnected&&modal.open)fail(()=>profile(back))}
 }
 // Keep the order stable within a UTC week. All clients use the database week.
 const pools={
  battle:['Dusk|Zenith','Ember|Mist','Foil|Rivet','Crypt|Bloom','Arc|Fold','Nimbus|Thorn','Halo|Vortex','Pack|Brine','Drift|Pixel','Flare|Cinder','Crash|Anchor','Wisp|Prism'],
  race:['Fibonacci|Golden Ratio','Square|Double','Bolt|Dice','Factorial|Fibonacci','Double|Bolt','Golden Ratio|Square','Dice|Factorial','Bolt|Square','Double|Fibonacci','Golden Ratio|Dice','Square|Factorial','Fibonacci|Bolt']
 }
 function ballotLink(race){
  if(location.origin+'/'===base)return base+(race?'race-vote':'vote')
  return location.origin+location.pathname+'?vote=1'+(race?'&site=racer':'')
 }
 async function copy(url,message){
  try{await navigator.clipboard.writeText(url);return true}
  catch{window.prompt(message,url);return false}
 }
 $('#shareMatch').onclick=async()=>{
  const q=racerSite()?new URLSearchParams(location.search):battleQuery()
  for(const k of ['savedRun','saved','settings','code','scaling'])q.delete(k)
  q.set('play','1')
  if(await copy(location.origin+location.pathname+'?'+q,'Copy matchup link'))shelf.notify('Matchup link copied')
 }
 async function ballot(){
  const game=page(),race=racerSite()
  open('Community vote','<p role="status">Loading this week’s matchups…</p>')
  const target=modal.firstChild
  try{
   const client=await shelf.connect()
   const [user,data]=await Promise.all([client.user(),client.poll(game)])
   if(!target.isConnected||!modal.open)return
   identify(user)
   const start=Date.parse(data.week+'T00:00:00Z')
   const week=Math.round((start-Date.UTC(2026,11,21))/604800000)
   const pool=pools[game]
   const end=new Date(start+604800000).toLocaleDateString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})
   open('Community vote',`
    <p>Which ${game} should we feature next?</p>
    <div class="pollMeta"><strong id="voteCount"></strong><span>Closes ${end}</span></div>
    <div id="ballotList"></div>
    <p id="pollStatus" role="status"></p>
    <footer><button id="copyBallot">Copy poll link</button><span>${policies}</span></footer>`)
   const list=$('#ballotList'),status=$('#pollStatus')
   $('#copyBallot').onclick=async e=>{
    const button=e.currentTarget
    if(await copy(ballotLink(race),'Copy poll link'))button.textContent='Link copied ✓'
   }
   const pics=race?circuit.portrait:portrait
   let current=data
   const buttons=[0,1,2].map(i=>{
    const pair=pool[((week*3+i)%pool.length+pool.length)%pool.length].split('|')
    const seed=(start/86400000*13+i)>>>0
    const q=new URLSearchParams(race?{mode:'race',racer0:pair[0],racer1:pair[1],raceSeed:seed}:{a:pair[0],b:pair[1],seed})
    q.set('play','1')
    const row=document.createElement('div')
    row.className='ballotRow'
    row.innerHTML='<div class="pollPair"><img alt=""><img alt=""></div><div class="voteInfo"><strong></strong><div class="voteTrack"><i></i></div><small></small></div><button></button><a aria-label="Play this matchup" title="Play this matchup"><svg viewBox="0 0 24 24"><path d="M6 3v18l14-9z"/></svg></a>'
    row.querySelectorAll('img').forEach((img,j)=>img.src=pics(pair[j]))
    const name=(race?pair:pair.map(displayName)).join(' vs ')
    row.querySelector('strong').textContent=name
    const link=row.querySelector('a')
    link.href='?'+q
    link.setAttribute('aria-label','Play '+name)
    const b=row.querySelector('button')
    b.setAttribute('aria-label','Vote for '+name)
    b.onclick=async()=>{
     if(!user)return profile(true)
     if(current.mine===i)return
     buttons.forEach(btn=>btn.disabled=true)
     status.textContent='Saving vote…'
     try{
      const next=await client.poll(game,data.week,i)
      if(!list.isConnected)return
      update(next)
     }catch{
      if(!list.isConnected)return
      status.textContent='Couldn’t confirm your vote. '
      const reload=document.createElement('button')
      reload.textContent='Refresh poll'
      reload.onclick=ballot
      status.append(reload)
     }
    }
    list.append(row)
    return b
   })
   function update(next){
    current=next
    const total=next.counts.reduce((a,b)=>a+b,0)
    $('#voteCount').textContent=total+' vote'+(total===1?'':'s')
    buttons.forEach((b,i)=>{
     const count=next.counts[i],percent=total?Math.round(100*count/total):0
     const selected=next.mine===i
     b.textContent=selected?'Voted':'Vote'
     b.setAttribute('aria-pressed',selected)
     b.disabled=false
     const row=b.parentElement
     row.querySelector('i').style.width=percent+'%'
     row.querySelector('small').textContent=count+' vote'+(count===1?'':'s')+' · '+percent+'%'
    })
    status.textContent=next.mine!==null?'Vote saved. Choose another matchup to switch.':user?'One vote per game each week.':'Sign in to vote. Play any matchup for free.'
   }
   update(data)
  }catch{if(modal.open&&(target.isConnected||$('#ballotList')))fail(ballot)}
 }
 const gallery=discovery({enterDiscovery,showSaved,portrait,circuit,racerSite,raceParams,open,modal,profile,shelf,copy,battleQuery})
 modal.addEventListener('close',()=>$('#adminDashboard')?.remove())
 account.onclick=()=>profile()
 vote.onclick=ballot
 if(raceParams.has('vote'))ballot()
 // Restore the account badge only when a session exists. Leave guest loads local.
 try{
  const resumeFeed=raceParams.has('code')&&JSON.parse(sessionStorage.getItem(resume)||'null')
  sessionStorage.removeItem(resume)
  const returning=raceParams.has('code')&&sessionStorage.getItem(key)===page()
  if(raceParams.has('code'))sessionStorage.removeItem(key)
  if(raceParams.has('code')||Object.keys(localStorage).some(k=>/^sb-.*-auth-token$/.test(k))){
   shelf.connect().then(client=>client.observe(user=>{
    identify(user)
    if(user&&resumeFeed?.game===page()&&!vote.dataset.returned){
     vote.dataset.returned='1'
     setTimeout(()=>gallery.show(resumeFeed.sort,resumeFeed.ref),0)
    }
    if(user&&returning&&!modal.open&&!vote.dataset.returned){
     vote.dataset.returned='1'
     setTimeout(ballot,0)
    }
   })).catch(()=>{})
  }
 }catch{}
}
