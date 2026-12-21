import {createClient} from '/cloud/supabase.mjs'
const $=s=>document.querySelector(s)
const racing=new URLSearchParams(location.search).get('mode')==='race'
const game=racing?'race':'battle',mode=racing?'&mode=race':''
const title=racing?'Orb Racer':'Orb Battle'
document.title='Creator rankings · '+title
document.body.classList.toggle('racing',racing)
$('#'+game).setAttribute('aria-current','page')
$('#series').textContent=title+' / Community'
$('#back').href=racing?'/?site=racer':'/'
$('#community').href='/?discover=1'+mode
const meta=n=>$('meta[name=orb-'+n+']').content
const db=createClient(meta('project'),meta('publishable-key'),{auth:{flowType:'pkce',detectSessionInUrl:false}})
const profile=ref=>'/?creator='+encodeURIComponent(ref)+mode
const num=n=>n.toLocaleString('en-US')
const count=(n,label)=>num(n)+' '+label+(n===1?'':'s')
function el(parent,tag,value=''){
 const item=document.createElement(tag)
 item.textContent=value
 parent.append(item)
 return item
}
// Reuse the studio portrait renderers. Rankings remain usable without art.
async function portraitRenderer(){
 const src='/__BASE__source/'
 if(racing){
  const {raceOrb}=await import(src+'raceart.mjs')
  return (ctx,name)=>raceOrb(ctx,name,108,99,67)
 }
 const [{setup},{paint,loadArt}]=await Promise.all([import(src+'fight.mjs'),import(src+'art.mjs')])
 await loadArt(async svg=>{
  const image=new Image()
  image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
  await image.decode()
  return image
 },['Dusk','Zenith','Ember','Arc','Halo','Mist','Foil','Thorn'])
 return (ctx,name)=>{
  const state=setup(name,'Maw',9)
  state.balls[0].angle=-.68
  state.balls[1].y=state.balls[0].y-140
  state.n=23
  state.balls[0].next=240
  paint(ctx,state,0,true)
 }
}
const renderer=portraitRenderer().catch(()=>null)
const portraits=new Map()
async function avatar(host,name){
 host.textContent=name.slice(0,1)
 const render=await renderer
 if(!render)return
 if(!portraits.has(name)){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=216
  render(canvas.getContext('2d'),name)
  portraits.set(name,canvas.toDataURL())
 }
 const image=new Image()
 image.alt=''
 image.src=portraits.get(name)
 host.replaceChildren(image)
}
function row(c){
 const link=el(el($('#leaders'),'li'),'a')
 link.href=profile(c.ref)
 if(c.mine)link.className='mine'
 el(link,'b','#'+num(c.place))
 const orb=el(link,'span')
 orb.setAttribute('aria-hidden','true')
 avatar(orb,c.icon)
 const identity=el(link,'div')
 el(identity,'strong','@'+c.handle+(c.mine?' · You':''))
 el(identity,'p',[count(c.posts,'post'),count(c.likes,'like'),count(c.supporters,'supporter')].join(' · '))
 const score=el(link,'div')
 el(score,'strong',num(c.xp)+' XP')
 el(score,'p','Level '+num(c.level))
}
function progress({me,signedIn}){
 avatar($('#crest div'),me?.icon||(racing?'Bolt':'Zenith'))
 const action=$('#profile')
 action.href=profile('me')
 action.hidden=false
 if(!me){
  $('#goal').textContent=signedIn?'Join the standings':'Earn your first level'
  $('#hint').textContent='Make your creator profile public and publish a matchup to enter the rankings.'
  action.textContent=signedIn?'Set up profile →':'Sign in →'
  return
 }
 $('#goal').textContent=(me.place?'#'+num(me.place)+' · ':'')+'Level '+num(me.level)+' · '+num(me.xp)+' XP'
 $('progress').hidden=false
 $('progress').value=me.xp%50
 $('#hint').textContent=me.posts?(50-me.xp%50)+' XP to level '+num(me.level+1)+' · '+count(me.supporters,'supporter'):'Publish your first matchup to earn 5 XP.'
 action.textContent='My profile ↗'
}
async function load(){
 const status=$('#status')
 status.replaceChildren('Loading rankings…')
 try{
  const {data,error}=await db.rpc('orb_rank',{p_game:game})
  if(error)throw error
  progress(data)
  status.replaceChildren()
  for(const creator of data.leaders)row(creator)
  if(!data.leaders.length){
   el(status,'h2','The first spot is open')
   el(status,'p','Save a '+(racing?'race':'battle')+', then choose Publish in Saved.')
   el(status,'a','Open Saved →').href='/?saved=1'+mode
  }
 }catch{
  $('#goal').textContent='Progress unavailable'
  status.replaceChildren('Couldn’t load rankings. ')
  el(status,'button','Try again').onclick=load
 }
}
load()
