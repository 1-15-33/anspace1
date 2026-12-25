import { state } from './state.js';
import { moderate, escapeHtml } from './moderator.js';
import { sendWS, onWS } from './ws.js';

function getProfile() {
  try { return JSON.parse(localStorage.getItem('anspace_profile') || '{}'); }
  catch { return {}; }
}

function isInBlacklist(name) {
  return state.blacklist.includes(name);
}

function canBlock() {
  return state.plan === 'free' || state.plan === 'pro';
}

function avatarHtml(chat, profile) {
  if (chat && chat.type === 'dev' && profile.avatar) {
    return `<img src="${profile.avatar}" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`;
  }
  return escapeHtml(chat ? chat.avatar : '?');
}

export function initMessenger({ chatList, chatHeader, chatBody, chatInput, chatSend, showToast }) {
  const profile = getProfile();

  function renderChats() {
    chatList.innerHTML = state.chats.map(c => {
      const icon = c.type === 'dev' ? '👨‍💻' : c.type === 'channel' ? '📢' : c.type === 'group' ? '👥' : '💬';
      const locked = c.locked ? '🔒' : '';
      const blocked = isInBlacklist(c.name) ? ' 🚫' : '';
      return `
        <div class="chat-item ${state.activeChat === c.id ? 'active' : ''}" data-id="${c.id}">
          <div class="avatar">${avatarHtml(c, profile)}</div>
          <div style="flex:1;min-width:0">
            <div class="name">${icon} ${escapeHtml(c.name)} ${locked}${blocked}</div>
            <div class="last">${escapeHtml(c.last)}</div>
          </div>
        </div>
      `;
    }).join('');

    chatList.querySelectorAll('.chat-item').forEach(el => {
      el.addEventListener('click', () => {
        state.activeChat = Number(el.dataset.id);
        renderChats();
        renderMessages();
      });
    });
  }

  function renderMessages() {
    const chat = state.chats.find(c => c.id === state.activeChat);
    if (!chat) {
      chatHeader.textContent = 'Выбери чат';
      chatBody.innerHTML = '';
      return;
    }

    const icon = chat.type === 'dev' ? '👨‍💻' : chat.type === 'channel' ? '📢' : chat.type === 'group' ? '👥' : '💬';
    const blocked = isInBlacklist(chat.name);

    chatHeader.innerHTML = `
      <div class="avatar" style="width:30px;height:30px;font-size:12px">${avatarHtml(chat, profile)}</div>
      <span>${icon} ${escapeHtml(chat.name)}</span>
      <span style="margin-left:auto;display:flex;gap:6px">
        ${chat.type !== 'dev' ? `<button id="blockBtn" title="${blocked ? 'Разблокировать' : 'В ЧС'}" style="background:none;border:1px solid var(--border);border-radius:8px;color:${blocked ? 'var(--neon2)' : 'var(--neon1)'};padding:4px 8px;cursor:pointer">${blocked ? '🔓' : '🚫'}</button>` : ''}
        <button id="callAudio" title="Голосовой звонок" style="background:none;border:1px solid var(--border);border-radius:8px;color:var(--neon1);padding:4px 8px;cursor:pointer">📞</button>
        <button id="callVideo" title="Видеозвонок" style="background:none;border:1px solid var(--border);border-radius:8px;color:var(--neon2);padding:4px 8px;cursor:pointer">🎥</button>
      </span>
    `;

    chatBody.innerHTML = chat.messages.map(m => {
      const isMe = m.from === 'me' || m.from === state.user?.email;
      const ava = isMe && profile.avatar
        ? `<img src="${profile.avatar}" style="width:24px;height:24px;border-radius:50%;object-fit:cover;margin-left:6px">`
        : '';
      return `<div class="msg ${isMe ? 'me' : 'other'}" style="display:flex;align-items:flex-end;gap:4px;justify-content:${isMe ? 'flex-end' : 'flex-start'}">
        <span>${escapeHtml(m.text)}</span>
        ${isMe ? ava : ''}
      </div>`;
    }).join('');
    chatBody.scrollTop = chatBody.scrollHeight;

    const blockBtn = document.getElementById('blockBtn');
    if (blockBtn) blockBtn.onclick = () => {
      if (blocked) {
        state.blacklist = state.blacklist.filter(n => n !== chat.name);
        localStorage.setItem('anspace_blacklist', JSON.stringify(state.blacklist));
        showToast(`Разблокирован: ${chat.name}`);
      } else {
        if (!canBlock()) {
          showToast('На Pro+ и Pro Premium нельзя кинуть в ЧС');
          return;
        }
        state.blacklist.push(chat.name);
        localStorage.setItem('anspace_blacklist', JSON.stringify(state.blacklist));
        showToast(`В ЧС: ${chat.name}`);
      }
      renderMessages();
      renderChats();
    };

    const callAudio = document.getElementById('callAudio');
    const callVideo = document.getElementById('callVideo');
    if (callAudio) callAudio.onclick = () => openCall(chat, false, showToast);
    if (callVideo) callVideo.onclick = () => openCall(chat, true, showToast);
  }

  function openCall(chat, isVideo, showToast) {
    const old = document.getElementById('callOverlay');
    if (old) old.remove();

    const overlay = document.createElement('div');
    overlay.id = 'callOverlay';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(4,1,12,0.92);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;z-index:40;padding:20px';

    const panel = document.createElement('div');
    panel.style.cssText = 'background:var(--bg2);border:1px solid var(--neon1);border-radius:20px;padding:24px;width:100%;max-width:420px;text-align:center;box-shadow:0 0 50px rgba(0,240,255,0.4)';

    const ava = chat.type === 'dev' && profile.avatar
      ? `<img src="${profile.avatar}" style="width:96px;height:96px;border-radius:50%;object-fit:cover;margin:0 auto 16px">`
      : `<div style="width:96px;height:96px;border-radius:50%;margin:0 auto 16px;background:linear-gradient(135deg,var(--neon1),var(--neon2));display:flex;align-items:center;justify-content:center;font-size:36px;font-weight:800;color:#04010c">${escapeHtml(chat.avatar)}</div>`;

    panel.innerHTML = `
      <div style="font-size:13px;color:var(--muted);margin-bottom:6px">${isVideo ? 'Видеозвонок' : 'Голосовой звонок'}</div>
      <div style="font-size:20px;font-weight:700;margin-bottom:16px">${escapeHtml(chat.name)}</div>
      ${ava}
      <div id="callTimer" style="font-size:24px;font-weight:700;color:var(--neon1);margin-bottom:16px">00:00</div>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
        <button id="callMic" style="padding:10px 16px;border:1px solid var(--border);border-radius:999px;background:transparent;color:var(--text);cursor:pointer">🎙 Микрофон</button>
        <button id="callCam" style="padding:10px 16px;border:1px solid var(--border);border-radius:999px;background:transparent;color:var(--text);cursor:pointer">📷 Камера</button>
        <button id="callEnd" style="padding:10px 20px;border:none;border-radius:999px;background:linear-gradient(90deg,var(--neon2),var(--neon3));color:#fff;font-weight:700;cursor:pointer">Завершить</button>
      </div>
      <div style="margin-top:14px;font-size:11px;color:var(--muted)">Демо-режим. Настоящий WebRTC подключим позже.</div>
    `;

    overlay.appendChild(panel);
    document.body.appendChild(overlay);

    let sec = 0;
    const timerEl = panel.querySelector('#callTimer');
    const interval = setInterval(() => {
      sec++;
      const m = String(Math.floor(sec / 60)).padStart(2, '0');
      const s = String(sec % 60).padStart(2, '0');
      timerEl.textContent = `${m}:${s}`;
    }, 1000);

    panel.querySelector('#callEnd').onclick = () => {
      clearInterval(interval);
      overlay.remove();
      showToast('Звонок завершён');
    };
  }

  chatSend.addEventListener('click', () => {
    const text = chatInput.value.trim();
    if (!text) return;
    const chat = state.chats.find(c => c.id === state.activeChat);
    if (!chat) { showToast('Выбери чат'); return; }
    if (isInBlacklist(chat.name)) { showToast('Ты в ЧС у этого пользователя'); return; }
    const check = moderate(text);
    if (!check.ok) { showToast('Сообщение содержит запрещённые слова'); return; }

    const sent = sendWS({ type: 'message', chatId: chat.id, text });
    if (!sent) {
      chat.messages.push({ from: 'me', text });
      chat.last = text;
      renderMessages();
      renderChats();
    }
    chatInput.value = '';
  });

  chatInput.addEventListener('keydown', e => { if (e.key === 'Enter') chatSend.click(); });

  // Входящие сообщения по WS
  onWS('message', (data) => {
    const chat = state.chats.find(c => c.id === data.chatId);
    if (!chat) return;
    chat.messages.push({ from: data.message.from, text: data.message.text });
    chat.last = data.message.text;
    renderChats();
    if (state.activeChat === chat.id) renderMessages();
  });

  renderChats();
  renderMessages();
  return { renderChats, renderMessages };
}