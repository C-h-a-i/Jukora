// Minimal service worker so FeeBook can be installed as an app.
// It deliberately caches nothing: every screen always loads fresh data from the server.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
