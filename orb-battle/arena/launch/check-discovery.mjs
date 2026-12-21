// Public smoke test. No credentials or writes. Only the read-only feed RPC is allowed.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const root=process.argv[2]||'https://orb-battle-ground.vercel.app/'
const browser=await chromium.launch()
try{
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(12000)
 await page.route('**/*.supabase.co/**',route=>new URL(route.request().url()).pathname.endsWith('/rpc/orb_discover')?route.continue():route.abort())
 await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text}}}))
 for(const race of [false,true]){
  await page.goto(root+(race?'race-community':'community'))
  await page.waitForSelector('.feedCard')
  const orb=race?'Golden Ratio':'Zenith'
  await page.fill('#feedSearch',orb)
  await page.waitForFunction(name=>[...document.querySelectorAll('.feedCard h2')].length>0&&[...document.querySelectorAll('.feedCard h2')].every(e=>e.textContent.includes(name)),orb)
  assert(!await page.locator('.cardActions').first().evaluate(row=>row.textContent.includes('<svg')))
  await page.click('.heart')
  await page.waitForSelector('.googleEntry')
  await page.click('#guestEntry')
  await page.click('.challenge')
  await page.click('.pickSides button')
  await page.click('#prediction .cta')
  const link=await page.evaluate(()=>window.copied)
  assert.equal(new URL(link).searchParams.get('challenge'),'0')
  const fresh=await browser.newPage({reducedMotion:'reduce'})
  fresh.on('pageerror',e=>errors.push(e.message))
  await fresh.goto(link)
  await fresh.click('#prediction .cta',{timeout:10000})
  await fresh.waitForFunction(()=>JSON.parse(window.render_game_to_text()).playing)
  const state=await fresh.evaluate(()=>JSON.parse(window.render_game_to_text()))
  assert.equal(state.seed,Number(new URL(link).searchParams.get(race?'raceSeed':'seed')))
  await fresh.close()
  console.log('Verified guest discovery and challenge playback for '+(race?'Racer':'Battle'))
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
