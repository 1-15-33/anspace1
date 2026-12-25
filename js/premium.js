export function initPremium({ showToast }) {
  document.querySelectorAll('[data-plan]').forEach(btn => {
    btn.addEventListener('click', () => {
      const plan = btn.dataset.plan;
      const blacklist = JSON.parse(localStorage.getItem('anspace_blacklist') || '[]');
      if (blacklist.length > 0) {
        showToast('Ты в ЧС — покупка тарифа не разблокирует');
        return;
      }
      showToast(`Тариф «${plan}» скоро будет доступен — премиум в разработке`);
    });
  });
}