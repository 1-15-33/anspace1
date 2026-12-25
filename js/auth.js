import { state } from './state.js';

export function initAuth({ authBtn, modal, closeModal, submitAuth, emailInput, passwordInput, onLogin, onLogout, showToast }) {
  if (!authBtn || !modal) {
    console.error('auth: нет элементов');
    return;
  }

  authBtn.addEventListener('click', () => {
    if (state.user) {
      state.user = null;
      authBtn.textContent = 'Войти';
      if (onLogout) onLogout();
      showToast('Ты вышел');
      return;
    }
    modal.classList.add('show');
  });

  if (closeModal) closeModal.addEventListener('click', () => modal.classList.remove('show'));

  if (submitAuth) submitAuth.addEventListener('click', () => {
    const email = emailInput ? emailInput.value.trim() : '';
    const pass = passwordInput ? passwordInput.value.trim() : '';
    if (!email.includes('@') || pass.length < 4) {
      showToast('Введи корректный email и пароль (4+ символа)');
      return;
    }
    state.user = { email, name: email.split('@')[0] };
    authBtn.textContent = 'Выйти';
    modal.classList.remove('show');
    if (emailInput) emailInput.value = '';
    if (passwordInput) passwordInput.value = '';
    showToast('Добро пожаловать в AnSpace!');
    if (onLogin) onLogin();
  });
}