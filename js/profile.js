import { sendWS, onWS } from './ws.js';

const KEY = 'anspace_profile';

function load() {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}'); }
  catch { return {}; }
}
function save(p) { localStorage.setItem(KEY, JSON.stringify(p)); }

function fileToDataUrl(file) {
  return new Promise(resolve => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.readAsDataURL(file);
  });
}

export function initProfile() {
  const p = load();

  const cover = document.getElementById('cover');
  const coverBtn = document.getElementById('coverBtn');
  const coverFile = document.getElementById('coverFile');
  const avatar = document.getElementById('avatar');
  const avaFile = document.getElementById('avaFile');
  const nameEl = document.getElementById('profileName');
  const tagEl = document.getElementById('profileTag');
  const bioEl = document.getElementById('bio');
  const editBtn = document.getElementById('editBtn');
  const storiesRow = document.getElementById('storiesRow');
  const storyFile = document.getElementById('storyFile');

  function renderAvatar() {
    avatar.innerHTML = '';
    if (p.avatar) {
      const img = document.createElement('img');
      img.src = p.avatar;
      img.alt = 'ava';
      img.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:50%';
      avatar.appendChild(img);
    } else {
      const span = document.createElement('span');
      span.textContent = (p.name || 'A')[0].toUpperCase();
      avatar.appendChild(span);
    }
    const btn = document.createElement('span');
    btn.className = 'ava-btn';
    btn.textContent = 'Ава';
    btn.onclick = (e) => { e.stopPropagation(); avaFile.click(); };
    avatar.appendChild(btn);
    avatar.onclick = () => avaFile.click();
  }

  function render() {
    if (p.cover) cover.style.backgroundImage = `url(${p.cover})`;
    renderAvatar();
    nameEl.textContent = p.name || 'Гость AnSpace';
    tagEl.textContent = '@' + (p.tag || 'guest');
    bioEl.textContent = p.bio || 'Привет! Я в AnSpace.';

    storiesRow.innerHTML = '';
    (p.stories || []).forEach((s, i) => {
      const d = document.createElement('div');
      d.className = 'story';
      d.innerHTML = `<div class="ring"><div class="inner"><img src="${s}" alt="story"></div></div><div class="label">История ${i + 1}</div>`;
      d.onclick = () => {
        if (confirm('Удалить эту историю?')) {
          p.stories.splice(i, 1);
          save(p);
          render();
        }
      };
      storiesRow.appendChild(d);
    });

    const add = document.createElement('div');
    add.className = 'story add';
    add.innerHTML = `<div class="ring"><div class="inner">＋</div></div><div class="label">Добавить</div>`;
    add.onclick = () => storyFile.click();
    storiesRow.appendChild(add);
  }

  function pushProfile() {
    sendWS({ type: 'profile', profile: {
      name: p.name || 'Гость AnSpace',
      tag: p.tag || 'guest',
      bio: p.bio || '',
      avatar: p.avatar || null,
      cover: p.cover || null,
      stories: p.stories || [],
    }});
  }

  coverBtn.onclick = () => coverFile.click();
  coverFile.onchange = async () => {
    if (!coverFile.files[0]) return;
    p.cover = await fileToDataUrl(coverFile.files[0]);
    save(p);
    coverFile.value = '';
    render();
    pushProfile();
  };

  avaFile.onchange = async () => {
    if (!avaFile.files[0]) return;
    p.avatar = await fileToDataUrl(avaFile.files[0]);
    save(p);
    avaFile.value = '';
    render();
    pushProfile();
  };

  storyFile.onchange = async () => {
    if (!storyFile.files[0]) return;
    p.stories = p.stories || [];
    p.stories.push(await fileToDataUrl(storyFile.files[0]));
    save(p);
    storyFile.value = '';
    render();
    pushProfile();
  };

  editBtn.onclick = () => {
    const name = prompt('Имя:', p.name || '');
    if (name !== null) p.name = name.trim() || 'Гость AnSpace';
    const tag = prompt('Тег (без @):', p.tag || 'guest');
    if (tag !== null) p.tag = tag.trim().replace(/^@/, '') || 'guest';
    const bio = prompt('О себе:', p.bio || '');
    if (bio !== null) p.bio = bio.trim();
    save(p);
    render();
    pushProfile();
  };

  // Входящие обновления профиля по WS
  onWS('profile', (data) => {
    if (data.userId === localStorage.getItem('anspace_user_email')) {
      p.name = data.profile.name;
      p.tag = data.profile.tag;
      p.bio = data.profile.bio;
      p.avatar = data.profile.avatar;
      p.cover = data.profile.cover;
      p.stories = data.profile.stories;
      save(p);
      render();
    }
  });

  render();
}