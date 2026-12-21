import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const browser=await chromium.launch()
try{
 const page=await browser.newPage({reducedMotion:'reduce'})
 const url=process.argv[2]||'http://127.0.0.1:8749/'
 const state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()))
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(7000)
 for(const query of ['mode=duel','mode=relay&q0=Arc.100,Fold.100','mode=long&format=teams&a=Foil&b=Arc&hp0=120&q1=Ember.135.69&seed=241&size=60','mode=race&racer0=Fibonacci&racer1=Flare&shape=wide&course=Classic&song=elise&raceSeed=425&night=1&layers=15.28.112.448.1792.7168.14336']){
  const race=query.startsWith('mode=race')
  await page.goto(url+'?'+query)
  await page.waitForSelector(race?'#drive':'#go')
  for(const [width,height] of [[1440,900],[1280,720],[768,1024],[390,844],[375,667],[320,568],[844,390],[667,375],[568,320]]){
   await page.setViewportSize({width,height})
   const fits=await page.evaluate(race=>{
    const arena=document.querySelector(race?'#startR':'#arena')
    const bounds=arena.getBoundingClientRect()
    const inside=[...arena.querySelectorAll('button,p')].every(el=>{
     const r=el.getBoundingClientRect()
     return !r.height||el.closest('.lineup')||(r.top>=bounds.top-1&&r.bottom<=bounds.bottom+1)
    })
    return inside&&document.documentElement.scrollHeight<=innerHeight+1&&document.body.scrollWidth<=innerWidth+1
   },race)
   assert(fits,query+' at '+width)
  }
  if(!race&&!query.startsWith('mode=long'))continue
  await page.setViewportSize({width:390,height:844})
  const save=race?'#keepRace':'#keepBattle'
  await page.click(race?'#resultR':'#skip')
  await page.click(save)
  const original=await state()
  assert(original.done)
  assert(await page.isDisabled(save))
  await page.click('#savedTab')
  await page.reload()
  await page.waitForSelector('#savedList article')
  assert.equal(await page.locator('#savedList article').count(),1)
  await page.click('#savedList button:text("Result")')
  await page.waitForSelector(save)
  assert.deepEqual(await state(),original)
  assert(await page.isDisabled(save))
  await page.click('#savedTab')
  await page.click('.forget')
  assert(await page.isVisible('#savedList.empty'))
  await page.click('#saveNotice button')
  await page.click('#savedList button:text("Replay")')
  await page.waitForSelector(race?"#racePlayer #drive":"#battlePlayer #go")
  await page.waitForFunction(()=>window.render_game_to_text&&JSON.parse(window.render_game_to_text()).playing)
  assert.equal((await state()).seed,original.seed)
 }
 assert.deepEqual(errors,[])
 console.log('All preview sizes, separate saved lists, exact result restoration, undo and replay passed.')
}finally{await browser.close()}
