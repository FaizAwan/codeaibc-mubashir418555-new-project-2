/* Settings: wallpaper, accent color, dark taskbar toggle, reset. */
WM.registerApp({
  id: "settings", title: "Settings", icon: "settings", width: 620, height: 540, singleton: true,

  wallpapers: [
    { id: "aurora", name: "Aurora", css: "radial-gradient(1200px 700px at 78% 18%, rgba(96,168,255,.5), transparent 60%), radial-gradient(900px 600px at 15% 80%, rgba(56,96,178,.55), transparent 60%), linear-gradient(160deg,#16233f,#0d1830 55%,#0a1426)" },
    { id: "sunset", name: "Sunset", css: "radial-gradient(1000px 600px at 70% 25%, rgba(255,150,90,.55), transparent 60%), radial-gradient(800px 500px at 20% 75%, rgba(200,70,110,.5), transparent 60%), linear-gradient(160deg,#3a1f33,#241426 60%,#150d1c)" },
    { id: "forest", name: "Forest", css: "radial-gradient(1000px 600px at 25% 20%, rgba(90,190,130,.45), transparent 60%), radial-gradient(800px 500px at 75% 80%, rgba(30,110,90,.55), transparent 60%), linear-gradient(160deg,#12291f,#0c1e18 60%,#081410)" }
  ],

  render(body, el) {
    const st = WM.store.get("settings", { wallpaper: "aurora", accent: "#2f6fdb", darkTaskbar: true });
    body.innerHTML = '<div class="app"><div class="settings">' +
      "<section><h3>Wallpaper</h3><div class='wallpaper-thumbs'>" +
        this.wallpapers.map(w => '<button class="wp-thumb' + (w.id === st.wallpaper ? " active" : "") + '" data-w="' + w.id + '" style="background:' + w.css.split("),")[0] + '),' + w.css.split("), ").pop() + '" aria-label="' + w.name + ' wallpaper"></button>').join("") +
      "</div></section>" +
      "<section><h3>Accent color</h3><div class='setting-row'><span>Used for buttons and highlights</span>" +
        '<input type="color" class="st-accent" value="' + WM.esc(st.accent) + '" aria-label="Accent color"></div></section>' +
      "<section><h3>Taskbar</h3><div class='setting-row'><span>Dark taskbar</span>" +
        '<label class="switch"><input type="checkbox" class="st-dark"' + (st.darkTaskbar ? " checked" : "") + '><span></span></label></div></section>' +
      "<section><h3>About</h3><div class='setting-row'><span>Windows Mobi — a desktop that runs in your browser. Data is stored locally in this browser only.</span></div>" +
      '<div class="setting-row"><button class="btn st-reset">Reset all data</button></div></section>' +
      "</div></div>";

    body.querySelectorAll(".wp-thumb").forEach(b => b.addEventListener("click", () => {
      st.wallpaper = b.dataset.w;
      WM.store.set("settings", st);
      desktop.applySettings();
      body.querySelectorAll(".wp-thumb").forEach(x => x.classList.remove("active"));
      b.classList.add("active");
      WM.toast("Wallpaper changed");
    }));
    body.querySelector(".st-accent").addEventListener("input", e => {
      st.accent = e.target.value;
      WM.store.set("settings", st);
      desktop.applySettings();
    });
    body.querySelector(".st-dark").addEventListener("change", e => {
      st.darkTaskbar = e.target.checked;
      WM.store.set("settings", st);
      desktop.applySettings();
    });
    body.querySelector(".st-reset").addEventListener("click", () => {
      if (!confirm("Delete all Windows Mobi data saved in this browser?")) return;
      Object.keys(localStorage).filter(k => k.startsWith("wmobi:")).forEach(k => localStorage.removeItem(k));
      location.reload();
    });
  }
});