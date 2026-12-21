// Store replay recipes, not video blobs. Each studio uses its own local shelf.
export function savedRuns(){
 const $=s=>document.querySelector(s)
 const key=racing=>'orb-studio.v1.'+(racing?'races':'battles')
 const read=racing=>{
  const list=JSON.parse(localStorage.getItem(key(racing))||'[]')
  if(!Array.isArray(list))throw new Error('Invalid saved list')
  return list.filter(row=>row&&typeof row.query==='string')
 }
 const write=(racing,list)=>localStorage.setItem(key(racing),JSON.stringify(list))
 const note=$('#saveNotice')
 function notify(text){
  note.textContent=text
  clearTimeout(notify.timer)
  notify.timer=setTimeout(()=>note.replaceChildren(),5000)
 }
 function bind(button,racing,record){
  button.hidden=!record
  if(!record)return
  const label=racing?'Save race':'Save battle'
  const mark=saved=>{
   button.textContent=saved?'✓ Saved':label
   button.disabled=saved
  }
  try{mark(read(racing).some(item=>item.query===record.query))}
  catch{mark(false)}
  button.onclick=()=>{
   try{
    const list=read(racing).filter(item=>item.query!==record.query)
    write(racing,[{...record,date:Date.now()},...list])
    mark(true)
    notify('Saved in this browser')
   }catch{notify('Could not save. Check browser storage or download the MP4.')}
  }
 }
 function show(racing,portrait){
  const list=$('#savedList')
  const title=racing?'races':'battles'
  $('#shelfTitle').textContent='Saved '+title
  list.replaceChildren()
  let items
  try{items=read(racing)}catch{list.textContent='Saved runs are unavailable. Check browser storage.';return}
  if(!items.length){
   list.className='empty'
   list.textContent='No saved '+title+' yet. Finish a '+(racing?'race':'battle')+' and choose Save '+(racing?'race':'battle')+'.'
   return
  }
  list.className=''
  for(const item of items){
   const q=new URLSearchParams(item.query)
   const names=racing?[q.get('racer0'),q.get('racer1')]:[q.get('a'),q.get('b')]
   const row=document.createElement('article')
   row.innerHTML='<div class="pairIcons"></div><div class="savedDetails"><small></small><h2></h2><p></p></div><div class="savedActions"><button class="cta">Replay</button><button>Result</button><button class="forget">Remove</button></div>'
   for(const name of names){
    const img=new Image()
    img.alt=''
    try{img.src=portrait(name)}catch{continue}
    row.firstChild.append(img)
   }
   row.querySelector('h2').textContent=names.join(' vs ')
   row.querySelector('small').textContent=item.type+' · '+new Date(item.date).toLocaleDateString()
   row.querySelector('p').textContent=item.result+' · Seed '+q.get(racing?'raceSeed':'seed')
   const [play,result,forget]=row.querySelectorAll('button')
   const open=action=>{
    const dest=new URL(location.href)
    dest.search=item.query
    dest.searchParams.set('savedRun',action)
    location.assign(dest.href)
   }
   play.onclick=()=>open('replay')
   result.onclick=()=>open('result')
   forget.onclick=()=>{
    try{
     write(racing,read(racing).filter(entry=>entry.query!==item.query))
     show(racing,portrait)
     notify('Removed from Saved')
     const undo=document.createElement('button')
     undo.textContent='Undo'
     undo.onclick=()=>{
      try{
       write(racing,[item,...read(racing).filter(entry=>entry.query!==item.query)])
       note.replaceChildren()
       if(document.body.matches('.library')&&document.body.matches('.racing')===racing)show(racing,portrait)
      }catch{notify('Could not restore. Check browser storage.')}
     }
     note.append(undo)
    }catch{notify('Could not remove. Check browser storage.')}
   }
   list.append(row)
  }
 }
 return {bind,show}
}
