/* Entry point: boot the desktop. */
document.addEventListener("DOMContentLoaded", () => {
  desktop.init();
  /* Open File Explorer on first boot so the desktop feels alive. */
  if (!WM.store.get("booted", false)) {
    WM.store.set("booted", true);
    WM.openApp("explorer");
  }
});