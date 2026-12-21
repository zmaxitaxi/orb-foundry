import assert from 'node:assert/strict'
import {recommendations} from './recommend.mjs'
function storage(){
 const map=new Map()
 return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}
}
for(const game of ['battle','race']){
 const env={localStorage:storage(),sessionStorage:storage()}
 const row=(id,a,b,likes=0)=>({id,likes,config:game==='battle'?{a,b,seed:123456}:{racer0:a,racer1:b,raceSeed:123456}})
 const one=row(1,'Dusk','Zenith'),related=row(2,'Dusk','Maw'),other=row(3,'Rime','Ice',2)
 const feed=recommendations(game,env)
 assert.equal(feed.pick([related,other]),1)
 for(const action of ['finish','save','remix','like']){
  feed.record(one,action)
  assert.equal(feed.pick([other,related]),1)
  assert.equal(feed.pick([one,related]),1)
  feed.clear()
 }
 feed.record(one,'skip')
 assert.equal(feed.pick([related,{...other,likes:0}]),1)
 feed.record(one,'finish')
 assert.equal(feed.pick([other,related]),1)
 feed.record(one,'less')
 assert.equal(feed.pick([related,other]),1)
 feed.clear()
 assert.equal(feed.pick([related,{...other,likes:0}],[one]),1)
 feed.record(one,'like')
 feed.record(one,'unlike')
 assert.equal(feed.pick([other,related]),0)
 for(let id=0;id<70;id++)feed.record({...one,id},'finish')
 const data=env.sessionStorage.getItem('orb.recommend.'+game)
 assert.equal(JSON.parse(data).length,60)
 assert.ok(!data.includes('123456'))
 assert.equal(recommendations(game==='race'?'battle':'race',env).hasHistory(),false)
 feed.enable(false)
 feed.record(one,'like')
 assert.equal(feed.hasHistory(),false)
 assert.equal(recommendations(game,env).active(),false)
 feed.enable(true)
 env.localStorage.setItem('orb.metrics','off')
 assert.equal(recommendations(game,env).active(),false)
 assert.equal(recommendations(game,{navigator:{globalPrivacyControl:true}}).active(),false)
 assert.equal(recommendations(game,{navigator:{doNotTrack:'1'}}).active(),false)
 console.log(game,'recommendations passed')
}
