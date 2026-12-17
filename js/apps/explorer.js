/* File Explorer: virtual file system stored in localStorage. */
WM.registerApp({
  id: "explorer", title: "File Explorer", icon: "explorer", width: 760, height: 500, singleton: true,

  defaultFS() {
    return {
      Documents: [
        { name: "welcome.txt", size: "1 KB", type: "Text", content: "Welcome to Windows Mobi!\n\nYour files are saved in this browser." },
        { name: "ideas.txt", size: "1 KB", type: "Text", content: "Project ideas:\n- Build an OS in the browser\n- Learn JavaScript deeply" }
      ],
      Pictures: [
        { name: "wallpaper.png", size: "2.4 MB", type: "Image" },
        { name: "sketch.png", size: "860 KB", type: "Image" }
      ],
      Music: [
        { name: "ambient.mp3", size: "4.1 MB", type: "Audio" },
        { name: "lofi.mp3", size: "3.6 MB", type: "Audio" }
      ],
      Downloads: [
        { name: "report.pdf", size: "512 KB", type: "PDF" }
      ]
    };
  },

  getFS() { return WM.store.get("fs", null) || (this._fs = this.defaultFS()); },

  render(body, el) {
    const fs = this.getFS();
    body.innerHTML = '<div class="app explorer">' +
      '<nav class="explorer-side" aria-label="Folders"></nav>' +
      '<div class="app-toolbar">' +
        '<input type="search" class="fe-search" placeholder="Search files" aria-label="Search files">' +
        '<button class="btn fe-new">New text file</button>' +
      "</div>" +
      '<div class="file-grid" role="list"></div>' +
      "</div>";

    const side = body.querySelector(".explorer-side");
    const grid = body.querySelector(".file-grid");
    let current = "Documents";

    const renderSide = () => {
      side.innerHTML = Object.keys(fs).map(k =>
        '<button data-folder="' + WM.esc(k) + '" class="' + (k === current ? "active" : "") + '">' + WM.esc(k) + "</button>"
      ).join("");
      side.querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
        current = b.dataset.folder; renderSide(); renderGrid();
      }));
    };

    const renderGrid = (filter = "") => {
      const files = fs[current].filter(f => f.name.toLowerCase().includes(filter));
      if (!files.length) { grid.innerHTML = '<p class="empty-state">This folder is empty.</p>'; return; }
      grid.innerHTML = files.map((f, i) =>
        '<button class="file-item" role="listitem" data-i="' + i + '">' +
          icon(f.type === "Text" ? "file" : "folder", 22) +
          '<span class="file-name">' + WM.esc(f.name) + "</span>" +
          '<span class="file-meta">' + WM.esc(f.type) + " · " + WM.esc(f.size) + "</span>" +
        "</button>"
      ).join("");
      grid.querySelectorAll(".file-item").forEach(btn => btn.addEventListener("click", () => {
        const f = files[+btn.dataset.i];
        if (f.type === "Text") {
          WM.apps.notepad.openWith = f.content || "";
          WM.apps.notepad.openWithName = f.name;
          WM.store.set("fs", fs);
          WM.openApp("notepad");
        } else {
          WM.toast("Preview is not available for this file type yet.");
        }
      }));
    };

    body.querySelector(".fe-search").addEventListener("input", e => renderGrid(e.target.value.trim().toLowerCase()));
    body.querySelector(".fe-new").addEventListener("click", () => {
      const name = "note-" + (fs.Documents.length + 1) + ".txt";
      fs.Documents.push({ name, size: "1 KB", type: "Text", content: "" });
      WM.store.set("fs", fs);
      current = "Documents"; renderSide(); renderGrid();
      WM.toast("Created " + name + " in Documents");
    });

    this._save = () => WM.store.set("fs", fs);
    renderSide(); renderGrid();
  },

  onClose() { if (this._save) this._save(); }
});