/* Window manager: create, focus, drag, resize, minimize, maximize, close. */
const wm = {
  z: 10,
  windows: [],
  findWindow(id) { return this.windows.find(w => w.dataset.app === id); },

  createWindow(app) {
    const el = document.createElement("section");
    el.className = "window";
    el.dataset.app = app.id;
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", app.title);

    const maxW = Math.min(window.innerWidth - 24, app.width || 720);
    const maxH = Math.min(window.innerHeight - 80, app.height || 480);
    const offset = this.windows.length * 26;
    el.style.width = maxW + "px";
    el.style.height = maxH + "px";
    el.style.left = Math.max(8, (window.innerWidth - maxW) / 2 + offset - 40) + "px";
    el.style.top = Math.max(8, (window.innerHeight - 56 - maxH) / 2 + offset - 30) + "px";

    el.innerHTML =
      '<header class="titlebar">' +
        '<span class="win-icon">' + icon(app.icon, 16) + "</span>" +
        '<span class="win-title">' + WM.esc(app.title) + "</span>" +
        '<div class="win-controls">' +
          '<button class="win-min" aria-label="Minimize"><svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2"><path d="M5 12h14"/></svg></button>' +
          '<button class="win-max" aria-label="Maximize"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="6" width="12" height="12" rx="1"/></svg></button>' +
          '<button class="win-close" aria-label="Close"><svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        "</div>" +
      "</header>" +
      '<div class="win-body"></div>' +
      '<div class="resize-handle" aria-hidden="true"></div>';

    document.getElementById("windows").appendChild(el);
    const body = el.querySelector(".win-body");
    try { app.render(body, el); }
    catch (err) { body.innerHTML = '<p class="empty-state">This app could not start.</p>'; console.error(err); }

    el.querySelector(".win-close").addEventListener("click", () => this.close(el));
    el.querySelector(".win-min").addEventListener("click", () => this.minimize(el));
    el.querySelector(".win-max").addEventListener("click", () => this.toggleMax(el));
    el.querySelector(".titlebar").addEventListener("dblclick", () => this.toggleMax(el));
    this.makeDraggable(el);
    this.makeResizable(el);
    this.windows.push(el);
    this.focus(el);
    desktop.renderTaskbar();
    return el;
  },

  focus(el) {
    this.windows.forEach(w => w.classList.remove("focused"));
    el.classList.add("focused");
    el.style.zIndex = ++this.z;
  },

  close(el) {
    const app = WM.apps[el.dataset.app];
    if (app && app.onClose) app.onClose(el);
    el.remove();
    this.windows = this.windows.filter(w => w !== el);
    desktop.renderTaskbar();
  },

  minimize(el) { el.classList.add("minimized"); desktop.renderTaskbar(); },

  restore(el) { el.classList.remove("minimized"); this.focus(el); desktop.renderTaskbar(); },

  toggleMax(el) {
    if (el.classList.contains("maximized")) {
      el.classList.remove("maximized");
      Object.assign(el.style, el._restore);
    } else {
      el._restore = { left: el.style.left, top: el.style.top, width: el.style.width, height: el.style.height };
      el.classList.add("maximized");
      Object.assign(el.style, { left: "0px", top: "0px", width: "100%", height: "100%" });
    }
  },

  makeDraggable(el) {
    const bar = el.querySelector(".titlebar");
    let sx, sy, ox, oy, dragging = false;
    const down = (x, y) => {
      if (e_target_button) return;
      if (el.classList.contains("maximized")) return;
      dragging = true; sx = x; sy = y; ox = el.offsetLeft; oy = el.offsetTop;
      this.focus(el);
    };
    const barBtn = e => e.target.closest("button");
    bar.addEventListener("pointerdown", e => { if (!barBtn(e)) down(e.clientX, e.clientY); });
    window.addEventListener("pointermove", e => {
      if (!dragging) return;
      const maxX = window.innerWidth - 60, maxY = window.innerHeight - 56 - 40;
      el.style.left = Math.min(Math.max(-el.offsetWidth + 80, ox + e.clientX - sx), maxX) + "px";
      el.style.top = Math.min(Math.max(0, oy + e.clientY - sy), maxY) + "px";
    });
    window.addEventListener("pointerup", () => { dragging = false; });
  },

  makeResizable(el) {
    const handle = el.querySelector(".resize-handle");
    let sx, sy, sw, sh, resizing = false;
    handle.addEventListener("pointerdown", e => {
      resizing = true; sx = e.clientX; sy = e.clientY;
      sw = el.offsetWidth; sh = el.offsetHeight;
      e.preventDefault();
    });
    window.addEventListener("pointermove", e => {
      if (!resizing) return;
      el.style.width = Math.max(280, sw + e.clientX - sx) + "px";
      el.style.height = Math.max(200, sh + e.clientY - sy) + "px";
    });
    window.addEventListener("pointerup", () => { resizing = false; });
  }
};

/* Guard used by makeDraggable to skip clicks on window control buttons. */
let e_target_button = false;
document.addEventListener("pointerdown", e => { e_target_button = !!e.target.closest(".win-controls button"); }, true);