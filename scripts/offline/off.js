// Botão de emergência (npm run publicar -- ... --desligar-offline): apaga as cópias do Luzômetro no
// aparelho e desliga o uso sem internet. O site volta a ser um site comum.
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((name) => name.startsWith('luzometro-')).map((name) => caches.delete(name))))
      .then(() => self.registration.unregister()),
  );
});
