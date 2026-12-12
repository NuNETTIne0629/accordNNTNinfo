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
  const site = obj(s, 'site'); str(site, 'name', 'ACCORD'); str(site, 'sub', '제작 사담'); str(site, 'title', 'ACCORD 제작 사담'); str(site, 'motto', 'The sea is dead. Only remains below the blue.');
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

const U = { edit: false, owner: false, dirty: false, saving: false, notice: { cat: '' }, bcut: { cat: '', sel: '' }, archive: { cat: '' }, memo: { cat: '', id: '' }, secret: { cat: '', id: '', open: {} }, world: { tab: '' } };
const PAGES = {}, ACT = {}, IN = {}, CH = {}, STOP = [];

const APP = document.getElementById('app') || document.body.appendChild(document.createElement('div'));
APP.innerHTML = '<div id="view"></div><div id="ui"></div><div id="layer"></div><div id="toast" aria-live="polite"></div>';
const VIEW = APP.querySelector('#view'), UI = APP.querySelector('#ui'), LAYER = APP.querySelector('#layer'), TOAST = APP.querySelector('#toast');
VIEW.innerHTML = '<div class="boot" role="status">ACCORD</div>';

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
  syncBgm();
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
const NAVS = [['world', '00', '세계관'], ['notice', '01', '공지'], ['bcut', '02', 'B컷'], ['archive', '03', '짤뽑'], ['memo', '04', '잡설정'], ['secret', '05', '비설'], ['talk', '06', '잡담']];
function bgmMini() {
  if (S.bgm.asset) return '<button class="bgm-mini" data-act="bgm" aria-label="BGM 재생/정지"><i>♪</i><span class="bgm-st">BGM</span></button>';
  const y = okUrl(S.bgm.youtube);
  return y ? '<a class="bgm-mini" href="' + esc(y) + '"><i>♪</i>BGM ↗</a>' : '<a class="bgm-mini" href="#"><i>♪</i>BGM</a>';
}
function nav(cur) {
  return '<header class="nav"><a class="logo" href="#" aria-label="메인으로">' + LOGO + '<b>' + esc(S.site.name) + '</b><span>' + esc(S.site.sub) + '</span></a>' +
    '<nav class="links" aria-label="주요 메뉴">' + NAVS.map(([k, n, l]) => '<a href="#' + k + '"' + (k === cur ? ' aria-current="page"' : '') + '><i>' + n + '</i>' + esc(T('nav.' + k, l)) + '</a>').join('') + '</nav>' + bgmMini() + '</header>';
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
  return '<footer class="foot">' + a('#', 'foot.back', '← 지구로 돌아가기') + a('#' + nx[0], 'foot.' + CUR.page + '.next', nx[1] + ' →') + '</footer>' + (U.owner ? '<p class="adm">' + admLink() + '</p>' : '');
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

/* BGM */
let AUD = null;
function bgmAudio() {
  if (!S.bgm.asset) return null;
  if (!AUD || AUD.dataset.id !== S.bgm.asset) {
    if (AUD) AUD.pause();
    AUD = new Audio(BLOB(S.bgm.asset));
    AUD.dataset.id = S.bgm.asset; AUD.loop = true; AUD.preload = 'none';
    ['play', 'pause', 'ended', 'error'].forEach((ev) => AUD.addEventListener(ev, syncBgm));
    AUD.addEventListener('timeupdate', bgmProg);
  }
  return AUD;
}
ACT.bgm = async () => {
  const a = bgmAudio();
  if (!a) { toast(okUrl(S.bgm.youtube) ? '테마송은 유튜브 링크로 들을 수 있어요.' : '아직 등록된 BGM이 없어요.'); return; }
  try { if (a.paused) await a.play(); else a.pause(); }
  catch (e) { toast('재생하지 못했어요. 잠시 뒤 다시 눌러 주세요.'); }
  syncBgm();
};
function bgmProg() { const p = AUD && AUD.duration ? AUD.currentTime / AUD.duration * 100 : 0; APP.querySelectorAll('.prog i').forEach((n) => { n.style.width = p.toFixed(1) + '%'; }); }
function syncBgm() {
  const on = !!(AUD && !AUD.paused);
  APP.dataset.playing = on ? '1' : '0';
  APP.querySelectorAll('.bgm-st').forEach((n) => { n.textContent = on ? 'playing' : 'BGM'; });
  APP.querySelectorAll('.disc[data-act="bgm"]').forEach((n) => { n.setAttribute('aria-label', on ? 'BGM 일시정지' : 'BGM 재생'); n.setAttribute('aria-pressed', String(on)); });
  bgmProg();
}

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
    '<button class="btn sm" data-act="siteForm">사이트·BGM</button><button class="btn sm" data-act="revert"' + (U.dirty ? '' : ' disabled') + '>되돌리기</button>' +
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
      toast('비밀번호를 바꿨어요. 1~2분 뒤부터 다른 기기에서도 새 비밀번호로 로그인돼요.' + (board === false ? ' 제보 관리는 사이트·BGM 창의 “설정 SQL 복사”를 한 번 더 실행해 주세요.' : ''));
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


/* pixel globe */
const hx = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const REDUCE = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const GP = {
  p: [
    ['#0b100f', '#121a17', '#18231f', '#1f2c26'], ['#0f140d', '#182113', '#212d18', '#2b3a1d'], ['#0e0c0a', '#171410', '#201b15', '#2a231b'],
    ['#222220', '#46463f', '#6b6b63', '#94938a'], ['#191816', '#312f2b', '#48453f', '#615d55'], ['#2a2a27', '#56564f', '#7f7f76', '#abaa9f'],
    ['#0d2a10', '#1c5420', '#34862b', '#6cc43d'], ['#12340f', '#2a6a1f', '#4fa432', '#93dc4f'], ['#232422', '#55574f', '#83857c', '#b1b2a8'],
    ['#051c22', '#092f38', '#0d4552', '#156473'], ['#0b1817', '#102523', '#15322f', '#1c423b']
  ].map((a) => a.map(hx)),
  smog: ['#1d1d18', '#34332a', '#4d4a3b', '#68644f'].map(hx), bg: ['#121512', '#171a16', '#1d211c'].map(hx),
  ring: hx('#121410'), rimL: hx('#9c9369'), rimD: hx('#34322a'), white: hx('#f6ffe0'), lime: hx('#c8ff7a'), mark: hx('#b8f566'), markD: hx('#7fae45')
};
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
let GLOBE = null;
function globeBuild() {
  const W = 240, H = 120, S = 1.5, BW = 200, BH = 160, CX = 100, CY = 82, R = 72;
    const D = [
      [1, [-168,65.6,-165,68,-162,70,-156.5,71.3,-150,70.4,-141,69.7,-135,69.2,-128,70,-120,69,-115,68.5,-108,68.2,-100,67.8,-96,68.5,-94,71.5,-89,69,-85,69.5,-82,68,-81.5,66.5,-84,65.5,-86,64,-90,63.8,-94,61,-94.5,59,-92.5,57,-88,56,-85,55.2,-82.5,55,-82,53,-80,51.5,-79,54.5,-77,56.5,-77,58.5,-78,60.5,-78,62.3,-74,62.2,-71,61.2,-69.5,59,-66,58.8,-64.5,60.3,-61.5,56.5,-58,54,-56,52,-59,50.2,-64,50.2,-66,49.2,-64.5,48.5,-64.5,46.5,-61,45.6,-63.5,44.6,-65.8,43.7,-66.5,44.8,-67.5,44.5,-70,43.6,-70.5,41.8,-72,41.2,-74,40.5,-75,38.8,-76,37,-75.6,35.3,-77.5,34.5,-79,33.4,-81,31.6,-81.2,29.5,-80.1,26.8,-80.4,25.2,-81.2,25.4,-82.7,28,-84,30,-86,30.4,-88.5,30.4,-89.5,29.1,-91,29.3,-94,29.6,-97.2,27.6,-97.5,25,-97.5,22.5,-96,19.2,-94.5,18.2,-91.5,18.6,-90.4,21,-87.1,21.5,-87.6,18.5,-88.3,16.2,-86,15.9,-83.3,15,-83.6,11.5,-83,10,-81.5,8.9,-79.6,9.6,-77.4,8.6,-78.2,7.5,-80,7.3,-80.4,8.2,-82,8.2,-83.7,8.6,-85.7,10.2,-87.5,12.9,-89.5,13.5,-91.5,14,-93.5,15.8,-95.5,15.7,-98,16.2,-101,17.3,-105.5,19.8,-105.4,21.5,-106.5,23.3,-108.5,25.5,-110.5,27.8,-112.2,29.4,-114.6,31.6,-114.1,29.5,-112.6,27.4,-111.5,25.8,-110.3,24.1,-109.6,23.1,-110.6,23.8,-112.1,25.2,-112.5,26.8,-114.2,28,-115.1,29.6,-116.4,31.3,-117.1,32.6,-118.4,34,-120.6,34.6,-121.9,36.6,-122.5,37.8,-123.7,39.3,-124.2,40.4,-124.4,43,-124,46.3,-124.7,48.4,-123.1,48.3,-124.9,49.9,-127.5,50.8,-128,52,-130.5,54.4,-132.5,56.5,-134.5,58.1,-136.6,58.3,-139.8,59.8,-143,60.1,-146.5,60.8,-149.5,59.8,-152.3,59.3,-154,58.5,-156.3,57.3,-158.6,56,-162,55,-164.5,54.4,-161.5,55.9,-158,57.5,-157.7,58.7,-160,58.6,-162.2,58.7,-164.7,60.3,-165.2,61.4,-165,62.6,-163.8,63.2,-161.2,63.6,-161,64.5,-163.8,64.6,-166.2,64.6]],
      [1, [-90,72,-85,73.6,-80,73.8,-76,72.6,-71,71,-67.5,69.6,-66,67.8,-62,66.8,-63.5,64.8,-65,63.2,-68,62.5,-71.5,63,-73,64.5,-76.5,64.3,-78,64.8,-77.5,66.5,-74,67.6,-78,69.5,-82,69.8,-86,70.4]],
      [1, [-118,73.2,-112,73.4,-105,73.2,-101.5,70.5,-104,68.9,-110,68.6,-116,69.2,-119,71.2]],
      [1, [-125.5,71.8,-123.5,74.3,-118.5,74.6,-115.5,73.6,-119,71.4]],
      [1, [-96,77,-90,76.6,-82,76.4,-80,74.6,-92,74.6,-96,75.5]],
      [1, [-92,78.5,-83,77.2,-77,78.5,-74,80,-62,82.4,-70,83,-82,82.8,-92,81.3,-95,79.5]],
      [1, [-24,65.5,-22,66.5,-18,66.2,-15,66.4,-13.5,65.2,-15,64.3,-18.5,63.4,-22,63.8]],
      [1, [-59.3,47.6,-56,49.8,-55.5,51.6,-53.6,49.2,-52.7,47.6,-53.6,46.6,-56,47.6]],
      [1, [-84.9,21.9,-82,23.1,-80,23.1,-77,21.8,-74.2,20.2,-77.5,19.9,-78.5,21.5,-81.8,22.2]],
      [1, [-74.4,18.5,-72.8,19.9,-70,19.7,-68.4,18.5,-71.5,17.6,-74.4,18.3]],
      [1, [-77.4,8.6,-76,9.4,-75.5,10.7,-74.2,11.3,-72.2,12.3,-71.6,11.2,-70,11.4,-68.3,10.5,-66,10.6,-64,10.7,-61.8,10.7,-61,10,-60,8.6,-58.5,7.3,-57,6,-55,5.9,-53,5.6,-51.6,4.2,-51,3,-50,1.8,-50,0.2,-48.5,-0.6,-47,-0.7,-44.5,-2.3,-42.5,-2.8,-40,-2.9,-38.4,-3.7,-36.5,-5,-35.2,-5.5,-34.8,-7.6,-35.3,-9.4,-37,-11.3,-38.8,-13,-39,-16,-39.4,-17.9,-40.4,-20.3,-41,-22,-42.5,-23,-44.6,-23.3,-46.6,-24.1,-48.4,-25.8,-48.6,-28.4,-50,-30.4,-51.2,-31.8,-52.5,-33.4,-53.5,-34.4,-55,-34.9,-56.8,-34.5,-58.5,-34.4,-57.5,-35.5,-57,-37.3,-57.8,-38.2,-59.6,-38.8,-62.2,-38.9,-62.3,-40.6,-65,-41,-64.3,-42.4,-63.6,-42.8,-65,-43.4,-65.4,-45,-67.5,-46.3,-66.5,-47.7,-68.2,-50.1,-69.2,-50.9,-68.4,-52.3,-68.6,-54,-66.5,-54.9,-67.5,-55.4,-69.5,-55.5,-71.5,-54.6,-73.4,-53.3,-74.6,-51.8,-75.5,-49,-75.3,-46.8,-74.4,-45.6,-73.7,-43.4,-73.6,-41.8,-73.6,-39.5,-73.4,-37.2,-72.2,-35.2,-71.6,-33,-71.4,-30.3,-71.3,-28,-70.5,-25,-70.1,-21.5,-70.3,-18.4,-71.4,-17.5,-73.8,-16,-75.9,-14.3,-76.3,-13,-77.8,-11,-78.9,-8.4,-79.9,-6.8,-81.2,-6,-81.1,-4.3,-80.3,-3.4,-79.8,-2.6,-80.5,-2.4,-80.9,-1.3,-80,0.4,-80,0.9,-78.9,1.6,-78.6,2.5,-77.5,3.8,-77.3,5.5,-77.5,6.7,-77.9,7.2]],
      [1, [-5.9,35.8,-4,35.2,-2,35.1,0,35.9,3,36.8,6,37,8.5,36.9,10.3,37.3,11,36.9,10.4,36.1,11.1,35.2,10.2,34.4,10.6,33.5,11.5,33.1,13.2,32.9,15.2,32.3,17.6,31,19,30.4,20,30.9,20.1,32.2,21.5,32.9,23.2,32.6,25,31.9,27.5,31.4,29.8,31.3,31.5,31.5,32.3,31.3,32.6,30,33,28.8,33.6,27.6,34.6,26,35.8,23.8,36.9,21.7,37.3,19,38.6,17.8,39.6,15.6,40.8,14.4,42,13.2,43.3,12.4,43.3,11.8,44.6,10.4,46.8,10.8,49.5,11.4,51.3,11.8,51.1,10.4,50.6,8.6,49.3,6.3,47.8,4.4,46,2.3,44,1,42.4,-0.6,41,-2,39.9,-3.6,39.2,-4.7,38.8,-6.4,39.4,-8,39.7,-10,40.5,-10.9,40.6,-14.5,39.8,-16.5,37.4,-17.8,35.7,-19.5,35.4,-21.3,35.5,-23.9,34.5,-25,32.8,-25.9,32.6,-28.3,31.6,-29.2,30.3,-31.2,28.5,-32.6,27,-33.6,25.7,-33.9,23.6,-33.9,22,-34.2,20,-34.8,18.5,-34.2,18.2,-32.5,17.3,-30,16.4,-28.6,15.2,-27,14.5,-23.5,14.4,-22.2,13.2,-20.2,11.8,-17.6,11.7,-15.8,12.3,-13.8,13.6,-12,13,-9.5,13.2,-8.7,12.3,-6.2,12.2,-5.8,11.7,-4.5,10.2,-3,9,-1.3,9.3,-0.6,9.5,1,9.8,2.5,9.6,3.9,8.7,4.5,7.5,4.4,6,4.3,5,5.6,4.3,6.3,2.8,6.4,1.3,6.1,-0.3,5.6,-2,4.8,-3.6,5.1,-5.2,5.1,-7.6,4.4,-9.3,5.2,-10.8,6.3,-12.4,7.4,-13.3,8.5,-14.7,10.5,-15.4,11.5,-16.7,12.4,-16.8,13.6,-17.4,14.7,-16.6,16.3,-16.3,18.6,-16.5,19.8,-17,21,-16,23.5,-15,24.6,-14.4,26,-13,27.6,-11.5,28.2,-10,29.6,-9.7,30.6,-9.6,32.2,-8.4,33.3,-6.7,34.2,-6,35.4]],
      [1, [49.3,-12,50.3,-15,50.4,-16,49.5,-17.5,48.7,-20.7,47.6,-24.2,47,-25.1,45.3,-25.6,44,-24.8,43.6,-23.5,43.3,-21.6,44.4,-19.8,44,-17.5,44.3,-16.2,46.4,-15.6,47.6,-14.4,48.8,-12.6]],
      [1, [-5.6,36,-6.3,36.6,-7.4,37.2,-8.9,37,-8.8,38.7,-9.5,39.4,-8.8,40.5,-8.7,42.2,-9.3,43,-8,43.7,-5.6,43.5,-3.5,43.5,-1.8,43.4,-1.3,44.6,-1.2,46.1,-2.2,47.2,-4.4,47.8,-4.7,48.5,-3,48.8,-1.6,48.7,-1.3,49.7,0.2,49.5,1.6,50.3,1.7,50.9,3,51.3,4.4,51.9,4.7,53,6.9,53.4,8.6,53.9,8.6,55.5,8.1,56.8,9.8,57.6,10.6,57.7,10.3,56.5,10,55.2,10.9,54.4,12.3,54.3,14.2,53.9,16.5,54.5,18.6,54.7,19.9,54.4,21.2,55.6,21.1,56.8,21.6,57.5,22.6,57.7,24.3,57.2,24.1,58.3,23.5,58.9,24.8,59.4,28,59.5,30.2,59.9,29,60.4,26.5,60.4,25,60.2,22.8,59.9,21.4,60.8,21.5,62.3,21.2,63,22.5,64,24.5,64.9,25.4,65.3,24,65.8,22.3,65.8,21.2,64.8,20.2,63.7,19,63.3,17.8,62.5,17.3,61.5,17.3,60.6,18.6,60.2,18.9,59.4,17.6,58.8,16.7,57.8,16.4,56.6,15.8,56.1,14.3,55.5,12.9,55.5,12.6,56.2,11.9,57.6,11.2,58.9,10.6,59.6,10,59,8.5,58.2,6.6,58.1,5.6,58.9,5.2,60.5,5,61.8,6,62.6,8.5,63.6,10.5,64.5,12.5,66,14,67.5,15.5,68.5,17,69.3,19.5,70,22.5,70.6,25.8,71.1,28.5,70.9,30.9,70,33,69.3,36,69,40,67.8,41,66.6,44,68.6,46,68.2,48.5,67.7,53.5,68.8,55.5,68.4,59,68.9,60.5,69.8,64.5,69.3,67,68.8,68.5,70.5,70,73.4,73,72.5,78,72.3,80.5,73.6,86,74,87,75.2,95,76,100,76.7,104.3,77.7,108,76.6,113,75.6,113.5,73.6,118,73.6,123.5,73.7,127,73.5,129.5,72.5,131,71,135,71.5,139,71.7,141,72.6,146,72.4,150,71.6,152.5,70.9,157,71,160,70.2,162,69.6,167,69.7,170.5,70.1,176,69.8,180,68.8,180,65.2,177.3,62.6,174,61.8,171,60.5,164.5,59.9,163.5,57.8,162.3,56.3,161.8,55.2,160,54,158.6,52.9,156.6,51,155.7,54.8,156.4,57.5,160,61.2,155.5,59.4,151,59.5,145,59.3,141.5,58.6,138.5,56.4,137,54.4,139.5,54.2,141.4,53,140.7,51.4,140.3,48.9,138.6,47,136.8,45.3,135.1,43.6,133,42.8,131.8,43.1,130.7,42.5,129.9,41.4,129.7,40.8,128.6,40.1,127.5,39.6,128.4,38.6,129.4,37,129.4,35.5,129,35.1,127.6,34.7,126.4,34.4,126.5,35.6,126.6,37.1,126.1,37.8,125.2,37.8,124.7,39.6,124.3,39.9,122.3,39.4,121.2,38.8,122.2,40.5,121,40.8,119.8,40,118.2,39.2,117.7,38.6,118.6,37.6,119.2,37.4,120.6,37.7,122.6,37.4,121.3,36.7,120.3,36,119.3,35,120.3,33.9,121,32.2,121.9,31,121.6,29.9,121.9,29,120.8,27.8,119.7,26,118.8,24.8,117.2,23.6,116,22.8,114.2,22.3,112.9,21.9,111,21.4,110.4,20.4,109.7,21.4,108.5,21.6,107.4,21.1,106.6,20.3,105.8,19,106.6,17.5,107.6,16.5,108.3,15.5,109,13.8,109.2,12,108.5,11,107,10.4,106.4,9.6,105,8.6,104.8,9.7,104.4,10.4,103.1,10.9,102.6,12,101.7,12.7,100.9,13.4,100.1,13.2,99.6,11.5,99.2,10.2,99.9,8.6,100.4,7.2,101.5,6.8,102.4,6.1,103.4,4.7,103.5,2.8,104.3,1.4,103.4,1.3,101.9,2.5,101,3.6,100.4,5.2,100.2,6.5,99.6,7.6,98.3,8.2,98.6,9.8,98.6,11.8,98.2,13.2,97.7,15.5,97.2,16.9,95.4,15.8,94.3,16,94.6,17.5,94.2,19,93.3,20,92.3,21.4,91.8,22.3,90.5,22.1,89.2,21.7,88.1,21.8,86.9,20.8,86.5,19.9,85,19.3,84,18.3,82.3,16.7,81.3,15.9,80.2,15.3,80.3,13.5,79.8,11.8,79.8,10.3,78.2,8.9,77.5,8.1,76.5,8.9,76.2,10,75.6,11.6,74.8,12.8,74.1,14.9,73.4,16.4,72.9,18.7,72.8,20.4,72.6,21.4,72.3,22,70.4,21,69,22.3,68.6,23.4,67.5,23.9,66.6,25.4,64.5,25.3,61.6,25.2,59.4,25.4,57.3,25.8,56.6,27.2,54.6,26.6,53,27,51.4,27.9,50.5,29.3,49.4,30,48.5,29.9,47.8,29.5,48.5,28.4,49.6,26.9,50.2,26,50.8,25.1,51.6,25.9,51.6,24.5,52.6,24.2,54.3,24.3,55.6,25.6,56.3,26.3,56.4,24.8,57.5,23.8,58.7,23.6,59.8,22.5,58.9,21,57.8,19.9,57,18.8,55.4,17.6,54.3,17,52.2,15.6,49.5,14.6,48.3,13.9,45.6,13.1,44.9,12.8,43.5,12.6,42.8,14.9,42.6,16.4,41.5,18.6,40.5,19.7,39.2,21.3,38.8,22.4,37.5,24.5,36.6,26,35.6,27.7,34.9,29.4,34.3,27.8,33.5,28.5,32.6,29.9,32.3,31.2,34.2,31.3,34.8,32.3,35.1,33.1,35.6,34.5,35.9,35.5,36.2,36.6,34.7,36.8,33.6,36.2,32.4,36.1,31,36.8,29.7,36.2,28.3,36.8,27.4,37.3,26.8,38.4,26.5,39.4,26.2,40,27.5,40.4,29,40.95,30.5,41.1,31.7,41.3,33.3,42,35.2,42,36.8,41.4,38.4,40.95,40.2,40.95,41.6,41.5,41.6,42.6,40.2,43.3,38.6,44.4,37.4,44.9,36.6,45.4,35.4,45.1,33.9,44.4,32.6,45.4,33.6,45.9,32,46.4,31,46.6,30.2,45.8,29.6,45.2,28.8,44.4,28.6,43.4,27.9,42.6,28,41.9,28.9,41.2,27.5,40.95,26.5,40.6,26,40.8,25,40.9,23.9,40.6,22.9,40.6,23.3,39.9,22.6,39.4,23.1,38.5,24.1,38.2,23.7,37.7,22.9,37.5,22.4,36.5,21.7,36.8,21.4,37.7,21.1,38.3,20.7,39,20.1,39.6,19.5,40.4,19.4,41.8,18.6,42.4,17.5,43,16.4,43.5,15.2,44.3,14.2,45.2,13.6,45.6,12.4,45.4,12.3,44.5,13.6,43.5,14.6,42.3,16,41.9,16.2,41.3,17.3,40.9,18.5,40.1,17.9,39.9,17.2,40.4,16.5,39.7,17.1,39,16.6,38.4,16,37.9,15.7,38.3,16.1,39,15.6,40,14.9,40.3,14.3,40.8,13.5,41.3,12.5,41.6,11.6,42.3,10.5,42.9,10.3,43.6,9.6,44.1,8.9,44.4,8,43.9,7.4,43.7,6.5,43.1,5.4,43.3,4.5,43.4,3.4,43.3,3.1,42.4,3.2,41.9,2.1,41.3,0.9,40.8,0,39.8,-0.3,39.4,0.2,38.8,-0.6,38.2,-0.9,37.6,-1.9,36.9,-2.3,36.8,-4.4,36.7,-5.2,36.4]],
      [1, [-5.7,50.1,-3.5,50.3,-1.3,50.7,1.4,51.2,1.7,52.7,0.2,53.5,-0.5,54.5,-1.4,55,-2,55.9,-1.8,57.5,-3.2,58.6,-5,58.6,-6.2,57.5,-5.6,56.3,-5,55,-3,54.1,-4.5,53.3,-4.2,52.3,-5.2,51.8,-3,51.5,-4.5,51.1]],
      [1, [-6,52.2,-6.2,53.3,-5.9,54.6,-7.3,55.3,-8.5,54.4,-10,54.2,-9.6,53.2,-10.4,51.9,-8.5,51.6]],
      [1, [12.4,37.9,15.6,38.3,15.1,36.7,12.6,37.6]],
      [1, [8.2,41,9.8,41.1,9.6,39.1,8.4,39]],
      [1, [52,71.5,55.5,73.5,59,75.5,64,76.6,68.5,76.9,64,75,57.5,72,55.5,70.6]],
      [1, [11,78.5,16,80,23,80.5,27,80,21,78,17,76.6,13,77.5]],
      [1, [-180,68.8,-175,67.5,-171.5,66.9,-169.8,66.1,-171,65.4,-173.5,64.3,-176,64.6,-178.5,65.4,-180,65.2]],
      [1, [130.2,31.3,131.4,31.4,132,33.5,134.7,33.8,135.8,33.5,137,34.6,139,34.7,140.4,35.4,140.8,36.9,141.5,38.3,142,39.5,141.4,41.4,140,40.6,139.8,38.8,138.5,37.4,136.8,37.3,136,35.7,133,35.5,131.3,34.4,130,33.5,129.8,32.7]],
      [1, [140,41.5,141.2,41.8,143.2,42,145.5,43.3,145,44.2,141.9,45.5,141.6,43.2,140.4,43.3,139.9,42.3]],
      [1, [142,46,143.5,46.5,143,49,144,49.3,143,53.3,142.5,54.3,142,52,142.2,49]],
      [1, [120.1,23,121,22,121.9,24.5,121.5,25.3,120.7,24.6]],
      [1, [108.6,19.2,109.5,18.2,110.6,18.8,111,19.7,110.2,20.1,109.1,19.8]],
      [1, [79.8,6.2,80.6,5.9,81.8,7.5,81.2,8.6,80,9.8,79.8,8]],
      [1, [119.8,16,120.6,18.5,122.2,18.5,122.5,16.5,124,13.5,122,13.5,120.6,14.3]],
      [1, [122,7,123.5,8,125.5,9.7,126.5,7.5,125.5,5.8,124,6.2]],
      [1, [122,10,124,11.5,125.5,11.2,125,10,123.5,9.5,122.5,9.8]],
      [1, [95.3,5.6,97.5,5.2,100.4,2.2,103.7,-1,106,-3,105.9,-5.8,104.5,-5.9,102.3,-4,100.4,-0.8,98.7,1.7,97,3.5]],
      [1, [105.2,-6.8,106.8,-6.1,110.4,-6.9,112.7,-6.9,114.4,-7.8,114.5,-8.7,110.4,-8.2,106.5,-7.4]],
      [1, [109,1.6,109.6,-1.3,110.2,-3,114.5,-4,116.3,-3.5,116.6,-1,117.9,1,118.5,4.5,119.2,5.3,117,7,115.5,5.2,113.5,3.8,111.2,2.5]],
      [1, [119.4,-5.5,120.5,-5.6,121.2,-4.6,122.8,-4.5,121.5,-1.8,123.3,-1,124.5,1.3,121,1.2,120,0.5,119.8,-2.5]],
      [1, [131,-1,134,-0.9,138,-1.6,141,-2.6,145.8,-4.9,147.5,-6.2,147.9,-8,150.5,-10.6,148,-10.2,146.5,-8.8,144,-7.8,142.5,-9.3,141,-9.1,139,-8.1,137.8,-5.5,135,-4.4,132.8,-4,132,-2.8,133,-2.3,131.2,-1.6]],
      [1, [124,-9.4,125,-8.6,127.2,-8.4,125.2,-9.6]],
      [1, [172.7,-34.4,174.5,-36.5,175.9,-37.4,178.5,-37.7,177.9,-39.2,176.9,-39.6,174.8,-41.3,174.6,-39.8,173.8,-39.1,174.6,-37.3]],
      [1, [172.7,-40.5,174.3,-41.7,173.3,-43,172.8,-43.8,171.3,-44.4,170.7,-45.9,169,-46.6,166.5,-46,166.8,-45.3,168.3,-44,170.6,-42.9,172.1,-41.3]],
      [3, [-73,78.2,-66.5,81,-60,82,-50,82.6,-40,83.5,-28,83.3,-20,82,-17,80.5,-19,78,-18.5,76,-21,74.3,-22,72.5,-24.5,70.5,-27,68.5,-32,68.2,-36,66,-40,65,-42.5,62,-43.5,60,-46,60.8,-48.5,61.5,-50.5,63.5,-51.5,65.5,-53.5,67.5,-52,69.6,-55,70.8,-55.5,72.5,-57.5,74.5,-60,75.8,-66,76.2,-71,77.4]],
      [3, [-58,-63.3,-56.5,-63.8,-60,-65.5,-62.5,-66.5,-64,-68.5,-66.5,-70,-68,-71.5,-72,-72.5,-76,-72.6,-66,-67,-62,-64.5]],
      [2, [142.5,-10.7,143.5,-12.6,143.8,-14.1,145.3,-15,145.8,-16.9,146.3,-18.9,147.6,-19.4,148.8,-20.3,149.5,-22.3,150.9,-23.4,152.6,-25.2,153.1,-27.4,153.6,-28.6,153.1,-30.8,152.5,-32.2,151.8,-32.9,151.2,-33.9,150.2,-35.8,149.9,-37.5,148,-37.8,146.4,-39.1,144.6,-38.4,143.5,-38.8,142,-38.4,140.6,-38,139.6,-37.2,139.3,-35.8,138.1,-35.6,137.6,-35.2,137.9,-33.3,137.7,-32.5,136.8,-33.6,135.9,-34.9,134.2,-32.8,132,-31.9,129,-31.6,125,-32.5,123.5,-33.9,121.9,-33.9,118,-35,115,-34.3,115.7,-33.3,115.7,-31.8,114.9,-29.2,114.6,-28.4,113.5,-26.5,113.4,-25.5,113.7,-24,114.1,-21.8,116.7,-20.6,118.6,-20.3,121.2,-19.5,122.2,-17.9,123.6,-16.4,125.2,-14.6,126.9,-13.9,128.2,-15,129.6,-14.9,130.3,-13.2,130.8,-12.4,132.6,-11.5,135.8,-12.2,136.9,-12.3,135.9,-13.8,135.4,-14.7,137.8,-16.4,139.3,-17.4,140.9,-17.4,141.4,-15,141.6,-12.6]],
      [2, [144.6,-40.7,148.3,-40.9,148.3,-42.2,147.3,-43.2,146,-43.6,145.2,-42.2]],
      [0, [47.5,45.6,49.3,46.5,51.5,47,53,46.8,53.2,45.3,51.3,44.5,52.5,42,53,40,54,37.4,51.5,36.8,49.5,37.5,49,38.5,49.5,40.3,48.5,41.8,47.5,43,47,44.5]]
    ];
  const polys = D.map(([c, a]) => Object.assign(bbox(a), { c }));
  const cls = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) {
    const lat = 90 - (j + 0.5) * S;
    for (let i = 0; i < W; i++) {
      const lon = -180 + (i + 0.5) * S;
      let c = (lat < -71 || (lat < -67.5 && lon > 15 && lon < 165)) ? 3 : 0;
      for (const p of polys) { if (lon < p.x0 || lon > p.x1 || lat < p.y0 || lat > p.y1) continue; if (inPoly(lon, lat, p.a)) c = p.c; }
      cls[j * W + i] = c;
    }
  }
  const hd = new Float32Array(W * H).fill(99);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    if (cls[j * W + i] !== 2) continue;
    for (let dj = -6; dj <= 6; dj++) {
      const jj = j + dj; if (jj < 0 || jj >= H) continue;
      for (let di = -6; di <= 6; di++) { const dd = Math.sqrt(di * di + dj * dj), kk = jj * W + (i + di + W) % W; if (dd < hd[kk]) hd[kk] = dd; }
    }
  }
  for (let k = 0; k < W * H; k++) if (cls[k] === 0 && hd[k] <= 6.4) cls[k] = hd[k] <= 3.2 ? 4 : 5;
  const vn = (x, y, sc, s) => {
    const P = W / sc, gx = x / sc, gy = y / sc, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy), xa = ((x0 % P) + P) % P, xb = (xa + 1) % P;
    const a = ghash(xa, y0, s), b = ghash(xb, y0, s), c = ghash(xa, y0 + 1, s), e = ghash(xb, y0 + 1, s);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + e) * ux * uy;
  };
  const pal = new Uint8Array(W * H), cloud = new Float32Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i, v = 0.62 * vn(i, j, 12, 1) + 0.38 * vn(i, j, 4, 2), c = cls[k];
    pal[k] = c === 0 ? (v > 0.64 ? 1 : v < 0.36 ? 2 : 0) : c === 1 ? (v > 0.66 ? 4 : v < 0.34 ? 5 : 3) : c === 2 ? (v > 0.55 ? 7 : 6) : c === 3 ? 8 : c === 4 ? 9 : 10;
    cloud[k] = 0.6 * vn(i, j, 20, 3) + 0.4 * vn(i, j, 6, 4) + 0.1 * Math.sin(j * 0.33);
  }
  const n = BW * BH, kind = new Uint8Array(n), pj = new Int16Array(n), pl = new Float32Array(n), lv = new Uint8Array(n), th = new Float32Array(n), bgc = new Uint8Array(n);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const f0 = -18 * Math.PI / 180, sp = Math.sin(f0), cp = Math.cos(f0);
  const ln = Math.hypot(-0.55, 0.5, 0.67), Lx = -0.55 / ln, Ly = 0.5 / ln, Lz = 0.67 / ln;
  for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) {
    const k = y * BW + x, nx = (x + 0.5 - CX) / R, ny = (CY - y - 0.5) / R, rho = Math.hypot(nx, ny), b = (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
    if (rho <= 1) {
      const nz = Math.sqrt(Math.max(0, 1 - rho * rho)), cc = nz, sc = Math.min(1, rho);
      const lat = rho < 1e-6 ? f0 : Math.asin(cc * sp + ny * sc * cp / rho);
      const dl = rho < 1e-6 ? 0 : Math.atan2(nx * sc, rho * cp * cc - ny * sp * sc);
      pj[k] = Math.min(H - 1, Math.max(0, Math.floor((90 - lat * 180 / Math.PI) / S)));
      pl[k] = dl * 180 / Math.PI;
      const dd = nx * Lx + ny * Ly + nz * Lz;
      lv[k] = dd < -0.12 ? 0 : Math.max(1, Math.min(3, 1 + Math.floor((dd + 0.12) / 1.12 * 3 + (b - 0.5) * 0.9)));
      th[k] = 0.71 + (b - 0.5) * 0.08;
      kind[k] = rho > 0.984 ? 2 : 1;
    } else if (rho <= 1.035) kind[k] = 4;
    else if (rho > 1.06 && ghash(x, y, 9) < 0.15 * Math.max(0, 1 - (rho - 1.06) / 0.8)) { kind[k] = 3; bgc[k] = Math.floor(ghash(x, y, 10) * 3); }
  }
  const au = [];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (cls[j * W + i] === 2) au.push(-180 + (i + 0.5) * S, 90 - (j + 0.5) * S);
  return { W, S, BW, BH, CX, CY, R, sp, cp, cls, pal, cloud, kind, pj, pl, lv, th, bgc, au };
}
function mountGlobe(cv, onVis, onPick) {
  if (!cv || !cv.getContext) return () => {};
  if (!GLOBE) GLOBE = globeBuild();
  const G = GLOBE, P = GP, ctx = cv.getContext('2d'), im = ctx.createImageData(G.BW, G.BH), d = im.data;
  let lam = REDUCE ? 140 : 165, lt = 0, over = false, bb = null, vis = null, raf = 0;
  const parts = [0, 1, 2, 3, 4].map(() => ({ lon: 0, lat: 0, age: 9, life: 1 }));
  const wrap = (v) => ((v % 360) + 360) % 360;
  const set = (x, y, c) => { if (x < 0 || y < 0 || x >= G.BW || y >= G.BH) return; const o = (y * G.BW + x) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; };
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    const t = ts / 1000, dt = lt ? Math.min(0.1, Math.max(0, t - lt)) : 0;
    lt = t;
    if (!REDUCE) { lam -= (over ? 2.5 : 9) * dt; if (lam < -180) lam += 360; }
    const { W, S, BW, BH, CX, CY, R, sp, cp, cls, pal, cloud, kind, pj, pl, lv, th, bgc } = G;
    const lamC = lam * 0.82, tick = Math.floor(t * 7);
    let x0 = 999, y0 = 999, x1 = -1, y1 = -1, na = 0;
    for (let k = 0, o = 0; k < BW * BH; k++, o += 4) {
      const kd = kind[k];
      if (kd === 0) { d[o + 3] = 0; continue; }
      let col;
      if (kd === 3) col = P.bg[bgc[k]];
      else if (kd === 4) col = P.ring;
      else if (kd === 2) col = lv[k] > 0 ? P.rimL : P.rimD;
      else {
        const row = pj[k] * W, cell = row + (Math.floor(wrap(pl[k] + lam + 180) / S) % W), c = cls[cell];
        let lev = lv[k];
        if (c === 2) {
          if (lev < 1) lev = 1;
          col = P.p[pal[cell]][lev];
          const hv = ((Math.imul(cell, 2654435761) ^ Math.imul(tick + cell * 7, 40503)) >>> 0) % 1000;
          if (hv > 978) col = P.white; else if (hv > 935) col = P.lime;
          const x = k % BW, y = (k - x) / BW;
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          na++;
        } else {
          col = P.p[pal[cell]][lev];
          if (c !== 4 && cloud[row + (Math.floor(wrap(pl[k] + lamC + 180) / S) % W)] > th[k]) col = P.smog[lev];
        }
      }
      d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
    }
    const v = na > 24, rad = Math.PI / 180;
    for (const q of parts) {
      q.age += dt;
      if (q.age > q.life) { const r = Math.floor(Math.random() * G.au.length / 2); q.lon = G.au[r * 2]; q.lat = G.au[r * 2 + 1]; q.age = 0; q.life = 0.6 + Math.random() * 0.9; }
      const sz = Math.round(Math.sin(q.age / q.life * Math.PI) * 3);
      if (sz < 1) continue;
      const la = q.lat * rad, dl = (q.lon - lam) * rad, cosc = sp * Math.sin(la) + cp * Math.cos(la) * Math.cos(dl);
      if (cosc < 0.2) continue;
      const px = Math.floor(CX + Math.cos(la) * Math.sin(dl) * R), py = Math.floor(CY - (cp * Math.sin(la) - sp * Math.cos(la) * Math.cos(dl)) * R);
      set(px, py, P.white);
      for (let a = 1; a <= sz; a++) { const c = a === sz ? P.markD : P.lime; set(px + a, py, c); set(px - a, py, c); set(px, py + a, c); set(px, py - a, c); }
    }
    if (v) {
      const bx0 = x0 - 3, by0 = y0 - 3, bx1 = x1 + 3, by1 = y1 + 3;
      if (tick % 8 !== 0) for (let a = 0; a < 5; a++) {
        set(bx0 + a, by0, P.mark); set(bx0, by0 + a, P.mark); set(bx1 - a, by0, P.mark); set(bx1, by0 + a, P.mark);
        set(bx0 + a, by1, P.mark); set(bx0, by1 - a, P.mark); set(bx1 - a, by1, P.mark); set(bx1, by1 - a, P.mark);
      }
      let lx = bx1 + 1, ly = by0 - 1, s = 0;
      const ty = 34, dot = () => { if (s++ % 3 !== 2) set(lx, ly, P.markD); };
      while (ly !== ty && lx < BW - 8) { dot(); lx++; ly += ly > ty ? -1 : 1; }
      while (ly !== ty) { dot(); ly += ly > ty ? -1 : 1; }
      while (lx < BW) { dot(); lx++; }
      bb = [bx0 - 2, by0 - 2, bx1 + 2, by1 + 2];
    } else bb = null;
    ctx.putImageData(im, 0, 0);
    if (v !== vis) { vis = v; onVis(v); }
  }
  const hit = (e) => {
    if (!bb) return false;
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * G.BW, y = (e.clientY - r.top) / r.height * G.BH;
    return x >= bb[0] && x <= bb[2] && y >= bb[1] && y <= bb[3];
  };
  cv.addEventListener('mousemove', (e) => { over = true; cv.style.cursor = hit(e) ? 'pointer' : 'default'; });
  cv.addEventListener('mouseleave', () => { over = false; });
  cv.addEventListener('click', (e) => { if (hit(e)) onPick(); });
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}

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


/* pages */
const hexA = (h, a) => { h = col(h, '#b8f566'); if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; return 'rgba(' + hx(h).join(',') + ',' + a + ')'; };
const pad3 = (n) => String(n).padStart(3, '0');
const charColor = (c) => col(c.color, catColor(c.cat, S.charCats));
const emptyBox = (big, small, k) => '<div class="empty">' + (k ? tx(k + '.b', big, 'span', 'px') + tx(k + '.s', small) : '<span class="px">' + esc(big) + '</span><span>' + esc(small) + '</span>') + '</div>';
const addBar = (txt, btns) => (U.edit ? '<div class="addbar"><p>' + esc(txt) + '</p>' + btns + '</div>' : '');
const bulkBtn = (label, k, id) => '<label class="btn sm">' + esc(label) + '<input type="file" class="sr" accept="image/png,image/jpeg,image/gif,image/webp" multiple data-ch="bulk" data-k="' + k + '"' + (id ? ' data-id="' + esc(id) + '"' : '') + '></label>';
const replaceHash = (h) => { try { history.replaceState(null, '', '#' + h); const r = route(); CUR = r; } catch (e) { /* ignore */ } };

/* home */
const DISC = '<svg width="46" height="46" viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="21" fill="#0a0b0a"></circle><circle cx="23" cy="23" r="15.5" fill="none" stroke="#3a3f3a" stroke-width="1.2"></circle><circle cx="23" cy="23" r="11" fill="none" stroke="#3a3f3a" stroke-width="1.2"></circle><circle cx="23" cy="23" r="6.5" fill="#b8f566"></circle><circle cx="23" cy="23" r="1.7" fill="#0a0b0a"></circle><path d="M8.5 15Q12.5 8.8 19.5 6.8" stroke="#e6e8e1" stroke-width="1.7" fill="none" stroke-linecap="round"></path></svg>';
function player() {
  const y = okUrl(S.bgm.youtube);
  return '<div class="player" role="group" aria-label="BGM 플레이어">' +
    '<div class="sh doodle" style="background:#3a3f3a;transform:translate(9px,10px) rotate(3deg)"></div>' +
    '<div class="sh doodle" style="background:#b8f566;transform:translate(4px,5px) rotate(-2deg)"></div>' +
    '<div class="card doodle"><div class="bar">' + tx('home.player', 'BGM player') + '<span aria-hidden="true">♪♫</span></div><div class="in">' +
    '<div class="row"><button class="disc doodle" data-act="bgm" aria-label="BGM 재생" aria-pressed="false" title="눌러서 재생 · 정지">' + DISC + '</button><div class="pm"><div class="tt">' + esc(S.bgm.title) + '</div><div class="ar">' + esc(S.bgm.artist) + '</div></div></div>' +
    '<div class="prog"><i></i></div>' +
    (y ? (U.edit ? tx('home.yt', '유튜브에서 듣기 ↗', 'span', 'ytl') : '<a href="' + esc(y) + '">' + esc(T('home.yt', '유튜브에서 듣기 ↗')) + '</a>') : '') +
    (U.edit ? '<button class="btn sm" data-act="siteForm" style="color:#0a0b0a;border-color:#0a0b0a">BGM 바꾸기</button>' : '') +
    '</div></div></div>';
}
PAGES.home = {
  render() {
    const co = (U.edit ? '<div class="callout mono" id="callout">' : '<a class="callout mono" id="callout" href="#world">') + '<span class="s"><i></i><span id="sig">SIGNAL FOUND</span></span>' + tx('home.co.t', 'ACCORD', 'span', 't px') + tx('home.co.d', '구 오스트레일리아 대륙, 2201년. 마지막으로 남은 땅에 세운 나라.', 'span', 'd') + tx('home.co.g', '세계관 보기 →', 'span', 'g') + (U.edit ? '</div>' : '</a>');
    return '<div class="home"><div class="topline"></div>' +
      '<header class="home-h"><p class="brand mono"><span class="px">' + esc(S.site.name) + '</span><span class="x" aria-hidden="true">✕✕✕</span><span>' + esc(S.site.sub) + '</span>' + tx('home.tag', '— 챗봇 제작 사담', 'span', 'm') + '</p>' +
      '<p class="slogan mono">' + tx('home.year', 'YEAR 2201 · FORMER AUSTRALIA') + '<b>' + esc(S.site.motto) + '</b></p></header>' +
      '<button class="menu-tab" data-act="menu" aria-haspopup="dialog"><span class="px">' + esc(T('menu.tab', 'MENU')) + '</span><span class="v">' + esc(T('menu.tab2', '메뉴')) + '</span></button>' +
      '<div class="hero"><aside class="side"><dl class="mono">' + tx('home.k1', 'SEA', 'dt') + tx('home.v1', 'DEAD · 오염', 'dd') + tx('home.k2', 'LAND', 'dt') + tx('home.v2', 'ASH · 잿빛', 'dd') + tx('home.k3', 'GREEN', 'dt') + tx('home.v3', 'ACCORD · 마지막 땅', 'dd', 'l') + '</dl>' + player() + '</aside>' +
      '<div class="gw"><canvas class="pix" id="globe" width="200" height="160" role="img" aria-label="천천히 도는 도트 지구. 바다와 땅은 잿빛으로 오염됐고 오스트레일리아만 초록빛으로 반짝인다. 반짝이는 땅을 누르면 세계관으로 이동한다."></canvas><div class="gw-player">' + player() + '</div></div>' + co + '</div>' +
      '<p class="big px" aria-hidden="true">' + esc(S.site.name) + '/<i></i></p><h1 class="sr">' + esc(S.site.title) + '</h1></div>';
  },
  mount() {
    const co = document.getElementById('callout'), sig = document.getElementById('sig');
    STOP.push(mountGlobe(document.getElementById('globe'), (v) => { if (co) co.style.opacity = v ? '1' : '.5'; if (sig) sig.textContent = v ? 'SIGNAL FOUND' : 'SIGNAL LOST'; }, () => { if (!U.edit) go('world'); }));
  }
};
const MENU = [['world', '00', '세계관', 'WORLD · ACCORD 2201'], ['notice', '01', '업데이트 공지', 'NOTICE'], ['bcut', '02', '에셋 B컷', 'ASSET B-CUT'], ['archive', '03', '짤뽑 아카이빙', 'ARCHIVE'], ['memo', '04', '잡설정', 'CHARACTER MEMO'], ['secret', '05', '비설 · 본명', 'CLASSIFIED'], ['talk', '06', '잡담', 'TALK']];
ACT.menu = () => {
  const y = okUrl(S.bgm.youtube);
  const last = S.bgm.asset ? '<button class="mi" data-act="bgm" style="width:100%;background:none;border:0;border-bottom:1px solid var(--ln);text-align:left;cursor:pointer"><span class="px">07</span><span><b>BGM 재생</b><small>THEME SONG</small></span><span aria-hidden="true">♪</span></button>'
    : y ? '<a class="mi" href="' + esc(y) + '"><span class="px">07</span><span><b>유튜브 · 테마송</b><small>YOUTUBE ↗</small></span><span aria-hidden="true">↗</span></a>'
    : '<div class="mi" style="opacity:.5"><span class="px">07</span><span><b>테마송</b><small>COMING SOON</small></span><span></span></div>';
  const d = layer('menu', '<button class="scrim" data-act="menuClose" aria-label="메뉴 닫기" tabindex="-1"></button><nav class="drawer" role="dialog" aria-modal="true" aria-label="전체 메뉴"><div class="dh"><span class="px">MENU / 메뉴</span><button class="btn sm" data-act="menuClose" aria-label="메뉴 닫기">✕</button></div>' +
    MENU.map(([k, n, l, s]) => '<a class="mi" href="#' + k + '"><span class="px">' + n + '</span><span><b>' + esc(T('menu.' + k, l)) + '</b><small>' + esc(T('menu.' + k + '.s', s)) + '</small></span><span aria-hidden="true">→</span></a>').join('') + last +
    '<p class="tail">' + esc(S.site.motto) + '<br>YEAR 2201 · ACCORD' + (U.owner ? '<br>' + admLink() : '') + '</p></nav>', 'menuClose');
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
const boardOff = () => (U.owner ? '<div class="empty"><span class="px">NOT CONNECTED</span><span>오류 제보와 잡담 좋아요는 아래 막대의 “사이트·BGM” 창에서 Supabase를 연결하면 켜져요. 연결 전까지 방문자에게는 이 탭이 안 보여요.</span></div>' : emptyBox('COMING SOON', '오류 제보 게시판은 준비 중이에요.'));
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
      addBar('날짜가 최신인 글이 위로 올라가요. 글과 사진을 순서대로 넣을 수 있어요.' + (boardOn() ? '' : ' 좋아요 버튼은 “사이트·BGM” 창에서 Supabase를 연결하면 보여요.'), '<button class="btn sm pri" data-act="add" data-k="talk">+ 새 잡담</button>') +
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
  if (/not admin/.test(m)) return '관리 키가 맞지 않아요. 사이트·BGM 창에서 “설정 SQL 복사”를 다시 실행해 주세요.';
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
// Menu wording that sits inside links and buttons, so it is edited in the 사이트·BGM form instead of in place.
const WORDS = [['', '위쪽 메뉴 이름']].concat(NAVS.map(([k, , l]) => ['nav.' + k, l, l]),
  [['', '왼쪽 MENU 안의 이름']], MENU.reduce((a, [k, , l, s]) => a.concat([['menu.' + k, l, l], ['menu.' + k + '.s', l + ' 아래 작은 글씨', s]]), []),
  [['', '첫 화면 MENU 버튼'], ['menu.tab', 'MENU 버튼 글씨', 'MENU'], ['menu.tab2', 'MENU 버튼 아래 글씨', '메뉴']]);
const WITEM = { text: ['제목', '작은 제목 (선택)', '본문'], timeline: ['연도', '제목', '내용'], cards: ['이름', '꼬리표 (선택)', '설명'], glossary: ['용어', '원어 · 영문 (선택)', '뜻'] };
const KIND = {
  notice: { list: () => S.notice.posts, first: 1, blank: () => ({ title: '', cat: U.notice.cat || S.notice.cats[0] || '', date: today(), body: '', img: '' }) },
  bcut: { list: () => S.bcut.items, first: 1, blank: () => ({ name: '', cat: U.bcut.cat || S.bcut.cats[0] || '', date: today(), note: '', shots: [] }) },
  vol: { list: () => S.archive.vols, blank: () => ({ title: '', cat: U.archive.cat || S.archive.cats[0] || '', date: today(), tags: [], intro: '', color: '#b8f566', shots: [] }) },
  char: { list: () => S.chars, blank: () => { const c = U.memo.cat || S.charCats[0] || ''; return { code: '', name: '', cat: c, role: '', color: catColor(c, S.charCats), img: '', quote: '', chips: [], memos: [], real: '', secrets: [] }; } },
  wtab: { list: () => S.world.tabs, blank: () => ({ label: '', kind: 'text', items: [] }) },
  talk: { list: () => S.talk.posts, first: 1, blank: () => ({ title: '', date: today(), blocks: [{ img: '', text: '' }] }) }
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
    case 'site': return { title: '사이트 · BGM', fields: [{ k: 'name', l: '사이트 이름 (로고)', t: 'text', req: 1 }, { k: 'sub', l: '로고 옆 작은 글씨', t: 'text' }, { k: 'motto', l: '슬로건', t: 'text' }, { k: 'bt', l: 'BGM 제목', t: 'text' }, { k: 'ba', l: 'BGM 제목 아래 작은 글씨', t: 'text' },
      { k: 'bgm', l: 'BGM 파일', t: 'music', hint: 'mp3 · m4a · ogg · wav 같은 소리 파일을 올릴 수 있어요 (25MB까지). 수노에서 받은 mp3를 그대로 올리면 돼요.' }, { k: 'yt', l: '유튜브 링크 (선택)', t: 'text', ph: 'https://youtu.be/…', hint: '파일이 없을 때는 이 링크로 들으러 가요.' },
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
    case 'music': return wrap('<div class="imgf"><div class="th" style="display:grid;place-items:center;font:700 26px Silkscreen,monospace;color:' + (v ? 'var(--lime)' : 'var(--mut)') + '" aria-hidden="true">♪</div><div class="ac"><span class="hint" data-st="' + ep + '">' + (v ? '파일이 등록돼 있어요.' : '등록된 파일이 없어요.') + '</span><label class="btn sm">' + (v ? '파일 바꾸기' : '파일 올리기') + '<input type="file" class="sr" accept="' + MUS_ACCEPT + '" data-ch="fmus" data-p="' + ep + '"></label>' + (v ? '<button type="button" class="btn sm dan" data-act="fclr" data-p="' + ep + '">파일 빼기</button>' : '') + '</div></div>', true);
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
    item = { name: S.site.name, sub: S.site.sub, motto: S.site.motto, bt: S.bgm.title, ba: S.bgm.artist, bgm: S.bgm.asset, yt: S.bgm.youtube, sbUrl: S.board.url, sbKey: S.board.key };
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
const MUS_ACCEPT = '.mp3,.m4a,.mp4,.aac,.ogg,.oga,.opus,.wav,.webm,.flac,audio/*';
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
CH.fmus = async (t) => {
  const file = t.files && t.files[0], p = t.dataset.p, ref = F;
  t.value = '';
  if (!file || !F) return;
  stat(p, '올리는 중… (음악 파일은 조금 걸려요)');
  try { const r = await uploadAll([file], 'music'); if (F !== ref) return; setP(F.d, p, r.done[0].path); drawForm(); toast('올렸어요. “반영하기” 다음 “사이트에 저장”까지 눌러 주세요.'); }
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
  if (F.k === 'site') {
    if (d.yt && !okUrl(d.yt)) { toast('유튜브 링크는 https:// 로 시작해야 해요.'); return; }
    const nb = { url: String(d.sbUrl || '').replace(/\/+$/, ''), key: String(d.sbKey || '').replace(/\s+/g, '') };
    if (nb.url || nb.key) {
      if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(nb.url)) { toast('Project URL은 https://○○○○.supabase.co 모양이에요.'); return; }
      if (!/^[A-Za-z0-9._-]{20,}$/.test(nb.key) || /^sb_secret_/i.test(nb.key)) { toast('anon public 키(또는 sb_publishable_ 키)를 붙여 넣어 주세요. secret 키는 안 돼요.'); return; }
      if (/^eyJ/.test(nb.key)) { try { const pl = JSON.parse(atob(nb.key.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); if (pl.role && pl.role !== 'anon') { toast('service_role 키 말고 anon public 키를 넣어 주세요.'); return; } } catch (e) { /* not a readable token; let the server decide */ } }
    }
    if (nb.url !== S.board.url || nb.key !== S.board.key) { S.board = nb; REP.list = null; REP.admin = null; REP.at = 0; }
    S.site.name = d.name; S.site.sub = d.sub; S.site.motto = d.motto;
    S.bgm.title = d.bt; S.bgm.artist = d.ba; S.bgm.asset = d.bgm || ''; S.bgm.youtube = d.yt || '';
    if (AUD && AUD.dataset.id !== S.bgm.asset) { AUD.pause(); AUD = null; }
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
    VIEW.innerHTML = '<div class="boot err"><b>ACCORD</b><p>내용을 불러오지 못했어요.</p><button class="btn" data-act="reload">다시 불러오기</button></div>';
    return;
  }
  S = normalize(d); SAVED = JSON.stringify(S); READY = true;
  render();
  if (location.hash === '#admin') openAdmin();
  else if (U.owner) checkDraft();
})();
})();
/*END-ACCORD-SITE-JS*/
