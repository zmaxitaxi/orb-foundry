import {ids,label,group} from './ids.mjs'
import {core} from './lineup.mjs'
import {ORB_RACERS} from './legacy/orb-race.js'
import {mark} from './marks.mjs'
const $=s=>document.querySelector(s)
export const validWalls=v=>v.length===4&&v.every(n=>Number.isSafeInteger(n)&&n>0&&n<=1e9)
export function parseRace(q){
 const a=q.get('pick'),b=q.get('vs'),w=(q.get('walls')||'').split(',').map(Number),n=Number(q.get('seed'))
 const first=ids.includes(a)?a:'purple-sun'
 return [first,ids.includes(b)&&b!==first?b:first==='whirlwind'?'purple-sun':'whirlwind',validWalls(w)?w:null,Number.isSafeInteger(n)&&n>0&&n<=2147483647?n:1]
}
export function raceLink(args){
 const url=new URL(location.href)
 for(const [k,v] of Object.entries({pick:args[0],vs:args[1],walls:args[2].join(','),seed:args[3]}))url.searchParams.set(k,v)
 return url
}
function icon(id){
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d'),r=id==='orbital'?15:id==='whirlwind'?19:32
 canvas.width=canvas.height=88
 const col=ORB_RACERS[id].color
 c.beginPath();c.arc(44,44,r,0,2*Math.PI);c.fillStyle=col;c.fill();c.strokeStyle='#15141c';c.lineWidth=4;c.stroke()
 mark(c,id,44,44,r,col,.3)
 c.strokeStyle='#ffffff4d';c.lineWidth=1.5;c.beginPath();c.arc(44,44,r+1.8,0,Math.PI*2);c.stroke()
 return canvas
}
export function builder({lanes,custom,getArgs,choose}){
 let lane=0,scope='core'
 const dialog=$('#chooser'),grid=$('#options'),search=$('#search'),wallDialog=$('#editor')
 const sorted=[...ids].sort((a,b)=>label(a).localeCompare(label(b),undefined,{numeric:true}))
 const clean=s=>s.toLowerCase().replaceAll('²','2').replaceAll('ˣ','x').replace(/[^a-z0-9]/g,'')
 function list(){
  const query=clean(search.value)
  const matches=sorted.filter(id=>query?clean(label(id)+id+group(id)).includes(query):scope==='all'||core.includes(id)===(scope==='core'))
  grid.replaceChildren()
  for(const b of document.querySelectorAll('[data-scope]'))b.setAttribute('aria-pressed',!search.value&&scope===b.dataset.scope)
  for(const id of matches){
   const item=document.createElement('button')
   item.type='button';item.append(icon(id),label(id));item.setAttribute('aria-pressed',lanes[lane].value===id)
   if(lanes[1-lane].value===id){
    item.disabled=lanes[1-lane].disabled
    item.append(Object.assign(document.createElement('small'),{textContent:item.disabled?'Champion':'Swap'}))
   }
   item.onclick=()=>{dialog.close();choose(lane,id)}
   grid.append(item)
  }
  if(!matches.length)grid.textContent='No matches. Try another name.'
  grid.scrollTop=0
 }
 for(const [i,l] of lanes.entries()){
  const btn=$('#pick'+i)
  btn.onclick=()=>{
   lane=i;search.value='';scope=core.includes(l.value)?'core':'reserve'
   $('#chooseTitle').textContent='Choose '+(i?'bottom':'top')+' racer'
   list();dialog.showModal();search.focus()
  }
 }
 for(const b of document.querySelectorAll('[data-scope]'))b.onclick=()=>{scope=b.dataset.scope;search.value='';list()}
 search.oninput=list
 for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>b.closest('dialog').close()
 const fields=[...wallDialog.querySelectorAll('input')]
 $('#custom').onclick=()=>{fields.forEach((f,i)=>f.value=getArgs()[2][i]);wallDialog.showModal()}
 $('#wallForm').onsubmit=e=>{
  e.preventDefault()
  const values=fields.map(f=>Number(f.value))
  if(validWalls(values)){wallDialog.close();custom(values)}
 }
 $('#copy').onclick=async()=>{
  const b=$('#copy'),link=raceLink(getArgs()).href
  try{await navigator.clipboard.writeText(link);b.textContent='Copied';setTimeout(()=>b.textContent='Copy link',1800)}
  catch{prompt('Copy this local race link',link)}
 }
 return (args,mode,playing)=>{
  lanes.forEach((l,i)=>{
   const btn=$('#pick'+i)
   btn.replaceChildren(icon(args[i]),document.createTextNode(args[4+i]))
   btn.disabled=l.disabled
   btn.setAttribute('aria-label',$('#lane'+i).textContent+' · '+args[4+i])
  })
  $('#copy').hidden=mode!=='duel'
  $('#custom').hidden=mode!=='duel'
  $('#layers').textContent=args[2].map(v=>v.toLocaleString('en-US')).join('  ›  ')
  if(mode==='duel'&&location.protocol!=='file:'&&location.href!==raceLink(args).href)history.replaceState(null,'',raceLink(args))
 }
}
