const game=new URLSearchParams(location.search).get('game')
const racer=game==='racer'
if(racer||game==='battle'){
 document.body.classList.toggle('racing',racer)
 if(racer){
  const home=document.querySelector('.return')
  home.href='/?site=racer'
  home.textContent='← Orb Racer'
  document.querySelector('a[href="/rank"]').href='/rank?mode=race'
 }
 document.querySelector('[aria-current]').removeAttribute('aria-current')
 document.querySelector('nav a[href="?game='+game+'"]').setAttribute('aria-current','page')
 for(const item of document.querySelectorAll('[data-games]')){
  item.hidden=!item.dataset.games.split(' ').includes(game)
 }
 document.title=(racer?'Racer':'Battle')+' · '+document.title
}
document.querySelector('[role=status]').textContent=document.querySelectorAll('article:not([hidden])').length+' updates'
