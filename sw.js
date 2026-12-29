self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "Call coming up", {
    body: d.body || "",
    tag: "paf-call",
    renotify: true,
    data: { url: d.url || self.registration.scope },
  }));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const scope = self.registration.scope;
  const token = (u) => new URL(u, scope).searchParams.get("t");
  const t = token((e.notification.data && e.notification.data.url) || scope);
  const url = t ? scope + "?t=" + encodeURIComponent(t) : scope;
  e.waitUntil((async () => {
    const open = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of open) {
      const theirs = token(c.url);
      if (!c.url.startsWith(scope) || (t && theirs && theirs !== t)) continue;
      if ("focus" in c) { await c.focus(); return; }
    }
    await self.clients.openWindow(url);
  })());
});
