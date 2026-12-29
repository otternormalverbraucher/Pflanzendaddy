// Läuft vor dem ersten Zeichnen, damit ein dunkles Theme nicht hell aufblitzt.
try {
  document.documentElement.dataset.thema = localStorage.getItem('thema') || 'standard';
  (localStorage.getItem('maske') || '').split(' ').forEach((f, i) => /^#[0-9a-f]{6}$/.test(f) && document.documentElement.style.setProperty(`--maske${['', '-held', '-hell', '-blass'][i]}`, f));
} catch { document.documentElement.dataset.thema = 'standard'; }
