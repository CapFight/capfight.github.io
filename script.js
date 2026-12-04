const fadeElements = document.querySelectorAll('.fade-in');

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, {
    threshold: 0.1
});

fadeElements.forEach(el => observer.observe(el));

(function initStars() {
    const c = document.getElementById('bgStars');
    if (!c) return;
    const x = c.getContext('2d');
    let w, h, P = [];
    function rs() {
        w = c.width = innerWidth; h = c.height = innerHeight; P = [];
        const n = Math.min(130, Math.floor(w * h / 10000));
        for (let i = 0; i < n; i++) P.push({x: Math.random() * w, y: Math.random() * h, r: 0.4 + Math.random() * 1.2, v: 0.05 + Math.random() * 0.3});
    }
    rs(); addEventListener('resize', rs);
    (function f() {
        x.clearRect(0, 0, w, h); x.fillStyle = '#2CDDDC';
        for (const p of P) { p.x -= p.v; if (p.x < 0) p.x = w; x.globalAlpha = 0.2 + p.r / 3; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.283); x.fill(); }
        requestAnimationFrame(f);
    })();
})();

document.querySelectorAll('.style-image img').forEach(img => {
    const bad = () => img.parentNode.classList.add('noimg');
    img.addEventListener('error', bad);
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) bad();
});

(function initCapHelperGallery() {
    const g = document.getElementById('chGallery');
    if (!g) return;
    const tabs = Array.from(g.querySelectorAll('.ch-tab'));
    const slides = Array.from(g.querySelectorAll('.ch-slide'));
    const strip = g.querySelector('.ch-tabs');
    const view = g.querySelector('.ch-view');
    const capT = document.getElementById('chCapTitle');
    const count = document.getElementById('chCount');
    let i = 0;

    slides.forEach(s => {
        const img = s.querySelector('img');
        const bad = () => s.classList.add('noimg');
        img.addEventListener('error', bad);
        if (img.complete && img.naturalWidth === 0) bad();
    });

    function go(n) {
        i = (n + tabs.length) % tabs.length;
        tabs.forEach((t, k) => { t.classList.toggle('active', k === i); t.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
        slides.forEach((s, k) => s.classList.toggle('active', k === i));
        capT.textContent = tabs[i].dataset.title;
        count.textContent = (i + 1) + ' / ' + tabs.length;
        const t = tabs[i];
        if (strip.scrollWidth > strip.clientWidth) strip.scrollTo({ left: t.offsetLeft - (strip.clientWidth - t.offsetWidth) / 2, behavior: 'smooth' });
    }
    tabs.forEach((t, k) => t.addEventListener('click', () => go(k)));
    g.querySelector('.ch-arrow.prev').addEventListener('click', () => go(i - 1));
    g.querySelector('.ch-arrow.next').addEventListener('click', () => go(i + 1));

    view.addEventListener('click', () => {
        const s = slides[i];
        if (s.classList.contains('noimg') || !window.openImageModal) return;
        const img = s.querySelector('img');
        window.openImageModal(img.currentSrc || img.src, img.alt);
    });

    let x0 = null, y0 = null;
    view.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    view.addEventListener('touchend', e => {
        if (x0 === null) return;
        const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? i + 1 : i - 1);
        x0 = y0 = null;
    }, { passive: true });

    go(0);
})();

const heroContent = document.querySelector('.hero-content');
if (heroContent && !matchMedia('(hover: none)').matches) {
    document.addEventListener('mousemove', (e) => {
        const moveX = (e.clientX - window.innerWidth / 2) * 0.01;
        const moveY = (e.clientY - window.innerHeight / 2) * 0.01;
        heroContent.style.transform = `translate(${moveX}px, ${moveY}px)`;
    });
}

function closeAd() {
    const ad = document.querySelector('.advertisement');
    if (ad) {
        ad.style.animation = 'slideInUp 0.5s ease reverse';
        setTimeout(() => {
            ad.remove();
        }, 500);
    }
}

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

function initImageModal() {
    const modal = document.getElementById('imageModal');
    const modalImg = document.getElementById('modalImage');
    const closeBtn = document.querySelector('.close');
    
    if (!modal || !modalImg || !closeBtn) return;

    window.openImageModal = function (src, alt) {
        modal.style.display = 'block';
        modalImg.src = src;
        modalImg.alt = alt || '';
        document.body.style.overflow = 'hidden';
    };
    
    document.querySelectorAll('.style-image').forEach(styleImage => {
        styleImage.style.cursor = 'pointer';
        styleImage.addEventListener('click', function() {
            const img = this.querySelector('img');
            if (img) {
                modal.style.display = 'block';
                modalImg.src = img.src;
                modalImg.alt = img.alt;
                document.body.style.overflow = 'hidden';
            }
        });
    });
    
    closeBtn.addEventListener('click', function() {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    });
    
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    });
    
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modal.style.display === 'block') {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    });
}

(function () {
    const y = document.getElementById('year');
    if (y) { const n = new Date().getFullYear(); y.textContent = n > 2025 ? '2025\u2013' + n : '2025'; }

    const wrap = document.getElementById('navLinks');
    if (!wrap) return;
    const links = Array.from(wrap.querySelectorAll('a[href^="#"]'));
    const map = {};
    links.forEach(a => { map[a.getAttribute('href').slice(1)] = a; });
    function setActive(id) {
        links.forEach(a => a.classList.toggle('active', map[id] === a));
        const a = map[id];
        if (a && wrap.scrollWidth > wrap.clientWidth) wrap.scrollTo({ left: a.offsetLeft - (wrap.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' });
    }
    const spy = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(id => { const s = document.getElementById(id); if (s) spy.observe(s); });
    addEventListener('scroll', () => { if (scrollY < 200) links.forEach(a => a.classList.remove('active')); }, { passive: true });
})();

window.addEventListener('load', () => {
    document.body.style.visibility = 'visible';
    initImageModal();
});

(function initCapHelperDownload() {
    const RAW = 'https://github.com/Luffich/CH/raw/refs/heads/main/update/CapHelper.lua';
    const VER = 'https://raw.githubusercontent.com/Luffich/CH/refs/heads/main/update/version.json';
    const badge = document.getElementById('chVersion');
    const dlVer = document.getElementById('chDlVer');
    const btns = document.querySelectorAll('[data-ch-download]');

    function pick(d) {
        if (typeof d === 'string' || typeof d === 'number') return String(d);
        if (!d || typeof d !== 'object') return null;
        for (const k of ['version', 'ver', 'v', 'latest', 'script_version', 'current']) {
            if (d[k] != null) { const r = pick(d[k]); if (r) return r; }
        }
        for (const k in d) {
            if (typeof d[k] === 'string' && /^v?\d+(\.\d+)+/i.test(d[k].trim())) return d[k];
        }
        return null;
    }
    function show(v) {
        v = String(v).trim();
        if (!v) return;
        if (!/^v/i.test(v)) v = 'v' + v;
        if (badge) badge.textContent = v;
        if (dlVer) dlVer.textContent = v;
    }

    fetch(VER + '?t=' + Date.now(), { cache: 'no-store' })
        .then(r => { if (!r.ok) throw 0; return r.text(); })
        .then(t => {
            let d; try { d = JSON.parse(t); } catch (e) { d = t; }
            const v = pick(d);
            if (v) show(v);
        })
        .catch(() => {});

    btns.forEach(btn => btn.addEventListener('click', e => {
        e.preventDefault();
        fetch(RAW, { cache: 'no-store' })
            .then(r => { if (!r.ok) throw 0; return r.blob(); })
            .then(b => {
                const u = URL.createObjectURL(new Blob([b], { type: 'application/octet-stream' }));
                const a = document.createElement('a');
                a.href = u; a.download = 'CapHelper.lua';
                document.body.appendChild(a); a.click(); a.remove();
                setTimeout(() => URL.revokeObjectURL(u), 4000);
            })
            .catch(() => { window.location.href = RAW; });
    }));
})();

document.querySelectorAll('.inst-shot').forEach(box => {
    box.addEventListener('click', () => {
        const img = box.querySelector('img');
        if (!window.openImageModal) return;
        window.openImageModal(img.currentSrc || img.src, img.alt);
    });
});

(function initCapHelperOnline() {
    const API = 'https://caphelper-stats.luffichtaro.workers.dev/';
    const REFRESH = 30000;
    const box = document.getElementById('chOnline');
    if (!box) return;
    const num = document.getElementById('chOnlineNum');
    const word = document.getElementById('chOnlineWord');
    const status = document.getElementById('chOnlineStatus');
    const chip = document.getElementById('chOnlineChip');
    const chipNum = document.getElementById('chOnlineChipNum');
    const adChip = document.getElementById('adOnline');
    const adNum = document.getElementById('adOnlineNum');
    let shown = null, raf = 0, last = 0;

    function plural(n) {
        const a = Math.abs(n) % 100, b = a % 10;
        if (a > 10 && a < 20) return 'игроков';
        if (b === 1) return 'игрок';
        if (b > 1 && b < 5) return 'игрока';
        return 'игроков';
    }
    function render(n) {
        const s = n.toLocaleString('ru-RU');
        num.textContent = s;
        if (chipNum) chipNum.textContent = s;
        if (adNum) adNum.textContent = s;
        word.textContent = plural(n);
    }
    function animate(to) {
        cancelAnimationFrame(raf);
        if (shown === null || matchMedia('(prefers-reduced-motion: reduce)').matches) { shown = to; render(to); return; }
        const from = shown, t0 = performance.now(), dur = 700;
        (function step(t) {
            const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
            shown = Math.round(from + (to - from) * e);
            render(shown);
            if (p < 1) raf = requestAnimationFrame(step);
        })(t0);
    }
    function ago() {
        if (!last) return;
        const s = Math.max(0, Math.round((Date.now() - last) / 1000));
        status.textContent = s < 5 ? 'Обновлено только что' : 'Обновлено ' + s + ' с назад';
    }
    function ok(n) {
        last = Date.now();
        box.dataset.state = 'ok';
        animate(n);
        if (chip) chip.hidden = false;
        if (adChip) adChip.hidden = false;
        ago();
    }
    function fail() {
        if (shown !== null) { box.dataset.state = 'ok'; status.textContent = 'Данные устарели'; return; }
        box.dataset.state = 'error';
        num.textContent = '—';
        word.textContent = '';
        status.textContent = 'Нет связи со статистикой';
    }
    function load() {
        if (document.hidden) return;
        const ctl = 'AbortController' in window ? new AbortController() : null;
        const to = setTimeout(() => { if (ctl) ctl.abort(); }, 8000);
        fetch(API, { cache: 'no-store', signal: ctl ? ctl.signal : undefined })
            .then(r => { if (!r.ok) throw 0; return r.json(); })
            .then(d => {
                const n = parseInt(d && d.online, 10);
                if (isNaN(n) || n < 0) throw 0;
                ok(n);
            })
            .catch(fail)
            .then(() => clearTimeout(to));
    }
    load();
    setInterval(load, REFRESH);
    setInterval(ago, 5000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
})();
