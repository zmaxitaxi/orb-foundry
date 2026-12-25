import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {resolveVideo} from './lib/video-index.mjs'
const root=process.argv[2]||'http://127.0.0.1:8796/'
const release=(id,slot,title,description,duration)=>({id,status:{privacyStatus:'public'},contentDetails:{duration},snippet:{publishedAt:'2026-12-21T00:00:00Z',title,description,tags:['of-20261221-'+slot]}})
const duel=release('Ob7xdjeAQqM','noon-short','Crash vs Thorn','Who wins the duel, Crash or Thorn?\nOrb Battle Ground · 200 HP per orb','PT31S')
const relay=release('u6kY6VNIij0','noon-longform','Nimbus vs Dealer','Who wins the 5-a-side relay, Nimbus or Dealer?\nOrb Battle Ground · 200 HP per orb','PT2M32S')
const race=release('fixtureRace','afternoon-short','Grow vs Carry','Orb Racer · Classic','PT43S')
for(const status of ['private','unlisted'])assert.ok(!resolveVideo({...duel,status:{privacyStatus:status}}))
assert.ok(!resolveVideo({...duel,contentDetails:{duration:'PT59S'}}))
assert.ok(!resolveVideo({...duel,snippet:{...duel.snippet,tags:[]}}))
const fixtures=[duel,relay,race].map(resolveVideo)
assert.deepEqual(fixtures.map(v=>v.config.seed??v.config.raceSeed),[1401426017,2699778618,1725016021])
const browser=await chromium.launch()
try{
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
 page.setDefaultTimeout(15000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(()=>{
  window.orbFixture=true
  Object.defineProperty(navigator,'userAgent',{value:'Mobile browser fixture'})
  Object.defineProperty(navigator,'webdriver',{get:()=>false})
  const send=window.fetch
  window.fetch=(url,args)=>{
   if(String(url).endsWith('/orb_log')){
    sessionStorage.setItem('testEvents',JSON.stringify([...JSON.parse(sessionStorage.testEvents||'[]'),...JSON.parse(args.body).batch]))
    return Promise.resolve(new Response(null,{status:204}))
   }
   return send(url,args)
  }
 })
 let fake=false
 await page.route('**/api/releases',r=>fake?r.abort():r.fulfill({json:fixtures}))
 await page.route('**/*.supabase.co/**',r=>r.request().url().endsWith('/orb_videos')?r.fulfill({json:fixtures}):r.abort())
 await page.route('https://i.ytimg.com/**',r=>r.abort())
 await page.goto(root+'play?src=youtube&campaign=profile')
 await page.waitForSelector('.release')
 assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
 await page.screenshot({path:'/tmp/orb-play-mobile.png'})
 await page.setViewportSize({width:1280,height:800})
 await page.screenshot({path:'/tmp/orb-play-desktop.png'})
 for(const [i,v] of fixtures.entries()){
  fake=i===2
  if(i===0){
   await page.fill('input','Crash')
   await page.click('.release .accent')
  }else await page.goto(root+'play?src=youtube&v='+v.id)
  await page.getByRole('button',{name:'Play this matchup'}).waitFor()
  const state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()))
  const config=await state()
  assert.equal(config.seed,v.config.seed??v.config.raceSeed)
  assert.equal(config.playing,false)
  if(fake)assert.equal(config.song,'metamorphosis')
  await page.click(fake?'#drive':'#go')
  await page.click(fake?'#resultR':'#skip')
  await page.waitForSelector(fake?'#keepRace':'#keepBattle')
  const result=await state()
  console.log(v.title,config.seed,result.winner,result.elapsed??result.tick,config.mode,config.upNext,result.round)
  const events=await page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(sessionStorage.testEvents)})
  for(const e of ['open','start','finish'])assert.ok(events.some(x=>x.activity===e&&x.game===v.game&&x.campaign===v.id&&x.source==='youtube'),e)
  assert.equal(new Set(events.map(e=>e.sid)).size,1)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
