// Local fixtures only. No telemetry or Google grants leave this test.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const root=process.argv[2]||'http://127.0.0.1:8796/'
const browser=await chromium.launch()
try{
 const page=await browser.newPage({viewport:{width:390,height:844}})
 const errors=[],events=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(30000)
 await page.addInitScript(()=>{
  window.orbFixture=true
  Object.defineProperty(navigator,'userAgent',{value:'Mobile browser fixture'})
  Object.defineProperty(navigator,'webdriver',{get:()=>false})
  const send=window.fetch
  window.events=[]
  window.fetch=(url,args)=>{
   if(String(url).endsWith('/orb_log')){
    window.events.push(...JSON.parse(args.body).batch)
    return Promise.resolve(new Response(null,{status:204}))
   }
   return send(url,args)
  }
 })
 const data={sessions:12,active:8,played:11,repeat:4,accounts:6,posts:2,saves:3,newAccounts:2,retention:[1,3,1,2],feedback:[{game:'battle',message:'<img src=bad>',category:'Suggestion',submitted:'2026-12-21T12:50:00'}],pairs:[{game:'race',a:'Drill',b:'Bolt',starts:4}],daily:[{day:new Date().toISOString().slice(0,10),visits:12,battle:4,race:6}]}
 await page.route(root+'**',async r=>{
  if(!r.request().isNavigationRequest())return r.continue()
  const response=await r.fetch()
  const headers=response.headers()
  if(headers['content-security-policy'])headers['content-security-policy']=headers['content-security-policy'].replace(/https:\/\/[a-z]+\.supabase\.co/g,'https://orbtest.supabase.co')
  await r.fulfill({response,headers,body:(await response.text()).replace(/https:\/\/[a-z]+\.supabase\.co/g,'https://orbtest.supabase.co')})
 })
 let callback
 await page.route('**/*.supabase.co/**',r=>{
  const req=r.request(),url=new URL(req.url()),path=url.pathname
  if(path.endsWith('/orb_log'))events.push(...req.postDataJSON().batch)
  if(path.endsWith('/authorize')){
   const dest=new URL(url.searchParams.get('redirect_to'))
   dest.searchParams.set('code','test')
   callback=dest.href
   return r.fulfill({contentType:'text/html',body:'Test consent'})
  }
  if(path.endsWith('/token'))return r.fulfill({json:{user:{id:'owner',user_metadata:{}},access_token:'test',refresh_token:'test',expires_in:3600,token_type:'bearer'}})
  if(path.endsWith('/orb_growth')){
   const {p_game,p_days}=req.postDataJSON()
   const group={n:39,n1:35,r1:16,n7:22,r7:4,n30:0,r30:0}
   const has=p_game!=='race'
   return r.fulfill({json:{today:'2026-12-21',browsers:has?40:0,returning:has?19:0,weeks:{recent:50,prior:24},
    sessions:{total:94,opted:has?43:0,played:80,results:61,shared:13,saved:30,daily:21,completed:15,invited:3,reminded:4,outbound:8,referred:4,converted:3,calendar:2},
    cohorts:has?[{...group,kind:'total'},{...group,kind:'week',label:'2026-12-07'},{...group,kind:'source',label:'youtube'}]:[],
    trend:Array.from({length:p_days},(_,i)=>({d:new Date(Date.parse('2026-12-21')-i*86400000).toISOString().slice(0,10),sessions:15+i%6,fresh:i%6,returning_count:i%4,replaying:0})),
    returns:has?[{entry:'daily',visits:17,plays:12}]:[]}})
  }
  if(path.endsWith('/orb_player_report'))return r.fulfill({json:{usage:{sessions:0}}})
  if(path.endsWith('/orb_audience'))return r.fulfill({json:{users:5,newUsers:1,signedIn:3,sessions:10,playing:4,battle:3,race:1,browsers:0,legacy:2}})
  if(path.endsWith('/orb_insights'))return r.fulfill({json:data})
  return r.fulfill({json:[]})
 })
 let connected=false
 await page.route('**/api/youtube',r=>{
  const req=r.request(),{action}=req.postDataJSON()
  assert.equal(req.headers().authorization,'Bearer test')
  if(action==='start')return r.fulfill({json:{url:'https://accounts.google.com/o/oauth2/v2/auth?test=true'}})
  if(action==='complete')connected=true
  if(action==='forget')connected=false
  return r.fulfill({json:connected?{channel:{items:[{snippet:{title:'Report fixture'}}]},daily:{rows:[]},query:{},top:{rows:[]},videos:[]}:{connected:false}})
 })
 await page.route('https://accounts.google.com/**',r=>r.fulfill({contentType:'text/html',body:'Consent fixture'}))
 for(const race of [false,true]){
  await page.goto(root+(race?'?mode=race&src=youtube':'?a=Dusk&b=Zenith&src=youtube'))
  await page.waitForSelector('#studioAccount',{state:'attached'})
  await page.click(race?'#drive':'#go')
  await page.click(race?'#resultR':'#skip')
  await page.click(race?'#keepRace':'#keepBattle')

  await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')))
  events.push(...await page.evaluate(()=>window.events))
  await page.waitForLoadState('networkidle')
  const batch=events.filter(e=>e.game===(race?'race':'battle'))
  console.log(batch.map(e=>e.activity))
  for(const key of ['open','start','finish','skip','save'])assert.ok(batch.some(e=>e.activity===key&&e.source==='youtube'),key)
  assert.ok(batch.every(e=>!e.visitor&&!e.email&&!e.user_id))
 }
 await page.goto(root+'admin')
 await page.click('#report button')
 await page.waitForURL('**/authorize**')
 await page.goto(callback)
 await page.waitForSelector('.audience')
 await page.click('text=Detailed reports')
 await page.click('#tabs button:text-is("Studio")')
 await page.waitForSelector('.cards')
 assert.ok(await page.locator('.chart button:last-child').evaluate(b=>parseInt(getComputedStyle(b,':before').height)>120&&parseInt(getComputedStyle(b,':before').width)>0))
 await page.screenshot({path:'/tmp/orb-insights-test.png'})
 await page.click('#growthTab')
 await page.waitForSelector('.rates')
 assert.match(await page.innerText('.rates'),/45.7%/)
 await page.selectOption('.cohort select','source')
 assert.match(await page.innerText('.cohort table'),/YouTube/)
 for(const [width,height] of [[320,568],[1280,820]]){
  await page.setViewportSize({width,height})
  assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
  await page.screenshot({path:'/tmp/growth'+width+'.png',fullPage:true})
 }
 await page.selectOption('#game','race')
 await page.waitForSelector('.emptyGrowth')
 await page.selectOption('#days','90')
 await page.reload()
 await page.waitForSelector('.emptyGrowth')
 assert.equal(await page.inputValue('#days'),'90')
 await page.selectOption('#game','battle')
 await page.waitForSelector('.cohort table')
 assert.equal(await page.locator('.chart button').count(),90)
 await page.click('text=Matchups')
 await page.waitForSelector('text=Drill vs Bolt')
 await page.click('text=Feedback')
 await page.waitForSelector('text=<img src=bad>')
 assert.equal(await page.locator('#report img').count(),0)
 await page.click('text=YouTube')
 await page.click('text=Connect YouTube')
 await page.waitForURL('https://accounts.google.com/**')
 await page.goto(root+'admin?state=test&code=test')
 await page.waitForSelector('text=Top videos')
 await page.reload()
 await page.waitForSelector('text=Top videos')
 page.once('dialog',dialog=>dialog.accept())
 await page.click('text=Disconnect')
 await page.waitForSelector('text=Connect YouTube')
 assert.deepEqual(errors,[])
 console.log('Passed analytics, login, dashboard and read-only channel fixtures')
}finally{await browser.close()}
