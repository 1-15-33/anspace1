let ws = null;
const listeners = new Map();

export function connectWS(url) {
  ws = new WebSocket(url);

  ws.onopen = () => {
    console.log('WS connected');
    emit('open');
  };

  ws.onmessage = (e) => {
    try {
      const data = JSON.parse(e.data);
      emit(data.type, data);
      emit('*', data);
    } catch {}
  };

  ws.onclose = () => {
    console.log('WS closed, reconnecting...');
    setTimeout(() => connectWS(url), 2000);
  };

  ws.onerror = (e) => console.error('WS error', e);
}

export function sendWS(data) {
  if (ws && ws.readyState === 1) {
    ws.send(JSON.stringify(data));
  }
}

export function onWS(type, cb) {
  if (!listeners.has(type)) listeners.set(type, new Set());
  listeners.get(type).add(cb);
}

export function offWS(type, cb) {
  if (listeners.has(type)) listeners.get(type).delete(cb);
}

function emit(type, data) {
  if (listeners.has(type)) {
    listeners.get(type).forEach(cb => cb(data));
  }
}