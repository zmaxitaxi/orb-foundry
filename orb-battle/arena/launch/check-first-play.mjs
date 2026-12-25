// Loopback only. No event, account data or request leaves this browser fixture.
import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
const origin=new URL(process.argv[2]).origin
assert.equal(new URL(origin).hostname,'127.0.0.1')
const safari=process.argv.includes('--webkit')
const browser=await (safari?webkit:chromium).launch()
const sizes=safari?[[390,844],[844,390]]:[[1366,820],[320,568],[390,844],[430,932],[844,390],[568,320],[740,360]]
try{
 for(const [width,height] of sizes){
  const mobile=width<1000
  const page=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'})
  page.setDefaultTimeout(12000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(['warning','error'].includes(m.type()))errors.push(m.text())})
  await page.addInitScript(()=>{
   // Exercise telemetry like a normal browser, with the transport replaced.
   window.orbFixture=true
   Object.defineProperty(navigator,'userAgent',{value:'Mobile browser fixture'})
   Object.defineProperty(navigator,'webdriver',{get:()=>false})
   const send=window.fetch
   window.events=[]
   window.fetch=(url,args)=>{
    if(String(url).endsWith('/orb_log')){
     window.events.push(...JSON.parse(args.body).batch)
     return Promise.resolve(new Response(null,{status:204}))
    }
    return send(url,args)
   }
  })
  await page.route('**/*',r=>{
   const url=new URL(r.request().url())
   if(url.pathname==='/_vercel/insights/script.js')return r.fulfill({contentType:'application/javascript',body:''})
   if(url.pathname==='/api/report')return r.fulfill({status:204})
   if(url.pathname==='/api/releases')return r.fulfill({json:[
    {id:'exampleDuel',game:'battle',format:'Short',title:'Dusk vs The Sun',config:{a:'Dusk',b:'Zenith'}},
    {id:'exampleRace',game:'race',format:'Short',title:'Grow vs Carry',config:{mode:'race'}}
   ]})
   if(url.origin!==origin)return r.fulfill({status:200,json:[]})
   return r.continue()
  })
  async function view(name,id){
   await page.waitForSelector(id)
   await page.evaluate(()=>document.fonts.ready)
   assert(new URL(page.url()).origin===origin&&await page.title())
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&!document.querySelector('vite-error-overlay,nextjs-portal')),name+' width '+width)
   if(process.env.CAPTURE)await page.screenshot({path:process.env.CAPTURE+'/'+name+width+'.png'})
  }
  async function tap(id){
   const box=await page.locator(id).boundingBox()
   assert(box&&box.y>=0&&box.y+box.height<=height+1,id+' '+width+' '+JSON.stringify(box))
   if(mobile)await page.tap(id)
   else await page.click(id)
  }
  const events=()=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return window.events})
  for(const race of [false,true]){
   const game=race?'race':'battle',home=race?'/?site=racer':'/',custom=race?'#makeRace':'#create'
   const quick=race?'#quickRace':'#quickBattle',running=race?'#drive.live':'#go.running'
   const open=async()=>{
    await page.goto(origin+home)
    await page.waitForSelector('#destinations:not([inert])')
    await page.waitForSelector('#boot',{state:'hidden'})
    await view(game+'-home',custom)
   }
   await open()
   assert.equal(await page.isVisible(quick),mobile)
   if(mobile){
    await tap(quick)
    await view(game+'-running',running)
    await page.tap(running)
    await page.tap(race?'#drive':'#go')
    await page.waitForSelector(running)
    const batch=await events()
    assert.deepEqual(batch.filter(e=>e.activity==='start').map(e=>[e.game,e.quick]),[[game,true]])
    assert.equal(batch.filter(e=>e.activity==='engage').length,1)
    assert(batch.some(e=>e.activity==='open'&&e.game===game))
    assert(batch.every(e=>e.device==='mobile'),'mobile layout attribution at '+width)
    await open()
   }
   await tap(custom)
   await view(game+'-builder',race?'#pick0 canvas':'#go')
   if(race)assert(await page.evaluate(()=>{
    const last=document.querySelector('#modes button:last-child').getBoundingClientRect()
    const featured=document.querySelector('#featured').getBoundingClientRect()
    return last.right<=featured.left||last.top>=featured.bottom||last.bottom<=featured.top
   }),'race mode overlap at '+width)
   await tap('#go')
   await view(game+'-custom',race?'#signal:text-is("RACING")':'#go.running')
   assert.deepEqual((await events()).filter(e=>e.activity==='start').map(e=>[e.game,e.quick,e.device]),[[game,false,mobile?'mobile':'desktop']])
  }
  await page.goto(origin+'/play?src=youtube&campaign=profile')
  await view('library','.release .accent')
  await tap('.release:first-child .accent')
  await view('linked','#go')
  await tap('#go')
  await page.waitForSelector('#go.running')
  assert((await events()).some(e=>e.activity==='start'&&e.source==='youtube'))
  await page.goto(origin+'/patch-notes?internal=codex')
  await page.goto(origin+'/?site=racer')
  await page.waitForSelector('#destinations:not([inert])')
  await page.click('#makeRace')
  await page.waitForSelector('#pick0 canvas')
  await page.click('#go')
  assert.deepEqual(await events(),[])
  console.log(width,height,'both homes, play, setup, links and exclusions',errors)
  assert.deepEqual(errors,[])
  await page.close()
 }
}finally{await browser.close()}
