// Only handles reminders; the app itself always loads from the network.
self.addEventListener("push", (event) => {
  event.waitUntil(
    self.registration.showNotification("Momentum", {
      body: "Some of today's habits are still waiting for you.",
      icon: "/icons/icon-192.png",
      tag: "daily-reminder",
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window" }).then((windows) => {
      if (windows.length > 0) return windows[0].focus();
      return self.clients.openWindow("/dashboard");
    })
  );
});
