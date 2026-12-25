// Exercise the real lightweight telemetry path without sending any network traffic.
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
const script=readFileSync('launch/traffic.js','utf8')+'\n'+readFileSync('launch/signals.js','utf8')
function storage(){
 const data=new Map()
 return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)}
}
function visit({query='',host='orb-battle-ground.vercel.app',ua='',local=storage(),tab=storage(),driver=false,privacy=false}={}){
 const events=[],listeners={}
 const location=new URL('https://'+host+'/racer-lab/'+query)
 const window={}
 const document={querySelector:()=>({content:'https://fixture.supabase.co'}),addEventListener(){}}
 runInNewContext(script,{window,document,location,URL,URLSearchParams,crypto,innerWidth:800,
  navigator:{userAgent:ua,webdriver:driver,globalPrivacyControl:privacy},localStorage:local,sessionStorage:tab,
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
assert.equal(visit({query:'?internal=codex'}).length,0)
for(const host of ['127.0.0.1','preview.vercel.app','localhost'])assert.equal(visit({host}).length,0)
for(const ua of ['Codex','HeadlessChrome/112','Googlebot/2.1','ChatGPT-User','Chrome-Lighthouse'])assert.equal(visit({ua}).length,0)
const blocked={getItem(){throw Error('unavailable')},setItem(){throw Error('unavailable')}}
assert.equal(visit({tab:blocked,query:'?internal=1'}).length,0)
const first=storage()
const firstVisit=visit({tab:first})
assert.equal(firstVisit[0].sid,visit({tab:first})[0].sid)
first.setItem('orb.last',Date.now()-1800001)
assert.notEqual(firstVisit[0].sid,visit({tab:first})[0].sid)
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
