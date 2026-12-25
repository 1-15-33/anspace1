const AI_RESPONSES = [
  'Я ещё учусь, но уже рада тебе помочь! ✨',
  'Пока я обучаюсь на локальных правилах — премиум-режим с настоящим ИИ появится позже.',
  'В AnSpace можно всё! Что именно тебя интересует?',
  'Хочешь совет? Начни с малого — и всё получится!',
  'Неоновая атмосфера AnSpace — это что-то! 💜',
  'Я запоминаю твои вопросы, чтобы стать умнее. Спасибо!',
];

const AI_KEYWORDS = [
  { keys: ['привет', 'здравствуй', 'хай'], reply: 'Привет! Я Ани, твой помощник в AnSpace. Чем помочь? 🌸' },
  { keys: ['как дела', 'как ты'], reply: 'У меня всё отлично! Я же ИИ — всегда в тонусе. А у тебя?' },
  { keys: ['премиум', 'тариф', 'подписка'], reply: 'Премиум пока в разработке. Страница тарифов уже есть — загляни в раздел «Премиум».' },
  { keys: ['правила', 'соглашение', 'политика'], reply: 'У нас есть Соглашение и Политика конфиденциальности — ссылки внизу сайта.' },
  { keys: ['модерация', 'мат', 'оскорб'], reply: 'Я слежу за чистотой: сообщения с матами не проходят фильтр.' },
];

export function initAI({ aiBody, aiInput, aiSend }) {
  const aiAvatar = document.getElementById('aiAvatar');
  const aiAvaKey = 'anspace_ai_avatar';
  const saved = localStorage.getItem(aiAvaKey);
  if (saved && aiAvatar) {
    aiAvatar.innerHTML = `<img src="${saved}" style="width:100%;height:100%;border-radius:50%;object-fit:cover">`;
  }
  if (aiAvatar) {
    aiAvatar.style.cursor = 'pointer';
    aiAvatar.title = 'Сменить аву Ани (только ты)';
    aiAvatar.onclick = () => {
      const inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = 'image/*';
      inp.onchange = () => {
        const f = inp.files[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => {
          localStorage.setItem(aiAvaKey, r.result);
          aiAvatar.innerHTML = `<img src="${r.result}" style="width:100%;height:100%;border-radius:50%;object-fit:cover">`;
        };
        r.readAsDataURL(f);
      };
      inp.click();
    };
  }

  function add(text, from) {
    const div = document.createElement('div');
    div.className = 'ai-msg ' + (from === 'user' ? 'user' : 'bot');
    div.textContent = text;
    aiBody.appendChild(div);
    aiBody.scrollTop = aiBody.scrollHeight;
  }

  function getReply(text) {
    const lower = text.toLowerCase();
    const found = AI_KEYWORDS.find(k => k.keys.some(key => lower.includes(key)));
    if (found) return found.reply;
    return AI_RESPONSES[Math.floor(Math.random() * AI_RESPONSES.length)];
  }

  aiSend.addEventListener('click', () => {
    const text = aiInput.value.trim();
    if (!text) return;
    add(text, 'user');
    aiInput.value = '';
    setTimeout(() => add(getReply(text), 'bot'), 600);
  });

  aiInput.addEventListener('keydown', e => { if (e.key === 'Enter') aiSend.click(); });
}