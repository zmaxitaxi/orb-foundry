export default function report(req, res) {
  if (req.method !== 'POST' || req.headers.origin !== 'https://orb-battle-ground.vercel.app'
      || !/^text\/plain\b/.test(req.headers['content-type'] || '')
      || !['runtime', 'resource', 'promise'].includes(req.body)) {
    return res.status(400).end()
  }
  console.error('Studio browser failure', req.body)
  res.status(204).end()
}
