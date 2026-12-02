const MOODS = [['😆', '超开心'], ['😊', '开心'], ['😌', '平静'], ['😴', '困困'], ['😢', '难过'], ['😤', '生气']];
const WEATHERS = [['☀️', '晴'], ['⛅', '多云'], ['🌧️', '下雨'], ['❄️', '下雪'], ['🌙', '夜晚']];
const STICKER_GROUPS = {
  '动物': ['🐱', '🐶', '🐰', '🐻', '🐼', '🐨', '🦊', '🐹', '🐥', '🐧', '🐸', '🦄', '🐷', '🐮', '🐢', '🦋', '🐝', '🐙', '🐳', '🦆'],
  '美食': ['🍓', '🍰', '🧁', '🍩', '🍪', '🍫', '🍦', '🍉', '🍑', '🍒', '🍋', '🥐', '🍞', '🍙', '🍜', '🍕', '🥛', '☕', '🍵', '🥤'],
  '花草天气': ['🌸', '🌷', '🌻', '🌼', '🌹', '🍀', '🌿', '🍁', '🌵', '🌈', '☁️', '⭐', '🌙', '☀️', '❄️', '⚡', '🔥', '💧', '🌊', '✨'],
  '爱心表情': ['❤️', '🧡', '💛', '💚', '💙', '💜', '💖', '💕', '💗', '😊', '😆', '🥰', '😴', '😭', '😡', '🤗', '🥳', '😋', '😎', '🙈'],
  '小物件': ['🎀', '🧸', '📷', '💌', '🎵', '🎁', '🎈', '🎉', '📖', '✏️', '🖍️', '📌', '🎧', '🎮', '🛍️', '🧳', '✈️', '🚲', '🏠', '🔮']
};
const WEEK = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

// 在 Electron 里存成本地文件；直接用浏览器打开 index.html 时存到 localStorage
const store = {
  async load() {
    if (window.journal) return (await window.journal.load()) || {};
    try { return JSON.parse(localStorage.getItem('cute-journal') || '{}'); } catch { return {}; }
  },
  async save(data) {
    if (window.journal) return window.journal.save(data);
    try { localStorage.setItem('cute-journal', JSON.stringify(data)); } catch {}
  }
};

const $ = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, '0');
const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

let data = {};
const now = new Date();
let selKey = keyOf(now);
let viewY = now.getFullYear();
let viewM = now.getMonth();

const entry = () => (data[selKey] ||= { title: '', text: '', mood: '', weather: '', stickers: [] });
const hasContent = (e) => e && (e.title || e.text || e.mood || e.weather || (e.stickers && e.stickers.length));

let timer;
function scheduleSave() {
  clearTimeout(timer);
  timer = setTimeout(async () => {
    if (data[selKey] && !hasContent(data[selKey])) delete data[selKey];
    await store.save(data);
    renderCalendar();
    const s = $('saved');
    s.classList.add('show');
    setTimeout(() => s.classList.remove('show'), 1200);
  }, 500);
}

function renderCalendar() {
  $('monthLabel').textContent = `${viewY} 年 ${viewM + 1} 月`;
  const grid = $('grid');
  grid.innerHTML = '';
  const first = new Date(viewY, viewM, 1).getDay();
  const days = new Date(viewY, viewM + 1, 0).getDate();
  for (let i = 0; i < first; i++) grid.appendChild(document.createElement('span'));
  for (let d = 1; d <= days; d++) {
    const k = `${viewY}-${pad(viewM + 1)}-${pad(d)}`;
    const b = document.createElement('button');
    b.className = 'day' + (k === keyOf(now) ? ' today' : '') + (k === selKey ? ' sel' : '') + (hasContent(data[k]) ? ' has' : '');
    b.textContent = d;
    b.onclick = () => { selKey = k; renderAll(); };
    grid.appendChild(b);
  }
  const month = Object.keys(data).filter((k) => k.startsWith(`${viewY}-${pad(viewM + 1)}`) && hasContent(data[k])).length;
  const total = Object.values(data).filter(hasContent).length;
  $('stat').textContent = `这个月记了 ${month} 天，一共记了 ${total} 天。`;
}

function renderPickers() {
  const build = (id, list, field) => {
    const box = $(id);
    box.innerHTML = '';
    list.forEach(([emoji, name]) => {
      const b = document.createElement('button');
      b.className = 'opt' + (data[selKey]?.[field] === emoji ? ' on' : '');
      b.textContent = emoji;
      b.title = name;
      b.onclick = () => { const e = entry(); e[field] = e[field] === emoji ? '' : emoji; renderPickers(); scheduleSave(); };
      box.appendChild(b);
    });
  };
  build('moods', MOODS, 'mood');
  build('weathers', WEATHERS, 'weather');
}

function renderStickers() {
  const layer = $('layer');
  layer.innerHTML = '';
  (data[selKey]?.stickers || []).forEach((s) => {
    const el = document.createElement('div');
    el.className = 'sticker';
    el.textContent = s.e;
    el.style.left = s.x * 100 + '%';
    el.style.top = s.y * 100 + '%';
    el.style.fontSize = s.size + 'px';
    el.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      el.setPointerCapture(ev.pointerId);
      const rect = $('paper').getBoundingClientRect();
      const move = (m) => {
        s.x = clamp((m.clientX - rect.left) / rect.width, 0.02, 0.98);
        s.y = clamp((m.clientY - rect.top) / rect.height, 0.02, 0.98);
        el.style.left = s.x * 100 + '%';
        el.style.top = s.y * 100 + '%';
      };
      const up = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); scheduleSave(); };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerup', up);
    });
    el.addEventListener('wheel', (ev) => {
      ev.preventDefault();
      s.size = clamp(s.size + (ev.deltaY < 0 ? 6 : -6), 20, 140);
      el.style.fontSize = s.size + 'px';
      scheduleSave();
    }, { passive: false });
    el.addEventListener('dblclick', () => {
      entry().stickers = entry().stickers.filter((x) => x !== s);
      renderStickers();
      scheduleSave();
    });
    layer.appendChild(el);
  });
}

function renderPage() {
  const [y, m, d] = selKey.split('-').map(Number);
  $('dateLabel').textContent = `${m} 月 ${d} 日`;
  $('weekLabel').textContent = `${y} 年 · ${WEEK[new Date(y, m - 1, d).getDay()]}`;
  const e = data[selKey] || {};
  $('title').value = e.title || '';
  $('text').value = e.text || '';
  renderPickers();
  renderStickers();
}

function renderAll() { renderCalendar(); renderPage(); }

function buildTray() {
  const tray = $('tray');
  const tabs = document.createElement('div');
  const grid = document.createElement('div');
  tabs.className = 'tabs';
  grid.className = 'grid-s';
  const show = (name) => {
    tabs.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.g === name));
    grid.innerHTML = '';
    STICKER_GROUPS[name].forEach((emoji) => {
      const b = document.createElement('button');
      b.textContent = emoji;
      b.title = '加到纸上';
      b.onclick = () => {
        entry().stickers.push({ e: emoji, x: 0.2 + Math.random() * 0.6, y: 0.2 + Math.random() * 0.6, size: 48 });
        renderStickers();
        scheduleSave();
      };
      grid.appendChild(b);
    });
  };
  Object.keys(STICKER_GROUPS).forEach((name) => {
    const t = document.createElement('button');
    t.textContent = name;
    t.dataset.g = name;
    t.onclick = () => show(name);
    tabs.appendChild(t);
  });
  tray.append(tabs, grid);
  show(Object.keys(STICKER_GROUPS)[0]);
}

function init() {
  buildTray();
  $('title').addEventListener('input', (ev) => { entry().title = ev.target.value; scheduleSave(); });
  $('text').addEventListener('input', (ev) => { entry().text = ev.target.value; scheduleSave(); });
  $('prev').onclick = () => { viewM--; if (viewM < 0) { viewM = 11; viewY--; } renderCalendar(); };
  $('next').onclick = () => { viewM++; if (viewM > 11) { viewM = 0; viewY++; } renderCalendar(); };
  $('todayBtn').onclick = () => { selKey = keyOf(now); viewY = now.getFullYear(); viewM = now.getMonth(); renderAll(); };
  $('clearBtn').onclick = () => {
    if (!hasContent(data[selKey])) return;
    if (confirm('确定清空这一天的内容吗？清空后无法恢复。')) { delete data[selKey]; renderAll(); scheduleSave(); }
  };
  renderAll();
}

store.load().then((d) => { data = d; init(); });
