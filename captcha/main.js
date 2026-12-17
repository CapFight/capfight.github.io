(function() {
    const original_CanvasRenderingContext2D_fillText = CanvasRenderingContext2D.prototype.fillText;
    let isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/i.test(navigator.userAgent)) || (window.matchMedia && matchMedia('(hover: none) and (pointer: coarse)').matches);
    let kbMode = (function() { try { return localStorage.getItem('cf_kb') === 'sys' ? 'sys' : 'pad'; } catch (e) { return 'pad'; } })();
    let captchaStyle = (function() { try { return localStorage.getItem('cf_style') === 'arizona' ? 'arizona' : 'rodina'; } catch (e) { return 'rodina'; } })();
    let azNew = (function() { try { return localStorage.getItem('cf_azn') !== '0'; } catch (e) { return true; } })();
    let segColor = (function() { try { const v = localStorage.getItem('cf_seg'); if (v === 'green') return '#25e04a'; if (/^#[0-9a-f]{6}$/i.test(v || '')) return v.toLowerCase(); } catch (e) {} return '#ffffff'; })();
    let rpAlt = (function() { try { return localStorage.getItem('cf_rpv') === '1'; } catch (e) { return false; } })();
    let installEv = null;
    window.addEventListener('beforeinstallprompt', function(e) {
        e.preventDefault();
        installEv = e;
        const b = document.getElementById('installBtn');
        if (b && !(window.matchMedia && matchMedia('(display-mode: standalone)').matches)) b.style.display = '';
    });
    const rpScale = 100;
    let rpCode = '', rpInput = '', rpErr = 0, rpActive = 0, rpSys = 0, rpKeyT = 0, rpDigits = [], starColor = '#2CDDDC';
    const RP = {};
    ['h', 'v', 'bg', 'panel'].forEach(function(n) { const im = new Image(); im.src = 'img/seg_' + n + (n === 'bg' ? '.jpg' : '.png'); RP[n] = im; if (im.decode) im.decode().catch(function() {}); });
    const SEGC = {};
    function segTint(k, col) {
        const im = RP[k];
        if (col === '#ffffff' || !im || !im.complete || !im.naturalWidth) return im;
        const key = k + col;
        if (!SEGC[key]) {
            const ks = Object.keys(SEGC);
            if (ks.length > 40) delete SEGC[ks[0]];
            const c = document.createElement('canvas');
            c.width = im.naturalWidth; c.height = im.naturalHeight;
            const g = c.getContext('2d');
            g.drawImage(im, 0, 0);
            g.globalCompositeOperation = 'multiply';
            g.fillStyle = col;
            g.fillRect(0, 0, c.width, c.height);
            g.globalCompositeOperation = 'destination-in';
            g.drawImage(im, 0, 0);
            SEGC[key] = c;
        }
        return SEGC[key];
    }
    function segPick(k) { return segTint(k, segColor); }
    let chatStatus = 0;
    let captchaStatus = 0;
    let morgen = 0;
    let fakeStatus = 0;
    let onl = null, quiet = 0;
    let fCaptcha = 0;
    let mode = 0;
    let modeChange = 0;
    let paydayStatus = 0;
    let paydayHelp = 0;
    let paydayAutoStatus = 0;
    let nStatus = 0;
    let pressedN = 0;
    let reaction = 0;
    let firstSymbol = 0;
    let firstSymbolStatus = 0;
    let stopStatus = 0;
    let againPayday = 0;
    let paydayDo = 0;
    let paydayDone = 0;
    let zaprosFCaptchi = 0;
    let chatGenerator = 0;
    let chatTyped = [];
    let lastValue = 0;
    let chatSteps = null;
    let changedKeyCode = 0;
    let changedKeyName = 0;
    let changedKeyCodeNeed = 0;
    let openCaptchaKeyOne = 69;
    let openCaptchaKeyTwo = 78;
    let modeFcaptchaRequired = 0;
    let rds = 0;
    let rms = 0;
    let recNormal = [], recFirst = [];
    let captchaLagStatus = 0;
    let captchaLagHelp = 0;
    let captchaLagWaiting = 0;
    let captchaTimer = -1;
    let capTok = 0;
    let firstSymbolTimer = -1;
    let captchaRecord = -1;
    let reactionTimer = -1;
    let paydayMode = 'normal';
    let botReactionTimes = {
        low: 2.0,
        medium: 1.0,
        hard: 0.7
    };
    let botAttempts = 0;
    let botTimer = null;
    let botCurrent = 0;
    let botCount = 1, botProf = [], botList = [], botWho = '';
    let soundEnabled = true;
    let autoZeroStatus = 0;
    let firstSymbolTrainingStatus = 0;
    let firstSymbolTrainingHelp = 0;
    let cfNormTotal = 0;
    let cfNormHits = 0;
    let cfNormTimeCnt = 0;
    let cfNormFirstCnt = 0;
    let cfNormTimeSum = 0;
    let cfNormFirstSum = 0;

    let cfFirstTotal = 0;
    let cfFirstHits = 0;
    let cfFirstTimeCnt = 0;
    let cfFirstTimeSum = 0;
    let cfNormBest = -1;
    let cfFirstBest = -1;

    const CHAT_NAMES = ['Avgust_Inmmayharti', 'Ne_Lames', 'Rin_Lovlya', 'Riff_Inmmayharti', 'Luffy_Taro', 'Cap_Fight', 'Cap_Helper'];

    function loadRecs(k) {
        try {
            const a = JSON.parse(localStorage.getItem(k) || '[]');
            return Array.isArray(a) ? a.map(Number).filter(function(v) { return v > 0; }).sort(function(x, y) { return x - y; }) : [];
        } catch (e) { return []; }
    }

    function addRec(k, arr, v) {
        arr.push(v);
        arr.sort(function(x, y) { return x - y; });
        if (arr.length > 10) arr.length = 10;
        try { localStorage.setItem(k, JSON.stringify(arr)); } catch (e) {}
    }

    function autoZero() {
        if (!autoZeroStatus) {
            autoZeroStatus = 1;
            typeChat('AutoZero включен - капча всегда будет заканчиваться на 0');
            cfSaveCfg();
            document.getElementById('autoZero').classList.add('btnSelected');
        } else {
            autoZeroStatus = 0;
            typeChat('AutoZero выключен');
            cfSaveCfg();
            document.getElementById('autoZero').classList.remove('btnSelected');
        }
    }

    function firstSymbolTraining() {
        if (!firstSymbolTrainingStatus) {
            firstSymbolTrainingStatus = 1;
            typeChat('Тренировка первого символа включена - вводите только первую цифру');
            if (blindSec) typeChat('Слепой режим на время тренировки 1-го символа не работает');
            document.getElementById('firstSymbolTrain').classList.add('btnSelected');
        } else {
            firstSymbolTrainingStatus = 0;
            typeChat('Тренировка первого символа выключена');
            document.getElementById('firstSymbolTrain').classList.remove('btnSelected');
        }
        updateStatisticsDisplay();
    }

    function updateStatisticsDisplay() {
        if (firstSymbolTrainingStatus) {
            let firstSymbolSuccessRate = cfFirstTotal > 0 ?
                Math.trunc((cfFirstHits / cfFirstTotal) * 100) : 0;

            let avgFirstSymbolTime = cfFirstTimeCnt > 0 ?
                (cfFirstTimeSum / cfFirstTimeCnt).toFixed(3) : "0.000";

            document.getElementById("goodCaptcha").innerText = `Процент верных 1-х символов: ${firstSymbolSuccessRate}%`;
            document.getElementById("average").innerText = `Средний ввод 1-го символа: ${avgFirstSymbolTime}s`;
            document.getElementById("averageFirstSymb").innerText = `Тренировка первого символа`;

            document.getElementById('headlineControl').innerText =
                cfFirstBest == -1 ? 'Control [--- s]' : `Control [${cfFirstBest} s]`;
        } else {
            let successRate = cfNormTotal > 0 ?
                Math.trunc((cfNormHits / cfNormTotal) * 100) : 0;

            let avgInputTime = cfNormTimeCnt > 0 ?
                (cfNormTimeSum / cfNormTimeCnt).toFixed(3) : "0.000";

            let avgFirstSymbTime = cfNormFirstCnt > 0 ?
                (cfNormFirstSum / cfNormFirstCnt).toFixed(3) : "0.000";

            document.getElementById("goodCaptcha").innerText = `Процент верных капч: ${successRate}%`;
            document.getElementById("average").innerText = `Средний ввод: ${avgInputTime}s`;
            document.getElementById("averageFirstSymb").innerText = `Средний ввод первого символа: ${avgFirstSymbTime}s`;

            document.getElementById('headlineControl').innerText =
                cfNormBest == -1 ? 'Control [--- s]' : `Control [${cfNormBest} s]`;
        }
    }

    function playRecordSound() {
        if (!soundEnabled) return;
        const sound = document.getElementById('recordSound');
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(e => console.log('Record sound error:'));
        }
    }
    let currentTheme = 'cap';
    const themes = {
        'cap': 'cap-theme',
        'dark': 'dark-theme',
        'light': 'light-theme',
        'blue': 'blue-theme',
        'green': 'green-theme'
    };

    function setStarColor() {
        starColor = (getComputedStyle(document.body).getPropertyValue('--ac') || '#2CDDDC').trim();
    }

    function applyThemeClass() {
        document.body.classList.remove('cap-theme', 'dark-theme', 'light-theme', 'blue-theme', 'green-theme');
        document.body.classList.add(themes[currentTheme]);
        setStarColor();
    }

    function switchTheme() {
        const themeNames = Object.keys(themes);
        currentTheme = themeNames[(themeNames.indexOf(currentTheme) + 1) % themeNames.length];
        applyThemeClass();
        try { localStorage.setItem('cf_theme', currentTheme); } catch (e) {}
        typeChat(`Тема изменена на: ${currentTheme}`);
    }

    function newRecordX() {
        if (firstSymbolTrainingStatus) {
            document.getElementById('headlineControl').innerText = 'Control [' + cfFirstBest + ' s]';
            document.getElementById('recordS').innerHTML = cfFirstBest + ' s';
        } else {
            document.getElementById('headlineControl').innerText = 'Control [' + cfNormBest + ' s]';
            document.getElementById('recordS').innerHTML = cfNormBest + ' s';
        }
        document.getElementById('record').style.display = 'block';
        playRecordSound();
        setTimeout(() => {
            document.getElementById('record').style.display = 'none';
        }, 1500)
    }

    function chatClass(t) {
        if (t.indexOf('[РЕКОРД]') === 0 || t.indexOf('Новый рекорд') === 0) return 'm-rec';
        if (t.indexOf('Капча введена верно') === 0 || t.indexOf('Первый символ введен верно') === 0 || t.indexOf('Ты обогнал') === 0) return 'm-ok';
        if (t.indexOf('введена неверно') > -1 || t.indexOf('введен неверно') > -1 || t.indexOf('[Ошибка]') === 0) return 'm-bad';
        if (t.indexOf('Cap_Fight ') === 0 || t.indexOf('[Боты]') === 0) return 'm-bot';
        if (t.indexOf('Администратор') === 0) return 'm-adm';
        if (t.indexOf('[VIP]') === 0) return 'm-vip';
        if (t.indexOf('Объявление:') === 0) return 'm-ad';
        if (/^(_{3,}|Депозит|На банковском|Ваш игровой|Всего донат)/.test(t)) return 'm-bank';
        if (t.indexOf(' говорит: ') > 0) return 'm-say';
        if (t.charAt(0) === '/') return 'm-cmd';
        return 'm-sys';
    }

    function typeChat(text) {
        if (quiet) return;
        const log = document.getElementById('chatLog');
        if (!log) return;
        text = String(text);
        const row = document.createElement('div');
        if (text === '') { row.className = 'gap'; log.appendChild(row); log.scrollTop = log.scrollHeight; return; }
        const cls = chatClass(text), d = new Date(), p = function(n) { return (n < 10 ? '0' : '') + n; };
        row.className = cls;
        const tm = document.createElement('time');
        tm.textContent = p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
        row.appendChild(tm);
        if (cls === 'm-say') {
            const i = text.indexOf(' говорит: '), name = text.substring(0, i);
            let hue = 0;
            for (let k = 0; k < name.length; k++) hue = (hue * 31 + name.charCodeAt(k)) % 360;
            const b = document.createElement('b');
            b.textContent = name; b.style.color = 'hsl(' + hue + ',70%,66%)';
            row.appendChild(b);
            row.appendChild(document.createTextNode(text.substring(i)));
        } else if (cls === 'm-cmd' && text.indexOf(' - ') > 0) {
            const i = text.indexOf(' - '), b = document.createElement('b');
            b.textContent = text.substring(0, i);
            row.appendChild(b);
            row.appendChild(document.createTextNode(text.substring(i)));
        } else {
            row.appendChild(document.createTextNode(text));
        }
        log.appendChild(row);
        while (log.children.length > 200) log.removeChild(log.firstChild);
        log.scrollTop = log.scrollHeight;
    }

    function changeKey() {
        typeChat('Нажмите на клавиатуре клавишу, на которую желаете заменить');
        changedKeyCodeNeed = 1;
    }

    function modeN() {
        if (!modeChange) {
            if (mode === 3) rxStop();
            if (mode === 4) svStop();
            if (mode === 5) spStop();
            if (document.body.style.background == '#454545') document.body.style.background = '';
            if (!chatGenerator) {
                document.getElementById('chatGen').style.display = 'none';
                document.getElementById('stopP').style.display = 'none';
                document.getElementById('modeN').classList.add('btnSelected');

                document.getElementById('paydayModeContainer').style.display = 'none';

                document.getElementById('control').classList.remove('payday-mode');
                document.getElementById('modeF').style.display = 'inline-block';
                document.getElementById('autoZero').style.display = 'inline-block';
                document.getElementById('firstSymbolTrain').style.display = 'inline-block';
                document.getElementById('captchaLag').style.display = 'inline-block';
                document.body.classList.remove('payday-mode', 'fast-mode');

                if (autoZeroStatus) {
                    document.getElementById('autoZero').classList.add('btnSelected');
                } else {
                    document.getElementById('autoZero').classList.remove('btnSelected');
                }

                if (mode) {
                    document.getElementById('modeP').classList.remove('btnSelected')
                };
                if (mode == 2) {
                    document.getElementById('modeF').classList.remove('btnSelected')
                };

                if (isMobile) {
                    document.getElementById('mobileStopBtn').style.display = 'none';
                }

                typeChat('/buybiz - открыть капчу (или клавиши N / E)');
                mode = 0;
                document.getElementById('houseSale').style.display = 'none';
            };
            if (chatGenerator) {
                typeChat('Выключите генератор строк чата')
            }
        } else {
            typeChat('Ошибка переключения режимов, закройте окно с капчей или нажмите Stop')
        }
    }

    function modeP() {
        if (!modeChange) {
            if (mode === 3) rxStop();
            if (mode === 4) svStop();
            if (mode === 5) spStop();
            if (document.body.style.background == '#454545') document.body.style.background = '';
            paydayAutoStatus = 0;
            document.getElementById('chatGen').style.display = 'inline-block';
            document.getElementById('stopP').style.display = 'inline-block';
            document.getElementById('modeP').classList.add('btnSelected');

            document.getElementById('paydayModeContainer').style.display = 'block';

            document.getElementById('control').classList.add('payday-mode');
            document.getElementById('modeF').style.display = 'none';
            document.getElementById('firstSymbolTrain').style.display = 'none';

            document.getElementById('autoZero').style.display = 'inline-block';
            document.getElementById('captchaLag').style.display = 'inline-block';
            document.body.classList.add('payday-mode');
            document.body.classList.remove('fast-mode');

            if (autoZeroStatus) {
                document.getElementById('autoZero').classList.add('btnSelected');
            } else {
                document.getElementById('autoZero').classList.remove('btnSelected');
            }

            if (captchaLagStatus) {
                document.getElementById('captchaLag').classList.add('btnSelected');
            } else {
                document.getElementById('captchaLag').classList.remove('btnSelected');
            }

            if (!mode) {
                document.getElementById('modeN').classList.remove('btnSelected')
            };
            if (mode == 2) {
                document.getElementById('modeF').classList.remove('btnSelected')
            };
            typeChat('Включен режим Payday. Скорость бота настраивается слайдером в меню, либо выбери «Без бота»');
            mode = 1;
            document.getElementById('houseSale').style.display = 'block';
            document.getElementById('homeNotGos').style.display = 'block';
            document.getElementById('homeGos').style.display = 'none';
        } else {
            typeChat('Ошибка переключения режимов, закройте окно с капчи')
        }
    }

    function fastExit() {
        if (mode !== 2) return false;
        stopP();
        return true;
    }

    function modeF() {
        if (!modeChange) {
            if (mode === 3) rxStop();
            if (mode === 4) svStop();
            if (mode === 5) spStop();
            if (document.body.style.background == '#454545') document.body.style.background = '';
            if (!chatGenerator) {
                document.getElementById('chatGen').style.display = 'none';
                document.getElementById('stopP').style.display = 'inline-block';
                document.getElementById('modeF').classList.add('btnSelected');

                document.getElementById('paydayModeContainer').style.display = 'none';

                document.getElementById('control').classList.remove('payday-mode');
                document.getElementById('modeF').style.display = 'inline-block';
                document.getElementById('autoZero').style.display = 'inline-block';
                document.getElementById('firstSymbolTrain').style.display = 'inline-block';
                document.getElementById('captchaLag').style.display = 'inline-block';
                document.body.classList.add('fast-mode');
                document.body.classList.remove('payday-mode');

                if (autoZeroStatus) {
                    document.getElementById('autoZero').classList.add('btnSelected');
                } else {
                    document.getElementById('autoZero').classList.remove('btnSelected');
                }

                if (!mode) {
                    document.getElementById('modeN').classList.remove('btnSelected')
                };
                if (mode) {
                    document.getElementById('modeP').classList.remove('btnSelected')
                };

                if (isMobile) {
                    document.getElementById('mobileStopBtn').style.display = 'block';
                }

                mode = 2;
                document.getElementById('houseSale').style.display = 'none';

                typeChat('Включен режим зацикленной капчи. Нажмите N либо E, после ввода капчи сразу же откроется новая капча! Выход: Esc или кнопка Fast сверху')
            }
        } else {
            typeChat('Ошибка переключения режимов, закройте окно с капчи или нажмите кнопку Stop')
        }
    }

    function lagDelay() {
        if (lagPing === 1) return Math.floor(Math.random() * (250 - 10) + 10);
        return Math.max(10, Math.round(lagPing * (0.85 + Math.random() * 0.3)));
    }

    function lagDesc() {
        if (!captchaLagStatus) return 'выключен';
        const p = [];
        p.push(lagPing === 1 ? 'пинг случайный 10–250 мс' : lagPing ? 'пинг ~' + lagPing + ' мс' : 'без задержки открытия');
        if (lagSpike) p.push('скачки ' + (lagSpike === 4 ? 'редкие' : 'частые'));
        if (lagLoss) p.push('потеря нажатий ' + lagLoss + '%');
        return p.join(', ');
    }

    function lagBtn() {
        const b = gid('captchaLag');
        if (!b) return;
        b.classList.toggle('btnSelected', !!captchaLagStatus);
        let t = 'Lag';
        if (lagPing === 1) t += ' ~'; else if (lagPing) t += ' ' + lagPing;
        if (lagSpike || lagLoss) t += '+';
        b.textContent = t;
    }

    function lagSync() {
        captchaLagStatus = (lagPing || lagSpike || lagLoss) ? 1 : 0;
        cfSaveCfg();
        lagBtn();
    }

    function lagFxOn() {
        return !!(captchaLagStatus && captchaStatus && mode < 2 && !firstSymbolTrainingStatus && (lagSpike || lagLoss));
    }

    function lagReset() {
        lagQ.length = 0;
        clearTimeout(lagQT);
        lagQT = null;
        lagFreeze = 0;
        capLagFx = 0;
        lagSt = {lost: 0, spk: 0};
        lagShown = '';
    }

    function lagTag() {
        return ' [лаг: скачков ' + lagSt.spk + ', потеряно ' + lagSt.lost + '; в статистику не идёт]';
    }

    function lagKick() {
        if (lagQT || !lagQ.length) return;
        lagQT = setTimeout(lagDrain, Math.max(0, lagQ[0].d - Date.now()));
    }

    function lagDrain() {
        lagQT = null;
        while (lagQ.length && lagQ[0].d <= Date.now()) lagQ.shift().f(1);
        lagKick();
    }

    function lagInput(fn) {
        if (!lagFxOn()) { fn(0); return; }
        const now = Date.now();
        if (lagLoss && Math.random() * 100 < lagLoss) { capLagFx = 1; lagSt.lost++; return; }
        if (lagSpike && now >= lagFreeze && !lagQ.length && Math.random() * 100 < lagSpike) {
            lagFreeze = now + 150 + Math.floor(Math.random() * 350);
            lagSt.spk++;
            capLagFx = 1;
        }
        if (lagQ.length || now < lagFreeze) {
            const last = lagQ.length ? lagQ[lagQ.length - 1].d : 0;
            lagQ.push({d: Math.max(lagFreeze, last + 1), f: fn});
            lagKick();
            return;
        }
        fn(0);
    }

    const LAG_OPT = {
        p: [[0, 'Выкл'], [1, 'Случайный'], [50, '50 мс'], [100, '100 мс'], [200, '200 мс']],
        s: [[0, 'Выкл'], [4, 'Редкие'], [12, 'Частые']],
        l: [[0, 'Выкл'], [3, '3%'], [8, '8%'], [15, '15%']]
    };

    function lagChips(k, cur) {
        return '<div class="lgChips">' + LAG_OPT[k].map(function(o) {
            return '<button type="button" class="lgChip' + (o[0] === cur ? ' on' : '') + '" data-lg="' + k + ':' + o[0] + '">' + o[1] + '</button>';
        }).join('') + '</div>';
    }

    function lagRender() {
        const m = gid('cfLag');
        if (!m) return;
        const sc0 = m.querySelector('.cfsBox');
        const scTop = sc0 ? sc0.scrollTop : 0;
        let h = '<div class="cfsHead"><h2>Настройка Lag</h2><button data-lg="close" type="button">✕</button></div>';
        h += '<div class="lgSec"><b>Пинг</b><small>Задержка между нажатием N / E и появлением капчи.</small>' + lagChips('p', lagPing) + '</div>';
        h += '<div class="lgSec"><b>Скачки пинга</b><small>Во время ввода цифры иногда зависают на 0.15–0.5 с и потом появляются разом.</small>' + lagChips('s', lagSpike) + '</div>';
        h += '<div class="lgSec"><b>Потеря нажатий</b><small>Нажатая цифра не доходит и не появляется, её надо ввести заново.</small>' + lagChips('l', lagLoss) + '</div>';
        h += '<button type="button" class="lgReset" data-lg="reset">Выключить весь Lag</button>';
        h += '<div class="lgNote">Работает в режимах N/E и PayDay. Капчи, в которых сработали скачки или потеря нажатий, не идут в рекорды, статистику, слабые цифры и челлендж дня. Пинг на статистику не влияет.</div>';
        m.innerHTML = '<div class="cfsBox">' + h + '</div>';
        const nb = m.querySelector('.cfsBox');
        if (nb) nb.scrollTop = scTop;
    }

    function openLag() {
        if (captchaStatus) { typeChat('Закройте капчу, чтобы настроить Lag'); return; }
        let m = gid('cfLag');
        if (!m) {
            m = document.createElement('div');
            m.id = 'cfLag';
            document.body.appendChild(m);
            m.addEventListener('click', function(e) {
                const b = e.target.closest('[data-lg]');
                if (!b) { if (e.target === m) closeLag(); return; }
                const v = b.getAttribute('data-lg');
                if (v === 'close') { closeLag(); return; }
                if (v === 'reset') { lagPing = lagSpike = lagLoss = 0; }
                else {
                    const k = v.split(':')[0], n = parseInt(v.split(':')[1], 10);
                    if (k === 'p') lagPing = n; else if (k === 's') lagSpike = n; else if (k === 'l') lagLoss = n;
                }
                lagSync();
                lagRender();
                typeChat('[Lag] ' + lagDesc());
            });
        }
        lagRender();
        m.classList.add('open');
        statsOpen = 3;
    }

    function closeLag() {
        const m = gid('cfLag');
        if (m) m.classList.remove('open');
        statsOpen = 0;
    }

    function lagCmd(arg) {
        if (!arg) { openLag(); return; }
        if (arg === 'off') { lagPing = lagSpike = lagLoss = 0; }
        else if (arg === 'random') { lagPing = 1; }
        else if (arg === '50' || arg === '100' || arg === '200') { lagPing = parseInt(arg, 10); }
        else { typeChat('[Lag] Команды: /lag (настройки), /lag off, /lag random, /lag 50, /lag 100, /lag 200'); return; }
        lagSync();
        typeChat('[Lag] ' + lagDesc());
    }

    function captchaLag() {
        openLag();
    }

    function captchaLagged() {
        if (captchaLagStatus && lagPing) {
            if (!captchaLagWaiting) {
                captchaOpenDelay = lagDelay();
                setTimeout(captchaOpen, captchaOpenDelay);
                captchaLagWaiting = 1
            }
        } else {
            captchaOpen()
        }
    }

    const DIST_GAP = [null, [1500, 2800], [750, 1500], [300, 800]];
    const DIST_LBL = ['выкл', 'редко', 'средне', 'часто'];

    function distNum(len) {
        let s = '';
        for (let i = 0; i < len; i++) s += Math.floor(Math.random() * 10);
        return s;
    }

    function distDecoy() {
        const c = String(morgen).split('');
        const pos = c.map(function(_, i) { return i; });
        for (let i = pos.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1)), x = pos[i];
            pos[i] = pos[j]; pos[j] = x;
        }
        const k = Math.min(c.length, 1 + Math.floor(Math.random() * 2));
        for (let i = 0; i < k; i++) {
            const p = pos[i];
            c[p] = String((parseInt(c[p], 10) + 1 + Math.floor(Math.random() * 9)) % 10);
        }
        return c.join('');
    }

    function distLen() { return firstSymbolTrainingStatus ? 5 : String(morgen).length; }

    const DIST_TPL = [
        function() { return distNum(distLen()); },
        function() { return distDecoy(); },
        function() { return distDecoy(); },
        function() { return 'Капча ' + distDecoy() + ', ввёл?'; },
        function() { return 'Код из смс: ' + distNum(distLen()); },
        function() { return 'Продам дом №' + getRandomInt(1, 1025) + ', класс ' + getRandomInt(1, 6) + ', цена ' + distNum(4) + '00'; },
        function() { return 'Кто ловит дом ' + getRandomInt(1, 1025) + '? Пишите в лс'; },
        function() { return 'Куплю бизнес ' + getRandomInt(1, 150) + ' срочно, дорого'; },
        function() { return 'Скинь на ' + distNum(6) + ', вечером отдам'; },
        function() { return 'ID ' + getRandomInt(1, 1001) + ', верни машину'; },
        function() { return 'Ставлю ' + distNum(5) + ' на дом ' + getRandomInt(1, 1025); }
    ];

    function distFeedAdd(text) {
        if (!document.body.classList.contains('mob')) return;
        let f = gid('distFeed');
        if (!f) { f = document.createElement('div'); f.id = 'distFeed'; document.body.appendChild(f); }
        f.textContent = text;
        f.style.display = 'block';
    }

    function distFeedClear() {
        const f = gid('distFeed');
        if (f) { f.textContent = ''; f.style.display = 'none'; }
    }

    function distStep() {
        distTimer = null;
        if (!distLvl || !captchaStatus) return;
        const name = CHAT_NAMES[getRandomInt(0, CHAT_NAMES.length)], id = getRandomInt(1, 1001);
        const text = name + '[' + id + '] говорит: ' + DIST_TPL[getRandomInt(0, DIST_TPL.length)]();
        capDist = 1;
        typeChat(text);
        distFeedAdd(text);
        const g = DIST_GAP[distLvl];
        distTimer = setTimeout(distStep, g[0] + Math.random() * (g[1] - g[0]));
    }

    function distStart() {
        clearTimeout(distTimer);
        distTimer = null;
        capDist = 0;
        if (!distLvl) return;
        document.body.classList.add('dist-on');
        distTimer = setTimeout(distStep, 250 + Math.random() * 450);
    }

    function distStop() {
        clearTimeout(distTimer);
        distTimer = null;
        document.body.classList.remove('dist-on');
        distFeedClear();
    }

    function capFx() { return capLagFx || capDist || !!onl; }

    function distBtn() {
        const b = gid('distractMode');
        if (!b) return;
        b.classList.toggle('btnSelected', !!distLvl);
        b.textContent = distLvl ? 'Спам: ' + DIST_LBL[distLvl] : 'Спам';
    }

    function distCycle() {
        distLvl = (distLvl + 1) % 4;
        cfSaveCfg();
        distBtn();
        typeChat('[Отвлечение] Спам в чате во время капчи: ' + DIST_LBL[distLvl] + (distLvl ? '. Такие капчи не идут в рекорды и статистику' : ''));
    }

    function chatText() {
        let chatValue = document.getElementById('chatInpt').value;
        if (chatValue.trim() === '') return;
        chatTyped.push(chatValue);
        if (chatValue[0] == '/') {
            let commandValid = 0;
            if (chatValue == '/time') {
                time();
                commandValid = 1
            };
            if (chatValue == '/help') {
                typeChat('');
                typeChat('/help - помощь по командам');
                typeChat('/buybiz - купить бизнес (То же самое как и N / E)');
                typeChat('/key - сбросить клавиши открытия капчи');
                typeChat('/record - рекорды');
                typeChat('/clear - очистить чат');
                typeChat('/zero - последняя цифра капчи 0 (AutoZero)');
				typeChat('/about - о создателе');
                typeChat('/theme - сменить тему оформления');
                typeChat('/style - стиль капчи Родина / Аризона');
                typeChat('/stop - выйти из режима Fast / PayDay / Реакция / Выживание / Спринт');
                typeChat('/stats - подробная статистика');
                typeChat('/daily - челлендж дня');
                typeChat('/weak - слабые цифры (вкл/выкл)');
                typeChat('/blind - слепой режим (1.0 / 0.5 / 0.3 с / выкл)');
                typeChat('/lag - настройка лага (пинг, скачки, потеря нажатий)');
                typeChat('/bots 1-4 - количество ботов в PayDay');
                typeChat('/spam - спам с цифрами в чате во время капчи (выкл / редко / средне / часто)');
                typeChat('/react - режим Реакция');
                typeChat('/alarm - режим Ложные тревоги');
                typeChat('/survival - режим Выживание');
                typeChat('/sprint - режим Спринт (60 секунд)');
                typeChat('');
                commandValid = 1
            };
            if (chatValue == '/clear') {
                document.getElementById('chatLog').innerHTML = '';
                commandValid = 1
            };
            if (chatValue == '/zero') {
                autoZero();
                commandValid = 1
            };
            if (chatValue == '/about') {
                typeChat('Автор: Luffich ');
                commandValid = 1
            };
            if (chatValue == '/record') {
                const arr = firstSymbolTrainingStatus ? recFirst : recNormal;
                if (arr.length > 0) {
                    typeChat('Рекорды (' + (firstSymbolTrainingStatus ? '1-й символ' : 'обычная капча') + '):');
                    for (let i = 0; i < arr.length; i++) {
                        typeChat((i + 1) + ") " + arr[i] + "s")
                    }
                } else {
                    typeChat("Рекордов ещё нету!")
                }
                commandValid = 1
            };
            if (chatValue == '/style') {
                toggleStyle();
                commandValid = 1
            };
            if (chatValue == '/stats') {
                openStats();
                commandValid = 1
            };
            if (chatValue == '/daily') {
                openDaily();
                commandValid = 1
            };
            if (chatValue == '/blind') {
                blindCycle();
                commandValid = 1
            };
            if (chatValue == '/lag' || chatValue.indexOf('/lag ') === 0) {
                lagCmd(chatValue.substring(4).trim());
                commandValid = 1
            };
            if (chatValue == '/bots' || chatValue.indexOf('/bots ') === 0) {
                const bn = parseInt(chatValue.substring(5).trim(), 10);
                if (bn >= 1 && bn <= 4) setBotCount(bn); else typeChat('[Боты] Использование: /bots 1-4 (сейчас: ' + botCount + ')');
                commandValid = 1
            };
            if (chatValue == '/spam') {
                distCycle();
                commandValid = 1
            };
            if (chatValue == '/weak') {
                weakToggle();
                commandValid = 1
            };
            if (chatValue == '/react') {
                modeR();
                commandValid = 1
            };
            if (chatValue == '/alarm') {
                modeA();
                commandValid = 1
            };
            if (chatValue == '/survival') {
                modeS();
                commandValid = 1
            };
            if (chatValue == '/sprint') {
                modeT();
                commandValid = 1
            };
            if (chatValue == '/stop') {
                if (mode) stopP(); else typeChat('Сейчас и так включён обычный режим N / E');
                commandValid = 1
            };
            if (chatValue == '/theme') {
                switchTheme();
                commandValid = 1
            };
            if (chatValue == '/payday low') {
                setPaydayMode('low');
                commandValid = 1;
            };
            if (chatValue == '/payday medium') {
                setPaydayMode('medium');
                commandValid = 1;
            };
            if (chatValue == '/payday hard') {
                setPaydayMode('hard');
                commandValid = 1;
            };
            if (chatValue == '/payday normal') {
                setPaydayMode('normal');
                commandValid = 1;
            };
            if (chatValue == '/key') {
                typeChat('Клавиши капчи были сброшены, открыть капчу можно нажатием E или N');
                openCaptchaKeyOne = 115;
                commandValid = 1
            };
            if (chatValue == '/buybiz') {
                if (mode == 0) {
                    captchaLagged()
                };
                if (mode == 1) {
                    if (paydayStatus) {
                        captchaLagged()
                    };
                    if (!paydayStatus) {
                        typeChat('Сначала активируйте режим нажатием N')
                    }
                } else {
                    if (mode != 0) typeChat('Данная команда доступна исключительно в режиме N');
                };
                commandValid = 1
            };
            if (commandValid == 0) {
                typeChat('[Ошибка] Неизвестная команда! Введите /help для просмотра доступных команд.')
            }
        } else {
            if (!zaprosFCaptchi) {
                const names = CHAT_NAMES;
                let nameC = names[Math.floor(Math.random() * names.length)];
                let idChat = Math.floor(Math.random() * (1001 - 1) + 1);
                typeChat(nameC + '[' + idChat + '] говорит: ' + chatValue)
            }
        }
        document.getElementById('chatInpt').value = '';
    }

    function chatOpen() {
        chatStatus = 1;
        document.getElementById('chatHint').style.display = 'none';
        document.getElementById('chatInpt').style.display = 'block';
        document.getElementById('chatInpt').disabled = false;
        document.getElementById('chatInpt').focus();
    }

    function chatClose() {
        document.getElementById('chatHint').style.display = '';
        document.getElementById('chatInpt').style.display = 'none';
        document.getElementById('chatInpt').value = '';
        document.getElementById('chatInpt').disabled = true;
        chatStatus = 0;
        lastValue = 0;
        chatSteps = null;
    }

    const sayL = function(t) { return function(p) { return p.n + '[' + p.id + '] говорит: ' + t; }; };
    const vipL = function(t) { return function(p) { return '[VIP] ' + p.n + ' [' + p.id + ']: ' + t; }; };
    const adsL = function(t, pre) { return function(p) { return 'Объявление: ' + t + ' ' + (pre || '') + p.n + ' [' + p.id + ']'; }; };
    const admL = function(f) { return function(p) { return 'Администратор ' + p.a + ' [' + p.aid + '] ' + f(p); }; };
    const banL = function(len, why) { return admL(function(p) { return 'забанил игрока ' + p.n + '[' + p.id + '] ' + len + '. Причина: ' + why; }); };
    const muteL = function(len, why) { return admL(function(p) { return 'заблокировал чат игроку ' + p.n + '[' + p.id + '] на ' + len + '. Причина: ' + why; }); };
    const kickL = function(why) { return admL(function(p) { return 'кикнул игрока ' + p.n + '[' + p.id + ']. Причина: ' + why; }); };
    const jailL = function(len, why) { return admL(function(p) { return 'посадил игрока ' + p.n + '[' + p.id + '] в деморган на ' + len + '. Причина: ' + why; }); };
    const warnL = function(k, why) { return admL(function(p) { return 'выдал предупреждение игроку ' + p.n + '[' + p.id + ']' + (k ? ' (' + k + ')' : '') + '. Причина: ' + why; }); };

    const CHAT_LINES = [
        banL('на 998 дней', 'ЧСП 13-GG'),
        adsL('Куплю дом. Звоните 884-88-88.', 'Отправил: '),
        vipL('Куплю Brabus Rocket GTS с полным тюнингом'),
        vipL('Продам дом №2861 25ккк'),
        vipL('Продам дом в Бусаево тел 7777777'),
        sayL('Дайте денег'),
        sayL('Дайте денег бедному'),
        sayL('дайте на пропитание'),
        sayL('Оставьте бездомному дедульке немного денег и вам вернется в 10 раз больше'),
        sayL('Какой дом слетел в тот пд?'),
        sayL('какой бизак слетел то?'),
        sayL('АЛО ЧТО ЗА МИСЫ'),
        sayL('ХУЕСОС С АХК'),
        sayL('Кто лох + в чат'),
        vipL('Продам девственность. Звоните'),
        vipL('Куплю дом в Ривере. Бюджет: 500.000.000'),
        vipL('Ищу девушку для с/о. О себе: большой хуй'),
        vipL('Продам м/ц марки Yamaha R1. Цена договорная'),
        sayL('я ебал твой рот бубуубуб'),
        banL('на 30 дней', 'Оскорбление администрации'),
        banL('на 7 дней', 'Масс DM (DeathMatch)'),
        warnL('', 'Нецензурная лексика'),
        vipL('Куплю аккаунт с 100 лвл. Бюджет 1к руб'),
        vipL('Продам девушку в рабство. Работает, не грубит'),
        sayL('А можно мне админку? Я хорошо себя буду вести'),
        sayL('Ребята, кто видел мой самолет? Припарковал и пропал'),
        sayL('Продам гараж с трупом. Цена: 500к. Не спрашивайте чей'),
        vipL('Ищу работу киллером. Опыт: GTA SA MP'),
        sayL('Админы спят? Можно немного почитерить?'),
        vipL('Куплю паспорт гражданина РФ. Цена до 100к'),
        sayL('Кто подвезет до больницы? Пулю в жопе носить неудобно'),
        adsL('Сниму квартиру без соседей и вопросов.'),
        sayL('Продам историю болезней. Коллекционный экземпляр'),
        vipL('Ищу свидетелей ДТП на проспекте Ленина. Белая BMW'),
        sayL('А вы знали, что администраторы - это миф?'),
        admL(function(p) { return 'выдал 100.000.000$ игроку ' + p.n + '[' + p.id + '] за помощь проекту'; }),
        sayL('Кто-нибудь, заберите моего кота! Он опять на стриме'),
        vipL('Продам душу дьяволу. Предложения в лс'),
        sayL('Нашел чемодан с деньгами. Ищу владельца по приметам: 5кг кокаина внутри'),
        vipL('Куплю права категории "вертолет". Наличными'),
        sayL('А можно я буду играть за полицию? Я уже форму купил'),
        adsL('Услуги экзорциста. Изгоняю демонов, админов и прочую нечисть.'),
        sayL('Продам секрет бессмертия. Цена: ваша душа'),
        vipL('Ищу попутчика до Арзамаса. Срочно!'),
        sayL('Кто-нибудь, вызовите скорую! У меня икота уже 3 дня'),
        banL('навсегда', 'Слишком умный'),
        vipL('Продам историю о том, как я встретил вашу маму'),
        sayL('А вы не знаете, как убрать труп из багажника? Друг спрашивает'),
        vipL('Куплю алиби на вчерашний вечер. Цена договорная'),

        banL('на 999 дней', 'Заебал писать "дай админку" в личку'),
        banL('навсегда', 'Ты кто такой, блять, вообще?'),
        banL('на 30 дней', 'Пиздел в репорт как не в себя'),
        banL('на 365 дней', 'Кривая капча - кривые руки, кривой аккаунт'),
        banL('навсегда', 'Просто потому что я админ, и хули ты мне сделаешь?'),
        banL('на 15 дней', 'Ловил дом через ахк, нахуй ты так делаешь'),
        banL('на 100 дней', 'Три раза ошибся в капче, криворукое ты чудо'),
        banL('на 7 дней', 'Назвал админа хуесосом (админ обиделся и пошёл плакать)'),
        banL('на 3 дня', 'Слишком быстро вводишь капчу, ты не человек, ёбаный бот'),
        banL('навсегда', 'Мамка твоя в курсе, чем ты тут занимаешься?'),
        banL('на 60 дней', 'Продавал дома, которых нет. Ты что, блять, Мавроди?'),
        banL('на 20 дней', 'Спамил "кто лох + в чат". Лох это ты'),
        banL('на 1000 дней', 'Проиграл тебе в ловле и не смог этого пережить'),
        banL('на 2 дня', 'Громко дышал в войсе, заебал'),
        muteL('120 минут', 'Заткнись нахуй, голова болит'),
        muteL('30 минут', 'Флуд. Ты строчишь в чат как из пулемёта, блять'),
        muteL('60 минут', 'Капс. НЕ ОРИ, ЕБАНА'),
        muteL('15 минут', 'Попрошайничество. Иди работай, нищеброд'),
        muteL('300 минут', 'Слишком много умничаешь, ёпта'),
        muteL('45 минут', 'Мат в чате. Нам-то можно, а тебе нет'),
        muteL('10 минут', 'Рофлил над админом. Админ рофл не оценил'),
        muteL('90 минут', 'Орал про ловлю, а сам ни одного дома не поймал'),
        muteL('666 минут', 'Твои шутки - пиздец, ни одной смешной'),
        kickL('АФК посреди дороги, ты всем мешаешь, пень'),
        kickL('Лагаешь так, что у сервера уши вянут'),
        kickL('Ловишь дом как улитка в говне, освободи слот'),
        kickL('Потому что мне скучно, ебать'),
        kickL('Угнал мой Brabus и даже спасибо не сказал'),
        jailL('60 минут', 'Чит на капчу? Да ты охуел'),
        jailL('120 минут', 'Масс-ДМ в Бусаево, дебил'),
        jailL('30 минут', 'Продал один дом дважды одному и тому же лоху'),
        jailL('999 минут', 'Сиди и думай о своём поведении, долбоёб'),
        warnL('2/3', 'Сказал, что Cap_Helper лучше админа (это правда, но нельзя)'),
        warnL('1/3', 'Хуёво ловишь дома, позоришь CapFight'),
        warnL('3/3', 'Нецензурная лексика в адрес моей мамы'),
        warnL('2/3', 'Написал "ебать" 15 раз подряд. Хватит, и так всё понятно'),
        admL(function(p) { return 'разбанил игрока ' + p.n + '[' + p.id + ']. Причина: Скинул мне на пиво'; }),
        admL(function(p) { return 'повысил игрока ' + p.n + '[' + p.id + '] до Главного администратора. Причина: ошибся в команде, но хуй с ним, пусть будет'; }),
        function(p) { return 'Античит: игрок ' + p.n + '[' + p.id + '] кикнут. Причина: ввод капчи за 0.001s, ты что, блять, робот?'; },
        sayL('Меня забанили за просто так, ебать я в шоке'),
        sayL('Админ, ты охуел? Верни мой дом'),
        sayL('Бля, кто опять ловит через хелпер?'),
        sayL('Админ, у меня бан по ошибке, я вообще святой'),
        vipL('Куплю бан-лист этого сервера. Хочу почитать, интересно же'),
        vipL('Продам разбан. Недорого, админ мой кореш')
    ];

    function chatStr() {
        const p = {n: CHAT_NAMES[getRandomInt(0, CHAT_NAMES.length)], a: CHAT_NAMES[getRandomInt(0, CHAT_NAMES.length)], id: getRandomInt(1, 1001), aid: getRandomInt(1, 1001)};
        typeChat(CHAT_LINES[getRandomInt(0, CHAT_LINES.length)](p));
        if (chatGenerator == 1) {
            setTimeout(chatStr, Math.floor(Math.random() * (4000 - 1500) + 1500))
        }
    }

    function chatGen() {
        if (!chatGenerator) {
            typeChat('Генератор строк чата включен');
            chatGenerator = 1;
            document.getElementById('chatGen').classList.add('btnSelected');
            chatStr()
        } else {
            typeChat('Генератор строк чата выключен');
            chatGenerator = 0;
            document.getElementById('chatGen').classList.remove('btnSelected')
        }
    }

    function time() {
        let timePlayed = Math.floor(Math.random() * (60 - 1) + 1);
        let date = new Date();
        let dHours = date.getHours();
        let dMin = date.getMinutes();
        let dDate = date.getDate();
        let dMonth = date.getMonth();
        let months = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
        document.getElementsByClassName('month')[0].innerHTML = dDate + ' ' + months[dMonth];
        document.getElementsByClassName('hours')[0].innerHTML = dHours + ':' + (dMin < 10 ? '0' + dMin : dMin);
        document.getElementsByClassName('playedGreen')[0].innerHTML = timePlayed + ' min';
        document.getElementsByClassName('time')[0].style.display = 'block';
        setTimeout(() => {
            document.getElementsByClassName('time')[0].style.display = 'none';
        }, 5000)
    }

    function setPaydayMode(mode) {
        if (mode !== 'normal' && mode !== 'custom' && botReactionTimes[mode]) { botReactionTimes.custom = botReactionTimes[mode]; mode = 'custom'; }
        paydayMode = mode;
        cfSaveCfg();
        pdSync();
        let modeText = '';
        switch (mode) {
            case 'low':
                modeText = 'Low (бот: 2.0s)';
                break;
            case 'medium':
                modeText = 'Medium (бот: 1.0s)';
                break;
            case 'hard':
                modeText = 'Hard (бот: 0.7s)';
                break;
            case 'custom':
                modeText = 'Бот ' + botReactionTimes.custom.toFixed(2) + 's (' + botLabel(botReactionTimes.custom) + ')';
                break;
            default:
                modeText = 'Без бота';
                break;
        }
        typeChat(`Режим Payday установлен: ${modeText}`);
    }

    function botCancel() {
        botBarHide();
        if (botTimer) {
            clearTimeout(botTimer);
            botTimer = null;
        }
    }

    function botTake(t, who) {
        botTimer = null;
        if (!paydayStatus) return;
        if (who) typeChat(`[Боты] ${who} забрал дом за ${t.toFixed(2)}s!`);
        else typeChat(`Cap_Fight ахах выебал тебя за ${t.toFixed(2)}s! ебать ты медленный!`);
        if (captchaStatus) {
            captchaClose(0);
        } else {
            paydayOff();
            if (!stopStatus && !paydayDo) paydayGo();
        }
    }

    function botRoll() {
        const pool = CHAT_NAMES.filter(function(n) { return n !== 'Cap_Fight'; });
        for (let i = pool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1)), x = pool[i];
            pool[i] = pool[j]; pool[j] = x;
        }
        botProf = [];
        for (let i = 0; i < botCount; i++) {
            botProf.push(i === 0 ? {name: 'Cap_Fight', k: 1, j: 0.15} : {name: pool[i - 1], k: 0.92 + Math.random() * 0.2, j: 0.15 + Math.random() * 0.2});
        }
    }

    function setBotCount(n) {
        botCount = Math.max(1, Math.min(4, n | 0));
        botRoll();
        if (paydayMode === 'normal') paydayMode = 'custom';
        cfSaveCfg();
        pdSync();
        if (botCount > 1) typeChat('[Боты] Ботов: ' + botCount + ' (' + botProf.map(function(p) { return p.name; }).join(', ') + '). Слайдер задаёт скорость Cap_Fight, остальные быстрее или медленнее него, у каждого свой разброс');
        else typeChat('[Боты] Один бот Cap_Fight');
    }

    function botMsgStart() {
        if (!botWho) return `Cap_Fight щас разьебет тебя капчей! У вас есть ${botCurrent.toFixed(2)}s!`;
        return '[Боты] ' + botList.map(function(x) { return x.name + ' ' + x.t.toFixed(2) + 's'; }).join(', ') + '. Быстрейший успеет за ' + botCurrent.toFixed(2) + 's!';
    }

    function botAttemptCapture() {
        botCancel();
        if (paydayMode === 'normal') return;
        botAttempts++;
        const base = botReactionTimes[paydayMode];
        if (botCount <= 1) {
            botWho = '';
            botList = [];
            botCurrent = Math.max(0.3, base + (Math.random() - 0.5) * 0.1);
        } else {
            if (botProf.length !== botCount) botRoll();
            let best = null;
            botList = [];
            botProf.forEach(function(p) {
                const t = Math.max(0.3, base * p.k + (Math.random() * 2 - 1) * p.j);
                botList.push({name: p.name, t: t});
                if (!best || t < best.t) best = {name: p.name, t: t};
            });
            botWho = best.name;
            botCurrent = best.t;
        }
        const t = botCurrent, who = botWho;
        botTimer = setTimeout(function() { botTake(t, who); }, t * 1000);
        botBarStart(t, who || '');
    }

    function togglePaydayModes() {
        var dropdown = document.getElementById('paydayModeDropdown');
        if (dropdown.style.display === 'none') {
            dropdown.style.display = 'block';
        } else {
            dropdown.style.display = 'none';
        }
    }

    document.addEventListener('click', function(event) {
        var dropdown = document.getElementById('paydayModeDropdown');
        var toggleBtn = document.getElementById('paydayModeToggle');
        var container = document.getElementById('paydayModeContainer');

        if (dropdown && dropdown.style.display === 'block' &&
            event.target !== toggleBtn &&
            !toggleBtn.contains(event.target) &&
            event.target !== dropdown &&
            !dropdown.contains(event.target) &&
            event.target !== container &&
            !container.contains(event.target)) {
            dropdown.style.display = 'none';
        }
    });

    function payday() {
        typeChat('');
        typeChat('________Банковский чек________');
        typeChat('');
        typeChat('Депозит в банке: 666 руб.');
        typeChat('На банковском счету: 555.555 руб.');
        typeChat('Ваш игровой уровень: 66, очков опыта 77/111 (+5)');
        typeChat('Всего донат-очков: 66.666 (+26)');
        typeChat('______________________________');
        typeChat('');

        let numberRand = Math.floor(Math.random() * (1025 - 1) + 1);
        let classRand = Math.floor(Math.random() * (6 - 1) + 1);

        const names = CHAT_NAMES;
        let name = names[Math.floor(Math.random() * names.length)];

        paydayAutoStatus = 0;
        reactionTimer = Date.now();

        paydayStatus = 1;
        paydayHelp = 0;
        document.getElementById('homeNotGos').style.display = 'none';
        document.getElementById('owner').innerHTML = name;
        document.getElementById('number').innerHTML = numberRand;
        document.getElementById('class').innerHTML = classRand;
        document.getElementById('numberG').innerHTML = numberRand;
        document.getElementById('classG').innerHTML = classRand;
        document.getElementById('homeGos').style.display = 'block';
        document.getElementById('payday').style.display = 'block';
        document.getElementsByClassName('time')[0].style.display = 'none';

        if (paydayMode !== 'normal') {
            botAttemptCapture();
            typeChat(botMsgStart());
        }
        setTimeout(() => {
            document.getElementById('payday').style.display = 'none';
        }, 4000)
    }

    function paydayGo() {
        if (mode) {
            if (!paydayDone) {
                paydayDo = 0;
                paydayHelp = 1;

                let zaderjka = Math.floor(Math.random() * (2500 - 900) + 900);
                setTimeout(payday, zaderjka);

                nStatus = 1;
                modeChange = 1;
                againPayday = 1;
                paydayDone = 1
            }
        }
    }

    function paydayOff() {
        botCancel();
        paydayDone = 0;
        paydayStatus = 0;
        nStatus = 0;
        pressedN = 0;
        document.getElementById('homeNotGos').style.display = 'block';
        document.getElementById('homeGos').style.display = 'none';
        modeChange = 0;
        stopStatus = 0;
        paydayAutoStatus = 0;
        againPayday = 0;
    }

    function evT(ts) {
        const n = performance.now();
        if (ts && typeof ts === 'object') ts = ts.timeStamp;
        if (!ts || !isFinite(ts)) return n;
        if (ts > 1e11) ts = ts - Date.now() + n;
        return (ts <= n && n - ts < 5000) ? ts : n;
    }

    function capAnchor() {
        const t0 = performance.now();
        captchaTimer = firstSymbolTimer = t0;
        const tok = ++capTok;
        requestAnimationFrame(function() {
            requestAnimationFrame(function(ts) {
                if (tok !== capTok || !captchaStatus || firstSymbolStatus) return;
                const t = Math.min(ts, performance.now());
                if (t > t0 && t - t0 < 300) captchaTimer = firstSymbolTimer = t;
            });
        });
    }

    function firstTime(ts) {
        let getInput = document.getElementById('shlepacomeback').value;
        let inputLength = getInput.length;
        if (!firstSymbolStatus) {
            if (inputLength == 1) {
                if ((getInput > -1) && (getInput < 10)) {
                    firstSymbolStatus = 1;
                    firstSymbol = Math.max(0.001, parseFloat(((evT(ts) - firstSymbolTimer) / 1000).toFixed(3)))
                }
            }
        }
    }

    function stopP() {
        if (onl && !onl.leaving && window.CFB.onForceLeave) { window.CFB.onForceLeave(); return; }
        botCancel();
        if (mode == 1) {
            botProf = [];
            stopStatus = 1;
            paydayAutoStatus = 0;
            typeChat('Режим Payday остановлен');
            againPayday = 0;
            paydayDo = 1;
            if (chatGenerator) {
                chatGenerator = 0;
                document.getElementById('chatGen').classList.remove('btnSelected');
                typeChat('Генератор строк чата выключен');
            }

            document.getElementById('paydayModeContainer').style.display = 'none';

            document.getElementById('control').classList.remove('payday-mode');
            document.getElementById('modeF').style.display = 'inline-block';
            document.getElementById('autoZero').style.display = 'inline-block';
            document.getElementById('firstSymbolTrain').style.display = 'inline-block';
            document.getElementById('captchaLag').style.display = 'inline-block';
            document.body.classList.remove('payday-mode', 'fast-mode');

            if (autoZeroStatus) {
                document.getElementById('autoZero').classList.add('btnSelected');
            } else {
                document.getElementById('autoZero').classList.remove('btnSelected');
            }
            if (captchaLagStatus) {
                document.getElementById('captchaLag').classList.add('btnSelected');
            } else {
                document.getElementById('captchaLag').classList.remove('btnSelected');
            }

            if (isMobile) {
                document.getElementById('mobileStopBtn').style.display = 'none';
            }

            paydayOff();
            if (captchaStatus) {
                captchaClose(0);
            }
            document.getElementById('houseSale').style.display = 'none';
            modeN();
        };

        if (mode == 2) {
            if (modeFcaptchaRequired) {
                modeFcaptchaRequired = 0;
                typeChat('Цикл остановлен');
                captchaClose(0);
            }

            if (isMobile) {
                document.getElementById('mobileStopBtn').style.display = 'none';
            }

            modeN();
        }

        if (firstSymbolTrainingStatus) {
            firstSymbolTrainingStatus = 0;
            document.getElementById('firstSymbolTrain').classList.remove('btnSelected');
            typeChat('Тренировка первого символа выключена');
            updateStatisticsDisplay();
        }

        if (mode == 4) {
            svStop();
            if (captchaStatus) captchaClose(0);
        }
        if (mode == 5) {
            spStop();
            if (captchaStatus) captchaClose(0);
        }
        if (mode == 3 || mode == 4 || mode == 5) modeN();

        document.getElementById('modeP').classList.remove('btnSelected');
        document.getElementById('modeF').classList.remove('btnSelected');
        mode = 0;
        modeChange = 0;
    }

    function getRandomInt(min, max) {
        return Math.floor(Math.random() * (max - min)) + min;
    }

    const gid = function(i) { return document.getElementById(i); };
    function ldJ(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
    function svJ(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    function dgOne() { return {sh: new Array(10).fill(0), er: new Array(10).fill(0), ps: new Array(5).fill(0), pe: new Array(5).fill(0)}; }
    function dgOk(o) { return o && o.sh && o.sh.length === 10 && o.er && o.er.length === 10 && o.ps && o.ps.length === 5 && o.pe && o.pe.length === 5; }
    function freshDg() { return {r: dgOne(), a: dgOne(), o: dgOne()}; }
    function dgCur() { return dg[captchaStyle === 'rodina' ? 'r' : 'a']; }
    function dgView() {
        if (statsF.st === 'r' || statsF.st === 'a') return dg[statsF.st];
        const t = dgOne();
        ['r', 'a', 'o'].forEach(function(k) {
            ['sh', 'er', 'ps', 'pe'].forEach(function(f) { dg[k][f].forEach(function(v, i) { t[f][i] += v; }); });
        });
        return t;
    }
    function kbEff() { return (isMobile && innerWidth > innerHeight) ? 'pad' : kbMode; }
    function kbTag() { return isMobile ? (kbEff() === 'sys' ? 's' : 'p') : 'k'; }
    const KBN = {k: 'ПК', p: 'Экранная', s: 'Системная'};
    function freshRx() { return {a: [], fs: 0, best: -1}; }

    const HIST_MAX = 2000;
    const sessionId = Date.now();
    let hist = ldJ('cf_hist', []);
    if (!Array.isArray(hist)) hist = [];
    if (hist.length > HIST_MAX) hist = hist.slice(-HIST_MAX);
    let dg = ldJ('cf_dg', null);
    if (dgOk(dg)) { const old = dg; dg = freshDg(); dg.o = old; }
    else if (!dg || !dgOk(dg.r) || !dgOk(dg.a) || !dgOk(dg.o)) dg = freshDg();
    let rx = ldJ('cf_rx', null);
    if (!rx || !Array.isArray(rx.a)) rx = freshRx();
    let weakStatus = 0;
    let statsOpen = 0;
    let rxState = 0, rxTimer = null, rxT = 0;
    function freshFa() { return {a: [], f: 0, m: 0, best: -1, bs: 0}; }
    let fa = ldJ('cf_fa', null);
    if (!fa || !Array.isArray(fa.a)) fa = freshFa();
    let rxVar = 0, faTarget = 0, faLast = 0, faTimers = [], faS = {st: 0, f: 0, m: 0};
    let statsF = {st: '', m: -1, b: 0, k: ''};
    function histFilt(h) { return !h.f && (!h.b === !statsF.b) && (!statsF.st || h.st === statsF.st) && (!statsF.k || h.k === statsF.k) && (statsF.m < 0 || h.m === statsF.m); }

    let blindSec = 0, capBlind = 0, blindTok = 0, blindTimer = null;
    let lagPing = 0, lagSpike = 0, lagLoss = 0;
    let distLvl = 0, distTimer = null, capDist = 0;
    let capLagFx = 0, lagSt = {lost: 0, spk: 0}, lagQ = [], lagQT = null, lagFreeze = 0, lagShown = '';
    const cfCfg = ldJ('cf_cfg', {}) || {};
    if (cfCfg.az) autoZeroStatus = 1;
    if ([1, 50, 100, 200].indexOf(cfCfg.lp) > -1) lagPing = cfCfg.lp; else if (cfCfg.lp === undefined && cfCfg.lag) lagPing = 1;
    if (cfCfg.ls === 4 || cfCfg.ls === 12) lagSpike = cfCfg.ls;
    if (cfCfg.dl === 1 || cfCfg.dl === 2 || cfCfg.dl === 3) distLvl = cfCfg.dl;
    if (cfCfg.ll === 3 || cfCfg.ll === 8 || cfCfg.ll === 15) lagLoss = cfCfg.ll;
    captchaLagStatus = (lagPing || lagSpike || lagLoss) ? 1 : 0;
    if (cfCfg.weak) weakStatus = 1;
    if (cfCfg.bl === 1 || cfCfg.bl === 0.5 || cfCfg.bl === 0.3) blindSec = cfCfg.bl;
    botReactionTimes.custom = 1.0;
    if (cfCfg.bs >= 0.3 && cfCfg.bs <= 3) botReactionTimes.custom = cfCfg.bs;
    if (cfCfg.bc >= 1 && cfCfg.bc <= 4) botCount = cfCfg.bc | 0;
    if (cfCfg.pm === 'normal' || cfCfg.pm === 'custom') paydayMode = cfCfg.pm;
    else if (botReactionTimes[cfCfg.pm]) { botReactionTimes.custom = botReactionTimes[cfCfg.pm]; paydayMode = 'custom'; }
    function cfSaveCfg() { svJ('cf_cfg', {az: autoZeroStatus, lag: captchaLagStatus, lp: lagPing, ls: lagSpike, ll: lagLoss, weak: weakStatus, bl: blindSec, pm: paydayMode, bs: botReactionTimes.custom, bc: botCount, dl: distLvl}); }
    function cfApplyCfg() {
        lagBtn();
        distBtn();
        if (weakStatus) gid('weakDigits').classList.add('btnSelected');
        blindBtn();
    }

    function cfRecord(ok, ms, exp, inp) {
        const fs = firstSymbolTrainingStatus ? 1 : 0;
        hist.push({t: Date.now(), s: sessionId, v: ok ? 1 : 0, ms: ms, f: fs, m: mode, st: captchaStyle === 'rodina' ? 'r' : 'a', b: capBlind, k: kbTag()});
        if (hist.length > HIST_MAX) hist = hist.slice(-HIST_MAX);
        svJ('cf_hist', hist);
        if (!fs && !capBlind) {
            for (let i = 0; i < exp.length; i++) {
                if (i >= inp.length) break;
                const d = parseInt(exp[i], 10);
                const b = dgCur();
                b.sh[d]++;
                b.ps[i]++;
                if (inp[i] !== exp[i]) { b.er[d]++; b.pe[i]++; }
            }
            svJ('cf_dg', dg);
            dEv('cap', {ok: !!ok, ms: ms});
        }
    }

    function dKey(d) { d = d || new Date(); return d.getFullYear() + '-' + (d.getMonth() < 9 ? '0' : '') + (d.getMonth() + 1) + '-' + (d.getDate() < 10 ? '0' : '') + d.getDate(); }
    function dPrev() { const d = new Date(); d.setDate(d.getDate() - 1); return dKey(d); }
    let dly = ldJ('cf_daily', null);
    let dst = ldJ('cf_dstreak', {last: '', n: 0, best: 0, total: 0});
    const D_NAME = {fast: 'Скоростной', peak: 'Рывок', streak: 'Без осечек', acc: 'Точность', sp: 'Спринт', sv: 'Выживание', rx: 'Реакция'};
    function dRng(seed) {
        let a = seed >>> 0;
        return function() {
            a = (a + 0x6D2B79F5) >>> 0;
            let t = a;
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }
    function d05(v) { return parseFloat((Math.round(v / 0.05) * 0.05).toFixed(2)); }
    function dBase() {
        const t = hist.filter(function(h) { return !h.f && !h.b && h.v && h.ms > 0; }).slice(-100).map(function(h) { return h.ms; }).sort(function(a, b) { return a - b; });
        if (t.length < 15) return 1.8;
        return Math.max(0.9, Math.min(4, pctl(t, 0.5)));
    }
    function dMake(id, m) {
        if (id === 'fast') return {id: id, n: 10, x: Math.max(0.6, d05(m * 0.95))};
        if (id === 'peak') return {id: id, n: 1, x: Math.max(0.5, d05(m * 0.6))};
        if (id === 'streak') return {id: id, n: 7, x: Math.max(0.8, d05(m * 1.4))};
        if (id === 'acc') return {id: id, n: 20, e: 2};
        if (id === 'sp') return {id: id, n: sp.best ? Math.max(8, Math.round(sp.best * 0.85)) : 12};
        if (id === 'sv') return {id: id, n: sv.best ? Math.max(4, Math.round(sv.best * 0.8)) : 6};
        const r = rx.a.slice(-30).sort(function(a, b) { return a - b; });
        return {id: 'rx', n: 5, x: r.length >= 5 ? Math.max(0.3, Math.min(0.7, d05(pctl(r, 0.5)))) : 0.45};
    }
    function dEnsure() {
        const k = dKey();
        if (dly && dly.d === k && dly.list && dly.list.length === 3) return;
        const dt = new Date();
        const r = dRng(dt.getFullYear() * 10000 + (dt.getMonth() + 1) * 100 + dt.getDate());
        const pool = [['fast', 'peak'], ['streak', 'acc'], ['sp', 'sv', 'rx']];
        const m = dBase();
        dly = {d: k, m: m, list: pool.map(function(g) { return dMake(g[Math.floor(r() * g.length)], m); }), pick: -1, st: 0, done: 0, p: {c: 0, b: 0, w: []}};
        svJ('cf_daily', dly);
    }
    function dDesc(c) {
        if (c.id === 'fast') return c.n + ' верных капч быстрее ' + c.x.toFixed(2) + ' с';
        if (c.id === 'peak') return 'Одна верная капча быстрее ' + c.x.toFixed(2) + ' с';
        if (c.id === 'streak') return c.n + ' верных подряд, каждая быстрее ' + c.x.toFixed(2) + ' с';
        if (c.id === 'acc') return 'Пройди ' + c.n + ' капч, ошибок не больше ' + c.e;
        if (c.id === 'sp') return 'Спринт: ' + c.n + ' верных за 60 секунд';
        if (c.id === 'sv') return 'Выживание: серия из ' + c.n + ' капч';
        return c.n + ' раундов реакции быстрее ' + c.x.toFixed(2) + ' с';
    }
    function dProg(c, p) {
        let cur = 0, txt = '';
        if (c.id === 'fast' || c.id === 'rx') { cur = p.c; txt = p.c + ' / ' + c.n; }
        else if (c.id === 'peak') { cur = p.c ? 1 : 0; txt = p.c ? 'готово' : (p.b ? 'лучшая сегодня: ' + p.b.toFixed(3) + 's' : 'пока нет'); }
        else if (c.id === 'streak') { cur = p.c; txt = p.c + ' / ' + c.n + ' · лучшая серия: ' + p.b; }
        else if (c.id === 'acc') { const er = p.w.length - p.w.reduce(function(a, b) { return a + b; }, 0); cur = p.w.length; txt = p.w.length + ' / ' + c.n + ' · ошибок в окне: ' + er; }
        else { cur = p.b; txt = 'лучший результат: ' + p.b + ' / ' + c.n; }
        return {pct: Math.max(0, Math.min(100, cur / c.n * 100)), txt: txt};
    }
    function dBtn() {
        const b = gid('dailyBtn');
        if (!b || !dly) return;
        let t = 'Челлендж дня';
        if (dly.done) t += ' ✓';
        else if (dly.pick >= 0) t = 'Челлендж: ' + dProg(dly.list[dly.pick], dly.p).txt.split(' · ')[0];
        b.textContent = t;
    }
    function dStreakNow() { return (dst.last === dKey() || dst.last === dPrev()) ? dst.n : 0; }
    function dEv(type, o) {
        dEnsure();
        if (dly.pick < 0 || dly.done) return;
        const c = dly.list[dly.pick], p = dly.p;
        const mine = (type === 'cap' && (c.id === 'fast' || c.id === 'peak' || c.id === 'streak' || c.id === 'acc')) || type === c.id;
        if (!mine) return;
        dly.st = 1;
        let ok = 0;
        if (c.id === 'fast') { if (o.ok && o.ms <= c.x) p.c++; ok = p.c >= c.n; }
        else if (c.id === 'peak') {
            if (o.ok && (!p.b || o.ms < p.b)) p.b = o.ms;
            if (o.ok && o.ms <= c.x) { p.c = 1; ok = 1; }
        }
        else if (c.id === 'streak') {
            if (o.ok && o.ms <= c.x) p.c++; else p.c = 0;
            if (p.c > p.b) p.b = p.c;
            ok = p.c >= c.n;
        }
        else if (c.id === 'acc') {
            p.w.push(o.ok ? 1 : 0);
            if (p.w.length > c.n) p.w.shift();
            if (p.w.length >= c.n && c.n - p.w.reduce(function(a, b) { return a + b; }, 0) <= c.e) ok = 1;
        }
        else if (c.id === 'rx') { if (o.ms <= c.x) p.c++; ok = p.c >= c.n; }
        else { if (o.n > p.b) p.b = o.n; ok = p.b >= c.n; }
        if (ok) {
            dly.done = 1;
            if (dst.last !== dly.d) {
                dst.n = dst.last === dPrev() ? dst.n + 1 : 1;
                dst.last = dly.d;
                dst.total++;
                if (dst.n > dst.best) dst.best = dst.n;
                svJ('cf_dstreak', dst);
            }
            typeChat('[Челлендж дня] Выполнено: ' + dDesc(c) + '. Серия дней: ' + dst.n);
        }
        svJ('cf_daily', dly);
        dBtn();
        if (statsOpen === 2) dRender();
    }
    function dRender() {
        dEnsure();
        const m = gid('cfDaily');
        if (!m) return;
        const sc0 = m.querySelector('.cfsBox');
        const scTop = sc0 ? sc0.scrollTop : 0;
        let h = '<div class="cfsHead"><h2>Челлендж дня</h2><button data-cfd="close" type="button">✕</button></div>';
        h += '<div class="cfdTop"><div><small>Серия дней</small><b>' + dStreakNow() + '</b></div><div><small>Рекорд серии</small><b>' + dst.best + '</b></div><div><small>Выполнено всего</small><b>' + dst.total + '</b></div></div>';
        dly.list.forEach(function(c, i) {
            const pk = dly.pick === i;
            h += '<div class="cfdCard' + (pk ? ' on' : '') + (pk && dly.done ? ' ok' : '') + (!pk && dly.st ? ' dim' : '') + '">';
            h += '<div class="cfdT"><b>' + D_NAME[c.id] + '</b>' + (pk && dly.done ? '<span class="good">выполнено ✓</span>' : pk ? '<span>выбрано</span>' : '') + '</div>';
            h += '<p>' + dDesc(c) + '</p>';
            if (pk) {
                const pr = dProg(c, dly.p);
                h += '<div class="cfdBar"><i style="width:' + pr.pct.toFixed(0) + '%"></i></div><small>' + pr.txt + '</small>';
            } else if (!dly.st && !dly.done) {
                h += '<button type="button" data-cfd="pick:' + i + '">' + (dly.pick >= 0 ? 'Выбрать вместо текущего' : 'Выбрать') + '</button>';
            }
            h += '</div>';
        });
        h += '<div class="cfdNote">Цели подобраны под твой уровень (медиана ' + dly.m.toFixed(2) + ' с) и меняются каждый день. Прогресс считается с момента выбора. После первой зачтённой попытки выбор менять нельзя. Тренировка 1-го символа не учитывается.</div>';
        m.innerHTML = '<div class="cfsBox">' + h + '</div>';
        const nb = m.querySelector('.cfsBox');
        if (nb) nb.scrollTop = scTop;
    }
    function openDaily() {
        if (captchaStatus) { typeChat('Закройте капчу, чтобы открыть челлендж дня'); return; }
        let m = gid('cfDaily');
        if (!m) {
            m = document.createElement('div');
            m.id = 'cfDaily';
            document.body.appendChild(m);
            m.addEventListener('click', function(e) {
                const pb = e.target.closest('[data-cfd^="pick:"]');
                if (pb) {
                    const i = parseInt(pb.getAttribute('data-cfd').split(':')[1], 10);
                    if (!dly.st && !dly.done && dly.list[i]) {
                        dly.pick = i;
                        dly.p = {c: 0, b: 0, w: []};
                        svJ('cf_daily', dly);
                        dBtn();
                        dRender();
                        typeChat('[Челлендж дня] Выбрано: ' + dDesc(dly.list[i]));
                    }
                    return;
                }
                if (e.target === m || e.target.closest('[data-cfd="close"]')) closeDaily();
            });
        }
        dRender();
        m.classList.add('open');
        statsOpen = 2;
    }
    function closeDaily() {
        const m = gid('cfDaily');
        if (m) m.classList.remove('open');
        statsOpen = 0;
    }

    function weakCaptcha() {
        const w = [], b = dgCur();
        for (let d = 0; d < 10; d++) w.push(1 + 8 * b.er[d] / (b.sh[d] + 3));
        let s = '';
        for (let i = 0; i < 5; i++) {
            const from = i ? 0 : 1;
            let tot = 0;
            for (let d = from; d < 10; d++) tot += w[d];
            let r = Math.random() * tot, pick = 9;
            for (let d = from; d < 10; d++) { r -= w[d]; if (r <= 0) { pick = d; break; } }
            s += pick;
        }
        return parseInt(s, 10);
    }

    function weakToggle() {
        weakStatus = weakStatus ? 0 : 1;
        cfSaveCfg();
        gid('weakDigits').classList.toggle('btnSelected', !!weakStatus);
        if (!weakStatus) { typeChat('Слабые цифры выключены'); return; }
        const list = [];
        const b = dgCur();
        for (let d = 0; d < 10; d++) if (b.sh[d] >= 5 && b.er[d] > 0) list.push({d: d, r: b.er[d] / b.sh[d]});
        list.sort(function(a, b) { return b.r - a.r; });
        const top = list.slice(0, 3).map(function(x) { return x.d + ' (' + Math.round(x.r * 100) + '%)'; }).join(', ');
        typeChat('Слабые цифры включены (' + (captchaStyle === 'rodina' ? 'Родина' : 'Аризона') + ') - чаще выпадают цифры, на которых ты ошибаешься' + (top ? ': ' + top : '. Пока мало данных по этому стилю, сыграй ещё обычных капч'));
    }

    function botLabel(v) { return v < 0.6 ? 'Бог' : v < 0.85 ? 'Hard' : v < 1.4 ? 'Medium' : 'Low'; }

    function pdSync() {
        const sl = gid('pdSlider');
        if (!sl) return;
        const v = botReactionTimes.custom, off = paydayMode === 'normal';
        sl.value = v;
        gid('pdVal').textContent = off ? 'Бот выключен' : (botCount > 1 ? 'Боты ×' + botCount + ', Cap_Fight: ' : 'Бот: ') + v.toFixed(2) + 's · ' + botLabel(v);
        document.querySelectorAll('#pdCnt .bcBtn').forEach(function(b) { b.classList.toggle('sel', parseInt(b.getAttribute('data-bc'), 10) === botCount); });
        gid('pdChips').classList.toggle('botoff', off);
    }

    function cfBuildBotUI(pdc) {
        pdc.innerHTML = '<div class="pdBox"><div class="pdRow"><span class="pdVal" id="pdVal"></span><button type="button" data-pm="normal" class="pdOff"><b>Без бота</b></button></div><input type="range" id="pdSlider" min="0.3" max="3" step="0.05"><div class="pdTicks"><span>быстрее</span><span>медленнее</span></div><div class="pdRow"><span class="pdVal">Ботов</span><div class="pdCnt" id="pdCnt"><button type="button" class="bcBtn" data-bc="1">1</button><button type="button" class="bcBtn" data-bc="2">2</button><button type="button" class="bcBtn" data-bc="3">3</button><button type="button" class="bcBtn" data-bc="4">4</button></div></div></div>';
        const sl = gid('pdSlider');
        sl.oninput = function() {
            botReactionTimes.custom = parseFloat(sl.value);
            paydayMode = 'custom';
            cfSaveCfg();
            pdSync();
        };
        sl.onchange = function() { typeChat((botCount > 1 ? '[Боты] Cap_Fight (база): ' : 'Бот Cap_Fight: ') + '' + botReactionTimes.custom.toFixed(2) + 's (' + botLabel(botReactionTimes.custom) + ')'); };
        pdSync();
    }

    let botBarRaf = 0;
    function botBarHide() {
        cancelAnimationFrame(botBarRaf);
        const b = gid('botBar');
        if (b) b.style.display = 'none';
    }
    function botBarStart(t, label) {
        const bar = gid('botBar');
        if (!bar) return;
        const fill = bar.querySelector('i');
        bar.style.display = 'flex';
        bar.querySelector('span').textContent = label || 'Cap_Fight';
        bar.classList.remove('hot');
        fill.style.animation = 'none';
        void fill.offsetWidth;
        fill.style.animation = 'botDrain ' + t + 's linear forwards';
        const end = performance.now() + t * 1000;
        cancelAnimationFrame(botBarRaf);
        const tick = function() {
            const left = Math.max(0, (end - performance.now()) / 1000);
            gid('botBarT').textContent = left.toFixed(2) + 's';
            bar.classList.toggle('hot', left < t * 0.3);
            if (left > 0) botBarRaf = requestAnimationFrame(tick);
        };
        tick();
    }

    function rxShow(txt, cls) {
        const b = gid('rxBox');
        b.textContent = txt;
        b.className = cls || '';
        b.style.display = txt ? 'block' : 'none';
    }

    function modeR() {
        if (mode === 3) { if (rxVar) rxSwitch(0); return; }
        if (modeChange || captchaStatus) { typeChat('Ошибка переключения режимов, закройте окно с капчей'); return; }
        if (chatGenerator) { typeChat('Выключите генератор строк чата'); return; }
        if (mode === 4) svStop();
        if (mode === 5) spStop();
        if (mode === 1 || mode === 2) stopP();
        mode = 3;
        ['modeN', 'modeP', 'modeF'].forEach(function(i) { gid(i).classList.remove('btnSelected'); });
        gid('modeR').classList.add('btnSelected');
        ['autoZero', 'firstSymbolTrain', 'captchaLag', 'weakDigits', 'blindMode', 'distractMode', 'chatGen'].forEach(function(i) { gid(i).style.display = 'none'; });
        gid('stopP').style.display = 'inline-block';
        gid('paydayModeContainer').style.display = 'none';
        gid('houseSale').style.display = 'block';
        gid('homeNotGos').style.display = 'block';
        gid('homeGos').style.display = 'none';
        if (isMobile) gid('mobileStopBtn').style.display = 'block';
        rxState = 0;
        rxShow('Нажми N / E - старт', 'idle');
        if (rxVar) typeChat(FA_MSG); else typeChat('Режим Реакция: нажми N / E для старта. Когда дом станет «Дом продается» - жми N / E как можно быстрее. Нажал раньше - фальстарт. Выход: Esc или Stop');
    }

    function rxStop() {
        clearTimeout(rxTimer);
        rxTimer = null;
        rxState = 0;
        faClear();
        if (rxVar) gid('svHud').style.display = 'none';
        rxVar = 0;
        gid('modeA').classList.remove('btnSelected');
        gid('modeR').classList.remove('btnSelected');
        rxShow('');
        ['autoZero', 'firstSymbolTrain', 'captchaLag', 'weakDigits', 'blindMode', 'distractMode'].forEach(function(i) { gid(i).style.display = 'inline-block'; });
        gid('houseSale').style.display = 'none';
        gid('homeGos').style.display = 'none';
        if (isMobile) gid('mobileStopBtn').style.display = 'none';
    }

    function rxNext(delay) {
        clearTimeout(rxTimer);
        rxState = 3;
        rxTimer = setTimeout(rxArm, delay);
    }

    function rxArm() {
        if (rxVar) { faArm(); return; }
        rxState = 1;
        gid('homeGos').style.display = 'none';
        gid('homeNotGos').style.display = 'block';
        rxShow('Жди...', 'wait');
        rxTimer = setTimeout(rxGo, 1000 + Math.random() * 2500);
    }

    function rxGo() {
        rxState = 2;
        gid('homeNotGos').style.display = 'none';
        gid('homeGos').style.display = 'block';
        rxShow('ЖМИ!', 'go');
        rxT = performance.now();
        requestAnimationFrame(function() { rxT = performance.now(); });
    }

    function rxPress(ts) {
        const now = ts || performance.now();
        if (rxVar) { faPress(now); return; }
        if (rxState === 0) { rxArm(); return; }
        if (rxState === 1) {
            clearTimeout(rxTimer);
            rx.fs++;
            svJ('cf_rx', rx);
            typeChat('[Фальстарт] Дом ещё не продаётся! Всего фальстартов: ' + rx.fs);
            rxShow('Фальстарт!', 'bad');
            rxNext(1400);
            return;
        }
        if (rxState === 2) {
            const t = Math.max(0.001, parseFloat(((now - rxT) / 1000).toFixed(3)));
            rx.a.push(t);
            if (rx.a.length > 200) rx.a = rx.a.slice(-200);
            const rec = rx.best < 0 || t < rx.best;
            if (rec) rx.best = t;
            svJ('cf_rx', rx);
            dEv('rx', {ms: t});
            const last = rx.a.slice(-10);
            typeChat((rec ? '[РЕКОРД] ' : '') + 'Реакция: ' + t.toFixed(3) + 's (среднее за ' + last.length + ': ' + avgOf(last).toFixed(3) + 's, лучшая: ' + rx.best.toFixed(3) + 's)');
            rxShow(t.toFixed(3) + 's', rec ? 'rec' : 'ok');
            rxNext(1200);
        }
    }

    function blindBtn() {
        const b = gid('blindMode');
        if (!b) return;
        b.classList.toggle('btnSelected', !!blindSec);
        b.textContent = blindSec ? 'Слепой ' + blindSec.toFixed(1) + 'с' : 'Слепой';
    }

    function blindCycle() {
        const o = [0, 1, 0.5, 0.3];
        blindSec = o[(o.indexOf(blindSec) + 1) % o.length];
        cfSaveCfg();
        blindBtn();
        typeChat(blindSec ? 'Слепой режим: цифры пропадают через ' + blindSec.toFixed(1) + ' с, вводи по памяти. Эти капчи считаются отдельно (в статистике чип «Слепой»)' + (firstSymbolTrainingStatus ? '. С тренировкой 1-го символа не работает' : '') : 'Слепой режим выключен');
    }

    function blindBest() {
        let b = -1;
        hist.forEach(function(h) { if (h.b && h.v && !h.f && (b < 0 || h.ms < b)) b = h.ms; });
        return b;
    }

    function blindHide() {
        if (captchaStyle === 'rodina') {
            if (isMobile) {
                gid('rpMobCode').textContent = new Array(String(rpCode).length + 1).join('•');
            } else {
                const x = gid('rpCanvas').getContext('2d');
                x.setTransform(2, 0, 0, 2, 0, 0);
                x.drawImage(RP.bg, 0, 0, 608, 146);
            }
        } else {
            const cv = gid('captchaCanvas'), c = cv.getContext('2d');
            c.clearRect(0, 0, cv.width, cv.height);
            c.fillStyle = '#5b7c87';
            c.fillRect(0, 0, cv.width, cv.height);
        }
    }

    function blindArm() {
        clearTimeout(blindTimer);
        capBlind = (blindSec > 0 && !firstSymbolTrainingStatus && fakeStatus != 1) ? 1 : 0;
        if (!capBlind) return;
        const tok = ++blindTok;
        blindTimer = setTimeout(function() { if (tok === blindTok && captchaStatus) blindHide(); }, blindSec * 1000);
    }

    const FA_MSG = 'Режим Ложные тревоги: тебе нужен дом с номером из надписи «Жди дом». Чужие дома будут мелькать в чате и на карточке - не жми! Жми N / E, только когда продаётся твой номер. Выход: Esc или Stop';

    function faClear() {
        faTimers.forEach(function(t) { clearTimeout(t); });
        faTimers = [];
    }

    function faHud() {
        const h = gid('svHud');
        h.style.display = 'block';
        h.innerHTML = 'Серия <b>' + faS.st + '</b> · рекорд <b>' + fa.bs + '</b> · ложные <b>' + faS.f + '</b> · пропуски <b>' + faS.m + '</b>';
    }

    function rxSwitch(v) {
        clearTimeout(rxTimer);
        rxTimer = null;
        faClear();
        rxVar = v;
        rxState = 0;
        faS = {st: 0, f: 0, m: 0};
        gid('modeR').classList.toggle('btnSelected', !v);
        gid('modeA').classList.toggle('btnSelected', !!v);
        gid('homeGos').style.display = 'none';
        gid('homeNotGos').style.display = 'block';
        if (v) faHud(); else gid('svHud').style.display = 'none';
        rxShow('Нажми N / E - старт', 'idle');
        typeChat(v ? FA_MSG : 'Режим Реакция: нажми N / E для старта. Когда дом станет «Дом продается» - жми N / E как можно быстрее. Нажал раньше - фальстарт. Выход: Esc или Stop');
    }

    function modeA() {
        if (mode === 3) { if (!rxVar) rxSwitch(1); return; }
        rxVar = 1;
        modeR();
        if (mode !== 3) { rxVar = 0; return; }
        faS = {st: 0, f: 0, m: 0};
        gid('modeR').classList.remove('btnSelected');
        gid('modeA').classList.add('btnSelected');
        faHud();
    }

    function faDecoyNum() {
        const t = String(faTarget);
        let n = 0;
        for (let g = 0; g < 20; g++) {
            if (Math.random() < 0.6) {
                const a = t.split('');
                const i = Math.floor(Math.random() * 3);
                if (Math.random() < 0.4) {
                    const j = (i + 1 + Math.floor(Math.random() * 2)) % 3;
                    const x = a[i]; a[i] = a[j]; a[j] = x;
                } else {
                    a[i] = String((parseInt(a[i], 10) + 1 + Math.floor(Math.random() * 9)) % 10);
                }
                if (a[0] === '0') continue;
                n = parseInt(a.join(''), 10);
            } else {
                n = 100 + Math.floor(Math.random() * 900);
            }
            if (n !== faTarget && n !== faLast) break;
        }
        if (!n || n === faTarget) n = faTarget === 999 ? 998 : faTarget + 1;
        faLast = n;
        return n;
    }

    function faIdle() {
        gid('homeGos').style.display = 'none';
        gid('homeNotGos').style.display = 'block';
    }

    function faArm() {
        faClear();
        rxState = 1;
        faTarget = 100 + Math.floor(Math.random() * 900);
        gid('number').textContent = faTarget;
        faIdle();
        rxShow('Жди дом №' + faTarget, 'wait');
        faHud();
        let t = 700 + Math.random() * 700;
        const k = 2 + Math.floor(Math.random() * 4);
        for (let i = 0; i < k; i++) {
            faTimers.push(setTimeout(faDecoy, t));
            t += 1000 + Math.random() * 900;
        }
        faTimers.push(setTimeout(faReal, t + Math.random() * 500));
    }

    function faDecoy() {
        if (rxState !== 1) return;
        const n = faDecoyNum();
        gid('numberG').textContent = n;
        gid('homeNotGos').style.display = 'none';
        gid('homeGos').style.display = 'block';
        rxShow('Дом №' + n + ' продаётся', 'decoy');
        typeChat('[Дом] №' + n + ' выставлен на продажу');
        faTimers.push(setTimeout(function() {
            if (rxState !== 1) return;
            faIdle();
            rxShow('Жди дом №' + faTarget, 'wait');
        }, 800));
    }

    function faReal() {
        if (rxState !== 1) return;
        rxState = 2;
        gid('numberG').textContent = faTarget;
        gid('homeNotGos').style.display = 'none';
        gid('homeGos').style.display = 'block';
        rxShow('Дом №' + faTarget + ' - ЖМИ!', 'go');
        typeChat('[Дом] №' + faTarget + ' выставлен на продажу');
        rxT = performance.now();
        requestAnimationFrame(function() { rxT = performance.now(); });
        faTimers.push(setTimeout(faMiss, 1500));
    }

    function faMiss() {
        if (rxState !== 2) return;
        faClear();
        fa.m++;
        faS.m++;
        faS.st = 0;
        svJ('cf_fa', fa);
        typeChat('[Пропуск] Дом №' + faTarget + ' ушёл, ты не успел. Пропусков: ' + fa.m);
        faIdle();
        rxShow('Не успел!', 'bad');
        faHud();
        rxNext(1400);
    }

    function faPress(now) {
        if (rxState === 0) { faArm(); return; }
        if (rxState === 1) {
            faClear();
            fa.f++;
            faS.f++;
            faS.st = 0;
            svJ('cf_fa', fa);
            typeChat('[Ложная тревога] Это не твой дом! Нужен №' + faTarget + '. Ложных тревог: ' + fa.f);
            faIdle();
            rxShow('Ложная тревога!', 'bad');
            faHud();
            rxNext(1500);
            return;
        }
        if (rxState === 2) {
            faClear();
            const t = Math.max(0.001, parseFloat(((now - rxT) / 1000).toFixed(3)));
            fa.a.push(t);
            if (fa.a.length > 200) fa.a = fa.a.slice(-200);
            const rec = fa.best < 0 || t < fa.best;
            if (rec) fa.best = t;
            faS.st++;
            if (faS.st > fa.bs) fa.bs = faS.st;
            svJ('cf_fa', fa);
            const last = fa.a.slice(-10);
            typeChat((rec ? '[РЕКОРД] ' : '') + 'Тревога: ' + t.toFixed(3) + 's (среднее за ' + last.length + ': ' + avgOf(last).toFixed(3) + 's, серия: ' + faS.st + ')');
            rxShow(t.toFixed(3) + 's', rec ? 'rec' : 'ok');
            faHud();
            rxNext(1200);
        }
    }

    function freshSv() { return {best: 0, a: []}; }
    let sv = ldJ('cf_sv', null);
    if (!sv || !Array.isArray(sv.a)) sv = freshSv();
    let svState = 0, svStreak = 0, svTimer = null, svBotTimer = null, svT0 = 0, svBotT = 0, svLock = 0;

    function svBotTime(n) { return Math.max(0.7, 3.0 * Math.pow(0.93, n)) + (Math.random() - 0.5) * 0.1; }

    function svHud() {
        const h = gid('svHud');
        h.style.display = 'block';
        h.innerHTML = 'Серия <b>' + svStreak + '</b> · рекорд <b>' + sv.best + '</b>';
    }

    function modeS() {
        if (mode === 4) return;
        if (modeChange || captchaStatus) { typeChat('Ошибка переключения режимов, закройте окно с капчей'); return; }
        if (chatGenerator) { typeChat('Выключите генератор строк чата'); return; }
        if (mode === 3) rxStop();
        if (mode === 5) spStop();
        if (mode === 1 || mode === 2) stopP();
        mode = 4;
        ['modeN', 'modeP', 'modeF', 'modeR'].forEach(function(i) { gid(i).classList.remove('btnSelected'); });
        gid('modeS').classList.add('btnSelected');
        ['firstSymbolTrain', 'captchaLag', 'chatGen'].forEach(function(i) { gid(i).style.display = 'none'; });
        if (firstSymbolTrainingStatus) firstSymbolTraining();
        gid('stopP').style.display = 'inline-block';
        gid('paydayModeContainer').style.display = 'none';
        gid('houseSale').style.display = 'block';
        gid('homeNotGos').style.display = 'block';
        gid('homeGos').style.display = 'none';
        if (isMobile) gid('mobileStopBtn').style.display = 'block';
        svState = 0;
        svStreak = 0;
        svHud();
        rxShow('Нажми N / E - старт', 'idle');
        typeChat('Режим Выживание: лови дом против бота, который с каждой удачной капчей становится быстрее. Ошибка в капче или бот успел первым - конец. Выход: Esc или Stop');
    }

    function svStop() {
        clearTimeout(svTimer);
        clearTimeout(svBotTimer);
        svTimer = svBotTimer = null;
        svState = 0;
        botBarHide();
        gid('modeS').classList.remove('btnSelected');
        rxShow('');
        gid('svHud').style.display = 'none';
        ['autoZero', 'firstSymbolTrain', 'captchaLag', 'weakDigits', 'blindMode', 'distractMode'].forEach(function(i) { gid(i).style.display = 'inline-block'; });
        gid('houseSale').style.display = 'none';
        gid('homeGos').style.display = 'none';
        if (isMobile) gid('mobileStopBtn').style.display = 'none';
    }

    function svPress() {
        if (svState === 0) { svStreak = 0; svHud(); svArm(); return; }
        if (svState === 2) { svState = 3; rxShow(''); captchaOpen(); return; }
        if (svState === 4 && Date.now() > svLock) { svStreak = 0; svHud(); svArm(); }
    }

    function svArm() {
        svState = 1;
        gid('homeGos').style.display = 'none';
        gid('homeNotGos').style.display = 'block';
        rxShow('Жди...', 'wait');
        svTimer = setTimeout(svHouse, 900 + Math.random() * 1600);
    }

    function svHouse() {
        svState = 2;
        svBotT = svBotTime(svStreak);
        gid('homeNotGos').style.display = 'none';
        gid('homeGos').style.display = 'block';
        rxShow('ЖМИ!', 'go');
        svT0 = performance.now();
        svBotTimer = setTimeout(svBotWin, svBotT * 1000);
        botBarStart(svBotT);
    }

    function svBotWin() {
        svBotTimer = null;
        const open = captchaStatus;
        svOver(open ? 'бот успел первым' : 'бот забрал дом, пока ты тянул');
        if (open) captchaClose(0);
    }

    function svResult(ok) {
        if (svState !== 3) return;
        clearTimeout(svBotTimer);
        svBotTimer = null;
        botBarHide();
        if (!ok) { svOver('неверная капча'); return; }
        const total = (performance.now() - svT0) / 1000;
        svStreak++;
        typeChat('[Выживание] Дом забран за ' + total.toFixed(3) + 's (бот: ' + svBotT.toFixed(2) + 's), серия: ' + svStreak);
        svHud();
        gid('homeGos').style.display = 'none';
        gid('homeNotGos').style.display = 'block';
        svState = 5;
        rxShow('Серия ' + svStreak, 'ok');
        svTimer = setTimeout(svArm, 900);
    }

    function svOver(reason) {
        if (svState === 4) return;
        clearTimeout(svTimer);
        clearTimeout(svBotTimer);
        svTimer = svBotTimer = null;
        svState = 4;
        svLock = Date.now() + 1200;
        botBarHide();
        const rec = svStreak > 0 && svStreak > sv.best;
        sv.a.push(svStreak);
        if (sv.a.length > 50) sv.a = sv.a.slice(-50);
        if (rec) sv.best = svStreak;
        svJ('cf_sv', sv);
        dEv('sv', {n: svStreak});
        gid('homeGos').style.display = 'none';
        gid('homeNotGos').style.display = 'block';
        typeChat('[Выживание] Конец: ' + reason + '. Серия: ' + svStreak + (rec ? ' - НОВЫЙ РЕКОРД!' : ' (рекорд: ' + sv.best + ')'));
        rxShow('Конец · серия ' + svStreak, rec ? 'rec' : 'bad');
        svHud();
        typeChat('Нажми N / E, чтобы начать заново');
    }

    const SP_SEC = 60;
    function freshSp() { return {best: 0, a: []}; }
    let sp = ldJ('cf_sp', null);
    if (!sp || !Array.isArray(sp.a)) sp = freshSp();
    let spState = 0, spOk = 0, spBad = 0, spTimer = null, spLock = 0, spTimes = [];

    function spHud() {
        const h = gid('svHud');
        h.style.display = 'block';
        h.innerHTML = 'Спринт · верных <b>' + spOk + '</b> · ошибок <b>' + spBad + '</b> · рекорд <b>' + sp.best + '</b>';
    }

    function modeT() {
        if (mode === 5) return;
        if (modeChange || captchaStatus) { typeChat('Ошибка переключения режимов, закройте окно с капчей'); return; }
        if (chatGenerator) { typeChat('Выключите генератор строк чата'); return; }
        if (mode === 3) rxStop();
        if (mode === 4) svStop();
        if (mode === 1 || mode === 2) stopP();
        mode = 5;
        ['modeN', 'modeP', 'modeF', 'modeR', 'modeS'].forEach(function(i) { gid(i).classList.remove('btnSelected'); });
        gid('modeT').classList.add('btnSelected');
        ['firstSymbolTrain', 'captchaLag', 'chatGen'].forEach(function(i) { gid(i).style.display = 'none'; });
        if (firstSymbolTrainingStatus) firstSymbolTraining();
        gid('stopP').style.display = 'inline-block';
        gid('paydayModeContainer').style.display = 'none';
        gid('houseSale').style.display = 'none';
        if (isMobile) gid('mobileStopBtn').style.display = 'block';
        spState = 0;
        spOk = 0;
        spBad = 0;
        spHud();
        rxShow('Нажми N / E - старт', 'idle');
        typeChat('Режим Спринт: ' + SP_SEC + ' секунд, капчи идут подряд, считаются верные. Старт: N / E. Выход: Esc или Stop');
    }

    function spStop() {
        clearTimeout(spTimer);
        spTimer = null;
        spState = 0;
        botBarHide();
        gid('modeT').classList.remove('btnSelected');
        rxShow('');
        gid('svHud').style.display = 'none';
        ['autoZero', 'firstSymbolTrain', 'captchaLag', 'weakDigits', 'blindMode', 'distractMode'].forEach(function(i) { gid(i).style.display = 'inline-block'; });
        if (isMobile) gid('mobileStopBtn').style.display = 'none';
    }

    function spPress() {
        if (spState === 0 || (spState === 2 && Date.now() > spLock)) spStart();
    }

    function spStart() {
        spState = 1;
        spOk = 0;
        spBad = 0;
        spTimes = [];
        rxShow('');
        spHud();
        botBarStart(SP_SEC, 'Спринт');
        spTimer = setTimeout(spEnd, SP_SEC * 1000);
        typeChat('[Спринт] Старт! ' + SP_SEC + ' секунд');
        captchaOpen();
    }

    function spResult(ok, t) {
        if (spState !== 1) return;
        if (ok) { spOk++; spTimes.push(t); } else spBad++;
        spHud();
        setTimeout(function() { if (spState === 1 && !captchaStatus) captchaOpen(); }, 0);
    }

    function spAbort() {
        clearTimeout(spTimer);
        spTimer = null;
        spState = 0;
        botBarHide();
        spOk = 0;
        spBad = 0;
        spHud();
        rxShow('Нажми N / E - старт', 'idle');
        typeChat('[Спринт] Прервано, результат не засчитан');
    }

    function spEnd() {
        clearTimeout(spTimer);
        spTimer = null;
        spState = 2;
        spLock = Date.now() + 1500;
        botBarHide();
        if (captchaStatus) captchaClose(0);
        const total = spOk + spBad, acc = total ? Math.round(spOk / total * 100) : 0, avg = avgOf(spTimes);
        const rec = spOk > 0 && spOk > sp.best;
        sp.a.push(spOk);
        if (sp.a.length > 50) sp.a = sp.a.slice(-50);
        if (rec) sp.best = spOk;
        svJ('cf_sp', sp);
        dEv('sp', {n: spOk});
        typeChat('[Спринт] Время вышло! Верных: ' + spOk + ', ошибок: ' + spBad + ', точность: ' + acc + '%, среднее: ' + (avg ? avg.toFixed(3) + 's' : '—') + (rec ? ' - НОВЫЙ РЕКОРД!' : ' (рекорд: ' + sp.best + ')'));
        rxShow('Спринт: ' + spOk, rec ? 'rec' : 'ok');
        spHud();
        typeChat('Нажми N / E, чтобы начать заново');
    }

    function pctl(sorted, p) {
        if (!sorted.length) return 0;
        return sorted[Math.max(0, Math.min(sorted.length - 1, Math.ceil(p * sorted.length) - 1))];
    }
    function avgOf(a) { return a.length ? a.reduce(function(x, y) { return x + y; }, 0) / a.length : 0; }
    function fmtS(v) { return v > 0 ? v.toFixed(3) + 's' : '—'; }
    function cell(label, val) { return '<div class="cfsCell"><small>' + label + '</small><b>' + val + '</b></div>'; }

    function chartSVG(items) {
        const empty = '<div class="cfsEmpty">Нужно хотя бы 2 удачные попытки</div>';
        const n = items.length;
        const okV = items.filter(function(i) { return i.ok; }).map(function(i) { return i.ms; }).sort(function(a, b) { return a - b; });
        if (n < 2 || okV.length < 2) return empty;
        const W = 640, H = 190, L = 44, R = 8, T = 10, B = 18;
        const hi = Math.max(pctl(okV, 0.95) * 1.15, 0.2);
        const lo = Math.max(0, okV[0] * 0.85);
        const X = function(i) { return L + i * (W - L - R) / (n - 1); };
        const Y = function(v) { return T + (H - T - B) * (1 - (Math.min(v, hi) - lo) / (hi - lo)); };
        let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="cfsSvg">';
        for (let g = 0; g <= 3; g++) {
            const v = lo + (hi - lo) * g / 3, y = Y(v).toFixed(1);
            s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '" class="cfsGrid"/>';
            s += '<text x="' + (L - 6) + '" y="' + (parseFloat(y) + 3) + '" text-anchor="end" class="cfsTxt">' + v.toFixed(2) + '</text>';
        }
        const pts = [];
        items.forEach(function(it, i) {
            const w = items.slice(Math.max(0, i - 9), i + 1).filter(function(x) { return x.ok; }).map(function(x) { return x.ms; });
            if (w.length) pts.push(X(i).toFixed(1) + ',' + Y(avgOf(w)).toFixed(1));
        });
        items.forEach(function(it, i) {
            if (it.ok) s += '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(it.ms).toFixed(1) + '" r="2.6" class="cfsDot"/>';
            else s += '<path d="M' + (X(i) - 3).toFixed(1) + ',' + (H - B - 8) + 'l6,6m0,-6l-6,6" class="cfsErr"/>';
        });
        s += '<polyline points="' + pts.join(' ') + '" class="cfsAvg"/>';
        return s + '</svg>';
    }

    function heatCells(sh, er, labels) {
        let s = '';
        for (let i = 0; i < sh.length; i++) {
            const r = sh[i] >= 5 ? er[i] / sh[i] : -1;
            const bg = r < 0 ? 'transparent' : 'color-mix(in srgb,var(--cbad) ' + Math.min(80, Math.round(r * 450)) + '%,transparent)';
            s += '<div class="cfsDc" style="background:' + bg + '" title="ошибок ' + er[i] + ' из ' + sh[i] + '"><b>' + labels[i] + '</b><small>' + (r < 0 ? '—' : Math.round(r * 100) + '%') + '</small></div>';
        }
        return s;
    }

    let statsTab = 0;
    function renderStats(top) {
        const sc0 = gid('cfStats').querySelector('.cfsBox');
        const scTop = (sc0 && !top) ? sc0.scrollTop : 0;
        const norm = hist.filter(histFilt);
        const okA = norm.filter(function(h) { return h.v; });
        const t = okA.map(function(h) { return h.ms; }).sort(function(a, b) { return a - b; });
        const acc = norm.length ? Math.round(okA.length / norm.length * 100) : 0;

        const cur = okA.filter(function(h) { return h.s === sessionId; }).map(function(h) { return h.ms; });
        let prevId = 0;
        okA.forEach(function(h) { if (h.s !== sessionId && h.s > prevId) prevId = h.s; });
        const prev = okA.filter(function(h) { return h.s === prevId; }).map(function(h) { return h.ms; });
        let cmp = '<div class="cfsCmp">Сравнение с прошлой сессией появится, когда накопятся данные двух сессий.</div>';
        if (cur.length && prev.length) {
            const d = avgOf(cur) - avgOf(prev);
            cmp = '<div class="cfsCmp">Эта сессия: <b>' + fmtS(avgOf(cur)) + '</b> (' + cur.length + ') · прошлая: <b>' + fmtS(avgOf(prev)) + '</b> (' + prev.length + ') · <span class="' + (d <= 0 ? 'good' : 'bad') + '">' + (d <= 0 ? '−' : '+') + Math.abs(d).toFixed(3) + 's</span></div>';
        }

        const items = norm.slice(-100).map(function(h) { return {ms: h.ms, ok: !!h.v}; });
        const DV = dgView();
        const chip = function(k, label, on) { return '<button type="button" data-f="' + k + '" class="' + (on ? 'on' : '') + '">' + label + '</button>'; };
        const seg = function(label, chips) { return '<div class="cfsFr"><span>' + label + '</span><div class="cfsSeg">' + chips + '</div></div>'; };
        const sec = function(title, note, body) { return '<section class="cfsSec"><h3>' + title + (note ? '<span>' + note + '</span>' : '') + '</h3>' + body + '</section>'; };
        const empty = function(txt) { return '<div class="cfsEmpty">' + txt + '</div>'; };
        const fSt = seg('Стиль', chip('st:', 'Все', !statsF.st) + chip('st:r', 'Родина', statsF.st === 'r') + chip('st:a', 'Аризона', statsF.st === 'a'));
        const fMd = seg('Режим', chip('m:-1', 'Все', statsF.m < 0) + chip('m:0', 'N/E', statsF.m === 0) + chip('m:1', 'PayDay', statsF.m === 1) + chip('m:2', 'Fast', statsF.m === 2) + chip('m:4', 'Выживание', statsF.m === 4) + chip('m:5', 'Спринт', statsF.m === 5));
        const fKb = seg('Клавиатура', chip('k:', 'Все', !statsF.k) + chip('k:k', 'ПК', statsF.k === 'k') + chip('k:p', 'Экранная', statsF.k === 'p') + chip('k:s', 'Системная', statsF.k === 's'));
        const fBl = seg('Капчи', chip('b:0', 'Обычные', !statsF.b) + chip('b:1', 'Слепой', !!statsF.b));
        const tab = function(i, label) { return '<button type="button" data-tab="' + i + '" class="' + (statsTab === i ? 'on' : '') + '">' + label + '</button>'; };

        let h = '<div class="cfsTop"><div class="cfsHead"><h2>Статистика</h2><button data-cfs="close" type="button">✕</button></div>';
        h += '<div class="cfsTabs">' + tab(0, 'Обзор') + tab(1, 'Цифры') + tab(2, 'Режимы') + '</div></div>';

        if (statsTab === 0) {
            h += '<div class="cfsFilt">' + fSt + fMd + fKb + fBl + '</div>';
            h += '<div class="cfsHero"><div class="cfsMain"><small>Среднее время</small><b>' + fmtS(avgOf(t)) + '</b><em>' + okA.length + ' верных из ' + norm.length + '</em></div>'
                + cell('Медиана', fmtS(pctl(t, 0.5))) + cell('p90', fmtS(pctl(t, 0.9))) + cell('Лучшая', fmtS(t[0] || 0)) + cell('Верных', acc + '%') + '</div>';
            h += cmp;
            h += sec('Последние ' + items.length + ' капч', 'точки - время, линия - среднее за 10, крестик - ошибка', chartSVG(items));
        } else if (statsTab === 1) {
            h += '<div class="cfsFilt">' + fSt + '</div>';
            h += sec('Слабые цифры', '% ошибок на цифру, нужно ≥5 показов', '<div class="cfsDg">' + heatCells(DV.sh, DV.er, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) + '</div>');
            h += sec('Ошибки по позициям', 'в какой по счёту цифре чаще промахиваешься', '<div class="cfsPs">' + heatCells(DV.ps, DV.pe, ['1-я', '2-я', '3-я', '4-я', '5-я']) + '</div>');
            h += '<div class="cfsCmp">Зависит только от стиля. Режим, клавиатура и слепой режим на эти данные не влияют.</div>';
        } else {
            h += '<div class="cfsCmp cfsNote">Эти блоки не зависят от фильтров.</div>';
            let b = '';
            if (rx.a.length) {
                const rs = rx.a.slice().sort(function(a, b) { return a - b; });
                b = '<div class="cfsGridC">' + cell('Раундов', rx.a.length) + cell('Среднее (10)', fmtS(avgOf(rx.a.slice(-10)))) + cell('Медиана', fmtS(pctl(rs, 0.5))) + cell('Лучшая', fmtS(rx.best)) + cell('Фальстартов', rx.fs) + '</div>' + chartSVG(rx.a.slice(-60).map(function(v) { return {ms: v, ok: true}; }));
            } else b = empty('Режим «Реакция» ещё не запускали');
            h += sec('Реакция', '', b);
            if (sv.a.length) {
                const l10 = sv.a.slice(-10);
                b = '<div class="cfsGridC">' + cell('Рекорд серии', sv.best) + cell('Забегов', sv.a.length) + cell('Средняя (10)', avgOf(l10).toFixed(1)) + '</div><div class="cfsCmp">Последние серии: ' + l10.join(' · ') + '</div>';
            } else b = empty('Режим «Выживание» ещё не запускали');
            h += sec('Выживание', '', b);
            if (fa.a.length || fa.f || fa.m) {
                const fTot = fa.a.length + fa.f + fa.m;
                b = '<div class="cfsGridC">' + cell('Попаданий', fa.a.length) + cell('Среднее (10)', fmtS(avgOf(fa.a.slice(-10)))) + cell('Лучшая', fmtS(fa.best)) + cell('Ложных', fa.f) + cell('Пропусков', fa.m) + cell('Чистота', Math.round(fa.a.length / fTot * 100) + '%') + cell('Лучшая серия', fa.bs) + '</div>' + chartSVG(fa.a.slice(-60).map(function(v) { return {ms: v, ok: true}; }));
            } else b = empty('Режим «Ложные тревоги» ещё не запускали');
            h += sec('Ложные тревоги', '', b);
            if (sp.a.length) {
                const s10 = sp.a.slice(-10);
                b = '<div class="cfsGridC">' + cell('Рекорд', sp.best) + cell('Забегов', sp.a.length) + cell('Средний (10)', avgOf(s10).toFixed(1)) + '</div><div class="cfsCmp">Последние результаты: ' + s10.join(' · ') + '</div>';
            } else b = empty('Режим «Спринт» ещё не запускали');
            h += sec('Спринт 60 секунд', '', b);
        }

        h += '<div class="cfsAct"><button data-cfs="share" type="button" class="primary">Картинка</button><button data-cfs="export" type="button">Экспорт JSON</button><button data-cfs="import" type="button">Импорт JSON</button><button data-cfs="reset" type="button" class="danger">Сбросить</button></div>';
        h += '<div class="cfsHint">Тренировка 1-го символа в историю не входит. Общие счётчики и рекорды в панели не затрагиваются.</div>';
        gid('cfStats').innerHTML = '<div class="cfsBox">' + h + '</div>';
        const nb = gid('cfStats').querySelector('.cfsBox');
        if (nb) nb.scrollTop = scTop;
    }

    function renderReset() {
        const recN = rx.a.length + sv.a.length + sp.a.length + fa.a.length;
        const item = function(k, title, desc, label, n) {
            return '<div class="rsItem"><div class="rsTxt"><b>' + title + '</b><small>' + desc + '</small><em>' + label + ': ' + n + '</em></div><button type="button" data-rs="' + k + '"' + (n ? '' : ' disabled') + '>Сбросить</button></div>';
        };
        let h = '<div class="cfsHead"><h2>Сброс статистики</h2><button data-cfs="close" type="button">✕</button></div>';
        h += item('h', 'История капч', 'Все записи для графика и фильтров. Статистика цифр и рекорды режимов останутся.', 'Капч', hist.length);
        h += item('d', 'Статистика цифр', 'Карта ошибок по цифрам и позициям. История и рекорды режимов останутся.', 'Нажатий', dgTotal(dg));
        h += item('m', 'Рекорды режимов', 'Реакция, Выживание, Спринт и Ложные тревоги: рекорды, серии и результаты забегов.', 'Результатов', recN);
        h += '<div class="cfsAct rsFoot"><button data-cfs="rsback" type="button">Назад</button><button data-rs="all" type="button" class="danger">Сбросить всё</button></div>';
        h += '<div class="cfsHint">Общие счётчики и рекорды в панели слева не затрагиваются.</div>';
        gid('cfStats').innerHTML = '<div class="cfsBox rsBox">' + h + '</div>';
    }

    function doReset(k) {
        const names = {h: 'историю капч', d: 'статистику цифр', m: 'рекорды режимов', all: 'всю статистику'};
        if (!names[k] || !confirm('Удалить ' + names[k] + '? Это нельзя отменить.')) return;
        if (k === 'all' || k === 'h') { hist = []; svJ('cf_hist', hist); }
        if (k === 'all' || k === 'd') { dg = freshDg(); svJ('cf_dg', dg); }
        if (k === 'all' || k === 'm') {
            rx = freshRx(); sv = freshSv(); sp = freshSp(); fa = freshFa();
            svJ('cf_rx', rx); svJ('cf_sv', sv); svJ('cf_sp', sp); svJ('cf_fa', fa);
        }
        renderReset();
    }

    function openStats() {
        if (captchaStatus) { typeChat('Закройте капчу, чтобы открыть статистику'); return; }
        let m = gid('cfStats');
        if (!m) {
            m = document.createElement('div');
            m.id = 'cfStats';
            document.body.appendChild(m);
            m.addEventListener('click', function(e) {
                const tb = e.target.closest('[data-tab]');
                if (tb) { statsTab = parseInt(tb.getAttribute('data-tab'), 10) || 0; renderStats(1); return; }
                const fb = e.target.closest('[data-f]');
                if (fb) {
                    const p = fb.getAttribute('data-f').split(':');
                    if (p[0] === 'st') statsF.st = p[1]; else if (p[0] === 'k') statsF.k = p[1]; else if (p[0] === 'b') statsF.b = parseInt(p[1], 10); else statsF.m = parseInt(p[1], 10);
                    renderStats();
                    return;
                }
                if (e.target === m || e.target.closest('[data-cfs="close"]')) closeStats();
                else if (e.target.closest('[data-cfs="export"]')) exportStats();
                else if (e.target.closest('[data-cfs="import"]')) importStats();
                else if (e.target.closest('[data-cfs="share"]')) shareStats();
                else if (e.target.closest('[data-cfs="reset"]')) renderReset();
                else if (e.target.closest('[data-cfs="rsback"]')) renderStats(1);
                else if (e.target.closest('[data-rs]')) doReset(e.target.closest('[data-rs]').getAttribute('data-rs'));
            });
        }
        renderStats();
        m.classList.add('open');
        statsOpen = 1;
    }

    function closeStats() {
        const m = gid('cfStats');
        if (m) m.classList.remove('open');
        statsOpen = 0;
    }


    function shareStats() {
        const MN = {0: 'N/E', 1: 'PayDay', 2: 'Fast', 4: 'Выживание', 5: 'Спринт'};
        const norm = hist.filter(histFilt);
        const okA = norm.filter(function(h) { return h.v; });
        if (okA.length < 3) { alert('Для картинки нужно хотя бы 3 удачные капчи в выбранном фильтре'); return; }
        const t = okA.map(function(h) { return h.ms; }).sort(function(a, b) { return a - b; });
        const acc = Math.round(okA.length / norm.length * 100);
        const cs = getComputedStyle(document.body);
        const AC = (cs.getPropertyValue('--ac') || '').trim() || '#7c5cff';
        const W = 1080, H = 1350, F = 'Montserrat, Arial, sans-serif';
        const cv = document.createElement('canvas');
        cv.width = W; cv.height = H;
        const c = cv.getContext('2d');
        const bg = c.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, '#0a0a12'); bg.addColorStop(1, '#14151f');
        c.fillStyle = bg; c.fillRect(0, 0, W, H);
        const glow = c.createRadialGradient(W / 2, 330, 0, W / 2, 330, 520);
        glow.addColorStop(0, AC + '44'); glow.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = glow; c.fillRect(0, 0, W, 800);

        c.textAlign = 'left'; c.fillStyle = '#ffffff';
        c.font = '800 54px ' + F; c.fillText('CapFight', 70, 108);
        c.font = '600 26px ' + F; c.fillStyle = '#9a9bad';
        const sub = (statsF.st === 'r' ? 'Родина' : statsF.st === 'a' ? 'Аризона' : 'Все стили') + ' · ' + (MN[statsF.m] || 'Все режимы') + (statsF.k ? ' · ' + KBN[statsF.k] : '') + (statsF.b ? ' · Слепой' : '');
        c.fillText(sub, 70, 152);
        c.textAlign = 'right';
        c.fillText(new Date().toLocaleDateString('ru-RU'), W - 70, 108);

        c.textAlign = 'center';
        c.fillStyle = '#9a9bad'; c.font = '600 30px ' + F;
        c.fillText('СРЕДНЕЕ ВРЕМЯ', W / 2, 300);
        c.fillStyle = '#ffffff'; c.font = '800 190px ' + F;
        c.fillText(avgOf(t).toFixed(3), W / 2, 470);
        c.fillStyle = AC; c.font = '700 44px ' + F;
        c.fillText('секунд', W / 2, 530);

        const cells = [['Медиана', fmtS(pctl(t, 0.5))], ['p90', fmtS(pctl(t, 0.9))], ['Лучшая', fmtS(t[0])], ['Верных', acc + '%']];
        const cw = (W - 140 - 3 * 20) / 4;
        cells.forEach(function(cl, i) {
            const x = 70 + i * (cw + 20), y = 590;
            c.fillStyle = 'rgba(255,255,255,0.06)';
            c.beginPath(); c.roundRect(x, y, cw, 140, 24); c.fill();
            c.fillStyle = '#9a9bad'; c.font = '600 22px ' + F;
            c.fillText(cl[0], x + cw / 2, y + 44);
            c.fillStyle = '#ffffff'; c.font = '800 34px ' + F;
            c.fillText(cl[1], x + cw / 2, y + 100);
        });

        const last = okA.slice(-50).map(function(h) { return h.ms; });
        const cx0 = 70, cx1 = W - 70, cy0 = 810, cy1 = 1180;
        c.textAlign = 'left'; c.fillStyle = '#ffffff'; c.font = '700 30px ' + F;
        c.fillText('Последние ' + last.length + ' верных капч', 70, 790);
        const lo = Math.min.apply(null, last) * 0.9, hi = Math.max.apply(null, last) * 1.05;
        const X = function(i) { return cx0 + (last.length > 1 ? i * (cx1 - cx0) / (last.length - 1) : (cx1 - cx0) / 2); };
        const Y = function(v) { return cy1 - (v - lo) / (hi - lo || 1) * (cy1 - cy0); };
        c.strokeStyle = 'rgba(255,255,255,0.10)'; c.lineWidth = 2;
        for (let g = 0; g < 4; g++) { const y = cy0 + g * (cy1 - cy0) / 3; c.beginPath(); c.moveTo(cx0, y); c.lineTo(cx1, y); c.stroke(); }
        c.fillStyle = AC + '99';
        last.forEach(function(v, i) { c.beginPath(); c.arc(X(i), Y(v), 7, 0, 6.2832); c.fill(); });
        c.strokeStyle = '#ffd24a'; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath();
        last.forEach(function(v, i) {
            const w = last.slice(Math.max(0, i - 9), i + 1);
            const y = Y(avgOf(w));
            if (i === 0) c.moveTo(X(i), y); else c.lineTo(X(i), y);
        });
        c.stroke();
        c.fillStyle = '#9a9bad'; c.font = '600 22px ' + F; c.textAlign = 'left';
        c.fillText('точки — время, линия — среднее за 10', 70, 1230);

        c.textAlign = 'center'; c.fillStyle = '#9a9bad'; c.font = '600 26px ' + F;
        c.fillText('Всего капч: ' + norm.length + ' · тренажёр капчи CapFight', W / 2, 1300);

        cv.toBlob(function(blob) {
            if (!blob) return;
            const file = new File([blob], 'capfight-result.png', {type: 'image/png'});
            if (navigator.canShare && navigator.canShare({files: [file]})) {
                navigator.share({files: [file], title: 'Мой результат в CapFight'}).catch(function() {});
                return;
            }
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'capfight-result.png';
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(function() { URL.revokeObjectURL(a.href); }, 1000);
        }, 'image/png');
    }


    function impHistOk(h) { return h && typeof h === 'object' && isFinite(h.t) && isFinite(h.ms) && h.ms >= 0 && h.ms < 600 && (h.m | 0) >= 0 && (h.m | 0) <= 5; }
    function impHist(a) {
        const out = [];
        a.forEach(function(h) {
            if (!impHistOk(h)) return;
            const r = {t: +h.t, s: isFinite(h.s) ? +h.s : 0, v: h.v ? 1 : 0, ms: +h.ms, f: h.f ? 1 : 0, m: h.m | 0, st: h.st === 'r' ? 'r' : (h.st === 'a' ? 'a' : ''), b: h.b ? 1 : 0};
            if (h.k === 'k' || h.k === 'p' || h.k === 's') r.k = h.k;
            out.push(r);
        });
        return out;
    }
    function dgTotal(o) { let n = 0; if (o) ['r', 'a', 'o'].forEach(function(k) { if (o[k] && o[k].sh) o[k].sh.forEach(function(v) { n += v; }); }); return n; }
    function importApply(d) {
        const rep = [];
        const add = Array.isArray(d.history) ? impHist(d.history) : [];
        const seen = {};
        hist.forEach(function(h) { seen[h.t + '_' + h.ms + '_' + h.m] = 1; });
        let added = 0;
        add.forEach(function(h) { const key = h.t + '_' + h.ms + '_' + h.m; if (!seen[key]) { seen[key] = 1; hist.push(h); added++; } });
        hist.sort(function(a, b) { return a.t - b.t; });
        if (hist.length > HIST_MAX) hist = hist.slice(-HIST_MAX);
        svJ('cf_hist', hist);
        rep.push('капч добавлено: ' + added + ' (повторы пропущены)');
        let nd = d.digits;
        if (dgOk(nd)) { const o = nd; nd = freshDg(); nd.o = o; }
        if (nd && dgOk(nd.r) && dgOk(nd.a) && dgOk(nd.o) && dgTotal(nd) > dgTotal(dg)) { dg = {r: nd.r, a: nd.a, o: nd.o}; svJ('cf_dg', dg); rep.push('статистика цифр заменена данными из файла'); }
        const nums = function(a) { return Array.isArray(a) && a.every(function(v) { return isFinite(v); }); };
        if (d.reaction && nums(d.reaction.a) && d.reaction.a.length > rx.a.length) { rx = {a: d.reaction.a.slice(-500).map(Number), fs: d.reaction.fs | 0, best: isFinite(d.reaction.best) ? +d.reaction.best : -1}; svJ('cf_rx', rx); rep.push('реакция обновлена'); }
        if (d.survival && Array.isArray(d.survival.a) && nums(d.survival.a) && (d.survival.a.length > sv.a.length || (d.survival.best | 0) > (sv.best | 0))) {
            sv = {best: Math.max(sv.best | 0, d.survival.best | 0), a: (d.survival.a.length > sv.a.length ? d.survival.a : sv.a).slice(-50).map(Number)}; svJ('cf_sv', sv); rep.push('выживание обновлено');
        }
        if (d.sprint && Array.isArray(d.sprint.a) && (d.sprint.a.length > sp.a.length || (d.sprint.best | 0) > (sp.best | 0))) {
            const keep = d.sprint.a.length > sp.a.length ? d.sprint.a : sp.a;
            sp = {best: Math.max(sp.best | 0, d.sprint.best | 0), a: keep.slice(-50)}; svJ('cf_sp', sp); rep.push('спринт обновлён');
        }
        if (d.alarms && nums(d.alarms.a) && d.alarms.a.length > fa.a.length) {
            fa = {a: d.alarms.a.slice(-500).map(Number), f: d.alarms.f | 0, m: d.alarms.m | 0, best: isFinite(d.alarms.best) ? +d.alarms.best : -1, bs: d.alarms.bs | 0}; svJ('cf_fa', fa); rep.push('ложные тревоги обновлены');
        }
        return rep;
    }
    function importStats() {
        if (captchaStatus) { typeChat('Закройте капчу, чтобы импортировать статистику'); return; }
        let inp = gid('cfImport');
        if (!inp) {
            inp = document.createElement('input');
            inp.type = 'file'; inp.id = 'cfImport'; inp.accept = '.json,application/json';
            inp.style.display = 'none';
            document.body.appendChild(inp);
            inp.addEventListener('change', function() {
                const f = inp.files && inp.files[0];
                inp.value = '';
                if (!f) return;
                if (f.size > 5 * 1024 * 1024) { alert('Файл слишком большой для импорта статистики'); return; }
                const fr = new FileReader();
                fr.onerror = function() { alert('Не удалось прочитать файл'); };
                fr.onload = function() {
                    let d = null;
                    try { d = JSON.parse(String(fr.result)); } catch (e) {}
                    if (!d || typeof d !== 'object' || (!Array.isArray(d.history) && !d.digits && !d.reaction && !d.survival && !d.sprint && !d.alarms)) { alert('Это не файл статистики CapFight'); return; }
                    const n = Array.isArray(d.history) ? impHist(d.history).length : 0;
                    if (!confirm('Импортировать статистику из файла (капч: ' + n + ')?\nИстория объединится с текущей без дублей. Остальные блоки заменятся, только если в файле данных больше.')) return;
                    const rep = importApply(d);
                    if (statsOpen) renderStats();
                    typeChat('Импорт статистики: ' + rep.join('; '));
                };
                fr.readAsText(f);
            });
        }
        inp.click();
    }

    function exportStats() {
        const blob = new Blob([JSON.stringify({app: 'capfight', v: 2, history: hist, digits: dg, reaction: rx, survival: sv, sprint: sp, alarms: fa}, null, 1)], {type: 'application/json'});
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'capfight-stats.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function() { URL.revokeObjectURL(a.href); }, 1000);
    }

    function isStandalone() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true; }
    function isIos() { return /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/i.test(navigator.userAgent)); }
    function installInit() {
        const b = gid('installBtn');
        if (!b || isStandalone()) return;
        const show = function() { b.style.display = ''; };
        if (installEv) show();
        window.addEventListener('appinstalled', function() { installEv = null; b.style.display = 'none'; typeChat('Приложение установлено'); });
        if (isIos()) show();
        b.addEventListener('click', function() {
            if (installEv) {
                const ev = installEv;
                installEv = null;
                ev.prompt();
                ev.userChoice.then(function(c) { if (c && c.outcome === 'accepted') b.style.display = 'none'; }).catch(function() {});
            } else if (isIos()) typeChat('Нажмите «Поделиться» в браузере и выберите «На экран Домой»');
            else typeChat('Откройте меню браузера и выберите «Установить приложение» или «Добавить на главный экран»');
        });
    }

    function captchaOpen() {
        document.body.classList.add('cap-on');
        if (isMobile) document.body.classList.add('captcha-open');
        captchaLagWaiting = 0;
        lagReset();
        distStart();
        captchaStatus = 1;
        modeChange = 1;
        captchaTimer = firstSymbolTimer = performance.now();
        if (window.CFB && window.CFB.onCapShow) window.CFB.onCapShow();
        if (paydayStatus && reactionTimer != -1) {
            reaction = parseFloat(((Date.now() - reactionTimer) / 1000).toFixed(3))
        }
        firstSymbolStatus = 0;

        if (fakeStatus == 1) {
            morgen = fCaptcha;
        } else if (firstSymbolTrainingStatus) {
            morgen = Math.floor(Math.random() * (10 - 1) + 1);
        } else {
            morgen = Math.floor(Math.random() * (100000 - 10000) + 10000);
            if (weakStatus) morgen = weakCaptcha();

            if (autoZeroStatus) {
                morgen = Math.floor(morgen / 10) * 10;
            }
        }

        if (captchaStyle === 'rodina') { rodinaOpen(); blindArm(); return; }
        let canvas = document.getElementById('captchaCanvas');
        let ctx = canvas.getContext('2d');

        const azBig = document.body.classList.contains('az-new');
        canvas.width = azBig ? 501 : 365;
        canvas.height = azBig ? 137 : 100;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#5b7c87";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        let captchaText = morgen + "";

        if (document.body.classList.contains('az-new')) {
            drawBlockCaptcha(ctx, captchaText.substring(0, firstSymbolTrainingStatus ? 1 : 5), canvas.width, canvas.height);
        } else if (firstSymbolTrainingStatus) {
            let digit = parseInt(captchaText[0]);
            let posX = canvas.width / 2;
            let posY = canvas.height / 2;
            drawSevenSegmentDigit(ctx, digit, posX, posY, 80);
        } else {
            for (let i = 0; i < 5; i++) {
                let digit = captchaText[i];
                let posX = 52.5 + i * 65;
                let posY = canvas.height / 2;
                drawSevenSegmentDigit(ctx, parseInt(digit), posX, posY, 70);
            }
        }

        if (abOn()) abNoise(ctx, canvas.width, canvas.height, '#1a222d', '#5b7c87', 3, 40, 18);
        document.getElementsByClassName('captchaDiv')[0].style.display = 'block';
        document.getElementsByClassName('typeDiv')[0].style.display = 'block';
        capAnchor();
        blindArm();
        document.getElementById('shlepacomeback').disabled = false;
        if (document.body.classList.contains('mob')) {
            const si = document.getElementById('shlepacomeback');
            if (kbEff() === 'sys') {
                si.readOnly = false;
                si.maxLength = firstSymbolTrainingStatus ? 1 : 5;
                document.getElementById('azPad').style.display = 'none';
                try { si.focus({preventScroll: true}); } catch (e) { si.focus(); }
            } else {
                si.readOnly = true;
                document.getElementById('azPad').style.display = 'grid';
            }
        } else {
            document.getElementById('shlepacomeback').readOnly = false;
            document.getElementById('shlepacomeback').focus();
        }
    }

    function azDigit(n, ts) { lagInput(function(late) { azDigitApply(n, late ? 0 : ts); }); }

    function azTypeApply(ch, ts) {
        if (!captchaStatus || captchaStyle !== 'arizona') return;
        const si = document.getElementById('shlepacomeback');
        si.value += ch;
        lagShown = si.value;
        firstTime(ts);
    }

    function azDigitApply(n, ts) {
        if (!captchaStatus || captchaStyle !== 'arizona') return;
        const inp = document.getElementById('shlepacomeback');
        const L = firstSymbolTrainingStatus ? 1 : 5;
        if (inp.value.length >= L) return;
        inp.value += n;
        lagShown = inp.value;
        firstTime(ts);
        if (inp.value.length >= L) captchaClose(1, ts);
    }

    function drawBlockDigit(ctx, digit, x, y, w, h, th, tv, mk) {
        if (digit === 1) { ctx.fillRect(x + (w - tv) / 2, y, tv, h); return; }
        const segs = RSEG[digit] || '';
        const m = y + (h - th) * mk;
        const up = m + th - y;
        const dn = y + h - m;
        const R = {
            a: [x, y, w, th],
            b: [x + w - tv, y, tv, up],
            c: [x + w - tv, m, tv, dn],
            d: [x, y + h - th, w, th],
            e: [x, m, tv, dn],
            f: [x, y, tv, up],
            g: [x, m, w, th]
        };
        for (let i = 0; i < segs.length; i++) {
            const r = R[segs[i]];
            ctx.fillRect(r[0], r[1], r[2], r[3]);
        }
    }

    function drawBlockCaptcha(ctx, text, W, H) {
        const n = text.length;
        const k = W / 365;
        const LW = 365, LH = H / k;
        ctx.save();
        ctx.scale(k, k);
        ctx.fillStyle = '#1a222d';
        for (let i = 0; i < n; i++) {
            let w, h, x, y;
            if (n === 1) {
                h = LH * rrnd(0.8, 0.88);
                w = h * rrnd(0.76, 0.82);
                x = (LW - w) / 2 + rrnd(-3, 3);
                y = (LH - h) / 2 + rrnd(-2, 2);
            } else {
                w = rrnd(63, 67.5);
                h = rrnd(77, 88);
                x = 9 + i * 69.6 + rrnd(-1.8, 1.8);
                x = Math.min(x, LW - 11 - w);
                y = rrnd(2.5, Math.min(8.5, LH - 6 - h));
            }
            const th = h * rrnd(0.10, 0.14);
            const tv = w * rrnd(0.17, 0.225);
            if (abOn()) {
                ctx.save();
                ctx.translate(x + w / 2, y + h / 2);
                ctx.rotate(rrnd(-0.05, 0.05));
                ctx.transform(1, 0, rrnd(-0.06, 0.06), 1, 0, 0);
                ctx.translate(-(x + w / 2), -(y + h / 2));
                drawBlockDigit(ctx, parseInt(text[i], 10), x, y, w, h, th, tv, rrnd(0.44, 0.5));
                ctx.restore();
            } else drawBlockDigit(ctx, parseInt(text[i], 10), x, y, w, h, th, tv, rrnd(0.44, 0.5));
        }
        ctx.restore();
    }

    function drawSevenSegmentDigit(ctx, digit, x, y, size) {
        const segments = {
            0: [1, 1, 1, 1, 1, 1, 0],
            1: [0, 1, 1, 0, 0, 0, 0],
            2: [1, 1, 0, 1, 1, 0, 1],
            3: [1, 1, 1, 1, 0, 0, 1],
            4: [0, 1, 1, 0, 0, 1, 1],
            5: [1, 0, 1, 1, 0, 1, 1],
            6: [1, 0, 1, 1, 1, 1, 1],
            7: [1, 1, 1, 0, 0, 0, 0],
            8: [1, 1, 1, 1, 1, 1, 1],
            9: [1, 1, 1, 1, 0, 1, 1]
        };

        const segmentState = segments[digit] || [0, 0, 0, 0, 0, 0, 0];

        const segWidth = size * 0.16;
        const segLength = size * 0.7;

        ctx.fillStyle = "#222E39";
        ctx.strokeStyle = "#222E39";
        ctx.lineWidth = segWidth;
        ctx.lineCap = 'round';

        if (segmentState[0]) {
            ctx.beginPath();
            ctx.moveTo(x - segLength / 2 + segWidth / 2, y - size / 2 + segWidth / 2);
            ctx.lineTo(x + segLength / 2 - segWidth / 2, y - size / 2 + segWidth / 2);
            ctx.stroke();
        }

        if (segmentState[1]) {
            ctx.beginPath();
            ctx.moveTo(x + segLength / 2 - segWidth / 2, y - size / 2 + segWidth);
            ctx.lineTo(x + segLength / 2 - segWidth / 2, y - segWidth / 2);
            ctx.stroke();
        }

        if (segmentState[2]) {
            ctx.beginPath();
            ctx.moveTo(x + segLength / 2 - segWidth / 2, y + segWidth / 2);
            ctx.lineTo(x + segLength / 2 - segWidth / 2, y + size / 2 - segWidth);
            ctx.stroke();
        }

        if (segmentState[3]) {
            ctx.beginPath();
            ctx.moveTo(x - segLength / 2 + segWidth / 2, y + size / 2 - segWidth / 2);
            ctx.lineTo(x + segLength / 2 - segWidth / 2, y + size / 2 - segWidth / 2);
            ctx.stroke();
        }

        if (segmentState[4]) {
            ctx.beginPath();
            ctx.moveTo(x - segLength / 2 + segWidth / 2, y + segWidth / 2);
            ctx.lineTo(x - segLength / 2 + segWidth / 2, y + size / 2 - segWidth);
            ctx.stroke();
        }

        if (segmentState[5]) {
            ctx.beginPath();
            ctx.moveTo(x - segLength / 2 + segWidth / 2, y - size / 2 + segWidth);
            ctx.lineTo(x - segLength / 2 + segWidth / 2, y - segWidth / 2);
            ctx.stroke();
        }

        if (segmentState[6]) {
            ctx.beginPath();
            ctx.moveTo(x - segLength / 2 + segWidth / 2, y);
            ctx.lineTo(x + segLength / 2 - segWidth / 2, y);
            ctx.stroke();
        }
    }

    function captchaClose(cType, ts) {
        lagQ.length = 0; clearTimeout(lagQT); lagQT = null;
        distStop();
        document.body.classList.remove('cap-on');
        if (isMobile) document.body.classList.remove('captcha-open');
        firstSymbolStatus = 0;
        modeChange = 0;
        captchaStatus = 0;
        rodinaHide();
        let captchaValid = 0;
        let timeReact = '';
        let cValue = document.getElementById('shlepacomeback').value;
        let captchaTime = Math.max(0.001, parseFloat(((evT(ts) - captchaTimer) / 1000).toFixed(3)));
        let captchaData = cValue;
        if (cType != 1 && mode === 4 && svState === 3) svOver('капча закрыта');
        if (cType != 1 && mode === 5 && spState === 1) spAbort();

        if (cType == 1) {
            let expectedCaptcha = morgen + "";
            let userInput = captchaData;
            let blRec = false;

            if (firstSymbolTrainingStatus) {
                captchaValid = (expectedCaptcha[0] == userInput[0]);

                cfFirstTotal++;
                localStorage.setItem("cf_first_total", cfFirstTotal);

                if (captchaValid) {
                    cfFirstHits++;
                    cfFirstTimeCnt++;
                    cfFirstTimeSum += captchaTime;

                    localStorage.setItem("cf_first_hits", cfFirstHits);
                    localStorage.setItem("cf_first_time_cnt", cfFirstTimeCnt);
                    localStorage.setItem("cf_first_time_sum", cfFirstTimeSum);
                }
            } else {
                captchaValid = (expectedCaptcha == userInput);

                if (capBlind) {
                    if (captchaValid) { const bb = blindBest(); blRec = bb < 0 || captchaTime < bb; }
                } else if (!capFx()) {
                cfNormTotal++;
                localStorage.setItem("cf_norm_total", cfNormTotal);

                if (captchaValid) {
                    cfNormHits++;
                    cfNormTimeCnt++;
                    cfNormFirstCnt++;
                    cfNormTimeSum += captchaTime;
                    cfNormFirstSum += firstSymbol;

                    localStorage.setItem("cf_norm_hits", cfNormHits);
                    localStorage.setItem("cf_norm_time_cnt", cfNormTimeCnt);
                    localStorage.setItem("cf_norm_first_cnt", cfNormFirstCnt);
                    localStorage.setItem("cf_norm_time_sum", cfNormTimeSum);
                    localStorage.setItem("cf_norm_first_sum", cfNormFirstSum);
                }
                }
            }

            if (onl && window.CFB.onAnswer) window.CFB.onAnswer(userInput);
            updateStatisticsDisplay();
            if (!capFx()) cfRecord(captchaValid, captchaTime, expectedCaptcha, userInput);
            if (mode === 4) svResult(captchaValid);
            if (mode === 5) spResult(captchaValid, captchaTime);

            if (mode == 1) timeReact = ", открыта за " + reaction + "s";

            if (paydayMode !== 'normal' && paydayStatus && botTimer) {
                const total = parseFloat(((Date.now() - reactionTimer) / 1000).toFixed(3));
                if (botWho) {
                    if (captchaValid && total < botCurrent) {
                        typeChat(`Ты обогнал ботов! Ваше время: ${total}s (быстрейший: ${botWho}, ${botCurrent.toFixed(2)}s)`);
                    } else if (captchaValid) {
                        typeChat(`[Боты] ${botWho} оказался быстрее! Ваше время: ${total}s (бот: ${botCurrent.toFixed(2)}s)`);
                    } else {
                        typeChat(`[Боты] ${botWho} забрал дом, пока ты ошибался в капче!`);
                    }
                } else if (captchaValid && total < botCurrent) {
                    typeChat(`Ты обогнал великого Cap_Fight! Ваше время: ${total}s (бот: ${botCurrent.toFixed(2)}s)`);
                } else if (captchaValid) {
                    typeChat(`Cap_Fight чет на изи тебя выебал! Ваше время: ${total}s (бот: ${botCurrent.toFixed(2)}s)`);
                } else {
                    typeChat(`Cap_Fight забрал дом, пока ты ошибался в капче!`);
                }
            }

            let isRecord = false;
            if (blRec) isRecord = true;
            if (captchaValid) {
                if (firstSymbolTrainingStatus) {
                    if (captchaTime < cfFirstBest || cfFirstBest == -1) {
                        isRecord = true;
                        cfFirstBest = captchaTime;
                        localStorage.setItem("cf_first_best", cfFirstBest);
                        newRecordX();
                        addRec('cf_recs_f', recFirst, cfFirstBest);
                    }
                } else if (!capBlind && !capFx()) {
                    if (captchaTime < cfNormBest || cfNormBest == -1) {
                        isRecord = true;
                        cfNormBest = captchaTime;
                        localStorage.setItem("cf_norm_best", cfNormBest);
                        newRecordX();
                        addRec('cf_recs_n', recNormal, cfNormBest);
                    }
                }
            };

            if (captchaValid && !firstSymbolTrainingStatus && (onl || fakeStatus != 1) && mode < 3 && (expectedCaptcha.length === 5 || (isMobile && captchaStyle === 'rodina' && expectedCaptcha.length === 7)) && window.CFB.onSolo) window.CFB.onSolo(captchaTime, captchaStyle, !capBlind && !capLagFx && !capDist && (onl || !weakStatus) && !captchaLagStatus, isRecord);

            if (firstSymbolTrainingStatus) {
                let morgenString = morgen + "";
                typeChat((isRecord ? "[РЕКОРД] " : "") + "Первый символ введен " + (captchaValid ? "" : "не") + "верно (" + morgenString[0] + '|' + (captchaData[0] || 'нет') + ') за ' + captchaTime + "s (первая цифра: " + (firstSymbol != 0 ? firstSymbol + "s" : "нет") + (mode == 1 ? timeReact : "") + ")");
            } else {
                typeChat((isRecord ? "[РЕКОРД] " : "") + "Капча введена " + (captchaValid ? "" : "не") + "верно (" + expectedCaptcha + '|' + captchaData + ') за ' + captchaTime + "s (первая цифра: " + (firstSymbol != 0 ? firstSymbol + "s" : "нет") + (mode == 1 ? timeReact : "") + ")" + (capBlind ? " [слепой]" : "") + (capLagFx ? lagTag() : "") + (capDist ? " [отвлечение; в статистику не идёт]" : ""));
            }
        }

        document.getElementsByClassName('captchaDiv')[0].style.display = 'none';
        document.getElementsByClassName('typeDiv')[0].style.display = 'none';
        document.getElementById('shlepacomeback').value = null;
        document.getElementById('shlepacomeback').disabled = true;
        document.getElementById('shlepacomeback').readOnly = false;
        document.getElementById('shlepacomeback').removeAttribute('maxlength');
        document.getElementById('azPad').style.display = 'none';
        let canvas = document.getElementById("captchaCanvas");
        let ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (mode == 1) {
            timeReact = ", открыта за " + reaction + "s";
            paydayOff();
            if (!stopStatus) {
                if (!paydayDo) {
                    paydayGo()
                }
            }
        };

        firstSymbol = 0;
        if (mode == 2) {
            if (modeFcaptchaRequired) {
                captchaOpen();
            }
        }
    }

    const RSEG = {0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgecd',7:'abc',8:'abcdefg',9:'abcdfg'};
    const rrnd = function(a, b) { return a + Math.random() * (b - a); };

    const ANTIBOT = true;
    const abOn = function() { return ANTIBOT; };
    function abNoise(c, W, H, ink, bg, nLines, nSpecks, nHoles) {
        c.save();
        c.lineCap = 'round';
        for (let i = 0; i < nLines; i++) {
            c.globalAlpha = rrnd(0.16, 0.3);
            c.strokeStyle = ink;
            c.lineWidth = rrnd(0.8, 1.6);
            c.beginPath();
            const y0 = rrnd(0.1, 0.9) * H, y1 = rrnd(0.1, 0.9) * H;
            c.moveTo(rrnd(0, 0.08) * W, y0);
            c.bezierCurveTo(rrnd(0.25, 0.4) * W, rrnd(0, 1) * H, rrnd(0.6, 0.75) * W, rrnd(0, 1) * H, rrnd(0.92, 1) * W, y1);
            c.stroke();
        }
        for (let i = 0; i < nSpecks; i++) {
            c.globalAlpha = rrnd(0.2, 0.5);
            c.fillStyle = ink;
            c.beginPath();
            c.arc(rrnd(0, W), rrnd(0, H), rrnd(0.6, 1.5), 0, 6.2832);
            c.fill();
        }
        c.globalAlpha = 1;
        c.fillStyle = bg;
        for (let i = 0; i < nHoles; i++) {
            c.beginPath();
            c.arc(rrnd(0.05, 0.95) * W, rrnd(0.15, 0.85) * H, rrnd(0.5, 1.1), 0, 6.2832);
            c.fill();
        }
        c.restore();
    }

    function rodinaDigit(x, d) {
        const s = 608 / 561 * 0.985;
        const DX = rpAlt ? 50 : 50 * s, DY = rpAlt ? 40.5 : 40 * s * 0.955, Lh = rpAlt ? 44 : 42 * s, Lv = rpAlt ? 39.5 : 37 * s;
        const T = rpAlt ? 15 : 14 * s, Tv = rpAlt ? 17 : T;
        const ox = d.cx - DX / 2, oy = d.cy - DY;
        const P = {a:['h',ox+DX/2,oy], g:['h',ox+DX/2,oy+DY], d:['h',ox+DX/2,oy+2*DY], f:['v',ox,oy+DY/2], b:['v',ox+DX,oy+DY/2], e:['v',ox,oy+1.5*DY], c:['v',ox+DX,oy+1.5*DY]};
        const segs = RSEG[d.n];
        for (let i = 0; i < segs.length; i++) {
            const p = P[segs[i]];
            const ab = !rpAlt && abOn(), jx = ab ? rrnd(-0.9, 0.9) : 0, jy = ab ? rrnd(-0.9, 0.9) : 0, kk = ab ? rrnd(0.96, 1.04) : 1;
            if (ab) x.globalAlpha = rrnd(0.86, 1);
            const h = p[0] === 'h', w = h ? Lh * kk : Tv, ht = h ? T : Lv * kk;
            const px = p[1] - w / 2 + jx, py = p[2] - ht / 2 + jy;
            if (rpAlt) { x.fillStyle = segColor; x.fillRect(px, py, w, ht); }
            else x.drawImage(segPick(p[0]), px, py, w, ht);
            if (ab) x.globalAlpha = 1;
        }
    }

    function rodinaFit() {
        const s = Math.min(innerWidth * 0.96 / 669, innerHeight / 1080 * 1.25) * rpScale / 100;
        const k = Math.min(s, innerWidth * 0.98 / 669);
        document.getElementById('rpWrap').style.cssText = 'width:' + (669 * k) + 'px;height:' + (393 * k) + 'px';
        document.querySelector('#rodinaPanel .rp').style.transform = 'scale(' + k + ')';
    }

    function rodinaInput() {
        let h = '';
        for (let i = 0; i < rpInput.length; i++) h += '<span>' + rpInput[i] + '</span>';
        h += '<s></s>';
        document.getElementById('rpInput').innerHTML = h;
        document.getElementById('rpMobIn').innerHTML = h;
    }

    function rpMobSeg(el, c) {
        el.textContent = '';
        const cv = document.createElement('canvas');
        cv.width = 608; cv.height = 146;
        cv.style.cssText = 'display:block;width:100%;height:auto';
        el.appendChild(cv);
        const x = cv.getContext('2d'), gap = Math.min(110, 560 / c.length);
        x.drawImage(RP.bg, 0, 0, 608, 146);
        if (abOn()) abNoise(x, 608, 146, segColor, '#000', 3, 34, 0);
        for (let i = 0; i < c.length; i++) rodinaDigit(x, {n: parseInt(c[i]), cx: 304 + (i - (c.length - 1) / 2) * gap, cy: 73});
    }

    function rpMobDraw(c) {
        const el = gid('rpMobCode');
        el.style.background = rpAlt ? '#000' : '';
        if (rpAlt) { rpMobSeg(el, String(c)); return; }
        if (!abOn()) { el.textContent = c; return; }
        el.textContent = '';
        const cs = getComputedStyle(el);
        const fs = parseFloat(cs.fontSize) || 36;
        const W = Math.max(80, el.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0));
        const H = Math.round(fs * 1.2);
        const dpr = Math.min(window.devicePixelRatio || 1, 3);
        const cv = document.createElement('canvas');
        cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
        cv.style.cssText = 'display:block;width:100%;height:' + H + 'px';
        el.appendChild(cv);
        const x = cv.getContext('2d');
        x.setTransform(dpr, 0, 0, dpr, 0, 0);
        x.font = cs.fontWeight + ' ' + fs + 'px ' + cs.fontFamily;
        x.textAlign = 'center'; x.textBaseline = 'middle';
        const col = cs.color, dw = x.measureText('0').width + fs * 0.06, x0 = (W - dw * c.length) / 2 + dw / 2;
        for (let i = 0; i < c.length; i++) {
            x.save();
            x.translate(x0 + i * dw + rrnd(-fs * 0.03, fs * 0.03), H / 2 + rrnd(-fs * 0.05, fs * 0.05));
            x.rotate(rrnd(-0.08, 0.08));
            x.transform(1, 0, rrnd(-0.07, 0.07), 1, 0, 0);
            const q = rrnd(0.95, 1.05);
            x.scale(q, q);
            x.globalAlpha = rrnd(0.88, 1);
            x.fillStyle = col;
            x.fillText(c[i], 0, 0);
            x.restore();
        }
        abNoise(x, W, H, col, col, 3, 26, 0);
    }

    function rodinaOpen() {
        const L = firstSymbolTrainingStatus ? 1 : (fakeStatus == 1 ? 5 : (isMobile ? 7 : 5));
        let c = '';
        if (fakeStatus == 1) c = String(fCaptcha);
        else for (let i = 0; i < L; i++) c += getRandomInt(0, 10);
        if (autoZeroStatus && L > 1 && fakeStatus != 1) c = c.substring(0, L - 1) + '0';
        morgen = c; rpCode = c; rpInput = ''; rpErr = 0; rpActive = 1;
        const panel = document.getElementById('rodinaPanel');
        panel.classList.toggle('mob', isMobile);
        panel.querySelector('.rp').style.background = rpAlt ? '#000' : '';
        if (isMobile) {
            document.getElementById('rpMobCode').textContent = '';
        } else {
            rpDigits = [];
            for (let i = 0; i < L; i++) rpDigits.push({n: parseInt(c[i]), cx: L === 1 ? 304 : 608 * (i + 0.5) / L + rrnd(-14, 24), cy: 73 + rrnd(-8, 12)});
            const cv = document.getElementById('rpCanvas'), x = cv.getContext('2d');
            x.setTransform(2, 0, 0, 2, 0, 0);
            x.drawImage(RP.bg, 0, 0, 608, 146);
            if (abOn() && rpAlt) abNoise(x, 608, 146, segColor, '#000', 3, 34, 0);
            rpDigits.forEach(function(d) {
                if (abOn() && !rpAlt) {
                    x.save();
                    x.translate(d.cx, d.cy);
                    x.rotate(rrnd(-0.06, 0.06));
                    x.transform(1, 0, rrnd(-0.07, 0.07), 1, 0, 0);
                    const q = rrnd(0.94, 1.06);
                    x.scale(q, q);
                    x.translate(-d.cx, -d.cy);
                    rodinaDigit(x, d);
                    x.restore();
                } else rodinaDigit(x, d);
            });
            if (abOn() && !rpAlt) abNoise(x, 608, 146, segColor, '#0b1014', 3, 34, 0);
        }
        document.getElementById('shlepacomeback').value = '';
        document.getElementById('rpToast').innerHTML = '';
        rpSys = (isMobile && kbEff() === 'sys') ? 1 : 0;
        panel.classList.toggle('sys', !!rpSys);
        const hid = document.getElementById('rpHid');
        hid.value = '';
        panel.style.display = 'flex';
        if (isMobile) rpMobDraw(c);
        if (!isMobile) rodinaFit();
        rodinaInput();
        if (rpSys) { try { hid.focus({preventScroll: true}); } catch (e) { hid.focus(); } }
        capAnchor();
    }

    function rodinaHide() {
        rpActive = 0;
        rpSys = 0;
        const hid = document.getElementById('rpHid');
        if (hid) { hid.value = ''; hid.blur(); }
        const p = document.getElementById('rodinaPanel');
        if (p) p.style.display = 'none';
    }

    function rodinaToast(text) {
        const t = document.getElementById('rpToast');
        t.innerHTML = '<i>✕</i><div><b>Ошибка</b><span>' + text + '</span></div>';
        clearTimeout(rodinaToast.t);
        rodinaToast.t = setTimeout(function() { t.innerHTML = ''; }, 2600);
    }

    function rodinaDigitPress(n, ts) { lagInput(function(late) { rodinaDigitApply(n, late ? 0 : ts); }); }

    function rodinaDigitApply(n, ts) {
        if (!rpActive) return;
        const L = rpCode.length, inp = document.getElementById('shlepacomeback');
        if (n === rpCode[rpInput.length]) {
            rpInput += n; inp.value = rpInput; firstTime(ts); rodinaInput();
            if (rpInput.length >= L) captchaClose(1, ts);
        } else {
            rpErr++;
            if (rpErr >= (L === 1 ? 1 : 2)) {
                rodinaToast('Вы неправильно ввели код');
                inp.value = rpInput + n;
                captchaClose(1, ts);
            } else {
                rodinaToast('Вы неправильно ввели капчу, попробуйте ещё раз');
            }
        }
    }

    function rodinaKey(e) {
        if (e.repeat) return;
        const m = /^(?:Digit|Numpad)(\d)$/.exec(e.code);
        if (m) { rpKeyT = Date.now(); rodinaDigitPress(m[1], e.timeStamp); }
        else if (e.code === 'Escape') { if (!fastExit()) captchaClose(0); }
        else if (e.code === 'Backspace') { if (!rpSys) captchaClose(0); }
    }

    function styleLabel() {
        const sw = document.getElementById('styleSwitch');
        sw.setAttribute('data-s', captchaStyle);
        sw.querySelectorAll('button').forEach(function(b) { b.classList.toggle('on', b.getAttribute('data-s') === captchaStyle); });
        document.body.classList.toggle('rp-house', captchaStyle === 'rodina');
    }

    let rhState = '', rhCost = 0, rhDoor = 0;
    const RH_PAL = {g: ['#14d014', '#2cf02c'], y: ['#ff980a', '#ffb326'], r: ['#ee0f0f', '#ff2a2a']};

    function rhHex(h) { return [parseInt(h.substring(1, 3), 16), parseInt(h.substring(3, 5), 16), parseInt(h.substring(5, 7), 16)]; }

    let rhRgb = RH_PAL.g.map(rhHex);

    const RH_MESH = (function() {
        const W = 0.5, D = 0.5, Z = 0.6, Ye = 0.72, R = 1.4, Rx = 0.58;
        const H = R - (R - Ye) * (D / Z);
        const yr = function(z) { return R - (R - Ye) * (Math.abs(z) / Z); };
        const T = 1.64, cx0 = -0.4, cx1 = -0.14, cz0 = 0.1, cz1 = 0.32;
        const b1 = yr(cz1), b0 = yr(cz0);
        return [
            {c: 0, p: [[-W, 0, D], [W, 0, D], [W, H, D], [-W, H, D]]},
            {c: 0, p: [[W, 0, -D], [-W, 0, -D], [-W, H, -D], [W, H, -D]]},
            {c: 0, p: [[W, 0, D], [W, 0, -D], [W, H, -D], [W, H, D]]},
            {c: 0, p: [[-W, 0, -D], [-W, 0, D], [-W, H, D], [-W, H, -D]]},
            {c: 0, p: [[W, H, D], [W, H, -D], [W, R, 0]]},
            {c: 0, p: [[-W, H, -D], [-W, H, D], [-W, R, 0]]},
            {c: 1, p: [[-Rx, Ye, Z], [Rx, Ye, Z], [Rx, R, 0], [-Rx, R, 0]]},
            {c: 1, p: [[Rx, Ye, -Z], [-Rx, Ye, -Z], [-Rx, R, 0], [Rx, R, 0]]},
            {c: 1, p: [[cx0, b1, cz1], [cx1, b1, cz1], [cx1, T, cz1], [cx0, T, cz1]]},
            {c: 1, p: [[cx1, b1, cz1], [cx1, b0, cz0], [cx1, T, cz0], [cx1, T, cz1]]},
            {c: 1, p: [[cx0, b0, cz0], [cx0, b1, cz1], [cx0, T, cz1], [cx0, T, cz0]]},
            {c: 1, p: [[cx1, b0, cz0], [cx0, b0, cz0], [cx0, T, cz0], [cx1, T, cz0]]},
            {c: 1, p: [[cx0, T, cz1], [cx1, T, cz1], [cx1, T, cz0], [cx0, T, cz0]]}
        ];
    })();

    function rhDraw(t) {
        requestAnimationFrame(rhDraw);
        const cv = gid('rhCv');
        if (!cv || !cv.offsetParent) return;
        const x = cv.getContext('2d'), S = cv.width, sc = S * 0.34;
        const a = t * 0.0021, ca = Math.cos(a), sa = Math.sin(a), cp = Math.cos(0.5), sp = Math.sin(0.5);
        const L = [-0.4, 0.8, 0.45], ll = Math.sqrt(L[0] * L[0] + L[1] * L[1] + L[2] * L[2]);
        const out = [];
        RH_MESH.forEach(function(f) {
            const q = f.p.map(function(p) {
                const X = p[0] * ca + p[2] * sa, Zr = -p[0] * sa + p[2] * ca, Y = p[1] - 0.82;
                return [X, Y * cp - Zr * sp, Y * sp + Zr * cp];
            });
            const u = [q[1][0] - q[0][0], q[1][1] - q[0][1], q[1][2] - q[0][2]], v = [q[2][0] - q[0][0], q[2][1] - q[0][1], q[2][2] - q[0][2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            if (n[2] <= 0) return;
            const nl = Math.sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]);
            const d = Math.max(0, (n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / (nl * ll));
            let z = 0;
            q.forEach(function(w) { z += w[2]; });
            out.push({q: q, k: 0.5 + 0.62 * d, c: f.c, z: z / q.length});
        });
        out.sort(function(m, n) { return m.z - n.z; });
        x.clearRect(0, 0, S, S);
        x.lineJoin = 'round';
        x.lineWidth = S * 0.02;
        x.strokeStyle = '#050505';
        out.forEach(function(f) {
            const c = rhRgb[f.c];
            x.fillStyle = 'rgb(' + Math.min(255, Math.round(c[0] * f.k)) + ',' + Math.min(255, Math.round(c[1] * f.k)) + ',' + Math.min(255, Math.round(c[2] * f.k)) + ')';
            x.beginPath();
            f.q.forEach(function(w, i) {
                const px = S / 2 + w[0] * sc, py = S / 2 - w[1] * sc;
                if (i) x.lineTo(px, py); else x.moveTo(px, py);
            });
            x.closePath();
            x.fill();
            x.stroke();
        });
    }

    function rhMoney(n) {
        const s = String(n);
        let o = '';
        for (let i = 0; i < s.length; i++) {
            if (i && (s.length - i) % 3 === 0) o += '.';
            o += s[i];
        }
        return o;
    }

    function rhSync() {
        const box = gid('rhSale');
        if (!box) return;
        const sale = gid('homeGos').style.display === 'block';
        const occ = !sale && gid('homeNotGos').style.display === 'block';
        const st = sale ? 'g' : occ ? 'o' : '';
        if (st !== rhState) {
            if (st === 'g') rhCost = (3000 + Math.floor(Math.random() * 92000)) * 1000;
            if (st === 'o') rhDoor = Math.random() < 0.5 ? 0 : 1;
            rhState = st;
        }
        box.classList.toggle('off', !st);
        if (!st) return;
        box.className = (sale ? 'st-g' : rhDoor ? 'st-r' : 'st-y');
        rhRgb = RH_PAL[sale ? 'g' : rhDoor ? 'r' : 'y'].map(rhHex);
        gid('rhNum').textContent = '№' + (sale ? gid('numberG').textContent : gid('number').textContent);
        gid('rhK2').textContent = sale ? 'Стоимость:' : 'Владелец:';
        gid('rhV2').textContent = sale ? rhMoney(rhCost) + ' руб.' : gid('owner').textContent;
    }

    function segSync() {
        const b = document.getElementById('segColorBtn');
        if (!b) return;
        b.style.display = captchaStyle === 'rodina' ? '' : 'none';
        const i = b.querySelector('.segSw');
        if (i) i.style.background = segColor;
    }

    const SEG_PRESETS = ['#ffffff', '#25e04a', '#ff3b3b', '#ffd23f', '#2cdddc', '#3b82f6', '#a855f7', '#ff5fa2', '#ff8a1f', '#b6ff3b'];

    function segH2R(h, sa, v) {
        const f = function(n) { const k = (n + h / 60) % 6; return v - v * sa * Math.max(0, Math.min(k, 4 - k, 1)); };
        return [Math.round(f(5) * 255), Math.round(f(3) * 255), Math.round(f(1) * 255)];
    }
    function segHex(h, sa, v) { return '#' + segH2R(h, sa, v).map(function(n) { return (n < 16 ? '0' : '') + n.toString(16); }).join(''); }
    function segHsv(hex) {
        const r = parseInt(hex.substr(1, 2), 16) / 255, g = parseInt(hex.substr(3, 2), 16) / 255, b = parseInt(hex.substr(5, 2), 16) / 255;
        const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
        let h = 0;
        if (d) h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
        return [h * 60, mx ? d / mx : 0, mx];
    }

    function segPreview(cv) {
        const g = cv.getContext('2d'), W = cv.width, H = cv.height;
        g.clearRect(0, 0, W, H);
        if (RP.bg && RP.bg.complete && RP.bg.naturalWidth) g.drawImage(RP.bg, 0, 0, W, H);
        else { g.fillStyle = '#101014'; g.fillRect(0, 0, W, H); }
        const s = 608 / 561 * 0.985, DX = 50 * s, DY = 40 * s * 0.955, Lh = 42 * s, Lv = 37 * s, T = (rpAlt ? 15.5 : 14) * s;
        const k = H / 146 * 0.9, nums = [3, 8, 5, 0, 7], gap = DX * 1.6 * k, x0 = W / 2 - gap * (nums.length - 1) / 2;
        const hI = segTint('h', segColor), vI = segTint('v', segColor);
        nums.forEach(function(n, idx) {
            const ox = x0 + idx * gap - DX * k / 2, oy = H / 2 - DY * k;
            const P = {a:['h',ox+DX*k/2,oy], g:['h',ox+DX*k/2,oy+DY*k], d:['h',ox+DX*k/2,oy+2*DY*k], f:['v',ox,oy+DY*k/2], b:['v',ox+DX*k,oy+DY*k/2], e:['v',ox,oy+1.5*DY*k], c:['v',ox+DX*k,oy+1.5*DY*k]};
            RSEG[n].split('').forEach(function(l) {
                const p = P[l];
                if (rpAlt) {
                    const w = (p[0] === 'h' ? Lh : T) * k, ht = (p[0] === 'h' ? T : Lv) * k;
                    g.fillStyle = segColor; g.fillRect(p[1] - w / 2, p[2] - ht / 2, w, ht);
                }
                else if (p[0] === 'h') g.drawImage(hI, p[1] - Lh * k / 2, p[2] - T * k / 2, Lh * k, T * k);
                else g.drawImage(vI, p[1] - T * k / 2, p[2] - Lv * k / 2, T * k, Lv * k);
            });
        });
    }

    let segOv = null;
    function segPickerOpen() {
        if (captchaStatus) { typeChat('Закройте капчу, чтобы сменить цвет цифр'); return; }
        if (!segOv) {
            segOv = document.createElement('div');
            segOv.id = 'segPick';
            segOv.innerHTML = '<div class="spCard"><div class="spHead"><b>Цвет цифр</b><button type="button" class="spX" aria-label="Закрыть">✕</button></div>' +
                '<canvas class="spPrev" width="640" height="190"></canvas>' +
                '<div class="spSV"><i class="spKnob"></i></div>' +
                '<div class="spHue"><i class="spKnob"></i></div>' +
                '<div class="spRow"><label class="spHex"><span>#</span><input type="text" maxlength="7" spellcheck="false" autocomplete="off" autocapitalize="off"></label>' +
                (window.EyeDropper ? '<button type="button" class="spEye" title="Пипетка" aria-label="Пипетка"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/></svg></button>' : '') + '</div>' +
                '<div class="spSw">' + SEG_PRESETS.map(function(c) { return '<button type="button" data-c="' + c + '" style="background:' + c + '" aria-label="' + c + '"></button>'; }).join('') + '</div>' +
                '<div class="spBtns"><button type="button" class="spReset">Белый</button><button type="button" class="spOk">Готово</button></div></div>';
            document.body.appendChild(segOv);
        }
        const q = function(sel) { return segOv.querySelector(sel); };
        const sv = q('.spSV'), hu = q('.spHue'), inp = q('.spHex input'), prev = q('.spPrev');
        let hsv = segHsv(segColor);
        const paint = function(skipInp) {
            segColor = segHex(hsv[0], hsv[1], hsv[2]);
            sv.style.backgroundColor = 'hsl(' + hsv[0] + ',100%,50%)';
            const ks = sv.firstChild.style; ks.left = hsv[1] * 100 + '%'; ks.top = (1 - hsv[2]) * 100 + '%'; ks.background = segColor;
            const hk = hu.firstChild.style; hk.left = hsv[0] / 360 * 100 + '%'; hk.background = 'hsl(' + hsv[0] + ',100%,50%)';
            if (!skipInp) inp.value = segColor.substr(1);
            q('.spCard').style.setProperty('--sp', segColor);
            segOv.querySelectorAll('.spSw button').forEach(function(b) { b.classList.toggle('on', b.getAttribute('data-c') === segColor); });
            segPreview(prev); segSync();
        };
        const drag = function(el, fn) {
            el.onpointerdown = function(e) {
                e.preventDefault(); el.setPointerCapture(e.pointerId);
                const mv = function(ev) { const r = el.getBoundingClientRect(); fn(Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height))); paint(); };
                mv(e);
                el.onpointermove = mv;
                el.onpointerup = el.onpointercancel = function() { el.onpointermove = null; save(); };
            };
        };
        const save = function() { try { localStorage.setItem('cf_seg', segColor); } catch (e) {} };
        drag(sv, function(x, y) { hsv[1] = x; hsv[2] = 1 - y; });
        drag(hu, function(x) { hsv[0] = x * 359.99; });
        inp.oninput = function() {
            const v = inp.value.replace(/[^0-9a-f]/gi, '').slice(0, 6);
            if (inp.value !== v) inp.value = v;
            if (v.length === 6) { hsv = segHsv('#' + v.toLowerCase()); paint(true); save(); }
        };
        segOv.querySelector('.spSw').onclick = function(e) {
            const b = e.target.closest('button[data-c]'); if (!b) return;
            hsv = segHsv(b.getAttribute('data-c')); paint(); save();
        };
        q('.spReset').onclick = function() { hsv = segHsv('#ffffff'); paint(); save(); };
        const eye = q('.spEye');
        if (eye) eye.onclick = function() { new EyeDropper().open().then(function(r) { hsv = segHsv(r.sRGBHex.toLowerCase()); paint(); save(); }).catch(function() {}); };
        const close = function() {
            save();
            segOv.classList.remove('show');
            window.removeEventListener('keydown', onKey, true);
            window.removeEventListener('keyup', onKey, true);
            window.removeEventListener('keypress', onKey, true);
            typeChat('Цвет цифр: ' + segColor);
        };
        const onKey = function(e) {
            e.stopImmediatePropagation();
            if (e.type === 'keydown' && (e.key === 'Escape' || (e.key === 'Enter' && e.target !== inp))) { e.preventDefault(); close(); }
        };
        window.addEventListener('keydown', onKey, true);
        window.addEventListener('keyup', onKey, true);
        window.addEventListener('keypress', onKey, true);
        q('.spOk').onclick = q('.spX').onclick = close;
        segOv.onmousedown = function(e) { if (e.target === segOv) close(); };
        paint();
        segOv.classList.add('show');
    }

    function azViewSync() {
        const az = captchaStyle === 'arizona';
        segSync();
        document.body.classList.toggle('az-new', az && azNew);
        const b = document.getElementById('azViewBtn');
        if (!b) return;
        b.style.display = '';
        b.textContent = 'Вид капчи: ' + (az ? (azNew ? 'новый' : 'старый') : (rpAlt ? 'замена' : 'обычный'));
        b.classList.toggle('btnSelected', az ? azNew : rpAlt);
    }

    function setAzView(n) {
        if (captchaStatus) { typeChat('Закройте капчу, чтобы сменить вид'); return; }
        azNew = n;
        try { localStorage.setItem('cf_azn', n ? '1' : '0'); } catch (e) {}
        azViewSync();
        typeChat('Вид капчи Аризоны: ' + (n ? 'новый' : 'старый'));
    }

    function setRpView(n) {
        if (captchaStatus) { typeChat('Закройте капчу, чтобы сменить вид'); return; }
        rpAlt = n;
        try { localStorage.setItem('cf_rpv', n ? '1' : '0'); } catch (e) {}
        azViewSync();
        typeChat('Вид капчи Родины: ' + (n ? 'замена' : 'обычный'));
    }

    function setStyle(s) {
        if (captchaStatus) { typeChat('Закройте капчу, чтобы сменить стиль'); return; }
        if (s === captchaStyle) return;
        captchaStyle = s;
        try { localStorage.setItem('cf_style', captchaStyle); } catch (e) {}
        styleLabel();
        azViewSync();
        typeChat('Стиль капчи: ' + (captchaStyle === 'rodina' ? 'Родина' : 'Аризона'));
    }

    function kbLabel() {
        const sw = document.getElementById('kbSwitch');
        if (!sw) return;
        sw.setAttribute('data-s', kbMode);
        sw.querySelectorAll('button').forEach(function(b) { b.classList.toggle('on', b.getAttribute('data-k') === kbMode); });
        document.body.classList.toggle('kb-sys', kbEff() === 'sys');
    }

    function setKb(m) {
        if (captchaStatus) { typeChat('Закройте капчу, чтобы сменить клавиатуру'); return; }
        if (m === kbMode) return;
        kbMode = m;
        try { localStorage.setItem('cf_kb', kbMode); } catch (e) {}
        kbLabel();
        typeChat('Клавиатура капчи: ' + (kbMode === 'sys' ? 'системная (телефона)' : 'экранная'));
    }

    function toggleStyle() { setStyle(captchaStyle === 'rodina' ? 'arizona' : 'rodina'); }

    function syncMob() {
        document.body.classList.toggle('mob', isMobile || innerWidth <= 768 || innerHeight <= 520);
    }

    function initStars() {
        const c = document.getElementById('bgStars'), x = c.getContext('2d');
        let w, h, P = [];
        function rs() {
            w = c.width = innerWidth; h = c.height = innerHeight; P = [];
            const n = Math.min(130, Math.floor(w * h / 10000));
            for (let i = 0; i < n; i++) P.push({x: Math.random() * w, y: Math.random() * h, r: 0.4 + Math.random() * 1.2, v: 0.05 + Math.random() * 0.3});
        }
        rs(); addEventListener('resize', rs);
        (function f() {
            x.clearRect(0, 0, w, h); x.fillStyle = starColor;
            for (const p of P) { p.x -= p.v; if (p.x < 0) p.x = w; x.globalAlpha = 0.2 + p.r / 3; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.283); x.fill(); }
            requestAnimationFrame(f);
        })();
    }

    function initUI() {
        const si = document.getElementById('shlepacomeback');
        si.setAttribute('inputmode', 'numeric'); si.setAttribute('autocomplete', 'off');
        si.addEventListener('keydown', function(e) {
            if (e.key && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.key >= '0' && e.key <= '9')) e.preventDefault();
        });
        si.addEventListener('input', function(ev) {
            const v = si.value; let o = '';
            for (let i = 0; i < v.length; i++) if (v[i] >= '0' && v[i] <= '9') o += v[i];
            if (o !== v) si.value = o;
            if (captchaStatus && captchaStyle === 'arizona') {
                if (lagFxOn() && o.length > lagShown.length && o.substring(0, lagShown.length) === lagShown) {
                    const add = o.substring(lagShown.length);
                    si.value = lagShown;
                    for (let i = 0; i < add.length; i++) (function(ch) { lagInput(function(late) { azTypeApply(ch, late ? 0 : ev.timeStamp); }); })(add[i]);
                } else lagShown = si.value;
            }
        }, true);

        const $ = function(id) { return document.getElementById(id); };
        const num = function(t) { const i = Math.max(t.lastIndexOf(':'), t.lastIndexOf('[')); const m = t.substring(i + 1).match(/-?\d+(?:\.\d+)?/); return m ? parseFloat(m[0]) : 0; };
        const speed = function(v) { return Math.max(0, Math.min(100, (1 - Math.min(v, 3) / 3) * 100)); };
        function statsSync() {
            const gc = $('goodCaptcha').textContent, av = $('average').textContent, af = $('averageFirstSymb').textContent;
            const pct = num(gc);
            $('stPct').textContent = pct + '%'; $('stRing').style.setProperty('--p', pct);
            $('stPctLbl').textContent = gc.indexOf('1-х') > -1 ? 'верных 1-х' : 'верных';
            const a = num(av); $('stAvg').textContent = a > 0 ? a.toFixed(3) + 's' : '—';
            if (af.indexOf('Тренировка') > -1) { $('stFirst').textContent = 'тренинг'; }
            else { const f = num(af); $('stFirst').textContent = f > 0 ? f.toFixed(3) + 's' : '—'; }
            const r = num($('headlineControl').textContent); $('stRec').textContent = r > 0 ? r.toFixed(3) + 's' : '—';
        }
        const mo = new MutationObserver(statsSync);
        ['goodCaptcha', 'average', 'averageFirstSymb', 'headlineControl'].forEach(function(id) { mo.observe($(id), {childList: true, characterData: true, subtree: true}); });
        statsSync();

        const bt = {n: $('modeN'), p: $('modeP'), f: $('modeF'), r: $('modeR'), s: $('modeS'), t: $('modeT'), a: $('modeA')};
        const btn = $('modeBtn'), menu = $('modeMenu'), pdc = $('pdChips');
        cfBuildBotUI(pdc);
        function modeUI() {
            const cur = bt.p.classList.contains('btnSelected') ? 'p' : bt.f.classList.contains('btnSelected') ? 'f' : bt.r.classList.contains('btnSelected') ? 'r' : bt.s.classList.contains('btnSelected') ? 's' : bt.t.classList.contains('btnSelected') ? 't' : bt.a.classList.contains('btnSelected') ? 'a' : 'n';
            menu.querySelectorAll('.mc').forEach(function(c) {
                const k = c.getAttribute('data-k'), on = k === cur;
                c.classList.toggle('on', on);
                c.classList.toggle('dis', k === 'f' && bt.f.style.display === 'none' && !on);
                if (on) {
                    $('modeIcon').innerHTML = c.querySelector('.mi').innerHTML;
                    $('modeName').textContent = c.querySelector('b').textContent;
                    $('modeDesc').textContent = c.querySelector('small').textContent;
                }
            });
            pdc.classList.toggle('show', cur === 'p');
            pdc.querySelectorAll('button').forEach(function(b) { b.classList.toggle('on', b.getAttribute('data-pm') === paydayMode); });
        }
        const mo2 = new MutationObserver(modeUI);
        ['n', 'p', 'f', 'r', 's', 't', 'a'].forEach(function(k) { mo2.observe(bt[k], {attributes: true, attributeFilter: ['class', 'style']}); });
        btn.onclick = function() { btn.classList.toggle('open'); menu.classList.toggle('open'); };
        menu.onclick = function(e) {
            const c = e.target.closest('.mc'); if (!c || c.classList.contains('on') || c.classList.contains('dis')) return;
            if (captchaStatus) {
                if (mode === 2) fastExit();
                else { typeChat('Закройте капчу, чтобы сменить режим'); return; }
            }
            if (c.getAttribute('data-m') !== 'modeN' || mode !== 0) $(c.getAttribute('data-m')).click();
            btn.classList.remove('open'); menu.classList.remove('open'); modeUI();
        };
        pdc.onclick = function(e) {
            const b = e.target.closest('button[data-pm]');
            if (b) { setPaydayMode(b.getAttribute('data-pm')); modeUI(); return; }
            const c = e.target.closest('button[data-bc]');
            if (c) { setBotCount(parseInt(c.getAttribute('data-bc'), 10)); modeUI(); }
        };
        document.addEventListener('click', function(e) { if (!e.target.closest('#modeBtn') && !e.target.closest('#modeMenu')) { btn.classList.remove('open'); menu.classList.remove('open'); } });
        modeUI();
    }

    function controlHide() {
        document.getElementById('control').style.display = 'none';
        document.getElementById('openControl').style.display = 'block';
    }

    function controlOpen() {
        document.getElementById('control').style.display = 'block';
        document.getElementById('openControl').style.display = 'none';
    }
    var ball = document.getElementById('houseSale');
    ball.onmousedown = function(e) {
        var coords = getCoords(ball);
        var shiftX = e.pageX - coords.left;
        var shiftY = e.pageY - coords.top;
        ball.style.position = 'absolute';
        document.body.appendChild(ball);

        function moveAt(e) {
            ball.style.left = e.pageX - shiftX + 'px';
            ball.style.top = e.pageY - shiftY + 'px';
        }
        document.onmousemove = function(e) {
            moveAt(e);
        };
        ball.onmouseup = function() {
            document.onmousemove = null;
            ball.onmouseup = null;
        };
    };

    function getCoords(elem) {
        var box = elem.getBoundingClientRect();
        return {
            top: box.top + pageYOffset,
            left: box.left + pageXOffset
        };
    }

    window.CFB = {
        onAnswer: null, onSolo: null, onForceLeave: null,
        chat: function(t) { typeChat(t); },
        modal: function(on) {
            if (on) { if (statsOpen || captchaStatus) return false; statsOpen = 9; return true; }
            if (statsOpen === 9) statsOpen = 0;
            return true;
        },
        getLook: function() { return {s: captchaStyle, a: azNew}; },
        fx: function(o) {
            if (!onl) return;
            if (!onl.fx) onl.fx = {dl: distLvl, lp: lagPing, cs: captchaLagStatus};
            if (o === null) {
                distLvl = onl.fx.dl; lagPing = onl.fx.lp; captchaLagStatus = onl.fx.cs; onl.fx = null;
                distBtn(); lagBtn();
                return;
            }
            distLvl = o.spam ? 3 : 0;
            lagPing = o.lag ? 200 : 0;
            captchaLagStatus = (lagPing || lagSpike || lagLoss) ? 1 : 0;
        },
        look: function(s, a) {
            if (captchaStatus) return;
            captchaStyle = s === 'arizona' ? 'arizona' : 'rodina';
            if (typeof a === 'boolean') azNew = a;
            styleLabel(); azViewSync();
        },
        enter: function(fast) {
            if (onl) return true;
            if (captchaStatus || modeChange) { typeChat('Закройте капчу, чтобы войти в онлайн'); return false; }
            if (mode) stopP();
            if (mode || modeChange) return false;
            if (firstSymbolTrainingStatus) firstSymbolTraining();
            quiet = 1; modeP(); quiet = 0;
            if (mode !== 1) return false;
            onl = {pm: paydayMode, fast: !!fast, leaving: 0};
            paydayMode = 'normal'; pdSync();
            fakeStatus = 0; paydayDo = 1; stopStatus = 0; paydayHelp = 1; paydayStatus = 0;
            if (fast) gid('houseSale').style.display = 'none';
            document.body.classList.add('net-on');
            return true;
        },
        house: function(code, fast, h) {
            if (!onl) return;
            if (captchaStatus) captchaClose(0);
            fakeStatus = 1; fCaptcha = parseInt(code, 10);
            paydayHelp = 1; paydayStatus = 1; reactionTimer = Date.now();
            if (fast) { captchaLagged(); return; }
            h = h || [];
            const nr = h[0] || getRandomInt(1, 1025), cl = h[1] || getRandomInt(1, 6), nm = h[2] || CHAT_NAMES[getRandomInt(0, CHAT_NAMES.length)];
            gid('homeNotGos').style.display = 'none';
            gid('owner').innerHTML = nm;
            gid('number').innerHTML = nr; gid('class').innerHTML = cl;
            gid('numberG').innerHTML = nr; gid('classG').innerHTML = cl;
            gid('homeGos').style.display = 'block';
            gid('payday').style.display = 'block';
            setTimeout(function() { gid('payday').style.display = 'none'; }, 4000);
        },
        end: function(owner) {
            if (!onl) return;
            if (captchaStatus) captchaClose(0);
            fakeStatus = 0;
            paydayOff(); paydayHelp = 1; paydayDo = 1;
            if (owner) gid('owner').innerHTML = owner;
            gid('payday').style.display = 'none';
        },
        leave: function() {
            if (!onl) return;
            onl.leaving = 1;
            if (onl.fx) window.CFB.fx(null);
            if (captchaStatus) captchaClose(0);
            fakeStatus = 0;
            paydayMode = onl.pm; pdSync();
            document.body.classList.remove('net-on');
            stopP();
            onl = null;
        }
    };

    window.onload = function() {
        cfNormTotal = parseInt(localStorage.getItem("cf_norm_total") || "0");
        cfNormHits = parseInt(localStorage.getItem("cf_norm_hits") || "0");
        cfNormTimeCnt = parseInt(localStorage.getItem("cf_norm_time_cnt") || "0");
        cfNormFirstCnt = parseInt(localStorage.getItem("cf_norm_first_cnt") || "0");
        cfNormTimeSum = parseFloat(localStorage.getItem("cf_norm_time_sum") || "0");
        cfNormFirstSum = parseFloat(localStorage.getItem("cf_norm_first_sum") || "0");

        cfFirstTotal = parseInt(localStorage.getItem("cf_first_total") || "0");
        cfFirstHits = parseInt(localStorage.getItem("cf_first_hits") || "0");
        cfFirstTimeCnt = parseInt(localStorage.getItem("cf_first_time_cnt") || "0");
        cfFirstTimeSum = parseFloat(localStorage.getItem("cf_first_time_sum") || "0");

        cfNormBest = parseFloat(localStorage.getItem("cf_norm_best") || "-1");
        cfFirstBest = parseFloat(localStorage.getItem("cf_first_best") || "-1");

        recNormal = loadRecs('cf_recs_n');
        recFirst = loadRecs('cf_recs_f');
        if (cfNormBest > 0 && recNormal.indexOf(cfNormBest) === -1) addRec('cf_recs_n', recNormal, cfNormBest);
        if (cfFirstBest > 0 && recFirst.indexOf(cfFirstBest) === -1) addRec('cf_recs_f', recFirst, cfFirstBest);
        if (recNormal.length && (cfNormBest < 0 || recNormal[0] < cfNormBest)) cfNormBest = recNormal[0];
        if (recFirst.length && (cfFirstBest < 0 || recFirst[0] < cfFirstBest)) cfFirstBest = recFirst[0];

        document.getElementById('openControl').onclick = controlOpen;
        document.getElementById('hideControl').onclick = controlHide;
        document.getElementById('modeN').onclick = modeN;
        document.getElementById('modeP').onclick = modeP;
        document.getElementById('paydayModeToggle').onclick = togglePaydayModes;
        document.getElementById('paydayLow').onclick = function() {
            setPaydayMode('low');
            document.getElementById('paydayModeDropdown').style.display = 'none';
        };
        document.getElementById('paydayMedium').onclick = function() {
            setPaydayMode('medium');
            document.getElementById('paydayModeDropdown').style.display = 'none';
        };
        document.getElementById('paydayHard').onclick = function() {
            setPaydayMode('hard');
            document.getElementById('paydayModeDropdown').style.display = 'none';
        };
        document.getElementById('paydayNormal').onclick = function() {
            setPaydayMode('normal');
            document.getElementById('paydayModeDropdown').style.display = 'none';
        };
        document.getElementById('mobileStopBtn').onclick = function() {
            stopP();
        };
        document.getElementById('modeF').onclick = modeF;
        document.getElementById('captchaLag').onclick = captchaLag;
        document.getElementById('stopP').onclick = stopP;
        document.getElementById('chatGen').onclick = chatGen;
        document.getElementById('changeKey').onclick = changeKey;
        document.getElementById('themeToggle').onclick = switchTheme;
        document.getElementById('azViewBtn').onclick = function() { if (captchaStyle === 'rodina') setRpView(!rpAlt); else setAzView(!azNew); };
        document.getElementById('segColorBtn').onclick = segPickerOpen;
        document.getElementById('kbSwitch').onclick = function(e) { const b = e.target.closest('button[data-k]'); if (b) setKb(b.getAttribute('data-k')); };
        document.getElementById('styleSwitch').onclick = function(e) { const b = e.target.closest('button[data-s]'); if (b) setStyle(b.getAttribute('data-s')); };
        document.getElementById('rpClose').onclick = function() { if (!fastExit()) captchaClose(0); };
        document.getElementById('fastExit').onclick = function() { fastExit(); };
        document.getElementById('rpPad').addEventListener('pointerdown', function(e) { const b = e.target.closest('[data-d]'); if (b) { e.preventDefault(); rodinaDigitPress(b.getAttribute('data-d'), e.timeStamp); } });
        (function() {
            const hid = document.getElementById('rpHid');
            hid.addEventListener('input', function(ev) {
                const v = hid.value; hid.value = '';
                if (!rpActive || !rpSys) return;
                if (Date.now() - rpKeyT < 80) return;
                for (let i = 0; i < v.length && rpActive; i++) if (v[i] >= '0' && v[i] <= '9') rodinaDigitPress(v[i], ev.timeStamp);
            });
            document.getElementById('rpMobIn').addEventListener('pointerdown', function() {
                if (rpActive && rpSys) { try { hid.focus({preventScroll: true}); } catch (e) { hid.focus(); } }
            });
        })();
        document.getElementById('azPad').addEventListener('pointerdown', function(e) {
            const b = e.target.closest('button'); if (!b) return; e.preventDefault();
            if (b.hasAttribute('data-d')) azDigit(b.getAttribute('data-d'), e.timeStamp);
            else if (b.id === 'azClose') { if (!fastExit()) captchaClose(0); }
        });
        addEventListener('resize', function() { if (rpActive) rodinaFit(); });
        try { const t = localStorage.getItem('cf_theme'); if (t && themes[t]) currentTheme = t; } catch (e) {}
        applyThemeClass(); styleLabel(); azViewSync(); kbLabel(); initStars(); initUI(); syncMob();
        addEventListener('resize', syncMob);
        addEventListener('orientationchange', syncMob);
        const kbRefresh = function() { if (!captchaStatus && !rpActive) kbLabel(); };
        addEventListener('resize', kbRefresh);
        addEventListener('orientationchange', kbRefresh);
        document.getElementById('send').onclick = function(e) {
            captchaClose(1, e && e.timeStamp)
        };
        document.getElementById('cancel').onclick = function() {
            if (!fastExit()) captchaClose(0)
        };
        (function() {
            const ad = document.getElementById('advertisement');
            try { if (sessionStorage.getItem('cf_ad_closed')) ad.style.display = 'none'; } catch (e) {}
            document.getElementById('adClose').onclick = function() {
                ad.classList.add('out');
                setTimeout(function() { ad.style.display = 'none'; }, 260);
                try { sessionStorage.setItem('cf_ad_closed', '1'); } catch (e) {}
            };
        })();
        updateStatisticsDisplay();
        document.getElementById('shlepacomeback').oninput = firstTime;
        if (autoZeroStatus) {
            document.getElementById('autoZero').classList.add('btnSelected');
        }
        if (captchaLagStatus) {
            document.getElementById('captchaLag').classList.add('btnSelected');
        }
        document.getElementById('chatInpt').addEventListener('keyup', function(e) {
            if (e.keyCode === 38) {
                if (chatSteps == null) {
                    lastValue = document.getElementById('chatInpt').value;
                    chatSteps = chatTyped.length;
                };
                if (chatSteps > 0) {
                    chatSteps = chatSteps - 1;
                };
                if (chatTyped.length > 0) {
                    document.getElementById('chatInpt').value = chatTyped[chatSteps];
                }
            };
            if (e.keyCode === 40) {
                if (chatSteps <= chatTyped.length - 1) {
                    chatSteps = chatSteps + 1;
                    document.getElementById('chatInpt').value = chatTyped[chatSteps];
                    if (chatSteps == chatTyped.length) {
                        document.getElementById('chatInpt').value = lastValue;
                    }
                }
            };
            if (e.keyCode === 27) {
                chatClose();
            };
            if (e.keyCode === 13 || e.key === 'Enter') {
                chatText();
                chatClose();
            };
        });
        (function() {
            const inp = document.getElementById('chatInpt');
            const box = document.getElementById('chatVisible');
            box.addEventListener('click', function() {
                if (!document.body.classList.contains('mob') || chatStatus || captchaStatus) return;
                chatOpen();
            });
            inp.addEventListener('blur', function() {
                if (!document.body.classList.contains('mob')) return;
                setTimeout(function() { if (chatStatus && !inp.value && document.activeElement !== inp) chatClose(); }, 200);
            });
        })();
        (function() {
            const ids = ['botBar', 'svHud'];
            const upd = function() {
                const on = ids.some(function(i) { const e = gid(i); return e && e.style.display !== 'none' && e.style.display !== ''; });
                document.body.classList.toggle('hud-on', on);
            };
            ids.forEach(function(i) { const e = gid(i); if (e) new MutationObserver(upd).observe(e, {attributes: true, attributeFilter: ['style']}); });
        })();
        if (isMobile) {
            document.getElementById('mobileCaptchaBtn').style.display = 'block';
        }
        document.getElementById('mobileCaptchaBtn').onclick = function() {
            if (mode == 0) {
                captchaLagged();
            } else if (mode == 1) {
                if (!paydayStatus && !paydayHelp) {
                    if (!paydayAutoStatus) {
                        paydayGo();
                    }
                } else if (paydayStatus) {
                    captchaLagged();
                }
            } else if (mode == 2) {
                if (!modeFcaptchaRequired) {
                    captchaOpen();
                    modeFcaptchaRequired = 1;
                }
            } else if (mode == 3) {
                rxPress();
            } else if (mode == 4) {
                svPress();
            } else if (mode == 5) {
                spPress();
            }
        };

        let enterHeld = 0;
        document.addEventListener('keyup', function(e) {
            if (e.keyCode !== 13 || !enterHeld) return;
            enterHeld = 0;
            if (captchaStatus == 1 && captchaStyle === 'arizona' && !statsOpen) {
                e.preventDefault();
                captchaClose(1, e.timeStamp);
            }
        });

        document.addEventListener('keydown', function(e) {
            if (e.keyCode === 93 || (e.ctrlKey && e.shiftKey && e.keyCode === 73)) {
                e.preventDefault();
                return false;
            }
            if (statsOpen) { if (e.keyCode === 27) { if (statsOpen === 2) closeDaily(); else if (statsOpen === 3) closeLag(); else closeStats(); } return; }
            if (rpActive) { e.preventDefault(); rodinaKey(e); return; }
            if (changedKeyCodeNeed) {
                e.preventDefault();
                let blockedKeys = [17, 16, 20, 9, 8, 27, 32, 91, 18, 78];
                if (blockedKeys.indexOf(e.keyCode) === -1) {
                    changedKeyCode = e.keyCode;
                    changedKeyName = e.key;
                    typeChat('Кнопка открытия капчи была изменена (' + e.key + '), также открыть капчу можно нажатием на N');
                    openCaptchaKeyOne = changedKeyCode;
                    changedKeyCodeNeed = 0;
                } else {
                    typeChat('Неверная клавиша, попробуйте еще раз');
                }
                return;
            }
            if (e.keyCode === 84 && !chatStatus && !captchaStatus) {
                e.preventDefault();
                chatOpen();
                return;
            }
            if ((e.keyCode === openCaptchaKeyOne || e.keyCode === openCaptchaKeyTwo) && !captchaStatus && !chatStatus) {
                e.preventDefault();
                if (mode == 0) {
                    captchaLagged();
                } else if (mode == 1) {
                    if (!paydayStatus && !paydayHelp) {
                        if (!paydayAutoStatus) {
                            paydayGo();
                        }
                    } else if (paydayStatus) {
                        captchaLagged();
                    } else {
                        if (nStatus) {
                            if (pressedN > -1) {
                                let variant = Math.floor(Math.random() * (4 - 1) + 1);
                                if (variant != 3) {
                                    typeChat('[Ошибка] Не флуди!');
                                } else {
                                    typeChat('[Ошибка] Этот дом уже куплен!');
                                }
                            };
                            pressedN = pressedN + 1;
                        }
                    }
                } else if (mode == 2) {
                    if (!modeFcaptchaRequired) {
                        captchaOpen();
                        modeFcaptchaRequired = 1;
                    }
                } else if (mode == 3) {
                    if (!e.repeat) rxPress(e.timeStamp);
                } else if (mode == 4) {
                    if (!e.repeat) svPress();
                } else if (mode == 5) {
                    if (!e.repeat) spPress();
                }
            }

            if (captchaStatus == 1 && e.keyCode === 13) {
                e.preventDefault();
                if (captchaStyle === 'arizona') enterHeld = 1;
                else captchaClose(1, e.timeStamp);
            }

            if (captchaStatus == 1 && e.keyCode === 27) {
                e.preventDefault();
                if (!fastExit()) captchaClose(0);
            } else if (e.keyCode === 27 && mode == 2 && !chatStatus) {
                e.preventDefault();
                fastExit();
            } else if (e.keyCode === 27 && (mode == 3 || mode == 4 || mode == 5) && !chatStatus) {
                e.preventDefault();
                stopP();
            }
        });

        String.prototype.slice = function() {
            return "cheat";
        };
        String.prototype.replace = function() {
            return "cheat";
        };

        typeChat("Добро пожаловать в CapFight!");
        modeN();
        typeChat("/style - стиль капчи: " + (captchaStyle === "rodina" ? "Родина" : "Аризона"));
        typeChat("/help - все команды");
        if (document.body.classList.contains('mob')) typeChat("Клавиатура капчи: " + (kbMode === 'sys' ? 'системная' : 'экранная') + " (меняется в меню)");

        document.getElementById('chatInpt').style.display = 'none';
        document.getElementById('chatInpt').disabled = true;
        document.getElementById('chatVisible').style.display = 'block';
        document.getElementById('autoZero').onclick = autoZero;
        document.getElementById('firstSymbolTrain').onclick = firstSymbolTraining;
        document.getElementById('weakDigits').onclick = weakToggle;
        document.getElementById('blindMode').onclick = blindCycle;
        document.getElementById('distractMode').onclick = distCycle;
        document.getElementById('modeR').onclick = modeR;
        document.getElementById('modeS').onclick = modeS;
        document.getElementById('modeT').onclick = modeT;
        document.getElementById('modeA').onclick = modeA;
        document.getElementById('statsBtn').onclick = openStats;
        document.getElementById('dailyBtn').onclick = openDaily;
        dEnsure();
        dBtn();
        document.getElementById('statsCard').onclick = openStats;
        cfApplyCfg();
        installInit();
        (function() {
            const o = {attributes: true, attributeFilter: ['style'], childList: true, characterData: true, subtree: true};
            ['homeGos', 'homeNotGos'].forEach(function(i) { new MutationObserver(rhSync).observe(gid(i), o); });
            rhSync();
            requestAnimationFrame(rhDraw);
        })();
    };
})();


document.addEventListener('click', function (e) {
    const a = e.target.closest && e.target.closest('[data-ch-download]');
    if (!a) return;
    e.preventDefault();
    const url = a.getAttribute('href');
    fetch(url, { cache: 'no-store' })
        .then(r => { if (!r.ok) throw 0; return r.blob(); })
        .then(b => {
            const u = URL.createObjectURL(new Blob([b], { type: 'application/octet-stream' }));
            const l = document.createElement('a');
            l.href = u; l.download = 'CapHelper.lua';
            document.body.appendChild(l); l.click(); l.remove();
            setTimeout(() => URL.revokeObjectURL(u), 4000);
        })
        .catch(() => { window.location.href = url; });
});

if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').catch(function () {});
    });
}

(function () {
    function init() {
    const API = 'https://caphelper-stats.luffichtaro.workers.dev/';
    const ad = document.getElementById('advertisement');
    const chip = document.getElementById('adOnline');
    const num = document.getElementById('adOnlineNum');
    if (!ad || !chip || !num) return;

    function load() {
        if (document.hidden || getComputedStyle(ad).display === 'none') return;
        const ctl = 'AbortController' in window ? new AbortController() : null;
        const to = setTimeout(function () { if (ctl) ctl.abort(); }, 8000);
        fetch(API, { cache: 'no-store', signal: ctl ? ctl.signal : undefined })
            .then(function (r) { if (!r.ok) throw 0; return r.json(); })
            .then(function (d) {
                const n = parseInt(d && d.online, 10);
                if (isNaN(n) || n < 0) throw 0;
                num.textContent = n.toLocaleString('ru-RU');
                chip.hidden = false;
            })
            .catch(function () {})
            .then(function () { clearTimeout(to); });
    }

    load();
    setInterval(load, 30000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) load(); });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
