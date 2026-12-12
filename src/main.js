// ===== GLOBAL HACKER :: boot =====
Pages.browser = el => Browser.page(el);
Pages.terminal = el => Term.page(el);
window.addEventListener('beforeunload', () => { if (S) SaveManager.save(S.slot, true); });
document.addEventListener('visibilitychange', () => { if (document.hidden && S) SaveManager.save(S.slot, true); });
window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (S && Pages[h] && h !== UI.page && $('#nav')) UI.go(h); });
Start.boot();
