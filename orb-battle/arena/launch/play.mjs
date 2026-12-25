const $=s=>document.querySelector(s)
const params=new URLSearchParams(location.search),search=$('input'),list=$('#releases'),status=$('#notice')
import {releases} from './releases.mjs'
let game=['race','battle'].includes(params.get('mode'))?params.get('mode'):'all',videos=[]
const origin=params.get('src')==='youtube'||/(^|\.)youtube\.com$/.test(document.referrer&&new URL(document.referrer).hostname)
function link(video){
 const query=new URLSearchParams({...video.config,play:1,campaign:video.id})
 if(origin)query.set('src','youtube')
 return '/?'+query
}
function make(host,tag,label,cls){
 const node=document.createElement(tag)
 node.textContent=label
 if(cls)node.className=cls
 host.append(node)
 return node
}
function show(){
 list.replaceChildren()
 const term=search.value.trim().toLowerCase()
 const filtered=videos.filter(v=>(game==='all'||game===v.game)&&
  (v.title.toLowerCase().includes(term)||term.includes(v.id.toLowerCase())))
 for(const v of filtered){
  const article=make(list,'article','','release '+(v.game==='race'?'racing':''))
  const card=make(article,'a','','cover')
  card.href=link(v)
  card.dataset.game=v.game==='race'?'Orb Racer':'Orb Battle'
  const image=make(card,'img','')
  image.src='https://i.ytimg.com/vi/'+v.id+'/hqdefault.jpg'
  image.alt='';image.loading='lazy'
  image.onerror=()=>image.hidden=true
  make(card,'span','▶','playmark')
  card.setAttribute('aria-label','Play '+v.title)
  const info=make(article,'div','','summary')
  make(info,'small',(v.game==='race'?'Orb Racer':'Orb Battle')+' · '+v.format)
  make(info,'h2',v.title)
  const actions=make(info,'nav','')
  make(actions,'a','Play matchup','accent').href=link(v)
  const original=make(actions,'a','YouTube ↗')
  original.href='https://www.youtube.com/watch?v='+v.id
  original.target='_blank';original.rel='noopener'
 }
 status.textContent=filtered.length?'':term?'No playable video matches that search.':'No verified releases here yet. Try the feed below.'
}
function filter(mode){
 game=mode
 document.body.classList.toggle('racing',game==='race')
 $('#studio').href=game==='race'?'/?site=racer':'/'
 for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',b.dataset.mode===mode)
 show()
}
const retry=$('#retryVideos'),tabs=document.querySelectorAll('[data-mode]')
for(const b of tabs)b.onclick=()=>{
 const url=new URL(location.href)
 const mode=b.dataset.mode
 if(mode==='all')url.searchParams.delete('mode')
 else url.searchParams.set('mode',mode)
 history.replaceState(null,'',url)
 filter(mode)
}
search.oninput=show
async function loadVideos(){
 const retrying=!retry.hidden
 retry.hidden=true
 search.disabled=true
 for(const b of tabs)b.disabled=true
 status.textContent='Finding matchups…'
 try{
  videos=await releases()
  const requested=params.get('v')
  const video=videos.find(v=>v.id===requested)
  if(video){location.replace(link(video));return}
  show()
  search.disabled=false
  for(const b of tabs)b.disabled=false
  if(retrying)search.focus()
  if(requested){window.orbLog('open');status.textContent='This video is unavailable. Choose another matchup below.'}
 }catch{
  status.textContent='Could not load matchups. Check your connection and try again.'
  retry.hidden=false
  if(retrying)retry.focus()
 }
}
filter(game)
retry.onclick=loadVideos
loadVideos()
