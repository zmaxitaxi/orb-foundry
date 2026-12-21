import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const root=process.argv[2]||'http://127.0.0.1:8796/'
const browser=await chromium.launch()
try{
 const page=await browser.newPage({viewport:{width:390,height:844}})
 page.setDefaultTimeout(15000)
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await page.route('**/*.supabase.co/**',r=>r.request().url().endsWith('/orb_feed')?r.continue():r.abort())
 await page.goto(root+'admin')
 await page.waitForSelector('#report button')
 assert.match(await page.innerText('#report'),/Sign in with Google/)
 for(const race of [false,true]){
  await page.goto(root+(race?'?site=racer':''))
  const watch=race?'#watchRace':'#watch'
  await page.waitForSelector('#studioAccount',{state:'attached'})
  await page.click(watch)
  await page.waitForSelector('#info')
  await page.locator('#clip').evaluate(node=>Promise.all(node.getAnimations().map(anim=>anim.finished)))
  assert.equal(await page.locator('body.racing').count(),Number(race))
  const first=await page.innerText('h1')
  console.log(first)
  for(const [width,height] of [[390,844],[320,568],[1440,900],[900,500],[1024,880],[768,1024]]){
   await page.setViewportSize({width,height})
   const rects=await page.evaluate(()=>['canvas','#info','#next','#previous','#actions','#channels'].map(s=>document.querySelector(s).getBoundingClientRect().toJSON()))
   for(const [i,a] of rects.entries()){
    assert.ok(a.top>=0&&a.left>=0&&a.right<=width+1&&a.bottom<=height+1,JSON.stringify([width,height,i,a]))
    for(const b of rects.slice(i+1))assert.ok(a.bottom<=b.top+1||a.top>=b.bottom-1||a.right<=b.left+1||a.left>=b.right-1,JSON.stringify([width,height,i,a,b]))
   }
   if(width===390||width===1440)await page.screenshot({path:'/tmp/short-'+race+width+'.png'})
  }
  await page.click('#audio')
  await page.click('canvas')
  await page.waitForSelector('#pause:visible')
  await page.click('#pause')
  await page.keyboard.press('ArrowDown')
  assert.notEqual(await page.innerText('h1'),first)
  await page.keyboard.press('ArrowUp')
  assert.equal(await page.innerText('h1'),first)
  await page.click('#trending')
  assert.ok(await page.isChecked('#personalize'))
  await page.click('#less')
  await page.waitForFunction(before=>document.querySelector('h1').innerText!==before,first)
  await page.click('#trending')
  await page.click('#clearTaste')
  assert.ok(await page.isDisabled('#clearTaste'))
  await page.uncheck('#personalize')
  assert.ok(await page.isHidden('#less'))
  await page.check('#personalize')
  await page.click('#doneTuning')
  await page.keyboard.press('ArrowUp')
  assert.equal(await page.innerText('h1'),first)
  await page.click('#like')
  await page.click('#close')
  await page.click('#keep')
  assert.ok(await page.isDisabled('#keep'))
  await page.click('#edit')
  await page.waitForSelector(race?'#raceActions #drive':'#actions #go')
  assert.ok(first.split(' vs ').every(name=>decodeURIComponent(page.url().replaceAll('+',' ')).includes(name)))
  await page.click('#settingsButton')
  await page.click('.prefsRows:visible summary')
  await page.waitForSelector('.prefsRows textarea:visible')
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
