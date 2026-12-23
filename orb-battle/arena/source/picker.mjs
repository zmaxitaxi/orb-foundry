// Both studios use the same modal, with the active roster supplied on open.
export function createPicker(dialog){
 const find=selector=>dialog.querySelector(selector)
 const input=find('#search'),grid=find('.list'),filters=find('#filters')
 let options
 function render(){
  const active=filters.querySelector('[aria-pressed=true]').textContent
  const results=options.search(active,input.value)
  find('#count').textContent=results.length+' of '+options.total+' '+options.plural
  grid.replaceChildren()
  for(const name of results){
   const button=document.createElement('button')
   button.dataset.name=name
   button.setAttribute('aria-pressed',name===options.current)
   const image=new Image()
   image.alt=''
   image.src=options.portrait(name)
   const label=document.createElement('span'),detail=document.createElement('small')
   label.textContent=options.displayName?.(name)??name
   detail.textContent=options.rule(name)
   label.append(detail)
   button.append(image,label)
   grid.append(button)
  }
  if(!results.length)grid.textContent='No matches. Try another name or filter.'
  grid.scrollTop=0
 }
 filters.onclick=e=>{
  if(e.target.tagName!=='BUTTON')return
  for(const b of filters.children)b.setAttribute('aria-pressed',b===e.target)
  render()
 }
 input.oninput=render
 find('#searchForm').onsubmit=e=>{
  e.preventDefault()
  const matches=grid.querySelectorAll('button')
  matches[0]?.focus()
 }
 find('#dismiss').onclick=()=>dialog.close()
 grid.onclick=e=>{
  const name=e.target.closest('button')?.dataset.name
  if(!name)return
  dialog.close()
  options.choose(name)
 }
 return config=>{
  options=config
  find('#pickTitle').textContent=config.title
  filters.innerHTML=config.filters.map((label,i)=>`<button aria-pressed="${!i}">${label}</button>`).join('')
  input.value=''
  input.placeholder=config.placeholder
  input.setAttribute('aria-label',config.placeholder)
  render()
  dialog.showModal()
  input.focus()
 }
}
