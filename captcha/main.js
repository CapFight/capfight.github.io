(function() {
    const original_CanvasRenderingContext2D_fillText = CanvasRenderingContext2D.prototype.fillText;
    let isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/i.test(navigator.userAgent)) || (window.matchMedia && matchMedia('(hover: none) and (pointer: coarse)').matches);
    let kbMode = (function() { try { return localStorage.getItem('cf_kb') === 'sys' ? 'sys' : 'pad'; } catch (e) { return 'pad'; } })();
    let captchaStyle = (function() { try { return localStorage.getItem('cf_style') === 'arizona' ? 'arizona' : 'rodina'; } catch (e) { return 'rodina'; } })();
    const rpScale = 100;
    let rpCode = '', rpInput = '', rpErr = 0, rpActive = 0, rpSys = 0, rpKeyT = 0, rpDigits = [], starColor = '#2CDDDC';
    const RP = {};
    ['h', 'v', 'bg'].forEach(function(n) { const im = new Image(); im.src = 'img/seg_' + n + (n === 'bg' ? '.jpg' : '.png'); RP[n] = im; });
    let chatStatus = 0;
    let captchaStatus = 0;
    let morgen = 0;
    let fakeStatus = 0;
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
    let soundEnabled = true;
    let autoZeroStatus = 0;
    let firstSymbolTrainingStatus = 0;
    let firstSymbolTrainingHelp = 0;
    let xxAllCaptchaNormal = 0;
    let xxGoodCaptchaNormal = 0;
    let xxCounterInputsNormal = 0;
    let xxCounterFirstSymbNormal = 0;
    let xxAllInputsNormal = 0;
    let xxAllFirstSymbNormal = 0;

    let xxAllCaptchaFirstSymbol = 0;
    let xxGoodCaptchaFirstSymbol = 0;
    let xxCounterInputsFirstSymbol = 0;
    let xxAllInputsFirstSymbol = 0;
    let captchaRecordNormal = -1;
    let captchaRecordFirstSymbol = -1;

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
            document.getElementById('autoZero').classList.add('btnSelected');
        } else {
            autoZeroStatus = 0;
            typeChat('AutoZero выключен');
            document.getElementById('autoZero').classList.remove('btnSelected');
        }
    }

    function firstSymbolTraining() {
        if (!firstSymbolTrainingStatus) {
            firstSymbolTrainingStatus = 1;
            typeChat('Тренировка первого символа включена - вводите только первую цифру');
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
            let firstSymbolSuccessRate = xxAllCaptchaFirstSymbol > 0 ?
                Math.trunc((xxGoodCaptchaFirstSymbol / xxAllCaptchaFirstSymbol) * 100) : 0;

            let avgFirstSymbolTime = xxCounterInputsFirstSymbol > 0 ?
                (xxAllInputsFirstSymbol / xxCounterInputsFirstSymbol).toFixed(3) : "0.000";

            document.getElementById("goodCaptcha").innerText = `Процент верных 1-х символов: ${firstSymbolSuccessRate}%`;
            document.getElementById("average").innerText = `Средний ввод 1-го символа: ${avgFirstSymbolTime}s`;
            document.getElementById("averageFirstSymb").innerText = `Тренировка первого символа`;

            document.getElementById('headlineControl').innerText =
                captchaRecordFirstSymbol == -1 ? 'Control [--- s]' : `Control [${captchaRecordFirstSymbol} s]`;
        } else {
            let successRate = xxAllCaptchaNormal > 0 ?
                Math.trunc((xxGoodCaptchaNormal / xxAllCaptchaNormal) * 100) : 0;

            let avgInputTime = xxCounterInputsNormal > 0 ?
                (xxAllInputsNormal / xxCounterInputsNormal).toFixed(3) : "0.000";

            let avgFirstSymbTime = xxCounterFirstSymbNormal > 0 ?
                (xxAllFirstSymbNormal / xxCounterFirstSymbNormal).toFixed(3) : "0.000";

            document.getElementById("goodCaptcha").innerText = `Процент верных капч: ${successRate}%`;
            document.getElementById("average").innerText = `Средний ввод: ${avgInputTime}s`;
            document.getElementById("averageFirstSymb").innerText = `Средний ввод первого символа: ${avgFirstSymbTime}s`;

            document.getElementById('headlineControl').innerText =
                captchaRecordNormal == -1 ? 'Control [--- s]' : `Control [${captchaRecordNormal} s]`;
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
            document.getElementById('headlineControl').innerText = 'Control [' + captchaRecordFirstSymbol + ' s]';
            document.getElementById('recordS').innerHTML = captchaRecordFirstSymbol + ' s';
        } else {
            document.getElementById('headlineControl').innerText = 'Control [' + captchaRecordNormal + ' s]';
            document.getElementById('recordS').innerHTML = captchaRecordNormal + ' s';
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
        if (t.indexOf('Cap_Fight ') === 0) return 'm-bot';
        if (t.indexOf('Администратор') === 0) return 'm-adm';
        if (t.indexOf('[VIP]') === 0) return 'm-vip';
        if (t.indexOf('Объявление:') === 0) return 'm-ad';
        if (/^(_{3,}|Депозит|На банковском|Ваш игровой|Всего донат)/.test(t)) return 'm-bank';
        if (t.indexOf(' говорит: ') > 0) return 'm-say';
        if (t.charAt(0) === '/') return 'm-cmd';
        return 'm-sys';
    }

    function typeChat(text) {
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

                typeChat('Чтобы открыть капчу, нажмите N либо E, или просто напишите в чат команду /buybiz');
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
            typeChat('Включен режим Payday, выберите сложность: Low/Medium/Hard/Normal');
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

    function captchaLag() {
        if (mode < 2) {
            if (captchaLagStatus) {
                captchaLagStatus = 0;
                typeChat('Выключен режим лагов капчи(симуляция пинга)');
                document.getElementById('captchaLag').classList.remove('btnSelected');
                if (mode == 1) {
                    document.getElementById('captchaLag').style.display = 'none';
                }
            } else {
                captchaLagStatus = 1;
                typeChat('Включен режим лагов капчи(симуляция пинга)');
                document.getElementById('captchaLag').classList.add('btnSelected');
                if (mode == 1) {
                    document.getElementById('captchaLag').style.display = 'inline-block';
                }
            }
        } else {
            typeChat('Ошибка режимов');
        }
    }

    function captchaLagged() {
        if (!captchaLagWaiting) {
            if (captchaLagStatus) {
                captchaOpenDelay = Math.floor(Math.random() * (250 - 10) + 10);
                setTimeout(captchaOpen, captchaOpenDelay);
                captchaLagWaiting = 1
            }
        };
        if (!captchaLagStatus) {
            captchaOpen()
        }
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
                typeChat('/stop - выйти из режима Fast / PayDay');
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
				typeChat('Вдохновлён проектом Josip & kizn ');
				typeChat('база взята с XSoft и переработана под современный дизайн и функционал ');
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
        paydayMode = mode;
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
            default:
                modeText = 'Normal';
                break;
        }
        typeChat(`Режим Payday установлен: ${modeText}`);
    }

    function botCancel() {
        if (botTimer) {
            clearTimeout(botTimer);
            botTimer = null;
        }
    }

    function botTake(t) {
        botTimer = null;
        if (!paydayStatus) return;
        typeChat(`Cap_Fight ахах выебал тебя за ${t.toFixed(2)}s! ебать ты медленный!`);
        if (captchaStatus) {
            captchaClose(0);
        } else {
            paydayOff();
            if (!stopStatus && !paydayDo) paydayGo();
        }
    }

    function botAttemptCapture() {
        botCancel();
        if (paydayMode === 'normal') return;
        botAttempts++;
        botCurrent = Math.max(0.3, botReactionTimes[paydayMode] + (Math.random() - 0.5) * 0.1);
        const t = botCurrent;
        botTimer = setTimeout(function() { botTake(t); }, t * 1000);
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
            typeChat(`Cap_Fight щас разьебет тебя капчей! У вас есть ${botCurrent.toFixed(2)}s!`);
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

    function firstTime() {
        let getInput = document.getElementById('shlepacomeback').value;
        let inputLength = getInput.length;
        if (!firstSymbolStatus) {
            if (inputLength == 1) {
                if ((getInput > -1) && (getInput < 10)) {
                    firstSymbolStatus = 1;
                    firstSymbol = parseFloat(((Date.now() - firstSymbolTimer) / 1000).toFixed(3))
                }
            }
        }
    }

    function stopP() {
        botCancel();
        if (mode == 1) {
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

        document.getElementById('modeP').classList.remove('btnSelected');
        document.getElementById('modeF').classList.remove('btnSelected');
        mode = 0;
        modeChange = 0;
    }

    function getRandomInt(min, max) {
        return Math.floor(Math.random() * (max - min)) + min;
    }

    function captchaOpen() {
        document.body.classList.add('cap-on');
        if (isMobile) document.body.classList.add('captcha-open');
        captchaLagWaiting = 0;
        captchaStatus = 1;
        modeChange = 1;
        captchaTimer = firstSymbolTimer = Date.now();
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

            if (autoZeroStatus) {
                morgen = Math.floor(morgen / 10) * 10;
            }
        }

        if (captchaStyle === 'rodina') { rodinaOpen(); return; }
        let canvas = document.getElementById('captchaCanvas');
        let ctx = canvas.getContext('2d');

        canvas.width = 365;
        canvas.height = 100;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#5b7c87";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        let captchaText = morgen + "";

        if (firstSymbolTrainingStatus) {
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

        document.getElementsByClassName('captchaDiv')[0].style.display = 'block';
        document.getElementsByClassName('typeDiv')[0].style.display = 'block';
        captchaTimer = firstSymbolTimer = Date.now();
        document.getElementById('shlepacomeback').disabled = false;
        if (document.body.classList.contains('mob')) {
            const si = document.getElementById('shlepacomeback');
            if (kbMode === 'sys') {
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

    function azDigit(n) {
        if (!captchaStatus || captchaStyle !== 'arizona') return;
        const inp = document.getElementById('shlepacomeback');
        const L = firstSymbolTrainingStatus ? 1 : 5;
        if (inp.value.length >= L) return;
        inp.value += n;
        firstTime();
        if (inp.value.length >= L) captchaClose(1);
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

    function captchaClose(cType) {
        document.body.classList.remove('cap-on');
        if (isMobile) document.body.classList.remove('captcha-open');
        firstSymbolStatus = 0;
        modeChange = 0;
        captchaStatus = 0;
        rodinaHide();
        let captchaValid = 0;
        let timeReact = '';
        let cValue = document.getElementById('shlepacomeback').value;
        let captchaTime = parseFloat(((Date.now() - captchaTimer) / 1000).toFixed(3));
        let captchaData = cValue;

        if (cType == 1) {
            let expectedCaptcha = morgen + "";
            let userInput = captchaData;

            if (firstSymbolTrainingStatus) {
                captchaValid = (expectedCaptcha[0] == userInput[0]);

                xxAllCaptchaFirstSymbol++;
                localStorage.setItem("xxAllCaptchaFirstSymbol", xxAllCaptchaFirstSymbol);

                if (captchaValid) {
                    xxGoodCaptchaFirstSymbol++;
                    xxCounterInputsFirstSymbol++;
                    xxAllInputsFirstSymbol += captchaTime;

                    localStorage.setItem("xxGoodCaptchaFirstSymbol", xxGoodCaptchaFirstSymbol);
                    localStorage.setItem("xxCounterInputsFirstSymbol", xxCounterInputsFirstSymbol);
                    localStorage.setItem("xxAllInputsFirstSymbol", xxAllInputsFirstSymbol);
                }
            } else {
                captchaValid = (expectedCaptcha == userInput);

                xxAllCaptchaNormal++;
                localStorage.setItem("xxAllCaptchaNormal", xxAllCaptchaNormal);

                if (captchaValid) {
                    xxGoodCaptchaNormal++;
                    xxCounterInputsNormal++;
                    xxCounterFirstSymbNormal++;
                    xxAllInputsNormal += captchaTime;
                    xxAllFirstSymbNormal += firstSymbol;

                    localStorage.setItem("xxGoodCaptchaNormal", xxGoodCaptchaNormal);
                    localStorage.setItem("xxCounterInputsNormal", xxCounterInputsNormal);
                    localStorage.setItem("xxCounterFirstSymbNormal", xxCounterFirstSymbNormal);
                    localStorage.setItem("xxAllInputsNormal", xxAllInputsNormal);
                    localStorage.setItem("xxAllFirstSymbNormal", xxAllFirstSymbNormal);
                }
            }

            updateStatisticsDisplay();

            if (mode == 1) timeReact = ", открыта за " + reaction + "s";

            if (paydayMode !== 'normal' && paydayStatus && botTimer) {
                const total = parseFloat(((Date.now() - reactionTimer) / 1000).toFixed(3));
                if (captchaValid && total < botCurrent) {
                    typeChat(`Ты обогнал великого Cap_Fight! Ваше время: ${total}s (бот: ${botCurrent.toFixed(2)}s)`);
                } else if (captchaValid) {
                    typeChat(`Cap_Fight чет на изи тебя выебал! Ваше время: ${total}s (бот: ${botCurrent.toFixed(2)}s)`);
                } else {
                    typeChat(`Cap_Fight забрал дом, пока ты ошибался в капче!`);
                }
            }

            let isRecord = false;
            if (captchaValid) {
                if (firstSymbolTrainingStatus) {
                    if (captchaTime < captchaRecordFirstSymbol || captchaRecordFirstSymbol == -1) {
                        isRecord = true;
                        captchaRecordFirstSymbol = captchaTime;
                        localStorage.setItem("captchaRecordFirstSymbol", captchaRecordFirstSymbol);
                        newRecordX();
                        addRec('cf_recs_f', recFirst, captchaRecordFirstSymbol);
                    }
                } else {
                    if (captchaTime < captchaRecordNormal || captchaRecordNormal == -1) {
                        isRecord = true;
                        captchaRecordNormal = captchaTime;
                        localStorage.setItem("captchaRecordNormal", captchaRecordNormal);
                        newRecordX();
                        addRec('cf_recs_n', recNormal, captchaRecordNormal);
                    }
                }
            };

            if (firstSymbolTrainingStatus) {
                let morgenString = morgen + "";
                typeChat((isRecord ? "[РЕКОРД] " : "") + "Первый символ введен " + (captchaValid ? "" : "не") + "верно (" + morgenString[0] + '|' + (captchaData[0] || 'нет') + ') за ' + captchaTime + "s (первая цифра: " + (firstSymbol != 0 ? firstSymbol + "s" : "нет") + (mode == 1 ? timeReact : "") + ")");
            } else {
                typeChat((isRecord ? "[РЕКОРД] " : "") + "Капча введена " + (captchaValid ? "" : "не") + "верно (" + expectedCaptcha + '|' + captchaData + ') за ' + captchaTime + "s (первая цифра: " + (firstSymbol != 0 ? firstSymbol + "s" : "нет") + (mode == 1 ? timeReact : "") + ")");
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

    function rodinaDigit(x, d) {
        const s = 608 / 561 * 0.985, DX = 50 * s, DY = 40 * s * 0.955, Lh = 42 * s, Lv = 37 * s, T = 14 * s;
        const ox = d.cx - DX / 2, oy = d.cy - DY;
        const P = {a:['h',ox+DX/2,oy], g:['h',ox+DX/2,oy+DY], d:['h',ox+DX/2,oy+2*DY], f:['v',ox,oy+DY/2], b:['v',ox+DX,oy+DY/2], e:['v',ox,oy+1.5*DY], c:['v',ox+DX,oy+1.5*DY]};
        const segs = RSEG[d.n];
        for (let i = 0; i < segs.length; i++) {
            const p = P[segs[i]];
            if (p[0] === 'h') x.drawImage(RP.h, p[1] - Lh / 2, p[2] - T / 2, Lh, T);
            else x.drawImage(RP.v, p[1] - T / 2, p[2] - Lv / 2, T, Lv);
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

    function rodinaOpen() {
        const L = firstSymbolTrainingStatus ? 1 : (isMobile ? 7 : 5);
        let c = '';
        for (let i = 0; i < L; i++) c += getRandomInt(0, 10);
        if (autoZeroStatus && L > 1) c = c.substring(0, L - 1) + '0';
        morgen = c; rpCode = c; rpInput = ''; rpErr = 0; rpActive = 1;
        const panel = document.getElementById('rodinaPanel');
        panel.classList.toggle('mob', isMobile);
        if (isMobile) {
            document.getElementById('rpMobCode').textContent = c;
        } else {
            rpDigits = [];
            for (let i = 0; i < L; i++) rpDigits.push({n: parseInt(c[i]), cx: L === 1 ? 304 : 608 * (i + 0.5) / L + rrnd(-14, 24), cy: 73 + rrnd(-8, 12)});
            const cv = document.getElementById('rpCanvas'), x = cv.getContext('2d');
            x.setTransform(2, 0, 0, 2, 0, 0);
            x.drawImage(RP.bg, 0, 0, 608, 146);
            rpDigits.forEach(function(d) { rodinaDigit(x, d); });
        }
        document.getElementById('shlepacomeback').value = '';
        document.getElementById('rpToast').innerHTML = '';
        rpSys = (isMobile && kbMode === 'sys') ? 1 : 0;
        panel.classList.toggle('sys', !!rpSys);
        const hid = document.getElementById('rpHid');
        hid.value = '';
        panel.style.display = 'flex';
        if (!isMobile) rodinaFit();
        rodinaInput();
        if (rpSys) { try { hid.focus({preventScroll: true}); } catch (e) { hid.focus(); } }
        captchaTimer = firstSymbolTimer = Date.now();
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

    function rodinaDigitPress(n) {
        if (!rpActive) return;
        const L = rpCode.length, inp = document.getElementById('shlepacomeback');
        if (n === rpCode[rpInput.length]) {
            rpInput += n; inp.value = rpInput; firstTime(); rodinaInput();
            if (rpInput.length >= L) captchaClose(1);
        } else {
            rpErr++;
            if (rpErr >= (L === 1 ? 1 : 2)) {
                rodinaToast('Вы неправильно ввели код');
                inp.value = rpInput + n;
                captchaClose(1);
            } else {
                rodinaToast('Вы неправильно ввели капчу, попробуйте ещё раз');
            }
        }
    }

    function rodinaKey(e) {
        if (e.repeat) return;
        const m = /^(?:Digit|Numpad)(\d)$/.exec(e.code);
        if (m) { rpKeyT = Date.now(); rodinaDigitPress(m[1]); }
        else if (e.code === 'Escape') { if (!fastExit()) captchaClose(0); }
        else if (e.code === 'Backspace') { if (!rpSys) captchaClose(0); }
    }

    function styleLabel() {
        const sw = document.getElementById('styleSwitch');
        sw.setAttribute('data-s', captchaStyle);
        sw.querySelectorAll('button').forEach(function(b) { b.classList.toggle('on', b.getAttribute('data-s') === captchaStyle); });
    }

    function setStyle(s) {
        if (captchaStatus) { typeChat('Закройте капчу, чтобы сменить стиль'); return; }
        if (s === captchaStyle) return;
        captchaStyle = s;
        try { localStorage.setItem('cf_style', captchaStyle); } catch (e) {}
        styleLabel();
        typeChat('Стиль капчи: ' + (captchaStyle === 'rodina' ? 'Родина' : 'Аризона'));
    }

    function kbLabel() {
        const sw = document.getElementById('kbSwitch');
        if (!sw) return;
        sw.setAttribute('data-s', kbMode);
        sw.querySelectorAll('button').forEach(function(b) { b.classList.toggle('on', b.getAttribute('data-k') === kbMode); });
        document.body.classList.toggle('kb-sys', kbMode === 'sys');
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
        si.addEventListener('input', function() {
            const v = si.value; let o = '';
            for (let i = 0; i < v.length; i++) if (v[i] >= '0' && v[i] <= '9') o += v[i];
            if (o !== v) si.value = o;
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

        const bt = {n: $('modeN'), p: $('modeP'), f: $('modeF')};
        const btn = $('modeBtn'), menu = $('modeMenu'), pdc = $('pdChips');
        ['low', 'medium', 'hard', 'normal'].forEach(function(m) {
            const b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-pm', m);
            b.innerHTML = '<b>' + m.charAt(0).toUpperCase() + m.substring(1) + '</b><small>' + (botReactionTimes[m] ? botReactionTimes[m].toFixed(1) + 's' : 'без бота') + '</small>';
            pdc.appendChild(b);
        });
        function modeUI() {
            const cur = bt.p.classList.contains('btnSelected') ? 'p' : bt.f.classList.contains('btnSelected') ? 'f' : 'n';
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
        ['n', 'p', 'f'].forEach(function(k) { mo2.observe(bt[k], {attributes: true, attributeFilter: ['class', 'style']}); });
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
        pdc.onclick = function(e) { const b = e.target.closest('button[data-pm]'); if (b) { setPaydayMode(b.getAttribute('data-pm')); modeUI(); } };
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
    window.onload = function() {
        xxAllCaptchaNormal = parseInt(localStorage.getItem("xxAllCaptchaNormal") || "0");
        xxGoodCaptchaNormal = parseInt(localStorage.getItem("xxGoodCaptchaNormal") || "0");
        xxCounterInputsNormal = parseInt(localStorage.getItem("xxCounterInputsNormal") || "0");
        xxCounterFirstSymbNormal = parseInt(localStorage.getItem("xxCounterFirstSymbNormal") || "0");
        xxAllInputsNormal = parseFloat(localStorage.getItem("xxAllInputsNormal") || "0");
        xxAllFirstSymbNormal = parseFloat(localStorage.getItem("xxAllFirstSymbNormal") || "0");

        xxAllCaptchaFirstSymbol = parseInt(localStorage.getItem("xxAllCaptchaFirstSymbol") || "0");
        xxGoodCaptchaFirstSymbol = parseInt(localStorage.getItem("xxGoodCaptchaFirstSymbol") || "0");
        xxCounterInputsFirstSymbol = parseInt(localStorage.getItem("xxCounterInputsFirstSymbol") || "0");
        xxAllInputsFirstSymbol = parseFloat(localStorage.getItem("xxAllInputsFirstSymbol") || "0");

        captchaRecordNormal = parseFloat(localStorage.getItem("captchaRecordNormal") || "-1");
        captchaRecordFirstSymbol = parseFloat(localStorage.getItem("captchaRecordFirstSymbol") || "-1");

        recNormal = loadRecs('cf_recs_n');
        recFirst = loadRecs('cf_recs_f');
        if (captchaRecordNormal > 0 && recNormal.indexOf(captchaRecordNormal) === -1) addRec('cf_recs_n', recNormal, captchaRecordNormal);
        if (captchaRecordFirstSymbol > 0 && recFirst.indexOf(captchaRecordFirstSymbol) === -1) addRec('cf_recs_f', recFirst, captchaRecordFirstSymbol);
        if (recNormal.length && (captchaRecordNormal < 0 || recNormal[0] < captchaRecordNormal)) captchaRecordNormal = recNormal[0];
        if (recFirst.length && (captchaRecordFirstSymbol < 0 || recFirst[0] < captchaRecordFirstSymbol)) captchaRecordFirstSymbol = recFirst[0];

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
        document.getElementById('kbSwitch').onclick = function(e) { const b = e.target.closest('button[data-k]'); if (b) setKb(b.getAttribute('data-k')); };
        document.getElementById('styleSwitch').onclick = function(e) { const b = e.target.closest('button[data-s]'); if (b) setStyle(b.getAttribute('data-s')); };
        document.getElementById('rpClose').onclick = function() { if (!fastExit()) captchaClose(0); };
        document.getElementById('fastExit').onclick = function() { fastExit(); };
        document.getElementById('rpPad').addEventListener('pointerdown', function(e) { const b = e.target.closest('[data-d]'); if (b) { e.preventDefault(); rodinaDigitPress(b.getAttribute('data-d')); } });
        (function() {
            const hid = document.getElementById('rpHid');
            hid.addEventListener('input', function() {
                const v = hid.value; hid.value = '';
                if (!rpActive || !rpSys) return;
                if (Date.now() - rpKeyT < 80) return;
                for (let i = 0; i < v.length && rpActive; i++) if (v[i] >= '0' && v[i] <= '9') rodinaDigitPress(v[i]);
            });
            document.getElementById('rpMobIn').addEventListener('pointerdown', function() {
                if (rpActive && rpSys) { try { hid.focus({preventScroll: true}); } catch (e) { hid.focus(); } }
            });
        })();
        document.getElementById('azPad').addEventListener('pointerdown', function(e) {
            const b = e.target.closest('button'); if (!b) return; e.preventDefault();
            if (b.hasAttribute('data-d')) azDigit(b.getAttribute('data-d'));
            else if (b.id === 'azClose') { if (!fastExit()) captchaClose(0); }
        });
        addEventListener('resize', function() { if (rpActive) rodinaFit(); });
        try { const t = localStorage.getItem('cf_theme'); if (t && themes[t]) currentTheme = t; } catch (e) {}
        applyThemeClass(); styleLabel(); kbLabel(); initStars(); initUI(); syncMob();
        addEventListener('resize', syncMob);
        addEventListener('orientationchange', syncMob);
        document.getElementById('send').onclick = function() {
            captchaClose(1)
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
            if (e.keyCode === 13) {
                chatText();
                chatClose();
            };
        });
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
            }
        };

        document.addEventListener('keydown', function(e) {
            if (e.keyCode === 93 || (e.ctrlKey && e.shiftKey && e.keyCode === 73)) {
                e.preventDefault();
                return false;
            }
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
                }
            }

            if (captchaStatus == 1 && e.keyCode === 13) {
                e.preventDefault();
                captchaClose(1);
            }

            if (captchaStatus == 1 && e.keyCode === 27) {
                e.preventDefault();
                if (!fastExit()) captchaClose(0);
            } else if (e.keyCode === 27 && mode == 2 && !chatStatus) {
                e.preventDefault();
                fastExit();
            }
        });

        String.prototype.slice = function() {
            return "cheat";
        };
        String.prototype.replace = function() {
            return "cheat";
        };

        modeN();
        typeChat("Добро пожаловать!");
        typeChat("Используйте /help для списка команд");
        typeChat("Стиль капчи: " + (captchaStyle === "rodina" ? "Родина" : "Аризона") + " (кнопка «Стиль» или /style)");
        if (document.body.classList.contains('mob')) typeChat("Клавиатура капчи: " + (kbMode === 'sys' ? 'системная' : 'экранная') + " (меняется в меню)");

        document.getElementById('chatInpt').style.display = 'none';
        document.getElementById('chatInpt').disabled = true;
        document.getElementById('chatVisible').style.display = 'block';
        document.getElementById('autoZero').onclick = autoZero;
        document.getElementById('firstSymbolTrain').onclick = firstSymbolTraining;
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
