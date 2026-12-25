// From arena: node launch/check-dashboard.mjs <loopback origin> <PGlite installation>
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
const origin=new URL(process.argv[2]).origin
assert.equal(new URL(origin).hostname,'127.0.0.1')
const {PGlite}=createRequire(resolve(process.argv[3],'package.json'))('@electric-sql/pglite')
const db=new PGlite()
const owner='00000000-0000-0000-0000-000000000001'
const member='00000000-0000-0000-0000-000000000002'
const browser=await chromium.launch()
try{
 await db.exec(`create role anon; create role authenticated; create schema auth;
 create table auth.users(id uuid primary key,last_sign_in_at timestamptz default now(),deleted_at timestamptz,is_anonymous boolean default false,created_at timestamptz default now());
 create table public.orb_posts(user_id uuid,game text,created_at timestamptz);
 create table public.orb_votes(user_id uuid,game text,week_start date);
 create table public.orb_replays(user_id uuid,game text,created_at timestamptz);
 create function auth.uid() returns uuid language sql as $$select nullif(current_setting('test.uid',true),'')::uuid$$;`)
 for(const file of ['20261221000600_insights','20261221000900_single_owner','20261221001000_video_visits','20261221001100_daily','20261221001300_growth','20261221001400_first_players','20261224000100_dashboard_access','20261225000100_audience','20261225000200_first_play']){
  await db.exec(readFileSync('cloud/supabase/migrations/'+file+'.sql','utf8'))
 }
 await db.exec(`insert into auth.users values ('${owner}'),('${member}');
 insert into public.orb_admins values ('${owner}')`)
 await assert.rejects(db.exec(`insert into public.orb_admins values ('${member}')`),/duplicate key/)
 const access='select public.orb_dashboard_access() as result'
 const audience="select public.orb_audience('all',30) as result"
 const players="select public.orb_player_report('all',30) as result"
 const report="select public.orb_insights('all',30) as result"
 const denied=sql=>assert.rejects(db.query(sql),e=>e.code==='42501')
 await db.exec('set role anon')
 await denied(access)
 await denied('select orb_screen_visit(null)')
 await denied('select * from orb_excluded_visits')
 await denied(report)
 await denied(audience)
 await denied(players)
 await db.exec('reset role; set role authenticated')
 const as=id=>db.query("select set_config('test.uid',$1,false)",[id])
 await as(member)
 await denied('select * from public.orb_admins')
 await denied('select * from public.orb_feedback')
 await denied('select * from public.orb_events')
 await denied('select * from public.orb_excluded_visits')
 await denied("select orb_growth('all',30)")
 await denied("select orb_first_players(30)")
 await denied("select orb_youtube_visits(30)")
 await denied(report)
 await denied(audience)
 await denied(players)
 assert.equal((await db.query(access)).rows[0].result,false)
 await as(owner)
 assert.equal((await db.query(access)).rows[0].result,true)
 await db.query(report)
 const event={v:2,sid:member,format:'duel',a:'Ember',b:'Drift',game:'battle',activity:'start',source:'direct',device:'desktop',surface:'studio',screened:true}
 const log=values=>db.query('select public.orb_log($1)',[JSON.stringify(values)])
 await log([{...event,sid:owner}])
 assert.equal((await db.query(audience)).rows[0].result.sessions,0)
 await as(member)
 await log([{...event,wait_seconds:9,quick:true},event])
 await log([{...event,sid:owner,screened:false}])
 await db.exec(`reset role;
 insert into public.orb_replays values ('${owner}','battle',now()),('${member}','battle',now());
 insert into public.orb_daily_completions values ('${member}','battle',current_date);
 insert into public.orb_events(sid,source,game,activity,surface,device) values ('${owner}','youtube','battle','start','studio','mobile');
 set role authenticated;`)
 await as(owner)
 const actual=(await db.query(audience)).rows[0].result
 assert.deepEqual(actual,{participants:1,quiet:0,memberPlays:1,mobile:0,mobilePlays:0,quick:1,medianSeconds:9,users:1,newUsers:1,signedIn:1,sessions:1,playing:1,battle:1,race:0,browsers:0,visitors:0,linked:0,legacy:1})
 assert.equal((await db.query("select public.orb_audience('race',7) as result")).rows[0].result.sessions,0)
 assert.equal((await db.query(report)).rows[0].result.sessions,1)
 assert.equal((await db.query(report)).rows[0].result.saves,1)
 assert.equal((await db.query("select orb_growth('all',30) as r")).rows[0].r.sessions.total,1)
 assert.equal((await db.query("select orb_youtube_visits(30) as r")).rows[0].r.total,null)
 assert.equal((await db.query("select orb_first_players(30) as r")).rows[0].r.starts,1)
 console.log('PostgreSQL guest, member, sole owner and protected reports passed')
 const counts=(await db.query(players)).rows[0].result
 assert.equal(counts.usage.repeat,1)
 assert.equal(counts.usage.sessions,1)
 assert.equal(counts.pairs[0].starts,2)
 assert.equal(counts.reach.visitors,0)
 await db.exec(`reset role; insert into orb_events(at_time,sid,visitor,source,game,activity,surface,device,screened,run_type)
 select current_date-age,gen_random_uuid(),md5('opted')::uuid,'youtube','race','start','studio','mobile',true,'cup'
 from (values(10),(9),(3)) t(age);set role authenticated;`)
 const visits=(await db.query(players)).rows[0].result
 assert.equal(visits.reach.visitors,1)
 assert.equal(visits.reach.returning,1)
 assert.equal(visits.reach.week,1)
 assert.deepEqual(visits.retention.map(r=>r.retained),[1,1,0])
 assert(!JSON.stringify(visits).includes(member))
 // A result after skipping does not count as a watched finish. Passive
 // views and remixes must not inflate player starts.
 await as(member)
 const synthetic=async (sid,events)=>log(events.map(([activity,game='battle',surface='studio'])=>({
  ...event,sid,activity,game,surface,format:surface==='feed'?'feed':game==='race'?'music':'duel'
 })))
 await synthetic('10000000-0000-0000-0000-000000000001',[['start'],['skip'],['finish']])
 await synthetic('10000000-0000-0000-0000-000000000002',[['start'],['finish'],['start','race'],['save','race']])
 await synthetic('10000000-0000-0000-0000-000000000003',[['feed','race','feed'],['finish','race','feed'],['remix','race','feed']])
 await as(owner)
 const {usage}= (await db.query(players)).rows[0].result
 assert.equal(usage.results,1)
 assert.equal(usage.cross,1)
 assert.equal(usage.remix,1)
 assert.equal(usage.skip,1)
 assert.equal(usage.played,6)
 assert.equal(usage.saved,1)
 assert.equal(usage.sessions,7)
 // Reproduce anonymous arrival → sign-in → delayed pagehide, including an
 // attempted member flag from a guest and batches from a preview and a bot.
 const sid='10000000-0000-0000-0000-000000000004'
 const guest={...event,sid,member_session:true,device:'mobile',source:'youtube'}
 const headers=(origin,agent)=>db.query("select set_config('request.headers',$1,false)",[JSON.stringify({origin,'user-agent':agent})])
 const live='https://orb-battle-ground.vercel.app'
 const screen="select orb_screen_visit('"+sid+"') as allowed"
 const before=(await db.query(audience)).rows[0].result
 await as('')
 await db.exec('set role anon')
 await headers('http://127.0.0.1:8943','Safari')
 await log([guest])
 await headers(live,'HeadlessChrome/131')
 await log([guest])
 await headers(live,'Mobile Safari')
 await log([{...guest,v:1}])
 await log([guest,{...guest,sid:owner}])
 await db.exec('set role authenticated')
 await as(owner)
 assert.deepEqual((await db.query(audience)).rows[0].result,before)
 await as('')
 await db.exec('set role anon')
 await log([{...guest,activity:'open'},{...guest,activity:'engage'},guest])
 await db.exec('set role authenticated')
 await as(member)
 assert.equal((await db.query(screen)).rows[0].allowed,false)
 await as(owner)
 const during=(await db.query(audience)).rows[0].result
 assert.equal(during.playing,before.playing+1)
 assert.equal(during.mobilePlays,before.mobilePlays+1)
 assert.equal(during.memberPlays,before.memberPlays)
 assert.equal((await db.query(screen)).rows[0].allowed,true)
 await as('')
 await db.exec('set role anon')
 await log([guest])
 await db.exec('set role authenticated')
 await as(owner)
 assert.deepEqual((await db.query(audience)).rows[0].result,{...before,legacy:before.legacy+1})
 assert.equal((await db.query(report)).rows[0].result.sessions,before.sessions)
 assert.equal((await db.query(players)).rows[0].result.usage.sessions,before.sessions)
 console.log('Passed guest, bot, preview, forged membership, owner login and late batch filtering')
 for(const [width,height,home,filter] of [[1366,768,'/','battle'],[390,844,'/?site=racer','racer']]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
  page.setDefaultTimeout(25000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{
   window.orbFixture=true
   Object.defineProperty(navigator,'userAgent',{value:'Account test browser'})
   Object.defineProperty(navigator,'webdriver',{get:()=>false})
  })
  const confirmed=[]
  let id=owner,checks=0,reports=0,fail=false
  await page.route('**/*',async route=>{
   const req=route.request(),url=new URL(req.url()),path=url.pathname
   if(path.startsWith('/_vercel/')||path==='/api/report')return route.fulfill({status:204})
   if(url.origin===origin)return route.continue()
   if(!url.hostname.endsWith('.supabase.co'))return route.abort()
   const user={id,email:'player@example.test',user_metadata:{admin:true}}
   if(path.endsWith('/authorize')){
    const dest=new URL(url.searchParams.get('redirect_to'))
    assert.equal(dest.origin,origin)
    dest.searchParams.set('code','local-test')
    return route.fulfill({status:302,headers:{location:dest.href}})
   }
   if(path.endsWith('/token'))return route.fulfill({json:{user,access_token:id,refresh_token:'fixture',expires_in:3600,token_type:'bearer'}})
   if(path.endsWith('/orb_screen_visit')){
    assert.equal(req.headers().authorization,'Bearer '+id)
    if(id===owner)confirmed.push(req.postDataJSON().p_sid)
    return route.fulfill({json:id===owner})
   }
   if(path.endsWith('/user'))return route.fulfill({json:user})
   if(path.endsWith('/logout'))return route.fulfill({status:204})
   if(path.endsWith('/orb_dashboard_access')||path.endsWith('/orb_insights')||path.endsWith('/orb_audience')||path.endsWith('/orb_player_report')){
    const check=path.endsWith('/orb_dashboard_access')
    if(check)checks++;else reports++
    if(check&&fail)return route.fulfill({status:403,json:{code:'42501'}})
    const uid=req.headers().authorization.slice(7)
    assert([owner,member].includes(uid))
    await as(uid)
    try{
     const json=(await db.query(check?access:path.endsWith('/orb_audience')?audience:path.endsWith('/orb_player_report')?players:report)).rows[0].result
     return route.fulfill({json})
    }catch(e){
     assert.equal(e.code,'42501')
     return route.fulfill({status:403,json:{code:e.code}})
    }
   }
   return route.fulfill({json:[]})
  })
  const visit=async()=>{
   await page.goto(origin+home)
   await page.waitForSelector('#boot',{state:'hidden'})
  }
  const links=async()=>{
   for(const [name,href] of [['YouTube','https://www.youtube.com/@OrbBattlegroundSimulator'],['TikTok','https://www.tiktok.com/@orbbattlegrounds']]){
    const item=page.getByRole('link',{name:'Orb Battlegrounds on '+name,exact:true})
    assert.equal(await item.getAttribute('href'),href)
    assert(await item.isVisible())
   }
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  }
  await visit()
  await links()
  await page.getByRole('link',{name:'Patch Notes'}).click()
  await page.waitForSelector('nav a[href="?game='+filter+'"][aria-current]')
  await links()
  const tags=await page.locator('article').evaluateAll(rows=>rows.map(row=>row.dataset.games.split(' ')))
  for(const [label,game] of [['All updates',null],['Battle','battle'],['Racer','racer']]){
   const n=tags.filter(values=>!game||values.includes(game)).length
   assert(n>0)
   await page.getByRole('link',{name:label,exact:true}).click()
   await page.waitForSelector('nav a[aria-current]:text-is("'+label+'")')
   assert.equal(await page.locator('article:visible').count(),n)
   if(game)assert.equal(await page.locator('article:visible:not([data-games~="'+game+'"])').count(),0)
  }
  for(id of [owner,member]){
   await visit()
   const guestSid=await page.evaluate(()=>sessionStorage.getItem('orb.sid'))
   assert(guestSid)
   await page.click('#studioAccount')
   await page.click('#community .googleEntry')
   await page.waitForSelector('#cloudShelf button:text("Sign out")')
   if(id===owner){
    await page.waitForFunction(()=>localStorage.getItem('orb.internal')==='1')
    assert(confirmed.includes(guestSid))
   }
   await visit()
   assert.equal(await page.evaluate(()=>window.orbInternal()),id===owner)
   await page.waitForSelector('#studioAccount.member')
   const count=reports
   const menu=async()=>{
    const done=page.waitForResponse(r=>r.url().endsWith('/orb_dashboard_access'))
    await page.click('#studioAccount')
    await (await done).finished()
    await page.waitForTimeout(100)
   }
   await menu()
   assert.equal(reports,count)
   if(id===owner){
    await page.waitForSelector('#adminDashboard')
    if(process.env.CAPTURE)await page.screenshot({path:process.env.CAPTURE+'/account'+width+'.jpg'})
    await page.click('#adminDashboard')
    await page.waitForSelector('#report .audience')
    assert.equal(await page.innerText('.audience strong:first-of-type >> nth=0'),'1')
    assert(!await page.isVisible('#tabs'))
    if(process.env.CAPTURE)await page.screenshot({path:process.env.CAPTURE+'/overview'+width+'.jpg',fullPage:true})
    await page.click('.exclusions summary')
    assert(await page.isChecked('.exclusions input'))
    assert.match(await page.innerText('#report'),/Signed-in play/)
    assert.equal(await page.evaluate(()=>localStorage.getItem('orb.internal')),'1')
    await page.uncheck('.exclusions input')
    await page.click('text=Detailed reports')
    await page.waitForSelector('#report .chart')
    await page.click('#playersTab')
    await page.waitForSelector('.playerReport')
    if(process.env.CAPTURE)await page.screenshot({path:process.env.CAPTURE+'/players'+width+'.jpg',fullPage:true})
    await page.click('text=Overview')
    await page.waitForSelector('.audience')
    await visit()
    fail=true
    await menu()
    fail=false
    assert.equal(await page.locator('#adminDashboard').count(),0)
   }else{
    assert.equal(await page.locator('#adminDashboard').count(),0)
    await page.goto(origin+'/admin')
    await page.waitForSelector('text=Owner access required')
    assert(!await page.isVisible('#tabs'))
   }
   await visit()
   await page.click('#studioAccount')
   await page.click('#manageSaves')
   await page.click('#cloudShelf button:text("Sign out")')
   await page.waitForSelector('#cloudShelf .savedGoogle')
   await visit()
   await page.click('#studioAccount')
   await page.waitForSelector('#community .googleEntry')
   assert.equal(await page.locator('#adminDashboard').count(),0)
   await page.goto(origin+'/admin')
   await page.waitForSelector('text=Sign in with the Orb Studio owner account')
  }
  assert.equal(reports,5) // Two overview loads, two detailed reports and a denied request.
  assert.deepEqual(errors,[])
  console.log(filter,width,'filters, socials, OAuth fixture, restored sessions, access and sign-out passed',checks,reports)
  await page.close()
 }
}finally{await browser.close();await db.close()}
