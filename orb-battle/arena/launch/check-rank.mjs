// Offline browser exercise. Serve production source modules in memory and stub only ranking data.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
const read=file=>readFile(new URL(file,import.meta.url),'utf8')
const html='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="orb-project" content="https://orb.test"><meta name="orb-publishable-key" content="test"><link rel="stylesheet" href="/studio.css"><body class="rank">'+await read('rank.html')+'<script type="module" src="/rank.mjs"></script>'
const browser=await chromium.launch()
try{
 const page=await browser.newPage({reducedMotion:'reduce'})
 const errors=[]
 page.setDefaultTimeout(7000)
 page.on('pageerror',e=>errors.push(e.message))
 let failure=true,empty=false
 await page.route('**/*',async route=>{
  const {pathname,hostname}=new URL(route.request().url())
  if(hostname!=='orb.test')return route.abort()
  if(pathname==='/rank')return route.fulfill({contentType:'text/html',body:html})
  if(pathname==='/rest/v1/rpc/orb_rank'){
   if(failure)return route.fulfill({status:500,json:{message:'Offline'}})
   const race=route.request().postDataJSON().p_game==='race'
   const me={ref:'abcd',handle:'creator_with_20_char',posts:5,likes:5,supporters:2,place:1,level:2,xp:70,mine:true,icon:race?'Bolt':'Zenith'}
   return route.fulfill({json:empty?{leaders:[],me:null,signedIn:false}:{leaders:[me,{...me,mine:false,ref:'defg',handle:'orb',icon:race?'Dice':'Dusk'}],me,signedIn:true}})
  }
  if(/^\/(source|fonts|cloud)\/[\w.-]+$/.test(pathname))return route.fulfill({path:new URL('..'+pathname,import.meta.url).pathname})
  if(['/rank.mjs','/rank.css','/studio.css'].includes(pathname))return route.fulfill({body:(await read(pathname.slice(1))).replaceAll('__BASE__',''),contentType:pathname.endsWith('css')?'text/css':'text/javascript'})
  return route.abort()
 })
 await page.goto('https://orb.test/rank')
 await page.waitForSelector('#status button')
 failure=false
 await page.click('#status button')
 for(const race of [false,true]){
  if(race)await page.click('#race')
  await page.waitForSelector('#leaders li:nth-child(2) img')
  const mode=race?'&mode=race':''
  assert.equal(await page.getAttribute('#leaders a','href'),'/?creator=abcd'+mode)
  assert.equal(await page.getAttribute('#profile','href'),'/?creator=me'+mode)
  assert.equal(await page.getAttribute('progress','value'),'20')
  assert.match(await page.innerText('#hint'),/30 XP/)
  assert.equal(await page.locator('body.racing').count(),Number(race))
  await page.click('summary')
  for(const width of [320,390,680,1280]){
   await page.setViewportSize({width,height:850})
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  }
 }
 empty=true
 await page.reload()
 await page.waitForSelector('#status a')
 assert.equal(await page.getAttribute('#status a','href'),'/?saved=1&mode=race')
 assert.equal(await page.innerText('#profile'),'Sign in →')
 assert.deepEqual(errors,[])
 console.log('Rankings passed both games, retry, ties, progress, public profile links, empty state and responsive widths.')
}finally{await browser.close()}
