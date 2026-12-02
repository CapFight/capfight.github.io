(function () {
    'use strict';
    var B = window.CFB;
    if (!B) return;

    var BASE = window.CF_API || '';
    while (BASE.charAt(BASE.length - 1) === '/') BASE = BASE.substring(0, BASE.length - 1);
    var API = BASE + '/api';
    function wsUrl() {
        if (!BASE) return (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/api/ws';
        return (BASE.indexOf('https') === 0 ? 'wss' + BASE.substring(5) : 'ws' + BASE.substring(4)) + '/api/ws';
    }
    function ls(k, v) {
        try {
            if (v === undefined) return localStorage.getItem(k);
            if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v);
        } catch (e) {}
        return null;
    }
    function el(tag, a, kids) {
        var e = document.createElement(tag), k;
        if (a) for (k in a) {
            if (!Object.prototype.hasOwnProperty.call(a, k) || a[k] == null || a[k] === false) continue;
            if (k === 'class') e.className = a[k];
            else if (k === 'text') e.textContent = a[k];
            else if (k === 'html') e.innerHTML = a[k];
            else if (k.indexOf('on') === 0) e.addEventListener(k.substring(2), a[k]);
            else e.setAttribute(k, a[k] === true ? '' : a[k]);
        }
        if (kids) for (var i = 0; i < kids.length; i++) {
            if (kids[i] == null) continue;
            e.appendChild(typeof kids[i] === 'string' ? document.createTextNode(kids[i]) : kids[i]);
        }
        return e;
    }
    var ICONS = {
        trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
        users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.4c2.2.6 3.5 2.5 3.5 5.6"/>',
        lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
        inf: '<path d="M12 12c-2-3-3.5-4-5.5-4a4 4 0 0 0 0 8c2 0 3.5-1 5.5-4zm0 0c2 3 3.5 4 5.5 4a4 4 0 0 0 0-8c-2 0-3.5 1-5.5 4z"/>',
        home: '<path d="M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6"/>',
        bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
        link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
        refresh: '<path d="M20 11a8 8 0 0 0-14-4M4 5v4h4M4 13a8 8 0 0 0 14 4M20 19v-4h-4"/>'
    };
    function ico(n, cls) {
        return el('span', { class: cls || 'ico', html: '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS[n] + '</svg>' });
    }
    function hue(n) { var h = 0; for (var i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) % 360; return h; }
    function avUrl(uid, av) { return API + '/avatar/' + uid + '?v=' + av; }
    function avatar(name, cls, uid, av) {
        var h = hue(name || '?');
        var d = el('div', { class: cls, text: (name || '?').charAt(0).toUpperCase(), style: 'background:linear-gradient(135deg,hsl(' + h + ',68%,56%),hsl(' + ((h + 40) % 360) + ',68%,36%))' });
        if (uid && av) {
            var im = el('img', { src: avUrl(uid, av), alt: '', decoding: 'async' });
            im.addEventListener('error', function () { if (im.parentNode) im.parentNode.removeChild(im); });
            d.appendChild(im);
        }
        return d;
    }
    function pickAvatar(file, done, bad) {
        if (!file || !/^image\//.test(file.type)) return bad('Выберите изображение');
        if (file.size > 10485760) return bad('Файл слишком большой (до 10 МБ)');
        var url = URL.createObjectURL(file), im = new Image();
        im.onload = function () {
            URL.revokeObjectURL(url);
            var w = im.naturalWidth, h = im.naturalHeight, s = Math.min(w, h);
            if (!s) return bad('Не удалось прочитать изображение');
            var c = document.createElement('canvas'); c.width = c.height = 128;
            var x = c.getContext('2d');
            x.fillStyle = '#0b0c12'; x.fillRect(0, 0, 128, 128);
            x.drawImage(im, (w - s) / 2, (h - s) / 2, s, s, 0, 0, 128, 128);
            var q = 0.85, d = c.toDataURL('image/jpeg', q);
            while (d.length > 30000 && q > 0.4) { q -= 0.15; d = c.toDataURL('image/jpeg', q); }
            if (d.length > 30000) return bad('Изображение слишком сложное, выберите другое');
            done(d.substring(d.indexOf(',') + 1));
        };
        im.onerror = function () { URL.revokeObjectURL(url); bad('Не удалось открыть изображение'); };
        im.src = url;
    }
    function fmt(ms) { return (ms / 1000).toFixed(3) + 's'; }
    function plural(n, a, b, c) { var m = n % 100, d = n % 10; return (d === 1 && m !== 11) ? a : (d >= 2 && d <= 4 && (m < 12 || m > 14)) ? b : c; }
    function copy(t) {
        try { if (navigator.clipboard) { navigator.clipboard.writeText(t); return true; } } catch (e) {}
        return false;
    }

    var tok = ls('cf_tok') || '', user = null;
    try { user = JSON.parse(ls('cf_usr') || 'null'); } catch (e) {}
    if (!tok) user = null;
    function normBest(u) { if (u && (!u.best || typeof u.best !== 'object')) u.best = { r: null, a: null }; return u; }
    normBest(user);
    function setSess(t, u) {
        tok = t || ''; user = normBest(u || null);
        ls('cf_tok', tok || null); ls('cf_usr', user ? JSON.stringify(user) : null);
        btns();
    }
    function api(path, body) {
        var o = { headers: {} };
        if (tok) o.headers.Authorization = 'Bearer ' + tok;
        if (body !== undefined) { o.method = 'POST'; o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(body); }
        return fetch(API + path, o).then(function (r) {
            return r.json().catch(function () { return {}; }).then(function (d) {
                if (!r.ok) {
                    if (r.status === 401 && tok && path !== '/login' && path !== '/register') setSess('', null);
                    var e = new Error(d.e || ('Ошибка ' + r.status)); e.status = r.status; throw e;
                }
                return d;
            });
        }, function () { throw new Error('Нет связи с сервером'); });
    }

    var ov = null, box = null, isOpen = 0, kind = '', netTab = 'rooms', authTab = 'in', pending = '', pwRoom = null, auto = 0;
    if (user) ls('cf_ask', '1');
    function ensure() {
        if (ov) return;
        ov = el('div', { id: 'cfNet' });
        box = el('div', { class: 'cfsBox', role: 'dialog', 'aria-modal': 'true' });
        ov.appendChild(box);
        document.body.appendChild(ov);
        ov.addEventListener('mousedown', function (e) { if (e.target === ov) closeWin(); });
    }
    function openWin(k) {
        ensure();
        if (!isOpen) {
            if (!B.modal(true)) { B.chat('Закройте капчу или другое окно, чтобы открыть это'); return; }
            isOpen = 1; ov.classList.add('open');
        }
        kind = k; render();
    }
    function closeWin() {
        if (!isOpen) return;
        isOpen = 0; ov.classList.remove('open'); B.modal(false);
        if (auto) { auto = 0; ls('cf_ask', '1'); }
    }
    window.addEventListener('keydown', function (e) {
        if (isOpen && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); closeWin(); }
    }, true);

    function head(title, icon, extra) {
        var b = el('div', { class: 'hbtns' }, extra || []);
        b.appendChild(el('button', { type: 'button', 'aria-label': 'Закрыть', text: '✕', onclick: closeWin }));
        return el('div', { class: 'cfsHead' }, [el('h2', null, [ico(icon), title]), b]);
    }
    function tabs(list, cur, cb) {
        var w = el('div', { class: 'cfsTabs' });
        list.forEach(function (t) {
            w.appendChild(el('button', { type: 'button', class: t[0] === cur ? 'on' : '', text: t[1], onclick: function () { cb(t[0]); } }));
        });
        return w;
    }
    function seg(opts, val, cb) {
        var w = el('div', { class: 'ntSeg' });
        opts.forEach(function (o) {
            var b = el('button', { type: 'button', class: o[0] === val ? 'on' : '', text: o[1], onclick: function () {
                var all = w.children;
                for (var i = 0; i < all.length; i++) all[i].classList.remove('on');
                b.classList.add('on'); cb(o[0]);
            } });
            w.appendChild(b);
        });
        return w;
    }
    function toggle(label, hint, val, cb) {
        var t = el('div', { class: 'ntTg' + (val ? ' on' : ''), role: 'switch', tabindex: '0' }, [el('span', null, [el('b', { text: label }), el('small', { text: hint })]), el('i')]);
        var flip = function () { var on = !t.classList.contains('on'); t.classList.toggle('on', on); cb(on); };
        t.addEventListener('click', flip);
        t.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } });
        return t;
    }
    function field(label, input) { return el('div', null, [el('label', { class: 'ntLb', text: label }), input]); }
    function busy(btn, on, txt) { btn.disabled = on; if (txt) btn.textContent = on ? '…' : txt; }

    function sha256Hex(str) {
        function rotr(x, n) { return ((x >>> n) | (x << (32 - n))) >>> 0; }
        var bytes = [], i, c;
        for (i = 0; i < str.length; i++) {
            c = str.charCodeAt(i);
            if (c < 0x80) bytes.push(c);
            else if (c < 0x800) bytes.push(0xC0 | (c >> 6), 0x80 | (c & 63));
            else bytes.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
        }
        var K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
        var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
        var bitLen = bytes.length * 8;
        bytes.push(0x80);
        while (bytes.length % 64 !== 56) bytes.push(0);
        var hi = Math.floor(bitLen / 0x100000000), lo = bitLen >>> 0;
        bytes.push((hi>>>24)&255,(hi>>>16)&255,(hi>>>8)&255,hi&255,(lo>>>24)&255,(lo>>>16)&255,(lo>>>8)&255,lo&255);
        for (var off = 0; off < bytes.length; off += 64) {
            var w = new Array(64);
            for (i = 0; i < 16; i++) w[i] = ((bytes[off+i*4]<<24)|(bytes[off+i*4+1]<<16)|(bytes[off+i*4+2]<<8)|bytes[off+i*4+3])>>>0;
            for (i = 16; i < 64; i++) {
                var s0 = rotr(w[i-15],7)^rotr(w[i-15],18)^(w[i-15]>>>3);
                var s1 = rotr(w[i-2],17)^rotr(w[i-2],19)^(w[i-2]>>>10);
                w[i] = (w[i-16]+s0+w[i-7]+s1)>>>0;
            }
            var a=H[0],b=H[1],c2=H[2],d=H[3],e=H[4],f=H[5],g=H[6],h=H[7];
            for (i=0;i<64;i++) {
                var S1 = rotr(e,6)^rotr(e,11)^rotr(e,25);
                var ch = (e&f)^(~e&g);
                var t1 = (h+S1+ch+K[i]+w[i])>>>0;
                var S0 = rotr(a,2)^rotr(a,13)^rotr(a,22);
                var maj = (a&b)^(a&c2)^(b&c2);
                var t2 = (S0+maj)>>>0;
                h=g; g=f; f=e; e=(d+t1)>>>0; d=c2; c2=b; b=a; a=(t1+t2)>>>0;
            }
            H[0]=(H[0]+a)>>>0; H[1]=(H[1]+b)>>>0; H[2]=(H[2]+c2)>>>0; H[3]=(H[3]+d)>>>0;
            H[4]=(H[4]+e)>>>0; H[5]=(H[5]+f)>>>0; H[6]=(H[6]+g)>>>0; H[7]=(H[7]+h)>>>0;
        }
        var hex = '';
        for (i=0;i<8;i++) hex += ('00000000'+H[i].toString(16)).slice(-8);
        return hex;
    }
    function solvePow(c, t, login, d) {
        var str = c + '|' + t + '|' + login + '|';
        var target = new Array(d + 1).join('0');
        var nonce = 0;
        while (nonce <= 5000000) {
            if (sha256Hex(str + nonce).substr(0, d) === target) return Promise.resolve(String(nonce));
            nonce++;
        }
        return Promise.reject(new Error('Проверка на робота не прошла, обновите страницу и попробуйте снова'));
    }
    var TURNSTILE_KEY = window.CF_TURNSTILE || '';
    var twToken = '';
    function loadTurnstile() {
        if (!TURNSTILE_KEY || typeof window.turnstile !== 'undefined') return;
        var s = document.createElement('script');
        s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        s.async = true; s.defer = true;
        s.onload = function () {
            try {
                window.turnstile.render('#cfTurnstile', {
                    sitekey: TURNSTILE_KEY,
                    callback: function (tok) { twToken = tok || ''; }
                });
            } catch (e) {}
        };
        document.head.appendChild(s);
    }

    function render() {
        box.innerHTML = '';
        if (kind === 'top') return renderTop();
        if (!user) return renderAuth();
        if (pwRoom) return renderPw();
        if (ws) return renderInRoom();
        renderNet();
    }

    function renderAuth() {
        box.appendChild(head('Онлайн', 'users'));
        box.appendChild(tabs([['in', 'Вход'], ['up', 'Регистрация']], authTab, function (t) { authTab = t; render(); }));
        var lg = el('input', { class: 'ntIn', type: 'text', placeholder: 'Логин', maxlength: '20', autocomplete: 'username', autocapitalize: 'off', spellcheck: 'false' });
        var pw = el('input', { class: 'ntIn', type: 'password', placeholder: 'Пароль', maxlength: '64', autocomplete: authTab === 'in' ? 'current-password' : 'new-password' });
        var hp = el('input', { type: 'text', name: 'website', autocomplete: 'off', tabindex: '-1', 'aria-hidden': 'true', style: 'position:absolute;left:-9999px;top:-9999px;width:1px;height:1px;opacity:0;' });
        var err = el('div', { class: 'ntErr' });
        var go = el('button', { class: 'ntBtn', type: 'button', text: authTab === 'in' ? 'Войти' : 'Создать аккаунт' });
        var submit = function () {
            err.textContent = '';
            var login = lg.value.trim();
            if (!login || !pw.value) { err.textContent = 'Введите логин и пароль'; return; }
            if (authTab === 'up' && String(hp.value || '').trim()) { err.textContent = 'Этот логин уже занят'; return; }
            busy(go, true, 'x');
            var req;
            if (authTab === 'in') {
                req = api('/login', { login: login, password: pw.value });
            } else {
                err.textContent = 'Проверка на робота…';
                req = fetch(API + '/challenge').then(function (r) {
                    if (!r.ok) throw new Error('Нет связи с сервером');
                    return r.json();
                }).then(function (ch) {
                    return solvePow(ch.c, ch.t, login, ch.d).then(function (nonce) {
                        return api('/register', {
                            login: login, password: pw.value,
                            website: hp.value, c: ch.c, t: ch.t, pow: nonce,
                            cf_turnstile_response: twToken
                        });
                    }, function () {
                        throw new Error('Проверка на робота не прошла, обновите страницу и попробуйте снова');
                    });
                }, function () {
                    throw new Error('Нет связи с сервером');
                });
            }
            req.then(function (d) {
                setSess(d.tok, d.u);
                B.chat('[Онлайн] ' + (authTab === 'up' ? 'Аккаунт создан. Ваш UID: ' : 'Вы вошли. UID: ') + d.u.uid);
                if (pending) { var id = pending; pending = ''; joinById(id); } else render();
            }).catch(function (e) { err.textContent = e.message; busy(go, false); go.textContent = authTab === 'in' ? 'Войти' : 'Создать аккаунт'; });
        };
        go.addEventListener('click', submit);
        [lg, pw].forEach(function (i) { i.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); }); });
        var tBox = TURNSTILE_KEY ? el('div', { id: 'cfTurnstile', style: 'margin-top:10px;' }) : null;
        var kids = [field('Логин', lg), field('Пароль', pw)];
        if (authTab === 'up' && tBox) kids.push(tBox);
        kids.push(err, go, hp);
        var f = el('div', { class: 'ntForm' }, kids);
        if (pending) f.insertBefore(el('div', { class: 'ntNote', html: 'Чтобы зайти в комнату по ссылке, <b>войдите или зарегистрируйтесь</b>.' }), f.firstChild);
        if (authTab === 'up') f.appendChild(el('div', { class: 'ntNote', text: 'Только логин и пароль. Почта и подтверждение не нужны. UID выдаётся автоматически, ник можно сменить потом.' }));
        if (auto) {
            f.appendChild(el('div', { class: 'ntNote', text: 'Аккаунт нужен для онлайн-комнат и попадания в топ игроков. Тренировка работает и без него.' }));
            f.appendChild(el('button', { class: 'ntBtn ghost', type: 'button', text: 'Пропустить', onclick: function () { closeWin(); } }));
        }
        box.appendChild(f);
        if (authTab === 'up' && TURNSTILE_KEY) loadTurnstile();
        setTimeout(function () { try { lg.focus(); } catch (e) {} }, 30);
    }

    function renderNet() {
        box.appendChild(head('Онлайн', 'users'));
        var me = el('div', { class: 'ntMe' }, [avatar(user.nick, 'ntAv', user.uid, user.av), el('div', { class: 'mt' }, [el('b', { text: user.nick }), el('small', null, ['UID ', el('u', { text: String(user.uid), title: 'Скопировать', onclick: function () { copy(String(user.uid)); } })])])]);
        box.appendChild(me);
        box.appendChild(tabs([['rooms', 'Комнаты'], ['create', 'Создать комнату'], ['profile', 'Профиль']], netTab, function (t) { netTab = t; render(); }));
        var body = el('div');
        box.appendChild(body);
        if (netTab === 'rooms') tabRooms(body);
        else if (netTab === 'create') tabCreate(body);
        else tabProfile(body);
    }

    var rooms = null, roomsT = 0;
    var GMK = ['classic', 'elim', 'chaos', 'fake', 'sprint', 'marathon'];
    var GML = { classic: 'Классика', elim: 'Выбывание', chaos: 'Хаос', fake: 'Ложные тревоги', sprint: 'Спринт 30 с', marathon: 'Марафон 20' };
    var GMH = {
        classic: 'Классика: кто первый ввёл капчу, тот выиграл раунд. Ошибка не выбивает: вводите новую капчу, пока не получится.',
        elim: 'Выбывание: каждый раунд вылетает ошибившийся или самый медленный. Побеждает последний оставшийся. Раунды без лимита.',
        chaos: 'Хаос: в каждом раунде случайное условие (спам в чате, лаг, всегда 0, не 0 или без изменений). Ошибка не выбивает: вводите новую капчу, пока не получится.',
        fake: 'Ложные тревоги (PayDay): вам называют номер дома, жмите N / E только когда слетел именно он. Ввели капчу на чужой дом: минус очко.',
        sprint: 'Спринт: 30 секунд, у всех одни и те же капчи, побеждает тот, кто решит больше.',
        marathon: 'Марафон: 20 капч подряд, побеждает лучшее время. Каждая ошибка добавляет 1.5 секунды.'
    };
    var FXL = { spam: 'спам в чате', lag: 'лаг', zero: 'капча всегда оканчивается на 0', nozero: 'последняя цифра не 0', none: 'без изменений' };
    var STY = { rodina: 'Родина', az_new: 'Аризона (новая)', az_old: 'Аризона (старая)', any: 'любой стиль' };
    function roomInfo(r) {
        var g = r.cfg.gm || 'classic', fm = r.mode === 'fast' ? 'Fast' : 'PayDay';
        var p = [g === 'classic' ? fm : GML[g] + (g === 'elim' || g === 'chaos' ? ', ' + fm : ''), STY[r.cfg.style] || 'любой стиль'];
        if (g === 'elim') p.push('до последнего выжившего');
        else p.push(r.perm || !r.rounds ? 'без лимита раундов' : r.rounds + ' ' + plural(r.rounds, 'раунд', 'раунда', 'раундов'));
        if (r.cfg.zero === 'no') p.push('без нуля');
        else if (r.cfg.zero === 'always') p.push('всегда 0 в конце');
        if (r.cfg.same) p.push('одна капча на всех');
        if (r.cfg.comp) p.push('компенсация пинга');
        return p.join(', ');
    }
    function tabRooms(body) {
        var list = el('div', { class: 'rmList' });
        var rf = el('button', { class: 'ntBtn ghost sm', type: 'button', text: 'Обновить' });
        var load = function (force) {
            if (!force && rooms && Date.now() - roomsT < 20000) return draw();
            rf.disabled = true;
            list.innerHTML = ''; list.appendChild(el('div', { class: 'ntLoad', text: 'Загружаем комнаты' }));
            api('/rooms').then(function (d) { rooms = d.rooms; roomsT = Date.now(); draw(); }).catch(function (e) {
                list.innerHTML = ''; list.appendChild(el('div', { class: 'rmEmpty', text: e.message }));
            }).then(function () { setTimeout(function () { rf.disabled = false; }, 1500); });
        };
        var draw = function () {
            list.innerHTML = '';
            if (!rooms || !rooms.length) { list.appendChild(el('div', { class: 'rmEmpty', text: 'Комнат пока нет. Создайте свою.' })); return; }
            rooms.forEach(function (r) {
                var full = r.players >= r.max;
                var nm = el('b', null, [el('span', { text: r.name })]);
                if (r.access === 'pass') nm.appendChild(ico('lock', 'ico'));
                if (r.mine) nm.appendChild(el('em', { class: 'rmMine', text: 'ваша' }));
                var card = el('div', { class: 'rmCard' + (r.perm ? ' perm' : '') }, [
                    el('div', { class: 'rmIc' }, [ico(r.perm ? 'inf' : r.mode === 'fast' ? 'bolt' : 'home')]),
                    el('div', { class: 'rmMt' }, [nm, el('small', { text: roomInfo(r) })]),
                    el('div', { class: 'rmCnt' + (full ? ' full' : '') }, [r.players + '/' + r.max, el('small', { text: 'игроков' })]),
                    el('div', { class: 'rmAct' }, [
                        el('button', { class: 'ntBtn sm', type: 'button', text: full ? 'Занято' : 'Войти', disabled: full, onclick: function () { enterRoom(r); } }),
                        r.mine ? el('button', { class: 'ntBtn danger sm', type: 'button', text: 'Удалить', onclick: function () { delRoom(r.id, r.name, false); } }) : null
                    ])
                ]);
                list.appendChild(card);
            });
        };
        rf.addEventListener('click', function () { load(true); });
        body.appendChild(el('div', { class: 'rmTop' }, [el('div', { class: 'ntNote', text: 'Живые игроки: классика, выбывание, хаос, ложные тревоги, спринт и марафон. Выберите комнату или создайте свою.' }), rf]));
        body.appendChild(list);
        load(false);
    }

    function delRoom(id, name, inside) {
        if (!confirm('Удалить комнату «' + name + '»? Все игроки будут отключены.')) return;
        api('/rooms/delete', { room: id }).then(function () {
            rooms = null;
            B.chat('[Онлайн] Комната «' + name + '» удалена');
            if (inside && ws) leave(true);
            else if (isOpen && kind === 'net') render();
        }).catch(function (e) { alertBox(e.message); });
    }
    function enterRoom(r) {
        if (r.access === 'pass') { pwRoom = r; render(); return; }
        doJoin(r.id, '', function (e) { alertBox(e.message); });
    }
    function alertBox(m) { B.chat('[Онлайн] ' + m); if (isOpen) { var n = box.querySelector('.ntErr'); if (n) n.textContent = m; else box.appendChild(el('div', { class: 'ntErr', text: m })); } }
    function renderPw() {
        box.appendChild(head('Вход в комнату', 'lock'));
        var pw = el('input', { class: 'ntIn', type: 'password', placeholder: 'Пароль комнаты', maxlength: '32', autocomplete: 'off' });
        var err = el('div', { class: 'ntErr' });
        var go = el('button', { class: 'ntBtn', type: 'button', text: 'Войти' });
        var submit = function () {
            err.textContent = ''; busy(go, true, 'x');
            doJoin(pwRoom.id, pw.value, function (e) { err.textContent = e.message; busy(go, false); go.textContent = 'Войти'; });
        };
        go.addEventListener('click', submit);
        pw.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
        box.appendChild(el('div', { class: 'ntForm' }, [
            el('div', { class: 'ntNote', html: 'Комната <b></b> закрыта паролем.' }), field('Пароль', pw), err,
            el('div', { class: 'ntRow2' }, [el('button', { class: 'ntBtn ghost', type: 'button', text: 'Назад', onclick: function () { pwRoom = null; render(); } }), go])
        ]));
        box.querySelector('.ntNote b').textContent = '«' + pwRoom.name + '»';
        setTimeout(function () { try { pw.focus(); } catch (e) {} }, 30);
    }
    function joinById(id) {
        openWin('net');
        if (!isOpen) return;
        box.innerHTML = ''; box.appendChild(head('Онлайн', 'users')); box.appendChild(el('div', { class: 'ntLoad', text: 'Ищем комнату' }));
        api('/rooms/' + id).then(function (d) {
            if (d.room.access === 'pass') { pwRoom = d.room; render(); } else doJoin(d.room.id, '', function (e) { render(); alertBox(e.message); });
        }).catch(function (e) { render(); alertBox(e.message); });
    }

    var F = { gm: 'classic', name: '', mode: 'payday', access: 'open', pw: '', rounds: 10, style: 'rodina', zero: 'no', same: true, comp: true, max: 8, speed: 'normal', pause: 5 };
    function tabCreate(body) {
        var name = el('input', { class: 'ntIn', type: 'text', maxlength: '24', placeholder: 'Например: Тренировка 1 на 1', value: F.name, autocomplete: 'off' });
        name.addEventListener('input', function () { F.name = name.value; });
        var gmChips = el('div', { class: 'ntChips' });
        GMK.forEach(function (k) {
            gmChips.appendChild(el('button', { type: 'button', class: F.gm === k ? 'on' : '', text: GML[k], onclick: function () {
                F.gm = k;
                if (k === 'sprint' || k === 'marathon') { F.mode = 'fast'; F.rounds = 3; }
                else if (k === 'fake') { F.mode = 'payday'; if (F.rounds === 3) F.rounds = 10; }
                else if (F.rounds === 3) F.rounds = 10;
                render();
            } }));
        });
        var gmNote = el('div', { class: 'ntNote', text: GMH[F.gm] });
        var modeNote = el('div', { class: 'ntNote' });
        var setNote = function () { modeNote.textContent = F.mode === 'fast' ? 'Fast: капча появляется сразу, без дома. Кто первый ввёл, тот выиграл раунд.' : 'PayDay: слетает дом, нажмите N / E, введите капчу. Кто первый, тот забрал дом.'; };
        setNote();
        var pw = el('input', { class: 'ntIn', type: 'text', maxlength: '32', placeholder: 'Пароль комнаты', value: F.pw, autocomplete: 'off' });
        pw.addEventListener('input', function () { F.pw = pw.value; });
        var pwBox = el('div', { style: 'display:' + (F.access === 'pass' ? 'block' : 'none') }, [pw]);
        var accNote = el('div', { class: 'ntNote' });
        var setAcc = function () { accNote.textContent = F.access === 'link' ? 'Комната не видна в списке, зайти можно только по ссылке.' : F.access === 'pass' ? 'Комната видна в списке, но входят только с паролем.' : 'Любой вошедший в аккаунт игрок может присоединиться.'; };
        setAcc();
        var rounds = el('input', { class: 'ntIn', type: 'number', min: '1', max: '50', value: String(F.rounds), style: 'width:84px;flex:none' });
        var chips = el('div', { class: 'ntChips' });
        var markChips = function () { for (var i = 0; i < chips.children.length; i++) chips.children[i].classList.toggle('on', +chips.children[i].getAttribute('data-n') === F.rounds); };
        [5, 10, 15, 25].forEach(function (n) { chips.appendChild(el('button', { type: 'button', 'data-n': String(n), text: String(n), onclick: function () { F.rounds = n; rounds.value = String(n); markChips(); } })); });
        rounds.addEventListener('input', function () { F.rounds = Math.max(1, Math.min(50, parseInt(rounds.value, 10) || 0)); markChips(); });
        markChips();
        var err = el('div', { class: 'ntErr' });
        var go = el('button', { class: 'ntBtn', type: 'button', text: 'Создать комнату' });
        go.addEventListener('click', function () {
            err.textContent = '';
            var nm = F.name.trim();
            if (nm.length < 3) { err.textContent = 'Название: минимум 3 символа'; return; }
            if (F.access === 'pass' && F.pw.length < 3) { err.textContent = 'Пароль комнаты: минимум 3 символа'; return; }
            if (!(F.rounds >= 1)) { err.textContent = 'Укажите число раундов от 1 до 50'; return; }
            busy(go, true, 'x');
            api('/rooms', { name: nm, mode: F.mode, access: F.access, pw: F.pw, rounds: F.rounds, cfg: { gm: F.gm, style: F.style, zero: F.zero, same: F.same, comp: F.comp, max: F.max, speed: F.speed, pause: F.pause } }).then(function (d) {
                rooms = null;
                if (d.room.access === 'link') {
                    var link = location.origin + location.pathname + '?room=' + d.room.id;
                    B.chat('[Онлайн] Комната создана. Ссылка для друзей: ' + link + (copy(link) ? ' (скопирована)' : ''));
                }
                doJoin(d.room.id, F.pw, function (e) { err.textContent = e.message; busy(go, false); go.textContent = 'Создать комнату'; });
            }).catch(function (e) { err.textContent = e.message; busy(go, false); go.textContent = 'Создать комнату'; });
        });
        var adv = el('details', { class: 'ntAdv' }, [el('summary', { text: 'Дополнительные настройки' }), el('div', { class: 'ntForm' }, [
            field('Стиль капчи', seg([['rodina', 'Родина'], ['az_new', 'Аризона нов.'], ['az_old', 'Аризона стар.'], ['any', 'Любой']], F.style, function (v) { F.style = v; })),
            field('Последняя цифра капчи', seg([['no', 'Не 0'], ['any', 'Любая'], ['always', 'Всегда 0']], F.zero, function (v) { F.zero = v; })),
            toggle('Одна капча на всех', 'У всех игроков в раунде один и тот же код', F.same, function (v) { F.same = v; }),
            toggle('Компенсация пинга', 'Время считается без учёта задержки сети (до 250 мс)', F.comp, function (v) { F.comp = v; }),
            field('Скорость дома (PayDay)', seg([['fast', 'Быстро'], ['normal', 'Обычно'], ['slow', 'Медленно']], F.speed, function (v) { F.speed = v; })),
            field('Пауза между раундами', seg([[3, '3 с'], [5, '5 с'], [8, '8 с']], F.pause, function (v) { F.pause = v; })),
            field('Максимум игроков', seg([[2, '2'], [4, '4'], [6, '6'], [8, '8'], [10, '10']], F.max, function (v) { F.max = v; }))
        ])]);
        var modeField = F.gm === 'sprint' || F.gm === 'marathon' || F.gm === 'fake' ? null : field('Режим игры', seg([['payday', 'PayDay'], ['fast', 'Fast']], F.mode, function (v) { F.mode = v; setNote(); }));
        var roundsField = F.gm === 'elim' ? null : field('Раунды (1–50)', el('div', { style: 'display:flex;gap:10px;align-items:center;flex-wrap:wrap' }, [rounds, chips]));
        body.appendChild(el('div', { class: 'ntForm' }, [
            field('Название', name),
            field('Игровой режим', gmChips), gmNote,
            modeField, modeField ? modeNote : null,
            field('Доступ', seg([['open', 'Открытая'], ['link', 'По ссылке'], ['pass', 'С паролем']], F.access, function (v) { F.access = v; pwBox.style.display = v === 'pass' ? 'block' : 'none'; setAcc(); })), pwBox, accNote,
            roundsField,
            adv, err, go
        ]));
    }

    function tabProfile(body) {
        var nick = el('input', { class: 'ntIn', type: 'text', maxlength: '16', value: user.nick, autocomplete: 'off' });
        var nErr = el('div', { class: 'ntErr' });
        var nBtn = el('button', { class: 'ntBtn sm', type: 'button', text: 'Сохранить ник' });
        nBtn.addEventListener('click', function () {
            nErr.className = 'ntErr'; nErr.textContent = ''; busy(nBtn, true, 'x');
            api('/nick', { nick: nick.value.trim() }).then(function (d) { setSess(tok, d.u); topCache = {}; nErr.className = 'ntErr ntOk'; nErr.textContent = 'Ник изменён'; render(); }).catch(function (e) { nErr.textContent = e.message; }).then(function () { busy(nBtn, false, 'Сохранить ник'); });
        });
        var op = el('input', { class: 'ntIn', type: 'password', placeholder: 'Старый пароль', maxlength: '64', autocomplete: 'current-password' });
        var np = el('input', { class: 'ntIn', type: 'password', placeholder: 'Новый пароль (от 6 символов)', maxlength: '64', autocomplete: 'new-password' });
        var pErr = el('div', { class: 'ntErr' });
        var pBtn = el('button', { class: 'ntBtn sm', type: 'button', text: 'Сменить пароль' });
        pBtn.addEventListener('click', function () {
            pErr.className = 'ntErr'; pErr.textContent = ''; busy(pBtn, true, 'x');
            api('/password', { old: op.value, pass: np.value }).then(function (d) { setSess(d.tok, user); op.value = ''; np.value = ''; pErr.className = 'ntErr ntOk'; pErr.textContent = 'Пароль изменён'; }).catch(function (e) { pErr.textContent = e.message; }).then(function () { busy(pBtn, false, 'Сменить пароль'); });
        });
        var avErr = el('div', { class: 'ntErr' });
        var file = el('input', { type: 'file', accept: 'image/*', style: 'display:none' });
        var sendAv = function (img, btn) {
            avErr.className = 'ntErr'; avErr.textContent = '';
            btn.disabled = true;
            api('/avatar', { img: img }).then(function (d) { setSess(tok, d.u); topCache = {}; render(); }).catch(function (e) { avErr.textContent = e.message; btn.disabled = false; });
        };
        var upBtn = el('button', { class: 'ntBtn sm', type: 'button', text: user.av ? 'Сменить фото' : 'Загрузить фото', onclick: function () { file.click(); } });
        var rmBtn = user.av ? el('button', { class: 'ntBtn ghost sm', type: 'button', text: 'Убрать', onclick: function () { sendAv('', rmBtn); } }) : null;
        file.addEventListener('change', function () {
            var f = file.files && file.files[0];
            file.value = '';
            if (!f) return;
            avErr.className = 'ntErr'; avErr.textContent = '';
            pickAvatar(f, function (b64) { sendAv(b64, upBtn); }, function (m) { avErr.textContent = m; });
        });
        var avBox = el('div', { class: 'pfAv' }, [avatar(user.nick, 'ntAv', user.uid, user.av), el('div', { class: 'pfBtns' }, [
            el('div', { class: 'ntNote', text: 'Аватарка показывается в топе игроков. Фото обрезается до квадрата.' }),
            el('div', { class: 'pfRow' }, [upBtn, rmBtn]), avErr, file
        ])]);
        var out = el('button', { class: 'ntBtn danger', type: 'button', text: 'Выйти из аккаунта', onclick: function () { if (ws) leave(); setSess('', null); B.chat('[Онлайн] Вы вышли из аккаунта'); render(); } });
        body.appendChild(el('div', { class: 'ntForm' }, [
            avBox,
            el('div', { class: 'ntNote', html: 'Логин: <b></b>. Лучший ввод: <b></b>' }),
            field('Ник', nick), nErr, nBtn,
            el('div', { class: 'ntSect', text: 'Смена пароля' }), op, np, pErr, pBtn,
            el('div', { class: 'ntSect', text: 'Аккаунт' }), out
        ]));
        var bs = body.querySelectorAll('.ntNote b');
        bs[0].textContent = user.login; bs[1].textContent = 'Родина ' + (user.best.r ? fmt(user.best.r) : '—') + ', Аризона ' + (user.best.a ? fmt(user.best.a) : '—');
    }

    function renderInRoom() {
        box.appendChild(head('Онлайн', 'users'));
        box.appendChild(el('div', { class: 'ntForm' }, [
            el('div', { class: 'ntNote', html: 'Вы сейчас в комнате <b></b>.' }),
            el('div', { class: 'ntRow2' }, [
                el('button', { class: 'ntBtn ghost', type: 'button', text: 'Скопировать ссылку', onclick: function () { copyLink(); } }),
                el('button', { class: 'ntBtn danger', type: 'button', text: 'Выйти из комнаты', onclick: function () { leave(); render(); } })
            ]),
            mineRoom && rm ? el('button', { class: 'ntBtn danger', type: 'button', text: 'Удалить комнату', onclick: function () { delRoom(rm.id, rm.name, true); } }) : null
        ]));
        box.querySelector('.ntNote b').textContent = '«' + (rm ? rm.name : '') + '»';
    }

    var PER = [['today', 'Сегодня'], ['7', '7 дней'], ['14', '14 дней'], ['30', '30 дней'], ['all', 'Всё время']];
    var topP = 'today', topCache = {}, topSeq = 0;
    var topS = 'r';
    function renderTop() {
        var rf = el('button', { class: 'hIc', type: 'button', 'aria-label': 'Обновить', 'data-tip': 'Обновить', html: '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS.refresh + '</svg>', onclick: function () { topCache = {}; render(); } });
        box.appendChild(head('Топ игроков', 'trophy', [rf]));
        box.appendChild(seg([['r', 'Родина'], ['a', 'Аризона']], topS, function (v) { topS = v; render(); }));
        box.appendChild(el('div', { style: 'height:10px' }));
        box.appendChild(tabs(PER, topP, function (p) { topP = p; render(); }));
        var body = el('div');
        box.appendChild(body);
        var seq = ++topSeq, ck = topS + topP, c = topCache[ck];
        if (c && Date.now() - c.t < 10000) return drawTop(body, c.d);
        body.appendChild(el('div', { class: 'ntLoad', text: 'Загружаем топ' }));
        api('/top?p=' + topP + '&s=' + topS).then(function (d) {
            topCache[d.s + d.p] = { t: Date.now(), d: d };
            if (seq === topSeq && isOpen && kind === 'top') { body.innerHTML = ''; drawTop(body, d); }
        }).catch(function (e) { if (seq === topSeq) { body.innerHTML = ''; body.appendChild(el('div', { class: 'rmEmpty', text: e.message })); } });
    }
    function drawTop(body, d) {
        var rows = (d.rows || []).slice(0, 10), mine = user ? user.uid : 0;
        var wrap = el('div', { class: 'tpWrap' });
        var grid = el('div', { class: 'tpGrid' });
        [1, 0, 2].forEach(function (i) {
            var r = rows[i];
            var card = el('div', { class: 'tpCard' });
            if (i === 0) card.appendChild(el('div', { class: 'tpCrown', html: '<svg viewBox="0 0 30 24" aria-hidden="true"><path d="M2 21L0 5l8 7 7-11 7 11 8-7-2 16z" fill="#ffd166" stroke="#b8860b" stroke-width="1.2" stroke-linejoin="round"/></svg>' }));
            card.appendChild(avatar(r ? r.n : '?', 'tpAv', r && r.uid, r && r.a));
            card.appendChild(el('div', { class: 'tpN', text: r ? r.n : 'Свободно' }));
            if (r) {
                card.appendChild(el('div', { class: 'tpU', text: 'UID ' + r.uid }));
                card.appendChild(el('div', { class: 'tpT', text: fmt(r.ms) }));
            } else card.appendChild(el('div', { class: 'tpT', text: '—' }));
            grid.appendChild(el('div', { class: 'tp tp' + (i + 1) + (r ? '' : ' empty') + (r && r.uid === mine ? ' me' : '') }, [card, el('div', { class: 'tpStep', text: String(i + 1) })]));
        });
        wrap.appendChild(grid);
        body.appendChild(wrap);
        if (rows.length > 3) {
            var list = el('div', { class: 'tList' });
            rows.slice(3).forEach(function (r) {
                list.appendChild(el('div', { class: 'tRow' + (r.uid === mine ? ' me' : '') }, [
                    el('span', { class: 'rk', text: String(r.r) }), avatar(r.n, 'ntAv', r.uid, r.a),
                    el('div', { class: 'nm' }, [el('b', { text: r.n }), el('small', { text: 'UID ' + r.uid })]),
                    el('strong', { text: fmt(r.ms) })
                ]));
            });
            body.appendChild(list);
        } else if (!rows.length) body.appendChild(el('div', { class: 'cfsEmpty', text: 'За этот период пока никого нет. Станьте первым.' }));
        if (user) {
            var m = el('div', { class: 'tpMe' }, [el('span', null, ['Ваш лучший результат: ', el('b', { text: d.me ? fmt(d.me) : 'пока нет' })])]);
            body.appendChild(m);
        } else {
            body.appendChild(el('div', { class: 'tpMe' }, [el('span', { text: 'Войдите, чтобы попасть в топ' }), el('button', { class: 'ntBtn sm', type: 'button', text: 'Войти', onclick: function () { openWin('net'); } })]));
        }
        body.appendChild(el('div', { class: 'tpFoot', text: 'Отдельный топ для каждого стиля капчи. Засчитывается лучший ввод 5 цифр в обычной тренировке (N/E, PayDay, Fast) под аккаунтом. Lag, слепой режим, слабые цифры и спам не засчитываются, AutoZero засчитывается. Новый рекорд попадает в топ сразу.' }));
    }

    var gm = 'classic', tgHouse = 0, mineRoom = 0, ws = null, rm = null, me = 0, players = [], curR = 0, manual = 0, saved = null, hb = 0, cto = 0, inited = 0, hud = null;

    function doJoin(id, pw, onErr) {
        if (ws) leave();
        api('/join', { room: id, pw: pw || '' }).then(function (d) {
            pwRoom = null;
            mineRoom = d.room && d.room.mine ? 1 : 0;
            connect(d.room, d.ticket);
            closeWin();
        }).catch(function (e) { if (onErr) onErr(e); });
    }
    function connect(room, ticket) {
        var s;
        try { s = new WebSocket(wsUrl(), ['cf1', ticket]); } catch (e) { B.chat('[Онлайн] Не удалось подключиться'); return; }
        ws = s; rm = room; inited = 0; manual = 0; players = []; curR = 0;
        s.onmessage = function (ev) { if (s === ws) onMsg(ev.data); };
        s.onclose = function (ev) { if (s === ws) closed(ev); };
        s.onerror = function () {};
        clearInterval(hb);
        hb = setInterval(function () { if (ws && ws.readyState === 1) { try { ws.send('ping'); } catch (e) {} } }, 40000);
        clearTimeout(cto);
        cto = setTimeout(function () { if (s === ws && !inited) { B.chat('[Онлайн] Не удалось подключиться к комнате'); leave(); } }, 9000);
        btns();
    }
    function send(o) { if (ws && ws.readyState === 1) { try { ws.send(JSON.stringify(o)); } catch (e) {} } }
    function applyStyle(s) {
        if (s === 'any') return;
        if (s === 'rodina') B.look('rodina'); else B.look('arizona', s === 'az_new');
    }
    function teardown() {
        clearInterval(hb); clearTimeout(cto);
        ws = null; inited = 0; mineRoom = 0;
        B.leave();
        if (saved) { B.look(saved.s, saved.a); saved = null; }
        if (hud) hud.root.style.display = '';
        btns();
        if (isOpen && kind === 'net') render();
    }
    function leave(quiet) {
        if (!ws) return;
        manual = 1;
        var s = ws;
        try { s.close(1000); } catch (e) {}
        teardown();
        if (quiet !== true) B.chat('[Онлайн] Вы вышли из комнаты');
    }
    function closed(ev) {
        var was = inited;
        teardown();
        if (manual) return;
        if (ev && ev.code === 4002) B.chat('[Онлайн] Вы отключены за неактивность (3 раунда без ответа)');
        else if (ev && ev.code === 4001) B.chat('[Онлайн] Этот аккаунт зашёл в комнату с другого места');
        else if (ev && ev.code === 4003) B.chat('[Онлайн] Комната удалена владельцем');
        else B.chat(was ? '[Онлайн] Соединение с комнатой потеряно' : '[Онлайн] Не удалось подключиться к комнате');
    }
    function copyLink() {
        if (!rm) return;
        var l = location.origin + location.pathname + '?room=' + rm.id;
        B.chat('[Онлайн] Ссылка на комнату: ' + l + (copy(l) ? ' (скопирована)' : ''));
    }

    function onMsg(raw) {
        if (raw === 'pong') return;
        var d; try { d = JSON.parse(raw); } catch (e) { return; }
        var i, w, mine;
        switch (d.t) {
            case 'init':
                clearTimeout(cto);
                me = d.me; rm = d.room; players = d.pl || []; curR = d.r || 0; inited = 1;
                gm = rm.cfg.gm || 'classic'; tgHouse = 0;
                saved = B.getLook();
                if (!B.enter(rm.mode === 'fast')) { saved = null; leave(); return; }
                applyStyle(rm.cfg.style);
                hudBuild(); hudShow(); hudPl();
                B.chat('[Онлайн] Вы в комнате «' + rm.name + '». ' + roomInfo(rm));
                if (gm !== 'classic') B.chat('[Онлайн] ' + GMH[gm]);
                if (rm.cfg.style !== 'any') B.chat('[Онлайн] Стиль капчи в комнате: ' + STY[rm.cfg.style]);
                if (players.length < 2) hudMsg('Ждём соперника. Раунды начнутся, когда зайдёт второй игрок', '');
                else if (d.sp) hudMsg('Идёт игра на выбывание: вы наблюдаете до конца', '');
                else if (d.ph === 'live' || d.ph === 'drop') hudMsg('Раунд уже идёт, участвуйте со следующего', '');
                btns();
                break;
            case 'pl': players = d.pl || []; hudPl(); if (players.length < 2) hudMsg('Ждём соперника…', ''); break;
            case 'wait': B.end(); hudMsg('Ждём соперника…', ''); hudRound(); break;
            case 'pre':
                B.end(); hudRound(d.r, d.of); hudMsg('Раунд ' + d.r + (d.of ? ' из ' + d.of : '') + ': приготовьтесь', '');
                B.chat('[Онлайн] Раунд ' + d.r + (d.of ? '/' + d.of : '') + '. Приготовьтесь!');
                hud.again.style.display = 'none';
                break;
            case 'rd':
                curR = d.r; hudRound(d.r, d.of); tgHouse = d.tg || 0;
                if (gm === 'chaos' && d.fx) { hudMsg('Хаос: ' + FXL[d.fx], ''); B.chat('[Онлайн] Раунд ' + d.r + ': ' + FXL[d.fx]); }
                else if (gm === 'fake' && d.tg) hudMsg('Ждите дом №' + d.tg + '. Любой другой номер: ложная тревога', '');
                else hudMsg(rm.mode === 'fast' ? 'Сейчас появится капча…' : 'Дом скоро слетит. Будьте готовы жать N / E', '');
                break;
            case 'go':
                ackPaint(d.r);
                curR = d.r;
                if (gm === 'chaos') applyFx(d.fx);
                B.house(d.c, !!d.f, d.h);
                if (gm === 'sprint' || gm === 'marathon') hudMsg('Вводите капчи как можно быстрее! Верно: 0', 'go');
                else if (gm === 'fake') hudMsg('Сверьте номер дома с №' + tgHouse + '. Жмите N / E только если он совпал', 'go');
                else hudMsg(d.f ? 'Вводите капчу!' : 'Дом слетел! Жмите N / E', 'go');
                break;
            case 'nx':
                B.house(d.c, true, []);
                hudMsg('Верно: ' + d.k + (d.b ? ', ошибок: ' + d.b : '') + (gm === 'marathon' ? ' · ' + d.i + '/20' : ''), 'go');
                break;
            case 'fin':
                B.end();
                hudMsg('Готово: ' + fmt(d.tm) + '. Ждём остальных', 'win');
                B.chat('[Онлайн] Вы закончили марафон за ' + fmt(d.tm) + (d.b ? ' (ошибок: ' + d.b + ', штраф +' + (d.b * 1.5).toFixed(1) + 's)' : ''));
                break;
            case 'bt':
                B.end();
                hudMsg('Ложная тревога! Это был не ваш дом: -1 очко', 'bad');
                B.chat('[Онлайн] Ложная тревога: вы ввели капчу на чужой дом (-1 очко)');
                break;
            case 'spec':
                B.end();
                hudMsg('Вы выбыли и наблюдаете за игрой', 'bad');
                break;
            case 'rt':
                if (d.r !== curR) break;
                B.house(d.c, true, []);
                hudMsg('Неверно, вводите новую капчу' + (d.b > 1 ? ' (ошибок: ' + d.b + ')' : ''), 'bad');
                break;
            case 'wr': hudMsg('Неверная капча: вы выбыли из раунда', 'bad'); B.chat('[Онлайн] Капча введена неверно, вы выбыли из раунда'); break;
            case 'res':
                B.end(d.w ? d.w.n : ''); players = d.pl || players; w = d.w;
                mine = null; for (i = 0; i < (d.l || []).length; i++) if (d.l[i].u === me) mine = d.l[i];
                hudPl(w ? w.u : 0);
                if (d.fk) {
                    var bn = (d.bt || []).map(function (x) { return x.n; });
                    hudMsg(bn.length ? 'Ложная тревога! Попались: ' + bn.join(', ') : 'Ложная тревога! Никто не повёлся', bn.length ? 'bad' : 'win');
                    B.chat('[Онлайн] Раунд ' + d.r + ': ложная тревога. ' + (bn.length ? 'Минус очко: ' + bn.join(', ') : 'Никто не повёлся'));
                    break;
                }
                if (d.g === 'sprint' || d.g === 'marathon') { resStream(d); break; }
                if (!w) { hudMsg('Никто не успел забрать дом', 'bad'); B.chat('[Онлайн] Раунд ' + d.r + ': никто не забрал дом'); }
                else if (w.u === me) { hudMsg('Вы забрали дом! ' + fmt(w.ms), 'win'); B.chat('[Онлайн] Вы забрали дом! Время: ' + fmt(w.ms)); }
                else {
                    hudMsg(w.n + ' забрал дом за ' + fmt(w.ms), 'win');
                    B.chat('[Онлайн] ' + w.n + ' забрал дом за ' + fmt(w.ms));
                    if (mine && mine.ok) B.chat('[Онлайн] Ваше время: ' + fmt(mine.ms) + ' (+' + ((mine.ms - w.ms) / 1000).toFixed(3) + 's)');
                    else if (mine && mine.b) B.chat('[Онлайн] Вы не успели ввести верную капчу (ошибок: ' + mine.b + ')');
                    else if (mine && !mine.ans) B.chat('[Онлайн] Вы не ответили в этом раунде');
                }
                if (d.x && d.x.length) {
                    var xn = [];
                    for (i = 0; i < (d.l || []).length; i++) if (d.x.indexOf(d.l[i].u) > -1) xn.push(d.l[i].n);
                    B.chat('[Онлайн] Выбывают: ' + xn.join(', ') + '. Осталось игроков: ' + d.al);
                    if (d.x.indexOf(me) > -1) hudMsg('Вы выбыли из игры', 'bad');
                    else hudMsg('Выбывают: ' + xn.join(', ') + '. Осталось: ' + d.al, w && w.u === me ? 'win' : '');
                }
                break;
            case 'end':
                B.end(); players = d.pl || players; hudPl();
                hudMsg('Игра окончена' + (d.win ? ': победил ' + d.win : players.length ? ': победил ' + players[0].n : ''), 'win');
                B.chat('[Онлайн] Игра окончена. Итоги:');
                for (i = 0; i < players.length && i < 10; i++) B.chat('[Онлайн] ' + (i + 1) + '. ' + players[i].n + ' - ' + players[i].w + ' ' + plural(players[i].w, 'победа', 'победы', 'побед'));
                hud.again.style.display = '';
                break;
        }
    }
    function ackPaint(r) {
        var done = 0, fire = function () { if (done) return; done = 1; send({ t: 'rdy', r: r }); };
        requestAnimationFrame(function () { requestAnimationFrame(fire); });
        setTimeout(fire, 150);
    }
    function applyFx(f) { if (B.fx) B.fx(f === 'spam' ? { spam: 1 } : f === 'lag' ? { lag: 1 } : {}); }
    function resStream(d) {
        var l = d.l || [], i, w = d.w, sp = d.g === 'sprint';
        if (!w) { hudMsg('Никто не справился', 'bad'); B.chat('[Онлайн] Раунд ' + d.r + ': никто не справился'); return; }
        hudMsg(w.u === me ? 'Вы победили!' : w.n + ' победил', 'win');
        B.chat('[Онлайн] Раунд ' + d.r + ': победил ' + w.n + (sp ? ' (' + w.k + ' верно)' : ' (' + fmt(w.ms) + ')'));
        for (i = 0; i < l.length && i < 5; i++) B.chat('[Онлайн] ' + (i + 1) + '. ' + l[i].n + ' - ' + (sp ? l[i].k + ' верно, ошибок ' + l[i].b : l[i].d ? fmt(l[i].tm) : l[i].k + ' верно, не закончил'));
    }
    B.onAnswer = function (v) { send({ t: 'ans', r: curR, v: String(v || '') }); };
    B.onForceLeave = function () { leave(); };

    function hudBuild() {
        if (hud) return;
        var name = el('b'), round = el('em');
        var link = el('button', { type: 'button', text: 'Ссылка', onclick: copyLink });
        var again = el('button', { type: 'button', text: 'Ещё раз', style: 'display:none', onclick: function () { send({ t: 'again' }); } });
        var exit = el('button', { type: 'button', class: 'x', text: 'Выйти', onclick: function () { leave(); } });
        var del = el('button', { type: 'button', class: 'x', text: 'Удалить', style: 'display:none', onclick: function () { if (rm) delRoom(rm.id, rm.name, true); } });
        var pl = el('div', { class: 'nhPl' }), msg = el('div', { class: 'nhMsg' });
        var root = el('div', { id: 'netHud' }, [el('div', { class: 'nhTop' }, [name, round, link, again, del, exit]), pl, msg]);
        document.body.appendChild(root);
        hud = { root: root, name: name, round: round, pl: pl, msg: msg, again: again, del: del };
    }
    function hudShow() { hud.name.textContent = rm.name; hud.again.style.display = 'none'; hud.del.style.display = mineRoom ? '' : 'none'; hudRound(); hudMsg('', ''); }
    function hudRound(r, of) {
        if (!hud) return;
        r = r === undefined ? curR : r;
        hud.round.textContent = r ? 'Раунд ' + r + (of ? '/' + of : (rm && rm.rounds ? '/' + rm.rounds : '')) : '';
    }
    function hudPl(win) {
        if (!hud) return;
        hud.pl.innerHTML = '';
        players.slice(0, 12).forEach(function (p) {
            hud.pl.appendChild(el('span', { class: (p.u === me ? 'me ' : '') + (p.u === win ? 'win ' : '') + (p.x ? 'out' : '') }, [p.n, el('i', { text: String(p.w) })]));
        });
    }
    function hudMsg(t, cls) { if (hud) { hud.msg.textContent = t; hud.msg.className = 'nhMsg' + (cls ? ' ' + cls : ''); } }

    var hinted = 0;
    B.onSolo = function (sec, st, elig, rec) {
        var ms = Math.round(sec * 1000);
        if (!elig) {
            if (rec && user) B.chat('[Топ] Результат не засчитан: в топ идёт ввод без Lag, Слепого, Слабых и Спама');
            return;
        }
        if (!tok || !user) {
            if (rec && !hinted) { hinted = 1; B.chat('[Топ] Войдите в аккаунт (кнопка «Онлайн»), чтобы ваши рекорды попадали в топ'); }
            return;
        }
        if (ms < 50) { B.chat('[Топ] Результат не засчитан: время быстрее 0.050s'); return; }
        var sk = st === 'arizona' ? 'a' : 'r', day = Math.floor((Date.now() + 10800000) / 86400000), key = 'cf_nb_' + user.uid + '_' + sk, prev = null;
        try { prev = JSON.parse(ls(key) || 'null'); } catch (e) {}
        if (prev && prev.d === day && ms >= prev.ms) return;
        ls(key, JSON.stringify({ d: day, ms: ms }));
        api('/score', { ms: ms, st: st }).then(function () {
            topCache = {};
            if (user && (!user.best[sk] || ms < user.best[sk])) { user.best[sk] = ms; ls('cf_usr', JSON.stringify(user)); }
            B.chat('[Топ] Лучший ввод дня (' + (sk === 'a' ? 'Аризона' : 'Родина') + ') отправлен: ' + fmt(ms));
        }).catch(function (e) {
            ls(key, prev ? JSON.stringify(prev) : null);
            B.chat('[Топ] Не удалось отправить результат: ' + e.message);
        });
    };

    function btns() {
        var o = document.getElementById('onlineBtn');
        if (!o) return;
        o.classList.toggle('live', !!ws);
        o.textContent = ws ? 'В комнате' : 'Онлайн';
    }
    var tb = document.getElementById('topBtn'), ob = document.getElementById('onlineBtn');
    if (tb) tb.addEventListener('click', function () { topS = B.getLook().s === 'arizona' ? 'a' : 'r'; openWin('top'); });
    if (ob) ob.addEventListener('click', function () { openWin('net'); });
    btns();

    try {
        var m = /[?&]room=([a-z0-9]{1,12})(?:&|$)/.exec(location.search);
        if (!m && !user && !ls('cf_ask')) {
            window.addEventListener('load', function () {
                setTimeout(function () {
                    if (user || isOpen || ws) return;
                    auto = 1; authTab = 'up'; openWin('net');
                    if (!isOpen) auto = 0;
                }, 700);
            });
        }
        if (m) {
            window.addEventListener('load', function () {
                setTimeout(function () {
                    if (user) joinById(m[1]);
                    else { pending = m[1]; authTab = 'in'; openWin('net'); }
                }, 400);
            });
        }
    } catch (e) {}
})();
