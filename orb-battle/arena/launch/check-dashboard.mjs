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
 create table auth.users(id uuid primary key,created_at timestamptz default now());
 create table public.orb_posts(user_id uuid,game text,created_at timestamptz);
 create table public.orb_votes(game text,week_start date);
 create table public.orb_replays(game text,created_at timestamptz);
 create function auth.uid() returns uuid language sql as $$select current_setting('test.uid',true)::uuid$$;`)
 for(const file of ['20261221000600_insights','20261221000900_single_owner','20261224000100_dashboard_access']){
  await db.exec(readFileSync('cloud/supabase/migrations/'+file+'.sql','utf8'))
 }
 await db.exec(`insert into auth.users values ('${owner}'),('${member}');
 insert into public.orb_admins values ('${owner}')`)
 await assert.rejects(db.exec(`insert into public.orb_admins values ('${member}')`),/duplicate key/)
 const access='select public.orb_dashboard_access() as result'
 const report="select public.orb_insights('all',30) as result"
 const denied=sql=>assert.rejects(db.query(sql),e=>e.code==='42501')
 await db.exec('set role anon')
 await denied(access)
 await denied(report)
 await db.exec('reset role; set role authenticated')
 const as=id=>db.query("select set_config('test.uid',$1,false)",[id])
 await as(member)
 await denied('select * from public.orb_admins')
 await denied('select * from public.orb_feedback')
 await denied('select * from public.orb_events')
 await denied(report)
 assert.equal((await db.query(access)).rows[0].result,false)
 await as(owner)
 assert.equal((await db.query(access)).rows[0].result,true)
 await db.query(report)
 console.log('PostgreSQL guest, member, sole owner and protected reports passed')
 for(const [width,height,home,filter] of [[1366,768,'/','battle'],[390,844,'/?site=racer','racer']]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
  page.setDefaultTimeout(25000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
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
   if(path.endsWith('/user'))return route.fulfill({json:user})
   if(path.endsWith('/logout'))return route.fulfill({status:204})
   if(path.endsWith('/orb_dashboard_access')||path.endsWith('/orb_insights')){
    const check=path.endsWith('/orb_dashboard_access')
    if(check)checks++;else reports++
    if(check&&fail)return route.fulfill({status:403,json:{code:'42501'}})
    const uid=req.headers().authorization.slice(7)
    assert([owner,member].includes(uid))
    await as(uid)
    try{
     const json=(await db.query(check?access:report)).rows[0].result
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
    const item=page.getByRole('link',{name:new RegExp(name)})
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
   await page.click('#studioAccount')
   await page.click('#community .googleEntry')
   await page.waitForSelector('#cloudShelf button:text("Sign out")')
   await visit()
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
    await page.waitForSelector('#report .cards')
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
  assert.equal(reports,2) // One direct report check per signed-in account.
  assert.deepEqual(errors,[])
  console.log(filter,width,'filters, socials, OAuth fixture, restored sessions, access and sign-out passed',checks,reports)
  await page.close()
 }
}finally{await browser.close();await db.close()}
