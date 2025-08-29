const CACHE_NAME = 'virtualmind-cache-v1';
const urlsToCache = [
  '/',
  'https://gestordecursos.pegui.edu.co/index.html',
  'https://gestordecursos.pegui.edu.co/manifest.json',
  'https://gestordecursos.pegui.edu.co/assets/logo.png' // Ícono
];

// Instalación del service worker y almacenamiento en caché de los recursos
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('Abriendo caché y almacenando archivos');
      return Promise.all(urlsToCache.map(url => {
        return fetch(url)
          .then(response => {
            if (!response.ok) {
              throw new Error(`No se pudo obtener ${url}: ${response.statusText}`);
            }
            return cache.put(url, response);
          })
          .catch(error => {
            console.error(`Error al intentar agregar ${url} al caché:`, error);
          });
      }));
    })
  );
});

// Activación del service worker
self.addEventListener('activate', (event) => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (!cacheWhitelist.includes(cacheName)) {
            console.log(`Borrando caché obsoleta: ${cacheName}`);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Manejo de las solicitudes de red
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      // Si existe la respuesta en caché, retorna esa
      if (cachedResponse) {
        return cachedResponse;
      }
      // Si no existe en caché, haz una solicitud a la red
      return fetch(event.request);
    })
  );
});

