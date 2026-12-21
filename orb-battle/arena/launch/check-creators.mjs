// Read-only browser smoke check against the public Studio profile.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const base=process.argv[2]||'https://orb-battle-ground.vercel.app/'
const browser=await chromium.launch()
try{
 const page=await browser.newPage({reducedMotion:'reduce'})
 const errors=[]
 page.setDefaultTimeout(12000)
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*.supabase.co/**',r=>/\/orb_(creator|directory|feed)$/.test(new URL(r.request().url()).pathname)?r.continue():r.abort())
 await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{window.link=t}}}))
 for(const race of [false,true]){
  const mode=race?'&mode=race':''
  await page.goto(base+'?discover=1'+mode)
  await page.click('[data-sort=creators]')
  await page.fill('#feedSearch','@orb_studio')
  await page.click('.creatorRow')
  await page.waitForSelector('.creatorHero')
  await page.waitForSelector('.feedCard')
  assert.equal(await page.locator('.privateStats').count(),0)
  assert.equal(await page.locator('.badge').count(),5)
  assert.equal(await page.textContent('.creatorName h1'),'Orb Studio')
  await page.click('.copyCreator')
  assert.equal(await page.evaluate(()=>window.link),base+'?creator=studio'+mode)
  await page.click('.creatorActions .cta')
  await page.click('#guestEntry')
  for(const width of [1440,1171,1024,768,700,540,390,320]){
   await page.setViewportSize({width,height:900})
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Overflow '+width)
   if(process.env.PROFILE_SHOTS&&[1440,390].includes(width))await page.screenshot({path:'/tmp/creator-'+(race?'race':'battle')+width+'.jpg',quality:80})
  }
  await page.click('#racer')
  await page.waitForSelector(race?'body:not(.racing) .creatorHero':'body.racing .creatorHero')
  await page.click('.profileBack')
  await page.click('.authorLink')
  await page.waitForSelector('.creatorHero')
  await page.reload()
  await page.waitForSelector('.creatorHero')
  assert.equal(new URL(page.url()).searchParams.get('creator'),'studio')
  console.log('Passed creator directory, privacy, sign-in prompt, responsive profile and game switching for '+(race?'Racer':'Battle'))
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
