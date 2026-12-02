const CACHE = 'capfight-captcha-v5';
const PREFIX = 'capfight-captcha-';
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];
const PRECACHE = [
    './',
    'index.html',
    'style.css',
    'main.js',
    'online.js',
    'online.css',
    'img/seg_h.png',
    'img/seg_v.png',
    'img/seg_bg.jpg',
    'img/seg_panel.png',
    'mp3/record.mp3',
    '../img/caphelper.png',
    '../img/favicon-32.png',
    '../img/favicon-48.png',
    '../img/apple-touch-icon.png',
    '../site.webmanifest'
];
const FONT_CSS = [
    'https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800&display=swap',
    'https://fonts.googleapis.com/css?family=Raleway:900i&display=swap'
];

self.addEventListener('install', function (e) {
    e.waitUntil(caches.open(CACHE).then(function (c) {
        const own = PRECACHE.map(function (p) {
            return c.add(new URL(p, self.registration.scope).href).catch(function () {});
        });
        const fonts = FONT_CSS.map(function (u) {
            return fetch(new Request(u, { mode: 'no-cors' })).then(function (r) { return c.put(u, r); }).catch(function () {});
        });
        return Promise.all(own.concat(fonts));
    }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
    e.waitUntil(caches.keys().then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k.indexOf(PREFIX) === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); }));
});

function rangeOf(req, res) {
    const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') || '');
    if (!m || !res || res.status !== 200) return Promise.resolve(res);
    return res.arrayBuffer().then(function (buf) {
        const size = buf.byteLength;
        const start = parseInt(m[1], 10);
        const end = m[2] === '' ? size - 1 : Math.min(parseInt(m[2], 10), size - 1);
        if (start > end || start >= size) {
            return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
        }
        return new Response(buf.slice(start, end + 1), {
            status: 206,
            statusText: 'Partial Content',
            headers: {
                'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg',
                'Content-Length': String(end - start + 1),
                'Content-Range': 'bytes ' + start + '-' + end + '/' + size
            }
        });
    });
}

function store(req, res) {
    if (res && (res.status === 200 || res.type === 'opaque')) {
        const copy = res.clone();
        caches.open(CACHE).then(function (c) { return c.put(req, copy); }).catch(function () {});
    }
    return res;
}

function networkFirst(req) {
    return fetch(req).then(function (res) { return store(req, res); }).catch(function () {
        return caches.match(req, { ignoreSearch: true }).then(function (hit) {
            if (hit) return rangeOf(req, hit);
            if (req.mode === 'navigate') return caches.match(new URL('index.html', self.registration.scope).href);
            return Response.error();
        });
    });
}

function cacheFirst(req) {
    return caches.match(req).then(function (hit) {
        return hit || fetch(req).then(function (res) { return store(req, res); });
    });
}

self.addEventListener('fetch', function (e) {
    const req = e.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    if (url.pathname.indexOf('/api/') > -1) return;
    if (url.pathname.indexOf('verify.html') > -1) return;
    const font = FONT_HOSTS.indexOf(url.hostname) > -1;
    if (url.origin !== self.location.origin && !font) return;
    e.respondWith(font ? cacheFirst(req) : networkFirst(req));
});
