/*ACCORD-SITE-JS*/
(() => {
'use strict';
const GH = { owner: 'NuNETTIne0629', repo: 'accordNNTNinfo', branch: 'main', data: 'data/site.json' };
const API = 'https://api.github.com/repos/' + GH.owner + '/' + GH.repo;
const DKEY = 'accord-site-draft', TKEY = 'accord-gh-token';
const PAL = ['#b8f566', '#9db4ff', '#ff6b4a', '#ff8fc8', '#c9ccc3', '#ffd36b', '#7fe0d0', '#d6a2ff'];

const clone = (o) => JSON.parse(JSON.stringify(o));
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const paras = (t) => '<div class="paras">' + String(t || '').split(/\n+/).filter((x) => x.trim()).map((p) => '<p>' + esc(p) + '</p>').join('') + '</div>';
const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const pad2 = (n) => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()); };
const LOCAL = {};
const BLOB = (p) => LOCAL[p] || (/^(media\/[\w.\-\/]+|https:\/\/[^\s"'<>]+)$/.test(String(p || '')) ? String(p) : '');
const okUrl = (u) => (/^https:\/\/[^\s"'<>]+$/i.test(String(u || '').trim()) ? String(u).trim() : '');
const catColor = (cat, list) => { const i = (list || []).indexOf(cat); return i < 0 ? '#c9ccc3' : PAL[i % PAL.length]; };
const col = (c, d) => (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(c || '').trim()) ? String(c).trim() : d);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const daysAgo = (ds) => { const m = /^(\d{4})\.(\d{1,2})\.(\d{1,2})$/.exec(String(ds || '').trim()); if (!m) return 999; const d = new Date(+m[1], +m[2] - 1, +m[3]); return (Date.now() - d.getTime()) / 864e5; };
// Site wording: S.text[key] replaces the default written here. In edit mode tx() text can be typed over in place.
const TD = {};
const T = (k, d) => { const v = S.text && S.text[k]; return typeof v === 'string' && v.trim() ? v : d; };
const CE = (() => { try { const d = document.createElement('div'); d.contentEditable = 'plaintext-only'; return d.contentEditable === 'plaintext-only' ? 'plaintext-only' : 'true'; } catch (e) { return 'true'; } })();
function tx(k, d, tag, cls) {
  TD[k] = d; tag = tag || 'span';
  return '<' + tag + (cls ? ' class="' + cls + '"' : '') + ' data-t="' + esc(k) + '"' + (U.edit ? ' contenteditable="' + CE + '" spellcheck="false" title="눌러서 고쳐요"' : '') + '>' + esc(T(k, d)) + '</' + tag + '>';
}
function setText(k, v) { v = String(v || '').replace(/\s+/g, ' ').trim(); if (!v || v === TD[k]) delete S.text[k]; else S.text[k] = v; markDirty(); }

// The radio on the first page: every series is a channel and every standalone bot a short wave.
// A channel's number is its first public date; the owner edits all of this on the site.
function radioDefaults() {
  const CD = 'https://caveduck.io/ko/characters/', TP = 'https://teapotchat.com/character/';
  const ch = (name, tp, cd) => ({ name, tp: tp ? TP + tp : '', cd: cd ? CD + cd : '' });
  const series = (id, date, name, color, wave, rep, head, desc, quote, meta, tag, enter, chars) => ({ id, kind: 'series', date, name, color, wave, rep, head, desc, quote, meta, tag, enter, chars });
  const short = (id, date, name, desc, tp, cd) => ({ id, kind: 'short', date, name, color: '', wave: 'blip', rep: '', head: '', desc, quote: '', meta: '', tag: [], enter: '', chars: [ch(name, tp, cd)] });
  return [
    series('ch-ineung', '2026.06.02', '이능(異能)사회', '#5cc8ff', 'sine', '현무', 'FIRST WORLD · 21C · KOREA', '영물, 수인, 인간이 복작복작 사는 초능력 21세기. 한국의 대영물들과 우당탕탕 로코.', '', '', ['SPIRITS, BEASTS', 'AND HUMANS', 'LIVE NEXT DOOR.'], '', [
      ch('현무', '', 'd4f19329-8558-418d-b96e-df63aa1bff66'), ch('백호', '', '3cd16b61-512a-459d-b686-5fb8402df2a4'), ch('청룡', '', '6d749209-e639-40af-9262-4ceaf946ea7b'),
      ch('해태', '', 'ad1e3cf5-ee20-45c4-8619-a29f994a5de5'), ch('주작', '', 'da6ec8f6-bdf7-4956-8354-f625838f1e79'), ch('사이비vs공무원', '', '359a3f45-8adc-4dd1-8737-93d81aa867a1')]),
    short('sw-election', '2026.06.11', '돌격! 회장선거 대작전!', '이게 K-하이틴이다! (절망편)', '', 'f61156c3-d391-4c02-8d97-288451cd802e'),
    short('sw-sleep', '2026.07.18', '입면성 유영증후군', '영원히 잠드는 것이 꼭 나쁜 선택은 아닐지도 모른다', '', '5681cd5d-448c-454d-ae03-84c5dae329d7'),
    series('ch-mf', '2026.07.23', 'M.F.', '#ff6b5e', 'voice', '링', '2100 · BOSTON · POCHEON · BASEL', '좀비로 뒤덮인 2100년. 아직 살아 있는 사람들의 무전이 잡혀요.', '“저기, 거기 누구 살아있어?”', '절대재능 재단 준비 중', ['THE CITIES FELL,', 'THE RADIO HISSES.', 'IS ANYONE ALIVE?'], '', [
      ch('링', '', '9be4d951-c390-4072-bd7e-d15892da38d0'), ch('테오', '', '9377117a-5eb3-4887-97ee-d47eee20489d'), ch('Mommy', '', '29d79bdd-577b-42a9-b2f6-93d0524f2111'),
      ch('대장', '', 'c1c4bb8d-2dad-4ba8-82ed-d720bcebfc22'), ch('후유키', '', '4ee51e70-fa45-4546-bdeb-0db81e460f95'), ch('허니', '', 'a3340052-bba3-4bf1-804a-4a4c15ae9702'),
      ch('████.██ MHz', '', '88334300-a7c5-451e-b3ab-153b526a1354')]),
    series('ch-legacy', '2026.09.10', '오래된 유산', '#e7b25a', 'square', 'MENDEX', '침묵력 273 (서기 2218) · NODIA · ENOCH', '신이 죽은 스팀펑크 세계. 에테르가 전기를 먹어 버려서 증기기관으로 돌아갔어요.', '', 'A HOUSE IN ENOCH', ['GOD IS DEAD.', 'THE PRAYERS STILL COME.', 'NO ANGEL. NO DEVIL.'], '', [
      ch('MENDEX', '', '155d9b59-5771-4b38-b3c5-d532a3fde2c8'), ch('AXIOM', '', 'ea4c6654-cb2a-4673-834f-8671675cedc6')]),
    short('sw-six', '2026.09.14', '우리는 여섯이다', '믿을 것은 그것뿐이다', '', '7afa9700-a51e-46c5-abe3-142138fa7fcb'),
    series('ch-accord', '2026.10.03', 'ACCORD', '#b8f566', 'saw', 'Valentine', '2201 · FORMER AUSTRALIA', '구 오스트레일리아 대륙, 2201년. 마지막으로 남은 땅에 세운 나라.', '', '', ['THE SEA IS DEAD,', 'THE LAND IS ASH.', 'ONE GREEN REMAINS.'], '#world', [
      ch('Valentine', '7u0xviO6DSDjvuu4Sv6A', 'ba7929da-7294-449f-858c-14af8f647e5b'), ch('Jackpot', 'mBRHKDMhG4o25nlOjQAc', ''), ch('HOUND-13', 'oKlkvuvinLstx0FT8Ff2', ''),
      ch('VULTURE-66', 'sBKjjp27kkk1qXoSgGZA', ''), ch('Baël', 'kxZXdfhg4CgFVaRP6zjb', ''), ch('Christmas', 'q47kDF0M9F5oayZPXGmE', ''), ch('Peace', 'oNZFLL8u09AWzhshjeBY', ''),
      ch('RAVEN-39', '5xlkINh23bJ6Juhl4jc3', ''), ch('SHRIKE-1', 'H74pgfLVP2dMls3Xcqf2', ''), ch('EROS', 'aonx0KLs3I4FJqpHe48o', '')]),
    short('sw-butcher', '2026.10.06', '인간정육점에 어서오세요', '', 'FlqAv8yaHo5yRjeFWm85', ''),
    short('sw-hero', '2026.11.09', '한국형 히어로 시뮬레이터[21人]', '한국인의 얼, 그것은 조뺑이치기', 'RppSsVK4IEMz3xJDOEs1', ''),
    short('sw-womb', '2026.12.01', 'HOTEL THE WOMB', '메이드님! 인외들의 피로를 풀어주세요!', 'mzCGXtG90dTXnYjFKYMf', 'abd586ed-574f-46e6-afdf-21c1d26d878d')
  ];
}

function normalize(s) {
  s = s && typeof s === 'object' && !Array.isArray(s) ? s : {};
  const obj = (o, k) => { if (!o[k] || typeof o[k] !== 'object' || Array.isArray(o[k])) o[k] = {}; return o[k]; };
  const arr = (o, k) => { o[k] = Array.isArray(o[k]) ? o[k].filter((x) => x != null) : []; return o[k]; };
  const strs = (o, k) => { o[k] = arr(o, k).map(String); return o[k]; };
  const str = (o, k, v) => { if (typeof o[k] !== 'string') o[k] = o[k] == null ? v : String(o[k]); };
  const objs = (o, k, p) => {
    const seen = new Set();
    o[k] = arr(o, k).filter((x) => typeof x === 'object' && !Array.isArray(x));
    o[k].forEach((x, i) => { let id = typeof x.id === 'string' && /^[a-z0-9-]{1,40}$/i.test(x.id) ? x.id : p + (i + 1); while (seen.has(id)) id += 'x'; seen.add(id); x.id = id; });
    return o[k];
  };
  const tt = obj(s, 'text'); Object.keys(tt).forEach((k) => { if (typeof tt[k] !== 'string') delete tt[k]; });
  const site = obj(s, 'site'); str(site, 'name', 'NNTN'); str(site, 'sub', '세계선 아카이브'); str(site, 'title', 'NNTN 세계선 아카이브'); str(site, 'motto', 'The sea is dead. Only remains below the blue.');
  if (!(s.v >= 2)) { // v2: the site became the home of every worldline, not only ACCORD
    if (site.name === 'ACCORD' && site.title === 'ACCORD 제작 사담') { site.name = 'NNTN'; site.title = 'NNTN 세계선 아카이브'; }
    s.v = 2;
  }
  const rd = obj(s, 'radio');
  if (!Array.isArray(rd.items)) rd.items = radioDefaults();
  objs(rd, 'items', 'ch').forEach((x) => {
    x.kind = x.kind === 'series' ? 'series' : 'short';
    ['date', 'name', 'color', 'head', 'desc', 'quote', 'rep', 'meta', 'enter'].forEach((k) => str(x, k, ''));
    str(x, 'wave', 'sine'); strs(x, 'tag');
    x.chars = arr(x, 'chars').filter((c) => c && typeof c === 'object').map((c) => ({ name: typeof c.name === 'string' ? c.name : '', tp: typeof c.tp === 'string' ? c.tp : '', cd: typeof c.cd === 'string' ? c.cd : '' }));
  });
  const bgm = obj(s, 'bgm'); str(bgm, 'title', 'ACCORD Theme'); str(bgm, 'artist', 'made with Suno'); str(bgm, 'asset', ''); str(bgm, 'youtube', '');
  const w = obj(s, 'world'); str(w, 'lead', ''); w.meta = arr(w, 'meta').filter((m) => typeof m === 'object'); objs(w, 'pins', 'pin');
  objs(w, 'tabs', 'tab').forEach((t) => { str(t, 'label', '새 탭'); str(t, 'kind', 'text'); objs(t, 'items', 'i'); });
  const n = obj(s, 'notice'); strs(n, 'cats'); objs(n, 'posts', 'n');
  const bd = obj(s, 'board'); str(bd, 'url', ''); str(bd, 'key', ''); // Supabase project that keeps likes and bug reports
  objs(obj(s, 'talk'), 'posts', 't').forEach((p) => {
    str(p, 'title', ''); str(p, 'date', '');
    p.blocks = arr(p, 'blocks').filter((y) => y && typeof y === 'object').map((y) => ({ img: typeof y.img === 'string' ? y.img : '', text: typeof y.text === 'string' ? y.text : '' }));
  });
  const b = obj(s, 'bcut'); strs(b, 'cats');
  objs(b, 'items', 'b').forEach((x) => {
    if (!Array.isArray(x.shots)) { // an older one-picture B-cut becomes a bundle of one
      x.shots = typeof x.img === 'string' && x.img ? [{ img: x.img, cap: '' }] : [];
      x.note = [x.char ? '캐릭터: ' + x.char : '', x.why ? '탈락 사유: ' + x.why : '', typeof x.note === 'string' ? x.note : ''].filter(Boolean).join('\n');
      delete x.img; delete x.char; delete x.why;
    }
    x.shots = x.shots.filter((y) => y && typeof y === 'object').map((y) => ({ img: typeof y.img === 'string' ? y.img : '', cap: typeof y.cap === 'string' ? y.cap : '' }));
    str(x, 'name', ''); str(x, 'note', ''); str(x, 'date', '');
  });
  const a = obj(s, 'archive'); strs(a, 'cats'); objs(a, 'vols', 'v').forEach((v) => { v.shots = arr(v, 'shots').filter((x) => typeof x === 'object'); strs(v, 'tags'); });
  strs(s, 'charCats');
  objs(s, 'chars', 'c').forEach((c) => {
    str(c, 'code', '?'); strs(c, 'chips'); strs(c, 'secrets');
    objs(c, 'memos', 'm').forEach((m) => { // a memo is a one-line title plus blog-like blocks of text and pictures
      if (!Array.isArray(m.blocks)) { const b0 = typeof m.b === 'string' ? m.b : ''; m.blocks = b0.trim() ? [{ img: '', text: b0 }] : []; }
      delete m.b;
      m.blocks = m.blocks.filter((y) => y && typeof y === 'object').map((y) => ({ img: typeof y.img === 'string' ? y.img : '', text: typeof y.text === 'string' ? y.text : '' }));
      str(m, 't', '');
    });
  });
  return s;
}

let S = normalize({});
let SAVED = JSON.stringify(S);
let SHA = '', READY = false, TOKEN = '';
try { TOKEN = localStorage.getItem(TKEY) || sessionStorage.getItem(TKEY) || ''; } catch (e) { TOKEN = ''; }

const U = { edit: false, owner: false, dirty: false, saving: false, radio: { f: 0, scanned: false, target: '' }, notice: { cat: '' }, bcut: { cat: '', sel: '' }, archive: { cat: '' }, memo: { cat: '', id: '' }, secret: { cat: '', id: '', open: {} }, world: { tab: '' } };
const PAGES = {}, ACT = {}, IN = {}, CH = {}, STOP = [];

const APP = document.getElementById('app') || document.body.appendChild(document.createElement('div'));
APP.innerHTML = '<div id="view"></div><div id="ui"></div><div id="layer"></div><div id="toast" aria-live="polite"></div>';
const VIEW = APP.querySelector('#view'), UI = APP.querySelector('#ui'), LAYER = APP.querySelector('#layer'), TOAST = APP.querySelector('#toast');
VIEW.innerHTML = '<div class="boot" role="status">NNTN</div>';

/* routing */
let CUR = { page: '', sub: '' };
function route() {
  let h = '';
  try { h = decodeURIComponent((location.hash || '').slice(1)); } catch (e) { h = ''; }
  const m = /^([a-z]+)(?:-([A-Za-z0-9_-]+))?$/.exec(h);
  const page = m && PAGES[m[1]] && m[1] !== 'home' ? m[1] : 'home';
  return { page, sub: page === 'home' || !m ? '' : (m[2] || '') };
}
function go(h) { if ((location.hash || '').slice(1) === h) render(); else location.hash = h; }
function render(keep) {
  const r = route(), moved = r.page !== CUR.page || r.sub !== CUR.sub;
  const ae = document.activeElement, fk = ae && ae.dataset && ae.dataset.act && VIEW.contains(ae) ? ['act', 'k', 'id', 'v', 'd'].map((x) => ae.dataset[x] || '') : null;
  CUR = r;
  if (moved) ['menu', 'lbx', 'np', 'gal'].forEach(closeLayer);
  while (STOP.length) { try { STOP.pop()(); } catch (e) { /* ignore */ } }
  const P = PAGES[r.page];
  try { VIEW.innerHTML = P.render(r.sub); if (P.mount) P.mount(r.sub); }
  catch (e) { VIEW.innerHTML = '<div class="wrap"><div class="empty"><span class="px">ERROR</span><span>화면을 그리지 못했어요. 새로고침해 주세요.</span></div></div>'; if (window.console) console.error(e); }
  document.body.classList.toggle('editing', U.edit);
  if (S.site.title) document.title = S.site.title;
  renderUI();
  if (moved && !keep) window.scrollTo(0, 0);
  if (fk && (!moved || keep)) {
    const el = Array.from(VIEW.querySelectorAll('[data-act="' + fk[0] + '"]')).find((n) => ['k', 'id', 'v', 'd'].every((x, i) => (n.dataset[x] || '') === fk[i + 1]));
    if (el) { try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } }
  }
}
window.addEventListener('hashchange', () => { if (!READY) return; render(); if (location.hash === '#admin') openAdmin(); });

/* shared markup */
const LOGO = '<svg width="18" height="18" viewBox="0 0 9 9" aria-hidden="true"><path d="M2 0h5v1h1v1h1v5h-1v1h-1v1h-5v-1h-1v-1h-1v-5h1v-1h1z" fill="#3a3f3a"></path><rect x="5" y="4" width="2" height="3" fill="#b8f566"></rect></svg>';
const NAVS = [['world', '00', 'ACCORD'], ['notice', '01', '공지'], ['bcut', '02', 'B컷'], ['archive', '03', '짤뽑'], ['memo', '04', '잡설정'], ['secret', '05', '비설'], ['talk', '06', '잡담']];
function nav(cur) {
  return '<header class="nav"><a class="logo" href="#" aria-label="메인으로">' + LOGO + '<b>' + esc(S.site.name) + '</b><span>' + esc(S.site.sub) + '</span></a>' +
    '<nav class="links" aria-label="주요 메뉴">' + NAVS.map(([k, n, l]) => '<a href="#' + k + '"' + (k === cur ? ' aria-current="page"' : '') + '><i>' + n + '</i>' + esc(T('nav.' + k, l)) + '</a>').join('') + '</nav></header>';
}
// o.k names the page: its eyebrow, titles, description and meta labels then become editable wording.
function head(o) {
  const k = o.k, t = (x, d, tag, cls) => (k ? tx(k + '.' + x, d, tag, cls) : '<' + tag + ' class="' + cls + '">' + esc(d) + '</' + tag + '>');
  const meta = o.meta ? '<dl class="meta">' + o.meta.map(([mk, v, c], i) => (k && o.mk !== false ? tx(k + '.m' + i, mk, 'dt') : '<dt>' + esc(mk) + '</dt>') + '<dd' + (c ? ' style="color:' + c + '"' : '') + '>' + esc(v) + '</dd>').join('') + '</dl>' : '';
  return '<header class="ph"><div>' + t('eb', o.eb, 'p', 'eyebrow') + '<h1>' + t('en', o.en, 'span', 'px') + t('ko', o.ko, 'span', 'ko') + '</h1>' + (o.desc ? t('desc', o.desc, 'p', 'desc') : '') + (o.extra || '') + '</div>' + meta + '</header>';
}
function admLink() { return U.owner ? '<button class="lnk" data-act="logout">관리자 로그아웃</button>' : ''; }
function foot(nx) {
  const a = (href, key, d) => (U.edit ? tx(key, d, 'span', 'ftx') : '<a href="' + href + '">' + esc(T(key, d)) + '</a>');
  return '<footer class="foot">' + a('#', 'foot.back', '← 무전기로 돌아가기') + a('#' + nx[0], 'foot.' + CUR.page + '.next', nx[1] + ' →') + '</footer>' + (U.owner ? '<p class="adm">' + admLink() + '</p>' : '');
}
function edBtns(k, id, move) {
  if (!U.edit) return '';
  const a = ' data-k="' + k + '" data-id="' + esc(id) + '"';
  return '<span class="ed">' + (move ? '<button class="btn sm" data-act="mv"' + a + ' data-d="-1" aria-label="앞으로 옮기기">↑</button><button class="btn sm" data-act="mv"' + a + ' data-d="1" aria-label="뒤로 옮기기">↓</button>' : '') +
    '<button class="btn sm" data-act="edit"' + a + '>수정</button><button class="btn sm dan" data-act="del"' + a + '>삭제</button></span>';
}
function catChips(k, cats, items, cur) {
  const n = (c) => items.filter((i) => i.cat === c).length;
  return '<div class="chips" role="group" aria-label="분류 필터"><button class="chip" data-act="cat" data-k="' + k + '" data-v="" aria-pressed="' + !cur + '">전체<small>' + items.length + '</small></button>' +
    cats.map((c) => '<button class="chip" data-act="cat" data-k="' + k + '" data-v="' + esc(c) + '" aria-pressed="' + (cur === c) + '">' + esc(c) + '<small>' + n(c) + '</small></button>').join('') +
    (U.edit ? '<button class="btn sm" data-act="cats" data-k="' + k + '">분류 편집</button>' : '') + '</div>';
}
function img(id, alt, label) { return id ? '<img src="' + esc(BLOB(id)) + '" alt="' + esc(alt || '') + '" loading="lazy">' : '<div class="ph-img">' + esc(label || 'NO IMAGE') + '</div>'; }
ACT.cat = (t) => { const k = t.dataset.k; if (U[k]) { U[k].cat = t.dataset.v; render(true); } };

/* events */
APP.addEventListener('click', (e) => {
  const t = e.target.closest('[data-act]');
  if (!t || !APP.contains(t)) return;
  const f = ACT[t.dataset.act];
  if (!f) return;
  if (t.tagName === 'A') e.preventDefault();
  f(t, e);
});
APP.addEventListener('input', (e) => {
  const w = e.target.closest && e.target.closest('[data-t]');
  if (w && U.edit && w.isContentEditable) { setText(w.dataset.t, w.innerText); return; }
  const t = e.target.closest('[data-in]'); if (t && IN[t.dataset.in]) IN[t.dataset.in](t, e);
});
APP.addEventListener('paste', (e) => {
  const w = e.target.closest && e.target.closest('[data-t]');
  if (!w || !w.isContentEditable) return;
  e.preventDefault();
  document.execCommand('insertText', false, ((e.clipboardData && e.clipboardData.getData('text/plain')) || '').replace(/\s+/g, ' '));
});
APP.addEventListener('focusout', (e) => { const w = e.target; if (w && w.isContentEditable && w.dataset && w.dataset.t && !w.innerText.trim()) w.textContent = T(w.dataset.t, TD[w.dataset.t] || ''); });
APP.addEventListener('change', (e) => { const t = e.target.closest('[data-ch]'); if (t && CH[t.dataset.ch]) CH[t.dataset.ch](t, e); });
const KEYS = [(e) => { const w = e.target; if (e.key === 'Enter' && w && w.isContentEditable && w.dataset && w.dataset.t) { e.preventDefault(); w.blur(); return true; } return false; }];
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const top = LAYER.lastElementChild;
    if (top) { e.preventDefault(); const f = top.dataset.esc && ACT[top.dataset.esc]; if (f) f(top, e); else top.remove(); return; }
  }
  for (const f of KEYS) if (f(e)) return;
});

/* layers */
function layer(name, html, escAct) { closeLayer(name); const d = document.createElement('div'); d.dataset.layer = name; if (escAct) d.dataset.esc = escAct; d.innerHTML = html; LAYER.appendChild(d); return d; }
function closeLayer(name) { const d = LAYER.querySelector('[data-layer="' + name + '"]'); if (d) d.remove(); }
let toastT = 0;
function toast(msg) { TOAST.innerHTML = '<div class="toast">' + esc(msg) + '</div>'; clearTimeout(toastT); toastT = setTimeout(() => { TOAST.innerHTML = ''; }, 3600); }
let ASKRES = null;
function ask(msg, ok, danger) {
  if (ASKRES) ASKRES(false);
  return new Promise((res) => {
    ASKRES = res;
    const d = layer('ask', '<div class="dlg" role="dialog" aria-modal="true" aria-label="확인"><div class="box"><p>' + esc(msg) + '</p><div class="row"><button class="btn" data-act="askNo">취소</button><button class="btn ' + (danger ? 'dan' : 'pri') + '" data-act="askYes">' + esc(ok || '확인') + '</button></div></div></div>', 'askNo');
    const b = d.querySelector('[data-act=askYes]'); if (b) b.focus();
  });
}
ACT.askYes = () => { closeLayer('ask'); const r = ASKRES; ASKRES = null; if (r) r(true); };
ACT.askNo = () => { closeLayer('ask'); const r = ASKRES; ASKRES = null; if (r) r(false); };
ACT.lbx = (t) => { const id = t.dataset.img; if (!id) return; layer('lbx', '<div class="lbx" data-act="lbxClose" role="dialog" aria-label="크게 보기"><figure style="margin:0"><img src="' + esc(BLOB(id)) + '" alt="' + esc(t.dataset.cap || '') + '">' + (t.dataset.cap ? '<p>' + esc(t.dataset.cap) + '</p>' : '') + '</figure></div>'); };
ACT.lbxClose = () => closeLayer('lbx');

/* github: content lives in data/site.json, uploads in media/ */
const b64dec = (b) => new TextDecoder().decode(Uint8Array.from(atob(String(b || '').replace(/\s/g, '')), (c) => c.charCodeAt(0)));
function b64enc(s) { const u = new TextEncoder().encode(s); let bin = ''; for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(bin); }
const blobB64 = (blob) => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => { const s = String(fr.result); res(s.slice(s.indexOf(',') + 1)); }; fr.onerror = () => rej(fr.error || new Error('read')); fr.readAsDataURL(blob); });
async function gh(path, o) {
  o = o || {};
  const h = { Accept: o.accept || 'application/vnd.github+json' };
  if (TOKEN) h.Authorization = 'Bearer ' + TOKEN;
  if (o.body) h['Content-Type'] = 'application/json';
  let r;
  try { r = await fetch(API + path, { method: o.method || 'GET', headers: h, body: o.body ? JSON.stringify(o.body) : undefined, cache: 'no-store' }); }
  catch (e) { const x = new Error('network'); x.status = 0; throw x; }
  if (!r.ok) { const x = new Error('github ' + r.status); x.status = r.status; try { x.info = await r.json(); } catch (e) { x.info = null; } throw x; }
  if (o.raw) return r.text();
  return r.status === 204 ? null : r.json();
}
async function loadPublic() {
  const r = await fetch(GH.data + '?t=' + Date.now(), { cache: 'no-store' });
  if (!r.ok) throw new Error('data ' + r.status);
  return r.json();
}
async function loadLatest() {
  const q = '/contents/' + GH.data + '?ref=' + GH.branch;
  const j = await gh(q);
  const text = j && j.encoding === 'base64' && j.content ? b64dec(j.content) : await gh(q, { raw: true, accept: 'application/vnd.github.raw+json' });
  return { data: JSON.parse(text), sha: j.sha };
}
async function commitFiles(files, message, tick) {
  for (let tries = 0; ; tries++) {
    const ref = await gh('/git/ref/heads/' + GH.branch);
    const base = ref.object.sha;
    const cm = await gh('/git/commits/' + base);
    const tree = [];
    for (const f of files) {
      if (!f.sha) { const b = await gh('/git/blobs', { method: 'POST', body: { content: await blobB64(f.blob), encoding: 'base64' } }); f.sha = b.sha; }
      tree.push({ path: f.path, mode: '100644', type: 'blob', sha: f.sha });
      if (tick) tick(tree.length, files.length);
    }
    const t = await gh('/git/trees', { method: 'POST', body: { base_tree: cm.tree.sha, tree } });
    const c = await gh('/git/commits', { method: 'POST', body: { message, tree: t.sha, parents: [base] } });
    try { await gh('/git/refs/heads/' + GH.branch, { method: 'PATCH', body: { sha: c.sha } }); return; }
    catch (e) { if (e.status === 422 && tries < 2) { await sleep(700); continue; } throw e; }
  }
}
function ghErr(e, what) {
  const s = e && e.status, m = String((e && e.info && e.info.message) || '');
  if (s === 0) return '인터넷 연결을 확인하고 다시 해 주세요.';
  if (s === 401) return '깃허브 편집 키가 만료됐어요. 주소 끝에 #admin을 붙여 들어가서 “처음 설정 · 편집 키 바꾸기”로 새 키를 넣어 주세요.';
  if ((s === 403 || s === 429) && /rate limit/i.test(m)) return '깃허브 요청이 너무 잦아요. 잠시 뒤 다시 해 주세요.';
  if (s === 403 || s === 404) return '이 편집 키로는 ' + (what || '저장할') + ' 수 없어요. 키를 만들 때 저장소를 ' + GH.repo + '로 골랐는지 확인해 주세요.';
  return (what === '올릴' ? '올리지' : '저장하지') + ' 못했어요' + (s ? ' (' + s + ')' : '') + '. 잠시 뒤 다시 해 주세요.';
}

/* saving */
function stash() { try { if (U.dirty) sessionStorage.setItem(DKEY, JSON.stringify(S)); else sessionStorage.removeItem(DKEY); } catch (e) { /* storage unavailable */ } }
function markDirty() { U.dirty = JSON.stringify(S) !== SAVED; stash(); renderUI(); }
async function save(retried) {
  if (!U.owner || !TOKEN) { toast('관리자 로그인을 해야 저장할 수 있어요.'); return; }
  if (U.saving) return;
  S = normalize(S);
  const snap = JSON.stringify(S), text = JSON.stringify(S, null, 1) + '\n';
  try { sessionStorage.setItem(DKEY, snap); } catch (e) { /* ignore */ }
  U.saving = true; renderUI();
  try {
    if (!SHA) {
      const L = await loadLatest();
      if (JSON.stringify(normalize(L.data)) !== SAVED) { U.saving = false; renderUI(); conflict(); return; }
      SHA = L.sha;
    }
    const r = await gh('/contents/' + GH.data, { method: 'PUT', body: { message: '사이트 내용 수정 (' + today() + ')', content: b64enc(text), sha: SHA, branch: GH.branch } });
    SHA = r && r.content ? r.content.sha : '';
    SAVED = snap; U.saving = false; U.dirty = JSON.stringify(S) !== SAVED; stash(); renderUI();
    toast('저장했어요. 1~2분 뒤 사이트에 반영돼요.');
  } catch (e) {
    U.saving = false; renderUI();
    if (e && e.status === 409) { conflict(); return; }
    if (e && e.status >= 500 && !retried) { await sleep(800 + Math.random() * 800); save(true); return; }
    toast(ghErr(e));
  }
}
async function conflict() {
  const over = await ask('다른 기기나 다른 탭에서 먼저 저장된 내용이 있어요. 지금 편집한 내용으로 덮어쓸까요?', '덮어쓰기', true);
  try {
    const L = await loadLatest();
    if (over) { SHA = L.sha; save(); return; }
    if (await ask('그럼 최신 저장본을 불러올까요? 지금 편집한 내용은 사라져요.', '최신 내용 불러오기', true)) {
      S = normalize(L.data); SAVED = JSON.stringify(S); SHA = L.sha; U.dirty = false; stash(); render(true); toast('최신 저장본을 불러왔어요.');
    }
  } catch (e) { toast(ghErr(e)); }
}
function renderUI() {
  if (!U.owner) { UI.innerHTML = ''; return; }
  if (!U.edit) { UI.innerHTML = '<button class="etog" data-act="editOn">✎ EDIT' + (U.dirty ? ' · 저장 안 함' : '') + '</button>'; return; }
  UI.innerHTML = '<div class="ebar" role="region" aria-label="편집 도구"><span class="st">편집 모드 · ' + (U.dirty ? '<b>저장 안 한 변경 있음</b>' : '변경 없음') + '</span>' +
    '<button class="btn sm" data-act="siteForm">사이트 설정</button><button class="btn sm" data-act="revert"' + (U.dirty ? '' : ' disabled') + '>되돌리기</button>' +
    '<button class="btn sm" data-act="editOff">편집 끄기</button><button class="btn sm pri" data-act="save"' + (U.dirty && !U.saving ? '' : ' disabled') + '>' + (U.saving ? '저장 중…' : '사이트에 저장') + '</button></div>';
}
ACT.editOn = () => { if (!U.owner) return; U.edit = true; render(true); };
ACT.editOff = () => { U.edit = false; render(true); };
ACT.save = () => save();
ACT.revert = async () => {
  if (!(await ask('저장하지 않은 변경을 모두 되돌릴까요?', '되돌리기', true))) return;
  S = normalize(JSON.parse(SAVED)); markDirty(); render(true);
};
window.addEventListener('beforeunload', (e) => { if (U.dirty && !U.saving) { e.preventDefault(); e.returnValue = ''; } });
function checkDraft() {
  let d = null;
  try { d = sessionStorage.getItem(DKEY); } catch (e) { d = null; }
  if (!d) return;
  if (d === SAVED) { try { sessionStorage.removeItem(DKEY); } catch (e) { /* ignore */ } return; }
  ask('저장하지 않은 편집 내용이 남아 있어요. 다시 불러올까요?', '불러오기').then((y) => {
    if (y) { try { S = normalize(JSON.parse(d)); U.edit = true; markDirty(); render(true); } catch (e) { toast('편집 내용을 불러오지 못했어요.'); } }
    else { try { sessionStorage.removeItem(DKEY); } catch (e) { /* ignore */ } }
  });
}

/* owner login. Nothing of it shows to visitors: the owner opens the site with #admin at the end.
   First time only: a GitHub key (fine-grained token for this repository) is locked with an admin
   password (PBKDF2-SHA256 + AES-GCM) and saved as data/key.json. After that the password alone opens it. */
const KEYFILE = 'data/key.json';
const KEY_URL = 'https://github.com/settings/personal-access-tokens/new?name=ACCORD%20site%20editor&description=' + encodeURIComponent(GH.repo + ' site editing') + '&target_name=' + GH.owner + '&expires_in=366&contents=write';
function setToken(t, keep) {
  TOKEN = t || '';
  try { localStorage.removeItem(TKEY); sessionStorage.removeItem(TKEY); if (TOKEN) (keep ? localStorage : sessionStorage).setItem(TKEY, TOKEN); } catch (e) { /* storage unavailable: lasts until this tab closes */ }
}
const u8b64 = (u) => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
const b64u8 = (b) => Uint8Array.from(atob(String(b || '')), (c) => c.charCodeAt(0));
async function pwKey(pw, salt, iter) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function sealKey(tok, pw) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), iter = 600000;
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await pwKey(pw, salt, iter), new TextEncoder().encode(tok)));
  return { v: 1, kdf: 'PBKDF2-SHA256', iter, salt: u8b64(salt), iv: u8b64(iv), ct: u8b64(ct) };
}
async function openKey(box, pw) {
  const iter = box ? +box.iter : 0;
  if (!box || box.v !== 1 || !(iter >= 100000 && iter <= 5000000)) throw new Error('keyfile');
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64u8(box.iv) }, await pwKey(pw, b64u8(box.salt), iter), b64u8(box.ct));
  return new TextDecoder().decode(pt);
}
// The published copy first; straight from GitHub when it is missing or may be stale.
async function keyFile(fresh) {
  if (!fresh) { try { const r = await fetch(KEYFILE + '?t=' + Date.now(), { cache: 'no-store' }); if (r.ok) return await r.json(); } catch (e) { /* use the API */ } }
  try { const j = await gh('/contents/' + KEYFILE + '?ref=' + GH.branch); return JSON.parse(b64dec(j.content)); }
  catch (e) { if (e.status === 404) return null; throw e; }
}
function adminPanel(view, msg) {
  closeLayer('menu');
  const setup = view === 'setup', me = view === 'me', change = setup && U.owner && !!TOKEN;
  const title = me ? '관리자' : change ? '관리자 비밀번호 바꾸기' : setup ? '관리자 설정' : '관리자 로그인';
  let body;
  if (me) body = '<p class="lgi">이미 로그인돼 있어요.</p><div class="lgb"><button type="button" class="btn" data-act="adminView" data-v="setup">비밀번호 바꾸기</button><button type="button" class="btn dan" data-act="logout">로그아웃</button></div>';
  else if (setup) {
    body = (change ? '<p class="lgi">새 비밀번호를 정하면 다른 기기에서도 새 비밀번호로 로그인해요.</p>'
      : '<p class="lgi">처음 한 번만 하면 돼요. 깃허브에서 편집 키를 만들어 붙여 넣고, 앞으로 쓸 관리자 비밀번호를 정해요. 다음부터는 비밀번호만 넣으면 돼요.</p>' +
        '<ol class="lgs"><li><a href="' + esc(KEY_URL) + '" target="_blank" rel="noopener noreferrer">깃허브 편집 키 만들기 ↗</a>를 열어요. 이름과 권한은 미리 채워져 있어요.</li><li><b>Repository access</b>에서 <b>Only select repositories</b> → <b>' + esc(GH.repo) + '</b>를 골라요.</li><li>맨 아래 <b>Generate token</b>을 누르고, 나온 키(github_pat_…)를 복사해요.</li></ol>' +
        '<div class="fld"><label for="lg-t">깃허브 편집 키</label><input id="lg-t" type="password" autocomplete="off" spellcheck="false" placeholder="github_pat_…"></div>') +
      '<div class="fld"><label for="lg-p">새 관리자 비밀번호 <span class="hint">8자 이상</span></label><input id="lg-p" type="password" autocomplete="new-password"></div>' +
      '<div class="fld"><label for="lg-p2">비밀번호 한 번 더</label><input id="lg-p2" type="password" autocomplete="new-password"></div>' +
      '<p class="hint">다른 사이트에서 쓰는 비밀번호와 다르게 정해 주세요.</p>';
  } else body = '<div class="fld"><label for="lg-p">비밀번호</label><input id="lg-p" type="password" autocomplete="current-password"></div>';
  const keep = me || change ? '' : '<label class="lgk"><input type="checkbox" id="lg-k" checked> 이 기기에서 로그인 유지 <span class="hint">(공용 컴퓨터에서는 끄세요)</span></label>';
  const sw = me || change ? '' : setup ? '<button type="button" class="lnk" data-act="adminView" data-v="in">← 비밀번호로 로그인</button>' : '<button type="button" class="lnk" data-act="adminView" data-v="setup">처음 설정 · 편집 키 바꾸기</button>';
  const go = me ? '' : '<button type="button" class="btn pri" data-act="' + (setup ? 'setupGo' : 'adminGo') + '">' + (change ? '바꾸기' : setup ? '설정하고 로그인' : '로그인') + '</button>';
  const d = layer('login', '<button class="fscrim" data-act="adminClose" aria-label="닫기" tabindex="-1"></button><section class="fp lgp" role="dialog" aria-modal="true" aria-labelledby="lg-h"><div class="fh"><h2 id="lg-h">' + title + '</h2><button type="button" class="btn sm" data-act="adminClose" aria-label="닫기">✕</button></div>' +
    '<div class="fb">' + body + keep + '<p class="hint lgm" id="lg-s" role="status">' + esc(msg || '') + '</p>' + sw + '</div>' +
    '<div class="ff"><button type="button" class="btn" data-act="adminClose">' + (me ? '닫기' : '취소') + '</button>' + go + '</div></section>', 'adminClose');
  const f = d.querySelector('input:not([type=checkbox])') || d.querySelector('.fh button'); if (f) f.focus();
}
function openAdmin() { adminPanel(U.owner ? 'me' : 'in'); }
function leaveAdminHash() { if (location.hash === '#admin') { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ } } }
ACT.login = openAdmin;
ACT.adminView = (t) => adminPanel(t.dataset.v);
ACT.adminClose = () => { closeLayer('login'); if (location.hash === '#admin') { leaveAdminHash(); render(); } };
KEYS.push((e) => {
  if (e.key !== 'Enter' || !e.target || !/^lg-/.test(e.target.id || '') || e.target.type === 'checkbox') return false;
  const b = LAYER.querySelector('[data-layer="login"] [data-act="adminGo"], [data-layer="login"] [data-act="setupGo"]');
  if (b) { e.preventDefault(); b.click(); return true; }
  return false;
});
let BUSY = false;
const lgMsg = (m) => { const s = LAYER.querySelector('#lg-s'); if (s) s.textContent = m; };
async function finishLogin(tok, keep, pw) {
  const prev = TOKEN; TOKEN = tok;
  let L;
  try { L = await loadLatest(); } catch (e) { TOKEN = prev; throw e; }
  setToken(tok, keep); U.owner = true; SHA = L.sha;
  if (pw) { try { setBoardKey(await deriveBoardKey(pw), keep); } catch (e) { /* board admin can ask again later */ } }
  REP.at = 0;
  if (!U.dirty) { S = normalize(L.data); SAVED = JSON.stringify(S); }
  closeLayer('login'); leaveAdminHash(); U.edit = true; render(true); toast('로그인했어요. 편집 모드예요.'); checkDraft();
}
ACT.adminGo = async () => {
  if (BUSY) return;
  const box = LAYER.querySelector('[data-layer="login"]'); if (!box) return;
  const pw = box.querySelector('#lg-p').value, keep = !!(box.querySelector('#lg-k') || {}).checked;
  if (!pw) { lgMsg('비밀번호를 넣어 주세요.'); return; }
  BUSY = true; lgMsg('확인하는 중…');
  try {
    const kf = await keyFile(false);
    if (!kf) { adminPanel('setup', '아직 관리자 설정이 안 돼 있어요. 처음 한 번만 설정해 주세요.'); return; }
    let tok = '';
    try { tok = await openKey(kf, pw); } catch (e) {
      const k2 = await keyFile(true).catch(() => null);
      if (k2 && k2.ct !== kf.ct) { try { tok = await openKey(k2, pw); } catch (x) { tok = ''; } }
    }
    if (!tok) { lgMsg('비밀번호가 맞지 않아요.'); return; }
    await finishLogin(tok, keep, pw);
  } catch (e) {
    lgMsg(e && e.status === 401 ? '깃허브 편집 키가 만료됐거나 지워졌어요. 아래 “처음 설정 · 편집 키 바꾸기”에서 새 키로 다시 설정해 주세요.' : ghErr(e, '로그인할'));
  } finally { BUSY = false; }
};
ACT.setupGo = async () => {
  if (BUSY) return;
  const box = LAYER.querySelector('[data-layer="login"]'); if (!box) return;
  const change = U.owner && !!TOKEN;
  const t = change ? TOKEN : String((box.querySelector('#lg-t') || {}).value || '').trim();
  const p1 = box.querySelector('#lg-p').value, p2 = box.querySelector('#lg-p2').value, keep = !!(box.querySelector('#lg-k') || {}).checked;
  if (!change && !/^[A-Za-z0-9_]{20,255}$/.test(t)) { lgMsg('깃허브 편집 키를 그대로 붙여 넣어 주세요. (github_pat_로 시작해요)'); return; }
  if (p1.length < 8) { lgMsg('비밀번호는 8자 이상으로 정해 주세요.'); return; }
  if (p1 !== p2) { lgMsg('두 비밀번호가 달라요.'); return; }
  BUSY = true; lgMsg('설정하는 중… (몇 초 걸려요)');
  const prev = TOKEN; TOKEN = t;
  try {
    if (!change) {
      const repo = await gh('');
      if (!repo || !repo.permissions || !repo.permissions.push) { TOKEN = prev; lgMsg('이 키로는 저장소에 쓸 수 없어요. ' + GH.owner + ' 계정에서 만든 키인지 확인해 주세요.'); return; }
    }
    const sealed = await sealKey(t, p1);
    let sha;
    try { sha = (await gh('/contents/' + KEYFILE + '?ref=' + GH.branch)).sha; } catch (e) { if (e.status !== 404) throw e; }
    await gh('/contents/' + KEYFILE, { method: 'PUT', body: { message: change ? '관리자 비밀번호 바꾸기' : '관리자 설정', content: b64enc(JSON.stringify(sealed, null, 1) + '\n'), sha, branch: GH.branch } });
    if (change) {
      const nk = await deriveBoardKey(p1), board = await boardRekey(nk);
      closeLayer('login'); leaveAdminHash(); render(true);
      toast('비밀번호를 바꿨어요. 1~2분 뒤부터 다른 기기에서도 새 비밀번호로 로그인돼요.' + (board === false ? ' 제보 관리는 사이트 설정 창의 “설정 SQL 복사”를 한 번 더 실행해 주세요.' : ''));
      return;
    }
    await finishLogin(t, keep, p1);
  } catch (e) {
    TOKEN = prev;
    const s = e && e.status;
    lgMsg(s === 401 ? '깃허브 편집 키가 맞지 않아요. 다시 복사해서 붙여 넣어 주세요.' : s === 403 || s === 404 ? '이 키로는 저장소에 쓸 수 없어요. 키를 만들 때 Repository access에서 ' + GH.repo + '를 골랐는지 확인해 주세요.' : ghErr(e, '설정할'));
  } finally { BUSY = false; }
};
ACT.logout = async () => {
  if (U.dirty && !(await ask('저장하지 않은 변경이 있어요. 그래도 로그아웃할까요?', '로그아웃', true))) return;
  setToken('', false); setBoardKey('', false); U.owner = false; U.edit = false; SHA = '';
  REP.admin = null; REP.opened = {}; REP.at = 0;
  if (U.dirty) { S = normalize(JSON.parse(SAVED)); U.dirty = false; }
  try { sessionStorage.removeItem(DKEY); } catch (e) { /* ignore */ }
  closeLayer('login'); leaveAdminHash();
  render(true); toast('로그아웃했어요.');
};


/* pixel helpers */
const hx = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const REDUCE = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const ghash = (x, y, s) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const inPoly = (x, y, a) => {
  let ins = false;
  for (let i = 0, j = a.length - 2; i < a.length; j = i, i += 2) {
    const yi = a[i + 1], yj = a[j + 1];
    if ((yi > y) !== (yj > y) && x < (a[j] - a[i]) * (y - yi) / (yj - yi) + a[i]) ins = !ins;
  }
  return ins;
};
const bbox = (a) => { let x0 = 999, x1 = -999, y0 = 999, y1 = -999; for (let i = 0; i < a.length; i += 2) { x0 = Math.min(x0, a[i]); x1 = Math.max(x1, a[i]); y0 = Math.min(y0, a[i + 1]); y1 = Math.max(y1, a[i + 1]); } return { a, x0, x1, y0, y1 }; };
/* pixel map of the former Australian continent */
const AM = { L0: 112, T0: -9.6, S: 0.3, W: 142, H: 116 };
const AUS = [
  [142.5,-10.7,143.4,-12.3,143.8,-14,144.6,-14.3,145.3,-15,145.4,-16.3,145.9,-16.9,146.1,-18.2,146.4,-18.9,147.4,-19.4,148.6,-20.1,149.1,-20.9,149.6,-22.3,150.5,-22.4,150.8,-23.3,151.3,-23.8,152.3,-24.6,152.9,-25.3,153.1,-26.1,153.2,-27.3,153.6,-28.2,153.6,-29.3,153.2,-30.3,153,-31.2,152.5,-32.2,151.6,-33,151.2,-33.9,150.9,-34.6,150.5,-35.4,150.1,-36.3,149.9,-37.5,148.3,-37.8,147.3,-38.2,146.5,-38.8,146.3,-39.1,145.6,-38.6,144.9,-38.5,144.4,-38.2,143.5,-38.8,142.4,-38.4,141.5,-38.4,140.6,-38,139.8,-37.3,139.6,-36.6,139.1,-35.8,138.4,-35.6,138.5,-34.9,138.1,-34.2,137.8,-32.9,137.5,-33.6,137.1,-34.6,136,-35,135.6,-34.5,135.1,-33.6,134.3,-32.8,133.4,-32.2,132.2,-32,131.1,-31.5,129.4,-31.6,127.3,-32.3,125.4,-32.6,124.1,-33,123.6,-33.9,122.2,-34,120.4,-33.9,119.3,-34.5,117.9,-35.1,116.5,-35,115.4,-34.4,115,-34.2,115.6,-33.4,115.7,-32.4,115.7,-31.6,115.1,-30.4,114.9,-29.3,114.6,-28.6,114.1,-27.6,113.5,-26.6,113.2,-25.8,113.6,-24.8,113.4,-24,113.7,-23,113.9,-22.2,114.4,-21.8,115.4,-21.2,116.6,-20.7,117.8,-20.6,118.8,-20.3,120,-19.9,121.2,-19.4,122,-18.6,122.3,-17.6,122.9,-16.5,123.6,-16.3,124.3,-15.5,125.2,-14.6,126,-14.1,127,-13.8,127.8,-14.4,128.2,-15.1,128.9,-15,129.6,-14.9,129.9,-13.5,130.4,-12.8,130.9,-12.4,131.5,-12.2,132.4,-12.1,132.6,-11.5,133.4,-11.8,134.2,-12.1,135.2,-12.2,136,-12,136.8,-12.3,136.5,-13.2,135.9,-13.6,135.5,-14.7,136.3,-15.6,137.2,-16,138.2,-16.8,139.3,-17.4,140,-17.7,140.8,-17.4,141.3,-16.4,141.6,-15.2,141.5,-13.6,141.7,-12.6,141.9,-11.6,142.2,-10.9],
  [144.6,-40.7,145.5,-40.9,146.6,-41.2,147.9,-40.8,148.3,-41.2,148.3,-42.1,147.9,-43.1,147,-43.6,146,-43.5,145.3,-42.6,144.7,-41.5],
  [130,-11.6,130.9,-11.3,131.5,-11.5,131,-11.9,130.3,-11.9]
].map(bbox);
const BASIN = bbox([142,-11.6,143.2,-13.8,144.2,-16,145.6,-18.6,147.2,-21,148.6,-23,150,-24.8,150.8,-26.4,151.2,-28.2,150.4,-30.4,149,-32.2,147,-32.8,145,-32.6,142.6,-31.4,140.2,-30.6,138.2,-30.2,136.6,-29.6,134.6,-28.2,134.2,-26.4,135.2,-24.4,137.4,-22.6,138.8,-20.6,139.8,-18.4,140.8,-15.6,141.4,-13.2]);
const NETW = bbox([142.6,-21.2,145.6,-20.4,148.4,-20.6,149.6,-22,150.8,-22.6,152.6,-24.6,153.4,-27.4,153.4,-29.6,152.6,-31,150,-30.6,147,-30,144.4,-29.2,142.2,-27.6,141.4,-24.6]);
let AUSG = null;
function ausBuild() {
  const { L0, T0, S, W, H } = AM, n = W * H, k0 = new Uint8Array(n), nz = new Float32Array(n);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const lon = L0 + (i + 0.5) * S, lat = T0 - (j + 0.5) * S, k = j * W + i;
    let land = false;
    for (const p of AUS) if (lon >= p.x0 && lon <= p.x1 && lat >= p.y0 && lat <= p.y1 && inPoly(lon, lat, p.a)) land = true;
    let c = 0;
    if (land) { c = 1; if (inPoly(lon, lat, NETW.a)) c = 2; if (inPoly(lon, lat, BASIN.a)) c += 10; }
    k0[k] = c;
    nz[k] = 0.55 * ghash(i >> 2, j >> 2, 5) + 0.3 * ghash(i >> 1, j >> 1, 6) + 0.15 * ghash(i, j, 7);
  }
  const edge = new Uint8Array(n);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i, c = k0[k] % 10;
    if (!c) continue;
    const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => { const x = i + a, y = j + b; return x < 0 || y < 0 || x >= W || y >= H ? 0 : k0[y * W + x] % 10; });
    if (nb.some((v) => v === 0)) edge[k] = 1; else if (c === 2 && nb.some((v) => v === 1)) edge[k] = 2;
  }
  return { k0, nz, edge };
}
function mountAus(cv) {
  if (!cv || !cv.getContext) return () => {};
  if (!AUSG) AUSG = ausBuild();
  const { W, H, L0, T0, S } = AM, { k0, nz, edge } = AUSG, ctx = cv.getContext('2d'), im = ctx.createImageData(W, H), d = im.data;
  const sea = ['#0a1110', '#0d1614', '#111c19'].map(hx), smog = ['#191a15', '#22221b'].map(hx), grid = hx('#17201d');
  const ash = ['#34342f', '#43433c', '#55544c', '#67665c'].map(hx), live = ['#1f2d17', '#2a3e1e', '#365127', '#456a31'].map(hx);
  const blue = hx('#3f7fa3'), blueL = hx('#76b9d8'), rimA = hx('#88867a'), rimL = hx('#7fae45'), lime = hx('#c8ff7a'), white = hx('#f6ffe0'), net = hx('#b8f566');
  let raf = 0;
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    const t = REDUCE ? 0 : ts / 1000, tick = Math.floor(t * 4), drift = t * 1.6;
    for (let j = 0, o = 0; j < H; j++) for (let i = 0; i < W; i++, o += 4) {
      const k = j * W + i, c = k0[k] % 10, bas = k0[k] >= 10, v = nz[k];
      let col;
      if (!c) {
        const lon = L0 + (i + 0.5) * S, lat = T0 - (j + 0.5) * S;
        const g = Math.abs(lon / 5 - Math.round(lon / 5)) * 5 < S / 2 || Math.abs(lat / 5 - Math.round(lat / 5)) * 5 < S / 2;
        const sm = ghash(Math.floor((i + drift) / 6), Math.floor(j / 5), 11) * 0.6 + ghash(Math.floor((i + drift * 1.7) / 3), Math.floor(j / 3), 12) * 0.4;
        col = sm > 0.7 ? smog[sm > 0.82 ? 1 : 0] : g ? grid : sea[v > 0.66 ? 2 : v > 0.4 ? 1 : 0];
      } else {
        const lev = Math.max(0, Math.min(3, Math.floor(v * 3.2 + (W - i + j) / (W + H) * 0.9)));
        col = c === 2 ? live[lev] : ash[lev];
        if (bas && (i + j + tick) % 5 === 0 && v > 0.3) col = (i + tick) % 3 ? blue : blueL;
        if (edge[k] === 1) col = c === 2 ? rimL : rimA;
        if (edge[k] === 2 && (i + j + tick) % 3 !== 0) col = net;
        if (c === 2 && !edge[k]) { const hv = ((Math.imul(k, 2654435761) ^ Math.imul(tick + k * 7, 40503)) >>> 0) % 1000; if (hv > 993) col = white; else if (hv > 975) col = lime; }
      }
      d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
    }
    ctx.putImageData(im, 0, 0);
    if (REDUCE) cancelAnimationFrame(raf);
  }
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}
const ausPos = (lon, lat) => [((lon - AM.L0) / (AM.W * AM.S) * 100).toFixed(2), ((AM.T0 - lat) / (AM.H * AM.S) * 100).toFixed(2)];


/* radio: the first page is a transceiver. Every series is a channel and every standalone bot a short wave;
   a channel's number is its first public date, and the dial puts them in that order by itself. */
const R_WAVES = [['sine', '사인파'], ['voice', '목소리'], ['square', '네모파'], ['saw', '톱니파'], ['blip', '짧은 신호']];
const dayOf = (s) => {
  const m = /^(\d{4})[.\-/ ](\d{1,2})[.\-/ ](\d{1,2})$/.exec(String(s || '').trim());
  if (!m) return null;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  return new Date(t).getUTCMonth() === +m[2] - 1 ? Math.round(t / 864e5) : null;
};
const ymd = (day) => { const d = new Date(Math.round(day) * 864e5); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() }; };
const mmdd = (day) => { const q = ymd(day); return pad2(q.m) + '.' + pad2(q.d); };
const fullDate = (day) => { const q = ymd(day); return q.y + '.' + pad2(q.m) + '.' + pad2(q.d); };
const rPos = (v) => 'calc(2px + (100% - 4px) * ' + (v / 1000).toFixed(4) + ')';
const rPlat = (q) => [q.chars.some((c) => okUrl(c.tp)) ? '티팟' : '', q.chars.some((c) => okUrl(c.cd)) ? '케덕' : ''].filter(Boolean).join(' · ');
// Channels in date order, each with its place on the dial (0–1000) and its colour.
function radioItems() {
  const list = S.radio.items.map((x, i) => ({ x, i, day: dayOf(x.date) })).filter((q) => q.day != null && String(q.x.name).trim());
  list.sort((a, b) => a.day - b.day || a.i - b.i);
  const n = list.length;
  return list.map((q, i) => Object.assign({}, q.x, { day: q.day, v: Math.round(1000 * (i + 1) / (n + 1)), acc: q.x.kind === 'series' ? col(q.x.color, '#b8f566') : '#e6e8e1' }));
}
// The dial is evenly spaced per release; between two releases the needle shows the dates in between.
function radioMap(items) {
  const n = items.length, KV = [0].concat(items.map((q) => q.v), [1000]), KD = [items[0].day - 9].concat(items.map((q) => q.day), [items[n - 1].day + 9]);
  return {
    KV, KD,
    toDay: (v) => { for (let i = 1; i < KV.length; i++) if (v <= KV[i]) return KD[i - 1] + (KD[i] - KD[i - 1]) * (v - KV[i - 1]) / ((KV[i] - KV[i - 1]) || 1); return KD[KD.length - 1]; },
    toV: (day) => { for (let i = 1; i < KD.length; i++) if (day <= KD[i]) return KV[i - 1] + (KV[i] - KV[i - 1]) * (day - KD[i - 1]) / ((KD[i] - KD[i - 1]) || 1); return 1000; }
  };
}
function radioBands(n) { const sp = 1000 / (n + 1), SB = Math.min(30, sp * 0.33), BB = Math.min(18, sp * 0.2); return { SB, BB, SL: Math.max(2, Math.min(6, SB * 0.2)), BL: Math.max(2, Math.min(5, BB * 0.28)) }; }
function radioSig(items, B, v) {
  let st = null, sd = 1e9, bc = null, bd = 1e9;
  for (const q of items) { const d = Math.abs(v - q.v); if (q.kind === 'series') { if (d < sd) { sd = d; st = q; } } else if (d < bd) { bd = d; bc = q; } }
  const ss = st && sd <= B.SB ? 1 - sd / B.SB : 0, bs = bc && bd <= B.BB ? (1 - bd / B.BB) * 0.8 : 0;
  const lockS = st && sd <= B.SL ? st : null, lockB = !lockS && !ss && bc && bd <= B.BL ? bc : null;
  return { st, ss, bc, bs, lockS, lockB, str: Math.max(ss, bs) };
}
function rLinks(c) {
  const a = (u, l) => (okUrl(u) ? '<span class="pl">' + l + ': <a href="' + esc(okUrl(u)) + '" target="_blank" rel="noopener noreferrer">대화하러 가기 ↗</a></span>' : '');
  return a(c.tp, '티팟') + a(c.cd, '케덕');
}
function rxLocked(q) {
  const series = q.kind === 'series', md = mmdd(q.day), chars = q.chars.filter((c) => okUrl(c.tp) || okUrl(c.cd));
  const solo = !series && chars.length === 1 && (!chars[0].name || chars[0].name === q.name);
  const dl = (s) => ' style="animation-delay:' + s + 's"';
  let enter = '';
  if (series) {
    const e = String(q.enter || '').trim();
    if (/^#[a-z]+(-[A-Za-z0-9_-]+)?$/.test(e)) enter = '<a class="ent px tty" href="' + esc(e) + '"' + dl(1.1) + '>ENTER ' + esc(q.name) + ' →</a>';
    else if (okUrl(e)) enter = '<a class="ent px tty" href="' + esc(okUrl(e)) + '" target="_blank" rel="noopener noreferrer"' + dl(1.1) + '>ENTER ' + esc(q.name) + ' ↗</a>';
    else enter = '<span class="ent off px tty"' + dl(1.1) + '>ENTER ' + esc(q.name) + ' — 페이지 준비 중</span>';
  }
  return '<span class="mono tty r1">' + esc(series ? '[CH ' + md + '] ' + (q.head || q.name) : '[' + md + '] SHORT WAVE · 단편') + '</span>' +
    '<span class="tty r2"' + dl(0.2) + '>' + esc(q.name) + '</span>' +
    (q.quote ? '<span class="tty r3 q"' + dl(0.4) + '>' + esc(q.quote) + '</span>' : '') +
    (q.desc ? '<span class="tty r3"' + dl(0.55) + '>' + esc(q.desc) + '</span>' : '') +
    '<span class="mono tty r4"' + dl(0.75) + '>' + esc(series ? '첫 공개' + (q.rep ? ' · ' + q.rep : '') + ' · ' + fullDate(q.day) : fullDate(q.day) + ' 공개') + '</span>' +
    (q.meta ? '<span class="mono tty r5"' + dl(0.9) + '>' + esc(q.meta) + '</span>' : '') +
    (chars.length ? (solo ? '<p class="rsolo">' + rLinks(chars[0]) + '</p>' : '<ul class="rch">' + chars.map((c) => '<li><b>' + esc(c.name || q.name) + '</b>' + rLinks(c) + '</li>').join('') + '</ul>') : '') +
    enter + (U.edit ? '<div class="rxed">' + edBtns('chan', q.id) + '</div>' : '');
}
function rxNoise(label) {
  return '<span class="px r0">' + esc(label || '— NO SIGNAL —') + '</span><span class="mono nz" id="rd-nz">░▒ ·· ▓ ~ ░ ·</span>' +
    '<span class="r6">' + esc(label ? '신호를 맞추는 중이에요. 조금만 더 돌려 보세요.' : T('home.rd.noise', '바늘을 돌려 채널을 찾아보세요. 채널 사이 잡음 속에 단편 봇 방송이 짧게 섞여 있어요.')) + '</span>';
}
function rTag(q) {
  const L = q && q.tag && q.tag.length ? q.tag.slice(0, 3) : ['STATIC ON', 'ALL CHANNELS.', 'KEEP TUNING.'];
  return L.map((l, i) => '<span' + (i === L.length - 1 ? ' class="l"' : '') + '>' + esc(l) + '</span>').join('');
}

let RADIO = null;
function mountRadio() {
  const root = VIEW.querySelector('.radio'), items = radioItems();
  RADIO = null;
  if (!root || !items.length) return () => {};
  const M = radioMap(items), B = radioBands(items.length), N = items.length, st = U.radio;
  const $ = (id) => document.getElementById(id);
  const el = { freq: $('rd-freq'), date: $('rd-date'), ch: $('rd-ch'), knob: $('rd-knob'), tune: $('rd-tune'), scan: $('rd-scan'), rxb: $('rd-rxb'), tag: $('rd-tag'), wave: $('rd-wave'), scale: $('rd-scale'),
    bars: Array.from(root.querySelectorAll('#rd-bars i')), stl: Array.from(root.querySelectorAll('#rd-stl button')), sw: Array.from(root.querySelectorAll('.swl button')) };
  if (!el.wave || !el.scale || !el.tune) return () => {};
  let f = Math.max(0, Math.min(1000, +st.f || 0)), pf = f, hold = 0, gl = null, lt = 0, raf = 0, key = null, lastF = -1, acc = '', scan = false, first = false, endScan = false;
  // the first visit sweeps the dial from the first release to the newest one, then stops
  if (!st.scanned && !REDUCE && !U.edit) { scan = true; first = true; f = 0; pf = 0; }
  st.scanned = true;
  const syncScan = () => { el.scan.setAttribute('aria-pressed', String(scan)); el.scan.textContent = 'SCAN ' + (scan ? 'ON' : 'OFF'); };
  const glideTo = (v) => { scan = false; first = false; endScan = false; hold = 0; gl = { a: f, b: v, k: 0, dur: REDUCE ? 0 : Math.min(1.1, 0.35 + Math.abs(v - f) / 700) }; syncScan(); };
  if (st.target) { const q = items.find((x) => x.id === st.target); st.target = ''; if (q) glideTo(q.v); }
  const wctx = el.wave.getContext('2d'), wim = wctx.createImageData(160, 34), sctx = el.scale.getContext('2d'), sim = sctx.createImageData(410, 16);
  const pen = (im, W, H) => { const d = im.data; return (x, y, c) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const o = (y * W + x) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; }; };
  const wset = pen(wim, 160, 34), sset = pen(sim, 410, 16);
  for (let day = Math.ceil(M.KD[0]); day <= M.KD[M.KD.length - 1]; day++) { // a tick per week, a tall one on the 1st of each month
    const q = ymd(day), x = Math.round(M.toV(day) / 1000 * 409);
    if (q.d === 1) for (let y = 0; y < 11; y++) sset(x, y, [138, 146, 134]);
    else if (day % 7 === 0) for (let y = 5; y < 11; y++) sset(x, y, [70, 77, 68]);
  }
  const base = new Uint8ClampedArray(sim.data);
  const nzT = setInterval(() => {
    const n = document.getElementById('rd-nz');
    if (!n) return;
    const G = '░▒▓█▚▞▖▗▘▝·:;~ㅈㅅㅡ';
    let o = '';
    for (let i = 0; i < 26; i++) o += Math.random() < 0.25 ? ' ' : G[Math.floor(Math.random() * G.length)];
    n.textContent = o;
  }, REDUCE ? 1000 : 140);
  function paint(g, fi) {
    const lock = g.lockS || g.lockB, day = lock ? lock.day : M.toDay(fi), near = !g.lockS && g.ss > 0, nearB = !near && !lock && g.bs > 0;
    el.freq.textContent = mmdd(day);
    el.date.textContent = fullDate(day) + (g.lockS ? ' 첫 공개' + (g.lockS.rep ? ' · ' + g.lockS.rep : '') : g.lockB ? ' 공개 · ' + g.lockB.name : ' · 잡음');
    el.ch.textContent = g.lockS ? 'CH ' + mmdd(g.lockS.day) + ' · ' + g.lockS.name : g.lockB ? 'SHORT WAVE · ' + g.lockB.name : near ? 'CH ' + mmdd(g.st.day) + ' · 지지직…' : nearB ? 'SHORT WAVE · 지지직…' : '— NO SIGNAL —';
    const a = g.lockS || (near && g.ss > 0.4) ? g.st.acc : g.lockB ? '#e6e8e1' : '#9ba197';
    if (a !== acc) { acc = a; root.style.setProperty('--acc', a); }
    const n = Math.round(g.str * 5);
    el.bars.forEach((b, i) => b.classList.toggle('on', i < n));
    el.knob.style.transform = 'rotate(' + Math.round(fi / 1000 * 300 - 150) + 'deg)';
    if (document.activeElement !== el.tune) el.tune.value = String(fi);
    el.tune.setAttribute('aria-valuetext', fullDate(day) + (lock ? ' · ' + lock.name : ''));
    el.stl.forEach((b) => b.classList.toggle('on', !!g.st && g.ss > 0 && b.dataset.id === g.st.id));
    el.sw.forEach((b) => b.setAttribute('aria-current', String(!!g.lockB && b.dataset.id === g.lockB.id)));
    const k = g.lockS ? 'S' + g.lockS.id : g.lockB ? 'B' + g.lockB.id : near ? 'n' + g.st.id : nearB ? 'nb' : 'x';
    if (k === key) return;
    key = k;
    el.rxb.innerHTML = lock ? rxLocked(lock) : rxNoise(near ? 'CH ' + mmdd(g.st.day) + ' ' + g.st.name + ' · 지지직…' : nearB ? 'SHORT WAVE · 지지직…' : '');
    el.tag.innerHTML = rTag(g.lockS);
  }
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    const t = ts / 1000, dt = lt ? Math.min(0.1, Math.max(0, t - lt)) : 0;
    lt = t;
    if (gl) {
      gl.k = gl.dur ? Math.min(1, gl.k + dt / gl.dur) : 1;
      const e = gl.k < 0.5 ? 4 * gl.k * gl.k * gl.k : 1 - Math.pow(-2 * gl.k + 2, 3) / 2;
      f = gl.a + (gl.b - gl.a) * e;
      if (gl.k >= 1) { f = gl.b; gl = null; }
    } else if (scan) {
      if (hold > 0) { hold -= dt; if (hold <= 0 && endScan) { endScan = false; first = false; scan = false; syncScan(); } }
      else {
        f += dt * 110;
        if (f > 1000) { f = 0; pf = -0.01; }
        items.forEach((q, i) => { if (pf < q.v && f >= q.v) { f = q.v; hold = q.kind === 'series' ? 4.5 : 2.2; if (first && i === N - 1) endScan = true; } });
      }
    }
    pf = f; st.f = f;
    const fi = Math.round(f), g = radioSig(items, B, f);
    if (fi !== lastF || key === null) { lastF = fi; paint(g, fi); }
    // waveform window: static that clears into the channel's own wave
    const ac = hx(acc || '#9ba197'), wd = wim.data, tt = REDUCE ? 0 : t, nl = 1 - g.str;
    wd.fill(0);
    for (let x = 0; x < 160; x += 2) wset(x, 17, [30, 36, 30]);
    for (let i = 0; i < Math.floor(nl * 220); i++) wset(Math.floor(Math.random() * 160), Math.floor(Math.random() * 34), Math.random() < 0.5 ? [58, 64, 58] : [96, 104, 94]);
    if (g.str > 0.05) {
      const wave = g.ss >= g.bs ? g.st.wave : 'blip', A = 13 * g.str;
      let py = null;
      for (let x = 0; x < 160; x++) {
        const ph = x * 0.22 + tt * 7;
        let v = wave === 'sine' ? Math.sin(ph) : wave === 'square' ? (Math.sin(ph * 0.7) > 0 ? 1 : -1) * 0.8 : wave === 'saw' ? ((ph * 0.35) % 2) - 1 : wave === 'voice' ? Math.sin(ph * 1.3) * Math.max(0, Math.sin(x * 0.05 + tt * 2.3)) * (0.6 + 0.4 * Math.sin(ph * 0.31)) : Math.sin(ph * 2.2) * (Math.floor(tt * 3) % 2 ? 1 : 0.25);
        v += (Math.random() - 0.5) * nl * 0.9;
        const y = Math.round(17 - v * A);
        wset(x, y, ac);
        if (py !== null) for (let yy = Math.min(py, y) + 1; yy < Math.max(py, y); yy++) wset(x, yy, ac);
        py = y;
      }
    }
    wctx.putImageData(wim, 0, 0);
    // dial: channel bands and short-wave dots over the date ticks
    sim.data.set(base);
    for (const q of items) {
      if (q.kind === 'series') {
        const c = hx(q.acc), on = g.st === q && g.ss > 0, cc = on ? c : c.map((v) => Math.round(v * 0.45));
        for (let x = Math.round((q.v - B.SB) / 1000 * 409); x <= Math.round((q.v + B.SB) / 1000 * 409); x++) { sset(x, 13, cc); sset(x, 14, cc); }
      } else {
        const x = Math.round(q.v / 1000 * 409), c = g.bc === q && g.bs > 0 ? [230, 232, 225] : [111, 119, 109];
        sset(x, 13, c); sset(x + 1, 13, c); sset(x, 14, c); sset(x + 1, 14, c);
      }
    }
    sctx.putImageData(sim, 0, 0);
  }
  RADIO = {
    set: (v) => { scan = false; first = false; endScan = false; gl = null; hold = 0; f = Math.max(0, Math.min(1000, v)); pf = f; syncScan(); },
    seek: (d) => { const c = Math.round(f), nx = d > 0 ? items.find((q) => q.v > c + 2) || items[0] : items.filter((q) => q.v < c - 2).pop() || items[N - 1]; glideTo(nx.v); },
    toggle: () => { scan = !scan; first = false; endScan = false; hold = 0; gl = null; syncScan(); },
    tuneTo: (id) => { const q = items.find((x) => x.id === id); if (q) glideTo(q.v); }
  };
  syncScan();
  raf = requestAnimationFrame(frame);
  if (st.sats) { st.sats = false; requestAnimationFrame(() => { const s = $('sats'); if (s) s.scrollIntoView({ block: 'start' }); }); }
  return () => { cancelAnimationFrame(raf); clearInterval(nzT); RADIO = null; st.f = f; };
}
ACT.seek = (t) => { if (RADIO) RADIO.seek(+t.dataset.d || 1); };
ACT.scan = () => { if (RADIO) RADIO.toggle(); };
ACT.tuneTo = (t) => {
  const id = t.dataset.id;
  closeLayer('menu');
  if (CUR.page === 'home' && RADIO) {
    RADIO.tuneTo(id);
    const rx = document.getElementById('rd-rx');
    if (t.closest('.swl') && rx) { const r = rx.getBoundingClientRect(); if (r.top < 0 || r.top > window.innerHeight - 120) rx.scrollIntoView({ block: 'start', behavior: REDUCE ? 'auto' : 'smooth' }); }
    else { const dv = document.querySelector('.dev'); if (dv && dv.getBoundingClientRect().bottom < 80) dv.scrollIntoView({ block: 'start', behavior: REDUCE ? 'auto' : 'smooth' }); }
  } else { U.radio.target = id; go(''); }
};
ACT.toSats = () => {
  closeLayer('menu');
  if (CUR.page === 'home') { const s = document.getElementById('sats'); if (s) s.scrollIntoView({ block: 'start', behavior: REDUCE ? 'auto' : 'smooth' }); }
  else { U.radio.sats = true; go(''); }
};
IN.tune = (t) => { if (RADIO) RADIO.set(+t.value); };


/* pages */
const hexA = (h, a) => { h = col(h, '#b8f566'); if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; return 'rgba(' + hx(h).join(',') + ',' + a + ')'; };
const pad3 = (n) => String(n).padStart(3, '0');
const charColor = (c) => col(c.color, catColor(c.cat, S.charCats));
const emptyBox = (big, small, k) => '<div class="empty">' + (k ? tx(k + '.b', big, 'span', 'px') + tx(k + '.s', small) : '<span class="px">' + esc(big) + '</span><span>' + esc(small) + '</span>') + '</div>';
const addBar = (txt, btns) => (U.edit ? '<div class="addbar"><p>' + esc(txt) + '</p>' + btns + '</div>' : '');
const bulkBtn = (label, k, id) => '<label class="btn sm">' + esc(label) + '<input type="file" class="sr" accept="image/png,image/jpeg,image/gif,image/webp" multiple data-ch="bulk" data-k="' + k + '"' + (id ? ' data-id="' + esc(id) + '"' : '') + '></label>';
const replaceHash = (h) => { try { history.replaceState(null, '', '#' + h); const r = route(); CUR = r; } catch (e) { /* ignore */ } };

/* home: the radio */
PAGES.home = {
  render() {
    const items = radioItems(), series = items.filter((q) => q.kind === 'series'), shorts = items.filter((q) => q.kind !== 'series');
    const top = '<div class="topline"></div><header class="home-h"><p class="brand mono"><span class="px">' + esc(S.site.name) + '</span><span class="x" aria-hidden="true">✕✕✕</span><span>' + esc(S.site.sub) + '</span>' + tx('home.tag', '— 챗봇 제작 사담', 'span', 'm') + '</p><p class="slogan mono" id="rd-tag">' + rTag(null) + '</p></header>' +
      '<button class="menu-tab" data-act="menu" aria-haspopup="dialog"><span class="px">' + esc(T('menu.tab', 'MENU')) + '</span><span class="v">' + esc(T('menu.tab2', '메뉴')) + '</span></button>';
    const add = U.edit ? '<div class="addbar rd-add"><p>채널과 단편은 첫 공개일 순서로 다이얼에 저절로 놓여요. 지금 잡힌 채널은 아래 수신 칸에서 고칠 수 있어요.</p><button class="btn sm pri" data-act="add" data-k="chan">+ 채널 · 단편 추가</button></div>' : '';
    const sr = '<h1 class="sr">' + esc(S.site.title) + '</h1>';
    if (!items.length) return '<div class="home radio">' + top + '<main class="rwrap">' + emptyBox('NO SIGNAL', '아직 채널이 없어요.') + add + '</main>' + sr + '</div>';
    const M = radioMap(items), months = [];
    for (let d = Math.ceil(M.KD[0]); d <= M.KD[M.KD.length - 1]; d++) { const q = ymd(d); if (q.d === 1) months.push({ v: M.toV(d), t: q.m === 1 ? String(q.y) : q.m + '월', s: q.m === 1 ? "'" + String(q.y).slice(2) : String(q.m) }); }
    const screws = ['l', 'r', 'bl', 'br'].map((c) => '<i class="scr ' + c + '" aria-hidden="true"></i>').join('');
    return '<div class="home radio">' + top + '<main class="rwrap">' +
      tx('home.rd.eb', 'TRANSCEIVER · 공개한 순서대로 · 채널 번호는 첫 공개일', 'p', 'rd-eb px') +
      '<section class="dev" aria-label="무전기">' + screws +
      '<div class="dtop"><div class="disp"><div class="drow"><div><p class="dlab px">FREQ · 첫 공개일</p><p class="freq px"><span id="rd-freq">' + mmdd(M.toDay(U.radio.f)) + '</span><small>MHz</small></p><p class="dline mono" id="rd-date"></p></div>' +
      '<div class="sig"><p class="dlab px">SIGNAL</p><div class="bars" id="rd-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><p class="chl mono" id="rd-ch">— NO SIGNAL —</p></div></div>' +
      '<canvas class="pix" id="rd-wave" width="160" height="34" aria-hidden="true"></canvas></div>' +
      '<div class="grill" aria-hidden="true"><span class="px">' + esc(S.site.name) + '-04</span><span class="px">WORLDLINE RECEIVER</span></div></div>' +
      '<div class="dial"><div class="stl" id="rd-stl">' + series.map((q, i) => '<button data-act="tuneTo" data-id="' + esc(q.id) + '"' + (i % 2 ? ' class="lo"' : '') + ' style="left:' + rPos(q.v) + ';--c:' + q.acc + '"><span class="d px">' + mmdd(q.day) + '</span><span class="n">' + esc(q.name) + '</span></button>').join('') + '</div>' +
      '<div class="scale"><canvas class="pix" id="rd-scale" width="410" height="16" aria-hidden="true"></canvas><input class="tune" id="rd-tune" type="range" min="0" max="1000" step="1" value="' + Math.round(U.radio.f) + '" data-in="tune" aria-label="주파수 다이얼 · 첫 공개일"></div>' +
      '<div class="mon" aria-hidden="true"><span class="yr px">' + ymd(M.KD[0]).y + '</span>' + months.map((m) => '<span style="left:' + rPos(m.v) + '"><b class="l">' + esc(m.t) + '</b><b class="s">' + esc(m.s) + '</b></span>').join('') + '</div></div>' +
      '<div class="ctrls"><button class="btn sm px" data-act="seek" data-d="-1">◀◀ SEEK</button><div class="knob" aria-hidden="true"><i id="rd-knob"></i></div><button class="btn sm px" data-act="seek" data-d="1">SEEK ▶▶</button><button class="btn sm px" id="rd-scan" data-act="scan" aria-pressed="false">SCAN OFF</button>' + tx('home.rd.hint', '바늘을 끌거나 ← → 키로 날짜를 맞춰요', 'p', 'hint mono') + '</div>' +
      '</section>' + add +
      '<div class="recv"><section class="rx" id="rd-rx" aria-label="수신 내용"><p class="lab px">' + tx('home.rd.rx', 'RECEIVED · 수신 내용') + '</p><div class="rxb" id="rd-rxb"></div></section>' +
      '<section class="swv" id="sats" aria-label="단편 봇"><p class="lab px">' + tx('home.rd.sw', 'SHORT WAVE · 단편 봇') + '</p><div class="swl">' +
      shorts.map((q) => '<button data-act="tuneTo" data-id="' + esc(q.id) + '" aria-current="false"><span class="px">' + mmdd(q.day) + '</span><span class="t">' + esc(q.name) + '</span><small class="mono">' + esc(rPlat(q)) + '</small></button>').join('') +
      '</div></section></div></main>' + sr + '</div>';
  },
  mount() { STOP.push(mountRadio()); }
};
// Pages that sit under the channels; the channels themselves come from the radio.
const MENU = [['world', 'ACC', 'ACCORD 세계관', 'WORLD · 2201'], ['memo', 'ACC', 'ACCORD 잡설정', 'CHARACTER MEMO'], ['secret', 'ACC', 'ACCORD 비설 · 본명', 'CLASSIFIED'],
  ['notice', 'BBS', '공지 · 오류 제보', 'NOTICE · REPORT'], ['talk', 'TALK', '잡담', 'TALK'], ['bcut', 'B-CUT', '에셋 B컷', 'ASSET B-CUT'], ['archive', 'ARC', '짤뽑 아카이빙', 'ARCHIVE']];
ACT.menu = () => {
  const items = radioItems(), series = items.filter((q) => q.kind === 'series');
  const sec = (k, l) => '<p class="dsec px">' + esc(T(k, l)) + '</p>';
  const d = layer('menu', '<button class="scrim" data-act="menuClose" aria-label="메뉴 닫기" tabindex="-1"></button><nav class="drawer" role="dialog" aria-modal="true" aria-label="전체 메뉴"><div class="dh"><span class="px">MENU / 메뉴</span><button class="btn sm" data-act="menuClose" aria-label="메뉴 닫기">✕</button></div>' +
    (series.length ? sec('menu.sec1', 'CHANNELS · 첫 공개일') + series.map((q) => '<button class="mi" data-act="tuneTo" data-id="' + esc(q.id) + '"><span class="px">' + mmdd(q.day) + '</span><span><b>' + esc(q.name) + '</b><small>' + esc(q.rep ? '첫 공개 · ' + q.rep : fullDate(q.day)) + '</small></span><span aria-hidden="true">→</span></button>').join('') : '') +
    (items.length > series.length ? '<button class="mi" data-act="toSats"><span class="px">S.W.</span><span><b>' + esc(T('menu.sw', '단편 봇 모음')) + '</b><small>SHORT WAVE</small></span><span aria-hidden="true">↓</span></button>' : '') +
    sec('menu.sec2', 'PAGES · 페이지') +
    MENU.map(([k, n, l, s]) => '<a class="mi" href="#' + k + '"><span class="px">' + n + '</span><span><b>' + esc(T('menu.' + k, l)) + '</b><small>' + esc(T('menu.' + k + '.s', s)) + '</small></span><span aria-hidden="true">→</span></a>').join('') +
    '<p class="tail">' + esc(T('menu.tail', 'EVERY CHANNEL IS A FIRST DAY. STAY TUNED.')) + (U.owner ? '<br>' + admLink() : '') + '</p></nav>', 'menuClose');
  const dr = d.querySelector('.drawer');
  requestAnimationFrame(() => requestAnimationFrame(() => { dr.classList.add('on'); const f = dr.querySelector('.mi'); if (f) f.focus(); }));
};
ACT.menuClose = () => { closeLayer('menu'); const b = APP.querySelector('.menu-tab'); if (b) b.focus(); };

/* world */
const KINDS = [['text', '글 (제목 + 본문)'], ['timeline', '연표'], ['cards', '카드'], ['glossary', '용어 사전']];
function tabBody(t) {
  if (!t) return emptyBox('EMPTY', '아직 탭이 없어요.') + (U.edit ? '<div class="addbar"><p>탭을 먼저 만들어 주세요.</p><button class="btn sm pri" data-act="add" data-k="wtab">+ 탭 추가</button></div>' : '');
  const it = t.items, ed = (x) => edBtns('witem', t.id + '~' + x.id, true);
  let h = U.edit ? '<div class="addbar" style="margin:0 0 20px"><p>“' + esc(t.label) + '” 탭 · ' + esc((KINDS.find((k) => k[0] === t.kind) || KINDS[0])[1]) + '</p><button class="btn sm pri" data-act="add" data-k="witem" data-id="' + esc(t.id) + '">+ 항목</button><button class="btn sm" data-act="edit" data-k="wtab" data-id="' + esc(t.id) + '">탭 이름·모양</button><button class="btn sm" data-act="mv" data-k="wtab" data-id="' + esc(t.id) + '" data-d="-1" aria-label="탭을 앞으로">←</button><button class="btn sm" data-act="mv" data-k="wtab" data-id="' + esc(t.id) + '" data-d="1" aria-label="탭을 뒤로">→</button><button class="btn sm dan" data-act="del" data-k="wtab" data-id="' + esc(t.id) + '">탭 삭제</button></div>' : '';
  if (!it.length) return h + emptyBox('EMPTY', '아직 내용이 없어요.');
  if (t.kind === 'timeline') return h + '<div class="tl">' + it.map((x) => '<article class="row"><div class="yr">' + esc(x.t) + '</div><div><h3>' + esc(x.s) + '</h3>' + paras(x.b) + ed(x) + '</div></article>').join('') + '</div>';
  if (t.kind === 'cards') return h + '<div class="cards">' + it.map((x) => '<article class="card" style="--c:' + col(x.c, '#b8f566') + '"><h3>' + esc(x.t) + (x.s ? '<small>' + esc(x.s) + '</small>' : '') + '</h3>' + paras(x.b) + ed(x) + '</article>').join('') + '</div>';
  if (t.kind === 'glossary') return h + '<dl class="gl">' + it.map((x) => '<dt>' + esc(x.t) + (x.s ? '<small>' + esc(x.s) + '</small>' : '') + '</dt><dd>' + paras(x.b) + ed(x) + '</dd>').join('') + '</dl>';
  return h + it.map((x) => '<article class="blk"><h3>' + esc(x.t) + (x.s ? '<small>' + esc(x.s) + '</small>' : '') + '</h3><div>' + paras(x.b) + ed(x) + '</div></article>').join('');
}
function pinInfo(p) {
  if (!p) return tx('world.pinph', '지도의 점이나 아래 이름을 누르면 설명이 나와요.', 'span', 'ph');
  return '<b style="color:' + col(p.color, '#b8f566') + '">' + esc(p.name) + '</b><small>' + esc(p.sub) + '</small><span>' + esc(p.desc) + '</span>';
}
PAGES.world = {
  render() {
    const W = S.world, tabs = W.tabs, cur = tabs.find((t) => t.id === U.world.tab) || tabs[0], pin = W.pins.find((p) => p.id === U.world.pin);
    const map = '<section class="aus" aria-label="어코드 지도"><div class="top"><span><b>' + tx('world.map1', 'FORMER AUSTRALIA') + '</b> · ' + tx('world.map2', 'ACCORD TERRITORY') + '</span>' + tx('world.map3', 'GRID 5° · SCAN 2201') + '</div>' +
      '<div class="mapbox"><canvas class="pix" id="aus" width="' + AM.W + '" height="' + AM.H + '" role="img" aria-label="구 오스트레일리아 도트 지도. 잿빛 대지 위에 동부 급수망만 초록빛이고, 내륙 아래로 대찬정분지가 푸르게 깔려 있다. 바다는 죽어서 탁하다."></canvas>' +
      W.pins.map((p) => { const [x, y] = ausPos(+p.lon || 0, +p.lat || 0); return '<button class="pin" data-act="pin" data-id="' + esc(p.id) + '" data-d="' + esc(/^[lrtb]$/.test(p.dir) ? p.dir : 'r') + '" style="left:' + x + '%;top:' + y + '%;--c:' + col(p.color, '#b8f566') + '" aria-label="' + esc(p.name + ' ' + (p.sub || '')) + '"><i></i><span aria-hidden="true">' + esc(p.name) + '</span></button>'; }).join('') + '</div>' +
      '<div class="pinfo" id="pinfo" aria-live="polite">' + pinInfo(pin) + '</div>' +
      '<div class="pchips">' + W.pins.map((p) => '<button class="chip" data-act="pin" data-id="' + esc(p.id) + '" aria-pressed="' + (pin === p) + '">' + esc(p.name) + '</button>').join('') + '</div>' +
      '<div class="legend"><span><i style="background:#55544c"></i>' + tx('world.lg1', '잿빛 대지') + '</span><span><i style="background:#456a31;box-shadow:inset 0 0 0 2px #b8f566"></i>' + tx('world.lg2', '어코드 급수망') + '</span><span><i style="background:#3f7fa3"></i>' + tx('world.lg3', '대찬정분지 · Blue Below') + '</span><span><i style="background:#111c19;box-shadow:inset 0 0 0 1px #3a3f3a"></i>' + tx('world.lg4', '죽은 바다') + '</span></div>' +
      (U.edit ? '<div class="addbar" style="margin:0;border-width:1px 0 0"><p>핀은 경도·위도로 자리를 잡아요.</p><button class="btn sm" data-act="pins">지도 핀 편집</button></div>' : '') + '</section>';
    const tabsH = '<div class="tabs" role="tablist" aria-label="세계관 분류">' + tabs.map((t) => '<button role="tab" id="tab-' + esc(t.id) + '" aria-controls="tp" aria-selected="' + (t === cur) + '" tabindex="' + (t === cur ? 0 : -1) + '" data-act="wtab" data-id="' + esc(t.id) + '">' + esc(t.label) + '</button>').join('') + (U.edit ? '<button data-act="add" data-k="wtab" style="color:var(--lime)">+ 탭</button>' : '') + '</div>';
    return nav('world') + '<main class="wrap">' +
      head({ k: 'world', mk: false, eb: '00 · WORLD · YEAR 2201', en: 'ACCORD', ko: '세계관', meta: W.meta.map((m) => [m.k, m.v]), extra: '<p class="lead">' + esc(W.lead) + '</p><p class="motto">“' + esc(S.site.motto) + '”</p>' + (U.edit ? '<div class="ed" style="margin-top:14px"><button class="btn sm" data-act="worldHead">소개 글·오른쪽 정보 수정</button></div>' : '') }) +
      map + tabsH + '<section class="tp" id="tp" role="tabpanel"' + (cur ? ' aria-labelledby="tab-' + esc(cur.id) + '"' : '') + '>' + tabBody(cur) + '</section>' +
      foot(['memo', '이 세계의 사람들 — 잡설정']) + '</main>';
  },
  mount() { STOP.push(mountAus(document.getElementById('aus'))); }
};
ACT.wtab = (t) => { U.world.tab = t.dataset.id; render(true); };
ACT.pin = (t) => {
  U.world.pin = U.world.pin === t.dataset.id && t.classList.contains('chip') ? '' : t.dataset.id;
  const p = S.world.pins.find((x) => x.id === U.world.pin), box = document.getElementById('pinfo');
  if (box) box.innerHTML = pinInfo(p);
  APP.querySelectorAll('.pchips .chip').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === U.world.pin)));
};

/* notice */
const sortedPosts = () => S.notice.posts.map((p, i) => [p, i]).sort((a, b) => String(b[0].date || '').localeCompare(String(a[0].date || '')) || a[1] - b[1]).map((x) => x[0]);
const noticeHead = (posts) => head({ k: 'notice', eb: '01 · NOTICE', en: 'NOTICE', ko: '업데이트 공지', desc: '봇 업데이트, 사이트 소식, 에셋 작업 기록을 모아 둬요.', meta: [['POSTS', String(posts.length)], ['LATEST', posts[0] ? posts[0].date : '—']] });
function noticeTabs(cur) {
  if (!boardOn() && !U.edit) return '';
  const n = REP.list ? REP.list.length : null;
  return '<nav class="ntabs" aria-label="공지와 오류 제보"><a href="#notice"' + (cur === 'n' ? ' aria-current="page"' : '') + '>' + esc(T('notice.tab1', '공지')) + '<small>' + S.notice.posts.length + '</small></a><a href="#notice-report"' + (cur === 'r' ? ' aria-current="page"' : '') + '>' + esc(T('notice.tab2', '오류 제보')) + (n != null ? '<small>' + n + '</small>' : '') + '</a></nav>';
}
const boardOff = () => (U.owner ? '<div class="empty"><span class="px">NOT CONNECTED</span><span>오류 제보와 잡담 좋아요는 아래 막대의 “사이트 설정” 창에서 Supabase를 연결하면 켜져요. 연결 전까지 방문자에게는 이 탭이 안 보여요.</span></div>' : emptyBox('COMING SOON', '오류 제보 게시판은 준비 중이에요.'));
const repState = (r) => (r.status === 'done' ? ['ok', '해결'] : r.replied_at ? ['ok', '답변 완료'] : ['', '확인 중']);
function adminCheckBar() { return U.owner && !REP.admin ? '<div class="addbar" style="margin:0 0 14px"><p>비밀글을 보고 답변하려면 관리 확인이 한 번 필요해요.</p><button class="btn sm" data-act="rAdmin">관리 확인</button></div>' : ''; }
function boardList() {
  if (!boardOn()) return boardOff();
  const rows = repRows();
  const body = REP.list == null ? (REP.err ? emptyBox('ERROR', REP.err) : '<p class="rload">불러오는 중…</p>')
    : rows.length ? '<div class="rlist" role="list">' + rows.map((r) => {
      const o = REP.opened[r.id], see = !!REP.admin || !!o, st = repState(r);
      return '<div class="rrow" role="listitem"><a href="#notice-report-' + r.id + '"><span class="no">#' + r.id + '</span><span class="tt">' + (r.secret ? '<i class="lock" aria-label="비밀글">🔒</i>' : '') + esc(r.secret && !see ? T('report.secret', '비밀글이에요') : (o ? o.title : r.title)) + '</span><span class="nm">' + esc(r.name) + '</span><span class="dt">' + esc(fmtTime(r.created_at).slice(0, 10)) + '</span><span class="st ' + st[0] + '">' + st[1] + '</span></a></div>';
    }).join('') + '</div>' : emptyBox('NO REPORT', '아직 제보가 없어요.', 'report.empty');
  return '<section class="rboard"><div class="rtop">' + tx('report.intro', '봇이나 사이트에서 이상한 점을 발견하면 알려 주세요. 비밀글로 쓰면 쓴 사람과 관리자만 볼 수 있어요.', 'p', 'rintro') + '<button class="btn pri" data-act="rWrite">✎ ' + esc(T('report.write', '오류 제보하기')) + '</button></div>' + adminCheckBar() + (REP.admin ? '<p class="rnote">관리자로 보고 있어요 · 비밀글도 보여요</p>' : '') + body + '</section>';
}
function boardView(id) {
  if (!boardOn()) return boardOff();
  const back = '<a class="btn sm" href="#notice-report">← 제보 목록</a>';
  if (REP.list == null) return '<section class="rboard">' + back + (REP.err ? emptyBox('ERROR', REP.err) : '<p class="rload">불러오는 중…</p>') + '</section>';
  const base = repRows().find((r) => +r.id === id);
  if (!base) return '<section class="rboard">' + back + emptyBox('NOT FOUND', '지워졌거나 없는 제보예요.') + '</section>';
  const r = REP.opened[id] || base, locked = base.secret && !REP.admin && !REP.opened[id];
  let h = '<article class="rpost">' + back + adminCheckBar().replace('margin:0 0 14px', 'margin:18px 0 0') + '<p class="eyebrow" style="margin-top:22px">#' + r.id + ' · ' + esc(r.name) + ' · ' + esc(fmtTime(r.created_at)) + (r.secret ? ' · 🔒 비밀글' : '') + ' · ' + repState(r)[1] + '</p>';
  if (locked) h += '<h1>' + esc(T('report.secret', '비밀글이에요')) + '</h1><div class="ropen"><label for="ro-p">글을 쓸 때 넣은 비밀번호를 넣으면 보여요.</label><div class="row"><input id="ro-p" type="password" maxlength="64" autocomplete="off"><button class="btn pri" data-act="rOpen" data-id="' + r.id + '">열기</button></div><p class="hint" id="ro-s" role="status"></p></div>';
  else h += '<h1>' + esc(r.title) + '</h1>' + paras(r.body) + (r.reply ? '<div class="rreply"><b>관리자 답변</b>' + paras(r.reply) + '<small>' + esc(fmtTime(r.replied_at)) + '</small></div>' : '');
  if (U.owner && REP.admin) h += '<div class="radmin"><label for="rr-t">답변 (비우면 답변을 지워요)</label><textarea id="rr-t" rows="4" maxlength="3000">' + esc(r.reply || '') + '</textarea><label class="lgk"><input type="checkbox" id="rr-d"' + (r.status === 'done' ? ' checked' : '') + '> 해결로 표시</label><div class="row"><button class="btn pri" data-act="rReply" data-id="' + r.id + '">답변 저장</button><button class="btn dan" data-act="rDel" data-id="' + r.id + '">이 제보 지우기</button></div></div>';
  else if (base.has_pw) h += '<div class="row" style="margin-top:24px"><button class="btn sm dan" data-act="rDel" data-id="' + r.id + '">내 글 지우기</button></div>';
  return h + '</article>';
}
PAGES.notice = {
  mount(sub) { if (boardOn()) loadReports(); },
  render(sub) {
    const N = S.notice, posts = sortedPosts(), rep = /^report(?:-(\d+))?$/.exec(sub || ''), p = !rep && sub && posts.find((x) => x.id === sub);
    if (rep) return nav('notice') + '<main class="wrap">' + noticeHead(posts) + noticeTabs('r') + (rep[1] ? boardView(+rep[1]) : boardList()) + foot(['bcut', '에셋 B컷']) + '</main>';
    if (p) {
      const i = posts.indexOf(p), newer = posts[i - 1], older = posts[i + 1];
      return nav('notice') + '<main class="wrap"><article class="post" style="padding-top:32px"><a class="btn sm" href="#notice">← 목록</a>' +
        '<p class="eyebrow" style="margin-top:24px"><span class="tag">' + esc(p.cat || '미분류') + '</span> &nbsp;' + esc(p.date) + '</p><h1>' + esc(p.title) + '</h1>' + edBtns('notice', p.id) +
        (p.img ? '<button class="shotb" data-act="lbx" data-img="' + esc(p.img) + '" data-cap="' + esc(p.title) + '" aria-label="사진 크게 보기">' + img(p.img, p.title) + '</button>' : '') + paras(p.body) +
        '<nav class="pn" aria-label="다른 공지">' + (older ? '<a href="#notice-' + esc(older.id) + '">← ' + esc(older.title) + '</a>' : '<span></span>') + (newer ? '<a href="#notice-' + esc(newer.id) + '">' + esc(newer.title) + ' →</a>' : '') + '</nav></article></main>';
    }
    const cur = U.notice.cat, list = cur ? posts.filter((x) => x.cat === cur) : posts, cnt = (c) => posts.filter((x) => x.cat === c).length;
    const cats = '<div class="cats" role="group" aria-label="분류"><button data-act="cat" data-k="notice" data-v="" aria-pressed="' + !cur + '">전체<small>' + posts.length + '</small></button>' + N.cats.map((c) => '<button data-act="cat" data-k="notice" data-v="' + esc(c) + '" aria-pressed="' + (cur === c) + '">' + esc(c) + '<small>' + cnt(c) + '</small></button>').join('') + '</div>';
    const rows = list.map((x) => '<div class="nrow" role="listitem"><a href="#notice-' + esc(x.id) + '"><span class="dt">' + esc(x.date) + '</span><span class="tag">' + esc(x.cat || '미분류') + '</span><span class="tt">' + esc(x.title) + (daysAgo(x.date) < 14 ? '<span class="new">NEW</span>' : '') + '</span><span class="ar" aria-hidden="true">→</span></a>' + edBtns('notice', x.id) + '</div>').join('');
    return nav('notice') + '<main class="wrap">' + noticeHead(posts) + noticeTabs('n') +
      '<div class="nl"><div>' + cats + (U.edit ? '<button class="btn sm" data-act="cats" data-k="notice" style="margin-top:10px">분류 편집</button>' : '') + '</div><div>' +
      (U.edit ? '<div class="addbar" style="margin:0 0 12px"><p>날짜가 최신인 글이 위로 올라가요.</p><button class="btn sm pri" data-act="add" data-k="notice">+ 새 공지</button></div>' : '') +
      (rows ? '<div role="list">' + rows + '</div>' : emptyBox('NO POST', '아직 공지가 없어요.', 'notice.empty')) + '</div></div>' + foot(['bcut', '에셋 B컷']) + '</main>';
  }
};

/* talk (잡담): the owner's casual posts, visitors can leave a like */
const sortedTalk = () => S.talk.posts.map((p, i) => [p, i]).sort((a, b) => String(b[0].date || '').localeCompare(String(a[0].date || '')) || a[1] - b[1]).map((x) => x[0]);
const talkText = (p) => (p.blocks.find((b) => b.text.trim()) || { text: '' }).text;
const talkImg = (p) => (p.blocks.find((b) => b.img) || {}).img;
PAGES.talk = {
  mount(sub) { loadLikes(sub ? [sub] : S.talk.posts.map((p) => p.id)); },
  render(sub) {
    const posts = sortedTalk(), p = sub && posts.find((x) => x.id === sub);
    if (p) {
      const i = posts.indexOf(p), newer = posts[i - 1], older = posts[i + 1];
      const body = p.blocks.map((b) => (b.img ? '<figure class="tfig"><button data-act="lbx" data-img="' + esc(b.img) + '" data-cap="' + esc(p.title) + '" aria-label="사진 크게 보기"><img src="' + esc(BLOB(b.img)) + '" alt="" loading="lazy"></button></figure>' : '') + (b.text.trim() ? paras(b.text) : '')).join('');
      return nav('talk') + '<main class="wrap"><article class="post tpost" style="padding-top:32px"><a class="btn sm" href="#talk">← 목록</a><p class="eyebrow" style="margin-top:24px">' + esc(p.date) + '</p><h1>' + esc(p.title || '제목 없음') + '</h1>' + edBtns('talk', p.id) + body +
        '<div class="tlike">' + likeBtn(p.id, true) + '</div><nav class="pn" aria-label="다른 잡담">' + (older ? '<a href="#talk-' + esc(older.id) + '">← ' + esc(older.title) + '</a>' : '<span></span>') + (newer ? '<a href="#talk-' + esc(newer.id) + '">' + esc(newer.title) + ' →</a>' : '') + '</nav></article></main>';
    }
    const cards = posts.map((x) => {
      const im = talkImg(x), sn = talkText(x);
      return '<article class="tcard"><a href="#talk-' + esc(x.id) + '">' + (im ? '<div class="im"><img src="' + esc(BLOB(im)) + '" alt="" loading="lazy"></div>' : '') + '<div class="tb2"><span class="dt">' + esc(x.date) + '</span><b class="tt">' + esc(x.title || '제목 없음') + '</b>' + (sn ? '<span class="sn">' + esc(sn.slice(0, 160)) + '</span>' : '') + '</div></a>' +
        '<div class="tfoot">' + likeBtn(x.id) + edBtns('talk', x.id) + '</div></article>';
    }).join('');
    return nav('talk') + '<main class="wrap">' + head({ k: 'talk', eb: '06 · TALK', en: 'TALK', ko: '잡담', desc: '작업하다 생긴 잡담이랑 근황을 적어 둬요. 마음에 들면 ♥를 눌러 주세요.', meta: [['POSTS', String(posts.length)]] }) +
      addBar('날짜가 최신인 글이 위로 올라가요. 글과 사진을 순서대로 넣을 수 있어요.' + (boardOn() ? '' : ' 좋아요 버튼은 “사이트 설정” 창에서 Supabase를 연결하면 보여요.'), '<button class="btn sm pri" data-act="add" data-k="talk">+ 새 잡담</button>') +
      (cards ? '<div class="tcards">' + cards + '</div>' : emptyBox('NO POST', '아직 잡담이 없어요.', 'talk.empty')) + foot(['notice', '업데이트 공지']) + '</main>';
  }
};

/* B-cut: bundles of pictures inside each category */
const bcutList = () => (U.bcut.cat ? S.bcut.items.filter((x) => x.cat === U.bcut.cat) : S.bcut.items);
const shotTotal = (list) => list.reduce((n, x) => n + x.shots.length, 0);
function bundlePage(x) {
  const list = bcutList(), sib = list.indexOf(x) >= 0 ? list : S.bcut.items, i = sib.indexOf(x), prev = sib[i - 1], next = sib[i + 1];
  const mv = (j, d, l, a) => '<button class="btn sm" data-act="shotMv" data-id="' + esc(x.id) + '" data-v="' + j + '" data-d="' + d + '" aria-label="' + a + '">' + l + '</button>';
  const cells = x.shots.map((s, j) => '<figure class="gcell"><button data-act="gal" data-k="bcut" data-id="' + esc(x.id) + '" data-v="' + j + '" aria-label="' + esc((s.cap || x.name || 'B컷') + ' 크게 보기') + '"' + (s.img ? '' : ' disabled') + '>' + img(s.img, s.cap || x.name, pad2(j + 1)) + '</button>' + (s.cap ? '<figcaption>' + esc(s.cap) + '</figcaption>' : '') +
    (U.edit ? '<div class="ed">' + mv(j, -1, '←', '앞으로') + mv(j, 1, '→', '뒤로') + '<button class="btn sm dan" data-act="shotRm" data-id="' + esc(x.id) + '" data-v="' + j + '">빼기</button></div>' : '') + '</figure>').join('');
  return nav('bcut') + '<main class="wrap"><div style="padding-top:28px"><a class="btn sm" href="#bcut">← 목록</a></div>' +
    head({ eb: (x.cat || '미분류') + (x.date ? ' · ' + x.date : '') + ' · B-CUT', en: 'B-CUT', ko: x.name || '이름 없는 묶음', desc: x.note, meta: [['FILES', String(x.shots.length)]],
      extra: '<div class="ed" style="margin-top:16px">' + (x.shots.some((s) => s.img) ? '<button class="btn sm pri" data-act="gal" data-k="bcut" data-id="' + esc(x.id) + '" data-v="0">▶ 넘겨 보기</button>' : '') + (U.edit ? edBtns('bcut', x.id) : '') + '</div>' }) +
    addBar('사진을 여러 장 고르면 이 묶음 끝에 붙어요. 사진 설명은 “수정”에서 써요.', bulkBtn('사진 더 올리기', 'bshots', x.id)) +
    (cells ? '<div class="gal-grid">' + cells + '</div>' : emptyBox('EMPTY', '아직 사진이 없어요.')) +
    '<nav class="pn" aria-label="다른 묶음">' + (prev ? '<a href="#bcut-' + esc(prev.id) + '">← ' + esc(prev.name || '이전 묶음') + '</a>' : '<span></span>') + (next ? '<a href="#bcut-' + esc(next.id) + '">' + esc(next.name || '다음 묶음') + ' →</a>' : '') + '</nav></main>';
}
PAGES.bcut = {
  render(sub) {
    const B = S.bcut, all = B.items, x = sub && all.find((y) => y.id === sub);
    if (x) return bundlePage(x);
    const list = bcutList();
    const cards = list.map((y) => {
      const cover = (y.shots.find((s) => s.img) || {}).img, n = y.shots.length;
      return '<article class="bund' + (n > 1 ? ' many' : '') + '"><a href="#bcut-' + esc(y.id) + '"><div class="im">' + img(cover, y.name, 'NO IMAGE') + (n ? '<span class="n">' + n + '장</span>' : '') + '</div><div class="cap"><b>' + esc(y.name || '이름 없는 묶음') + '</b><span>' + esc(y.cat || '미분류') + (y.date ? ' · ' + esc(y.date) : '') + '</span></div></a>' + (U.edit ? '<div class="ed">' + edBtns('bcut', y.id, true) + '</div>' : '') + '</article>';
    }).join('');
    return nav('bcut') + '<main class="wrap">' + head({ k: 'bcut', eb: '02 · ASSET', en: 'B-CUT', ko: '에셋 B컷', desc: '본편에 못 들어간 표정, 의상, 배경, 러프를 묶음으로 모아 둬요.', meta: [['BUNDLES', String(all.length)], ['FILES', String(shotTotal(all))]] }) +
      '<div class="tb"><span class="path">' + tx('bcut.path', 'C:\\ACCORD\\ASSET\\B-CUT\\') + '<b>' + esc(U.bcut.cat || 'ALL') + '</b></span>' + catChips('bcut', B.cats, all, U.bcut.cat) + '<span class="cnt">' + list.length + ' bundles</span></div>' +
      addBar('분류를 고른 다음 묶음을 만들고, 묶음마다 사진을 여러 장 올려요. 예: 5k 기념샷 → HOUND-13 묶음, 발렌타인 묶음', '<button class="btn sm pri" data-act="add" data-k="bcut">+ 새 묶음</button>') +
      (cards ? '<div class="bunds">' + cards + '</div>' : emptyBox('EMPTY FOLDER', '이 분류에는 아직 묶음이 없어요.', 'bcut.empty')) +
      foot(['archive', '짤뽑 아카이빙']) + '</main>';
  }
};
function shotsOf(k, id) { const o = k === 'vol' ? S.archive.vols.find((y) => y.id === id) : S.bcut.items.find((y) => y.id === id); return o ? o.shots : null; }
ACT.shotMv = (t) => { const a = shotsOf('bcut', t.dataset.id), i = +t.dataset.v, j = i + +t.dataset.d; if (!a || j < 0 || j >= a.length) return; const x = a[i]; a[i] = a[j]; a[j] = x; markDirty(); render(true); };
ACT.shotRm = async (t) => { const a = shotsOf('bcut', t.dataset.id), i = +t.dataset.v; if (!a || !a[i]) return; if (!(await ask('이 사진을 묶음에서 뺄까요?\n저장하기 전이라면 “되돌리기”로 살릴 수 있어요.', '빼기', true))) return; a.splice(i, 1); markDirty(); render(true); };

/* gallery viewer: swipe, arrow keys or thumbnails through one bundle */
let GAL = null, SWX = null;
function galData(k, id) {
  if (k === 'vol') { const v = S.archive.vols.find((y) => y.id === id); return v ? { title: v.title, list: v.shots.filter((s) => s.img).map((s) => ({ img: s.img, cap: s.line, sub: s.memo })) } : null; }
  const x = S.bcut.items.find((y) => y.id === id); return x ? { title: x.name || 'B컷', list: x.shots.filter((s) => s.img).map((s) => ({ img: s.img, cap: s.cap, sub: '' })) } : null;
}
function drawGal() {
  const g = GAL && galData(GAL.k, GAL.id);
  if (!g || !g.list.length) { ACT.galClose(); return; }
  GAL.i = Math.max(0, Math.min(GAL.i, g.list.length - 1));
  const s = g.list[GAL.i], many = g.list.length > 1;
  const d = layer('gal', '<div class="gal" role="dialog" aria-modal="true" aria-label="' + esc(g.title) + ' 넘겨 보기"><div class="gtop"><span class="gt">' + esc(g.title) + '</span><span class="gc">' + pad2(GAL.i + 1) + ' / ' + pad2(g.list.length) + '</span><button class="gx" data-act="galClose" aria-label="닫기">✕</button></div>' +
    '<div class="gstage"><img src="' + esc(BLOB(s.img)) + '" alt="' + esc(s.cap || g.title) + '" draggable="false">' + (many ? '<button class="gnav l" data-act="galGo" data-d="-1" aria-label="이전 사진">‹</button><button class="gnav r" data-act="galGo" data-d="1" aria-label="다음 사진">›</button>' : '') + '</div>' +
    (s.cap || s.sub ? '<p class="gcap">' + esc(s.cap || '') + (s.sub ? '<small>' + esc(s.sub) + '</small>' : '') + '</p>' : '') +
    (many ? '<div class="gth">' + g.list.map((t, j) => '<button data-act="galTo" data-v="' + j + '" aria-label="' + (j + 1) + '번째 사진" aria-current="' + (j === GAL.i) + '"><img src="' + esc(BLOB(t.img)) + '" alt="" loading="lazy" draggable="false"></button>').join('') + '</div>' : '') + '</div>', 'galClose');
  const th = d.querySelector('.gth [aria-current=true]'); if (th) th.scrollIntoView({ block: 'nearest', inline: 'center' });
  const f = d.querySelector(GAL.focus || '.gx') || d.querySelector('.gx'); if (f) f.focus({ preventScroll: true });
}
function galStep(dd, focus) { if (!GAL) return; const g = galData(GAL.k, GAL.id); if (!g || g.list.length < 2) return; GAL.i = (GAL.i + dd + g.list.length) % g.list.length; GAL.focus = focus || ''; drawGal(); }
ACT.gal = (t) => { const k = t.dataset.k, id = t.dataset.id, j = +t.dataset.v || 0, a = shotsOf(k, id); if (!a) return; GAL = { k, id, i: a.slice(0, j).filter((s) => s.img).length, focus: '' }; drawGal(); };
ACT.galGo = (t) => galStep(+t.dataset.d, '.gnav.' + (+t.dataset.d < 0 ? 'l' : 'r'));
ACT.galTo = (t) => { if (!GAL) return; GAL.i = +t.dataset.v; GAL.focus = '.gth [aria-current=true]'; drawGal(); };
ACT.galClose = () => { closeLayer('gal'); GAL = null; };
APP.addEventListener('pointerdown', (e) => { SWX = e.target.closest && e.target.closest('.gstage') && !e.target.closest('button') ? { x: e.clientX, y: e.clientY } : null; });
APP.addEventListener('pointerup', (e) => { if (!SWX) return; const dx = e.clientX - SWX.x, dy = e.clientY - SWX.y; SWX = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) galStep(dx < 0 ? 1 : -1); });
APP.addEventListener('pointercancel', () => { SWX = null; });

/* archive */
PAGES.archive = {
  render(sub) {
    const A = S.archive, vols = A.vols, v = sub && vols.find((x) => x.id === sub);
    if (v) {
      const i = vols.indexOf(v), prev = vols[i - 1], next = vols[i + 1], c = col(v.color, '#b8f566');
      const shots = v.shots.map((s, j) => '<figure class="shot"><button data-act="gal" data-k="vol" data-id="' + esc(v.id) + '" data-v="' + j + '"' + (s.img ? '' : ' disabled') + ' aria-label="크게 보기">' + img(s.img, s.line || v.title + ' ' + (j + 1), 'SHOT ' + pad2(j + 1)) + '</button><figcaption><span class="ln">' + esc(s.line) + '</span><span class="mm">' + esc(s.memo) + '</span></figcaption></figure>').join('');
      return nav('archive') + '<main class="wrap" style="--c:' + c + '"><div style="padding-top:28px"><a class="btn sm" href="#archive">← 목록</a></div>' +
        head({ eb: 'VOL.' + pad2(i + 1) + ' · ' + (v.cat || '미분류') + ' · ' + (v.date || ''), en: 'VOL.' + pad2(i + 1), ko: v.title, desc: v.intro, meta: [['SHOTS', String(v.shots.length)], ['TAGS', (v.tags || []).join(' · ') || '—']], extra: '<div class="ed" style="margin-top:14px">' + (v.shots.some((s) => s.img) ? '<button class="btn sm pri" data-act="gal" data-k="vol" data-id="' + esc(v.id) + '" data-v="0">▶ 넘겨 보기</button>' : '') + (U.edit ? edBtns('vol', v.id) : '') + '</div>' }) +
        addBar('짤을 여러 장 고르면 이 VOL 끝에 붙어요. 문구는 “수정”에서 써요.', bulkBtn('짤 여러 장 추가', 'shots', v.id)) +
        (shots ? '<div class="shots">' + shots + '</div>' : emptyBox('NO SHOT', '아직 짤이 없어요.')) +
        '<nav class="pn" aria-label="다른 VOL">' + (prev ? '<a href="#archive-' + esc(prev.id) + '">← VOL.' + pad2(i) + ' ' + esc(prev.title) + '</a>' : '<span></span>') + (next ? '<a href="#archive-' + esc(next.id) + '">VOL.' + pad2(i + 2) + ' ' + esc(next.title) + ' →</a>' : '') + '</nav></main>';
    }
    const list = U.archive.cat ? vols.filter((x) => x.cat === U.archive.cat) : vols, total = vols.reduce((n, x) => n + x.shots.length, 0);
    const cards = list.map((x) => {
      const n = vols.indexOf(x) + 1, c = col(x.color, '#b8f566'), cover = (x.shots.find((s) => s.img) || {}).img;
      return '<article class="vol" style="--c:' + c + ';--dot:' + hexA(c, 0.3) + '"><a href="#archive-' + esc(x.id) + '"><div class="vtop">' + (cover ? '<img src="' + esc(BLOB(cover)) + '" alt="" loading="lazy">' : '') + '<span class="n"><small>VOL.</small>' + pad2(n) + '</span></div>' +
        '<div class="vb"><span class="m">' + esc(x.date) + ' · ' + esc(x.cat || '미분류') + '</span><span class="vt">' + esc(x.title) + '</span><span class="tg">' + (x.tags || []).map((g) => '#' + esc(g)).join(' ') + '</span><span class="m">' + x.shots.length + ' SHOTS</span></div></a>' + (U.edit ? '<div class="ed">' + edBtns('vol', x.id, true) + '</div>' : '') + '</article>';
    }).join('');
    return nav('archive') + '<main class="wrap">' + head({ k: 'archive', eb: '03 · ARCHIVE', en: 'ARCHIVE', ko: '짤뽑 아카이빙', desc: '봇에서 뽑은 장면을 권(VOL)마다 묶어 둬요.', meta: [['VOLUMES', String(vols.length)], ['SHOTS', String(total)]] }) +
      '<div style="margin-top:24px">' + catChips('archive', A.cats, vols, U.archive.cat) + '</div>' +
      addBar('VOL을 만든 다음, 안에 들어가서 짤을 여러 장 한 번에 올릴 수 있어요.', '<button class="btn sm pri" data-act="add" data-k="vol">+ 새 VOL</button>') +
      (cards ? '<div class="vols">' + cards + '</div>' : emptyBox('NO VOLUME', '아직 묶은 짤이 없어요.', 'archive.empty')) + foot(['memo', '잡설정']) + '</main>';
  }
};

/* memo: a wide illustration with the character file and one-line memo notes on top */
const memoList = () => (U.memo.cat ? S.chars.filter((c) => c.cat === U.memo.cat) : S.chars);
const ROT = [-2, 1.5, -1, 2, -1.5, 1, -2.5, 2.5];
function memoStage(ch, list) {
  if (!ch) return emptyBox('NO FILE', '이 소속에는 아직 캐릭터가 없어요.', 'memo.empty');
  const i = list.indexOf(ch), c = charColor(ch), ms = ch.memos;
  const notes = ms.map((m, j) => '<li style="--r:' + ROT[j % ROT.length] + 'deg"><button class="mnote" data-act="memoOpen" data-id="' + esc(ch.id) + '" data-v="' + j + '"><span class="tab">MEMO_' + pad2(j + 1) + '</span><span class="ln"><b>' + (j + 1) + '.</b> ' + esc(m.t || '(제목 없음)') + '</span></button>' + (U.edit ? edBtns('memo', ch.id + '~' + m.id, true) : '') + '</li>').join('');
  return '<section class="stage" style="--c:' + c + '" aria-roledescription="carousel" aria-label="캐릭터 메모 파일">' +
    '<div class="art">' + (ch.img ? '<img src="' + esc(BLOB(ch.img)) + '" alt="' + esc(ch.code) + ' 일러스트">' : '<div class="noart"><b>' + esc(ch.code) + '</b><span>' + (U.edit ? '캐릭터 “수정”에서 가로 일러를 올려 주세요' : 'NO IMAGE') + '</span></div>') + '</div>' +
    '<div class="shade" aria-hidden="true"></div><div class="band" aria-hidden="true">' + esc(((ch.cat || 'UNKNOWN') + ' // ' + ch.code + ' // ').repeat(4)) + '</div>' +
    '<div class="info"><span class="fac">' + esc(ch.cat || '미분류') + ' · FILE ' + pad3(S.chars.indexOf(ch) + 1) + '</span><h2 class="cn">' + esc(ch.code) + '</h2>' + (ch.name ? '<span class="ko">' + esc(ch.name) + '</span>' : '') + (ch.role ? '<span class="role">' + esc(ch.role) + '</span>' : '') +
    (ch.chips.length ? '<div class="chips">' + ch.chips.map((x) => '<span>' + esc(x) + '</span>').join('') + '</div>' : '') + (ch.quote ? '<p class="q">' + esc(ch.quote) + '</p>' : '') + edBtns('char', ch.id, true) + '</div>' +
    '<div class="notes">' + tx('memo.nh', 'MEMO FILES', 'p', 'nh') + (notes ? '<ol>' + notes + '</ol>' : tx('memo.none', '아직 메모가 없어요', 'p', 'none')) + (ms.length ? tx('memo.hint', '메모를 누르면 크게 열려요', 'p', 'hint') : '') + (U.edit ? '<button class="btn sm pri" data-act="add" data-k="memo" data-id="' + esc(ch.id) + '">+ 메모</button>' : '') + '</div>' +
    '<button class="arw l" data-act="mstep" data-d="-1" aria-label="이전 캐릭터">&lt;</button><button class="arw r" data-act="mstep" data-d="1" aria-label="다음 캐릭터">&gt;</button><span class="cnt2">' + pad2(i + 1) + ' / ' + pad2(list.length) + '</span></section>';
}
PAGES.memo = {
  render(sub) {
    if (sub && S.chars.some((c) => c.id === sub)) U.memo.id = sub;
    const list = memoList(), ch = list.find((c) => c.id === U.memo.id) || list[0];
    if (ch && ch.id !== sub) { U.memo.id = ch.id; replaceHash('memo-' + ch.id); }
    const strip = '<div class="strip" role="group" aria-label="캐릭터 고르기">' + list.map((c) => '<button data-act="msel" data-id="' + esc(c.id) + '" aria-current="' + (c === ch) + '" style="--c:' + charColor(c) + '">' + esc(c.code) + '</button>').join('') + '</div>';
    return nav('memo') + '<main class="wrap">' + head({ k: 'memo', eb: '04 · CHARACTER MEMO', en: 'MEMO', ko: '잡설정', desc: '캐릭터를 옆으로 넘기면서 메모를 하나씩 열어 봐요. 키보드 ← → 로도 넘어가요.', meta: [['FILES', String(S.chars.length)], ['FACTIONS', String(S.charCats.length)]] }) +
      '<div style="margin-top:24px">' + catChips('memo', S.charCats, S.chars, U.memo.cat) + '</div>' + strip + memoStage(ch, list) +
      addBar('캐릭터의 이름·소개·일러는 “수정”에서, 메모는 오른쪽 “+ 메모”에서 써요.', '<button class="btn sm pri" data-act="add" data-k="char">+ 캐릭터</button>') + foot(['secret', '비설 · 본명']) + '</main>';
  }
};
function setMemo(id) { U.memo.id = id; replaceHash('memo-' + id); render(true); }
ACT.msel = (t) => setMemo(t.dataset.id);
ACT.mstep = (t) => { const list = memoList(); if (!list.length) return; let i = list.findIndex((c) => c.id === U.memo.id); if (i < 0) i = 0; setMemo(list[(i + +t.dataset.d + list.length) % list.length].id); };
// The memo opens like a small browser window: title, then text and pictures in order, like a blog post.
function openMemo(id, j) {
  const ch = S.chars.find((c) => c.id === id), m = ch && ch.memos[j];
  if (!m) return;
  const n = ch.memos.length;
  const body = m.blocks.map((b) => (b.img ? '<figure><button data-act="lbx" data-img="' + esc(b.img) + '" data-cap="' + esc(m.t) + '" aria-label="사진 크게 보기"><img src="' + esc(BLOB(b.img)) + '" alt="" loading="lazy"></button></figure>' : '') + (b.text.trim() ? paras(b.text) : '')).join('');
  const d = layer('np', '<div class="np" data-act="npBg" role="dialog" aria-modal="true" aria-label="' + esc(ch.code + ' · ' + (m.t || '메모')) + '"><div class="win" style="--c:' + charColor(ch) + '">' +
    '<div class="wt"><span class="wd" aria-hidden="true"><i></i><i></i><i></i></span><span class="wn">' + esc(ch.code) + ' — MEMO_' + pad2(j + 1) + '</span><button data-act="npClose" aria-label="닫기">✕</button></div>' +
    '<div class="wa" aria-hidden="true"><span>◀ ▶ ↻</span><span class="url">accord://memo/' + esc(ch.id) + '/' + pad2(j + 1) + '</span></div>' +
    '<div class="wb"><article class="mpost"><p class="mk">' + esc(ch.code) + (ch.name ? ' · ' + esc(ch.name) : '') + ' · MEMO ' + pad2(j + 1) + ' / ' + pad2(n) + '</p><h2>' + esc(m.t || '(제목 없음)') + '</h2>' + (body || '<p class="mnone">아직 내용이 없어요.</p>') + '</article></div>' +
    '<div class="wf"><button data-act="npGo" data-id="' + esc(id) + '" data-v="' + (j - 1) + '"' + (j > 0 ? '' : ' disabled') + '>← 이전 메모</button>' + (U.edit ? '<button data-act="edit" data-k="memo" data-id="' + esc(ch.id + '~' + m.id) + '">이 메모 수정</button>' : '<span class="wpg">' + pad2(j + 1) + ' / ' + pad2(n) + '</span>') + '<button data-act="npGo" data-id="' + esc(id) + '" data-v="' + (j + 1) + '"' + (j < n - 1 ? '' : ' disabled') + '>다음 메모 →</button></div>' +
    '</div></div>', 'npClose');
  d.dataset.id = id; d.dataset.v = j;
  const b = d.querySelector('.wt button'); if (b) b.focus();
}
ACT.memoOpen = (t) => openMemo(t.dataset.id, +t.dataset.v);
ACT.npGo = (t) => openMemo(t.dataset.id, +t.dataset.v);
ACT.npBg = (t, e) => { if (e.target === t) ACT.npClose(); };
ACT.npClose = () => { const d = LAYER.querySelector('[data-layer="np"]'); closeLayer('np'); const b = d && VIEW.querySelector('.mnote[data-v="' + d.dataset.v + '"]'); if (b && b.offsetParent) b.focus(); };
KEYS.push((e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return false;
  const a = document.activeElement, dd = e.key === 'ArrowLeft' ? -1 : 1;
  if (a && a.getAttribute && a.getAttribute('role') === 'tab') {
    const tabs = Array.from(APP.querySelectorAll('[role=tab]')), i = tabs.indexOf(a), n = tabs[(i + dd + tabs.length) % tabs.length];
    if (n) { e.preventDefault(); U.world.tab = n.dataset.id; render(true); const f = document.getElementById('tab-' + n.dataset.id); if (f) f.focus(); }
    return true;
  }
  if (a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable)) return false;
  const top = LAYER.lastElementChild;
  if (top && top.dataset.layer === 'gal') { e.preventDefault(); galStep(dd); return true; }
  if (top && top.dataset.layer === 'np') { const ch = S.chars.find((c) => c.id === top.dataset.id), j = +top.dataset.v + dd; if (ch && ch.memos[j]) { e.preventDefault(); openMemo(ch.id, j); } return true; }
  if (top || CUR.page !== 'memo') return false;
  e.preventDefault(); ACT.mstep({ dataset: { d: String(dd) } }); return true;
});

/* secret */
const secretList = () => (U.secret.cat ? S.chars.filter((c) => c.cat === U.secret.cat) : S.chars);
function dossier(ch) {
  if (!ch) return emptyBox('NO FILE', '이 소속에는 아직 파일이 없어요.', 'secret.empty');
  const open = !!U.secret.open[ch.id], has = !!(ch.real || ch.secrets.length), n = S.chars.indexOf(ch) + 1;
  const bar = (w) => '<span class="bar" role="img" aria-label="가려진 내용" style="width:' + w + '"></span>';
  const none = (cls) => tx('secret.none', '기록 없음', 'span', cls);
  const real = !ch.real ? '<span style="color:#6b6b63;font-weight:400">' + esc(T('secret.none', '기록 없음')) + '</span>' : open ? esc(ch.real) : bar(Math.min(15, Math.max(5, ch.real.length * 0.62)).toFixed(1) + 'em');
  const notes = ch.secrets.length ? '<ol class="hn">' + ch.secrets.map((s, j) => '<li>' + (open ? esc(s) : bar((58 + (s.length * 7 + j * 11) % 40) + '%') + bar((24 + (s.length * 13 + j * 5) % 50) + '%')) + '</li>').join('') + '</ol>' : '<p style="margin:0;color:#6b6b63">' + none('') + '</p>';
  return '<article class="dos"><div class="hd"><div><p>FILE_' + pad3(n) + ' · ' + esc(ch.cat || '미분류') + '</p><h2>' + esc(ch.code) + '</h2></div><span class="dst" style="color:' + (open ? '#2a6a1f' : '#c8361d') + '">' + (open ? 'DECLASSIFIED' : 'CLASSIFIED') + '</span></div>' +
    '<div class="dg"><div class="dph">' + (ch.img ? '<img src="' + esc(BLOB(ch.img)) + '" alt="' + esc(ch.code) + ' 사진">' : '<div class="ph-img">PHOTO</div>') + '</div><div>' +
    '<dl class="df"><div>' + tx('secret.l1', '코드네임', 'dt') + '<dd>' + esc(ch.code) + '</dd></div><div>' + tx('secret.l2', '소속', 'dt') + '<dd>' + esc(ch.cat || '미분류') + '</dd></div><div>' + tx('secret.l3', '역할', 'dt') + '<dd>' + esc(ch.role || '—') + '</dd></div><div>' + tx('secret.l4', '본명', 'dt') + '<dd>' + real + '</dd></div></dl>' +
    tx('secret.l5', '비설 / HIDDEN NOTES', 'p', 'mono dnh') + notes + '</div></div>' +
    '<div class="dft">' + (has ? (open ? tx('secret.f1', '열람 중 · 다시 덮을 수 있어요', 'p') : tx('secret.f2', '스포일러 주의 · 직접 열어야 보여요', 'p')) : tx('secret.f3', '아직 적어 둔 비설이 없어요', 'p')) + (has ? '<button class="ub" data-act="unlock" data-id="' + esc(ch.id) + '" aria-pressed="' + open + '">' + (open ? '다시 덮기 · LOCK' : '파일 열기 · UNLOCK') + '</button>' : '') + '</div>' +
    (U.edit ? '<div style="margin-top:14px">' + edBtns('char', ch.id) + '</div>' : '') + '</article>';
}
PAGES.secret = {
  render(sub) {
    if (sub && S.chars.some((c) => c.id === sub)) U.secret.id = sub;
    const list = secretList(), ch = list.find((c) => c.id === U.secret.id) || list[0], nOpen = Object.keys(U.secret.open).length;
    if (ch && ch.id !== sub) { U.secret.id = ch.id; replaceHash('secret-' + ch.id); }
    const files = list.map((c) => { const o = !!U.secret.open[c.id]; return '<button class="fi" data-act="sfile" data-id="' + esc(c.id) + '" aria-pressed="' + (c === ch) + '"><small>FILE_' + pad3(S.chars.indexOf(c) + 1) + ' · ' + esc(c.cat || '미분류') + '</small><span class="st' + (o ? ' o' : '') + '">' + (o ? 'OPEN' : 'LOCKED') + '</span><b>' + esc(c.code) + '</b></button>'; }).join('');
    return nav('secret') + '<div class="spoil">' + tx('secret.spoil', 'SPOILER · 본명과 비설이 있어요', 'p') + '</div><main class="wrap">' +
      head({ k: 'secret', eb: '05 · CLASSIFIED', en: 'SECRET', ko: '비설 · 본명', desc: '파일을 고른 다음 직접 열어야 내용이 보여요. 캐릭터마다 따로 열려요.', meta: [['FILES', String(S.chars.length)], ['OPEN', pad2(nOpen)]] }) +
      '<div style="margin-top:24px">' + catChips('secret', S.charCats, S.chars, U.secret.cat) + '</div>' +
      '<div class="sb"><div class="fl" role="group" aria-label="파일 목록">' + files + '</div>' + dossier(ch) + '</div>' + foot(['world', '세계관']) + '</main>';
  }
};
ACT.sfile = (t) => { U.secret.id = t.dataset.id; replaceHash('secret-' + t.dataset.id); render(true); if (window.innerWidth < 900) { const d = VIEW.querySelector('.dos'); if (d) d.scrollIntoView({ block: 'start', behavior: REDUCE ? 'auto' : 'smooth' }); } };
ACT.unlock = (t) => { const id = t.dataset.id; if (U.secret.open[id]) delete U.secret.open[id]; else U.secret.open[id] = true; render(true); };


/* board: visitors' likes and bug reports live in the owner's Supabase project (S.board.url / S.board.key).
   The site is static, so everything a visitor writes goes through the SQL functions in boardSQL(). */
const boardOn = () => !!(S.board && /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(S.board.url) && /^[A-Za-z0-9._-]{20,}$/.test(S.board.key));
async function sb(fn, args) {
  if (!boardOn()) { const x = new Error('off'); x.status = -1; throw x; }
  const key = S.board.key, h = { 'Content-Type': 'application/json', Accept: 'application/json', apikey: key };
  if (/^eyJ/.test(key)) h.Authorization = 'Bearer ' + key;
  let r;
  try { r = await fetch(S.board.url.replace(/\/+$/, '') + '/rest/v1/rpc/' + fn, { method: 'POST', headers: h, body: JSON.stringify(args || {}), cache: 'no-store' }); }
  catch (e) { const x = new Error('network'); x.status = 0; throw x; }
  if (!r.ok) { let m = ''; try { const j = await r.json(); m = j.message || j.hint || j.error || ''; } catch (e) { /* no body */ } const x = new Error(m || 'board ' + r.status); x.status = r.status; throw x; }
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}
function boardErr(e) {
  const m = String((e && e.message) || '');
  if (e && e.status === 0) return '인터넷 연결을 확인하고 다시 해 주세요.';
  if (/slow down/.test(m)) return '조금 있다가 다시 올려 주세요.';
  if (/password/.test(m)) return '비밀번호는 4자 이상 64자 이하로 써 주세요.';
  if (/bad input/.test(m)) return '제목과 내용을 확인해 주세요. (제목 80자, 내용 3000자까지)';
  if (/not admin/.test(m)) return '관리 키가 맞지 않아요. 사이트 설정 창에서 “설정 SQL 복사”를 다시 실행해 주세요.';
  if (/busy/.test(m)) return '사람이 많아요. 잠시 뒤 다시 해 주세요.';
  if (e && (e.status === 404 || /function|schema cache/i.test(m))) return '게시판 설정이 아직 안 끝났어요.';
  return '잠시 뒤 다시 해 주세요.' + (e && e.status > 0 ? ' (' + e.status + ')' : '');
}

/* owner's board key: derived from the admin password, never stored on the server (only its SHA-256 is) */
const BKEY = 'accord-board-key';
let BOARDKEY = '';
try { BOARDKEY = localStorage.getItem(BKEY) || sessionStorage.getItem(BKEY) || ''; } catch (e) { BOARDKEY = ''; }
const b64url = (u) => u8b64(u).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function deriveBoardKey(pw) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode('accord-board:' + GH.owner + '/' + GH.repo), iterations: 300000 }, base, 256);
  return b64url(new Uint8Array(bits));
}
async function sha256hex(s) { const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return Array.from(new Uint8Array(h)).map((b) => b.toString(16).padStart(2, '0')).join(''); }
function setBoardKey(k, keep) {
  BOARDKEY = k || '';
  try { localStorage.removeItem(BKEY); sessionStorage.removeItem(BKEY); if (BOARDKEY) (keep ? localStorage : sessionStorage).setItem(BKEY, BOARDKEY); } catch (e) { /* lasts for this page only */ }
}
const keepLogin = () => { try { return !!localStorage.getItem(TKEY); } catch (e) { return false; } };
// After a password change: true = moved over, false = could not (run the SQL again), null = nothing to move.
async function boardRekey(nk) {
  const old = BOARDKEY; setBoardKey(nk, keepLogin());
  if (!boardOn() || !old || old === nk) return null;
  try { return !!(await sb('accord_admin_rekey', { k: old, new_hash: await sha256hex(nk) })); } catch (e) { return false; }
}
// A small dialog with one password box. Resolves with the text, or null when cancelled.
let PWRES = null;
function askPw(msg, okLabel) {
  if (PWRES) PWRES(null);
  return new Promise((res) => {
    PWRES = res;
    const d = layer('askpw', '<div class="dlg" role="dialog" aria-modal="true" aria-label="비밀번호"><div class="box"><p>' + esc(msg) + '</p><input type="password" id="apw" autocomplete="off" maxlength="64"><p class="hint" id="apw-s" role="status"></p><div class="row"><button class="btn" data-act="pwNo">취소</button><button class="btn pri" data-act="pwYes">' + esc(okLabel || '확인') + '</button></div></div></div>', 'pwNo');
    const i = d.querySelector('#apw'); if (i) i.focus();
  });
}
ACT.pwYes = () => { const i = LAYER.querySelector('#apw'), v = i ? i.value : ''; if (!v) { if (i) i.focus(); return; } closeLayer('askpw'); const r = PWRES; PWRES = null; if (r) r(v); };
ACT.pwNo = () => { closeLayer('askpw'); const r = PWRES; PWRES = null; if (r) r(null); };
KEYS.push((e) => { if (e.key === 'Enter' && e.target && e.target.id === 'apw') { e.preventDefault(); ACT.pwYes(); return true; } return false; });
// Make sure this device has the board key; asks for the admin password once when it does not.
async function ensureBoardKey() {
  if (BOARDKEY) return BOARDKEY;
  for (let tries = 0; tries < 3; tries++) {
    const pw = await askPw(tries ? '비밀번호가 맞지 않아요. 관리자 비밀번호를 다시 넣어 주세요.' : '제보 관리를 위해 관리자 비밀번호를 한 번만 넣어 주세요.', '확인');
    if (pw == null) return '';
    try { const kf = await keyFile(true); if (kf) await openKey(kf, pw); } catch (e) { continue; }
    const k = await deriveBoardKey(pw); setBoardKey(k, keepLogin()); return k;
  }
  return '';
}

/* likes on 잡담 posts */
const LIKES = {}, VIDK = 'accord-vid', LIKEDK = 'accord-liked';
let LIKED = {};
try { LIKED = JSON.parse(localStorage.getItem(LIKEDK) || '{}') || {}; } catch (e) { LIKED = {}; }
function visitorId() {
  let v = '';
  try { v = localStorage.getItem(VIDK) || ''; } catch (e) { v = ''; }
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(v)) { v = b64url(crypto.getRandomValues(new Uint8Array(16))); try { localStorage.setItem(VIDK, v); } catch (e) { /* ignore */ } }
  return v;
}
function likeBtn(id, big) {
  if (!boardOn()) return '';
  const on = !!LIKED[id], n = LIKES[id];
  return '<button class="like' + (big ? ' big' : '') + '" data-act="like" data-id="' + esc(id) + '" aria-pressed="' + on + '" aria-label="좋아요' + (n != null ? ' ' + n + '개' : '') + '"><i aria-hidden="true">' + (on ? '♥' : '♡') + '</i><span data-like-n="' + esc(id) + '">' + (n != null ? n : '·') + '</span>' + (big ? '<b>' + esc(T('talk.like', '좋아요')) + '</b>' : '') + '</button>';
}
function paintLikes() {
  APP.querySelectorAll('[data-act="like"]').forEach((b) => {
    const id = b.dataset.id, on = !!LIKED[id], n = LIKES[id];
    b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', '좋아요' + (n != null ? ' ' + n + '개' : ''));
    const i = b.querySelector('i'); if (i) i.textContent = on ? '♥' : '♡';
    const s = b.querySelector('[data-like-n]'); if (s) s.textContent = n != null ? n : '·';
  });
}
async function loadLikes(ids) {
  if (!boardOn() || !ids.length) return;
  try { (await sb('accord_like_counts', { ids: ids.slice(0, 200) }) || []).forEach((r) => { LIKES[r.post_id] = +r.n || 0; }); ids.forEach((id) => { if (LIKES[id] == null) LIKES[id] = 0; }); paintLikes(); }
  catch (e) { /* counts stay hidden */ }
}
let LIKING = {};
ACT.like = async (t) => {
  const id = t.dataset.id;
  if (!boardOn() || LIKING[id]) return;
  const on = !LIKED[id], before = LIKES[id] || 0;
  LIKING[id] = 1;
  if (on) LIKED[id] = 1; else delete LIKED[id];
  LIKES[id] = Math.max(0, before + (on ? 1 : -1)); paintLikes();
  try { LIKES[id] = +(await sb('accord_like', { pid: id, vid: visitorId(), on_: on })) || 0; try { localStorage.setItem(LIKEDK, JSON.stringify(LIKED)); } catch (e) { /* ignore */ } }
  catch (e) { if (on) delete LIKED[id]; else LIKED[id] = 1; LIKES[id] = before; toast('좋아요를 남기지 못했어요. ' + boardErr(e)); }
  finally { delete LIKING[id]; paintLikes(); }
};

/* bug reports (오류 제보) */
const REP = { list: null, admin: null, at: 0, err: '', loading: false, opened: {} };
const fmtTime = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()); };
const repRows = () => (REP.admin || REP.list || []);
async function loadReports(force) {
  const wantAdmin = !!(U.owner && BOARDKEY);
  if (!wantAdmin) REP.admin = null;
  if (!boardOn() || REP.loading || (!force && REP.at && Date.now() - REP.at < 20000 && !!REP.admin === wantAdmin)) return;
  REP.loading = true; REP.err = '';
  try {
    REP.list = (await sb('accord_report_list')) || [];
    if (U.owner && BOARDKEY) { try { REP.admin = (await sb('accord_admin_list', { k: BOARDKEY })) || []; } catch (e) { REP.admin = null; if (/not admin/.test(String(e.message))) toast(boardErr(e)); } }
    else REP.admin = null;
  } catch (e) { REP.err = boardErr(e); }
  finally { REP.loading = false; REP.at = Date.now(); }
  if (CUR.page === 'notice' && !LAYER.querySelector('[data-layer="rform"]')) render(true);
}
const RCOOL = 'accord-report-at';
function reportForm() {
  layer('rform', '<button class="fscrim" data-act="rClose" aria-label="닫기" tabindex="-1"></button><section class="fp" role="dialog" aria-modal="true" aria-labelledby="rf-h"><div class="fh"><h2 id="rf-h">' + esc(T('report.write', '오류 제보하기')) + '</h2><button type="button" class="btn sm" data-act="rClose" aria-label="닫기">✕</button></div>' +
    '<div class="fb"><p class="lgi">' + esc(T('report.formhint', '봇이나 사이트에서 이상한 점을 알려 주세요. 비밀글은 쓴 사람과 관리자만 볼 수 있어요.')) + '</p>' +
    '<div class="fld"><label for="rf-t">제목 *</label><input id="rf-t" type="text" maxlength="80"></div>' +
    '<div class="fld"><label for="rf-b">내용 *</label><textarea id="rf-b" rows="8" maxlength="3000" placeholder="어떤 봇(캐릭터)에서, 어떤 상황에서, 어떻게 이상했는지 적어 주세요."></textarea></div>' +
    '<div class="fld"><label for="rf-n">이름 (선택)</label><input id="rf-n" type="text" maxlength="20" placeholder="익명"></div>' +
    '<label class="lgk"><input type="checkbox" id="rf-s"> 비밀글로 쓰기 <span class="hint">(쓴 사람과 관리자만 볼 수 있어요)</span></label>' +
    '<div class="fld"><label for="rf-p">비밀번호 <span class="hint">비밀글이면 꼭, 4자 이상 · 나중에 글을 열거나 지울 때 써요</span></label><input id="rf-p" type="password" maxlength="64" autocomplete="new-password"></div>' +
    '<div class="hp" aria-hidden="true"><label>website<input id="rf-w" type="text" tabindex="-1" autocomplete="off"></label></div>' +
    '<p class="hint" id="rf-s2" role="status"></p><p class="hint">도배를 막으려고 접속 정보를 알아볼 수 없게 바꾼 값만 함께 저장해요.</p></div>' +
    '<div class="ff"><button type="button" class="btn" data-act="rClose">취소</button><button type="button" class="btn pri" data-act="rSend">올리기</button></div></section>', 'rClose');
  const i = LAYER.querySelector('#rf-t'); if (i) i.focus();
}
ACT.rWrite = () => { if (!boardOn()) return; reportForm(); };
ACT.rClose = async () => {
  const box = LAYER.querySelector('[data-layer="rform"]');
  if (box && (box.querySelector('#rf-t').value.trim() || box.querySelector('#rf-b').value.trim()) && !(await ask('쓰던 제보를 버릴까요?', '버리기', true))) return;
  closeLayer('rform');
};
let SENDING = false;
ACT.rSend = async () => {
  const box = LAYER.querySelector('[data-layer="rform"]'); if (!box || SENDING) return;
  const v = (s) => String(box.querySelector(s).value || '').trim(), msg = (m) => { box.querySelector('#rf-s2').textContent = m; };
  const t = v('#rf-t'), b = v('#rf-b'), n = v('#rf-n'), s = box.querySelector('#rf-s').checked, p = box.querySelector('#rf-p').value;
  if (v('#rf-w')) { closeLayer('rform'); return; }
  if (!t || !b) { msg('제목과 내용을 써 주세요.'); return; }
  if (s && p.length < 4) { msg('비밀글은 비밀번호를 4자 이상 써 주세요.'); box.querySelector('#rf-p').focus(); return; }
  if (p && p.length < 4) { msg('비밀번호는 4자 이상이에요. 안 쓰려면 비워 두세요.'); return; }
  let last = 0; try { last = +localStorage.getItem(RCOOL) || 0; } catch (e) { last = 0; }
  if (Date.now() - last < 60000) { msg('방금 올렸어요. 1분 뒤에 다시 올려 주세요.'); return; }
  SENDING = true; msg('올리는 중…');
  try {
    const id = await sb('accord_report_add', { n, t, b, s, pw: p || null });
    try { localStorage.setItem(RCOOL, String(Date.now())); } catch (e) { /* ignore */ }
    closeLayer('rform'); toast('제보를 올렸어요. 고마워요!');
    REP.at = 0; await loadReports(true);
    if (id) go('notice-report-' + id);
  } catch (e) { msg(boardErr(e)); }
  finally { SENDING = false; }
};
ACT.rOpen = async (t) => {
  const id = +t.dataset.id, box = APP.querySelector('#ro-p'), pw = box ? box.value : '';
  if (!pw) { if (box) box.focus(); return; }
  try {
    const r = (await sb('accord_report_open', { rid: id, pw })) || [];
    if (!r.length) { const m = APP.querySelector('#ro-s'); if (m) m.textContent = '비밀번호가 맞지 않아요.'; return; }
    REP.opened[id] = r[0]; render(true);
  } catch (e) { toast(boardErr(e)); }
};
KEYS.push((e) => { if (e.key === 'Enter' && e.target && e.target.id === 'ro-p') { e.preventDefault(); const b = APP.querySelector('[data-act="rOpen"]'); if (b) b.click(); return true; } return false; });
ACT.rDel = async (t) => {
  const id = +t.dataset.id;
  if (U.owner && BOARDKEY) {
    if (!(await ask('이 제보를 지울까요? 되돌릴 수 없어요.', '지우기', true))) return;
    try { await sb('accord_admin_delete', { k: BOARDKEY, rid: id }); toast('지웠어요.'); } catch (e) { toast(boardErr(e)); return; }
  } else {
    const pw = await askPw('글을 쓸 때 넣은 비밀번호를 넣어 주세요.', '지우기');
    if (pw == null) return;
    try { if (!(await sb('accord_report_delete', { rid: id, pw }))) { toast('비밀번호가 맞지 않아요.'); return; } toast('지웠어요.'); } catch (e) { toast(boardErr(e)); return; }
  }
  delete REP.opened[id]; REP.at = 0; await loadReports(true); go('notice-report');
};
ACT.rReply = async (t) => {
  const id = +t.dataset.id, k = BOARDKEY || (await ensureBoardKey()); if (!k) return;
  const rep = String((APP.querySelector('#rr-t') || {}).value || ''), done = !!(APP.querySelector('#rr-d') || {}).checked;
  try { await sb('accord_admin_reply', { k, rid: id, rep, st: done ? 'done' : 'open' }); toast('답변을 저장했어요.'); REP.at = 0; await loadReports(true); }
  catch (e) { toast(boardErr(e)); }
};
ACT.rAdmin = async () => { const k = await ensureBoardKey(); if (k) { REP.at = 0; loadReports(true); } };

/* the SQL the owner runs once in Supabase (SQL Editor → Run). Re-running it is safe and resets the admin key. */
function boardSQL(adminHash) {
  return `-- ACCORD 잡담 좋아요 · 오류 제보 설정 (Supabase SQL Editor에서 그대로 실행)
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.accord_likes (
  post_id text not null,
  visitor text not null,
  created_at timestamptz not null default now(),
  primary key (post_id, visitor)
);
create table if not exists public.accord_reports (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null default '익명',
  title text not null,
  body text not null,
  secret boolean not null default false,
  pw_hash text,
  ip_hash text,
  status text not null default 'open',
  reply text,
  replied_at timestamptz
);
create table if not exists public.accord_admin (
  id int primary key default 1 check (id = 1),
  key_hash text not null
);
alter table public.accord_likes enable row level security;
alter table public.accord_reports enable row level security;
alter table public.accord_admin enable row level security;
revoke all on public.accord_likes, public.accord_reports, public.accord_admin from anon, authenticated;

insert into public.accord_admin (id, key_hash) values (1, '${adminHash}')
  on conflict (id) do update set key_hash = excluded.key_hash;

create or replace function public.accord_is_admin(k text) returns boolean
language sql stable security definer set search_path = public, extensions as $$
  select exists (select 1 from public.accord_admin where key_hash = encode(extensions.digest(coalesce(k, ''), 'sha256'), 'hex'));
$$;

create or replace function public.accord_ip() returns text
language sql stable security definer set search_path = public, extensions as $$
  select encode(extensions.digest(coalesce(
    nullif(nullif(current_setting('request.headers', true), '')::json->>'cf-connecting-ip', ''),
    nullif(split_part(coalesce(nullif(current_setting('request.headers', true), '')::json->>'x-forwarded-for', ''), ',', 1), ''),
    'unknown') || ':accord', 'sha256'), 'hex');
$$;

create or replace function public.accord_like_counts(ids text[])
returns table (post_id text, n bigint)
language sql stable security definer set search_path = public as $$
  select l.post_id, count(*)::bigint from public.accord_likes l where l.post_id = any (ids[1:200]) group by l.post_id;
$$;

create or replace function public.accord_like(pid text, vid text, on_ boolean) returns bigint
language plpgsql security definer set search_path = public as $$
declare c bigint;
begin
  if pid is null or vid is null or pid !~ '^[A-Za-z0-9_-]{1,60}$' or vid !~ '^[A-Za-z0-9_-]{16,64}$' then raise exception 'bad input'; end if;
  if on_ then
    if (select count(*) from public.accord_likes where created_at > now() - interval '1 minute') > 300 then raise exception 'busy'; end if;
    insert into public.accord_likes (post_id, visitor) values (pid, vid) on conflict do nothing;
  else
    delete from public.accord_likes where post_id = pid and visitor = vid;
  end if;
  select count(*) into c from public.accord_likes where post_id = pid;
  return c;
end $$;

create or replace function public.accord_report_add(n text, t text, b text, s boolean, pw text) returns bigint
language plpgsql security definer set search_path = public, extensions as $$
declare ip text := public.accord_ip(); rid bigint;
begin
  n := left(coalesce(nullif(btrim(n), ''), '익명'), 20);
  t := btrim(coalesce(t, '')); b := btrim(coalesce(b, ''));
  if char_length(t) < 1 or char_length(t) > 80 or char_length(b) < 1 or char_length(b) > 3000 then raise exception 'bad input'; end if;
  if coalesce(s, false) and char_length(coalesce(pw, '')) < 4 then raise exception 'password'; end if;
  if pw is not null and (char_length(pw) < 4 or char_length(pw) > 64) then raise exception 'password'; end if;
  if (select count(*) from public.accord_reports where ip_hash = ip and created_at > now() - interval '10 minutes') >= 3 then raise exception 'slow down'; end if;
  if (select count(*) from public.accord_reports where created_at > now() - interval '1 minute') >= 10 then raise exception 'slow down'; end if;
  insert into public.accord_reports (name, title, body, secret, pw_hash, ip_hash)
  values (n, t, b, coalesce(s, false), case when pw is not null then extensions.crypt(pw, extensions.gen_salt('bf', 8)) end, ip)
  returning id into rid;
  return rid;
end $$;

create or replace function public.accord_report_list()
returns table (id bigint, created_at timestamptz, name text, title text, body text, secret boolean, status text, reply text, replied_at timestamptz, has_pw boolean)
language sql stable security definer set search_path = public as $$
  select r.id, r.created_at, r.name,
         case when r.secret then '' else r.title end,
         case when r.secret then '' else r.body end,
         r.secret, r.status,
         case when r.secret then null else r.reply end,
         r.replied_at, r.pw_hash is not null
  from public.accord_reports r order by r.id desc limit 300;
$$;

create or replace function public.accord_report_open(rid bigint, pw text)
returns table (id bigint, created_at timestamptz, name text, title text, body text, secret boolean, status text, reply text, replied_at timestamptz, has_pw boolean)
language sql stable security definer set search_path = public, extensions as $$
  select r.id, r.created_at, r.name, r.title, r.body, r.secret, r.status, r.reply, r.replied_at, true
  from public.accord_reports r
  where r.id = rid and r.pw_hash is not null and r.pw_hash = extensions.crypt(coalesce(pw, ''), r.pw_hash);
$$;

create or replace function public.accord_report_delete(rid bigint, pw text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
begin
  delete from public.accord_reports r where r.id = rid and r.pw_hash is not null and r.pw_hash = extensions.crypt(coalesce(pw, ''), r.pw_hash);
  return found;
end $$;

create or replace function public.accord_admin_list(k text)
returns table (id bigint, created_at timestamptz, name text, title text, body text, secret boolean, status text, reply text, replied_at timestamptz, has_pw boolean)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.accord_is_admin(k) then raise exception 'not admin'; end if;
  return query select r.id, r.created_at, r.name, r.title, r.body, r.secret, r.status, r.reply, r.replied_at, r.pw_hash is not null
    from public.accord_reports r order by r.id desc limit 500;
end $$;

create or replace function public.accord_admin_reply(k text, rid bigint, rep text, st text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not public.accord_is_admin(k) then raise exception 'not admin'; end if;
  update public.accord_reports set
    reply = nullif(btrim(left(coalesce(rep, ''), 3000)), ''),
    replied_at = case when nullif(btrim(coalesce(rep, '')), '') is null then null else now() end,
    status = case when st in ('open', 'done') then st else status end
  where id = rid;
  return found;
end $$;

create or replace function public.accord_admin_delete(k text, rid bigint) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not public.accord_is_admin(k) then raise exception 'not admin'; end if;
  delete from public.accord_reports where id = rid;
  return found;
end $$;

create or replace function public.accord_admin_rekey(k text, new_hash text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not public.accord_is_admin(k) then return false; end if;
  if new_hash is null or new_hash !~ '^[0-9a-f]{64}$' then raise exception 'bad input'; end if;
  update public.accord_admin set key_hash = new_hash where id = 1;
  return true;
end $$;

revoke execute on function public.accord_ip() from public, anon, authenticated;
grant execute on function
  public.accord_is_admin(text), public.accord_like_counts(text[]), public.accord_like(text, text, boolean),
  public.accord_report_add(text, text, text, boolean, text), public.accord_report_list(), public.accord_report_open(bigint, text),
  public.accord_report_delete(bigint, text), public.accord_admin_list(text), public.accord_admin_reply(text, bigint, text, text),
  public.accord_admin_delete(text, bigint), public.accord_admin_rekey(text, text)
  to anon, authenticated;
notify pgrst, 'reload schema';
`;
}
ACT.sbSql = async () => {
  const k = await ensureBoardKey(); if (!k) return;
  const sql = boardSQL(await sha256hex(k));
  try { await navigator.clipboard.writeText(sql); toast('설정 SQL을 복사했어요. Supabase의 SQL Editor에 붙여 넣고 Run을 눌러 주세요.'); }
  catch (e) {
    layer('sqlbox', '<div class="dlg" role="dialog" aria-modal="true" aria-label="설정 SQL"><div class="box wide"><p>자동 복사가 막혀 있어요. 아래 글을 모두 골라 복사해 주세요.</p><textarea readonly rows="14" class="sqlta">' + esc(sql) + '</textarea><div class="row"><button class="btn pri" data-act="sqlClose">닫기</button></div></div></div>', 'sqlClose');
    const ta = LAYER.querySelector('.sqlta'); if (ta) { ta.focus(); ta.select(); }
  }
};
ACT.sqlClose = () => closeLayer('sqlbox');
ACT.sbCheck = async () => {
  const st = LAYER.querySelector('[data-st="sbcheck"]'), say = (m) => { if (st) st.textContent = m; };
  const url = String((LAYER.querySelector('[data-p="sbUrl"]') || {}).value || '').trim(), key = String((LAYER.querySelector('[data-p="sbKey"]') || {}).value || '').trim();
  const keep = S.board; S.board = { url, key };
  if (!boardOn()) { S.board = keep; say('주소는 https://○○○.supabase.co 모양이고, 키는 길게 붙여 넣어야 해요.'); return; }
  say('확인하는 중…');
  try {
    const k = BOARDKEY || (await ensureBoardKey());
    const ok = await sb('accord_is_admin', { k: k || '' });
    say(ok ? '연결됐어요. 관리 권한도 확인했어요. “반영하기” 다음 “사이트에 저장”을 눌러 주세요.' : '연결은 됐지만 관리 키가 달라요. “설정 SQL 복사”로 받은 SQL을 다시 실행해 주세요.');
  } catch (e) { say(e && e.status === 404 ? '연결은 됐지만 설정 SQL이 아직 실행되지 않았어요.' : '연결하지 못했어요. 주소와 키를 확인해 주세요. ' + boardErr(e)); }
  finally { S.board = keep; }
};


/* editor */
const SW = ['#b8f566', '#9db4ff', '#ff6b4a', '#ff8fc8', '#ffd36b', '#7fe0d0', '#d6a2ff', '#c9ccc3'];
const IMG_ACCEPT = 'image/png,image/jpeg,image/gif,image/webp';
// Menu wording that sits inside links and buttons, so it is edited in the 사이트 설정 form instead of in place.
const WORDS = [['', '위쪽 메뉴 이름']].concat(NAVS.map(([k, , l]) => ['nav.' + k, l, l]),
  [['', '왼쪽 MENU 안의 이름']], MENU.reduce((a, [k, , l, s]) => a.concat([['menu.' + k, l, l], ['menu.' + k + '.s', l + ' 아래 작은 글씨', s]]), []),
  [['menu.sec1', '채널 칸 제목', 'CHANNELS · 첫 공개일'], ['menu.sw', '단편 봇 모음 이름', '단편 봇 모음'], ['menu.sec2', '페이지 칸 제목', 'PAGES · 페이지'], ['menu.tail', 'MENU 맨 아래 문구', 'EVERY CHANNEL IS A FIRST DAY. STAY TUNED.']],
  [['', '첫 화면 MENU 버튼'], ['menu.tab', 'MENU 버튼 글씨', 'MENU'], ['menu.tab2', 'MENU 버튼 아래 글씨', '메뉴']]);
const WITEM = { text: ['제목', '작은 제목 (선택)', '본문'], timeline: ['연도', '제목', '내용'], cards: ['이름', '꼬리표 (선택)', '설명'], glossary: ['용어', '원어 · 영문 (선택)', '뜻'] };
const KIND = {
  notice: { list: () => S.notice.posts, first: 1, blank: () => ({ title: '', cat: U.notice.cat || S.notice.cats[0] || '', date: today(), body: '', img: '' }) },
  bcut: { list: () => S.bcut.items, first: 1, blank: () => ({ name: '', cat: U.bcut.cat || S.bcut.cats[0] || '', date: today(), note: '', shots: [] }) },
  vol: { list: () => S.archive.vols, blank: () => ({ title: '', cat: U.archive.cat || S.archive.cats[0] || '', date: today(), tags: [], intro: '', color: '#b8f566', shots: [] }) },
  char: { list: () => S.chars, blank: () => { const c = U.memo.cat || S.charCats[0] || ''; return { code: '', name: '', cat: c, role: '', color: catColor(c, S.charCats), img: '', quote: '', chips: [], memos: [], real: '', secrets: [] }; } },
  wtab: { list: () => S.world.tabs, blank: () => ({ label: '', kind: 'text', items: [] }) },
  talk: { list: () => S.talk.posts, first: 1, blank: () => ({ title: '', date: today(), blocks: [{ img: '', text: '' }] }) },
  chan: { list: () => S.radio.items, blank: () => ({ kind: 'short', date: today(), name: '', color: '#b8f566', wave: 'sine', rep: '', head: '', desc: '', quote: '', meta: '', tag: [], enter: '', chars: [{ name: '', tp: '', cd: '' }] }) }
};
function schema(k, tab) {
  const date = { k: 'date', l: '날짜', t: 'text', ph: 'YYYY.MM.DD' };
  switch (k) {
    case 'notice': return { title: '공지', fields: [{ k: 'title', l: '제목', t: 'text', req: 1 }, { k: 'cat', l: '분류', t: 'select', opts: () => S.notice.cats }, date, { k: 'body', l: '본문', t: 'textarea', rows: 10, hint: '줄을 바꾸면 문단이 나뉘어요.' }, { k: 'img', l: '사진 (선택)', t: 'image' }] };
    case 'bcut': return { title: 'B컷 묶음', fields: [{ k: 'name', l: '묶음 이름', t: 'text', req: 1, ph: '예: HOUND-13, 발렌타인' }, { k: 'cat', l: '분류', t: 'select', opts: () => S.bcut.cats, hint: '분류는 B컷 화면의 “분류 편집”에서 만들어요. 예: 5k 기념샷' }, date, { k: 'note', l: '설명 (선택)', t: 'textarea', rows: 3 },
      { k: 'shots', l: '사진', t: 'list', add: '+ 빈 칸 추가', bulk: 1, blank: () => ({ img: '', cap: '' }), fields: [{ k: 'img', l: '사진', t: 'image', max: 2400 }, { k: 'cap', l: '사진 설명 (선택)', t: 'text' }] }] };
    case 'memo': return { title: '“' + (tab ? tab.code : '') + '” 메모', fields: [{ k: 't', l: '한 줄 제목', t: 'text', req: 1, ph: '예: 담배 관련', hint: '잡설정 화면에는 이 한 줄만 보여요. 누르면 아래 내용이 큰 창으로 열려요.' },
      { k: 'blocks', l: '내용 (글과 사진을 순서대로)', t: 'list', add: '+ 글 칸 추가', bulk: 1, blank: () => ({ img: '', text: '' }), fields: [{ k: 'text', l: '글', t: 'textarea', rows: 6 }, { k: 'img', l: '사진 (선택)', t: 'image', max: 2000 }] }] };
    case 'vol': return { title: '짤뽑 VOL', fields: [{ k: 'title', l: '제목', t: 'text', req: 1 }, { k: 'cat', l: '분류', t: 'select', opts: () => S.archive.cats }, date, { k: 'tags', l: '태그', t: 'tags', hint: '쉼표로 나눠요.' }, { k: 'intro', l: '소개', t: 'textarea', rows: 4 }, { k: 'color', l: '포인트 색', t: 'color' },
      { k: 'shots', l: '짤', t: 'list', add: '+ 빈 칸 추가', bulk: 1, blank: () => ({ img: '', line: '', memo: '' }), fields: [{ k: 'img', l: '사진', t: 'image' }, { k: 'line', l: '한 줄 (손글씨)', t: 'text' }, { k: 'memo', l: '작은 메모', t: 'text' }] }] };
    case 'char': return { title: '캐릭터', fields: [{ k: 'code', l: '코드네임', t: 'text', req: 1 }, { k: 'name', l: '이름 · 읽는 법', t: 'text' }, { k: 'cat', l: '소속', t: 'select', opts: () => S.charCats }, { k: 'role', l: '역할 한 줄', t: 'text' }, { k: 'color', l: '색', t: 'color' }, { k: 'img', l: '메인 일러', t: 'image', max: 2560, hint: '가로로 긴 게임 일러(16:9 정도)가 잘 어울려요. 테두리 없이 화면 가득 깔리고, 글자와 메모가 그 위에 올라가요.' }, { k: 'quote', l: '소개', t: 'textarea', rows: 4 }, { k: 'chips', l: '태그', t: 'tags', hint: '쉼표로 나눠요. 예: B급, 부식' },
      { k: 'real', l: '🔒 본명 (비설 페이지에만 보여요)', t: 'text' }, { k: 'secrets', l: '🔒 비설 (비설 페이지에만 보여요)', t: 'lines', rows: 5, hint: '한 줄에 하나씩 써요.' }] };
    case 'wtab': return { title: '세계관 탭', fields: [{ k: 'label', l: '탭 이름', t: 'text', req: 1 }, { k: 'kind', l: '모양', t: 'select', noEmpty: 1, opts: () => KINDS }] };
    case 'witem': { const L = WITEM[tab && tab.kind] || WITEM.text, f = [{ k: 't', l: L[0], t: 'text', req: 1 }, { k: 's', l: L[1], t: 'text' }, { k: 'b', l: L[2], t: 'textarea', rows: 8 }]; if (tab && tab.kind === 'cards') f.push({ k: 'c', l: '색', t: 'color' }); return { title: '“' + (tab ? tab.label : '') + '” 항목', fields: f }; }
    case 'whead': return { title: '세계관 머리말', fields: [{ k: 'lead', l: '소개 글', t: 'textarea', rows: 5 }, { k: 'meta', l: '오른쪽 정보 줄', t: 'list', add: '+ 줄', blank: () => ({ k: '', v: '' }), fields: [{ k: 'k', l: '이름', t: 'text' }, { k: 'v', l: '값', t: 'text' }] }] };
    case 'pins': return { title: '지도 핀', fields: [{ k: 'pins', l: '핀', t: 'list', add: '+ 핀', blank: () => ({ id: uid('p'), name: '', sub: '', lon: 146, lat: -26, dir: 'r', color: '#b8f566', desc: '' }), fields: [
      { k: 'name', l: '이름 (영문이 잘 어울려요)', t: 'text' }, { k: 'sub', l: '작은 설명', t: 'text' }, { k: 'lon', l: '경도 (112 ~ 154)', t: 'number' }, { k: 'lat', l: '위도 (-10 ~ -44)', t: 'number' },
      { k: 'dir', l: '이름표 방향', t: 'select', noEmpty: 1, opts: () => [['r', '오른쪽'], ['l', '왼쪽'], ['t', '위'], ['b', '아래']] }, { k: 'color', l: '색', t: 'color' }, { k: 'desc', l: '설명', t: 'textarea', rows: 3 }] }] };
    case 'talk': return { title: '잡담', fields: [{ k: 'title', l: '제목', t: 'text', req: 1 }, date,
      { k: 'blocks', l: '내용 (글과 사진을 순서대로)', t: 'list', add: '+ 글 칸 추가', bulk: 1, blank: () => ({ img: '', text: '' }), fields: [{ k: 'text', l: '글', t: 'textarea', rows: 6 }, { k: 'img', l: '사진 (선택)', t: 'image', max: 2000 }] }] };
    case 'chan': return { title: '채널 · 단편', fields: [
      { k: 'kind', l: '종류', t: 'select', noEmpty: 1, opts: () => [['series', '시리즈 · 다이얼 위 채널'], ['short', '단편 · 채널 사이 짧은 방송']] },
      { k: 'date', l: '첫 공개일', t: 'text', req: 1, ph: '2026.06.02', hint: '채널 번호가 되는 날짜예요. 다이얼은 이 날짜 순서로 저절로 놓여요.' },
      { k: 'name', l: '이름', t: 'text', req: 1 },
      { k: 'rep', l: '날짜 기준 캐릭터 (시리즈)', t: 'text', ph: '예: 현무', hint: '“첫 공개 · 현무”처럼 날짜 옆에 붙어요.' },
      { k: 'color', l: '채널 색 (시리즈)', t: 'color' },
      { k: 'wave', l: '파형 모양', t: 'select', noEmpty: 1, opts: () => R_WAVES },
      { k: 'head', l: '수신 칸 첫 줄 (시리즈)', t: 'text', ph: '예: 2100 · BOSTON · POCHEON · BASEL' },
      { k: 'quote', l: '대사 한 줄 (선택)', t: 'text' },
      { k: 'desc', l: '소개', t: 'textarea', rows: 3 },
      { k: 'meta', l: '작은 메모 (선택)', t: 'text', ph: '예: 절대재능 재단 준비 중' },
      { k: 'tag', l: '채널을 잡으면 오른쪽 위에 뜨는 문구 (시리즈, 세 줄)', t: 'lines', rows: 3 },
      { k: 'enter', l: '세계관 페이지 (시리즈, 선택)', t: 'text', ph: '#world 또는 https://…', hint: '비워 두면 “페이지 준비 중”으로 보여요. 이 사이트 안 페이지는 #world처럼 적어요.' },
      { k: 'chars', l: '캐릭터 · 대화 링크', t: 'list', add: '+ 캐릭터', blank: () => ({ name: '', tp: '', cd: '' }), hint: '티팟과 케이브덕에 둘 다 있으면 링크를 둘 다 넣어요. 단편은 봇 하나만 넣으면 돼요.', fields: [
        { k: 'name', l: '이름', t: 'text' }, { k: 'tp', l: '티팟 링크', t: 'text', ph: 'https://teapotchat.com/character/…' }, { k: 'cd', l: '케이브덕 링크', t: 'text', ph: 'https://caveduck.io/ko/characters/…' }] }] };
    case 'site': return { title: '사이트 설정', fields: [{ k: 'name', l: '사이트 이름 (로고)', t: 'text', req: 1 }, { k: 'sub', l: '로고 옆 작은 글씨', t: 'text' }, { k: 'title', l: '브라우저 탭 제목', t: 'text' }, { k: 'motto', l: 'ACCORD 슬로건', t: 'text' },
      { t: 'h', l: '잡담 좋아요 · 오류 제보 연결 (Supabase)' }, { t: 'sbhelp' },
      { k: 'sbUrl', l: 'Project URL', t: 'text', ph: 'https://○○○○.supabase.co' }, { k: 'sbKey', l: 'anon public 키 (또는 sb_publishable_로 시작하는 키)', t: 'text', ph: 'eyJ… 또는 sb_publishable_…', hint: '공개해도 되는 키예요. secret / service_role 키는 넣지 마세요.' }, { t: 'sbtools' }]
      .concat(WORDS.map((w, i) => (w[0] ? { k: 'w' + i, l: w[1], t: 'text', ph: w[2] } : { t: 'h', l: w[1] }))) };
  }
  return null;
}
const segs = (p) => String(p).split('.').map((s) => (/^\d+$/.test(s) ? +s : s));
const getP = (o, p) => segs(p).reduce((a, s) => (a == null ? a : a[s]), o);
const setP = (o, p, v) => { const s = segs(p), last = s.pop(), t = s.reduce((a, x) => a[x], o); t[last] = v; };
const trimAll = (o) => { for (const k in o) { const v = o[k]; if (typeof v === 'string') o[k] = v.trim(); else if (v && typeof v === 'object') trimAll(v); } return o; };
function defAt(p) {
  if (!F || !F.sch) return null;
  const s = segs(p), f = F.sch.fields.find((x) => x.k === s[0]);
  if (f && f.t === 'list' && s.length === 3) return f.fields.find((x) => x.k === s[2]) || null;
  return f || null;
}
function fld(f, o, path) {
  if (f.t === 'h') return '<p class="fsec">' + esc(f.l) + '</p>';
  if (f.t === 'sbhelp') return '<ol class="lgs sbh"><li><a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer">Supabase ↗</a>에 깃허브 계정으로 가입하고 <b>New project</b>를 만들어요. (Region은 Seoul)</li><li>아래 <b>설정 SQL 복사</b>를 누르고, Supabase 왼쪽 메뉴 <b>SQL Editor</b>에 붙여 넣어 <b>Run</b>을 눌러요.</li><li><b>Project Settings → API</b>(또는 Connect)에서 <b>Project URL</b>과 <b>anon public</b> 키를 복사해 아래 칸에 붙여 넣어요.</li><li><b>연결 확인</b> → <b>반영하기</b> → <b>사이트에 저장</b>.</li></ol>';
  if (f.t === 'sbtools') return '<div class="fld"><div class="ed"><button type="button" class="btn sm" data-act="sbSql">설정 SQL 복사</button><button type="button" class="btn sm" data-act="sbCheck">연결 확인</button></div><span class="hint" data-st="sbcheck">' + (boardOn() ? '지금 연결돼 있어요.' : '아직 연결 전이에요.') + '</span></div>';
  const v = o[f.k], id = 'f-' + path.replace(/\./g, '-'), ep = esc(path), dp = ' id="' + id + '" data-in="f" data-p="' + ep + '"';
  const hint = f.hint ? '<span class="hint">' + esc(f.hint) + '</span>' : '';
  const wrap = (inner, span) => '<div class="fld">' + (span ? '<span class="lb">' + esc(f.l) + '</span>' : '<label for="' + id + '">' + esc(f.l) + (f.req ? ' *' : '') + '</label>') + inner + hint + '</div>';
  switch (f.t) {
    case 'textarea': return wrap('<textarea' + dp + ' rows="' + (f.rows || 5) + '">' + esc(v) + '</textarea>');
    case 'lines': return wrap('<textarea' + dp + ' rows="' + (f.rows || 5) + '">' + esc((v || []).join('\n')) + '</textarea>');
    case 'tags': return wrap('<input type="text"' + dp + ' value="' + esc((v || []).join(', ')) + '">');
    case 'number': return wrap('<input type="text" inputmode="decimal"' + dp + ' value="' + esc(v) + '">');
    case 'select': {
      const os = f.opts().map((x) => (Array.isArray(x) ? x : [x, x]));
      if (v && !os.some((x) => x[0] === v)) os.push([v, v]);
      if (!f.noEmpty) os.unshift(['', '미분류']);
      return wrap('<select' + dp + '>' + os.map((x) => '<option value="' + esc(x[0]) + '"' + (x[0] === (v || '') ? ' selected' : '') + '>' + esc(x[1]) + '</option>').join('') + '</select>');
    }
    case 'color': return wrap('<div class="sw" role="group" aria-label="' + esc(f.l) + ' 고르기">' + SW.map((c) => '<button type="button" data-act="fcol" data-p="' + ep + '" data-v="' + c + '" style="background:' + c + '" aria-label="' + c + '" aria-pressed="' + (String(v || '').toLowerCase() === c) + '"></button>').join('') + '</div><input type="text"' + dp + ' value="' + esc(v) + '" placeholder="#b8f566" style="max-width:170px">');
    case 'image': return wrap('<div class="imgf"><div class="th">' + (v ? '<img src="' + esc(BLOB(v)) + '" alt="">' : '<div class="ph-img">NO IMAGE</div>') + '</div><div class="ac"><label class="btn sm">' + (v ? '사진 바꾸기' : '사진 올리기') + '<input type="file" class="sr" accept="' + IMG_ACCEPT + '" data-ch="fimg" data-p="' + ep + '"' + (f.max ? ' data-max="' + f.max + '"' : '') + '></label>' + (v ? '<button type="button" class="btn sm dan" data-act="fclr" data-p="' + ep + '">사진 빼기</button>' : '') + '<span class="hint" data-st="' + ep + '"></span></div></div>', true);
    case 'list': {
      const items = Array.isArray(v) ? v : [];
      return '<div class="fld"><span class="lb">' + esc(f.l) + ' · ' + items.length + '</span>' + items.map((it, j) => '<div class="li"><div class="lh"><span>' + pad2(j + 1) + '</span><span class="ed"><button type="button" class="btn sm" data-act="fmv" data-p="' + ep + '" data-v="' + j + '" data-d="-1" aria-label="위로">↑</button><button type="button" class="btn sm" data-act="fmv" data-p="' + ep + '" data-v="' + j + '" data-d="1" aria-label="아래로">↓</button><button type="button" class="btn sm dan" data-act="frm" data-p="' + ep + '" data-v="' + j + '">빼기</button></span></div>' + f.fields.map((sf) => fld(sf, it, path + '.' + j + '.' + sf.k)).join('') + '</div>').join('') +
        '<div class="ed"><button type="button" class="btn sm" data-act="fadd" data-p="' + ep + '">' + esc(f.add) + '</button>' + (f.bulk ? '<label class="btn sm">사진 여러 장 한 번에<input type="file" class="sr" multiple accept="' + IMG_ACCEPT + '" data-ch="fbulk" data-p="' + ep + '"></label>' : '') + '</div>' + hint + '</div>';
    }
  }
  return wrap('<input type="text"' + dp + ' value="' + esc(v) + '"' + (f.ph ? ' placeholder="' + esc(f.ph) + '"' : '') + '>');
}
let F = null;
function openForm(k, id, tid) {
  let item = null, tab = null;
  if (k === 'witem') {
    const pr = id ? String(id).split('~') : [tid, ''];
    tab = S.world.tabs.find((t) => t.id === pr[0]);
    if (!tab) return;
    item = pr[1] ? tab.items.find((x) => x.id === pr[1]) : { t: '', s: '', b: '', c: '#b8f566' };
  } else if (k === 'memo') { // id is "characterId~memoId"; a new memo gets the character id as tid
    const pr = id ? String(id).split('~') : [tid, ''];
    tab = S.chars.find((c) => c.id === pr[0]);
    if (!tab) return;
    item = pr[1] ? tab.memos.find((x) => x.id === pr[1]) : { t: '', blocks: [{ img: '', text: '' }] };
  } else if (KIND[k]) item = id ? KIND[k].list().find((x) => x.id === id) : KIND[k].blank();
  else if (k === 'site') {
    item = { name: S.site.name, sub: S.site.sub, title: S.site.title, motto: S.site.motto, sbUrl: S.board.url, sbKey: S.board.key };
    WORDS.forEach((w, i) => { if (w[0]) item['w' + i] = T(w[0], w[2]); });
  }
  else if (k === 'whead') item = { lead: S.world.lead, meta: S.world.meta };
  else if (k === 'pins') item = { pins: S.world.pins };
  const sch = schema(k, tab);
  if (!item || !sch) return;
  const d = clone(item);
  F = { k, tab: tab ? tab.id : '', isNew: !id && !!(KIND[k] || k === 'witem' || k === 'memo'), d, sch, orig: JSON.stringify(d) };
  drawForm(true);
}
function drawForm(first) {
  if (!F) return;
  const old = LAYER.querySelector('[data-layer="form"] .fb'), top = first || !old ? 0 : old.scrollTop;
  const body = F.k === 'cats' ? catsBody() : F.sch.fields.map((f) => fld(f, F.d, f.k)).join('');
  const d = layer('form', '<button class="fscrim" data-act="formClose" aria-label="편집 창 닫기" tabindex="-1"></button><section class="fp" role="dialog" aria-modal="true" aria-labelledby="fp-h"><div class="fh"><h2 id="fp-h">' + esc(F.sch.title) + (F.k === 'cats' ? '' : F.isNew ? ' 추가' : ' 수정') + '</h2><button type="button" class="btn sm" data-act="formClose" aria-label="닫기">✕</button></div>' +
    '<div class="fb">' + body + '</div><div class="ff"><button type="button" class="btn" data-act="formClose">취소</button><button type="button" class="btn pri" data-act="formApply">' + (F.isNew ? '추가하기' : '반영하기') + '</button></div></section>', 'formClose');
  const fb = d.querySelector('.fb');
  fb.scrollTop = top;
  if (first) { const fine = window.matchMedia && window.matchMedia('(pointer: fine)').matches, i = fine ? fb.querySelector('input:not([type=file]),textarea,select') : d.querySelector('.fh button'); if (i) i.focus(); }
}
function closeForm() { closeLayer('form'); F = null; }
const stat = (p, m) => { const n = LAYER.querySelector('[data-st="' + p + '"]'); if (n) n.textContent = m; };
const listAt = (p) => { let a = getP(F.d, p); if (!Array.isArray(a)) { a = []; setP(F.d, p, a); } return a; };
IN.f = (t) => {
  if (!F) return;
  const p = t.dataset.p, f = defAt(p);
  let v = t.value;
  if (f && f.t === 'tags') v = v.split(/[,，]/).map((x) => x.trim()).filter(Boolean);
  else if (f && f.t === 'lines') v = v.split('\n').map((x) => x.trim()).filter(Boolean);
  setP(F.d, p, v);
  if (f && f.t === 'color') LAYER.querySelectorAll('[data-act="fcol"][data-p="' + p + '"]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === String(v).trim().toLowerCase())));
};
ACT.fcol = (t) => { const p = t.dataset.p; setP(F.d, p, t.dataset.v); LAYER.querySelectorAll('[data-act="fcol"][data-p="' + p + '"]').forEach((b) => b.setAttribute('aria-pressed', String(b === t))); const i = LAYER.querySelector('input[data-p="' + p + '"]'); if (i) i.value = t.dataset.v; };
ACT.fadd = (t) => { const p = t.dataset.p, f = defAt(p); if (!f) return; listAt(p).push(f.blank()); drawForm(); const b = LAYER.querySelector('[data-act="fadd"][data-p="' + p + '"]'); if (b) b.scrollIntoView({ block: 'nearest' }); };
ACT.frm = (t) => { listAt(t.dataset.p).splice(+t.dataset.v, 1); drawForm(); };
ACT.fmv = (t) => { const a = listAt(t.dataset.p), i = +t.dataset.v, j = i + +t.dataset.d; if (j < 0 || j >= a.length) return; const x = a[i]; a[i] = a[j]; a[j] = x; drawForm(); };
ACT.fclr = (t) => { setP(F.d, t.dataset.p, ''); drawForm(); };

/* uploads: files go straight into media/ in the GitHub repository, one commit per batch */
const MAX_UP = 25 * 1024 * 1024;
const EXT = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/webp': 'webp' };
function upErr(e) {
  const m = e && e.message;
  if (m === 'login') return '관리자 로그인을 해야 올릴 수 있어요.';
  if (m === 'type') return '올릴 수 없는 형식이에요. 사진은 png·jpg·gif·webp, 음악은 mp3·m4a·ogg·wav 같은 소리 파일이에요.';
  if (m === 'size') return '25MB보다 큰 파일은 올릴 수 없어요.';
  if (m === 'decode') return '사진을 읽지 못했어요. 다른 파일로 해 주세요.';
  if (m === 'clean') return '이 브라우저에서는 사진 정보를 지울 수 없어서 올리지 않았어요. 크롬이나 사파리 최신 버전에서 올려 주세요.';
  return ghErr(e, '올릴');
}
function mediaName(file, ext) {
  const base = String(file.name || '').replace(/\.[^.]*$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32) || 'file';
  const d = new Date();
  return 'media/' + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '-' + Math.random().toString(36).slice(2, 8) + '-' + base + '.' + ext;
}
// Privacy: every still picture is redrawn before upload. Only pixels survive, so EXIF/GPS, XMP, PNG text
// (e.g. NovelAI prompts and settings) are gone. NovelAI also hides data in the lowest bit of the alpha
// channel, so opaque pictures get alpha 255 everywhere and transparent ones lose that bit.
async function cleanImage(file, max) {
  if (typeof createImageBitmap !== 'function' || typeof document.createElement('canvas').toBlob !== 'function') throw new Error('clean');
  let bmp;
  try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch (e) { try { bmp = await createImageBitmap(file); } catch (x) { throw new Error('decode'); } }
  const m = Math.max(bmp.width, bmp.height), sc = Math.min(1, (max || 1600) / m);
  const w = Math.max(1, Math.round(bmp.width * sc)), h = Math.max(1, Math.round(bmp.height * sc));
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  cx.imageSmoothingQuality = 'high'; cx.drawImage(bmp, 0, 0, w, h);
  if (bmp.close) bmp.close();
  const id = cx.getImageData(0, 0, w, h), px = id.data;
  let opaque = true;
  for (let i = 3; i < px.length; i += 4) if (px[i] < 250) { opaque = false; break; }
  for (let i = 3; i < px.length; i += 4) px[i] = opaque || px[i] >= 254 ? 255 : px[i] & 0xFE;
  cx.putImageData(id, 0, 0);
  const enc = (t, q) => new Promise((r) => cv.toBlob(r, t, q));
  let out = opaque ? await enc('image/webp', 0.92) : null;
  if (!out || !/^image\/(webp|png)$/.test(out.type)) out = await enc('image/png');
  if (!out || !out.size) throw new Error('clean');
  return out;
}
async function prep(file, kind, max) {
  const name = String(file.name || '').toLowerCase(), type = String(file.type || '').toLowerCase();
  let blob = file, ext = '';
  if (kind === 'image') {
    const t = type || (/\.png$/.test(name) ? 'image/png' : /\.jpe?g$/.test(name) ? 'image/jpeg' : /\.gif$/.test(name) ? 'image/gif' : /\.webp$/.test(name) ? 'image/webp' : '');
    if (!EXT[t]) throw new Error('type');
    if (/^image\/(png|jpeg|webp)$/.test(t)) blob = await cleanImage(file, max); // GIF stays as it is so animation keeps working
    ext = EXT[blob.type] || EXT[t];
  } else {
    const m = /\.(mp3|m4a|mp4|aac|ogg|oga|opus|wav|webm|flac)$/.exec(name);
    if (!m && !/^audio\//.test(type)) throw new Error('type');
    ext = m ? m[1] : /mpeg|mp3/.test(type) ? 'mp3' : /ogg/.test(type) ? 'ogg' : /wav/.test(type) ? 'wav' : /webm/.test(type) ? 'webm' : /aac/.test(type) ? 'aac' : 'm4a';
  }
  if (blob.size > MAX_UP) throw new Error('size');
  return { path: mediaName(file, ext), blob, name: file.name || '' };
}
// Returns the uploaded files ({path, name}) and the first error for files that were skipped.
async function uploadAll(files, kind, max) {
  if (!U.owner || !TOKEN) throw new Error('login');
  const ready = [];
  let bad = null;
  for (const f of files) { try { ready.push(await prep(f, kind, max)); } catch (e) { if (!bad) bad = e; } }
  if (ready.length) {
    await commitFiles(ready, (kind === 'music' ? 'BGM' : '사진') + ' 올리기 ' + ready.length + '개 (' + today() + ')', (i, n) => { if (n > 1) toast('올리는 중 ' + i + ' / ' + n + '…'); });
    ready.forEach((f) => { LOCAL[f.path] = URL.createObjectURL(f.blob); });
  }
  if (!ready.length && bad) throw bad;
  return { done: ready.map((f) => ({ path: f.path, name: f.name })), bad };
}
CH.fimg = async (t) => {
  const file = t.files && t.files[0], p = t.dataset.p, ref = F;
  t.value = '';
  if (!file || !F) return;
  stat(p, '올리는 중…');
  try { const r = await uploadAll([file], 'image', +t.dataset.max || 0); if (F !== ref) return; setP(F.d, p, r.done[0].path); drawForm(); }
  catch (e) { stat(p, ''); toast(upErr(e)); }
};
CH.fbulk = async (t) => {
  const files = Array.from(t.files || []), p = t.dataset.p, ref = F, f = defAt(p);
  t.value = '';
  if (!files.length || !F || !f) return;
  toast('올리는 중…');
  try {
    const r = await uploadAll(files, 'image', ((f.fields || []).find((x) => x.t === 'image') || {}).max || 0);
    if (F !== ref) return;
    r.done.forEach((x) => { const it = f.blank(); it.img = x.path; listAt(p).push(it); });
    drawForm();
    toast(r.done.length + '장 올렸어요.' + (r.bad ? ' ' + upErr(r.bad) : ''));
  } catch (e) { toast(upErr(e)); }
};
CH.bulk = async (t) => {
  const files = Array.from(t.files || []), k = t.dataset.k, vid = t.dataset.id;
  t.value = '';
  if (!files.length) return;
  toast('올리는 중…');
  try {
    const r = await uploadAll(files, 'image', k === 'bshots' ? 2400 : 0);
    r.done.forEach((x) => {
      if (k === 'bshots') { const b = S.bcut.items.find((y) => y.id === vid); if (b) b.shots.push({ img: x.path, cap: '' }); }
      else { const v = S.archive.vols.find((y) => y.id === vid); if (v) v.shots.push({ img: x.path, line: '', memo: '' }); }
    });
    markDirty(); render(true);
    toast(r.done.length + '장 올렸어요. “사이트에 저장”을 눌러야 모두에게 보여요.' + (r.bad ? ' ' + upErr(r.bad) : ''));
  } catch (e) { toast(upErr(e)); }
};

/* apply / delete / move */
ACT.formApply = () => {
  if (!F) return;
  if (F.k === 'cats') { applyCats(); return; }
  const d = F.d;
  for (const f of F.sch.fields) if (f.req && !String(d[f.k] == null ? '' : d[f.k]).trim()) { toast('“' + f.l + '” 칸을 채워 주세요.'); const i = LAYER.querySelector('[data-p="' + f.k + '"]'); if (i) i.focus(); return; }
  trimAll(d);
  if (F.k === 'talk') d.blocks = (d.blocks || []).filter((b) => b.img || String(b.text || '').trim());
  if (F.k === 'chan') {
    const day = dayOf(d.date);
    if (day == null) { toast('첫 공개일은 2026.06.02처럼 적어 주세요.'); const i = LAYER.querySelector('[data-p="date"]'); if (i) i.focus(); return; }
    d.date = fullDate(day);
    d.chars = (d.chars || []).filter((c) => c.name || c.tp || c.cd);
    const bad = d.chars.find((c) => (c.tp && !okUrl(c.tp)) || (c.cd && !okUrl(c.cd)));
    if (bad) { toast('“' + (bad.name || '이름 없는 캐릭터') + '”의 링크는 https:// 로 시작해야 해요.'); return; }
    if (d.enter && !/^#[a-z]+(-[A-Za-z0-9_-]+)?$/.test(d.enter) && !okUrl(d.enter)) { toast('세계관 페이지는 #world 같은 사이트 안 주소나 https:// 링크로 적어 주세요.'); return; }
    if (d.kind === 'series') d.color = col(d.color, '#b8f566');
  }
  if (F.k === 'site') {
    const nb = { url: String(d.sbUrl || '').replace(/\/+$/, ''), key: String(d.sbKey || '').replace(/\s+/g, '') };
    if (nb.url || nb.key) {
      if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(nb.url)) { toast('Project URL은 https://○○○○.supabase.co 모양이에요.'); return; }
      if (!/^[A-Za-z0-9._-]{20,}$/.test(nb.key) || /^sb_secret_/i.test(nb.key)) { toast('anon public 키(또는 sb_publishable_ 키)를 붙여 넣어 주세요. secret 키는 안 돼요.'); return; }
      if (/^eyJ/.test(nb.key)) { try { const pl = JSON.parse(atob(nb.key.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); if (pl.role && pl.role !== 'anon') { toast('service_role 키 말고 anon public 키를 넣어 주세요.'); return; } } catch (e) { /* not a readable token; let the server decide */ } }
    }
    if (nb.url !== S.board.url || nb.key !== S.board.key) { S.board = nb; REP.list = null; REP.admin = null; REP.at = 0; }
    S.site.name = d.name; S.site.sub = d.sub; S.site.title = d.title || d.name; S.site.motto = d.motto;
    WORDS.forEach((w, i) => { if (!w[0]) return; const v = String(d['w' + i] || '').trim(); if (!v || v === w[2]) delete S.text[w[0]]; else S.text[w[0]] = v; });
  } else if (F.k === 'memo') {
    const ch = S.chars.find((c) => c.id === F.tab);
    if (!ch) { closeForm(); return; }
    d.blocks = (d.blocks || []).filter((b) => b.img || String(b.text || '').trim());
    if (F.isNew) { d.id = uid('m'); ch.memos.push(d); } else { const i = ch.memos.findIndex((x) => x.id === d.id); if (i >= 0) ch.memos[i] = d; }
    const open = LAYER.querySelector('[data-layer="np"]'), j = ch.memos.findIndex((x) => x.id === d.id);
    closeForm(); markDirty(); render(true);
    if (open && j >= 0) openMemo(ch.id, j);
    toast('반영했어요. 아래 “사이트에 저장”을 눌러야 모두에게 보여요.');
    return;
  } else if (F.k === 'whead') { S.world.lead = d.lead; S.world.meta = (d.meta || []).filter((m) => m.k || m.v); }
  else if (F.k === 'pins') {
    const bad = (d.pins || []).find((p) => !isFinite(parseFloat(p.lon)) || !isFinite(parseFloat(p.lat)));
    if (bad) { toast('“' + (bad.name || '이름 없는 핀') + '”의 경도·위도를 숫자로 적어 주세요.'); return; }
    S.world.pins = (d.pins || []).map((p) => Object.assign(p, { id: p.id || uid('p'), lon: parseFloat(p.lon), lat: parseFloat(p.lat) }));
    U.world.pin = '';
  } else if (F.k === 'witem') {
    const tab = S.world.tabs.find((t) => t.id === F.tab);
    if (!tab) { closeForm(); return; }
    if (F.isNew) { d.id = uid('i'); tab.items.push(d); } else { const i = tab.items.findIndex((x) => x.id === d.id); if (i >= 0) tab.items[i] = d; }
  } else {
    const K = KIND[F.k], list = K.list();
    if (F.isNew) { d.id = uid(F.k.charAt(0)); if (K.first) list.unshift(d); else list.push(d); }
    else { const i = list.findIndex((x) => x.id === d.id); if (i >= 0) list[i] = d; else list.push(d); }
    if (F.k === 'wtab') U.world.tab = d.id;
    if (F.k === 'chan') U.radio.target = d.id; // the dial turns to the channel that was just written
    if (F.k === 'char') { U.memo.id = d.id; U.secret.id = d.id; if (CUR.page === 'memo' || CUR.page === 'secret') replaceHash(CUR.page + '-' + d.id); }
  }
  closeForm(); markDirty(); render(true);
  toast('반영했어요. 아래 “사이트에 저장”을 눌러야 모두에게 보여요.');
};
ACT.formClose = async () => {
  if (F && JSON.stringify(F.d) !== F.orig && !(await ask('이 창에서 고친 내용을 버릴까요?', '버리기', true))) return;
  closeForm();
};
ACT.edit = (t) => openForm(t.dataset.k, t.dataset.id);
ACT.add = (t) => openForm(t.dataset.k, '', t.dataset.id);
ACT.siteForm = () => openForm('site');
ACT.worldHead = () => openForm('whead');
ACT.pins = () => openForm('pins');
function listOf(k, id) {
  if (k === 'witem') { const pr = String(id).split('~'), tab = S.world.tabs.find((x) => x.id === pr[0]); return tab ? [tab.items, pr[1]] : null; }
  if (k === 'memo') { const pr = String(id).split('~'), ch = S.chars.find((x) => x.id === pr[0]); return ch ? [ch.memos, pr[1]] : null; }
  return KIND[k] ? [KIND[k].list(), id] : null;
}
ACT.del = async (t) => {
  const k = t.dataset.k, L = listOf(k, t.dataset.id);
  if (!L) return;
  const [list, iid] = L, i = list.findIndex((x) => x.id === iid);
  if (i < 0) return;
  const it = list[i], label = it.title || it.name || it.code || it.label || it.t || '이 항목';
  if (!(await ask('“' + label + '”을(를) 지울까요?' + (k === 'wtab' ? '\n탭 안의 항목도 함께 지워져요.' : '') + '\n저장하기 전이라면 “되돌리기”로 살릴 수 있어요.', '지우기', true))) return;
  const j = list.findIndex((x) => x.id === iid);
  if (j < 0) return;
  list.splice(j, 1);
  markDirty();
  if (CUR.sub === iid && (k === 'notice' || k === 'vol' || k === 'bcut' || k === 'talk')) { go(CUR.page); return; }
  render(true);
};
ACT.mv = (t) => {
  const L = listOf(t.dataset.k, t.dataset.id);
  if (!L) return;
  const [list, iid] = L, i = list.findIndex((x) => x.id === iid), j = i + +t.dataset.d;
  if (i < 0 || j < 0 || j >= list.length) return;
  const x = list[i]; list[i] = list[j]; list[j] = x;
  markDirty(); render(true);
};

/* categories */
const CATS = {
  notice: () => ({ o: S.notice, key: 'cats', items: S.notice.posts, title: '공지 분류' }),
  bcut: () => ({ o: S.bcut, key: 'cats', items: S.bcut.items, title: 'B컷 폴더' }),
  archive: () => ({ o: S.archive, key: 'cats', items: S.archive.vols, title: '짤뽑 분류' }),
  memo: () => ({ o: S, key: 'charCats', items: S.chars, title: '캐릭터 소속' }),
  secret: () => ({ o: S, key: 'charCats', items: S.chars, title: '캐릭터 소속' })
};
ACT.cats = (t) => {
  const c = CATS[t.dataset.k];
  if (!c) return;
  const x = c(), d = { list: x.o[x.key].map((v) => ({ o: v, v })) };
  F = { k: 'cats', ck: t.dataset.k, d, sch: { title: x.title + ' 편집', fields: [] }, orig: JSON.stringify(d), isNew: false };
  drawForm(true);
};
function catsBody() {
  return '<div class="catl">' + F.d.list.map((c, j) => '<div class="ci"><input type="text" data-in="cat" data-v="' + j + '" value="' + esc(c.v) + '" aria-label="분류 ' + (j + 1) + ' 이름"><button type="button" class="btn sm" data-act="cmv" data-v="' + j + '" data-d="-1" aria-label="위로">↑</button><button type="button" class="btn sm" data-act="cmv" data-v="' + j + '" data-d="1" aria-label="아래로">↓</button><button type="button" class="btn sm dan" data-act="crm" data-v="' + j + '">삭제</button></div>').join('') +
    '<button type="button" class="btn sm" data-act="cadd">+ 분류 추가</button><p style="margin:16px 0 0;font-size:13px;color:var(--mut)">이름을 바꾸면 그 분류에 있던 글도 같이 옮겨 가요. 지운 분류의 글은 ‘미분류’가 돼요.</p></div>';
}
IN.cat = (t) => { if (F && F.k === 'cats' && F.d.list[+t.dataset.v]) F.d.list[+t.dataset.v].v = t.value; };
ACT.cadd = () => { F.d.list.push({ o: null, v: '' }); drawForm(); const ins = LAYER.querySelectorAll('[data-in="cat"]'); if (ins.length) ins[ins.length - 1].focus(); };
ACT.crm = (t) => { F.d.list.splice(+t.dataset.v, 1); drawForm(); };
ACT.cmv = (t) => { const a = F.d.list, i = +t.dataset.v, j = i + +t.dataset.d; if (j < 0 || j >= a.length) return; const x = a[i]; a[i] = a[j]; a[j] = x; drawForm(); };
function applyCats() {
  const x = CATS[F.ck](), before = x.o[x.key].slice(), ren = new Map(), next = [];
  F.d.list.forEach((c) => { const v = String(c.v).trim(); if (c.o != null && v) ren.set(c.o, v); if (v && next.indexOf(v) < 0) next.push(v); });
  x.items.forEach((it) => { if (!it.cat) return; if (ren.has(it.cat)) it.cat = ren.get(it.cat); else if (before.indexOf(it.cat) >= 0) it.cat = ''; });
  x.o[x.key] = next;
  const fix = (u) => { if (u && u.cat) u.cat = ren.get(u.cat) || (next.indexOf(u.cat) >= 0 ? u.cat : ''); };
  if (x.key === 'charCats') { fix(U.memo); fix(U.secret); } else fix(U[F.ck]);
  closeForm(); markDirty(); render(true);
  toast('분류를 바꿨어요. “사이트에 저장”을 눌러야 모두에게 보여요.');
}


/* boot: the owner reads the latest copy straight from GitHub, visitors read the published one */
ACT.reload = () => location.reload();
(async () => {
  let d = null;
  if (TOKEN) {
    try { const L = await loadLatest(); d = L.data; SHA = L.sha; U.owner = true; }
    catch (e) {
      if (e && e.status === 401) { setToken('', false); setTimeout(() => toast('관리자 로그인이 풀렸어요. 주소 끝에 #admin을 붙여 다시 로그인해 주세요.'), 400); }
      else U.owner = true;
    }
  }
  if (!d) { try { d = await loadPublic(); } catch (e) { d = null; } }
  if (!d || typeof d !== 'object') {
    VIEW.innerHTML = '<div class="boot err"><b>' + esc(S.site.name) + '</b><p>내용을 불러오지 못했어요.</p><button class="btn" data-act="reload">다시 불러오기</button></div>';
    return;
  }
  S = normalize(d); SAVED = JSON.stringify(S); READY = true;
  render();
  if (location.hash === '#admin') openAdmin();
  else if (U.owner) checkDraft();
})();
})();
/*END-ACCORD-SITE-JS*/
