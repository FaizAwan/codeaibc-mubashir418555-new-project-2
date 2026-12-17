/* Desktop shell: icons, taskbar, start menu, search, clock, lock screen. */
const desktop = {
  renderIcons() {
    const wrap = document.getElementById("icons");
    wrap.innerHTML = Object.values(WM.apps).map(a =>
      '<button class="icon" data-app="' + a.id + '" aria-label="Open ' + WM.esc(a.title) + '">' +
        icon(a.icon, 40) + '<span class="icon-label">' + WM.esc(a.title) + "</span></button>"
    ).join("");

    wrap.querySelectorAll(".icon").forEach(b => {
      b.addEventListener("dblclick", () => WM.openApp(b.dataset.app));

      /* single tap also opens (touch friendly) */
      let tapTimer = null;
      b.addEventListener("click", () => {
        clearTimeout(tapTimer);
        tapTimer = setTimeout(() => WM.openApp(b.dataset.app), 320);
      });
    });
  },

  renderTaskbar() {
    const wrap = document.getElementById("taskbarApps");
    const running = wm.windows;
    wrap.innerHTML = Object.values(WM.apps).map(a => {
      const win = running.find(w => w.dataset.app === a.id);
      return '<button class="task-app' + (win ? " running" : "") + '" data-app="' + a.id +
        '" title="' + WM.esc(a.title) + '" aria-label="' + WM.esc(a.title) + '">' +
        icon(a.icon, 24) + "</button>";
    }).join("");

    wrap.querySelectorAll(".task-app").forEach(b => {
      b.addEventListener("click", () => {
        const win = wm.findWindow(b.dataset.app);
        if (!win) { WM.openApp(b.dataset.app); return; }
        if (win.classList.contains("minimized")) wm.restore(win);
        else if (win.classList.contains("focused")) wm.minimize(win);
        else wm.focus(win);
      });
    });
  },

  renderStart(filter = "") {
    const wrap = document.getElementById("startApps");
    const apps = Object.values(WM.apps).filter(a => a.title.toLowerCase().includes(filter));
    wrap.innerHTML = apps.length
      ? apps.map(a =>
          '<button class="start-app" data-app="' + a.id + '">' +
            icon(a.icon, 32) + "<span>" + WM.esc(a.title) + "</span></button>"
        ).join("")
      : '<p class="search-empty">No apps found.</p>';

    wrap.querySelectorAll(".start-app").forEach(b => {
      b.addEventListener("click", () => {
        WM.openApp(b.dataset.app);
        desktop.toggleStart(false);
      });
    });
  },

  toggleStart(force) {
    const menu = document.getElementById("startMenu");
    const btn = document.getElementById("startBtn");
    const show = force !== undefined ? force : menu.hidden;
    menu.hidden = !show;
    btn.setAttribute("aria-expanded", String(show));
    document.getElementById("searchPanel").hidden = true;
    if (show) {
      this.renderStart();
      const inp = document.getElementById("startSearchInput");
      inp.value = "";
      inp.focus();
    }
  },

  toggleSearch(force) {
    const panel = document.getElementById("searchPanel");
    const show = force !== undefined ? force : panel.hidden;
    panel.hidden = !show;
    document.getElementById("startMenu").hidden = true;
    document.getElementById("startBtn").setAttribute("aria-expanded", "false");
    if (show) {
      const inp = document.getElementById("searchInput");
      inp.value = "";
      this.renderSearch("");
      inp.focus();
    }
  },

  renderSearch(q) {
    const wrap = document.getElementById("searchResults");
    const ql = q.trim().toLowerCase();
    const apps = Object.values(WM.apps).filter(a =>
      a.title.toLowerCase().includes(ql) || a.id.includes(ql)
    );
    wrap.innerHTML = apps.length
      ? apps.map(a =>
          '<button class="search-result" data-app="' + a.id + '">' +
            icon(a.icon, 20) + "<span>" + WM.esc(a.title) + "</span></button>"
        ).join("")
      : '<p class="search-empty">Nothing matches your search.</p>';

    wrap.querySelectorAll(".search-result").forEach(b => {
      b.addEventListener("click", () => {
        WM.openApp(b.dataset.app);
        desktop.toggleSearch(false);
      });
    });
  },

  applySettings() {
    const st = WM.store.get("settings", { wallpaper: "aurora", accent: "#2f6fdb", darkTaskbar: true });
    const wp = WM.apps.settings.wallpapers.find(w => w.id === st.wallpaper) || WM.apps.settings.wallpapers[0];
    document.getElementById("desktop").style.background = wp.css;
    document.documentElement.style.setProperty("--accent", st.accent);
    const bar = document.getElementById("taskbar");
    bar.style.background = st.darkTaskbar ? "var(--surface-dark)" : "rgba(243,246,251,.9)";
    bar.style.color = st.darkTaskbar ? "var(--text-on-dark)" : "var(--text)";
  },

  startClock() {
    const update = () => {
      const now = new Date();
      const t = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
      const d = now.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
      document.getElementById("clockTime").textContent = t;
      document.getElementById("clockDate").textContent = d;
      document.getElementById("lockTime").textContent = t;
      document.getElementById("lockDate").textContent = d;
    };
    update();
    setInterval(update, 15000);
  },

  init() {
    this.renderIcons();
    this.renderTaskbar();
    this.applySettings();
    this.startClock();

    document.getElementById("startBtn").addEventListener("click", () => this.toggleStart());
    document.getElementById("searchBtn").addEventListener("click", () => this.toggleSearch());
    document.getElementById("startSearchInput").addEventListener("input", e =>
      this.renderStart(e.target.value.trim().toLowerCase()));
    document.getElementById("searchInput").addEventListener("input", e =>
      this.renderSearch(e.target.value));

    /* click outside closes overlays */
    document.addEventListener("pointerdown", e => {
      if (!e.target.closest("#startMenu, #startBtn")) this.toggleStart(false);
      if (!e.target.closest("#searchPanel, #searchBtn")) this.toggleSearch(false);
    });

    /* lock screen */
    document.getElementById("startPower").addEventListener("click", () => {
      this.toggleStart(false);
      document.getElementById("lockScreen").hidden = false;
    });
    document.getElementById("unlockBtn").addEventListener("click", () => {
      document.getElementById("lockScreen").hidden = true;
    });

    /* keep windows inside the viewport on resize */
    window.addEventListener("resize", () => {
      wm.windows.forEach(w => {
        if (w.classList.contains("maximized")) return;
        w.style.left = Math.min(w.offsetLeft, Math.max(0, window.innerWidth - 80)) + "px";
        w.style.top = Math.min(w.offsetTop, Math.max(0, window.innerHeight - 96)) + "px";
      });
    });
  }
};