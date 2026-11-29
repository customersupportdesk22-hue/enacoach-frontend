// Customer phone notifications. Registered with scope /push-scope/ so it never replaces the staff console's /sw.js.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) {}
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    // the customer is looking at the site right now: the chat already shows the message, so do not buzz their phone
    if (list.some(function (c) { return c.visibilityState === 'visible' && !/agent\.html/.test(c.url); })) return;
    return self.registration.showNotification(d.title || 'Message', {
      body: d.body || '', icon: d.icon || undefined, badge: d.icon || undefined,
      tag: d.tag || 'chat', renotify: true, data: { url: d.url || '/' }
    });
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if (!/agent\.html/.test(list[i].url) && 'focus' in list[i]) return list[i].focus(); }
    return self.clients.openWindow(url);
  }));
});
