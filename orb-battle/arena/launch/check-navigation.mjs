// Run against a staged loopback build. No account or external API is used.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const origin=new URL(process.argv[2]).origin
assert.equal(new URL(origin).hostname,'127.0.0.1')
const browser=await chromium.launch()
try {
 for (const [width,height] of [[320,568],[568,320],[768,1024],[1366,800]]) {
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
  page.setDefaultTimeout(15000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  let offline=true
  await page.route('**/*',r=>{
   const url=new URL(r.request().url())
   if(url.origin!==origin)return r.abort()
   if(url.pathname==='/api/releases')return offline?r.abort():r.fulfill({json:[
    {id:'exampleDuel',game:'battle',format:'Short',title:'Dusk vs The Sun',config:{}},
    {id:'exampleRace',game:'race',format:'Short',title:'Grow vs Carry',config:{mode:'race'}}
   ]})
   return r.continue()
  })
  const fit=async()=>{
   await page.evaluate(()=>document.fonts.ready)
   const clipped=await page.evaluate(()=>Array.from(document.querySelectorAll('header a,header button,#launch a,#launch button')).filter(n=>{
    const r=n.getBoundingClientRect()
    return r.width&&(r.left< -1||r.right>innerWidth+1)
   }).map(n=>n.id||n.href))
   assert.deepEqual(clipped,[],page.url()+' at '+width)
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),page.url()+' overflow at '+width)
  }
  await page.goto(origin)
  await page.locator('#boot').waitFor({state:'hidden'})
  await fit()
  await page.click('#create')
  await page.click('#long')
  await page.click('#sequential')
  await page.click('#together')
  await page.click('#fill')
  await page.click('#stageTab')
  assert.ok(await page.isHidden('main'),'setup behind catalog')
  await page.getByRole('button',{name:'Bosses',exact:true}).click()
  await page.locator('#cards button').first().click()
  await page.click('#bioClose')
  await page.click('#savedTab')
  await page.click('#settingsButton')
  assert.ok(await page.isHidden('main'),'setup behind preferences')
  await page.click('#preferences summary:visible')
  await page.locator('#preferences textarea:visible').focus()
  await fit()
  await page.click('#donePrefs')
  await page.click('#goHome')
  await page.click('#racer')
  await page.waitForSelector('#makeRace')
  await fit()
  await page.click('#makeRace')
  await page.waitForSelector('#pick0 canvas')
  await fit()
  await page.click('header nav a[href="/?mode=race"]')
  await page.click('#raceStats')
  await page.click('#goHome')
  await page.click('#watchRace')
  await page.click('#fromYT')
  await page.waitForSelector('#retryVideos')
  assert.ok(await page.isDisabled('input'))
  offline=false
  await page.click('#retryVideos')
  await page.waitForSelector('.release.racing')
  assert.equal(await page.locator('.release').count(),1)
  await page.click('[data-mode=battle]')
  assert.equal(new URL(page.url()).searchParams.get('mode'),'battle')
  await page.reload()
  await page.waitForSelector('.release:not(.racing)')
  assert.equal(await page.locator('.release').count(),1)
  await page.click('[data-mode=race]')
  await page.getByRole('link',{name:'Orb Studio home'}).click()
  await page.click('.notesRacer')
  await page.click('a[href="/rank?mode=race"]')
  await page.waitForSelector('#status button')
  assert.ok(await page.isHidden('#progress'))
  await fit()
  await page.getByRole('link',{name:'Orb Studio home'}).click()
  await page.waitForSelector('#makeRace')
  assert.deepEqual(errors,[])
  console.log(width,'navigation and recovery passed')
  await page.close()
 }
} finally { await browser.close() }
