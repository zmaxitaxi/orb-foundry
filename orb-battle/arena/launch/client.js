(() => {
  const query = new URLSearchParams(location.search)
  const reported = new Set()
  function report(kind) {
    if (reported.has(kind)) return
    reported.add(kind)
    navigator.sendBeacon?.('/api/report', kind)
  }
  addEventListener('error', e => report(e.target === window ? 'runtime' : 'resource'), true)
  addEventListener('unhandledrejection', () => report('promise'))
  const signedIn = () => {
    try {
      const host = new URL(document.querySelector('meta[name="orb-project"]').content).hostname
      return !!localStorage.getItem('sb-' + host.split('.')[0] + '-auth-token')
    } catch { return true }
  }
  if (!window.orbInternal?.() && !signedIn() && !query.has('code') && !query.has('error') && !location.hash) {
    window.va = (...args) => (window.vaq ||= []).push(args)
    window.va('beforeSend', event => {
      if(window.orbInternal?.() || signedIn())return null
      const game = query.get('site') === 'racer' || query.get('mode') === 'race' ? 'race' : 'battle'
      const entry = query.has('creator') ? 'creator' : query.has('discover') ? 'community' : query.has('challenge') ? 'challenge' : query.has('vote') ? 'vote' : query.has('play') ? 'play' : null
      event.url = location.origin + (entry ? '/' + entry + '/' + game : location.pathname)
      delete event.referrer
      return event
    })
    const analytics = document.createElement('script')
    analytics.src = '/_vercel/insights/script.js'
    document.head.append(analytics)
  }
  addEventListener('DOMContentLoaded', () => {
    // Start through the normal controls during the gesture so mobile audio unlocks.
    // Keep deep links, the builder and the recording runtime independent.
    for (const [id, setup, start] of [['quickBattle','create','go'], ['quickRace','musicRace','drive']]) {
      document.getElementById(id).onclick = () => {
        document.getElementById(setup).click()
        window.scrollTo(0, 0)
        document.getElementById(start).click()
      }
    }
    // Shared matchups warm their selected samples before exposing Play.
    Promise.resolve(window.orbEntryAudio).finally(() => document.getElementById('boot')?.remove())
  })
})()
