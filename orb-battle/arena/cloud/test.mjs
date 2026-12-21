import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const base=process.argv[2]||'http://127.0.0.1:8795/'
const host='https://orbtest.supabase.co'
const user={id:'11111111-1111-4111-a111-111111111111',email:'pilot@example.com',aud:'authenticated',role:'authenticated',user_metadata:{full_name:'Test pilot'}}
const session={user,access_token:'fake-session',token_type:'bearer',refresh_token:'mock',expires_in:3600}
const browser=await chromium.launch()
try{
 const page=await browser.newPage({reducedMotion:'reduce',viewport:{width:320,height:720}})
 page.setDefaultTimeout(7000)
 let callbackURL,injected=false,seenCloud=false,denied=false,profile=null,rows=[]
 let mine=null,post=null
 const owned={ref:null,mine:true,listed:false,battle:'Dusk',race:'Bolt',followers:0,saved:1,votes:0}
 const studio={ref:'studio',handle:'orb_studio',listed:true,battle:'Dusk',race:'Bolt',followers:0,following:false}
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',async route=>{
  const req=route.request(),url=new URL(req.url())
  if(url.origin===new URL(base).origin){
   if(url.pathname.includes('/cloud/'))seenCloud=true
   if(!injected||!req.isNavigationRequest())return route.continue()
   const response=await route.fetch()
   return route.fulfill({response,body:(await response.text()).replace('<title>',`<meta name="orb-project" content="${host}"><meta name="orb-publishable-key" content="sb_publishable_mock"><meta name="orb-build" content="test"><title>`)})
  }
  if(url.origin!==host)return route.abort()
  const respond=(json,status=200)=>route.fulfill({json,status,headers:{'access-control-allow-origin':'*'}})
  if(url.pathname.endsWith('/authorize')){
   assert.equal(url.searchParams.get('provider'),'google')
   assert(url.searchParams.has('code_challenge'))
   const dest=new URL(url.searchParams.get('redirect_to'))
   assert.equal(dest.origin,new URL(base).origin)
   dest.searchParams.set('code','mock-code')
   callbackURL=dest.href;return route.fulfill({contentType:"text/html",body:"<p>Mock consent</p>"})
  }
  if(url.pathname.endsWith('/token'))return respond(session)
  if(url.pathname.endsWith('/user'))return respond(user)
  if(url.pathname.endsWith('/logout'))return respond({})
  if(url.pathname.endsWith('/rpc/orb_publish')){
   const {p_game,p_config}=req.postDataJSON()
   assert.equal(req.headers().authorization,'Bearer fake-session')
   assert(!p_config.result&&!p_config.email&&!p_config.user_id)
   post={id:'test-post',game:p_game,config:p_config,posted:new Date().toISOString(),mine:true,liked:false,likes:0}
   return respond(post.id)
  }
  if(url.pathname.endsWith('/rpc/orb_creator')){
   const {p_ref,p_game}=req.postDataJSON()
   return respond({posts:post?.game===p_game?1:0,orbs:2,likes:0,recent:0,supporters:0,...(p_ref==='studio'?studio:owned)})
  }
  if(url.pathname.endsWith('/rpc/orb_directory')){
   return respond([studio])
  }
  if(url.pathname.endsWith('/rpc/orb_follow')){
   const {p_ref,p_want}=req.postDataJSON()
   assert.equal(p_ref,'studio')
   studio.following=p_want
   studio.followers=Number(p_want)
   return respond(studio.followers)
  }
  if(url.pathname.endsWith('/rpc/orb_edit_creator')){
   const {p_handle,p_battle,p_race,p_listed}=req.postDataJSON()
   if(p_handle==='taken')return respond({code:'23505'},409)
   Object.assign(owned,{ref:'owned',handle:p_handle,battle:p_battle,race:p_race,listed:p_listed})
   return respond(owned.ref)
  }
  if(url.pathname.endsWith('/rpc/orb_feed')){
   const {p_game,p_sort,p_search}=req.postDataJSON()
   return respond(post?.game===p_game&&!p_search&&(p_sort!=='liked'||post.liked)?[post]:[])
  }
  if(url.pathname.endsWith('/rpc/orb_react')){
   const {p_id,p_action}=req.postDataJSON()
   assert.equal(post.id,p_id)
   if(p_action==='remove')post=null
   else {post.liked=p_action==='like';post.likes=Number(post.liked)}
   return respond(post?.likes||0)
  }
  if(url.pathname.endsWith('/rpc/orb_poll')){
   const {p_week,p_pick,p_game}=req.postDataJSON()
   assert.equal(p_game,'battle')
   if(p_pick!=null){
    assert.equal(p_week,'2026-12-21')
    assert.equal(req.headers().authorization,'Bearer fake-session')
    mine=p_pick
   }
   return respond({week:'2026-12-21',mine,counts:[0,1,2].map(i=>Number(i===mine))})
  }
  if(url.pathname.endsWith('/orb_profiles')){
   if(req.method()!=='GET')profile=req.postDataJSON()
   return respond(profile?[profile]:[])
  }
  if(url.pathname.endsWith('/orb_replays')){
   if(denied)return respond({message:'Offline'},403)
   if(req.method()==='POST'){
    const payload=req.postDataJSON()
    for(const row of payload)rows.push({...row,id:String(rows.length+1),created_at:new Date().toISOString()})
    return respond([])
   }
   if(req.method()==='DELETE')rows=rows.filter(r=>'eq.'+r.id!==url.searchParams.get('id'))
   return respond(rows.filter(r=>'eq.'+r.game===url.searchParams.get('game')))
  }
  errors.push(url.pathname)
  return route.abort()
 })
 const click=text=>page.locator('#cloudShelf button').filter({hasText:text}).first().click()
 await page.goto(base+'?saved=1')
 await page.waitForSelector('#savedList.empty')
 assert(!seenCloud)
 injected=true
 for(const race of [false,true]){
  await page.goto(base+(race?'?mode=race&raceSeed=601':'?light=1&seed=303'))
  await page.click(race?'#resultR':'#skip')
  await page.click(race?'#keepRace':'#keepBattle')
  await page.click('#savedTab')
  if(!race){
   await click('Continue with Google')
   await page.waitForURL(host+"/auth/v1/authorize**")
   await page.goto(callbackURL)
   await page.waitForSelector('.profileName')
   page.once('dialog',dialog=>dialog.accept('Gladiator'))
   await click('Test pilot')
   await page.waitForSelector('.profileName:text("Gladiator")')
  }
  if(!race)await click('Back up 1')
  if(race)await page.waitForSelector('#cloudShelf button:text("Cloud (1)")')
  else await page.waitForSelector('#cloudShelf button:text("This browser")')
  assert.equal(rows.length,race?2:1)
  assert.equal(rows.at(-1).game,race?'race':'battle')
  assert.equal(rows.at(-1).user_id,user.id)
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await page.reload()
  await page.waitForSelector('.profileName:text("Gladiator")')
  assert.equal(await page.locator('#cloudShelf button:text("Back up")').count(),0)
  if(race){
   await click('Cloud (1)')
   page.once('dialog',d=>d.accept())
   await page.click('#savedList .forget')
   await page.waitForSelector('#cloudShelf button:text("Back up 1")')
   assert.equal(rows.length,1)
   denied=true
   await click('Back up 1')
   await page.waitForSelector('#cloudShelf button:text("Retry")')
   denied=false
   await click('Retry')
   await click('Sign out')
   await page.waitForSelector('#cloudShelf button:text("Continue with Google")')
   assert.equal(await page.locator('#savedList article').count(),1)
  }
 }
 await page.goto(base+'?vote=1')
 await page.click('.ballotRow button')
 assert.equal(mine,null)
 await page.click('.googleEntry')
 await page.waitForURL(host+"/auth/v1/authorize**")
 await page.goto(callbackURL)
 await page.waitForSelector('#ballotList')
 assert.equal(mine,null)
 await page.locator('.ballotRow button').nth(1).click()
 await page.waitForSelector('.ballotRow:nth-child(2) [aria-pressed=true]')
 assert.equal(mine,1)
 await page.locator('.ballotRow button').nth(2).click()
 await page.waitForSelector('.ballotRow:nth-child(3) [aria-pressed=true]')
 assert.equal(await page.textContent('#voteCount'),'1 vote')
 assert.equal(mine,2)
 await page.click('.ballotRow a')
 await page.getByRole('button',{name:'Play this matchup'}).waitFor()
 assert.equal((await page.evaluate(()=>JSON.parse(window.render_game_to_text()))).playing,false)
 await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{window.challengeLink=t}}}))
 for(const race of [false,true]){
  await page.goto(base+'?discover=1'+(race?'&mode=race':''))
  await page.click('#racer')
  await page.waitForSelector(race?'body.discover:not(.racing)':'body.discover.racing')
  await page.click('#racer')
  await page.waitForSelector(race?'body.discover.racing':'body.discover:not(.racing)')
  await page.click('#myProfile')
  await page.waitForSelector('.privateStats')
  await page.click('.creatorActions .cta')
  if(!race){
   assert.equal(await page.inputValue('#creatorHandle'),'')
   assert(!await page.isChecked('#listCreator'))
   await page.fill('#creatorHandle','taken')
   await page.click('#creatorEdit .cta')
   await page.waitForSelector('#editError:text("taken")')
   await page.fill('#creatorHandle','TestPilot')
   await page.click('.iconChoices [aria-label="Arc"]')
   await page.click('.iconChoices [aria-label="Prism"]')
  }
  await page.click('#listCreator')
  await page.click('#creatorEdit .cta')
  await page.waitForSelector('#creatorEdit',{state:'hidden'})
  await page.waitForSelector(race?'.creatorName small:text("Private profile")':'.creatorName small:text("Public creator")')
  assert.equal(await page.textContent('.creatorName h1'),'@testpilot')
  assert.equal(owned.battle,'Arc')
  assert.equal(owned.race,'Prism')
  assert.equal(owned.listed,!race)
  assert.equal(await page.locator('.copyCreator').count(),race?0:1)
  await page.click('.profileBack')
  await page.click('[data-sort=creators]')
  await page.click('.creatorRow')
  await page.click('.creatorActions .cta')
  await page.waitForSelector('.audience:text("1 follower")')
  await page.click('.profileBack')
  await page.click('#myProfile')
  await page.click('.followingList')
  await page.click('#followList .creatorRow')
  await page.click('.creatorActions .cta')
  await page.waitForSelector('.audience:text("0 followers")')
  await page.click('.profileBack')
  await page.click('#postFromSaved')
  await page.waitForSelector('#cloudShelf .profileName')
  await page.click('.publishSave')
  await page.click('#postActions .quiet')
  assert.equal(post,null)
  await page.click('.publishSave')
  await page.click('#postActions .cta')
  await page.waitForSelector('.feedCard')
  assert.equal(post.game,race?'race':'battle')
  await page.click('#myProfile')
  await page.waitForSelector('.badge.earned')
  assert.equal(await page.locator('.badge.earned').count(),1)
  await page.click('.profileBack')
  await page.waitForSelector('.feedCard')
  await page.click('.heart')
  await page.waitForSelector('.heart[aria-pressed=true]')
  await page.click('[data-sort=liked]')
  await page.click('.heart')
  await page.waitForSelector('#feedState button')
  await page.click('[data-sort=new]')
  await page.fill('#feedSearch','unlisted')
  await page.waitForSelector('#feedState button:text("Clear search")')
  await page.click('#feedState button')
  await page.click('.challenge')
  await page.click('.pickSides button')
  await page.click('#prediction .cta')
  const link=await page.evaluate(()=>window.challengeLink)
  const dest=new URL(link)
  assert.equal(dest.searchParams.get('challenge'),'0')
  assert.equal(dest.searchParams.get(race?'raceSeed':'seed'),race?'601':'303')
  await page.goto(link)
  await page.click('#prediction .cta')
  await page.waitForFunction(()=>JSON.parse(window.render_game_to_text()).playing)
  await page.click('#openDiscover')
  await page.click('#settingsButton')
  await page.click('#donePrefs')
  await page.click('[data-sort=mine]')
  await page.click('.unpublish')
  await page.click('#postActions .cta')
  await page.waitForSelector('#feedState p')
  assert.equal(post,null)
  await page.click('#savedTab')
  await page.waitForSelector('#savedList article')
 }
 assert.deepEqual(errors,[])
 console.log('Passed opt-in, Google PKCE, profile, private backup, deduplication, removal, offline retry guest preservation, sign-in return, voting, vote replacement and matchup launch, profile editing, privacy, follows, achievements, publish confirmation, likes, search, challenge playback and unpublishing with intercepted requests.')
}finally{await browser.close()}
