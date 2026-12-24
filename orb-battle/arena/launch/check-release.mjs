import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const origin=process.argv[2]||'http://127.0.0.1:4686'
const browser=await chromium.launch()
try{
 for(const width of [390,1366]){
  const page=await browser.newPage({viewport:{width,height:width===390?844:768}})
  const errors=[]
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  page.on('response',r=>{if(r.status()>=400&&r.url().includes('/racer-lab/'))errors.push(r.url())})
  page.setDefaultTimeout(10000)
  const snap=async label=>{if(process.env.CAPTURE)await page.screenshot({path:'/private/tmp/'+label+width+'.jpg'})}
  await page.goto(origin+'/')
  await page.waitForSelector('#create')
  await page.waitForSelector('#boot',{state:'hidden'})
  await snap('home')
  await page.click('#create')
  await snap('battle')
  await page.click('#go')
  await page.waitForFunction(()=>JSON.parse(window.render_game_to_text()).elapsed>70)
  await snap('live')
  await page.click('#go')
  assert.equal(JSON.parse(await page.evaluate(()=>window.render_game_to_text())).playing,false)
  await page.goto(origin+'/?site=racer')
  await page.waitForSelector('#makeRace')
  await page.waitForSelector('#boot',{state:'hidden'})
  await snap('racer')
  await page.click('#makeRace')
  await page.waitForSelector('#pick0 canvas')
  await snap('grid')
  await page.click('#featured')
  await page.locator('#pairs a').first().click()
  await page.waitForURL(/vs=black-hole/)
  await page.waitForFunction(()=>typeof window.advanceTime==='function' && JSON.parse(window.render_game_to_text()).lanes[1]==='black-hole')
  await page.click('#go')
  await page.evaluate(()=>window.advanceTime(60000))
  await page.click('#saveRace')
  await page.click('#featured')
  assert.equal(await page.locator('#mine a').count(),1)
  await page.keyboard.press('Escape')
  await page.click('header .logo')
  await page.click('#musicRace')
  await page.waitForSelector('#drive')
  await page.click('#savedTab')
  await page.waitForSelector('#raceBookmarks a:has-text("Purple Sun vs Black Hole")')
  await page.click('#raceBookmarks a:last-child')
  await page.waitForSelector('#presets[open] #mine a')
  assert(!new URL(page.url()).searchParams.has('saved'))
  for(const mode of ['','?mode=race']){
   await page.goto(origin+'/rank'+mode)
   const back=await page.locator('#back').boundingBox(),tabs=await page.locator('header nav').boundingBox()
   assert(back.x+back.width<=tabs.x)
  }
  assert.deepEqual(errors,[])
  console.log(width,'ok')
  await page.close()
 }
}finally{await browser.close()}
