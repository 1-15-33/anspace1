import { state } from './state.js';
import { moderate, escapeHtml } from './moderator.js';
import { sendWS } from './ws.js';

function fileToDataUrl(file) {
  return new Promise(resolve => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.readAsDataURL(file);
  });
}

export function initFeed({ postInput, postBtn, counter, feed, showToast }) {
  if (!postInput || !postBtn || !feed) {
    console.error('feed: нет элементов');
    return { render() {}, updateButton() {} };
  }

  let pendingImage = null;

  const attachBtn = document.createElement('button');
  attachBtn.textContent = '🖼';
  attachBtn.title = 'Прикрепить изображение';
  attachBtn.style.cssText = 'background:none;border:1px solid var(--border);border-radius:8px;color:var(--neon1);padding:6px 10px;cursor:pointer;font-size:15px';
  const attachInput = document.createElement('input');
  attachInput.type = 'file';
  attachInput.accept = 'image/*';
  attachInput.hidden = true;

  const footer = postBtn.parentElement;
  if (footer) {
    footer.insertBefore(attachBtn, postBtn);
    footer.insertBefore(attachInput, postBtn);
  }

  attachBtn.addEventListener('click', () => attachInput.click());
  attachInput.addEventListener('change', async () => {
    if (!attachInput.files[0]) return;
    pendingImage = await fileToDataUrl(attachInput.files[0]);
    attachBtn.textContent = '✅';
    attachBtn.title = 'Изображение прикреплено';
  });

  function updateButton() {
    const len = postInput.value.length;
    if (counter) counter.textContent = `${len} / 500`;
    postBtn.disabled = len === 0 || !state.user;
  }

  function render() {
    if (state.posts.length === 0) {
      feed.innerHTML = '<div class="empty">Пока нет постов. Будь первым! ✨</div>';
      return;
    }
    feed.innerHTML = state.posts.map(p => `
      <div class="post">
        <div class="post-header">
          <div class="avatar">${escapeHtml((p.author || 'A')[0].toUpperCase())}</div>
          <span class="author">${escapeHtml(p.author || 'Гость')}</span>
          <span class="time">${new Date(p.time).toLocaleString('ru-RU')}</span>
        </div>
        <div class="post-text">${escapeHtml(p.text)}</div>
        ${p.image ? `<img src="${p.image}" alt="post" style="max-width:100%;border-radius:12px;margin-top:10px;border:1px solid var(--border)">` : ''}
        <div class="post-actions"><span>❤️ ${p.likes || 0}</span><span>💬 0</span></div>
      </div>
    `).join('');
  }

  postInput.addEventListener('input', updateButton);

  postBtn.addEventListener('click', () => {
    const text = postInput.value.trim();
    if (!text) return;
    const check = moderate(text);
    if (!check.ok) { showToast('Сообщение содержит запрещённые слова'); return; }
    if (!state.user) { showToast('Сначала войди'); return; }

    const post = {
      id: Date.now() + Math.random(),
      author: state.user.name,
      text,
      image: pendingImage,
      time: Date.now(),
      likes: 0,
    };

    const sent = sendWS({ type: 'post', author: post.author, text: post.text, image: post.image });
    if (!sent) {
      // Если сервер не подключён — сохраняем локально
      state.posts.unshift(post);
      localStorage.setItem('anspace_posts', JSON.stringify(state.posts));
      render();
    }

    postInput.value = '';
    pendingImage = null;
    attachBtn.textContent = '🖼';
    attachInput.value = '';
    updateButton();
    showToast('Опубликовано ✨');
  });

  render();
  updateButton();
  return { render, updateButton };
}