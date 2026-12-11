// Must sit in the SAME folder root that you serve index.html from.
// Firebase config arrives via the ?config= query string set by index.html,
// so there is nothing to edit in this file.
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');

const params = new URL(self.location.href).searchParams;
const config = JSON.parse(params.get('config') || '{}');

firebase.initializeApp(config);
const messaging = firebase.messaging();

// Fires when the tab is not focused/visible. Messages that carry a
// "notification" block are also shown by the browser automatically.
// Data-only messages show nothing on their own, so we forward every
// message to the open page, which prints it.
messaging.onBackgroundMessage(async (payload) => {
    const windows = await self.clients.matchAll({
        type: 'window',
        includeUncontrolled: true,
    });
    windows.forEach((client) => client.postMessage({ type: 'FCM_BG', payload }));
});