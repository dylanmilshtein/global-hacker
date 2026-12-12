import pathlib
src = pathlib.Path(__file__).parent / 'src'
css = (src/'style.css').read_text()
js = '\n'.join((src/f).read_text() for f in ['data.js','engine.js','challenges.js','ui.js','start.js','terminal.js','browser.js','pages.js','main.js'])
html = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Global Hacker</title>
<meta name="claude:search" content="Global Hacker is a browser-based hacker simulation game set in an entirely fictional world. Players create an operator, choose a government cyber-intelligence or underground syndicate path, and play missions built from timed logic puzzles, a reactive terminal and an in-game darknet browser. Dark cyberpunk workstation look, like a hacker sim or cyber strategy game.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>{css}</style></head>
<body><div class="gridbg"></div><div class="scan"></div><div id="app"></div><div id="toasts"></div>
<script>
{js}
</script></body></html>'''
out = pathlib.Path(__file__).parent/'dist'; out.mkdir(exist_ok=True)
(out/'index.html').write_text(html)
print(len(html))
