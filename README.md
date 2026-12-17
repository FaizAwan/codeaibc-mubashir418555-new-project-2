# Windows Mobi

A Windows 11-style desktop environment that runs entirely in the browser.

## Features
- Desktop with app icons (single tap or double click to open)
- Taskbar with Start button, search, running-app indicators, and live clock
- Start menu with app grid, search, user info, and lock screen
- Draggable, resizable windows with minimize / maximize / close
- Apps: File Explorer, Notepad (autosave), Calculator (keyboard support), Paint, Calendar (events), Settings (wallpaper, accent color, taskbar theme, reset)

## Tech
Plain HTML, CSS, and JavaScript — no build step, no dependencies.

## Run
Open `index.html` in any modern browser. All data (notes, files, events, settings) is saved in this browser's localStorage and never leaves your machine.

## Notes
- Calculator also works with the keyboard (+, -, *, /, Enter, Backspace, Esc).
- Settings > Reset all data clears everything Windows Mobi stored.