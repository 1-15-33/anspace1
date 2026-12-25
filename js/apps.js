import { state } from './state.js';
import { escapeHtml } from './moderator.js';

const MUSIC_KEY = 'anspace_music';
const NOTES_KEY = 'anspace_notes';
const CAL_KEY = 'anspace_calendar';

// Начальные треки из папки assets/music/
const DEFAULT_MUSIC = [
   { title: 'Трек 1', url: 'assets/music/track1.mp3' },
  // { title: 'Трек 2', url: 'assets/music/track2.mp3' },
];

// Игры из папки assets/games/
// Каждая игра — папка с index.html
const GAMES = [
   { title: 'Небесный... Шумоход?', path: 'assets/games/game1/index.html' },
  // { title: 'Моя игра 2', path: 'assets/games/game2/index.html' },
];

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || 'null') || fallback; }
  catch { return fallback; }
}
function save(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

function fileToDataUrl(file) {
  return new Promise(resolve => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.readAsDataURL(file);
  });
}

export function initApps({ appsGrid, showToast }) {
  appsGrid.innerHTML = '';

  const appList = [
    { id: 'games', icon: '🎮', title: 'Игры', desc: 'Мини-игры', open: openGames },
    { id: 'music', icon: '🎵', title: 'Музыка', desc: 'Свои треки', open: openMusic },
    { id: 'notes', icon: '📝', title: 'Заметки', desc: 'Твои мысли', open: openNotes },
    { id: 'calc', icon: '🧮', title: 'Калькулятор', desc: 'Быстрый счёт', open: openCalc },
    { id: 'weather', icon: '🌤️', title: 'Погода', desc: 'Прогноз', open: openWeather },
    { id: 'timer', icon: '⏰', title: 'Таймер', desc: 'Помодоро', open: openTimer },
    { id: 'calendar', icon: '📅', title: 'Календарь', desc: 'Планы', open: openCalendar },
    { id: 'draw', icon: '🎨', title: 'Рисование', desc: 'Творчество', open: openDraw },
  ];

  appList.forEach(a => {
    const card = document.createElement('div');
    card.className = 'app-card';
    card.innerHTML = `
      <div class="icon">${a.icon}</div>
      <div class="title">${escapeHtml(a.title)}</div>
      <div class="desc">${escapeHtml(a.desc)}</div>
    `;
    card.onclick = () => a.open();
    appsGrid.appendChild(card);
  });

  // ===== Игры =====
  function openGames() {
    const old = document.getElementById('appPanel');
    if (old) old.remove();

    const overlay = document.createElement('div');
    overlay.id = 'appPanel';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(4,1,12,0.85);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;z-index:30;padding:16px';

    const panel = document.createElement('div');
    panel.style.cssText = 'background:var(--bg2);border:1px solid var(--neon1);border-radius:18px;padding:20px;width:100%;max-width:720px;max-height:85vh;overflow-y:auto';

    panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
        <h2 style="font-size:18px;color:var(--neon1)">🎮 Игры</h2>
        <button id="closeGames" style="background:none;border:none;color:var(--neon2);font-size:18px;cursor:pointer">✕</button>
      </div>
      <div id="gamesList"></div>
    `;

    const list = panel.querySelector('#gamesList');

    if (GAMES.length === 0) {
      list.innerHTML = '<div class="empty">Игры скоро появятся. Положи папку в assets/games/ и впиши в GAMES.</div>';
    } else {
      GAMES.forEach(g => {
        const card = document.createElement('div');
        card.className = 'app-card';
        card.style.cssText = 'margin-bottom:10px;text-align:left;display:flex;align-items:center;gap:12px';
        card.innerHTML = `<span style="font-size:24px">🎮</span><span style="font-weight:600">${escapeHtml(g.title)}</span>`;
        card.onclick = () => {
          const win = window.open(g.path, '_blank');
          if (!win) showToast('Разреши всплывающие окна');
        };
        list.appendChild(card);
      });
    }

    panel.querySelector('#closeGames').onclick = () => overlay.remove();
    overlay.appendChild(panel);
    overlay.onclick = e => { if (e.target === overlay) overlay.remove(); };
    document.body.appendChild(overlay);
  }

  // ===== Музыка =====
  function openMusic() {
    let tracks = load(MUSIC_KEY, []);
    createPanel('🎵 Музыка', () => {
      const list = document.createElement('div');
      list.style.cssText = 'display:flex;flex-direction:column;gap:10px;margin-top:12px';

      const addBtn = document.createElement('button');
      addBtn.textContent = '＋ Добавить трек';
      addBtn.style.cssText = 'padding:10px 18px;border:none;border-radius:999px;background:linear-gradient(90deg,var(--neon1),var(--neon2));color:#04010c;font-weight:700;cursor:pointer;align-self:flex-start';
      const inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = 'audio/*';
      inp.hidden = true;

      addBtn.onclick = () => inp.click();
      inp.onchange = async () => {
        const f = inp.files[0];
        if (!f) return;
        if (f.size > 30 * 1024 * 1024) { showToast('Аудио больше 30 МБ'); inp.value = ''; return; }
        tracks.unshift({ id: Date.now(), title: f.name, url: await fileToDataUrl(f) });
        save(MUSIC_KEY, tracks);
        inp.value = '';
        render();
      };

      list.appendChild(addBtn);
      list.appendChild(inp);

      const tracksEl = document.createElement('div');
      tracksEl.style.cssText = 'display:flex;flex-direction:column;gap:10px';
      list.appendChild(tracksEl);

      function render() {
        const all = [...tracks, ...DEFAULT_MUSIC];
        if (all.length === 0) {
          tracksEl.innerHTML = '<div class="empty">Пока нет треков. Добавь свою музыку! 🎵</div>';
          return;
        }
        tracksEl.innerHTML = '';
        all.forEach(t => {
          const row = document.createElement('div');
          row.style.cssText = 'background:var(--panel2);border:1px solid var(--border);border-radius:12px;padding:10px 12px';
          row.innerHTML = `
            <div style="font-size:13px;font-weight:600;margin-bottom:6px">${escapeHtml(t.title)}</div>
            <audio src="${t.url}" controls style="width:100%"></audio>
            ${t.id ? '<button style="margin-top:6px;background:none;border:1px solid var(--border);border-radius:8px;color:var(--neon2);padding:4px 10px;cursor:pointer;font-size:12px">Удалить</button>' : ''}
          `;
          const del = row.querySelector('button');
          if (del) del.onclick = () => {
            if (confirm('Удалить трек?')) {
              tracks = tracks.filter(x => x.id !== t.id);
              save(MUSIC_KEY, tracks);
              render();
            }
          };
          tracksEl.appendChild(row);
        });
      }

      render();
      return list;
    });
  }

  // ===== Заметки =====
  function openNotes() {
    let notes = load(NOTES_KEY, []);
    createPanel('📝 Заметки', () => {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'display:flex;flex-direction:column;gap:10px;margin-top:12px';

      const ta = document.createElement('textarea');
      ta.placeholder = 'Напиши заметку...';
      ta.style.cssText = 'width:100%;min-height:80px;background:rgba(4,1,12,0.65);border:1px solid var(--border);border-radius:12px;padding:10px;color:var(--text);font-family:inherit;font-size:14px;outline:none';

      const addBtn = document.createElement('button');
      addBtn.textContent = '＋ Добавить';
      addBtn.style.cssText = 'padding:9px 18px;border:none;border-radius:999px;background:linear-gradient(90deg,var(--neon1),var(--neon2));color:#04010c;font-weight:700;cursor:pointer;align-self:flex-start';
      addBtn.onclick = () => {
        const text = ta.value.trim();
        if (!text) return;
        notes.unshift({ id: Date.now(), text });
        save(NOTES_KEY, notes);
        ta.value = '';
        render();
      };

      const listEl = document.createElement('div');
      listEl.style.cssText = 'display:flex;flex-direction:column;gap:8px';

      function render() {
        if (notes.length === 0) {
          listEl.innerHTML = '<div class="empty">Заметок пока нет.</div>';
          return;
        }
        listEl.innerHTML = '';
        notes.forEach(n => {
          const d = document.createElement('div');
          d.style.cssText = 'background:var(--panel2);border:1px solid var(--border);border-radius:12px;padding:10px 12px;font-size:14px;white-space:pre-wrap;word-break:break-word;display:flex;justify-content:space-between;gap:10px';
          const span = document.createElement('span');
          span.textContent = n.text;
          const del = document.createElement('button');
          del.textContent = '✕';
          del.style.cssText = 'background:none;border:none;color:var(--neon2);cursor:pointer;font-size:14px';
          del.onclick = () => {
            notes = notes.filter(x => x.id !== n.id);
            save(NOTES_KEY, notes);
            render();
          };
          d.appendChild(span);
          d.appendChild(del);
          listEl.appendChild(d);
        });
      }

      wrap.appendChild(ta);
      wrap.appendChild(addBtn);
      wrap.appendChild(listEl);
      render();
      return wrap;
    });
  }

  // ===== Калькулятор =====
  function openCalc() {
    createPanel('🧮 Калькулятор', () => {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'display:flex;flex-direction:column;gap:10px;margin-top:12px';

      const display = document.createElement('input');
      display.readOnly = true;
      display.value = '0';
      display.style.cssText = 'width:100%;padding:14px;background:rgba(4,1,12,0.65);border:1px solid var(--neon1);border-radius:12px;color:var(--text);font-size:22px;text-align:right;outline:none';

      const grid = document.createElement('div');
      grid.style.cssText = 'display:grid;grid-template-columns:repeat(4,1fr);gap:8px';

      const keys = ['7','8','9','÷','4','5','6','×','1','2','3','−','0','.','=','+','C','⌫'];
      let expr = '';

      keys.forEach(k => {
        const b = document.createElement('button');
        b.textContent = k;
        b.style.cssText = 'padding:14px 0;border:1px solid var(--border);border-radius:10px;background:var(--panel2);color:var(--text);font-size:16px;cursor:pointer';
        b.onclick = () => {
          if (k === 'C') { expr = ''; display.value = '0'; return; }
          if (k === '⌫') { expr = expr.slice(0, -1); display.value = expr || '0'; return; }
          if (k === '=') {
            try {
              const safe = expr.replace(/÷/g, '/').replace(/×/g, '*').replace(/−/g, '-');
              if (!/^[0-9+\-*/.() ]+$/.test(safe)) throw new Error('bad');
              const res = Function('"use strict";return (' + safe + ')')();
              display.value = String(res);
              expr = String(res);
            } catch {
              display.value = 'Ошибка';
              expr = '';
            }
            return;
          }
          expr += k;
          display.value = expr;
        };
        grid.appendChild(b);
      });

      wrap.appendChild(display);
      wrap.appendChild(grid);
      return wrap;
    });
  }

  // ===== Погода =====
  function openWeather() {
    createPanel('🌤️ Погода', () => {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'margin-top:12px;display:flex;flex-direction:column;gap:10px';

      const city = document.createElement('input');
      city.placeholder = 'Город (например, Москва)';
      city.style.cssText = 'padding:10px 14px;background:rgba(4,1,12,0.65);border:1px solid var(--border);border-radius:999px;color:var(--text);font-size:14px;outline:none';

      const btn = document.createElement('button');
      btn.textContent = 'Показать';
      btn.style.cssText = 'padding:9px 18px;border:none;border-radius:999px;background:linear-gradient(90deg,var(--neon1),var(--neon2));color:#04010c;font-weight:700;cursor:pointer;align-self:flex-start';

      const out = document.createElement('div');
      out.style.cssText = 'background:var(--panel2);border:1px solid var(--border);border-radius:12px;padding:14px;font-size:14px;line-height:1.5';

      btn.onclick = () => {
        const c = city.value.trim() || 'Москва';
        const temp = Math.round(5 + Math.random() * 20);
        const cond = ['Ясно ☀️','Облачно ☁️','Дождь 🌧️','Снег ❄️'][Math.floor(Math.random() * 4)];
        out.innerHTML = `<strong>${escapeHtml(c)}</strong><br>${cond}<br>Температура: ${temp}°C<br><span style="color:var(--muted);font-size:12px">Локальный прогноз (без API)</span>`;
      };

      wrap.appendChild(city);
      wrap.appendChild(btn);
      wrap.appendChild(out);
      return wrap;
    });
  }

  // ===== Таймер =====
  function openTimer() {
    createPanel('⏰ Таймер', () => {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'margin-top:12px;display:flex;flex-direction:column;gap:12px;align-items:center';

      const timeEl = document.createElement('div');
      timeEl.textContent = '00:00';
      timeEl.style.cssText = 'font-size:42px;font-weight:800;color:var(--neon1);letter-spacing:2px';

      const row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:8px';

      const minInput = document.createElement('input');
      minInput.type = 'number';
      minInput.min = '1';
      minInput.value = '5';
      minInput.style.cssText = 'width:80px;padding:8px;background:rgba(4,1,12,0.65);border:1px solid var(--border);border-radius:8px;color:var(--text);text-align:center';

      const startBtn = document.createElement('button');
      startBtn.textContent = 'Старт';
      startBtn.style.cssText = 'padding:8px 16px;border:none;border-radius:8px;background:linear-gradient(90deg,var(--neon1),var(--neon2));color:#04010c;font-weight:700;cursor:pointer';

      const stopBtn = document.createElement('button');
      stopBtn.textContent = 'Стоп';
      stopBtn.style.cssText = 'padding:8px 16px;border:1px solid var(--border);border-radius:8px;background:transparent;color:var(--text);cursor:pointer';

      let interval = null;
      let left = 0;

      function fmt(s) {
        const m = Math.floor(s / 60);
        const sec = s % 60;
        return String(m).padStart(2, '0') + ':' + String(sec).padStart(2, '0');
      }

      startBtn.onclick = () => {
        if (interval) clearInterval(interval);
        left = Math.max(1, Number(minInput.value) || 1) * 60;
        timeEl.textContent = fmt(left);
        interval = setInterval(() => {
          left--;
          timeEl.textContent = fmt(Math.max(0, left));
          if (left <= 0) {
            clearInterval(interval);
            interval = null;
            showToast('Время вышло! ⏰');
          }
        }, 1000);
      };

      stopBtn.onclick = () => {
        if (interval) clearInterval(interval);
        interval = null;
        timeEl.textContent = '00:00';
      };

      row.appendChild(minInput);
      row.appendChild(startBtn);
      row.appendChild(stopBtn);
      wrap.appendChild(timeEl);
      wrap.appendChild(row);
      return wrap;
    });
  }

  // ===== Календарь =====
  function openCalendar() {
    let events = load(CAL_KEY, []);
    createPanel('📅 Календарь', () => {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'margin-top:12px;display:flex;flex-direction:column;gap:10px';

      const row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap';

      const date = document.createElement('input');
      date.type = 'date';
      date.style.cssText = 'padding:8px;background:rgba(4,1,12,0.65);border:1px solid var(--border);border-radius:8px;color:var(--text)';

      const text = document.createElement('input');
      text.placeholder = 'Событие';
      text.style.cssText = 'flex:1;min-width:140px;padding:8px 12px;background:rgba(4,1,12,0.65);border:1px solid var(--border);border-radius:8px;color:var(--text)';

      const addBtn = document.createElement('button');
      addBtn.textContent = '＋';
      addBtn.style.cssText = 'padding:8px 16px;border:none;border-radius:8px;background:linear-gradient(90deg,var(--neon1),var(--neon2));color:#04010c;font-weight:700;cursor:pointer';

      addBtn.onclick = () => {
        if (!date.value || !text.value.trim()) return;
        events.push({ id: Date.now(), date: date.value, text: text.value.trim() });
        events.sort((a, b) => a.date.localeCompare(b.date));
        save(CAL_KEY, events);
        text.value = '';
        render();
      };

      const list = document.createElement('div');
      list.style.cssText = 'display:flex;flex-direction:column;gap:8px';

      function render() {
        if (events.length === 0) {
          list.innerHTML = '<div class="empty">Событий пока нет.</div>';
          return;
        }
        list.innerHTML = '';
        events.forEach(e => {
          const d = document.createElement('div');
          d.style.cssText = 'background:var(--panel2);border:1px solid var(--border);border-radius:12px;padding:10px 12px;display:flex;justify-content:space-between;align-items:center;gap:10px';
          d.innerHTML = `<span style="font-size:13px"><strong style="color:var(--neon1)">${e.date}</strong> — ${escapeHtml(e.text)}</span>`;
          const del = document.createElement('button');
          del.textContent = '✕';
          del.style.cssText = 'background:none;border:none;color:var(--neon2);cursor:pointer';
          del.onclick = () => {
            events = events.filter(x => x.id !== e.id);
            save(CAL_KEY, events);
            render();
          };
          d.appendChild(del);
          list.appendChild(d);
        });
      }

      row.appendChild(date);
      row.appendChild(text);
      row.appendChild(addBtn);
      wrap.appendChild(row);
      wrap.appendChild(list);
      render();
      return wrap;
    });
  }

  // ===== Рисование =====
  function openDraw() {
    createPanel('🎨 Рисование', () => {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'margin-top:12px;display:flex;flex-direction:column;gap:10px';

      const canvas = document.createElement('canvas');
      canvas.width = 600;
      canvas.height = 300;
      canvas.style.cssText = 'width:100%;border:1px solid var(--border);border-radius:12px;background:#0b0520;touch-action:none';

      const controls = document.createElement('div');
      controls.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap';

      const color = document.createElement('input');
      color.type = 'color';
      color.value = '#00f0ff';
      color.style.cssText = 'width:44px;height:34px;border:none;background:none';

      const clearBtn = document.createElement('button');
      clearBtn.textContent = 'Очистить';
      clearBtn.style.cssText = 'padding:8px 14px;border:1px solid var(--border);border-radius:8px;background:transparent;color:var(--text);cursor:pointer';

      const saveBtn = document.createElement('button');
      saveBtn.textContent = 'Скачать';
      saveBtn.style.cssText = 'padding:8px 14px;border:none;border-radius:8px;background:linear-gradient(90deg,var(--neon1),var(--neon2));color:#04010c;font-weight:700;cursor:pointer';

      const ctx = canvas.getContext('2d');
      let drawing = false;
      let last = null;

      function pos(e) {
        const r = canvas.getBoundingClientRect();
        const p = e.touches ? e.touches[0] : e;
        return {
          x: (p.clientX - r.left) * (canvas.width / r.width),
          y: (p.clientY - r.top) * (canvas.height / r.height),
        };
      }

      function start(e) { drawing = true; last = pos(e); }
      function move(e) {
        if (!drawing) return;
        e.preventDefault();
        const p = pos(e);
        ctx.strokeStyle = color.value;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(last.x, last.y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        last = p;
      }
      function end() { drawing = false; }

      canvas.addEventListener('mousedown', start);
      canvas.addEventListener('mousemove', move);
      window.addEventListener('mouseup', end);
      canvas.addEventListener('touchstart', start);
      canvas.addEventListener('touchmove', move, { passive: false });
      canvas.addEventListener('touchend', end);

      clearBtn.onclick = () => ctx.clearRect(0, 0, canvas.width, canvas.height);
      saveBtn.onclick = () => {
        const a = document.createElement('a');
        a.download = 'anspace-draw.png';
        a.href = canvas.toDataURL('image/png');
        a.click();
      };

      controls.appendChild(color);
      controls.appendChild(clearBtn);
      controls.appendChild(saveBtn);
      wrap.appendChild(canvas);
      wrap.appendChild(controls);
      return wrap;
    });
  }

  // ===== Универсальная панель =====
  function createPanel(title, builder) {
    const old = document.getElementById('appPanel');
    if (old) old.remove();

    const overlay = document.createElement('div');
    overlay.id = 'appPanel';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(4,1,12,0.85);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;z-index:30;padding:16px';

    const panel = document.createElement('div');
    panel.style.cssText = 'background:var(--bg2);border:1px solid var(--neon1);border-radius:18px;padding:20px;width:100%;max-width:560px;max-height:85vh;overflow-y:auto;box-shadow:0 0 40px rgba(0,240,255,0.35)';

    const header = document.createElement('div');
    header.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-bottom:8px';
    header.innerHTML = `<h2 style="font-size:18px;color:var(--neon1)">${title}</h2>`;
    const close = document.createElement('button');
    close.textContent = '✕';
    close.style.cssText = 'background:none;border:none;color:var(--neon2);font-size:18px;cursor:pointer';
    close.onclick = () => overlay.remove();
    header.appendChild(close);

    panel.appendChild(header);
    panel.appendChild(builder());

    overlay.appendChild(panel);
    overlay.onclick = e => { if (e.target === overlay) overlay.remove(); };
    document.body.appendChild(overlay);

    return overlay;
  }
}