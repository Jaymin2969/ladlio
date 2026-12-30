const prefix='kesarbell:'+self.registration.scope+':'
const previousPrefix='platepulse:'+self.registration.scope+':'
const cacheName=prefix+'3QnoDdKVoHcD1L'
const index=new URL('index.html',self.registration.scope).href
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.add(new Request(index,{cache:'reload'}))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(previousPrefix)||(name.startsWith(prefix)&&name!==cacheName))await caches.delete(name)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url)
 const voice=new URL('voice/',self.registration.scope).href
 if(event.request.method==='GET'&&url.href.startsWith(voice)&&!url.search){
  // Never prefetch the optional voice on a normal visit.
  event.respondWith((async()=>{
   const cache=await caches.open(cacheName)
   const saved=await cache.match(event.request)
   if(saved&&event.request.cache!=='reload')return saved
   const response=await fetch(event.request)
   if(response.ok&&!response.headers.get('content-type')?.includes('text/html')){
    try{await cache.put(event.request,response.clone())}catch{}
   }
   return response
  })())
  return
 }
 if(event.request.mode!=='navigate'||![new URL(index).pathname,new URL(self.registration.scope).pathname].includes(url.pathname))return
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  // This cache belongs to one generated HTML version. A new release installs
  // a new worker and primes its own cache before replacing the old worker.
  const installed=await cache.match(index)
  return installed||fetch(event.request)
 })())
})
