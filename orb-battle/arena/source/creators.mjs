// Public identity is always a separate opt-in handle, never Google profile data.
export function creators({group,shelf,open,modal,make,button,icon,profile,portrait,circuit,show,copy,racerSite}){
 const $=s=>document.querySelector(s)
 const icons={
  battle:['Dusk','Zenith','Ember','Arc','Halo','Mist','Foil','Thorn'],
  race:['Bolt','Flare','Fibonacci','Golden Ratio','Drill','Prism','Echo','Dice']
 }
 const count=(n,word)=>n.toLocaleString()+' '+word+(n===1?'':'s')
 const display=c=>c.ref==='studio'?'Orb Studio':c.handle?'@'+c.handle:'My profile'
 function avatar(name,race){
  const image=new Image()
  image.alt=''
  image.className='creatorOrb'
  image.src=(race?circuit.portrait:portrait)(name)
  return image
 }
 function row(c){
  const link=button('creatorRow','',()=>{if(modal.open)modal.close();show('new',c.ref)})
  const caption=make('span','')
  caption.append(make('strong','',display(c)),make('small','',count(c.followers,'follower')+(c.following?' · Following':'')))
  link.append(avatar(racerSite()?c.race:c.battle,racerSite()),caption,make('span','arrow','→'))
  return link
 }
 function back(){
  return button('profileBack','← Community',()=>show())
 }
 function message(text,click,label){
  $('#feedState').replaceChildren()
  $('.creatorHeader').replaceChildren(back(),make('h2','',text),button('cta',label,click))
 }
 function editor(c,client){
  open(c.ref?'Edit profile':'Creator profile',`
   <form id="creatorEdit">
    <label for="creatorHandle">Creator handle</label>
    <input id="creatorHandle" type="text" required minlength="3" maxlength="20" pattern="[a-zA-Z][a-zA-Z0-9_]{2,19}" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="e.g. orbit_ace" aria-describedby="handleHelp">
    <small id="handleHelp">Start with a letter. Use 3–20 letters, numbers or underscores. Avoid real names.</small>
    <div id="avatarPicker"></div>
    <label class="visibilityChoice"><input type="checkbox" id="listCreator">Public creator profile</label>
    <p id="visibilityHelp"></p>
    <p role="alert" id="editError"></p>
    <button class="cta" type="submit">Save profile</button>
   </form>`)
  const input=$('#creatorHandle'),listed=$('#listCreator'),form=$('#creatorEdit'),submit=form.querySelector('button')
  input.value=c.handle||''
  listed.checked=c.listed
  const choices={battle:c.battle,race:c.race}
  for(const type of ['battle','race']){
   const set=make('fieldset','iconSet')
   set.append(make('legend','',type==='battle'?'Battle avatar':'Racer avatar'))
   const options=make('div','iconChoices')
   for(const name of icons[type]){
    const option=button('','',()=>{
     choices[type]=name
     for(const sibling of options.children)sibling.setAttribute('aria-pressed',sibling===option)
    })
    option.type='button'
    option.title=name
    option.setAttribute('aria-label',name)
    option.setAttribute('aria-pressed',name===choices[type])
    option.append(avatar(name,type==='race'))
    options.append(option)
   }
   set.append(options)
   $('#avatarPicker').append(set)
  }
  listed.onchange=()=>{
   $('#visibilityHelp').textContent=listed.checked?
    'Anyone can follow you and see your handle, avatars, public stats and achievements. Existing and future public posts in both games will link to this profile.':
    'Only you can see your profile. Published matchups stay public without your handle. Existing follows are paused until you go public.'
   submit.textContent=listed.checked?(c.listed?'Save changes':'Make profile public'):c.listed?'Make profile private':'Save private profile'
  }
  listed.onchange()
  form.onsubmit=async event=>{
   event.preventDefault()
   submit.disabled=true
   const error=$('#editError')
   error.textContent=''
   try{
    await client.editCreator(input.value.trim().toLowerCase(),choices.battle,choices.race,listed.checked)
    if(!modal.open||!form.isConnected)return
    modal.close()
    show('new','me')
    shelf.notify('Creator profile saved')
   }catch(e){
    submit.disabled=false
    error.textContent=e.code==='23505'||e.message==='Reserved handle'?'That handle is taken. Try a different one.':'Couldn’t save. Check your connection and try again.'
   }
  }
  input.focus()
 }
 function following(client){
  open('Following','<div class="creatorList" id="followList"></div><div id="followState" role="status"></div>')
  const list=$('#followList'),state=$('#followState')
  async function load(offset=0){
   state.textContent='Loading creators…'
   try{
    const matches=await client.directory('',true,offset)
    if(!list.isConnected)return
    state.replaceChildren()
    for(const c of matches.slice(0,12))list.append(row(c))
    if(matches.length>12)state.append(button('','Show more',()=>load(offset+12)))
    if(!list.children.length)state.append(make('p','','Find creators to fill your Following feed.'),button('cta','Find creators',()=>{modal.close();show('creators')}))
   }catch{state.replaceChildren(button('','Retry',()=>load(offset)))}
  }
  load()
 }
 function medals(c,race){
  const items=[
   [race?'On the grid':'First blood','Publish a '+(race?'race':'battle'),c.posts,1,'M5 21V3m0 1c6-5 8 5 15 0v10c-7 5-9-5-15 0'],
   [race?'Pit crew':'Legion','Feature 8 different orbs',c.orbs,8,'M4 8l8-5 8 5-8 5zM4 12l8 5 8-5M4 16l8 5 8-5'],
   [race?'Pole position':'Crowd favorite','Earn 10 likes',c.likes,10,'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z'],
   [race?'Grandstand':'Full house','Earn likes from 5 players',c.supporters,5,'M9 3h6v6l-3 4-3-4zM9 5H4v2a5 5 0 0 0 6 5m5-7h5v2a5 5 0 0 1-6 5m-2 1v7m-5 0h10'],
   [race?'Circuit regular':'Arena veteran','Publish 12 matchups',c.posts,12,'M12 2l8 4v6q-1 6-8 10-7-4-8-10V6zM8 11l3 3 5-6']
  ]
  const section=make('section','medals')
  const title=make('h2','','Achievements')
  title.append(make('span','',items.filter(([, ,n,goal])=>n>=goal).length+' / '+items.length))
  const list=make('div','medalRow')
  for(const [name,goal,n,target,path] of items){
   const earned=n>=target
   const badge=make('div',earned?'badge earned':'badge')
   const stamp=make('span','stamp')
   stamp.innerHTML=icon(path)
   const copy=make('div','')
   copy.append(make('strong','',name),make('small','',goal))
   const meter=make('span','medalMeter')
   const progress=make('i','')
   progress.style.width=Math.min(100,n/target*100)+'%'
   meter.append(progress)
   copy.append(meter,make('small','badgeProgress',earned?'✓ Earned':n+' / '+target))
   badge.append(stamp,copy)
   list.append(badge)
  }
  section.append(title,list,make('p','badgeNote','Progress reflects current public matchups and likes from other players.'))
  return section
 }
 function render(c,client,user){
  const header=$('.creatorHeader'),race=racerSite(),type=race?'races':'battles'
  const hero=make('div','creatorHero')
  const crest=make('div','crest')
  crest.append(avatar(race?c.race:c.battle,race))
  const identity=make('div','creatorName')
  const eyebrow=c.ref==='studio'?'Official studio':c.listed?'Public creator':'Private profile'
  const audience=make('span','audience',count(c.followers,'follower'))
  identity.append(make('small','',eyebrow),make('h1','',display(c)),audience)
  if(c.mine)identity.append(button('followingList','Following →',()=>following(client)))
  const actions=make('div','creatorActions')
  if(c.mine)actions.append(button('cta',c.ref?'Edit profile':'Set up profile',()=>editor(c,client)))
  else{
   const follow=button('cta','',async()=>{
    if(!user)return profile()
    follow.disabled=true
    try{
     c.followers=await client.follow(c.ref,!c.following)
     c.following=!c.following
     audience.textContent=count(c.followers,'follower')
     paint()
     shelf.notify(c.following?'Following '+display(c)+' in both games':'Unfollowed '+display(c))
    }catch{shelf.notify('Couldn’t update this follow. Try again.')}
    finally{follow.disabled=false}
   })
   function paint(){
    follow.textContent=c.following?'Unfollow':'＋ Follow'
    follow.setAttribute('aria-pressed',c.following)
   }
   paint()
   actions.append(follow)
  }
  if(c.listed)actions.append(button('copyCreator','Copy profile link',async()=>{
   const url=location.origin+location.pathname+'?creator='+encodeURIComponent(c.ref)+(race?'&mode=race':'')
   if(await copy(url,'Copy profile link'))shelf.notify('Profile link copied')
  }))
  hero.append(crest,identity,actions)
  const stats=make('dl','creatorStats')
  for(const [label,value] of [[race?'Races':'Battles',c.posts],['Orbs used',c.orbs],['Likes received',c.likes],['Likes · last 7 days',c.recent]]){
   const tile=make('div','')
   tile.append(make('dt','',label),make('dd','',value.toLocaleString()))
   stats.append(tile)
  }
  const top=make('div','profileBar')
  top.append(back(),make('strong','',race?'Orb Racer':'Orb Battle Ground'))
  header.replaceChildren(top,hero,stats)
  if(c.mine)header.append(make('p','privateStats','Only you · '+count(c.saved,'cloud save')+' · '+count(c.votes,'weekly vote')))
  header.append(medals(c,race),make('h2','postsHeading','Published '+type))
 }
 return {render,message,row,avatar}
}
