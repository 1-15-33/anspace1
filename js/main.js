import { state } from './state.js';
import { initAuth } from './auth.js';
import { initFeed } from './feed.js';
import { initMessenger } from './messenger.js';
import { initApps } from './apps.js';
import { initVideo } from './video.js';
import { initAI } from './ai.js';
import { initPWA } from './pwa.js';
import { connectWS, sendWS, onWS } from './ws.js';

const WS_URL = 'wss://anspaceserver.layero.app';

function $(id) { return document.getElementById(id); }

function showToast(text) {
  const toast = $('toast');
  if (!toast) { console.log('TOAST:', text); return; }
  toast.textContent = text;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

// ==== Навигация ====
const titles = {
  feed: 'AnSpace',
  messenger: 'Мессенджер',
  apps: 'Мини-приложения',
  video: 'Видео',
  ai: 'ИИ-помощник',
  profile: 'Профиль',
};

const navItems = document.querySelectorAll('.nav-item');
const pages = document.querySelectorAll('.page');

navItems.forEach(item => {
  item.addEventListener('click', () => {
    navItems.forEach(i => i.classList.remove('active'));
    item.classList.add('active');

    const page = item.dataset.page;
    pages.forEach(p => p.classList.remove('active'));
    const target = $('page-' + page);
    if (target) target.classList.add('active');

    const title = $('pageTitle');
    if (title) title.textContent = titles[page] || 'AnSpace';

    if (page === 'messenger' && !window.__messengerInited) {
      window.__messengerInited = true;
      try { initMessenger({
        chatList: $('chatList'),
        chatHeader: $('chatHeader'),
        chatBody: $('chatBody'),
        chatInput: $('chatInput'),
        chatSend: $('chatSend'),
        showToast
      }); } catch (e) { console.error('messenger:', e); }
    }
    if (page === 'apps' && !window.__appsInited) {
      window.__appsInited = true;
      try { initApps({ appsGrid: $('appsGrid'), showToast }); } catch (e) { console.error('apps:', e); }
    }
    if (page === 'video' && !window.__videoInited) {
      window.__videoInited = true;
      try { initVideo({ videoGrid: $('videoGrid'), showToast }); } catch (e) { console.error('video:', e); }
    }
    if (page === 'ai' && !window.__aiInited) {
      window.__aiInited = true;
      try { initAI({ aiBody: $('aiBody'), aiInput: $('aiInput'), aiSend: $('aiSend') }); } catch (e) { console.error('ai:', e); }
    }
  });
});

// ==== WebSocket ====
connectWS(WS_URL);

onWS('open', () => {
  if (state.user) {
    sendWS({ type: 'auth', userId: state.user.email });
  }
});

onWS('init', (data) => {
  if (data.state?.posts) {
    state.posts = data.state.posts;
    if (window.__feedApi) window.__feedApi.render();
  }
});

onWS('post', (data) => {
  if (!data.post) return;
  if (state.posts.some(p => p.id === data.post.id)) return;
  state.posts.unshift(data.post);
  if (window.__feedApi) window.__feedApi.render();
});

// ==== Лента ====
let feedApi = null;
try {
  feedApi = initFeed({
    postInput: $('postInput'),
    postBtn: $('postBtn'),
    counter: $('counter'),
    feed: $('feed'),
    showToast
  });
  window.__feedApi = feedApi;
} catch (e) { console.error('feed:', e); }

// ==== Авторизация ====
try {
  initAuth({
    authBtn: $('authBtn'),
    modal: $('modal'),
    closeModal: $('closeModal'),
    submitAuth: $('submitAuth'),
    emailInput: $('email'),
    passwordInput: $('password'),
    onLogin: () => {
      if (feedApi) feedApi.updateButton();
      if (state.user) sendWS({ type: 'auth', userId: state.user.email });
      showToast('Добро пожаловать в AnSpace!');
    },
    onLogout: () => {
      if (feedApi) feedApi.updateButton();
      showToast('Ты вышел');
    },
    showToast
  });
} catch (e) { console.error('auth:', e); }

// ==== PWA ====
try { initPWA(); } catch (e) { console.error('pwa:', e); }

console.log('AnSpace запущен ✨');
