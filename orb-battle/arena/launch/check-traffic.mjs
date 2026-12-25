// Exercise the real lightweight telemetry path without sending any network traffic.
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
const script=readFileSync('launch/signals.js','utf8')
function storage(){
 const data=new Map()
 return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)}
}
function visit({query='',local=storage(),tab=storage(),driver=false,privacy=false}={}){
 const events=[],listeners={}
 const location=new URL('https://fixture.test/racer-lab/'+query)
 const window={}
 const document={querySelector:()=>({content:'https://fixture.supabase.co'}),addEventListener(){}}
 runInNewContext(script,{window,document,location,URL,URLSearchParams,crypto,innerWidth:800,
  navigator:{webdriver:driver,globalPrivacyControl:privacy},localStorage:local,sessionStorage:tab,
  addEventListener:(key,fn)=>listeners[key]=fn,setTimeout:()=>1,clearTimeout(){},
  history:{replaceState:(_,__,url)=>location.href=url},
  fetch:async(_,args)=>events.push(...JSON.parse(args.body).batch)})
 window.orbLog('start')
 listeners.pagehide()
 return events
}
const tab=storage(),local=storage()
assert.equal(visit({query:'?internal=1',tab}).length,0)
assert.equal(visit({tab}).length,0)
assert.equal(visit({driver:true}).length,0)
assert.equal(visit({privacy:true}).length,0)
local.setItem('orb.internal','1')
assert.equal(visit({local}).length,0)
local.removeItem('orb.internal')
const normal=visit({local})
assert.deepEqual(normal.map(e=>e.activity),['open','start'])
assert(normal.every(e=>e.screened&&!e.visitor&&!e.user_id&&!e.email))
local.setItem('orb.metrics','return')
assert(visit({local}).every(e=>e.visitor))
local.setItem('orb.metrics','off')
assert.equal(visit({local}).length,0)
console.log('Passed marked tests, tab lifetime, owner browser, automation, consent and guest telemetry')
