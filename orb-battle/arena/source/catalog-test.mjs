import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {roster} from './roster.mjs'
import {bosses} from './bosses.mjs'
import {lore} from './lore.mjs'

const names = [...Object.keys(roster), ...bosses].sort()
assert.deepEqual(Object.keys(lore).sort(), names)
for(const key of ['poses','story']){
 assert.equal(new Set(Object.values(lore).map(row=>row[key])).size,names.length)
}
for(const n of names)assert.match(lore[n].poses,/^[1-9]+$/)
const browser=await chromium.launch()
try{
 const page=await browser.newPage({viewport:{width:1280,height:820}})
 const errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 page.on('console',message=>{if(message.type()==='error')errors.push(message.text())})
 page.setDefaultTimeout(6000)
 await page.goto(process.argv[2]||'http://127.0.0.1:8748/')
 await page.waitForSelector('#intro canvas')
 await page.click('#motion')
 assert.equal(await page.getAttribute('#motion','aria-label'),'Play animation')
 await page.click('#browse')
 assert.equal(await page.locator('#cards button').count(),names.length)
 await page.waitForFunction(()=>document.querySelector('.idle img').getAnimations().length>0)
 const profiles=await page.evaluate(()=>{
  return [...document.querySelectorAll('#cards button')].map(button=>{
   button.click()
   const read=id=>document.getElementById(id).textContent
   const profile=[read('bioName'),read('story'),read('move'),read('description')]
   document.getElementById('bioClose').click()
   return profile
  })
 })
 for(const [i,[n,story,rule,description]] of profiles.entries()){
  assert.equal(n,names[i])
  assert.equal(story,lore[n].story)
  assert.equal(rule,roster[n].rule)
  assert(description.startsWith(roster[n].detail))
 }
 await page.setViewportSize({width:375,height:720})
 await page.click('#catalogTools button:text-is("Bosses")')
 assert.equal(await page.locator('#cards button').count(),bosses.length)
 await page.fill('#findOrb','Frost step')
 await page.click('[data-id=Rime]')
 await page.click('#join1')
 const state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()))
 assert.equal((await state()).mode,'long')
 assert.equal((await state()).fighters.at(-1).name,'Rime')
 assert.equal((await state()).fighters.at(-1).hp,1)
 await page.click('#goHome')
 await page.click('#watch')
 assert((await state()).playing)
 await page.click('#goHome')
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.click('#browse')
 await page.reload()
 await page.waitForSelector('#cards button')
 assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth&&!document.querySelector('.idle img').getAnimations().length))
 assert.deepEqual(errors,[])
 console.log('Verified',profiles.length,'profiles, unique pose sequences, boss selection, home playback and reduced motion.')
}finally{await browser.close()}
