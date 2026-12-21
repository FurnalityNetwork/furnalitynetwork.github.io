self.addEventListener('push', event => {
  const defaults = {
    title: 'Furnality News',
    body: 'Un nouvel article vient d’être publié.',
    url: '/news/index.html'
  };
  let data = { ...defaults };

  if (event.data) {
    try {
      const parsed = event.data.json();
      if (parsed && typeof parsed === 'object') {
        if (typeof parsed.title === 'string' && parsed.title.trim()) data.title = parsed.title;
        if (typeof parsed.body === 'string' && parsed.body.trim()) data.body = parsed.body;
        if (typeof parsed.url === 'string' && /^(\/|https?:\/\/)/i.test(parsed.url.trim())) {
          data.url = parsed.url.trim();
        }
      }
    } catch {
      const txt = event.data.text();
      if (txt && txt.trim()) data.body = txt;
    }
  }

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: 'https://raw.githack.com/FurnalityNetwork/Asset/main/Assets/FAV/Fav%20-%20news.png',
      badge: 'https://raw.githack.com/FurnalityNetwork/Asset/main/Assets/FAV/Fav%20-%20news.png',
      data: { url: data.url }
    })
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/news/index.html';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(windowClients => {
      for (const client of windowClients) {
        if (client.url.includes('/news/') && 'focus' in client) {
          return client
            .navigate(targetUrl)
            .then(c => (c || client).focus())
            .catch(() => clients.openWindow(targetUrl));
        }
      }
      return clients.openWindow(targetUrl);
    })
  );
});
