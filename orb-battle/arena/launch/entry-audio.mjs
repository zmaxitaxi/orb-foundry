// Staged website only. The Studio mixer reads the same sample map synchronously.
// Keep common hits and the opening duel immediately available on both homes.
import {displayName} from './display-names.mjs'
export const takes=__OPENING_SOUNDS__
const files=__SOUND_FILES__
const names=new Map()
for(const name of Object.keys(files)){
 names.set(name.toLowerCase(),name)
 names.set(displayName(name).toLowerCase(),name)
}
const pending=new Map()
function warm(value){
 const name=names.get(value?.toLowerCase())
 if(!name||Object.hasOwn(takes,name))return
 if(!pending.has(name)){
  const request=import(files[name]).then(pack=>{
   Object.assign(takes,pack.default)
  }).catch(()=>{
   // Retain the mixer's existing synthesized fallback on a failed download.
   pending.delete(name)
  })
  pending.set(name,request)
 }
 return pending.get(name)
}
function lineup(params){
 const fighters=[params.get('a'),params.get('b')]
 for(const key of ['q0','q1']){
  for(const entry of (params.get(key)||'').split(',').slice(0,11))fighters.push(entry.split('.')[0])
 }
 return Promise.all(fighters.map(warm))
}
if(location.pathname.startsWith('/watch')){
 // Feed items can switch instantly to any fighter.
 await Promise.all(Object.keys(files).map(warm))
}else if(document.querySelector('#deck canvas')){
 const initial=new URLSearchParams(location.search)
 window.orbEntryAudio=lineup(initial.get('mode')==='race'?new URLSearchParams(history.state?.battleQuery):initial)
 // Setup rewrites the matchup URL and canvas label together on each lineup change.
 const selected=document.querySelector('#deck canvas')
 new MutationObserver(()=>lineup(new URLSearchParams(location.search))).observe(selected,{attributes:true,attributeFilter:['aria-label']})
 const prepare=event=>{
  const item=event.target.closest('button[data-id],button[data-name]')
  if(item)warm(item.dataset.id||item.dataset.name)
 }
 document.addEventListener('pointerdown',prepare,true)
 document.addEventListener('focusin',prepare,true)
}
