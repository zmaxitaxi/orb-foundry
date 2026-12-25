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
  if (!window.orbInternal?.() && !query.has('code') && !query.has('error') && !location.hash) {
    window.va = (...args) => (window.vaq ||= []).push(args)
    window.va('beforeSend', event => {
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
  addEventListener('DOMContentLoaded', () => document.getElementById('boot')?.remove())
})()
