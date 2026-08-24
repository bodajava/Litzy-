/* ============================================================
   Litzy 💖 — app.js
   سورة البقرة كاملة (286 آية)

   البيانات كلها في data.js، منسوخة حرفياً من surahquran.com
   بلا أي تعديل أو إعادة صياغة:
     es        : الترجمة الإسبانية المعروضة في صفحة السورة
     garcia    : Spanish Translation - Garcia
     noor      : Noor International Center
     nota      : حاشية Noor إن وُجدت
     moyassar  : التفسير الميسر
     mokhtasar : المختصر في التفسير

   لا يوجد أي جلب من الشبكة: الصفحة تفتح فوراً وتعمل بلا إنترنت.

   الأقسام:
     1) الإعدادات    2) عناصر DOM    3) دوال مساعدة
     4) العرض        5) البحث والتنقل 6) الأزرار    7) التشغيل
   ============================================================ */

'use strict';

/* ---------------- 1) الإعدادات ---------------- */
const CFG = {
  surah: 2,
  surahEs: 'Al-Baqara',
  total: 286,
  pageSize: 10,
  audio: n => `https://everyayah.com/data/Alafasy_128kbps/002${String(n).padStart(3, '0')}.mp3`
};

const VERSES = (typeof BAQARA !== 'undefined' && BAQARA) || [];

/* ---------------- 2) عناصر DOM والحالة ---------------- */
const els = {
  container: document.getElementById('versesContainer'),
  search:    document.getElementById('searchInput'),
  clear:     document.getElementById('clearSearch'),
  jumpInput: document.getElementById('jumpInput'),
  jumpBtn:   document.getElementById('jumpBtn'),
  chips:     document.getElementById('chips'),
  toggleAll: document.getElementById('toggleAllTafsir'),
  toggleLbl: document.getElementById('toggleAllLabel'),
  results:   document.getElementById('resultsCount'),
  loading:   document.getElementById('loading'),
  error:     document.getElementById('errorState'),
  errorHint: document.getElementById('errorHint'),
  empty:     document.getElementById('emptyState'),
  sentinel:  document.getElementById('sentinel'),
  loadMore:  document.getElementById('loadMore'),
  loadPrev:  document.getElementById('loadPrev'),
  toolbar:   document.getElementById('toolbar'),
  toast:     document.getElementById('toast'),
  player:    document.getElementById('player'),
  toTop:     document.getElementById('backToTop')
};

const state = {
  list: [],
  start: 0,
  shown: 0,
  query: '',
  showTafsir: true,
  playing: null
};

const FLOWERS = ['🌸', '💗', '🌹', '🌷', '💖', '🌺'];

/* ---------------- 3) دوال مساعدة ---------------- */

function esc(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** تطبيع لاتيني: حروف صغيرة + إزالة التشكيل (á é í ó ú ñ) */
function normEs(text) {
  return String(text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/** تطبيع عربي: حذف التشكيل وعلامات الضبط، وتوحيد الهمزات والياء
 *  والتاء المربوطة، وإسقاط الألف ليتطابق أي رسم مع أي إملاء */
function normAr(text) {
  return String(text || '')
    .replace(/[\u0648\u064A]\u0670/g, '\u0627')
    .replace(/[\u064B-\u0655\u0670\u0640\u06D6-\u06ED\u08F0-\u08FF]/g, '')
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
    .replace(/\u0649/g, '\u064A')
    .replace(/\u0629/g, '\u0647')
    .replace(/\u0627/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function highlight(text, query) {
  const safe = esc(text);
  if (!query) return safe;

  const hay = normEs(safe), needle = normEs(query);
  if (!needle || !hay.includes(needle)) return safe;

  let out = '', i = 0;
  while (i < safe.length) {
    const idx = hay.indexOf(needle, i);
    if (idx === -1) { out += safe.slice(i); break; }
    out += safe.slice(i, idx) + '<mark>' + safe.slice(idx, idx + needle.length) + '</mark>';
    i = idx + needle.length;
  }
  return out;
}

let toastTimer = null;
function toast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('is-visible'), 2200);
}

function debounce(fn, wait = 200) {
  let t;
  return function (...a) { clearTimeout(t); t = setTimeout(() => fn.apply(this, a), wait); };
}

/* ---------------- 4) العرض بنافذة منزلقة ---------------- */

/** قسم داخل صندوق الشرح — يُعرض فقط إن كان له نص */
function block(label, text, q, isArabic) {
  if (!text) return '';
  const attrs = isArabic ? ' dir="rtl" lang="ar" class="tafsir__ar"' : ' lang="es"';
  const body = isArabic ? esc(text) : highlight(text, q);
  return `<div class="tafsir__part">
            <span class="tafsir__sublabel">${label}</span>
            <p${attrs}>${body}</p>
          </div>`;
}

function cardHTML(v, q) {
  const open = state.showTafsir ? ' is-open' : '';
  const flower = FLOWERS[(v.n - 1) % FLOWERS.length];

  const partes =
      block('🌷 Traducción · Isa García', v.garcia, q, false)
    + block('🌺 Noor International Center', v.noor, q, false)
    + block('💗 Nota', v.nota, q, false)
    + block('🌹 التفسير الميسر', v.moyassar, q, true)
    + block('🌸 المختصر في التفسير', v.mokhtasar, q, true);

  return `
    <article class="card" id="ayah-${v.n}" data-n="${v.n}">
      <div class="card__ribbon" aria-hidden="true"></div>

      <div class="card__head">
        <span class="ayah-num" aria-label="Aleya ${v.n}">
          ${v.n}<span class="ayah-num__flower" aria-hidden="true">${flower}</span>
        </span>
        <span class="card__key">${CFG.surah}:${v.n}</span>
      </div>

      <p class="ayah-ar" dir="rtl" lang="ar">${esc(v.ar)}</p>

      <div class="ayah-es">
        <span class="ayah-es__label">🌸 Traducción al español</span>
        <p lang="es">${highlight(v.es, q)}</p>
      </div>

      <div class="tafsir${open}" id="tafsir-${v.n}">${partes}</div>

      <div class="card__actions">
        <button type="button" class="btn js-tafsir" data-n="${v.n}"
                aria-expanded="${state.showTafsir}" aria-controls="tafsir-${v.n}">
          <span aria-hidden="true">📖</span>
          <span class="js-tafsir-label">${state.showTafsir ? 'Ocultar' : 'Explicación'}</span>
        </button>
        <button type="button" class="btn js-copy" data-n="${v.n}">
          <span aria-hidden="true">📋</span> Copiar
        </button>
        <button type="button" class="btn js-audio" data-n="${v.n}"
                aria-label="Escuchar la aleya ${v.n}">
          <span class="js-audio-icon" aria-hidden="true">▶</span>
          <span class="js-audio-label">Escuchar</span>
        </button>
      </div>
    </article>`;
}

function appendChunk() {
  const from = state.start + state.shown;
  if (from >= state.list.length) { els.loadMore.hidden = true; return; }

  const next = state.list.slice(from, from + CFG.pageSize);
  els.container.insertAdjacentHTML('beforeend', next.map(v => cardHTML(v, state.query)).join(''));
  state.shown += next.length;

  updateNavButtons();
  updateResults();
}

function prependChunk() {
  if (state.start === 0) return;

  const from = Math.max(0, state.start - CFG.pageSize);
  const chunk = state.list.slice(from, state.start);

  const hBefore = document.documentElement.scrollHeight;
  const yBefore = window.pageYOffset;

  els.container.insertAdjacentHTML('afterbegin', chunk.map(v => cardHTML(v, state.query)).join(''));
  state.shown += chunk.length;
  state.start = from;

  window.scrollTo({ top: yBefore + (document.documentElement.scrollHeight - hBefore), behavior: 'instant' });

  updateNavButtons();
  updateResults();
}

function renderWindow(startIdx) {
  els.container.innerHTML = '';
  stopAudio();
  state.start = Math.max(0, Math.min(startIdx, Math.max(0, state.list.length - 1)));
  state.shown = 0;
  els.empty.hidden = state.list.length > 0;
  appendChunk();
}

function updateNavButtons() {
  els.loadPrev.hidden = state.start === 0;
  if (!els.loadPrev.hidden) els.loadPrev.textContent = `🌸 Ver aleyas anteriores (${state.start})`;

  const remaining = state.list.length - (state.start + state.shown);
  els.loadMore.hidden = remaining === 0 || hasObserver;
  if (!els.loadMore.hidden) els.loadMore.textContent = `Ver más aleyas (${remaining}) 🌷`;
}

function updateResults() {
  if (!state.list.length) { els.results.textContent = ''; return; }

  const first = state.list[state.start].n;
  const last  = state.list[state.start + state.shown - 1].n;
  const range = state.shown === 1 ? `aleya ${first}` : `aleyas ${first}–${last}`;

  if (state.query) {
    const n = state.list.length;
    els.results.textContent = `🌸 ${n} resultado${n === 1 ? '' : 's'} · ${range}`;
  } else {
    els.results.textContent = `🌸 Sura ${CFG.surahEs} · ${range} de ${CFG.total}`;
  }
}

const hasObserver = 'IntersectionObserver' in window;
if (hasObserver) {
  const io = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting) && state.list.length) appendChunk();
  }, { rootMargin: '700px 0px' });
  io.observe(els.sentinel);
}

els.loadMore.addEventListener('click', appendChunk);
els.loadPrev.addEventListener('click', prependChunk);

/* ---------------- 5) البحث والتنقل ---------------- */
function applyFilter() {
  const raw = state.query.trim();
  const qEs = normEs(raw), qAr = normAr(raw);

  state.list = !raw ? VERSES : VERSES.filter(v =>
       String(v.n) === raw
    || String(v.n).startsWith(raw)
    || normEs(v.es).includes(qEs)
    || normEs(v.garcia).includes(qEs)
    || normEs(v.noor).includes(qEs)
    || normEs(v.nota).includes(qEs)
    || normAr(v.ar).includes(qAr)
    || normAr(v.moyassar).includes(qAr)
    || normAr(v.mokhtasar).includes(qAr)
  );

  renderWindow(0);
}

els.search.addEventListener('input', debounce(function () {
  state.query = this.value;
  els.clear.hidden = this.value.length === 0;
  applyFilter();
}));

els.clear.addEventListener('click', () => {
  els.search.value = '';
  state.query = '';
  els.clear.hidden = true;
  applyFilter();
  els.search.focus();
});

function goToAyah(n) {
  n = parseInt(n, 10);
  if (!n || n < 1 || n > CFG.total) { toast('Número entre 1 y ' + CFG.total); return; }

  if (state.query) {
    state.query = ''; els.search.value = ''; els.clear.hidden = true;
    applyFilter();
  }

  const idx = state.list.findIndex(v => v.n === n);
  if (idx === -1) return;

  if (idx < state.start || idx >= state.start + state.shown) renderWindow(Math.max(0, idx - 1));

  const card = document.getElementById('ayah-' + n);
  if (!card) return;

  const offset = els.toolbar.offsetHeight + 12;
  window.scrollTo({ top: card.getBoundingClientRect().top + window.pageYOffset - offset, behavior: 'smooth' });
  card.classList.add('is-target');
  setTimeout(() => card.classList.remove('is-target'), 1500);
}

els.jumpBtn.addEventListener('click', () => goToAyah(els.jumpInput.value));
els.jumpInput.addEventListener('keydown', e => { if (e.key === 'Enter') goToAyah(els.jumpInput.value); });
els.chips.addEventListener('click', e => {
  const chip = e.target.closest('.chip');
  if (chip) goToAyah(chip.dataset.jump);
});

els.toggleAll.addEventListener('click', function () {
  state.showTafsir = !state.showTafsir;
  this.setAttribute('aria-pressed', String(state.showTafsir));
  els.toggleLbl.textContent = state.showTafsir ? 'Ocultar explicación' : 'Ver explicación';

  document.querySelectorAll('.tafsir').forEach(b => b.classList.toggle('is-open', state.showTafsir));
  document.querySelectorAll('.js-tafsir').forEach(b => {
    b.setAttribute('aria-expanded', String(state.showTafsir));
    b.classList.toggle('is-active', state.showTafsir);
    b.querySelector('.js-tafsir-label').textContent = state.showTafsir ? 'Ocultar' : 'Explicación';
  });
});

/* ---------------- 6) أزرار البطاقات ---------------- */
els.container.addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (!btn) return;

  const v = VERSES.find(x => x.n === Number(btn.dataset.n));
  if (!v) return;

  if (btn.classList.contains('js-tafsir')) toggleTafsir(btn, v.n);
  else if (btn.classList.contains('js-copy')) copyVerse(v);
  else if (btn.classList.contains('js-audio')) toggleAudio(btn, v);
});

function toggleTafsir(btn, n) {
  const box = document.getElementById('tafsir-' + n);
  const open = box.classList.toggle('is-open');
  btn.setAttribute('aria-expanded', String(open));
  btn.classList.toggle('is-active', open);
  btn.querySelector('.js-tafsir-label').textContent = open ? 'Ocultar' : 'Explicación';
}

/** نسخ الآية مع ترجمتها وتفسيرها كما هي */
function copyVerse(v) {
  let t = `${v.ar}\n\n${v.es}\n`;
  if (v.garcia)    t += `\n📖 Isa García:\n${v.garcia}\n`;
  if (v.noor)      t += `\n🌺 Noor International:\n${v.noor}\n`;
  if (v.nota)      t += `${v.nota}\n`;
  if (v.moyassar)  t += `\n🌹 التفسير الميسر:\n${v.moyassar}\n`;
  if (v.mokhtasar) t += `\n🌸 المختصر في التفسير:\n${v.mokhtasar}\n`;
  t += `\n— Corán ${CFG.surah}:${v.n} · Sura ${CFG.surahEs} 🌸`;

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(t).then(() => toast('🌸 Aleya copiada')).catch(() => fallbackCopy(t));
  } else {
    fallbackCopy(t);
  }
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;top:-9999px;opacity:0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); toast('🌸 Aleya copiada'); }
  catch (err) { toast('No se pudo copiar'); }
  document.body.removeChild(ta);
}

function toggleAudio(btn, v) {
  // نعتمد على الحالة لا على player.paused: أثناء التحميل يبقى paused=true
  if (state.playing === v.n) { stopAudio(); return; }

  stopAudio();
  els.player.src = CFG.audio(v.n);
  state.playing = v.n;
  setAudioBtn(btn, true);

  const card = document.getElementById('ayah-' + v.n);
  if (card) card.classList.add('is-playing');

  els.player.play().catch(() => { stopAudio(); toast('No se pudo reproducir 🌷'); });
}

function stopAudio() {
  els.player.pause();
  document.querySelectorAll('.card.is-playing').forEach(c => c.classList.remove('is-playing'));
  document.querySelectorAll('.js-audio').forEach(b => setAudioBtn(b, false));
  state.playing = null;
}

function setAudioBtn(btn, playing) {
  btn.classList.toggle('is-active', playing);
  const i = btn.querySelector('.js-audio-icon');
  const l = btn.querySelector('.js-audio-label');
  if (i) i.textContent = playing ? '❚❚' : '▶';
  if (l) l.textContent = playing ? 'Pausar' : 'Escuchar';
}

els.player.addEventListener('ended', stopAudio);
els.player.addEventListener('error', () => {
  if (state.playing !== null) { stopAudio(); toast('Audio no disponible 🌷'); }
});

/* ---------- التمرير ---------- */
window.addEventListener('scroll', () => {
  const y = window.pageYOffset;
  els.toTop.hidden = y < 500;
  els.toolbar.classList.toggle('is-compact', y > 260);
}, { passive: true });

els.toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

document.addEventListener('keydown', e => {
  if (e.key === '/' && document.activeElement !== els.search) { e.preventDefault(); els.search.focus(); }
  if (e.key === 'Escape' && document.activeElement === els.search) els.clear.click();
});

/* ---------------- 7) التشغيل ---------------- */
els.loading.hidden = true;

if (!VERSES.length) {
  // لم يُحمَّل data.js
  els.error.hidden = false;
  els.errorHint.textContent = 'No se pudo cargar data.js. Asegúrate de que el archivo esté junto a index.html.';
} else {
  applyFilter();
}
