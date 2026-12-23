const C = 'signal-lab-v2'
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', e =>
  e.waitUntil(
    caches
      .keys()
      .then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  )
)
self.addEventListener('fetch', e => {
  const r = e.request
  if (r.method !== 'GET') return
  const ok = new URL(r.url).origin === location.origin || /pyodide/i.test(r.url)
  if (!ok) return
  e.respondWith(
    caches.open(C).then(async c => {
      const hit = (await c.match(r)) || (r.mode === 'navigate' ? await c.match('/') : undefined)
      const net = fetch(r)
        .then(res => res.ok && (c.put(r, res.clone()), res))
        .catch(() => hit)
      return hit || net
    })
  )
})
