import { escapeHtml } from './moderator.js';

const KEY = 'anspace_videos';

// Начальные видео из папки assets/videos/
// Впиши сюда свои файлы — они появятся сразу
const DEFAULT_VIDEOS = [
  // { title: 'Моё видео 1', url: 'assets/videos/video1.mp4' },
  // { title: 'Моё видео 2', url: 'assets/videos/video2.mp4' },
];

function loadVideos() {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); }
  catch { return []; }
}
function saveVideos(v) { localStorage.setItem(KEY, JSON.stringify(v)); }

function fileToDataUrl(file) {
  return new Promise(resolve => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.readAsDataURL(file);
  });
}

export function initVideo({ videoGrid, showToast }) {
  let saved = loadVideos();

  const addBtn = document.createElement('button');
  addBtn.textContent = '＋ Добавить видео';
  addBtn.style.cssText = 'padding:10px 18px;border:none;border-radius:999px;background:linear-gradient(90deg,var(--neon1),var(--neon2));color:#04010c;font-weight:700;cursor:pointer;margin-bottom:14px';
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = 'video/*';
  fileInput.hidden = true;

  videoGrid.parentElement.insertBefore(addBtn, videoGrid);
  videoGrid.parentElement.insertBefore(fileInput, videoGrid);

  addBtn.onclick = () => fileInput.click();

  fileInput.onchange = async () => {
    const file = fileInput.files[0];
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) {
      showToast('Видео больше 50 МБ — не влезет в localStorage');
      fileInput.value = '';
      return;
    }
    const url = await fileToDataUrl(file);
    saved.unshift({ id: Date.now(), title: file.name, url });
    saveVideos(saved);
    fileInput.value = '';
    render();
    showToast('Видео добавлено 🎬');
  };

  function render() {
    const all = [...saved, ...DEFAULT_VIDEOS];

    if (all.length === 0) {
      videoGrid.innerHTML = '<div class="empty">Пока нет видео. Добавь своё! 🎬</div>';
      return;
    }

    videoGrid.innerHTML = all.map(v => `
      <div class="video-card" data-id="${v.id || ''}">
        <video src="${v.url}" controls playsinline style="width:100%;height:140px;object-fit:cover;background:#000"></video>
        <div class="video-info">
          <div class="title">${escapeHtml(v.title)}</div>
          <div class="meta">${v.id ? 'Моё видео' : 'Из AnSpace'}</div>
        </div>
      </div>
    `).join('');
  }

  render();
}