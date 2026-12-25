const LEET = { a:'а', b:'б', c:'с', e:'е', k:'к', m:'м', h:'н', o:'о', p:'р', t:'т', x:'х', y:'у', '3':'з', '4':'ч', '6':'б', '0':'о', '1':'и', '@':'а', '$':'с' };
const ROOTS = ['хуй','хуя','хуе','хуи','пизд','ебан','ебат','ебал','ебуч','бляд','блят','мудак','мудил','гандон','пидор','пидар','сучк','сучар','залуп','говн','дерьм','сран','срат','дроч','манда','вагин','пенис','клитор','минет','ублюд','тварь','падл','шлюх','шалав'];
const EXCEPTIONS = ['оскорблять','парикмахер','мандат','подштрихуй','подстрахуй','заштрихуй','застрахуй','штрихуй','страхуй'];

function normalize(text) {
  if (!text) return '';
  let s = text.toLowerCase();
  s = s.replace(/[a-z0-9!@$^&]/g, ch => LEET[ch] || ch);
  s = s.replace(/[^а-яё]/g, '');
  s = s.replace(/(.)\1+/g, '$1');
  return s;
}

export function moderate(text) {
  const n = normalize(text);
  if (EXCEPTIONS.some(ex => n.includes(normalize(ex)))) return { ok: true };
  const matched = ROOTS.find(r => n.includes(r));
  return matched ? { ok: false, matched } : { ok: true };
}

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}