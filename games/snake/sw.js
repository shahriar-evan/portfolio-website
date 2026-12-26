// The game moved to play/. This removes the old offline copy from browsers that still have it.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(caches.delete("snake-1").then(() => self.registration.unregister())));
