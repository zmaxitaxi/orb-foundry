import {displayName as showName} from '/__BASE__source/display-names.mjs'
const $=s=>document.querySelector(s)
const q=new URLSearchParams(location.search)
const picks=document.body.classList.contains('picks')
const games=[{a:'Crash',b:'Thorn',pool:'arsenal',hp0:200,hp1:200,light:1,seed:1401426017},
 {mode:'race',racer0:'Factorial',racer1:'Golden Ratio',raceSeed:321670019,course:'Classic',song:'metamorphosis',night:0,shape:'short'}]
const campaign=/^dp_[a-z0-9_]{1,24}$/.test(q.get('campaign'))?q.get('campaign'):'dp_direct'
function play(code){
 const i=code.length-2
 const params=new URLSearchParams({...games[i],play:1,picks:code,...(picks?{campaign}:{})})
 if(q.has('src'))params.set('src',q.get('src'))
 return '/?'+params
}
async function portraits(){
 const src='/__BASE__source/'
 const [{raceOrb},{setup},{paint,loadArt}]=await Promise.all(['raceart','fight','art'].map(n=>import(src+n+'.mjs')))
 const [a,b,c,d]=[...document.querySelectorAll('canvas')].map(node=>node.getContext('2d'))
 raceOrb(c,'Factorial',108,108,68)
 raceOrb(d,'Golden Ratio',108,108,68)
 await loadArt(async svg=>{
  const img=new Image()
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
  await img.decode()
  return img
 },['Crash','Thorn'])
 for(const [ctx,name] of [[a,'Crash'],[b,'Thorn']]){
  const state=setup(name,'Maw',9)
  state.balls[0].angle=-.68
  state.balls[1].y=state.balls[0].y-140
  state.n=23
  state.balls[0].next=240
  paint(ctx,state,0,true)
 }
}
if(picks){
 const form=$('form'),button=$('form button')
 function update(){
  const count=form.querySelectorAll(':checked').length
  button.disabled=count!==2
  button.textContent=['Pick one orb per round','Pick one more winner','Lock picks & open duel →'][count]
 }
 form.onchange=update
 addEventListener('pageshow',update)
 form.onsubmit=e=>{
  e.preventDefault()
  const data=new FormData(form)
  location.assign(play(data.get('duel')+data.get('race')))
 }
 portraits().catch(()=>{})
}else if(/^[01]{2,3}$/.test(q.get('picks'))&&q.get('play')==='1'){
 const code=q.get('picks'),i=code.length-2,game=games[i]
 const names=i?[game.racer0,game.racer1]:[game.a,game.b]
 const seed=i?game.raceSeed:game.seed
 function ready(){
  const start=$(i?'#drive':'#go')
  if(!start||!$('#studioAccount')||!window.render_game_to_text)return
  loaded.disconnect()
  const baseline=location.search
  const check=new MutationObserver(()=>{
   if(location.search!==baseline){check.disconnect();return}
   const state=JSON.parse(window.render_game_to_text())
   if(state.seed!==seed||!state.done||state.playing||(!i&&state.post<186))return
   check.disconnect()
   const winner=i?names[state.winner]:state.winner
   const correct=winner===names[code[i]]
   const score=Number(correct)+(i?Number(code[2]):0)
   const dialog=document.createElement('dialog')
   dialog.id='doubleResult'
   dialog.setAttribute('aria-labelledby','doubleTitle')
   dialog.innerHTML='<small></small><h2 id="doubleTitle"></h2><p></p><a></a><button class="stay">View results</button>'
   dialog.querySelector('small').textContent='Double Pick · '+(i?'Final score':'Round 1 of 2')
   dialog.querySelector('h2').textContent=i?score+' / 2 correct':correct?'You called it!':'Missed the duel'
   dialog.querySelector('p').textContent=(winner?showName(winner)+' won.':'Draw.')+' You picked '+showName(names[code[i]])+'.'
   const next=dialog.querySelector('a')
   next.textContent=i?'Try today’s daily →':'Open race →'
   next.href=i?'/?daily=1&mode=race':play(code+score)
   if(i){
    const share=document.createElement('button')
    share.textContent='Challenge a friend'
    share.onclick=async()=>{
     const url=location.origin+'/picks?src=shared&campaign=dp_friend'
     const text='I got '+score+'/2 on Double Pick. Can you call both winners?'
     try{
      if(navigator.share)await navigator.share({text,url})
      else{await navigator.clipboard.writeText(text+' '+url);share.textContent='Challenge copied ✓'}
      window.orbLog?.('share',game)
     }catch(e){if(e.name!=='AbortError')prompt('Copy challenge link',url)}
    }
    next.before(share)
   }
   dialog.querySelector('.stay').onclick=()=>dialog.close()
   dialog.addEventListener('keydown',e=>e.stopPropagation())
   document.body.append(dialog)
   dialog.showModal()
  })
  check.observe(start,{attributes:true,attributeFilter:['class','aria-label']})
 }
 const loaded=new MutationObserver(ready)
 loaded.observe(document.documentElement,{subtree:true,childList:true})
 ready()
}
