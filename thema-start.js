// Läuft vor dem ersten Zeichnen, damit ein dunkles Theme nicht hell aufblitzt.
try { document.documentElement.dataset.thema = localStorage.getItem('thema') || 'standard'; } catch { document.documentElement.dataset.thema = 'standard'; }
