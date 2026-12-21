const $=s=>document.querySelector(s)
const params=new URLSearchParams(location.search),search=$('input'),list=$('#releases'),status=$('#notice')
const meta=n=>$('meta[name=orb-'+n+']').content
let game=params.get('mode')==='race'?'race':'all',videos=[]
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
try{
 const response=await fetch(meta('project')+'/rest/v1/rpc/orb_videos',{method:'POST',headers:{apikey:meta('publishable-key'),'Content-Type':'application/json'},body:'{}'})
 if(!response.ok)throw Error()
 videos=await response.json()
 const requested=params.get('v')
 const video=videos.find(v=>v.id===requested)
 if(video)location.replace(link(video))
 else{
  for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>filter(b.dataset.mode)
  search.oninput=show
  filter(game)
  if(requested){window.orbLog('open');status.textContent='This video is unavailable. Choose another matchup below.'}
 }
}catch{status.textContent='Could not load videos. Check your connection and reload.'}
