/* Windows Mobi - shared data: app registry, storage helpers, toast. */
const WM = {
  apps: {},
  registerApp(app) { WM.apps[app.id] = app; },
  openApp(id) {
    const app = WM.apps[id];
    if (!app) return;
    if (app.singleton && wm.findWindow(id)) {
      const w = wm.findWindow(id);
      wm.restore(w);
      wm.focus(w);
      return;
    }
    wm.createWindow(app);
  },
  store: {
    get(key, fallback) {
      try { const v = localStorage.getItem("wmobi:" + key); return v === null ? fallback : JSON.parse(v); }
      catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem("wmobi:" + key, JSON.stringify(value)); } catch { /* storage full or blocked */ }
    }
  },
  toast(msg, ms = 2600) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(t._timer);
    t._timer = setTimeout(() => { t.hidden = true; }, ms);
  },
  esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
};

/* Icon library: small inline SVG factory so all icons share one style. */
function icon(name, size = 32) {
  const paths = {
    explorer: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" fill="#f0b64c"/><path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8z" fill="#ffd77a"/>',
    notepad: '<rect x="5" y="3" width="14" height="18" rx="2" fill="#3d8bfd"/><rect x="5" y="3" width="14" height="18" rx="2" fill="#fff" opacity=".2"/><path d="M8 8h8M8 12h8M8 16h5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
    calculator: '<rect x="4" y="3" width="16" height="18" rx="2" fill="#2f6fdb"/><rect x="7" y="6" width="10" height="4" rx="1" fill="#fff"/><circle cx="8.5" cy="14" r="1.3" fill="#fff"/><circle cx="12" cy="14" r="1.3" fill="#fff"/><circle cx="15.5" cy="14" r="1.3" fill="#fff"/><circle cx="8.5" cy="17.5" r="1.3" fill="#fff"/><circle cx="12" cy="17.5" r="1.3" fill="#fff"/><circle cx="15.5" cy="17.5" r="1.3" fill="#fff"/>',
    paint: '<path d="M12 3a9 9 0 0 0 0 18c1.5 0 2-1 1.4-2.2-.7-1.4.2-2.8 1.8-2.8H17a4 4 0 0 0 4-4c0-5-4-9-9-9z" fill="#e8544f"/><circle cx="8.5" cy="9" r="1.4" fill="#ffd77a"/><circle cx="12" cy="7" r="1.4" fill="#7ddc6e"/><circle cx="15.5" cy="9" r="1.4" fill="#5aa9f5"/><circle cx="8" cy="13.5" r="1.4" fill="#c88bf0"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2" fill="#fff"/><rect x="3" y="5" width="18" height="16" rx="2" fill="none" stroke="#2f6fdb" stroke-width="1.6"/><path d="M3 10h18" stroke="#2f6fdb" stroke-width="1.6"/><rect x="6" y="3" width="2.4" height="4" rx="1.2" fill="#2f6fdb"/><rect x="15.6" y="3" width="2.4" height="4" rx="1.2" fill="#2f6fdb"/><rect x="7" y="13" width="3" height="3" rx=".8" fill="#e8544f"/>',
    settings: '<circle cx="12" cy="12" r="3.2" fill="none" stroke="#5b6478" stroke-width="1.8"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1" stroke="#5b6478" stroke-width="1.8" stroke-linecap="round"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" fill="#f0b64c"/>',
    file: '<path d="M6 3h8l4 4v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" fill="#8fa3c2"/><path d="M14 3l4 4h-4z" fill="#c6d2e4"/>'
  };
  return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" aria-hidden="true">' + (paths[name] || paths.file) + "</svg>";
}