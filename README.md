# Global Hacker

A browser-based hacker simulation game set in an entirely fictional world. Create an operator, pick the Good path (national cyber intelligence) or the Evil path (underground syndicate), and play missions built from timed logic puzzles, a reactive terminal and an in-game darknet browser.

Everything in the game is fiction: countries, companies, crews, networks and money exist only inside the simulation. Nothing connects to real systems.

## Play
Open `index.html` in any modern browser (or the GitHub Pages link if enabled). Saves are stored in the browser's localStorage (3 slots, autosave daily); use Settings → Export to back up a save code.

## Build
Source is in `src/` (data, engine, challenges, UI modules). `python3 build.py` bundles it into `dist/index.html`; copy that to `index.html` at the root for Pages.
