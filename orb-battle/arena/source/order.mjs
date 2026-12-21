// Pointer capture keeps a drag inside its own team, including on touch screens.
export function sortable(lineup,move){
 const rows=[...lineup.querySelectorAll('.orb')]
 if(rows.length<2)return
 lineup.classList.add('sortable')
 for(const [index,row] of rows.entries()){
  const grip=document.createElement('span')
  grip.className='grip'
  grip.textContent='⠿'
  grip.title='Drag to reorder or use Alt + ↑ / ↓'
  row.prepend(grip)
  row.setAttribute('aria-keyshortcuts','Alt+ArrowUp Alt+ArrowDown')
  row.onkeydown=e=>{
   if(e.altKey&&['ArrowUp','ArrowDown'].includes(e.key)){
    e.preventDefault()
    const to=index+(e.key==='ArrowUp'?-1:1)
    if(rows[to])move(index,to)
   }
  }
  row.ondragstart=e=>e.preventDefault()
  row.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0||e.pointerType!=='mouse'&&e.target!==grip)return
   const top=e.clientY
   row.setPointerCapture(e.pointerId)
   let y=top,target=index,frame,ghost
   function paint(){
    if(!row.isConnected){ghost.remove();return}
    const bounds=lineup.getBoundingClientRect()
    lineup.scrollTop+=y<bounds.top+22?-6:y>bounds.bottom-22?6:0
    ghost.style.top=y-ghost.offsetHeight/2+'px'
    target=rows.reduce((best,el,i)=>{
     const r=el.getBoundingClientRect()
     return y>=r.top?i:best
    },0)
    rows.forEach((el,i)=>el.classList.toggle('drop',i===target))
    frame=requestAnimationFrame(paint)
   }
   row.onpointermove=ev=>{
    y=ev.clientY
    if(ghost||Math.abs(top-y)<5)return
    const rect=row.getBoundingClientRect()
    ghost=row.cloneNode(true)
    ghost.removeAttribute('id')
    ghost.classList.add('dragging')
    ghost.style.left=rect.left+'px'
    ghost.style.width=rect.width+'px'
    document.body.append(ghost)
    row.style.opacity='.36'
    paint()
   }
   function end(ev){
    row.onpointermove=row.onpointerup=row.onpointercancel=row.onlostpointercapture=null
    if(!ghost)return
    cancelAnimationFrame(frame)
    ghost.remove()
    row.style.opacity=''
    rows[target].classList.remove('drop')
    row.addEventListener('click',suppress,true)
    function suppress(event){event.stopImmediatePropagation()}
    setTimeout(()=>row.removeEventListener('click',suppress,true),0)
    if(ev.type==='pointerup'&&target!==index)move(index,target)
   }
   row.onpointerup=row.onpointercancel=row.onlostpointercapture=end

  }
 }
}
