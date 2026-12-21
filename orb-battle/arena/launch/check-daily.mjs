import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const root=process.argv[2]||'http://127.0.0.1:8905/'
const browser=await chromium.launch()
try{
 const page=await browser.newPage({viewport:{width:320,height:568},reducedMotion:'reduce'})
 page.setDefaultTimeout(7500)
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await page.route('**/*',r=>r.request().url().startsWith(root)?r.continue():r.abort())
 for(const game of ['battle','race']){
  const race=game==='race'
  const url=root+'?daily=1'+(race?'&mode=race':'')
  const pick=page.locator('#dailyPicks button').first()
  await page.goto(url)
  await pick.waitFor()
  const matchup=await page.locator('#dailyPicks').innerText()
  console.log(game,matchup)
  if(process.env.DAILY_SHOTS)await page.screenshot({path:'/private/tmp/orb-daily-'+game+'.png'})
  assert.equal(await page.locator('#dailyPicks img').count(),2)
  assert.ok(await page.locator('#orbDaily').evaluate(el=>el.scrollWidth<=el.clientWidth))
  await pick.click()
  await page.evaluate(id=>document.querySelector(id).click(),race?'#resultR':'#skip')
  assert.equal(await page.locator('#dailyReturn').count(),0)
  await page.reload()
  await pick.waitFor()
  assert.equal(await page.locator('#dailyPicks').innerText(),matchup)
  assert.equal(await page.locator('#dailyWeek .earned').count(),0)
  await pick.click()
  await page.evaluate(()=>window.advanceTime(160000))
  await page.locator('#dailyReturn').waitFor()
  assert.equal(await page.locator('#dailyWeek .earned').count(),1)
  await page.click('#dailyCalendar')
  const file=await page.locator('#dailyExtras a').getAttribute('href')
  const calendar=decodeURIComponent(file.split(',')[1]).replaceAll('\r\n ','')
  assert.ok(calendar.includes('RRULE:FREQ=DAILY')&&calendar.includes('campaign=daily_calendar'))
  assert.equal(calendar.includes('mode=race'),race)
  await page.reload()
  await pick.waitFor()
  await page.waitForSelector('#dailyInvite')
  assert.equal(await page.locator('#dailyHeading').innerText().then(s=>s.toLowerCase()),'daily complete')
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
