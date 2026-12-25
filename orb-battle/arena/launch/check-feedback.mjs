// Local browser fixture. Never forward a message, even when the build has real API keys.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const origin=new URL(process.argv[2]).origin
assert.equal(new URL(origin).hostname,'127.0.0.1')
const browser=await chromium.launch()
try{
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
 page.setDefaultTimeout(12000)
 const requests=[],errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',route=>{
  const req=route.request()
  if(req.url().endsWith('/rpc/orb_send_feedback')){
   if(req.method()==='OPTIONS')return route.fulfill({status:204,headers:{'access-control-allow-origin':origin,'access-control-allow-headers':'apikey,content-type'}})
   requests.push(req.postDataJSON())
   return route.fulfill({status:requests.length===1?500:204,headers:{'access-control-allow-origin':origin},body:''})
  }
  return req.url().startsWith(origin+'/')?route.continue():route.abort()
 })
 const dialog=page.locator('#giveFeedback')
 const field=dialog.locator('textarea')
 const open=async(selector,title)=>{
  await page.click(selector)
  await field.waitFor()
  assert.equal(await dialog.locator('h2').textContent(),title)
  assert.ok(await field.evaluate(el=>el.offsetWidth>=el.closest('form').offsetWidth-3))
 }
 const submit=async text=>{
  await dialog.locator('[type=submit]').click()
  await dialog.getByText(text,{exact:false}).waitFor()
 }
 const close=async()=>{
  await page.keyboard.press('Escape')
  await dialog.waitFor({state:'hidden'})
 }
 await page.goto(origin)
 await page.waitForSelector('#boot',{state:'hidden'})
 const patch=page.getByRole('link',{name:'Patch Notes',exact:true})
 assert.equal(await patch.getAttribute('href'),'/patch-notes?game=battle')
 await open('#destinations [data-feedback]','Give feedback')
 await dialog.locator('select').selectOption('Bug')
 await field.fill('  Fixture only.  ')
 await submit('Could not send')
 assert.equal(await field.inputValue(),'  Fixture only.  ')
 await close()
 await open('.feedbackTool','Give feedback')
 await submit('Thanks for the feedback.')
 assert.equal(await field.inputValue(),'')
 assert.equal(requests[1].p_message,'Fixture only.')
 assert.equal(requests[1].p_category,'Bug')
 assert.equal(requests[1].p_game,'battle')
 await close()
 await page.click('#create')
 await page.click('#go')
 await page.click('#skip')
 await open('.resultFeedback:visible','How was the battle?')
 await close()
 await page.click('#goHome')
 await page.click('#racer')
 await page.waitForSelector('#makeRace')
 assert.equal(await patch.getAttribute('href'),'/patch-notes?game=racer')
 for(const url of ['/?daily=1&mode=race','/rank?mode=race','/play?mode=race','/?discover=1&mode=race']){
  await page.waitForSelector('#destinations a[href="'+url+'"]')
 }
 await page.click('#musicRace')
 await page.click('#drive')
 await page.click('#resultR')
 await open('.resultFeedback:visible','How was the race?')
 await close()
 await page.click('#goHome')
 await page.click('#makeRace')
 await page.waitForSelector('#pick0 canvas')
 await open('.feedbackTool','Give feedback')
 await close()
 await page.click('#featured')
 await page.locator('#pairs a').first().click()
 await page.waitForFunction(()=>typeof window.advanceTime==='function' && JSON.parse(window.render_game_to_text()).lanes[1]==='black-hole')
 await page.click('#go')
 await page.evaluate(()=>window.advanceTime(60000))
 await open('.resultFeedback:visible','How was the race?')
 assert.equal(requests.length,2)
 await field.fill('Race fixture only.')
 await submit('Thanks for the feedback.')
 assert.equal(requests.length,3)
 assert.equal(requests[2].p_game,'race')
 assert.deepEqual(errors,[])
 console.log('Home links, retry, keyboard dismissal and all three results passed')
}finally{await browser.close()}
