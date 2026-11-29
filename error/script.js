(function () {
    var c = document.getElementById('bgStars');
    if (!c) return;
    var x = c.getContext('2d');
    var w, h, P = [];
    function rs() {
        w = c.width = innerWidth;
        h = c.height = innerHeight;
        P = [];
        var n = Math.min(130, Math.floor(w * h / 10000));
        for (var i = 0; i < n; i++) P.push({ x: Math.random() * w, y: Math.random() * h, r: 0.4 + Math.random() * 1.2, v: 0.05 + Math.random() * 0.3 });
    }
    rs();
    addEventListener('resize', rs);
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function f() {
        x.clearRect(0, 0, w, h);
        x.fillStyle = '#2CDDDC';
        for (var k = 0; k < P.length; k++) {
            var p = P[k];
            if (!still) { p.x -= p.v; if (p.x < 0) p.x = w; }
            x.globalAlpha = 0.2 + p.r / 3;
            x.beginPath();
            x.arc(p.x, p.y, p.r, 0, 6.283);
            x.fill();
        }
        if (!still) requestAnimationFrame(f);
    }
    f();
})();

(function () {
    var y = document.getElementById('year');
    if (y) { var n = new Date().getFullYear(); y.textContent = n > 2025 ? '2025\u2013' + n : '2025'; }

    var form = document.getElementById('capForm');
    var input = document.getElementById('capInput');
    var status = document.getElementById('capStatus');
    if (!form || !input || !status) return;

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        form.classList.remove('shake', 'done');
        status.className = 'status';
        if (input.value.replace(/\s+/g, '') === '404') {
            form.classList.add('done');
            status.classList.add('ok');
            status.textContent = 'Верно! Возвращаю на главную...';
            setTimeout(function () { location.href = '/'; }, 900);
        } else {
            void form.offsetWidth;
            form.classList.add('shake');
            status.classList.add('bad');
            status.textContent = 'Неверная капча. Попробуй ещё раз.';
            input.select();
        }
    });
})();
