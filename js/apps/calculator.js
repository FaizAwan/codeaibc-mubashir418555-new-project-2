/* Calculator: keyboard-friendly standard calculator. */
WM.registerApp({
  id: "calculator", title: "Calculator", icon: "calculator", width: 340, height: 480, singleton: true,

  render(body, el) {
    const keys = ["C", "±", "%", "÷", "7", "8", "9", "×", "4", "5", "6", "−", "1", "2", "3", "+", "0", ".", "⌫", "="];
    body.innerHTML = '<div class="app calc">' +
      '<div class="calc-display"><div class="calc-expr" aria-live="polite"></div>' +
      '<div class="calc-result" role="status">0</div></div>' +
      '<div class="calc-keys">' +
        keys.map(k => {
          const cls = ["÷", "×", "−", "+", "%", "±"].includes(k) ? "op" : (k === "=" ? "eq" : "");
          return '<button class="' + cls + '" data-k="' + k + '">' + k + "</button>";
        }).join("") +
      "</div></div>";

    const resultEl = body.querySelector(".calc-result");
    const exprEl = body.querySelector(".calc-expr");
    let cur = "0", prev = null, op = null, fresh = false;

    const compute = (a, b, o) => {
      a = parseFloat(a); b = parseFloat(b);
      if (o === "+") return a + b;
      if (o === "−") return a - b;
      if (o === "×") return a * b;
      if (o === "÷") return b === 0 ? "Error" : a / b;
      return b;
    };
    const fmt = n => {
      if (n === "Error") return n;
      const s = String(Math.round(n * 1e10) / 1e10);
      return s.length > 14 ? n.toExponential(6) : s;
    };
    const show = () => { resultEl.textContent = cur; exprEl.textContent = prev !== null && op ? prev + " " + op : ""; };

    const press = k => {
      if (/[0-9]/.test(k)) { cur = (cur === "0" || fresh) ? k : cur + k; fresh = false; }
      else if (k === ".") { if (fresh) { cur = "0."; fresh = false; } else if (!cur.includes(".")) cur += "."; }
      else if (k === "C") { cur = "0"; prev = null; op = null; }
      else if (k === "⌫") { cur = cur.length > 1 ? cur.slice(0, -1) : "0"; }
      else if (k === "±") { cur = cur.startsWith("-") ? cur.slice(1) : "-" + cur; }
      else if (k === "%") { cur = fmt(parseFloat(cur) / 100); }
      else if (["+", "−", "×", "÷"].includes(k)) {
        if (prev !== null && op && !fresh) { cur = fmt(compute(prev, cur, op)); }
        prev = cur; op = k; fresh = true;
      }
      else if (k === "=") {
        if (prev !== null && op) { cur = fmt(compute(prev, cur, op)); prev = null; op = null; fresh = true; }
      }
      show();
    };

    body.querySelectorAll(".calc-keys button").forEach(b => b.addEventListener("click", () => press(b.dataset.k)));
    el.addEventListener("keydown", e => {
      const map = { "/": "÷", "*": "×", "-": "−", "+": "+", "Enter": "=", "=": "=", "Backspace": "⌫", "Escape": "C", "%": "%" };
      if (/[0-9.]/.test(e.key) && e.key.length === 1) press(e.key);
      else if (map[e.key]) { e.preventDefault(); press(map[e.key]); }
    });
    el.tabIndex = -1;
    show();
  }
});