// 자료실 화면. 작품·분류는 모두 /catalog.json에서 읽는다 (여기에 작품을 적지 않는다).
'use strict';
const $ = s => document.querySelector(s);
const h = (tag, attrs = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null && v !== false) k.startsWith('on') ? el.addEventListener(k.slice(2), v) : el.setAttribute(k, v === true ? '' : v);
  el.append(...kids.flat().filter(k => k != null && k !== false));
  return el;
};
const yearLabel = y => y == null ? '' : y < 0 ? `기원전 ${-y}년` : `${y}년`;
const span = w => !w.years || w.years.from == null ? '' : w.years.to != null && w.years.to !== w.years.from ? `${yearLabel(w.years.from)} ~ ${yearLabel(w.years.to)}` : yearLabel(w.years.from);
const dur = s => s ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}` : '';

async function loadCatalog() {
  const r = await fetch('/catalog.json', { cache: 'no-cache' });
  if (!r.ok) throw new Error('목록을 불러오지 못했습니다');
  const c = await r.json();
  c.eraById = Object.fromEntries(c.taxonomy.eras.map(e => [e.id, e]));
  c.cultureById = Object.fromEntries(c.taxonomy.cultures.map(e => [e.id, e]));
  return c;
}
function footer(c) {
  $('#credits').replaceChildren(...c.site.credits.map(x => h('span', {}, `${x.role} ― `, h('b', {}, x.name))));
  if (c.site.notice) $('#notice').textContent = c.site.notice;
  if (c.preview) $('#banner').replaceChildren(h('div', { class: 'banner' }, '검수용 미리보기 — 비공개·검수 중 작품이 함께 보입니다. 이 묶음은 배포하지 않습니다.'));
}

/* ---------- 목록 ---------- */
function listPage(c) {
  const params = new URLSearchParams(location.search);
  const st = { view: ['era', 'culture', 'all', 'student'].includes(params.get('view')) ? params.get('view') : 'era', era: params.get('era') || '', culture: params.get('culture') || '', q: params.get('q') || '' };
  if (!c.eraById[st.era]) st.era = '';
  if (!c.cultureById[st.culture]) st.culture = '';
  $('#q').value = st.q;

  const norm = s => (s || '').toLowerCase().replace(/\s+/g, '');
  const text = w => norm([w.title, w.subtitle, w.description, ...(w.topics || []), ...w.eras.map(i => c.eraById[i]?.name), ...w.cultures.map(i => c.cultureById[i]?.name)].join(' '));
  const match = (w, skip) => (skip === 'era' || !st.era || w.eras.includes(st.era)) && (skip === 'culture' || !st.culture || w.cultures.includes(st.culture)) && (!st.q || text(w).includes(norm(st.q)));

  function chips(box, key, items) {
    const all = c.works.filter(w => match(w, key)).length;
    box.replaceChildren(
      h('button', { class: 'chip', type: 'button', 'aria-pressed': String(!st[key]), onclick: () => set({ [key]: '' }) }, '전체', h('small', {}, all)),
      ...items.map(t => {
        const n = c.works.filter(w => match(w, key) && w[key === 'era' ? 'eras' : 'cultures'].includes(t.id)).length;
        return h('button', { class: 'chip', type: 'button', title: t.hint, 'aria-pressed': String(st[key] === t.id), disabled: !n && st[key] !== t.id, onclick: () => set({ [key]: st[key] === t.id ? '' : t.id }) }, t.name, h('small', {}, n));
      }));
  }
  function card(w) {
    const first = c.cultureById[w.cultures[0]];
    return h('a', { class: 'card', href: w.watch },
      h('div', { class: 'thumb', style: `--c:${first?.color || '#555'}`, 'aria-hidden': 'true' },
        w.thumbnail ? h('img', { src: w.thumbnail, alt: '', loading: 'lazy' }) : h('div', { class: 'ph' }, w.title),
        w.status && w.status !== 'public' ? h('span', { class: 'flag' }, w.status === 'draft' ? '초안' : '검수 중') : null,
        w.kind === 'game' ? h('span', { class: 'dur' }, '수업 게임') : null,
        w.durationSec ? h('span', { class: 'dur' }, dur(w.durationSec)) : null),
      h('div', { class: 'body' },
        h('h3', {}, w.title),
        w.subtitle ? h('div', { class: 'meta' }, w.subtitle) : null,
        span(w) ? h('div', { class: 'meta' }, span(w)) : null,
        h('div', { class: 'tags' },
          ...w.eras.map(i => h('span', { class: 'tag' }, c.eraById[i]?.name)),
          ...w.cultures.map(i => h('span', { class: 'tag cul', style: `--c:${c.cultureById[i]?.color}` }, c.cultureById[i]?.name)))));
  }
  function render() {
    for (const b of document.querySelectorAll('[data-view]')) b.setAttribute('aria-pressed', String(b.dataset.view === st.view));
    const isStu = st.view === 'student';
    for (const id of ['#era-chips', '#culture-chips']) $(id).parentElement.hidden = isStu;
    if (isStu) return renderStudent();
    chips($('#era-chips'), 'era', c.taxonomy.eras);
    chips($('#culture-chips'), 'culture', c.taxonomy.cultures);
    const hits = c.works.filter(w => match(w));
    const list = $('#list');
    $('#status').textContent = c.works.length ? `작품 ${hits.length}편${hits.length !== c.works.length ? ` / 전체 ${c.works.length}편` : ''}` : '';
    if (!c.works.length) return list.replaceChildren(h('div', { class: 'empty' }, '아직 공개된 자료가 없습니다. 곧 채워집니다.'));
    if (!hits.length) return list.replaceChildren(h('div', { class: 'empty' }, '조건에 맞는 자료가 없습니다.', h('br'), h('button', { type: 'button', onclick: () => set({ era: '', culture: '', q: '' }) }, '조건 모두 풀기')));
    if (st.view === 'all') return list.replaceChildren(h('div', { class: 'grid' }, hits.map(card)));
    // 한 작품이 여러 시대·문화권에 속하면 각 묶음에 모두 나온다. 빈 묶음은 숨긴다.
    const key = st.view === 'era' ? 'eras' : 'cultures', tax = st.view === 'era' ? c.taxonomy.eras : c.taxonomy.cultures;
    list.replaceChildren(...tax.map(t => {
      const ws = hits.filter(w => w[key].includes(t.id));
      return ws.length ? h('section', { class: 'group' }, h('h2', {}, t.name, h('small', {}, `${t.hint ? t.hint + ' · ' : ''}${ws.length}편`)), h('div', { class: 'grid' }, ws.map(card))) : null;
    }).filter(Boolean));
  }
  // 학생제작: 모둠 이름·작품 제목·링크만 보인다(학생 개인정보 없음). 작품은 원래 공개된 주소에서 열린다.
  function renderStudent() {
    const student = c.student, list = $('#list');
    const sections = Array.isArray(student) ? student : student ? [student] : [];
    const query = norm(st.q);
    const matches = sections.map(({ title, works }) => ({
      title,
      works: works.filter(w => norm(`${title} ${w.group} ${w.title}`).includes(query)),
    }));
    const count = matches.reduce((total, section) => total + section.works.length, 0);
    $('#status').textContent = sections.length ? `학생 작품 ${count}편` : '';
    if (!count) return list.replaceChildren(h('div', { class: 'empty' }, sections.length ? '조건에 맞는 학생 작품이 없습니다.' : '아직 등록된 학생 작품이 없습니다.'));

    const sectionsWithMatches = matches.filter(({ works }) => works.length);
    list.replaceChildren(...sectionsWithMatches.map(({ title, works }) => {
      const cards = works.map(w => h('a', { class: 'card', href: w.url },
        h('div', { class: 'thumb', 'aria-hidden': 'true' }, w.thumbnail ? h('img', { src: w.thumbnail, alt: '', loading: 'lazy' }) : h('div', { class: 'ph' }, w.title), h('span', { class: 'dur' }, '학생제작')),
        h('div', { class: 'body' }, h('h3', {}, w.title), h('div', { class: 'meta' }, w.group))));
      return h('section', { class: 'group' }, h('h2', {}, title, h('small', {}, `${works.length}편`)),
        h('div', { class: 'grid' }, cards));
    }));
  }
  function set(patch) {
    Object.assign(st, patch);
    const p = new URLSearchParams();
    for (const k of ['view', 'era', 'culture', 'q']) if (st[k] && !(k === 'view' && st[k] === 'era')) p.set(k, st[k]);
    history.replaceState(null, '', p.size ? `?${p}` : location.pathname);
    try { sessionStorage.setItem('lastList', location.pathname + location.search); } catch {}
    render();
  }
  for (const b of document.querySelectorAll('[data-view]')) b.addEventListener('click', () => set({ view: b.dataset.view }));
  let t; $('#q').addEventListener('input', e => { clearTimeout(t); t = setTimeout(() => set({ q: e.target.value.trim() }), 150); });
  set({});
}

/* ---------- 재생 ---------- */
let backLink = $('#back');
// 이전 HTML이 브라우저에 남은 경우에도 게임은 체험마당으로 연결한다.
if (backLink?.matches('button') && ['kingdom-ledger','hansan-1592'].includes(document.body.dataset.id)) {
  const link = h('a', { id: 'back', class: 'btn', href: '/rooms/?zone=forge' }, '← 체험마당');
  backLink.replaceWith(link);
  backLink = link;
}
const festival = '/uiyeo-2612-grade2/';
const source = document.referrer && new URL(document.referrer);
const fromFestival = backLink?.matches('a') &&
  (new URLSearchParams(location.search).get('from') === 'festival' ||
    (source.origin === location.origin && [festival, festival+'index.html'].includes(source.pathname)));
if (fromFestival) {
  backLink.href = festival;
  backLink.textContent = '← 예술제';
  // 전시 태블릿에서 열었을 때만 예술제의 무조작 자동 복귀를 붙인다.
  if (new URLSearchParams(location.search).has('kiosk')) document.head.append(h('script', { src: festival + 'idle.js' }));
}
backLink?.addEventListener('click', event => {
  if (backLink.matches('a')) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    location.replace(backLink.href);
    return;
  }
  let u = '/';
  try { u = sessionStorage.getItem('lastList') || '/'; } catch {}
  location.href = u;
});

function watchPage(c) {
  const id = document.body.dataset.id, w = c.works.find(x => x.id === id);
  if (!w) { $('#info').replaceChildren(h('p', {}, '이 자료는 지금 자료실에 없습니다.')); return; }
  // Insert a fully configured iframe so loading its first document adds no Back step.
  const slot = $('#frame');
  const frame = fromFestival ? slot.cloneNode(false) : slot;
  frame.src = w.player;
  frame.title = w.title;
  frame.addEventListener('load', () => { try { frame.focus(); } catch {} });   // 작품 자체 단축키(스페이스 등)가 바로 먹도록
  if (fromFestival) slot.replaceWith(frame);
  $('#open').href = w.player;
  $('#full').addEventListener('click', () => {
    const fs = frame.requestFullscreen || frame.webkitRequestFullscreen;
    const standalone = () => fromFestival ? location.replace(w.player) : location.assign(w.player);
    fs ? fs.call(frame).catch(standalone) : standalone();
  });
  $('#copy').addEventListener('click', async e => {
    const url = location.origin + w.watch + (fromFestival ? '?from=festival' : '');
    try { await navigator.clipboard.writeText(url); e.currentTarget.textContent = '복사됨'; } catch { prompt('이 주소를 복사하세요', url); }
  });
  $('#info').replaceChildren(...[
    w.review?.length ? h('p', { class: 'review' }, `검수 메모: ${w.review.join(' / ')}`) : null,
    h('p', { class: 'tags' }, ...w.eras.map(i => h('a', { class: 'tag', href: `/?era=${i}` }, c.eraById[i]?.name)), ...w.cultures.map(i => h('a', { class: 'tag cul', style: `--c:${c.cultureById[i]?.color}`, href: `/?view=culture&culture=${i}` }, c.cultureById[i]?.name)),
      span(w) ? h('span', { class: 'meta' }, ` · ${span(w)}`) : null, w.durationSec ? h('span', { class: 'meta' }, ` · ${dur(w.durationSec)}`) : null),
    w.subtitle ? h('p', {}, h('b', {}, w.subtitle)) : null,
    w.description ? h('p', { class: 'desc' }, w.description) : null,
    h('p', { class: 'meta' }, w.kind === 'game' ? '수업 게임 · 진행은 이 기기 브라우저에만 저장됩니다. 화면이 좁으면 전체 화면이나 새 창으로 여세요.' : `판 ${w.version} · 소리가 나오지 않으면 영상 안의 재생 단추를 한 번 누르세요.`)].filter(Boolean));
  if (fromFestival) for (const tag of $('#info').querySelectorAll('a.tag')) tag.removeAttribute('href');
}

loadCatalog().then(c => { footer(c); document.body.dataset.page === 'watch' ? watchPage(c) : listPage(c); })
  .catch(e => { const s = $('#status') || $('#info'); if (s) s.textContent = `${e.message}. 새로고침해 주세요.`; });
