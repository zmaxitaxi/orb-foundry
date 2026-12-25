// Browser-only fixtures. Block every database request and capture analytics in memory.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const root=process.argv[2]||'http://127.0.0.1:8792/'
const browser=await chromium.launch()
try{
 const page=await browser.newPage({viewport:{width:320,height:568},reducedMotion:'reduce'})
 page.setDefaultTimeout(12000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*.supabase.co/**',r=>r.abort())
 await page.addInitScript(()=>{
  window.orbFixture=true
  Object.defineProperty(navigator,'userAgent',{value:'Mobile browser fixture'})
  Object.defineProperty(navigator,'webdriver',{get:()=>false})
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async url=>{window.invite=url}}})
  const fetch0=window.fetch
  window.seen=[]
  window.fetch=(url,args)=>{
   if(String(url).endsWith('/orb_log')){
    window.seen.push(...JSON.parse(args.body).batch)
    return Promise.resolve(new Response(null,{status:204}))
   }
   return fetch0(url,args)
  }
 })
 const events=()=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return window.seen})
 for(const game of ['battle','race']){
  await page.goto(root+'?daily=1&src=shared&campaign=daily_invite'+(game==='race'?'&mode=race':''))
  await page.waitForSelector('#dailyPicks button')
  const open=(await events())[0]
  assert.equal(open.game,game)
  assert.equal(open.surface,'daily')
  assert.equal(open.campaign,'daily_invite')
  assert.equal(open.visitor,undefined)
  assert.equal(await page.isChecked('#dailyConsent input'),false)
  await page.check('#dailyConsent input')
  assert.equal(await page.locator('.studioConsent').first().inputValue(),'return')
  await page.uncheck('#dailyConsent input')
  assert.equal(await page.locator('.studioConsent').first().inputValue(),'session')
  await page.locator('#dailyPicks button').first().click()
  await page.evaluate(()=>window.advanceTime(160000))
  await page.click('#dailyInvite')
  const url=new URL(await page.evaluate(()=>window.invite))
  assert.equal(url.searchParams.has('mode'),game==='race')
  assert.equal(url.searchParams.get('campaign'),'daily_invite')
  for(const name of ['daily_complete','invite'])assert.ok((await events()).some(x=>x.activity===name&&x.game===game&&x.surface==='daily'))
 }
 await page.goto(root)
 await page.waitForSelector('.studioConsent',{state:'attached'})
 const before=await page.inputValue('#size')
 await page.locator('.studioConsent').first().evaluate(e=>{e.value='return';e.dispatchEvent(new Event('change'))})
 assert.equal(before,await page.inputValue('#size'))
 await page.goto(root+'rank?mode=race')
 const entry=(await events())[0]
 assert.ok(entry.visitor&&entry.game==='race'&&entry.surface==='rankings')
 await page.goto(root)
 await page.waitForSelector('.studioConsent',{state:'attached'})
 assert.equal((await events())[0].visitor,entry.visitor)
 await page.locator('.studioConsent').first().evaluate(e=>{e.value='off';e.dispatchEvent(new Event('change'))})
 await page.reload()
 await page.waitForSelector('.studioConsent',{state:'attached'})
 assert.deepEqual(await events(),[])
 assert.equal(await page.evaluate(()=>localStorage.getItem('orb.visitor')),null)
 assert.deepEqual(errors,[])
 console.log('Verified opt-in continuity, consent withdrawal, both daily invitations and game attribution')
}finally{await browser.close()}
