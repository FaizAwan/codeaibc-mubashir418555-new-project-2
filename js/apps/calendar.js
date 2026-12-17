/* Calendar: month view with events saved in localStorage. */
WM.registerApp({
  id: "calendar", title: "Calendar", icon: "calendar", width: 640, height: 560, singleton: true,

  render(body, el) {
    let view = new Date();
    view.setDate(1);

    body.innerHTML = '<div class="app">' +
      '<div class="cal-head">' +
        '<button class="btn cal-prev" aria-label="Previous month">‹</button>' +
        '<h3 class="cal-title"></h3>' +
        '<button class="btn cal-next" aria-label="Next month">›</button>' +
      "</div>" +
      '<div class="cal-grid"></div>' +
      '<div class="app-toolbar" style="border-top:1px solid var(--border)">' +
        '<input class="ev-text" type="text" placeholder="Add an event for the selected day" aria-label="Event title" style="flex:1">' +
        '<button class="btn primary ev-add">Add</button>' +
      "</div>" +
      '<div class="event-list"></div>' +
      "</div>";

    const grid = body.querySelector(".cal-grid");
    const list = body.querySelector(".event-list");
    const title = body.querySelector(".cal-title");
    const today = new Date();
    let selected = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const key = d => d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
    const events = () => WM.store.get("events", {});
    const dows = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    const renderList = () => {
      const evs = events()[key(selected)] || [];
      list.innerHTML = evs.length
        ? evs.map((t, i) => '<div class="event-item"><span>' + WM.esc(t) + '</span><button class="ev-del" data-i="' + i + '">Remove</button></div>').join("")
        : '<p class="empty-state">No events on this day.</p>';
      list.querySelectorAll(".ev-del").forEach(b => b.addEventListener("click", () => {
        const all = events();
        all[key(selected)].splice(+b.dataset.i, 1);
        WM.store.set("events", all); renderList(); renderGrid();
      }));
    };

    const renderGrid = () => {
      const evs = events();
      const y = view.getFullYear(), m = view.getMonth();
      title.textContent = view.toLocaleDateString("en-US", { month: "long", year: "numeric" });
      const first = new Date(y, m, 1).getDay();
      const days = new Date(y, m + 1, 0).getDate();
      const prevDays = new Date(y, m, 0).getDate();
      let html = dows.map(d => '<div class="cal-dow">' + d + "</div>").join("");
      for (let i = first - 1; i >= 0; i--) html += '<div class="cal-day other">' + (prevDays - i) + "</div>";
      for (let d = 1; d <= days; d++) {
        const dt = new Date(y, m, d);
        const isToday = key(dt) === key(today);
        const has = (evs[key(dt)] || []).length > 0;
        const sel = key(dt) === key(selected);
        html += '<button class="cal-day' + (isToday ? " today" : "") + '" style="' + (sel && !isToday ? "background:rgba(47,111,219,.18);font-weight:600" : "") + '" data-d="' + d + '">' + d + (has ? '<span class="dot"></span>' : "") + "</button>";
      }
      const rest = (7 - ((first + days) % 7)) % 7;
      for (let i = 1; i <= rest; i++) html += '<div class="cal-day other">' + i + "</div>";
      grid.innerHTML = html;
      grid.querySelectorAll(".cal-day[data-d]").forEach(b => b.addEventListener("click", () => {
        selected = new Date(y, m, +b.dataset.d);
        renderGrid(); renderList();
      }));
    };

    body.querySelector(".cal-prev").addEventListener("click", () => { view.setMonth(view.getMonth() - 1); renderGrid(); });
    body.querySelector(".cal-next").addEventListener("click", () => { view.setMonth(view.getMonth() + 1); renderGrid(); });
    body.querySelector(".ev-add").addEventListener("click", () => {
      const input = body.querySelector(".ev-text");
      const t = input.value.trim();
      if (!t) { WM.toast("Type an event title first."); return; }
      const all = events();
      (all[key(selected)] = all[key(selected)] || []).push(t);
      WM.store.set("events", all);
      input.value = "";
      renderGrid(); renderList();
    });

    renderGrid(); renderList();
  }
});