self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

async function showOsNotification({ title, body, soundMode }) {
    // Mute native OS chime when playing a custom sound to prevent double-chimes
    const useSilent = soundMode === 'custom';

    await self.registration.showNotification(title, {
        body,
        silent: useSilent,
        tag: 'poc-system-sound',
        renotify: true,
    });

    // Tell open tabs to play custom audio or the macOS Chrome fallback chime
    const clientList = await self.clients.matchAll({
        type: 'window',
        includeUncontrolled: true,
    });

    for (const client of clientList) {
        client.postMessage({
            type: 'SW_NOTIFICATION_SHOWN',
            soundMode,
        });
    }
}

self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'TEST_OS_NOTIFY') {
        event.waitUntil(
            showOsNotification({
                title: 'Service Worker Alert',
                body: `Mode: ${event.data.soundMode === 'custom' ? 'Custom Audio File' : 'Native OS / Fallback'}`,
                soundMode: event.data.soundMode || 'native',
            })
        );
    }
});
