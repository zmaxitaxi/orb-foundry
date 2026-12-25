import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const root=process.argv[2]||'http://127.0.0.1:8794/'
const browser=await chromium.launch()
try{
 const p=await browser.newPage({viewport:{width:360,height:740}})
 p.setDefaultTimeout(12000)
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 await p.route('**/*.supabase.co/**',r=>r.abort())
 await p.addInitScript(()=>{
  window.orbFixture=true
  Object.defineProperty(navigator,'userAgent',{value:'Mobile browser fixture'})
  Object.defineProperty(navigator,'webdriver',{get:()=>false})
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.copied=t}})
  const send=window.fetch
  window.fetch=(url,args)=>{
   if(String(url).endsWith('/orb_log')){
    sessionStorage.setItem('events',JSON.stringify([...JSON.parse(sessionStorage.events||'[]'),...JSON.parse(args.body).batch]))
    return Promise.resolve(new Response(null,{status:204}))
   }
   return send(url,args)
  }
 })
 await p.goto(root+'play?src=youtube&campaign=profile')
 await p.click('.pickInvite')
 await p.waitForFunction(()=>[...document.querySelectorAll('canvas')].length===4&&[...document.querySelectorAll('canvas')].every(c=>c.getContext('2d').getImageData(0,0,216,216).data.some(v=>v)))
 await p.screenshot({path:'/tmp/100mobile.png'})
 for(const [width,height] of [[320,568],[1200,720]]){
  await p.setViewportSize({width,height})
  assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
 }
 await p.screenshot({path:'/tmp/100wide.png'})
 await p.click('label:has-text("Spikey")')
 await p.click('label:has-text("Factorial")')
 await p.click('form button')
 for(const race of [false,true]){
  await p.waitForSelector('#studioAccount',{state:'attached'})
  const state=()=>p.evaluate(()=>JSON.parse(window.render_game_to_text()))
  assert.equal((await state()).seed,race?321670019:1401426017)
  await p.click(race?'#drive':'#go')
  await p.evaluate(()=>window.advanceTime(160000))
  console.log((await state()).winner,p.url())
  await p.waitForSelector('#doubleResult')
  console.log(await p.innerText('#doubleResult'))
  const events=await p.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(sessionStorage.events)})
  for(const key of ['start','finish'])assert.ok(events.some(x=>x.activity===key&&x.game===(race?'race':'battle')&&x.source==='youtube'&&x.campaign==='dp_library'))
  if(!race)await p.click('#doubleResult a')
 }
 await p.click('#doubleResult button:not(.stay)')
 assert.ok((await p.evaluate(()=>window.copied)).includes('dp_friend'))
 assert.deepEqual(errors,[])
}finally{await browser.close()}
