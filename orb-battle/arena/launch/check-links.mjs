// Pass an isolated HTTP origin followed by one or more render metadata paths.
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const [base,...files]=process.argv.slice(2)
assert(files.length)
const browser=await chromium.launch()
try{
 const page=await browser.newPage({reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 for(const file of files){
  const {plan}=JSON.parse(readFileSync(file))
  const q=new URL(execFileSync(process.execPath,['launch/matchup-link.mjs',file],{encoding:'utf8'})).search
  const racing=plan.game==='race'
  await page.goto(base+q)
  await page.getByRole('button',{name:'Play this matchup'}).waitFor({timeout:5000})
  const state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()))
  const before=await state()
  assert.equal(before.seed,plan.config.seed)
  assert(!before.playing)
  assert.deepEqual((racing?before.lanes:before.fighters).map(f=>f.name),plan.names)
  if(racing)assert.equal(before.song,plan.config.song)
  await page.click(racing?'#resultR':'#skip')
  await page.waitForSelector(racing?'#keepRace':'#keepBattle')
  const after=await state()
  const elapsed=racing?after.tick:after.elapsed
  const expected=racing?plan.winner:plan.config.relay?'Team 0'+(plan.winner+1):plan.names[plan.winner]
  assert.equal(after.winner,expected)
  console.log('Matched setup and winner',plan.names.join(' vs '))
  if(elapsed!==plan.tick)console.warn('Timing differs by '+(elapsed-plan.tick)/120+' seconds in Chromium')
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
