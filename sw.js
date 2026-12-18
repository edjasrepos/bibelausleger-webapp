// Service Worker der Web-Version (Bau c672bbd37d9993d6): speichert die App auf dem Gerät, damit sie schnell startet.
// Antworten von Gemini brauchen immer Internet; Anfragen an fremde Adressen werden nicht angefasst.
var BAU='c672bbd37d9993d6';
var BEREICH=new URL(self.registration.scope).pathname;     // Haupt- und Testadresse getrennt
var PRAEFIX='bibelausleger:'+BEREICH+':';
var SPEICHER=PRAEFIX+BAU;
var DATEIEN=['./','manifest.webmanifest','manifest-test.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(SPEICHER).then(function(c){
    return c.addAll(DATEIEN.map(function(u){ return new Request(u,{cache:'reload'}); }));
  }));
});
// neue Version übernehmen, wenn die Seite es sagt (ab 30.2 gleich nach dem Laden, Seiten bis 30.1 erst nach dem Antippen des Hinweises)
self.addEventListener('message',function(e){ if(e.data==='uebernehmen') self.skipWaiting(); });
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(k){
    return Promise.all(k.filter(function(n){ return n.indexOf(PRAEFIX)===0&&n!==SPEICHER; }).map(function(n){ return caches.delete(n); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch',function(e){
  var r=e.request, u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==self.location.origin) return;
  // nur Dateien direkt im eigenen Ordner: Unterordner wie test/ haben ihren eigenen Service Worker (Version 27.10)
  var rest=u.pathname.slice(BEREICH.length);
  if(u.pathname.indexOf(BEREICH)!==0||rest.indexOf('/')>=0) return;
  var ziel=r.mode==='navigate'?new URL('./',self.registration.scope).href:r;
  e.respondWith(caches.open(SPEICHER).then(function(c){
    return c.match(ziel,{ignoreSearch:true}).then(function(t){ return t||fetch(r); });
  }));
});
