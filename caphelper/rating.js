(async () => {
  const APIS = ['https://api.capfight.xyz', 'https://caphelper-stats.luffichtaro.workers.dev'];
  const $ = (id) => document.getElementById(id);
  const dist = $('chDist'), board = $('chBoard'), filter = $('chFilter');
  const NAMES = { central: 'Центральный', southern: 'Южный', northern: 'Северный', eastern: 'Восточный', western: 'Западный', primorsky: 'Приморский', federal: 'Федеральный', other: 'Другие серверы' };
  const svg = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const CROWN = svg('<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/>');
  const HOUSE = svg('<path d="M3 11l9-7 9 7M5 10v10h14V10"/>');
  const BIZ = svg('<path d="M4 9h16l-1-5H5zM5 9v11h14V9M10 20v-6h4v6"/>');
  const FLAT = svg('<path d="M6 21V3h12v18M3 21h18M10 7h.01M14 7h.01M10 11h.01M14 11h.01M10 15h4"/>');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const msg = (el, t) => { el.innerHTML = `<p class="chp-empty">${t}</p>`; };
  let period = 'week', district = 'all', req = 0;

  async function get(query) {
    let error;
    for (const api of [...APIS]) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 6000);
      try {
        const r = await fetch(api + '/?' + query, { signal: ctrl.signal });
        if (!r.ok) throw new Error(r.status);
        const data = await r.json();
        if (APIS[0] !== api) APIS.reverse();
        return data;
      } catch (e) {
        error = e;
      } finally {
        clearTimeout(timer);
      }
    }
    throw error;
  }

  async function loadDistricts() {
    try {
      const d = (await get('districts=1')).districts;
      const total = Object.values(d).reduce((a, b) => a + b, 0);
      const max = Math.max(0, ...Object.keys(NAMES).filter((k) => k !== 'other').map((k) => d[k] || 0));
      let leader = '—';
      dist.innerHTML = Object.entries(NAMES).map(([k, name]) => {
        const n = d[k] || 0, pct = total ? Math.round(n / total * 100) : 0;
        const lead = k !== 'other' && n > 0 && n === max && leader === '—';
        if (lead) leader = name;
        const tag = k === 'other' ? 'div' : 'button';
        return `<${tag} class="chp-d${n ? ' on' : ''}${lead ? ' lead' : ''}" data-k="${k}"${tag === 'button' ? ' type="button" title="Показать рейтинг округа"' : ''}>
          <div><span>${lead ? CROWN : ''}${name}</span><b>${n}</b></div><i><u style="width:${pct}%"></u></i>
          <small><span>${k === 'other' ? 'вне Rodina' : 'округ'}</span><span>${n ? pct + '%' : 'нет игроков'}</span></small></${tag}>`;
      }).join('');
      $('chLeader').textContent = leader;
    } catch (e) { msg(dist, 'Не удалось загрузить онлайн по округам. Повторим через 30 секунд.'); }
  }

  async function loadBoard() {
    const my = ++req;
    try {
      const data = await get(`board=1&id=0000000000000000&period=${period}&district=${district}`);
      if (my !== req) return;
      if (!data.rows.length) return msg(board, 'Здесь пока пусто. Поймайте первым с Cap Helper и займите верхнюю строчку.');
      const th = (i, t) => `<th title="${t}">${i}<span>${t}</span></th>`;
      board.innerHTML = `<div class="chp-scroll"><table class="chp-table"><thead><tr><th>№</th><th>Игрок</th>${th(HOUSE, 'Дома')}${th(BIZ, 'Бизнесы')}${th(FLAT, 'Квартиры')}<th>Всего</th></tr></thead><tbody>` +
        data.rows.slice(0, 10).map((r) => `<tr class="t${+r.rank}"><td>${r.rank <= 3 ? CROWN : +r.rank}</td><td>${esc(r.nick)}</td><td>${+r.houses}</td><td>${+r.businesses}</td><td>${+r.flats}</td><td>${+r.total}</td></tr>`).join('') +
        '</tbody></table></div>';
    } catch (e) { if (my === req) msg(board, 'Не удалось загрузить рейтинг. Обновите страницу чуть позже.'); }
  }

  const press = (box, v) => box.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === v));
  filter.innerHTML = [['all', 'Все округа'], ...Object.entries(NAMES).filter(([k]) => k !== 'other')]
    .map(([k, n]) => `<button type="button" data-v="${k}" aria-pressed="${k === 'all'}">${n}</button>`).join('');
  function pick(v) { district = v; press(filter, v); msg(board, 'Загрузка…'); loadBoard(); }
  filter.onclick = (e) => { const b = e.target.closest('button'); if (b) pick(b.dataset.v); };
  $('chPeriod').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    period = b.dataset.v; press($('chPeriod'), period); msg(board, 'Загрузка…'); loadBoard();
  };
  dist.onclick = (e) => {
    const b = e.target.closest('button');
    if (b) { pick(b.dataset.k); $('rating').scrollIntoView({ behavior: 'smooth' }); }
  };

  loadDistricts(); loadBoard();
  setInterval(() => { if (!document.hidden) { loadDistricts(); loadBoard(); } }, 30000);
})();
