const cacheName = 'zman-panui-v2';
const shell = ['./','./index.html','./style.css','./app.mjs','./catalog.mjs','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png'];
const shareEndpoint = new URL('./share-post',self.registration.scope).href;

async function receiveShare(request) {
  const destination = new URL(self.registration.scope);
  const shared = new URLSearchParams({share:'1'});
  try {
    const fields = await request.formData();
    for (const [key,limit] of [['title',140],['text',18000],['url',3000]]) {
      const value = fields.get(key);
      if (typeof value === 'string' && value) shared.set(key,value.slice(0,limit));
    }
  } catch {
    // The editor displays a message if no usable content was shared.
  }
  destination.hash = shared.toString();
  return Response.redirect(destination.href,303);
}
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(shell)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('zman-panui-') && key !== cacheName).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method === 'POST' && url.href === shareEndpoint) {
    event.respondWith(receiveShare(event.request));
    return;
  }
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || !shell.some(file => new URL(file,self.registration.scope).pathname === url.pathname)) return;
  event.respondWith(fetch(event.request).catch(() => caches.match(event.request,{ignoreSearch:true})));
});

