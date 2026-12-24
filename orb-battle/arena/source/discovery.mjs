import {displayName,aliases} from './display-names.mjs'
function searchTerm(value,game){
 if(game==='race')return value
 const oldNames=new Map(Object.entries(aliases).map(([key,label])=>[label.toLowerCase(),key]))
 return value.split(/\s+vs\.?\s+/i).map(n=>oldNames.get(n.toLowerCase())||n).join(' vs ')
}
import {creators} from './creators.mjs'
// Community is an overlay on the studio's library route. It never draws to the game canvas.
export function discovery({enterDiscovery,showSaved,portrait,circuit,racerSite,raceParams,open,modal,profile,shelf,copy,battleQuery}){
 const $=s=>document.querySelector(s)
 const make=(tag,cls,text)=>{
  const e=document.createElement(tag)
  e.className=cls
  if(text)e.textContent=text
  return e
 }
 const button=(cls,label,click)=>{
  const b=make('button',cls,label)
  b.onclick=click
  return b
 }
 const icon=path=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>'
 const people=icon('M3 20v-2a6 6 0 0 1 12 0v2M6 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0M16 4a3 3 0 0 1 0 6m1 3a5 5 0 0 1 4 5v2')
 const heart=icon('M12 21 3 12C-2 6 6-1 12 6 18-1 26 6 21 12Z')
 const group=make('section','')
 group.id='discovery'
 group.setAttribute('aria-label','Community matchups')
 $('#shelf').after(group)
 const gallery={show,sort:'trending',ref:null}
 const nav=button('','',()=>show())
 nav.id='openDiscover'
 nav.innerHTML=people+'<span>Community</span>'
 nav.title='Community'
 nav.setAttribute('aria-label','Community')
 $('#weeklyVote').before(nav)
 const active=()=>document.body.matches('.discover')
 const game=()=>racerSite()?'race':'battle'
 const pair=c=>c.mode==='race'?[c.racer0,c.racer1]:[c.a,c.b]
 const labels=c=>c.mode==='race'?pair(c):pair(c).map(displayName)
 const label=c=>c.mode==='race'?(c.layers?'Custom · '+c.layers.split('.').length+' layers':c.course||'Classic'):
  c.mode==='long'?(c.format==='teams'?'Long form · Teams':'Long form · Relay'):c.mode==='relay'?'Team relay':'Duel'
 const name=(c,i)=>c.mode==='long'||c.mode==='relay'?'Team '+(i+1):pair(c)[i]===pair(c)[1-i]?(i?'Right':'Left'):labels(c)[i]
 function url(c,pick){
  const query=new URLSearchParams(c)
  query.set('play','1')
  if(pick!=null)query.set('challenge',pick)
  return location.origin+location.pathname+'?'+query
 }
 function poster(c){
  const art=make('div','matchArt')
  const seed=Number(c.raceSeed??c.seed)
  art.style.setProperty('--hue',String(seed%360))
  art.setAttribute('aria-hidden','true')
  const race=c.mode==='race'
  art.innerHTML=race?
   '<div class="trackLines"></div><div class="finishLine"></div>':
   '<div class="arches"></div><div class="arches upper"></div>'
  pair(c).forEach((n,i)=>{
   const img=new Image()
   img.alt=''
   img.className=i?'rightOrb':'leftOrb'
   try{img.src=(race?circuit.portrait:portrait)(n)}catch{img.hidden=true}
   art.append(img)
  })
  art.append(make('b','','VS'))
  return art
 }
 function question(c,recipient){
  const names=labels(c)
  open(recipient==null?'Challenge a friend':'Matchup challenge','<p class="challengeText"></p><div id="prediction"></div>')
  const choices=$('#prediction')
  choices.before(poster(c))
  const text=$('.challengeText')
  if(recipient!=null){
   choices.before(make('h3','',names.join(' vs ')))
   text.textContent='Your friend picked '+name(c,recipient)+'. Can '+name(c,1-recipient)+' win?'
   choices.append(button('cta','Play this matchup',()=>{
    modal.close()
    $(racerSite()?'#drive':'#go').click()
   }))
   return
  }
  text.textContent='Pick a winner, then share the matchup with a friend.'
  const picks=make('div','pickSides')
  choices.append(picks)
  const send=button('cta','Copy challenge link',async()=>{
   if(await copy(url(c,selected),'Copy challenge link'))send.textContent='Link copied ✓'
  })
  let selected
  send.disabled=true
  names.forEach((n,i)=>{
   const pick=button('',name(c,i)===n?n:name(c,i)+' · '+n,()=>{
    selected=i
    for(const el of picks.children)el.setAttribute('aria-pressed',el===pick)
    send.disabled=false
    send.textContent='Copy challenge link'
   })
   pick.setAttribute('aria-pressed','false')
   picks.append(pick)
  })
  choices.append(send)
 }
 function publish(c){
  const type=game()
  if((c.mode==='race')!==racerSite())return
  open('Publish '+type+'?','<h3 id="publicPair"></h3><p>Everyone can play and share these settings. If your creator profile is public, your handle will appear on this post. Your email, result and video stay private. You can unpublish from My posts.</p><div id="postActions"></div>')
  $('#publicPair').textContent=labels(c).join(' vs ')+' · '+label(c)
  $('#publicPair').before(poster(c))
  const actions=$('#postActions')
  const submit=button('cta','Publish to Community',async()=>{
   submit.disabled=true
   try{
    const client=await shelf.connect()
    const user=await client.user()
    if(!actions.isConnected||!modal.open)return
    if(!user)return profile()
    await client.publish(type,c)
    if(!modal.open||!actions.isConnected)return
    modal.close()
    show('mine')
    shelf.notify('Published to Community')
   }catch(e){
    submit.disabled=false
    actions.querySelector('p')?.remove()
    actions.append(make('p','',e.message==='Daily limit reached'?'You can publish up to 12 matchups in 24 hours.':'Couldn’t publish. Check your connection and try again.'))
   }
  })
  actions.append(submit,button('quiet','Cancel',()=>modal.close()))
  shelf.connect().then(client=>client.user()).then(user=>{
   if(!user&&actions.isConnected){
    submit.textContent='Sign in to publish'
    submit.onclick=()=>profile()
   }
  }).catch(()=>{})
 }
 document.addEventListener('publishMatch',e=>publish(e.detail))
 let version=0
 const profiles=creators({group,shelf,open,modal,make,button,icon,profile,portrait,circuit,show,copy,racerSite})
 document.addEventListener('resumeDiscovery',()=>show(gallery.sort,gallery.ref))
 function show(sort='trending',ref=null){
  gallery.sort=sort
  gallery.ref=ref
  enterDiscovery()
  const race=racerSite(),type=game(),typePlural=race?'races':'battles'
  if(ref)history.replaceState(history.state,'','?creator='+encodeURIComponent(ref)+(race?'&mode=race':''))
  const view=++version
  const current=()=>view===version&&active()
  group.innerHTML=`
   <div class="feedHead"><div><h1>Community <em>${typePlural}</em></h1>
   <p>Play a matchup or challenge a friend to pick the winner.</p></div>
   <div class="feedLinks"><button id="myProfile">My profile</button><button class="cta" id="postFromSaved">＋ Publish from Saved</button></div></div>
   <div class="feedTools"><div role="group" aria-label="Browse matchups" id="feedTabs"></div>
   <label>${icon('M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6')}<input type="search" id="feedSearch" placeholder="Search by orb" aria-label="Search by orb" maxlength="80"></label></div>
   <p id="feedHint"></p>
   <div id="feedGrid"></div><div id="feedState" role="status"></div>`
  $('#myProfile').onclick=()=>show('new','me')
  $('#postFromSaved').onclick=()=>{
   showSaved()
   if($('#savedList article'))shelf.notify('Choose Publish on a saved '+type+'.')
  }
  const grid=$('#feedGrid'),state=$('#feedState'),tabs=$('#feedTabs'),search=$('#feedSearch')
  let request=0,delay,client,ownProfile=false
  const filters={trending:'Trending',new:'Newest',following:'Following',liked:'Liked',mine:'My posts',creators:'Creators'}
  const hints={following:'Latest posts from creators you follow',creators:'Find a creator across both games',trending:'Most likes in the last 7 days · Newest first on ties',new:'Recently published '+typePlural,liked:'Your liked '+typePlural,mine:'Your published '+typePlural}
  for(const [key,title] of Object.entries(filters)){
   const tab=button('',title,()=>{
    if(key==='creators'||sort==='creators')search.value=''
    gallery.sort=sort=key
    load()
   })
   tab.dataset.sort=key
   tabs.append(tab)
  }
  search.oninput=()=>{
   clearTimeout(delay)
   request++
   delay=setTimeout(()=>{if(current())load()},180)
  }
  function card(post,user){
   const c=post.config
   const title=labels(c).join(' vs ')
   const item=make('article','feedCard')
   const art=poster(c)
   const go=make('a','feedPlay')
   go.href=url(c)
   go.setAttribute('aria-label','Play '+title)
   go.append(art,make('h2','',title))
   const details=make('div','feedDetail')
   const by=post.studio?'Studio pick':post.mine?'Your post':'Community'
   const date=new Date(post.posted).toLocaleDateString(undefined,{month:'short',day:'numeric'})
   const teams=[c.q0,c.q1].map(q=>q?q.split(',').length+1:1)
   const description=race?(c.shape==='wide'?'Wide':'Portrait'):c.mode==='relay'||c.mode==='long'?teams.join(' vs '):
    (c.hp0||'100')===(c.hp1||'100')?(c.hp0||'100')+' HP':(c.hp0||'100')+' / '+(c.hp1||'100')+' HP'
   const info=make('span','cardCredit',post.ref?'':by+' · '+description)
   if(post.ref){
    const who=button('authorLink',post.studio?'Orb Studio':'@'+post.handle,()=>show('new',post.ref))
    who.prepend(profiles.avatar(post.avatar,race))
    info.append(who,' · '+description)
   }
   info.title='Published '+date+' · Seed '+(c.seed??c.raceSeed)
   details.append(info)
   const like=button('heart','',async()=>{
    if(!user)return profile()
    like.disabled=true
    try{
     post.likes=await client.react(post.id,post.liked?'unlike':'like')
     post.liked=!post.liked
     update()
     if(current()&&(ref||sort==='liked'&&!post.liked))load()
    }catch{shelf.notify('Couldn’t update your like. Try again.')}
    finally{like.disabled=false}
   })
   function update(){
    like.innerHTML=heart
    like.append(String(post.likes))
    like.setAttribute('aria-pressed',post.liked)
    like.setAttribute('aria-label','Like '+title+' · '+post.likes+' likes')
   }
   update()
   const play=make('a','cardLaunch','Play')
   play.insertAdjacentHTML('afterbegin',icon('M6 4v16l13-8z'))
   play.href=go.href
   play.tabIndex=-1
   play.setAttribute('aria-hidden','true')
   const actions=make('div','cardActions')
   const challenge=button('challenge','Challenge',()=>question(c))
   challenge.insertAdjacentHTML('afterbegin',icon('M12 16V3m-5 5 5-5 5 5M5 12H3v9h18v-9h-2'))
   actions.append(play,challenge,like)
   if(post.mine){
    const remove=button('unpublish','Unpublish',()=>{
     open('Unpublish '+type+'?','<p>This removes the public post and its likes. Your saves and previously shared links will still work.</p><div id="postActions"></div>')
     const yes=button('cta','Unpublish',async()=>{
      yes.disabled=true
      try{
       await client.react(post.id,'remove')
       if(yes.isConnected)modal.close()
       if(current())load()
      }catch{yes.disabled=false;yes.textContent='Retry unpublish'}
     })
     $('#postActions').append(yes,button('quiet','Cancel',()=>modal.close()))
    })
    details.append(remove)
   }
   art.append(make('span','formatTag',label(c)))
   item.append(go,details,actions)
   return item
  }
  async function load(offset=0){
   clearTimeout(delay)
   const id=++request
   const ready=()=>current()&&id===request
   for(const b of tabs.children)b.setAttribute('aria-pressed',b.dataset.sort===sort)
   $('#feedHint').textContent=hints[sort]
   if(!ref){
    search.placeholder=sort==='creators'?'Search by handle':'Search by orb'
    search.setAttribute('aria-label',search.placeholder)
    grid.classList.toggle('creatorList',sort==='creators')
   }
   if(!offset)grid.replaceChildren()
   state.textContent='Loading '+typePlural+'…'
   try{
    client=await shelf.connect()
    const user=await client.user()
    if(!ready())return
    if(!user&&(ref==='me'||sort==='mine'||sort==='liked'||sort==='following')){
     if(ref)profiles.message('Sign in to open your creator profile.',()=>profile(),'Sign in')
     else state.replaceChildren(make('p','','Sign in to see your '+(sort==='mine'?'posts':sort==='following'?'following feed':'likes')+'.'),button('cta','Sign in',()=>profile()))
     return
    }
    if(ref&&!offset){
     const creator=await client.creator(ref,type)
     if(!ready())return
     if(!creator){profiles.message('This profile is private or unavailable.',()=>show('creators'),'Find creators');state.replaceChildren();return}
     ownProfile=creator.mine
     profiles.render(creator,client,user)
    }
    if(sort==='creators'){
     const matches=await client.directory(search.value.trim().replace(/^@/,''),false,offset)
     if(!ready())return
     state.replaceChildren()
     for(const creator of matches.slice(0,12))grid.append(profiles.row(creator))
     if(matches.length>12)state.append(button('','Show more',()=>load(offset+12)))
     if(!grid.children.length)state.textContent='No creators found. Try another handle.'
     return
    }
    const rows=await client.discover(type,sort,searchTerm(search.value.trim(),type).replace(/\s+vs\.?\s+/i,' '),offset,ref)
    if(!ready())return
    state.replaceChildren()
    for(const row of rows.slice(0,12)){
     if(!grid.querySelector('[data-post="'+row.id+'"]')){
      const el=card(row,user)
      el.dataset.post=row.id
      grid.append(el)
     }
    }
    if(rows.length>12)state.append(button('','Show more',()=>load(offset+12)))
    if(!grid.children.length){
     if(ownProfile){
      state.append(make('p','','Share a saved '+type+' to start your collection.'),button('cta','Open Saved',showSaved))
      return
     }
     if(sort==='following'&&!search.value.trim()){
      state.append(make('p','','Follow creators to see their '+typePlural+' here.'),button('','Find creators',()=>show('creators')))
      return
     }
     const searching=!!search.value.trim()
     state.append(make('p','',searching?'No matching orbs.':sort==='mine'?'Publish a saved '+type+' to see it here.':sort==='liked'?'Like a matchup to keep it here.':'No matchups yet.'))
     if(searching)state.append(button('','Clear search',()=>{search.value='';load();search.focus()}))
     else if(sort==='liked')state.append(button('','Browse trending',()=>tabs.firstChild.click()))
    }
   }catch{
    if(ready())state.replaceChildren(make('p','','Couldn’t load matchups.'),button('','Retry',()=>load(offset)))
   }
  }
  if(ref){
   group.querySelector('.feedHead').replaceWith(make('div','creatorHeader'))
   group.querySelector('.feedTools').hidden=true
   $('#feedHint').hidden=true
  }
  load()
 }
 if(raceParams.has('creator'))show('new',raceParams.get('creator')||'me')
 else if(raceParams.get('discover')==='1')show()
 else if(['0','1'].includes(raceParams.get('challenge'))&&raceParams.get('play')==='1'&&!document.body.matches('.library,.home,.preferences,.dashboard,.browsing')){
  const c=Object.fromEntries(racerSite()?new URLSearchParams(location.search):battleQuery())
  question(c,Number(raceParams.get('challenge')))
 }
 return gallery
}
