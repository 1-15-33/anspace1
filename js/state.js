export const state = {
  user: JSON.parse(localStorage.getItem('anspace_user') || 'null'),
  plan: localStorage.getItem('anspace_plan') || 'free',
  blacklist: JSON.parse(localStorage.getItem('anspace_blacklist') || '[]'),
  posts: JSON.parse(localStorage.getItem('anspace_posts') || '[]'),
  chats: [
    { id: 1, name: 'Аня', avatar: 'А', last: 'Привет!', type: 'dm', messages: [
      { from: 'other', text: 'Привет!' },
      { from: 'me', text: 'Как дела?' },
      { from: 'other', text: 'Отлично, а у тебя?' }
    ]},
    { id: 2, name: 'Макс', avatar: 'М', last: 'Скинь видео', type: 'group', messages: [
      { from: 'other', text: 'Скинь видео' }
    ]},
    { id: 3, name: 'AnSpace Bot', avatar: '🤖', last: 'Добро пожаловать!', type: 'channel', messages: [
      { from: 'other', text: 'Добро пожаловать в AnSpace!' }
    ]},
    { id: 999, name: 'Разработчик AnSpace', avatar: '👨‍💻', last: 'Я всегда на связи', type: 'dev', locked: true, messages: [
      { from: 'other', text: 'Привет! Я разработчик AnSpace. Пиши сюда — я отвечу.' }
    ]},
  ],
  activeChat: null,
  apps: [
    { icon: '🎮', title: 'Игры', desc: 'Мини-игры' },
    { icon: '🎵', title: 'Музыка', desc: 'Плеер' },
    { icon: '📝', title: 'Заметки', desc: 'Твои мысли' },
    { icon: '🧮', title: 'Калькулятор', desc: 'Быстрый счёт' },
    { icon: '🌤️', title: 'Погода', desc: 'Прогноз' },
    { icon: '⏰', title: 'Таймер', desc: 'Помодоро' },
    { icon: '📅', title: 'Календарь', desc: 'Планы' },
    { icon: '🎨', title: 'Рисование', desc: 'Творчество' },
  ],
  videos: JSON.parse(localStorage.getItem('anspace_videos') || '[]'),
};
