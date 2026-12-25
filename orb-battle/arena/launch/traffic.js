// Runs before routing on every Studio entry, including pages with no telemetry.
;(() => {
 const url=new URL(location.href)
 const marked=['1','codex'].includes(url.searchParams.get('internal'))
 let unavailable=false
 try{
  if(marked)sessionStorage.setItem('orb.testing','1')
  localStorage.getItem('orb.internal')
  sessionStorage.getItem('orb.testing')
 }catch{unavailable=true}
 if(marked){
  url.searchParams.delete('internal')
  history.replaceState(history.state,'',url)
 }
 const automation=navigator.webdriver||/HeadlessChrome|PhantomJS|Playwright|Puppeteer|\bCodex\b|GPTBot|ChatGPT-User|bot\b|crawler|spider|lighthouse/i.test(navigator.userAgent)
 const fixture=location.hostname==='127.0.0.1'&&window.orbFixture===true
 const preview=location.origin!=='https://orb-battle-ground.vercel.app'&&!fixture
 let owner=false
 window.orbInternal=()=>{
  if(unavailable||owner||marked||automation||preview)return true
  try{return sessionStorage.getItem('orb.testing')==='1'||localStorage.getItem('orb.internal')==='1'}
  catch{return true}
 }
 // Called only after the database confirms ownership. This is an analytics
 // preference, never a credential or an authorization check.
 window.orbOwnerBrowser=()=>{
  owner=true
  try{
   if(localStorage.getItem('orb.internal')===null)localStorage.setItem('orb.internal','1')
  }catch{}
 }
})()
