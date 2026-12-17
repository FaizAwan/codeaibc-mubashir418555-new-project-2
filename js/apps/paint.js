/* Paint: canvas drawing with colors, brush sizes, clear and save. */
WM.registerApp({
  id: "paint", title: "Paint", icon: "paint", width: 720, height: 520, singleton: true,

  render(body, el) {
    const colors = ["#1b2233", "#e8544f", "#f0b64c", "#1f8f4e", "#2f6fdb", "#8e4fd0", "#ffffff"];
    body.innerHTML = '<div class="app">' +
      '<div class="app-toolbar">' +
        '<span style="font-size:12px;color:var(--text-muted)">Color</span>' +
        colors.map((c, i) => '<button class="color-dot' + (i === 0 ? " active" : "") + '" data-c="' + c + '" style="background:' + c + ';border:1px solid var(--border)" aria-label="Color ' + c + '"></button>').join("") +
        '<select class="pt-size" aria-label="Brush size"><option>3</option><option selected>6</option><option>12</option><option>20</option></select>' +
        '<button class="btn pt-clear">Clear</button>' +
        '<button class="btn primary pt-save">Save as file</button>' +
      "</div>" +
      '<div class="paint-canvas-wrap"><canvas class="pt-canvas" aria-label="Drawing canvas"></canvas></div>' +
      "</div>";

    const wrap = body.querySelector(".paint-canvas-wrap");
    const canvas = body.querySelector(".pt-canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = 900; canvas.height = 560;
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = "round"; ctx.lineJoin = "round";

    let drawing = false, color = colors[0], size = 6;
    const pos = e => {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * canvas.width / r.width, y: (e.clientY - r.top) * canvas.height / r.height };
    };
    canvas.addEventListener("pointerdown", e => {
      drawing = true;
      const p = pos(e);
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + 0.1, p.y);
      ctx.strokeStyle = color; ctx.lineWidth = size; ctx.stroke();
    });
    canvas.addEventListener("pointermove", e => {
      if (!drawing) return;
      const p = pos(e);
      ctx.lineTo(p.x, p.y); ctx.stroke();
    });
    window.addEventListener("pointerup", () => { drawing = false; });

    body.querySelectorAll(".color-dot").forEach(b => b.addEventListener("click", () => {
      body.querySelectorAll(".color-dot").forEach(x => x.classList.remove("active"));
      b.classList.add("active"); color = b.dataset.c;
    }));
    body.querySelector(".pt-size").addEventListener("change", e => { size = +e.target.value; });
    body.querySelector(".pt-clear").addEventListener("click", () => {
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    });
    body.querySelector(".pt-save").addEventListener("click", () => {
      const fs = WM.apps.explorer.getFS();
      fs.Pictures.push({ name: "drawing-" + (fs.Pictures.length + 1) + ".png", size: "—", type: "Image" });
      WM.store.set("fs", fs);
      WM.toast("Saved to Pictures (demo save)");
    });
  }
});