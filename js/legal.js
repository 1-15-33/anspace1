// Просто подсвечивает активный пункт в навигации на юридических страницах.
export function initLegal() {
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('a[data-legal]').forEach(a => {
    if (a.getAttribute('href') === path) a.classList.add('active');
  });
}