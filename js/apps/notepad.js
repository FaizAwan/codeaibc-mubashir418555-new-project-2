/* Notepad: autosaving text editor. */
WM.registerApp({
  id: "notepad", title: "Notepad", icon: "notepad", width: 620, height: 460,

  render(body, el) {
    const initial = this.openWith !== undefined ? this.openWith : WM.store.get("note", "");
    const name = this.openWithName || null;
    this.openWith = undefined; this.openWithName = undefined;

    body.innerHTML = '<div class="app">' +
      '<div class="app-toolbar">' +
        '<input class="np-name" type="text" placeholder="Untitled" aria-label="File name" value="' + WM.esc(name || "") + '" style="width:160px">' +
        '<button class="btn np-save">Save</button>' +
        '<span class="np-status" style="font-size:12px;color:var(--text-muted)">Autosave on</span>' +
      "</div>" +
      '<textarea class="notepad-area" spellcheck="false" aria-label="Text editor"></textarea>' +
      "</div>";

    const area = body.querySelector(".notepad-area");
    const status = body.querySelector(".np-status");
    area.value = initial;

    let timer;
    const save = (silent) => {
      WM.store.set("note", area.value);
      const fs = WM.apps.explorer.getFS();
      const nm = body.querySelector(".np-name").value.trim() || "Untitled";
      let f = fs.Documents.find(x => x.name === nm);
      if (!f) { f = { name: nm, size: "1 KB", type: "Text", content: "" }; fs.Documents.push(f); }
      f.content = area.value;
      WM.store.set("fs", fs);
      status.textContent = "Saved";
      if (!silent) WM.toast("Saved to Documents");
    };

    area.addEventListener("input", () => {
      status.textContent = "Editing…";
      clearTimeout(timer);
      timer = setTimeout(() => save(true), 900);
    });
    body.querySelector(".np-save").addEventListener("click", () => save(false));
  }
});