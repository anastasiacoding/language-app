declare const __APP_VERSION__: string;

/**
 * Safari keeps serving the offline copy of the app long after a new version is published.
 * On start and when the app comes back to the foreground, compare with the published version
 * and, if it changed, drop the offline copy and reload once.
 */
export function watchForUpdates() {
  const check = async () => {
    try {
      const r = await fetch(import.meta.env.BASE_URL + "version.json?t=" + Date.now(), { cache: "no-store" });
      if (!r.ok) return;
      const { v } = await r.json();
      if (!v || v === __APP_VERSION__) return;
      if (sessionStorage.getItem("fl-updated-to") === v) return; // already tried this one
      sessionStorage.setItem("fl-updated-to", v);
      const regs = (await navigator.serviceWorker?.getRegistrations()) ?? [];
      await Promise.all(regs.map((reg) => reg.unregister()));
      const keys = (await caches?.keys()) ?? [];
      await Promise.all(keys.map((k) => caches.delete(k)));
      location.reload();
    } catch {
      /* offline: keep the current version */
    }
  };
  check();
  document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && check());
}
