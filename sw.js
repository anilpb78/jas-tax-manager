// JAS Tax Manager — Service Worker v1.0
var CACHE = 'jas-tax-v1';
var PRECACHE = [
  '/',
  '/jas_tax_manager.html',
  'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap',
  'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'
];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(PRECACHE).catch(function(err){console.log('[SW] precache partial',err);});}).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){return Promise.all(keys.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch', function(e){
  if(e.request.method!=='GET')return;
  var url=e.request.url;
  if(url.includes('supabase.co'))return;
  e.respondWith(fetch(e.request).then(function(resp){
    if(resp&&resp.status===200){
      var isHtml=url.endsWith('.html')||url.endsWith('/');
      var isFont=url.includes('fonts.googleapis.com')||url.includes('fonts.gstatic.com');
      var isLib=url.includes('xlsx.full.min.js');
      if(isHtml||isFont||isLib){var clone=resp.clone();caches.open(CACHE).then(function(c){c.put(e.request,clone);});}
    }
    return resp;
  }).catch(function(){return caches.match(e.request).then(function(cached){return cached||caches.match('/');});}));
});
