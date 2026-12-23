// Run against launch/build.py output served on localhost.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const origin=process.argv[2]||'http://127.0.0.1:4685'
const browser=await chromium.launch()
try {
 for(const width of [1280,375]){
  const page=await browser.newPage({viewport:{width,height:820}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  await page.goto(origin+'/racer-lab/')
  await page.click('#featured',{timeout:5000})
  assert.equal(await page.locator('#pairs a').count(),5)
  await page.locator('#pairs a').first().click()
  await page.waitForURL(/vs=black-hole/)
  await page.waitForFunction(()=>typeof window.advanceTime==='function' && JSON.parse(window.render_game_to_text()).lanes[1]==='black-hole')
  await page.click('#pick0')
  await page.click('[data-scope=all]')
  assert.equal(await page.locator('#options button').count(),96)
  await page.keyboard.press('Escape')
  await page.click('#go')
  const race=await page.evaluate(()=>{window.advanceTime(60000);return JSON.parse(window.render_game_to_text())})
  assert.deepEqual(race.lanes,['purple-sun','black-hole'])
  assert.equal(race.tick,3262)
  assert.ok(race.result)
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  assert.deepEqual(errors,[])
  console.log(width,race.result)
  await page.close()
 }
}finally{await browser.close()}
