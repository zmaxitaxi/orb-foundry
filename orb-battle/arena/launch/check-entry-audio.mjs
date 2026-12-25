// Verify staged samples against the recording source without playing or exporting a video.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {takes} from '../source/takes.mjs'
const root=new URL(process.argv[2]).origin
assert.equal(new URL(root).hostname,'127.0.0.1')
const browser=await chromium.launch()
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 page.setDefaultTimeout(20000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',r=>r.request().url().startsWith(root+'/')?r.continue():r.abort())
 const samples=()=>page.evaluate(async()=>{
  const url=document.querySelector('link[href*="/takes.mjs"]').href
  return (await import(url)).takes
 })
 const open=async path=>{
  await page.goto(root+path)
  await page.waitForSelector('#destinations:not([inert])',{state:'attached'})
  await page.waitForSelector('#boot',{state:'hidden'})
 }
 await open('/?site=racer')
 const initial=await samples()
 assert.equal(initial['Dusk.cast'],takes['Dusk.cast'])
 assert.equal(initial.Zenith,takes.Zenith)
 assert.equal(initial.Ember,undefined)
 const initialBytes=Buffer.byteLength(JSON.stringify(initial))
 const fullBytes=Buffer.byteLength(JSON.stringify(takes))
 assert(initialBytes<fullBytes/10)
 console.log('Opening sample bytes',initialBytes,'of',fullBytes)
 await open('/?mode=long&a=Rime&b=Foil&q0=Ember.100&q1=Thorn.100&play=1')
 const direct=await samples()
 for(const key of ['Rime','Foil.cast','Ember','Thorn.cast'])assert.ok(direct[key]===takes[key]&&direct[key],key)
 await open('/')
 await page.tap('#create')
 await page.tap('#mix')
 const pair=await page.evaluate(()=>['a','b'].map(key=>new URLSearchParams(location.search).get(key)))
 await page.waitForFunction(async names=>{
  const {takes}=await import(document.querySelector('link[href*="/takes.mjs"]').href)
  return names.every(n=>Object.hasOwn(takes,n))
 },pair)
 await page.goto(root+'/watch')
 await page.waitForFunction(()=>performance.getEntriesByType('resource').some(e=>e.name.includes('/takes.mjs')))
 const full=await page.evaluate(async()=>{
  const url=performance.getEntriesByType('resource').find(e=>e.name.includes('/takes.mjs')).name
  return (await import(url)).takes
 })
 assert.equal(Object.keys(full).length,Object.keys(takes).length)
 for(const key of Object.keys(takes))assert.ok(full[key]===takes[key],key)
 assert.deepEqual(errors,[])
 console.log('Verified home, custom lineup, reserves, shuffle and all',Object.keys(full).length,'original sound samples')
}finally{await browser.close()}
