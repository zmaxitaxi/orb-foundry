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
  if (!query.has('code') && !query.has('error') && !location.hash) {
    window.va = (...args) => (window.vaq ||= []).push(args)
    window.va('beforeSend', event => {
      event.url = location.origin + location.pathname
      delete event.referrer
      return event
    })
    const analytics = document.createElement('script')
    analytics.src = '/_vercel/insights/script.js'
    document.head.append(analytics)
  }
  addEventListener('DOMContentLoaded', () => document.getElementById('boot')?.remove())
})()
