self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

async function showOsNotification(title, body) {
    await self.registration.showNotification(title, {
        body,
        silent: false, // Delegates sound to the OS where supported
        tag: 'poc-system-sound',
        renotify: true,
    });

    // Notify any open tabs so Chromium on macOS can play the Web Audio fallback
    const clientList = await self.clients.matchAll({
        type: 'window',
        includeUncontrolled: true,
    });

    for (const client of clientList) {
        client.postMessage({ type: 'SW_NOTIFICATION_SHOWN' });
    }
}

// Triggered from the test button on index.html
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'TEST_OS_NOTIFY') {
        event.waitUntil(
            showOsNotification(
                'Service Worker Alert',
                'Native OS sound where supported, fallback chime on macOS Chrome.'
            )
        );
    }
});

// Optional: Also handles real Web Push payloads if you connect a push server later
self.addEventListener('push', (event) => {
    const data = event.data ? event.data.json() : {};
    event.waitUntil(
        showOsNotification(
            data.title || 'Push Notification',
            data.body || 'Received background push message.'
        )
    );
});
