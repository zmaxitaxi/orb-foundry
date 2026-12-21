import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {bosses} from './bosses.mjs'
const br=await chromium.launch(),errors=[]
try{
 const page=await br.newPage({viewport:{width:1460,height:910}})
 page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 const url=process.argv[2]||'http://127.0.0.1:8748/'
 const open=async q=>{await page.goto(url+'?'+q);await page.waitForFunction(()=>window.render_game_to_text&&document.querySelector('#go')?.disabled===false,null,{timeout:8000})}
 const state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()))
 const click=id=>page.click('#'+id,{timeout:4000})
 const advance=ms=>page.evaluate(ms=>window.advanceTime(ms),ms)
 const shot=name=>page.screenshot({path:'/tmp/studio-'+name+'.png'})
 await open('seed=111')
 await page.click('#team0 summary')
 assert.equal(await page.locator('#team0 .list button').count(),54)
 await page.click('[data-name="Arc"]')
 await click('relay')
 await page.click('#team0 .add');await page.click('#team0 [data-name="Mason"]')
 await click('left');await page.fill('#hp','1');await page.fill('#radius','72');await click('save')
 await click('right');await page.fill('#hp','222');await click('save')
 await click('slot0-1');await page.fill('#radius','88');await click('save')
 await page.reload();await page.waitForFunction(()=>window.render_game_to_text&&document.querySelector('#go')?.disabled===false)
 const x=await state()
 assert.deepEqual(x.fighters.map(p=>p.hp),[1,222]);assert.equal(x.upNext[0],'Mason')
 assert.equal(x.fighters[0].radius,72)
 await shot('team');await click('go');await advance(100000)
 assert.equal((await state()).round,2);assert.equal((await state()).fighters[0].radius,88)
 await click('long');await page.click('#team1 summary')
 assert.equal(await page.locator('#team1 .list button').count(),59)
 await page.click('#team1 [data-name="Oath"]')
 await page.click('#settings summary');await page.selectOption('#size','60')
 await page.click('#settings summary')
 await shot('builder')
 await open('mode=long&seed=15&a=Foil&b=Arc')
 await click('fill')
 assert.deepEqual((await state()).fighters.map(p=>p.team),[0,0,1,1])
 await click('slot1-1');await page.fill('#hp','235');await page.fill('#radius','68');await click('save')
 await click('sequential')
 assert.equal((await state()).fighters.length,2)
 await click('together')
 await open(page.url().split('?')[1])
 assert.equal((await state()).fighters[3].hp,235)
 assert.equal((await state()).fighters[3].radius,68)
 await click('go');await advance(100000)
 assert.equal((await state()).round,1)
 assert((await state()).done)
 await open('mode=long&a=Rime&b=Foil&q0=Arc.100')
 assert.equal((await state()).fighters.length,2)
 for(const boss of bosses){
  await open('mode=long&a='+boss+'&b=Arc&seed=42&hp1=500&q1=Ember.100,Fold.100&size=60&light=1&plain=1')
  await click('go');await advance(9440);await page.click('canvas');await shot(boss)
  assert.equal((await state()).fighters[0].name,boss)
 }
 for(const wide of [false,true]){
  await open((wide?'mode=long&a=Oath&b=Sol&hp0=500&hp1=15&size=120':'mode=relay&a=Foil&b=Rivet&hp0=1&hp1=12&q0=Drift.12')+'&seed=21&light=1')
  await click('skip');assert((await state()).done)
  const save=page.waitForEvent('download',{timeout:120000})
  await click('download')
  const file='/tmp/studio-'+(wide?'wide':'short')+'.mp4'
  await(await save).saveAs(file)
  console.log(file,execFileSync('ffprobe',['-v','error','-show_entries','stream=codec_name,width,height,duration','-of','csv',file]).toString())
 }
 await page.setViewportSize({width:390,height:844});await open('seed=7');await shot('mobile')
 assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
 assert.deepEqual(errors,[])
}finally{await br.close()}
