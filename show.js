'use strict';
const Q = new URLSearchParams(document.documentElement.dataset.q || location.search);
if (Q.has('site'))
    for (const k of ['move', 'still'])
        if (new URLSearchParams(location.search).has(k))
            Q.set(k, '');
const ONE = (k, all) => all.includes(Q.get(k)) ? Q.get(k) : all[0];
let N = +ONE('i', Array.from({ length: 22 }, (_, i) => String(i + 1)));
const PRIVATE = Q.get('v') !== 'public';
const STILL = Q.has('still') || (!Q.has('move') && matchMedia('(prefers-reduced-motion: reduce)').matches);
const CFG = {
    address: 'nonrockerrecords.com',
    front: '../index.html',
    mail: 'nonrockerrecords@proton.me',
    seen: 'nrk-opening-seen',
};
const SONG_OF = { 1: 1, 2: 7, 3: 6, 4: 8, 5: 4, 6: 3, 7: 2, 8: 5, 9: 3, 10: 6, 11: 5, 12: 1, 13: 2, 14: 2, 15: 2, 16: 2, 17: 2, 18: 2, 19: 2, 20: 2, 21: 2, 22: 2 };
const LANDS = { 1: [11.93, 9.42], 2: [15.1, 12.58], 3: [14.45, 10.92], 4: null, 5: [15.24, 10.05], 6: [13.97, 9.37], 7: [10.99, 8.46], 8: [20.13, 17.61], 9: [15.37, 11.49], 10: [18.25, 14.16], 11: [13.21, 10.97], 12: null, 13: null, 14: null, 15: null, 16: null, 17: null, 18: null, 19: null, 20: null, 21: null, 22: null };
let SONG = /^[0-8]$/.test(Q.get('song') || '') ? +Q.get('song') : null;
const tune = () => SONG ?? SONG_OF[N];
document.documentElement.dataset.type = ONE('type', ['both', 'jersey', 'barlow']);
const css = k => getComputedStyle(document.documentElement).getPropertyValue(k).trim();
const PINK = '#ff00cc', CYAN = '#00f0ff', LIME = '#39ff14', GOLD = '#ffb800', GREY = '#c9c5dc', RED = '#ff4a5e', HERS = '#ff5fc4', VIOLET = '#7a00ff', WHITE = '#ffffff';
const $ = (s, r = document) => r.querySelector(s);
const stage = $('#stage'), cam = $('#cam'), fx = $('#fx'), fx2 = $('#fx2'), veil = $('#veil'), lens = $('#lens'), back = $('#back'), hud = $('#hud'), set = $('#set'), skipper = $('#skip'), muter = $('#mute'), mute = { on: false };
const SKIP = Symbol('skip');
let run = { dead: false, bag: [], t0: performance.now() };
const log = [];
function mark(what) { log.push([+((performance.now() - run.t0) / 1000).toFixed(2), what]); }
const wait = s => new Promise((ok, no) => {
    if (run.dead)
        return no(SKIP);
    const id = setTimeout(ok, s * 1000);
    run.bag.push(() => { clearTimeout(id); no(SKIP); });
});
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const tall = () => innerHeight > innerWidth;
function el(cls, html = '', parent = cam, tag = 'div') {
    const e = document.createElement(tag);
    e.className = cls;
    if (html)
        e.innerHTML = html;
    parent.append(e);
    return e;
}
const anim = (e, frames, ms, o = {}) => e.animate(frames, { duration: ms, fill: 'forwards', easing: 'linear', ...o });
function clear() {
    for (const c of [...cam.children, ...hud.children]) {
        gone(c);
        c.remove();
    }
    streaks(0);
    lens.removeAttribute('style');
    hud.removeAttribute('style');
    back.hidden = true;
}
const ART = {}, BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
function load(names) {
    return Promise.all(names.map(k => new Promise(ok => {
        if (ART[k])
            return ok();
        const i = new Image();
        i.onload = () => { ART[k] = i; (i.decode ? i.decode() : Promise.resolve()).then(ok, ok); };
        i.onerror = () => { console.error('missing picture ' + k); ok(); };
        i.src = (k.startsWith('logo-seq') && !document.documentElement.dataset.q ? '../' : 'art/') + k + '.webp';
    })));
}
function copy(k) {
    const i = ART[k] ? ART[k].cloneNode() : new Image();
    i.alt = '';
    return i;
}
const src = k => ART[k] ? ART[k].src : BLANK;
function scenery(k, { light = .8, drift = 0, ms = 2600 } = {}) {
    set.innerHTML = '';
    set.className = '';
    if (!k || !ART[k])
        return;
    const i = copy(k);
    i.className = k;
    i.style.filter = `brightness(${light})`;
    set.append(i);
    anim(i, [{ transform: `translateX(${drift}vw) scale(1.12)` }, { transform: `translateX(${-drift}vw) scale(${drift ? 1.12 : 1.2})` }], ms, { easing: 'ease-out' });
}
function put(name, { x = 50, y = 12, h = 74, w = 88, flip = false, cls = '', parent = cam } = {}) {
    const im = ART[name] || {}, box = el('sp ' + cls + (flip ? ' flip' : ''), '', parent), pic = copy(name);
    box.style.cssText = `--x:${x};--y:${y};--h:${h};--w:${w};--ar:${(im.naturalWidth || 1) / (im.naturalHeight || 1)}`;
    box.append(pic);
    return box;
}
function fly(box, dir, ms = 340) {
    return anim(box, [
        { transform: `translateX(${-dir * 130}vw) skewX(${dir * 16}deg)` },
        { transform: `translateX(${dir * 3}vw) skewX(${-dir * 5}deg)`, offset: .72 },
        { transform: 'none' }
    ], ms, { easing: 'cubic-bezier(.15,.75,.25,1)' });
}
const need = text => Math.max(.8, .3 + text.length / 18);
const shown = new Map();
function gone(box) {
    for (const [e, [text, at]] of shown)
        if (box === e || box.contains(e)) {
            const up = (performance.now() - at) / 1000;
            shown.delete(e);
            if (up < need(text) * .96)
                mark(`too fast: ${text} (${up.toFixed(2)} of ${need(text).toFixed(2)})`);
        }
}
function type(e, text, per = .016) {
    shown.set(e, [text, performance.now()]);
    let i = 0;
    const id = setInterval(() => {
        e.textContent = text.slice(0, ++i);
        if (i % 2)
            S.tick();
        if (i >= text.length)
            clearInterval(id);
    }, per * 1000);
    run.bag.push(() => clearInterval(id));
}
function caption(text, color = WHITE, parent = cam, label = false) {
    for (const o of parent.querySelectorAll('.caption')) {
        gone(o);
        o.remove();
    }
    const c = el('caption', '', parent), e = el('', '', c, 'span');
    c.style.color = color;
    if (label)
        e.textContent = text;
    else
        type(e, text);
    return c;
}
async function say(text, color, hold = 0, parent = cam) {
    caption(text, color, parent);
    await wait(Math.max(hold, need(text)));
}
const ctx = fx.getContext('2d'), front = fx2.getContext('2d');
let lines = [], bits = [], blow = 0, W = 0, H = 0;
function size() {
    const k = Math.max(2, Math.round(Math.min(innerWidth, innerHeight) / 260));
    W = fx.width = fx2.width = Math.ceil(innerWidth / k);
    H = fx.height = fx2.height = Math.ceil(innerHeight / k);
}
addEventListener('resize', size);
size();
function streaks(dir, speed = 1) {
    blow = dir * speed;
    lines = dir ? Array.from({ length: Math.round(H / 4) }, (_, i) => ({ x: rnd(0, W), y: Math.floor(rnd(0, H)), l: rnd(20, 110), v: rnd(.5, 1.7), t: i % 9 ? 1 : 2, c: [PINK, CYAN, '#4a3a72'][i % 3] })) : [];
}
function burst(px = 50, py = 50, n = 150, colors = [PINK, CYAN, LIME, WHITE], power = 1) {
    for (let i = 0; i < n; i++) {
        const a = rnd(0, 6.283), v = rnd(20, 240) * power;
        bits.push({ x: W * px / 100, y: H * py / 100, vx: Math.cos(a) * v * 1.35, vy: Math.sin(a) * v, w: rnd(2, 10), h: rnd(1, 3), life: rnd(.35, 1.1), c: pick(colors), g: 60 });
    }
}
function confetti(n = 160) {
    for (let i = 0; i < n; i++) {
        const s = i % 3, c = pick([PINK, CYAN, LIME, GOLD, WHITE, VIOLET]);
        bits.push(s ? { x: s === 1 ? 0 : W, y: H * .95, vx: (s === 1 ? 1 : -1) * rnd(60, 330), vy: rnd(-330, -120), w: rnd(3, 6), h: rnd(2, 4), life: rnd(1.4, 2.8), c, g: 210, flap: rnd(6, 16) }
            : { x: rnd(0, W), y: rnd(-H * .6, 0), vx: rnd(-20, 20), vy: rnd(40, 110), w: rnd(3, 6), h: rnd(2, 4), life: rnd(1.4, 3), c, g: 30, flap: rnd(6, 16) });
    }
}
let last = performance.now();
(function draw(now) {
    const d = Math.min(.05, (now - last) / 1000 || 0);
    last = now;
    ctx.clearRect(0, 0, W, H);
    front.clearRect(0, 0, W, H);
    for (const l of lines) {
        l.x += blow * 620 * l.v * d;
        if (blow > 0 && l.x > W + 10) {
            l.x = -l.l;
            l.y = Math.floor(rnd(0, H));
        }
        if (blow < 0 && l.x < -l.l) {
            l.x = W + 10;
            l.y = Math.floor(rnd(0, H));
        }
        ctx.fillStyle = l.c;
        ctx.fillRect(Math.round(l.x), l.y, Math.round(l.l), l.t);
    }
    bits = bits.filter(b => (b.life -= d) > 0);
    for (const b of bits) {
        b.x += b.vx * d;
        b.y += b.vy * d;
        b.vy += b.g * d;
        b.vx *= .985;
        front.fillStyle = b.c;
        front.globalAlpha = Math.min(1, b.life * 3);
        const w = b.flap ? Math.max(1, Math.abs(Math.sin(now / 1000 * b.flap)) * b.w) : b.w;
        front.fillRect(Math.round(b.x), Math.round(b.y), Math.round(w), Math.round(b.h));
        if (b.sheet && w > 4) {
            front.fillStyle = '#6b5a45';
            for (let y = 2; y < b.h - 1; y += 2)
                front.fillRect(Math.round(b.x) + 1, Math.round(b.y) + y, Math.round(w) - 2, 1);
        }
    }
    front.globalAlpha = 1;
    requestAnimationFrame(draw);
})(last);
let lit = 0;
function lightOf(rgb, a) { const [r, g, b] = rgb.map(v => { v = v * a / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; }
function flash(color = WHITE, ms = 260) {
    if (performance.now() - lit < 360)
        return;
    lit = performance.now();
    mark('flash');
    veil.style.background = color;
    const rgb = getComputedStyle(veil).backgroundColor.match(/[\d.]+/g).slice(0, 3).map(Number);
    let a = .6;
    while (lightOf(rgb, a) > .085)
        a -= .02;
    anim(veil, [{ opacity: a }, { opacity: 0 }], ms);
}
function shake(amp = 1.2, ms = 300) {
    const x = rnd(-1, 1) > 0 ? 1 : -1, at = (k, o) => ({ transform: `translate(${x * amp * k}vmin,${-amp * k * .8}vmin) rotate(${x * k * amp * .22}deg)`, offset: o, easing: 'ease-out' });
    stage.animate([at(0, 0), at(1, .1), at(-.5, .42), at(.18, .74), at(0, 1)], { duration: Math.min(ms, 420) });
}
const SLAM = [{ transform: 'scale(2.6)', opacity: 0 }, { transform: 'scale(1.35)', opacity: .12, offset: .5 }, { transform: 'scale(.95)', opacity: 1, offset: .8 }, { transform: 'none', opacity: 1 }];
const word = (t, cls) => `<b class="${cls}" data-t="${t}">${t}</b>`;
async function title({ mascot, joke, com = dropCom, mh = 58, mw, first, quick = false, alone = false, then = 0 }) {
    clear();
    mark('title');
    if (run.peak)
        mark('peak off by ' + ((performance.now() - run.peak) / 1000).toFixed(2));
    scenery('bg-clash', { light: 1, ms: 9000 });
    set.className = 'clash';
    const her = PRIVATE && !alone, end = el('end' + (her ? ' duo' : alone ? ' alone' : ''));
    const left = el('side', '', end), mid = el('mid', '', end), right = her ? el('side', '', end) : null;
    const t = el('title', word('nonrocker', 'one') + word('records', 'two') + word('.com', 'com'), mid);
    const dot = $('.com', t);
    dot.style.opacity = 0;
    const below = el('below', '', mid);
    const m = mascot && put(mascot, { cls: 'stand', parent: left, h: mh, w: mw || 26 });
    const a = right && put('nobody', { cls: 'stand', parent: right, h: 82, w: 25 });
    const photo = SCENES[N].party[PRIVATE ? 0 : 1];
    if (quick) {
        dot.style.opacity = 1;
        snap(end, photo, true);
    }
    else {
        if (m && first)
            m.firstChild.src = src(first);
        S.play('clash', .5);
        S.drop();
        flash(WHITE, 380);
        shake(1.7, 420);
        burst(28, 45, 190, [PINK, '#ff8ad8', WHITE]);
        burst(72, 45, 190, [CYAN, '#b5fbff', WHITE]);
        anim(t, SLAM, 300);
        if (m)
            anim(m, [{ transform: 'translateX(-90vw)' }, { transform: 'none' }], 420, { delay: 240, fill: 'both', easing: 'cubic-bezier(.1,.8,.2,1)' });
        if (a)
            anim(a, [{ transform: 'translateX(90vw)' }, { transform: 'none' }], 420, { delay: 240, fill: 'both', easing: 'cubic-bezier(.1,.8,.2,1)' });
        await wait(1.25);
        await com(dot, m, t);
        mark('com');
        await wait(.55);
    }
    const j = el('joke', '', below);
    if (quick)
        j.textContent = her ? '' : joke;
    else {
        type(j, joke, .02);
        await wait(need(joke) + .1);
        snap(end, photo);
        await wait(then || (her ? 1.7 : 1));
    }
    if (then)
        return;
    if (her) {
        gone(j);
        j.remove();
        const n = el('note', '', below);
        if (!quick) {
            anim(n, [{ opacity: 0 }, { opacity: 1 }], 500);
            await wait(1.5);
        }
    }
    const go = el('go', CFG.address, below, 'button');
    go.type = 'button';
    go.setAttribute('aria-label', 'Go in to ' + CFG.address);
    go.onclick = enter;
    if (STILL) {
        const p = el('again', 'play the opening', below, 'button');
        p.type = 'button';
        p.onclick = () => { Q.delete('still'); Q.set('move', ''); location.search = Q; };
    }
    skipper.hidden = true;
    run.ready = true;
    mark('ready');
    go.focus({ preventScroll: true });
}
function snap(end, photo, quiet) {
    if (!ART[photo])
        return;
    end.classList.add('photo');
    scenery(photo, { light: 1, ms: 14000 });
    set.className = 'photo';
    if (photo === 'party-gang')
        set.firstChild.style.objectPosition = '50% 8%';
    if (photo === 'party-gift' && tall())
        set.firstChild.style.objectPosition = '22% 10%';
    if (quiet)
        return;
    mark('photo');
    S.shutter();
    S.kazoo();
    S.cheer(2.2);
    shake(1.4, 260);
    confetti(260);
    const f = el('shutter');
    anim(f, [{ opacity: 1 }, { opacity: 1, offset: .3 }, { opacity: 0 }], 420);
}
async function dropCom(dot) {
    S.play('whoosh_in', .7);
    await wait(.3);
    dot.style.opacity = 1;
    anim(dot, [{ transform: 'translateY(-90vh) rotate(-30deg)' }, { transform: 'translateY(6%) rotate(-3deg)', offset: .7 }, { transform: 'rotate(-6deg)' }], 260, { easing: 'cubic-bezier(.5,0,.6,1)' });
    await wait(.19);
    landCom(dot);
}
function landCom(dot) {
    S.stamp();
    flash(LIME, 240);
    shake(2, 340);
    const r = dot.getBoundingClientRect();
    burst((r.left + r.width / 2) / innerWidth * 100, (r.top + r.height / 2) / innerHeight * 100, 170, [LIME, WHITE, PINK]);
}
const door = sc => sc.home ? (Q.has('site') || sc.home === true ? document.documentElement.dataset.home || 'home.html' : sc.home) : CFG.front;
function enter() {
    if (run.gone)
        return;
    run.gone = true;
    try {
        if (!PRIVATE)
            localStorage.setItem(CFG.seen, '1');
    }
    catch (e) { }
    S.play('start', .8);
    veil.style.background = '#fff';
    anim(veil, [{ opacity: 0 }, { opacity: 1 }], 260);
    setTimeout(() => { if (Q.has('frame'))
        restart(SCENES[N]);
    else
        location.href = document.documentElement.dataset.next || (SCENES[N].next ? `play.html?i=${SCENES[N].next}&move` : door(SCENES[N])); }, 330);
}
const S = (() => {
    let ac, out, one, ear, held, buf = {}, live = {}, on = null;
    function silence() {
        const n = 44100, v = new DataView(new ArrayBuffer(44 + n * 2)), put4 = (at, t) => [...t].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
        put4(0, 'RIFF');
        v.setUint32(4, 36 + n * 2, true);
        put4(8, 'WAVEfmt ');
        v.setUint32(16, 16, true);
        v.setUint16(20, 1, true);
        v.setUint16(22, 1, true);
        v.setUint32(24, n, true);
        v.setUint32(28, n * 2, true);
        v.setUint16(32, 2, true);
        v.setUint16(34, 16, true);
        put4(36, 'data');
        v.setUint32(40, n * 2, true);
        const e = new Audio(URL.createObjectURL(new Blob([v], { type: 'audio/wav' })));
        e.loop = true;
        e.disableRemotePlayback = true;
        return e;
    }
    const hold = () => { if (PRIVATE || Q.has('site'))
        try {
            held = held || silence();
            held.play().catch(() => 0);
        }
        catch (e) { } };
    const node = (g, to = out) => { const n = ac.createGain(); n.gain.value = g; n.connect(to); return n; };
    function tone(f0, f1, dur, { type = 'square', g = .12, at = 0 } = {}) {
        if (!ac)
            return;
        const t = ac.currentTime + at, o = ac.createOscillator(), n = node(0, one);
        o.type = type;
        o.frequency.setValueAtTime(f0, t);
        o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
        n.gain.setValueAtTime(g, t);
        n.gain.exponentialRampToValueAtTime(.0008, t + dur);
        o.connect(n);
        o.start(t);
        o.stop(t + dur);
    }
    function noise(dur, { f = 1200, q = .8, g = .3, at = 0, type = 'bandpass' } = {}) {
        if (!ac)
            return;
        const t = ac.currentTime + at, b = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate), d = b.getChannelData(0);
        for (let i = 0; i < d.length; i++)
            d[i] = Math.random() * 2 - 1;
        const s = ac.createBufferSource(), k = ac.createBiquadFilter(), n = node(0, one);
        s.buffer = b;
        k.type = type;
        k.frequency.value = f;
        k.Q.value = q;
        n.gain.setValueAtTime(g, t);
        n.gain.exponentialRampToValueAtTime(.0008, t + dur);
        s.connect(k);
        k.connect(n);
        s.start(t);
    }
    return {
        wake() {
            try {
                if ((PRIVATE || Q.has('site')) && navigator.audioSession)
                    navigator.audioSession.type = 'playback';
            }
            catch (e) { }
            hold();
            if (ac)
                return ac.resume();
            ac = new (window.AudioContext || window.webkitAudioContext)();
            const c = ac.createDynamicsCompressor();
            c.threshold.value = -14;
            c.ratio.value = 14;
            c.attack.value = .002;
            c.release.value = .16;
            const cap = ac.createGain();
            cap.gain.value = .78;
            c.connect(cap);
            cap.connect(ac.destination);
            ear = ac.createAnalyser();
            ear.fftSize = 2048;
            cap.connect(ear);
            out = ac.createGain();
            out.gain.value = mute.on ? 0 : .85;
            out.connect(c);
            one = node(1);
            ac.resume();
        },
        unpack() {
            const song = (window.SONGS || {})[tune()], all = { ...window.SOUNDS, ...(window.FANFARE ? { fanfare: window.FANFARE.music } : {}), ...(song ? { ['song' + tune()]: song.music, ['kazoo' + tune()]: song.kazoo } : {}) };
            for (const k in buf)
                if (/^song/.test(k) && !(k in all))
                    delete buf[k];
            return Promise.all(Object.entries(all).map(async ([k, v]) => {
                if (buf[k])
                    return;
                try {
                    buf[k] = await ac.decodeAudioData(Uint8Array.from(atob(v), ch => ch.charCodeAt(0)).buffer);
                }
                catch (e) { }
            }));
        },
        async awake(ms) { for (const t = performance.now(); ac && performance.now() - t < ms; await new Promise(r => setTimeout(r, 30)))
            if (ac.state === 'running')
                return true; return false; },
        off(on) { if (out)
            out.gain.value = on ? 0 : .85; mute.on = on; },
        level() { if (!ear)
            return 0; const d = new Float32Array(ear.fftSize); ear.getFloatTimeDomainData(d); return d.reduce((m, v) => Math.max(m, Math.abs(v)), 0); },
        state() { return ac ? ac.state : 'never opened'; },
        past() { return `${navigator.audioSession ? navigator.audioSession.type : 'no setting'}, recording ${held && !held.paused ? 'plays' : 'does not play'}`; },
        hush(on) { if (!ac)
            return; if (on) {
            ac.suspend();
            if (held)
                held.pause();
        }
        else {
            ac.resume();
            hold();
        } },
        play(k, g = 1, from = 0, loop = false) {
            if (!ac || !buf[k])
                return;
            const s = ac.createBufferSource(), n = node(g);
            s.buffer = buf[k];
            s.loop = loop;
            s.connect(n);
            s.start(0, Math.max(0, from));
            (live[k] = live[k] || []).push([s, n]);
        },
        loop(k, g) { this.play(k, g, 0, true); },
        stop(k) {
            if (!k || k === 'song')
                on = null;
            if (!k && one) {
                one.gain.setTargetAtTime(0, ac.currentTime, .03);
                one = node(1);
            }
            for (const n of k ? [k] : Object.keys(live)) {
                for (const [s, g] of live[n] || [])
                    try {
                        g.gain.setTargetAtTime(0, ac.currentTime, .04);
                        s.stop(ac.currentTime + .25);
                    }
                    catch (e) { }
                live[n] = [];
            }
        },
        needle(pos, after = 0, fade = .03, g = .8) {
            const song = (window.SONGS || {})[tune()], b = buf['song' + tune()];
            if (!ac || !song || !b)
                return;
            if (pos < 0) {
                after -= pos;
                pos = 0;
            }
            const lead = b.duration - song.dur > .012 ? .025 : 0;
            const s = ac.createBufferSource(), n = node(0), t = ac.currentTime + after;
            this.stop('song');
            s.buffer = b;
            s.loop = true;
            s.loopStart = song.loop[0] + lead;
            s.loopEnd = song.loop[1] + lead;
            n.gain.setValueAtTime(0, t);
            n.gain.linearRampToValueAtTime(g * song.gain, t + fade);
            s.connect(n);
            s.start(t, pos + lead);
            live.song = [[s, n]];
            on = { t, pos, song, n, s, lead };
        },
        hold(far, near) { if (on) {
            const b = this.beatlen();
            on.s.loopStart = on.song.drop - far * b + on.lead;
            on.s.loopEnd = on.song.drop - near * b + on.lead;
        } },
        cue(beats) { const s = beats * this.beatlen(); run.peak = performance.now() + s * 1000; this.needle(on || buf['song' + tune()] ? window.SONGS[tune()].drop - s : 0, 0, .008); return s; },
        where() { return on ? on.pos + ac.currentTime - on.t : null; },
        climb(away) {
            const song = (window.SONGS || {})[tune()], at = LANDS[N];
            if (!song || !(at || away))
                return;
            const left = away || at[PRIVATE ? 0 : 1] - (performance.now() - run.t0) / 1000, wait = song.bpm ? left % (60 / song.bpm) : 0;
            this.needle(song.drop - left + wait, wait, .06);
        },
        rise(s) {
            run.peak = performance.now() + s * 1000;
            const song = (window.SONGS || {})[tune()];
            if (!song || !ac)
                return;
            const off = on ? this.where() - (song.drop - s) : null;
            if (off !== null)
                mark('song off by ' + off.toFixed(2));
            if (off === null || Math.abs(off) > .09)
                this.needle(song.drop - s, 0, .06);
        },
        drop() {
            const song = (window.SONGS || {})[tune()];
            if (!song || !ac)
                return;
            const off = on ? this.where() - song.drop : null;
            mark('drop off by ' + (off === null ? 'all' : off.toFixed(2)));
            if (off === null || Math.abs(off) > .05)
                this.needle(song.drop, 0, .004);
            if (on) {
                on.n.gain.setValueAtTime(.8 * song.gain, ac.currentTime + .05);
                on.n.gain.setTargetAtTime(.42 * song.gain, ac.currentTime + 5.5, 1.4);
            }
        },
        kazoo(g = .5) {
            const song = (window.SONGS || {})[tune()], b = buf['kazoo' + tune()];
            if (!song || !b)
                return;
            const beat = song.bpm ? 60 / song.bpm : 0, wait = on && beat ? beat - ((this.where() - song.drop) % beat + beat) % beat : 0;
            const s = ac.createBufferSource(), n = node(g);
            s.buffer = b;
            s.connect(n);
            s.start(ac.currentTime + wait);
            (live.kazoo = live.kazoo || []).push([s, n]);
        },
        async preview(wanted) {
            await script(`songs/${wanted}.js`);
            if (SONG !== wanted)
                return;
            await this.unpack();
            if (SONG !== wanted || run.on)
                return;
            const song = window.SONGS[wanted];
            this.needle(song.drop - 8, 0, .3);
            if (on)
                on.n.gain.setTargetAtTime(0, ac.currentTime + 24, .5);
        },
        key() { return ((window.SONGS || {})[tune()] || { bass: 41.2 }).bass / 41.2; },
        beatlen() { return 60 / (((window.SONGS || {})[tune()] || {}).bpm || 132); },
        tick() { tone(rnd(1250, 1450), 900, .025, { g: .035 }); },
        beep() { tone(880, 880, .09, { g: .06 }); },
        alarm() { tone(620, 610, .16, { g: .08 }); tone(470, 460, .2, { g: .08, at: .18 }); },
        thud() { tone(130, 38, .22, { type: 'sine', g: .6 }); noise(.08, { f: 500, g: .25 }); },
        stamp() { tone(180, 32, .4, { type: 'sine', g: .9 }); noise(.16, { f: 900, g: .6 }); tone(1500, 1480, .5, { type: 'triangle', g: .09, at: .02 }); },
        chomp() { noise(.07, { f: 1900, g: .8 }); tone(210, 45, .16, { type: 'sawtooth', g: .4 }); noise(.12, { f: 700, g: .7, at: .09 }); },
        growl(d = .9) { tone(58, 74, d, { type: 'sawtooth', g: .3 }); tone(61, 70, d, { type: 'square', g: .12 }); },
        burp() { tone(150, 62, .42, { type: 'sawtooth', g: .5 }); tone(78, 40, .5, { type: 'square', g: .25 }); noise(.35, { f: 420, g: .3 }); },
        boing() { tone(170, 520, .1, { type: 'sine', g: .4 }); tone(520, 150, .3, { type: 'sine', g: .35, at: .1 }); },
        bass() { const r = 41.2 * this.key(); for (const [k, g] of [[1, .55], [2, .4], [3, .14], [4, .1]])
            tone(r * k, r * k * .995, 2.1, { type: k < 2 ? 'sine' : 'sawtooth', g }); noise(.03, { f: 2600, g: .3 }); },
        slash() { noise(.5, { f: 4200, q: 2, g: .6 }); tone(2400, 260, .4, { type: 'sawtooth', g: .14 }); },
        glass() { for (let i = 0; i < 9; i++)
            tone(rnd(1800, 5200), rnd(1500, 4200), rnd(.12, .5), { type: 'triangle', g: .1, at: i * .028 }); noise(.3, { f: 5200, g: .5 }); },
        snore() { mark('snore'); noise(.95, { f: 230, q: 1.6, g: 3.2 }); tone(86, 62, .85, { type: 'sawtooth', g: .3 }); noise(.75, { f: 1500, q: 3, g: .7, at: 1.05 }); },
        cheer(d = 2) { for (const [f, q, g] of [[900, .6, .22], [1700, .9, .16], [2900, 1.4, .07]])
            noise(d, { f, q, g }); for (let i = 0; i < 7; i++)
            tone(rnd(520, 900), rnd(900, 1500), rnd(.15, .4), { type: 'triangle', g: .03, at: rnd(0, d * .6) }); },
        honk() { for (const [a, b, at] of [[310, 250, 0], [360, 270, .26]]) {
            tone(a, b, .24, { type: 'sawtooth', g: .4, at });
            tone(a * 1.52, b * 1.5, .22, { type: 'square', g: .12, at });
        } },
        ding() { tone(1318, 1310, .7, { type: 'sine', g: .3 }); tone(1046, 1040, .9, { type: 'sine', g: .25, at: .16 }); },
        shutter() { noise(.03, { f: 3800, g: .7 }); noise(.05, { f: 2100, g: .6, at: .07 }); },
        fuzz(d) { noise(d, { f: 3200, q: .3, g: .4 }); },
        low(f) { tone(f, f, .22, { type: 'sawtooth', g: .32 }); tone(f * 2, f * 2, .16, { type: 'square', g: .1 }); },
        snare() { noise(.14, { f: 1900, q: .5, g: .5 }); tone(200, 120, .09, { g: .15 }); },
        pluck(f) { tone(f, f * .995, .16, { type: 'sawtooth', g: .09 }); },
        tock() { noise(.03, { f: 2400, g: .5 }); tone(240, 120, .05, { g: .15 }); },
    };
})();
let lifted = -1e4;
function onTap(fn) {
    let from = null;
    const hit = e => {
        if (e.type === 'touchstart') {
            from = e.touches[0];
            return;
        }
        if (e.target.closest && e.target.closest('#skip,#mute,#home,.first,.go,.again'))
            return;
        if (e.type === 'keydown' && ['Shift', 'Control', 'Alt', 'Meta', 'Tab', 'Escape'].includes(e.key))
            return;
        if (e.type === 'click' && performance.now() - lifted < 700)
            return;
        let pulled = false;
        if (e.type === 'touchend') {
            if (e.touches.length)
                return;
            const to = e.changedTouches[0];
            pulled = !!from && Math.hypot(to.clientX - from.clientX, to.clientY - from.clientY) > 10;
            lifted = performance.now();
            if (e.cancelable)
                e.preventDefault();
        }
        fn(e, pulled);
    };
    const kinds = ['touchstart', 'touchend', 'click', 'keydown'];
    for (const k of kinds)
        addEventListener(k, hit, { passive: k === 'touchstart' });
    return () => { for (const k of kinds)
        removeEventListener(k, hit); };
}
const script = src => new Promise(ok => { const e = document.createElement('script'); e.src = src; e.onload = e.onerror = ok; document.head.append(e); });
async function allHere(most = 12) { await Promise.race([run.later, wait(most)]); await S.unpack(); mark('all here'); }
const ending = sc => sc.end ? title({ ...sc.end, quick: true }) : sc.last(true);
async function start() {
    const sc = SCENES[N], mine = run;
    let seen = false;
    try {
        seen = !PRIVATE && !Q.has('move') && localStorage.getItem(CFG.seen);
    }
    catch (e) { }
    if (seen)
        return location.replace(door(SCENES[N]));
    const all = [...new Set([...sc.art, sc.party[PRIVATE ? 0 : 1], ...(sc.end ? [sc.end.mascot] : []), 'bg-clash', ...(sc.set ? [sc.set] : []), ...(PRIVATE && sc.end ? ['nobody'] : [])])];
    const later = sc.later ? all.filter(k => !sc.later(k)) : [];
    const first = STILL ? ['bg-clash', ...(sc.home ? ['couch'] : []), ...(sc.end ? [sc.end.mascot] : []), sc.party[PRIVATE ? 0 : 1]] : [sc.set || 'bg-clash', ...(sc.first || [])];
    const bar = el('loading', '', hud), late = setTimeout(() => { bar.textContent = 'one second'; }, 600);
    const fonts = ['--name-font', '--say-font', '--title-font'].map(f => document.fonts.load('40px ' + css(f)).catch(() => 0));
    await Promise.all([load(first), ...fonts]);
    clearTimeout(late);
    bar.remove();
    if (mine.dead)
        return;
    if (STILL)
        return ending(sc);
    const gate = el('gate');
    if (sc.set)
        scenery(sc.set, { light: .8, ms: 14000 });
    skipper.hidden = PRIVATE;
    muter.hidden = false;
    try {
        await sc.gate(gate);
    }
    catch (e) {
        if (e === SKIP)
            return;
        throw e;
    }
    const p = el('press', `<span>${sc.press}</span><small>tap anywhere, sound on</small>`, gate, 'button');
    p.type = 'button';
    if (sc.big)
        p.classList.add('loud');
    if (!PRIVATE)
        el('first', `<b>nonrocker records</b><a href="${door(sc)}">skip the opening</a><a href="mailto:${CFG.mail}">${CFG.mail}</a>`, gate);
    mark('gate');
    const song = () => (window.SONGS || {})[tune()] ? 0 : script(`songs/${tune()}.js`);
    const rest = Promise.all([load(all.filter(k => !later.includes(k))), window.SOUNDS ? 0 : script('sounds.js'), sc.later ? 0 : song(), ...(sc.extra || []).map(script)]);
    mine.later = sc.later ? rest.then(() => Promise.all([load(later), song()])) : rest;
    const tapped = await new Promise(ok => {
        const stop = onTap(async (e, pulled) => {
            clearTimeout(hushing);
            S.wake();
            if (pulled && !(await S.awake(400))) {
                const s = $('small', p);
                if (s)
                    s.textContent = 'good. now one tap, for the sound';
                return;
            }
            stop();
            ok(true);
        });
        run.bag.push(() => { stop(); ok(false); });
    });
    if (!tapped)
        return;
    const slow = setTimeout(() => { p.innerHTML = '<span>one second</span>'; mark('waiting'); }, 200), top = $('.first', gate);
    await Promise.race([rest.then(() => S.unpack()), new Promise(r => setTimeout(r, 15000))]);
    clearTimeout(slow);
    if (mine.dead)
        return;
    p.remove();
    if (top)
        top.remove();
    run.t0 = performance.now();
    run.on = true;
    skipper.hidden = false;
    try {
        await sc.play(gate);
        if (sc.end)
            await title(sc.end);
    }
    catch (e) {
        if (e !== SKIP) {
            console.error(e);
            ending(sc);
        }
    }
}
let hushing = 0;
function restart(done) {
    if (!Q.has('frame'))
        return location.reload();
    const old = run;
    old.dead = true;
    for (const f of old.bag)
        f();
    S.stop();
    for (const a of document.getAnimations())
        a.cancel();
    bits = [];
    shown.clear();
    clear();
    scenery(null);
    run = { dead: false, bag: [], t0: performance.now() };
    skipper.hidden = muter.hidden = true;
    hushing = setTimeout(() => S.hush(true), 350);
    if (window.HOME)
        HOME(done);
    else
        start();
}
function skip() {
    if (run.ready || run.dead)
        return;
    if (!PRIVATE)
        return enter();
    if (!run.on)
        return;
    const old = run;
    old.dead = true;
    for (const f of old.bag)
        f();
    run = { dead: false, bag: [], t0: old.t0, on: true };
    S.stop();
    for (const a of document.getAnimations())
        a.cancel();
    bits = [];
    shown.clear();
    ending(SCENES[N]);
}
skipper.addEventListener('click', skip);
muter.addEventListener('click', () => { S.off(!mute.on); muter.textContent = mute.on ? 'sound is off' : 'sound off'; muter.setAttribute('aria-pressed', mute.on); });
addEventListener('keydown', e => { if (e.key === 'Escape')
    skip(); });
addEventListener('pageshow', e => { if (e.persisted)
    restart(); });
addEventListener('touchend', () => { if (run.on && !document.hidden && ['suspended', 'interrupted'].includes(S.state()))
    S.wake(); });
let away = 0;
document.addEventListener('visibilitychange', () => {
    if (document.hidden)
        away = performance.now();
    else if (run.on && !run.ready && !run.idle && performance.now() - away > 1500)
        return restart();
    S.hush(document.hidden);
});
const MON = [[627, 207], [747, 222], [717, 307], [602, 282]];
function quadMatrix(r, p) {
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = p;
    const dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3, det = dx1 * dy2 - dx2 * dy1;
    const g = (sx * dy2 - dx2 * sy) / det, h = (dx1 * sy - sx * dy1) / det;
    const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3;
    const u = v => v / r.w, w = v => v / r.h, o = (m, n, k) => k - m * r.x / r.w - n * r.y / r.h;
    return `matrix3d(${[u(a), u(d), 0, u(g), w(b), w(e), 0, w(h), 0, 0, 1, 0, o(a, b, x0), o(d, e, y0), 0, o(g, h, 1)].map(v => +v.toFixed(8)).join(',')})`;
}
async function pullBack(secs, { upright = false, see = .5, name = false } = {}) {
    const vw = innerWidth, vh = innerHeight, small = upright && vh > vw, k = small ? Math.max(vw / 640, .72 * vh / 864) : Math.max(vw / 1152, vh / 864);
    const ox = Math.min(0, Math.max(vw - 1152 * k, vw * .5 - (small ? 712 : 674) * k)), oy = small ? 0 : Math.min(0, Math.max(vh - 864 * k, vh * .42 - 300 * k));
    back.classList.toggle('upright', small);
    back.src = src('couch');
    back.hidden = false;
    Object.assign(back.style, { width: 1152 * k + 'px', height: 864 * k + 'px', inset: 'auto', left: 0, top: 0, objectFit: 'fill' });
    const q = MON.map(([x, y]) => [ox + x * k, oy + y * k]), qc = [0, 1].map(i => q.reduce((s, c) => s + c[i], 0) / 4);
    const cw = Math.min(vw, vh * 1.32), ch = Math.min(vh, vw / 1.32), r = { x: (vw - cw) / 2, y: Math.min(vh - ch, Math.max(0, vh * (small ? see : .5) - ch / 2)), w: cw, h: ch };
    const own = [[r.x, r.y], [r.x + cw, r.y], [r.x + cw, r.y + ch], [r.x, r.y + ch]], S0 = 1.1 * Math.max(vw / (110 * k), vh / (84 * k));
    if (name) {
        const t = $('.end .mid', cam), at = t && $('.title', t).getBoundingClientRect(), fits = at && at.left >= r.x && at.right <= r.x + cw && at.bottom <= r.y + ch;
        const tv = $('.tvname', cam) || el('tvname', '<b>nonrocker <u>records</u></b><i>.com</i>');
        if (!fits && !tv.firstChild.matches('img'))
            tv.prepend(copy('party-in'));
        Object.assign(tv.style, { left: r.x + 'px', top: r.y + 'px', width: cw + 'px', height: ch + 'px', fontSize: cw * .093 + 'px' });
        if (secs) {
            tv.style.opacity = fits ? 0 : 1;
            if (t && !fits) {
                anim(t, [{ opacity: 1 }, { opacity: 0 }], 320);
                anim(tv, [{ opacity: 0 }, { opacity: 1 }], 320);
            }
        }
    }
    const t0 = performance.now();
    for (;;) {
        const t = secs ? Math.min(1, (performance.now() - t0) / 1000 / secs) : 1, e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, m = Math.min(1, e / .3), mix = m * m * (3 - 2 * m);
        const s = Math.pow(S0, 1 - e), z = 1 - (s - 1) / (S0 - 1), c = [vw / 2 + (qc[0] - vw / 2) * z, vh / 2 + (qc[1] - vh / 2) * z];
        back.style.transform = `translate(${c[0] + s * (ox - qc[0])}px,${c[1] + s * (oy - qc[1])}px) scale(${s})`;
        lens.style.transform = quadMatrix(r, q.map((p, i) => [0, 1].map(j => own[i][j] * (1 - mix) + (c[j] + s * (p[j] - qc[j])) * mix)));
        lens.style.clipPath = `inset(${r.y * mix}px ${r.x * mix}px ${(vh - r.y - ch) * mix}px)`;
        if (t >= 1)
            break;
        await wait(.012);
    }
}
const FACES = { matt: [.41, .095, .62], clive: [.345, .09, .54], haven: [.62, .115, .86], mallory: [.55, .11, .9], roadie: [.64, .21, .95], 'pedal-awake': [.42, .42, 1.02], couch: [.585, .3, .21], nobody: [.317, .13, .54] };
const BALL = '49.2% 64.2%';
const crystal = { haze(ms, dark = '') { scenery('bg-city', { light: .42, ms }); set.className = 'haze ' + dark; } };
const SCENES = {};
const HIT = 8, WALL_AT = 5.2, PAGES = 17;
const PAGE_AT = [0, 1, 1.5, 2, 2.5, 3, 3.25, 3.5, 3.75, 4, 4.17, 4.34, 4.51, 4.68, 4.85, 5.02];
const LOGO_ART = [...Array.from({ length: PAGES }, (_, i) => `logo/p${String(i + 1).padStart(2, '0')}`), 'logo/wall', 'logo/final', 'logo/shape', 'logo/melt'];
const ACID = '#dfff00', MELT = [0, 4, 2, 5, 7, 9], MELT_AT = 1.0, MELT_FOR = .22;
async function logoIntro({ from = 0, ball = null, stay = 3.2 } = {}) {
    if (!ball) {
        clear();
        scenery(null);
    }
    const k = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight, c = el('logo', '', cam, 'canvas'), g = c.getContext('2d');
    c.width = w * k;
    c.height = h * k;
    g.scale(k, k);
    const pages = LOGO_ART.slice(0, PAGES).map(n => ART[n]), wall = ART['logo/wall'], head = ART['logo/final'], shape = ART['logo/shape'], melt = ART['logo/melt'];
    const L = Math.min(w * .96, h * .9), cx = w / 2, cy = h * (h > w ? .43 : .47), bx = ball ? ball.x : cx, by = ball ? ball.y : cy;
    const t0 = performance.now() - from * 1000, now = () => (performance.now() - t0) / 1000;
    const big = Math.min(3, k * 2), hole = document.createElement('canvas');
    hole.width = hole.height = L * big;
    const hg = hole.getContext('2d');
    if (wall && shape) {
        hg.drawImage(shape, 0, 0, hole.width, hole.height);
        hg.globalCompositeOperation = 'source-atop';
        hg.drawImage(wall, 0, 0, hole.width, hole.width * wall.naturalHeight / wall.naturalWidth);
        hg.drawImage(wall, 0, hole.width * wall.naturalHeight / wall.naturalWidth, hole.width, hole.width * wall.naturalHeight / wall.naturalWidth);
    }
    const ease = x => x < 0 ? 0 : x > 1 ? 1 : 1 - (1 - x) ** 3, inout = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
    let over = false, landed = false, sparks = [];
    run.bag.push(() => { over = true; });
    S.play('fanfare', .85 * ((window.FANFARE || {}).gain || 1), from);
    mark('logo');
    const pageBox = ball ? ball.r * 1.72 : Math.min(w * 1.04, h * 1.2), small = ball ? ball.r * 2.15 / L : 1;
    function draw() {
        if (over)
            return;
        requestAnimationFrame(draw);
        const t = now();
        g.clearRect(0, 0, w, h);
        g.save();
        if (ball && t < HIT) {
            g.beginPath();
            g.arc(bx, by, ball.r, 0, 7);
            g.clip();
        }
        if (t < HIT || !ball) {
            g.globalAlpha = 1;
            g.fillStyle = ball ? '#1a0733' : '#07040d';
            g.fillRect(0, 0, w, h);
        }
        if (t < WALL_AT) {
            let i = PAGE_AT.length - 1;
            while (i > 0 && PAGE_AT[i] > t)
                i--;
            const u = t - PAGE_AT[i], im = pages[i], fast = inout((t - 2.8) / 1.4), s = 1 + .1 * Math.exp(-u * 16) + .035 * u, wide = pageBox * s;
            if (im) {
                g.globalAlpha = (1 - .34 * fast) * (i ? 1 : Math.min(1, u * 2.5));
                g.translate(bx, by);
                g.rotate((i % 2 ? 1 : -1) * .05 * Math.exp(-u * 14));
                g.drawImage(im, -wide / 2, -wide * 500 / 1520, wide, wide * 500 / 760);
            }
        }
        else if (t < HIT) {
            const u = Math.min(1, (t - WALL_AT) / (HIT - .5 - WALL_AT)), s = small * (1 + 5.4 * (1 - inout(u)) ** 1.7), a = Math.min(1, (t - WALL_AT) / .25) * (.4 + .5 * inout((u - .62) / .38));
            g.translate(bx, by);
            g.scale(s, s);
            if (u > .55) {
                const glow = g.createRadialGradient(0, 0, L * .2, 0, 0, L * .8);
                glow.addColorStop(0, `rgba(223,255,0,${.2 * inout((u - .55) / .45)})`);
                glow.addColorStop(1, 'rgba(223,255,0,0)');
                g.fillStyle = glow;
                g.fillRect(-L, -L, 2 * L, 2 * L);
            }
            g.globalAlpha = a;
            g.drawImage(hole, -L / 2, -L / 2, L, L);
            if (u > .45 && head) {
                g.globalAlpha = inout((u - .45) / .45);
                g.drawImage(head, -L / 2, -L / 2, L, L);
            }
        }
        g.restore();
        if (t >= HIT) {
            if (!landed) {
                landed = true;
                land();
            }
            const u = t - HIT, far = Math.hypot(w, h), r = Math.max(ball ? ball.r : 0, ease(u / .36) * far);
            g.globalAlpha = 1;
            g.fillStyle = ACID;
            g.beginPath();
            g.arc(bx, by, r, 0, 7);
            g.fill();
            g.save();
            g.globalAlpha = .13 * Math.min(1, u * 2);
            g.fillStyle = '#000';
            g.translate(cx, cy);
            g.rotate(u * .1);
            for (let i = 0; i < 14; i++) {
                g.beginPath();
                g.moveTo(0, 0);
                g.arc(0, 0, Math.min(r, far), i * Math.PI / 7, i * Math.PI / 7 + .2);
                g.fill();
            }
            g.restore();
            const m = Math.floor((u - MELT_AT) / MELT_FOR), kick = Math.exp(-Math.max(0, m >= MELT.length ? u - MELT_AT - MELT.length * MELT_FOR : u) * 9), b = 1 + .22 * kick * Math.cos(u * 22), go = ball ? ease(u / .25) : 1;
            g.save();
            g.translate(bx + (cx - bx) * go, by + (cy - by) * go);
            g.scale(b, 2 - b);
            if (m >= 0 && m < MELT.length && melt) {
                const n = MELT[m], q = melt.naturalWidth / 4;
                g.rotate((m % 2 ? 1 : -1) * .035);
                g.drawImage(melt, (n % 4) * q, Math.floor(n / 4) * q, q, q, -L * .53, -L * .53, L * 1.06, L * 1.06);
            }
            else if (head) {
                const z = 1 + .012 * Math.sin(u * 3);
                g.scale(z, z);
                g.drawImage(head, -L / 2, -L / 2, L, L);
            }
            g.restore();
            sparks = sparks.filter(p => (p.life -= .016) > 0);
            for (const p of sparks) {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += .16;
                g.globalAlpha = Math.min(1, p.life * 2);
                g.fillStyle = p.c;
                g.fillRect(p.x, p.y, p.s, p.s * .6);
            }
        }
    }
    function land() {
        mark('logo hit');
        shake(2.4, 420);
        for (let i = 0; i < 90; i++) {
            const a = rnd(0, 6.28), v = rnd(3, 15);
            sparks.push({ x: bx, y: by, vx: Math.cos(a) * v * 1.3, vy: Math.sin(a) * v - 2, s: rnd(4, 13), life: rnd(.6, 1.6), c: pick(['#000', WHITE, PINK, '#000']) });
        }
    }
    draw();
    await wait(HIT + MELT_AT - now());
    for (let i = 0; i < MELT.length; i++) {
        S.tock();
        await wait(HIT + MELT_AT + (i + 1) * MELT_FOR - now());
    }
    S.chomp();
    S.thud();
    shake(1.4, 200);
    await wait(HIT + stay - now());
    mark('logo over');
    return { off: () => { over = true; }, box: { x: cx, y: cy, size: L } };
}
function headGate(g) { const b = el('headgate', '', g); b.append(copy('logo/final')); }
function button(text, cls = '', parent = cam) {
    const go = el('go ' + cls, text, parent, 'button');
    go.type = 'button';
    go.onclick = enter;
    skipper.hidden = true;
    run.ready = true;
    mark('ready');
    go.focus({ preventScroll: true });
    return go;
}
const INTO_BALL = [{ transform: 'none', filter: 'brightness(1)' }, { transform: 'scale(2.4)', filter: 'brightness(.55)', offset: .6 }, { transform: 'scale(4.6)', filter: 'brightness(.25)' }];
const CAST = ['matt', 'clive', 'haven', 'mallory', 'pedal-awake', 'shiba', 'shiba-ball', 'bg-city'];
const SHOW = ['logo-seq-1', 'logo-seq-2', 'logo-seq-3', 'reaper-slash', 'bg-ritual', 'bg-stage', 'party-in', 'couch', 'pedal-full', 'pedal-awake', ...LOGO_ART];
async function crystalBall(from, faces) {
    if (from) {
        from.style.transformOrigin = BALL;
        caption('LOOKING.', PINK);
        anim(from, INTO_BALL, 900, { easing: 'cubic-bezier(.6,0,.9,.6)' });
        await wait(.88);
    }
    clear();
    crystal.haze(12000);
    const ball = el('ball'), city = el('city', '', ball, 'img');
    city.src = src('bg-city');
    await wait(.35);
    for (const [n, line, hold, col, at] of faces) {
        for (const o of ball.querySelectorAll('.face'))
            o.remove();
        const [cx, cy, fw] = at || FACES[n], im = ART[n] || {}, ar = (im.naturalWidth || 1) / (im.naturalHeight || 1), f = el('face', '', ball, 'img');
        f.src = src(n);
        city.style.opacity = .35;
        Object.assign(f.style, { width: 100 / fw + '%', left: 50 - cx * 100 / fw + '%', top: 50 - cy * 100 / fw / ar + '%' });
        anim(f, [{ opacity: 0, transform: 'translateX(-9%) skewX(8deg)' }, { opacity: 1, transform: 'none' }], 150, { easing: 'steps(4)' });
        flash('#c65bff', 160);
        S.beep();
        mark('see ' + n);
        await say(line, col || WHITE, hold);
    }
    await crack();
}
async function crack() {
    const NS = 'http://www.w3.org/2000/svg', k = document.createElementNS(NS, 'svg');
    k.setAttribute('class', 'crack');
    k.setAttribute('viewBox', '-100 -100 200 200');
    cam.append(k);
    const more = n => {
        for (let i = 0; i < n; i++) {
            let a = rnd(0, 6.28), d = 'M0 0';
            for (let q = 1; q < 5; q++) {
                a += rnd(-.45, .45);
                d += `L${(Math.cos(a) * q * 25).toFixed(1)} ${(Math.sin(a) * q * 25).toFixed(1)}`;
            }
            const p = document.createElementNS(NS, 'path');
            for (const [n2, v] of Object.entries({ d, stroke: '#fff', 'stroke-width': rnd(.8, 2), fill: 'none' }))
                p.setAttribute(n2, v);
            k.append(p);
        }
        S.glass();
        shake(1.2, 150);
    };
    caption('OH.', WHITE);
    more(4);
    await wait(.42);
    more(12);
    await wait(.4);
    burst(50, 44, 260, ['#c65bff', '#ff7bf2', WHITE, CYAN], 1.2);
    flash(WHITE, 260);
    S.glass();
    await wait(.1);
}
async function bite() {
    clear();
    scenery(null);
    const f = el('full'), pic = el('', '', f, 'img'), show = n => { pic.src = src(n); };
    show('logo-seq-1');
    S.beep();
    mark('bite');
    await wait(.62);
    show('logo-seq-2');
    S.chomp();
    shake(1.8, 200);
    await wait(.46);
    show('logo-seq-3');
    S.chomp();
    shake(2.4, 200);
    anim(pic, [{ transform: 'none' }, { transform: 'scale(1.07)' }], 1500);
    await wait(.5);
    S.growl(.8);
    await wait(.95);
}
async function slice() {
    clear();
    scenery('bg-ritual', { light: .5, drift: 6 });
    const r = put('reaper-slash', { h: 92, w: 124, y: 6 });
    S.play('whoosh_lr', .7);
    fly(r, 1, 220);
    mark('slice');
    await wait(.42);
    S.slash();
    shake(1.6, 260);
    const cut = el('rift'), thin = 'polygon(64% 0,65% 0,36% 100%,35% 100%)';
    anim(cut, [{ clipPath: 'polygon(64% 0,64% 0,64% 0,64% 0)' }, { clipPath: thin, offset: .22 }, { clipPath: thin, offset: .62 }, { clipPath: 'polygon(0 0,130% 0,100% 100%,-30% 100%)' }], 560);
    await wait(.56);
}
const SLICE = .98, BITE = .62 + .46 + 1.45;
async function dream(quick, more = '', way = 'come in') {
    const view = more ? { upright: true, see: .28, name: true } : {}, mine = run;
    if (!quick) {
        S.stop();
        S.tock();
        mark('dream');
        await pullBack(2.2, view);
        S.snore();
        await wait(more ? 1.5 : .5);
        anim(lens, [{ opacity: 1 }, { opacity: 0 }], 260, { easing: 'steps(4)' });
    }
    else {
        clear();
        scenery(null);
        lens.style.opacity = 0;
        if (more)
            load(['couch']).then(async () => { if (!mine.dead) {
                await pullBack(0, view);
                awake();
            } });
        else {
            back.src = src('couch');
            back.hidden = false;
            Object.assign(back.style, { inset: 0, left: 0, top: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '62% 40%', transform: 'none' });
        }
    }
    if (more) {
        const turned = () => { if (!mine.dead)
            pullBack(0, view); };
        addEventListener('resize', turned);
        run.bag.push(() => removeEventListener('resize', turned));
    }
    if (!quick) {
        await say('STATUS: ASLEEP (AGAIN).', LIME, 1.7, hud);
        S.snore();
        await say('IT DREAMED ALL OF THAT.', WHITE, 1.7, hud);
    }
    hud.style.pointerEvents = 'auto';
    const line = caption(more ? 'EXCEPT THE WEBSITE..' : 'EXCEPT THE WEBSITE.', GOLD, hud, true);
    if (!quick) {
        S.ding();
        await wait(1);
    }
    if (more) {
        const b = el('real', more, line, 'span');
        b.style.color = LIME;
        b.onclick = enter;
        if (!quick) {
            awake();
            S.thud();
            S.ding();
            anim(b, [{ opacity: 0, transform: 'scale(1.6)' }, { opacity: 1, transform: 'none' }], 240, { easing: 'cubic-bezier(.2,.8,.3,1)' });
            await wait(.9);
        }
    }
    button(way, more ? 'wake two' : 'wake', hud);
    if (STILL) {
        const p = el('again', 'play the opening', hud, 'button');
        p.type = 'button';
        p.onclick = () => { location.search = '?move'; };
    }
}
function awake() {
    for (const c of [...cam.children])
        if (!c.classList.contains('tvname')) {
            gone(c);
            c.remove();
        }
    bits = [];
    streaks(0);
    scenery(null);
    const tv = $('.tvname', cam);
    if (tv) {
        for (const a of tv.getAnimations())
            a.cancel();
        tv.style.opacity = 1;
        tv.classList.add('only');
    }
    for (const a of lens.getAnimations())
        a.cancel();
    lens.style.opacity = 1;
    anim(lens, [{ opacity: 0 }, { opacity: 1 }], 260, { easing: 'steps(3)' });
}
const finalDraft = o => ({ later: k => k.startsWith('logo/') || (o.first || []).includes(k), set: null, party: ['party-in', 'party-in'], end: null, home: true, extra: ['songs/logo.js'], press: 'STOMP ON IT', first: ['logo/final'], gate: headGate, last: dream, ...o });
const FACES_ALL = [['matt', 'A TELEVISION.', .85], ['clive', 'A FILING CABINET.', .85], ['haven', 'DRUMSTICKS. NO COMMENT.', 1.05, GOLD], ['mallory', 'A SPEECH.', .75], ['pedal-awake', 'TEETH.', .7, RED]];
const TO_PARTY = 12.42;
async function dogKnows(s) {
    s.style.transformOrigin = BALL;
    anim(s, [{ transform: 'translateY(6%) scale(.98)' }, { transform: 'none' }], 400, { easing: 'ease-out' });
    S.beep();
    await say('THE DOG KNOWS EVERYTHING.', PINK, 1.75);
    anim(s, INTO_BALL, 900, { easing: 'cubic-bezier(.6,0,.9,.6)' });
    S.play('whoosh_in', .5);
    await wait(.88);
}
async function partyAtOnce(joke, hold) {
    clear();
    mark('title');
    if (run.peak)
        mark('peak off by ' + ((performance.now() - run.peak) / 1000).toFixed(2));
    const end = el('end alone');
    el('side', '', end);
    const mid = el('mid', '', end);
    const t = el('title', word('nonrocker', 'one') + word('records', 'two') + word('.com', 'com'), mid), below = el('below', '', mid);
    snap(end, SCENES[N].party[0], true);
    S.play('clash', .5);
    S.drop();
    shake(1.8, 420);
    burst(28, 45, 150, [PINK, '#ff8ad8', WHITE]);
    burst(72, 45, 150, [CYAN, LIME, WHITE]);
    confetti(240);
    S.cheer(2.4);
    anim(t, SLAM, 300);
    mark('com');
    mark('photo');
    await wait(.5);
    S.kazoo();
    type(el('joke', '', below), joke, .02);
    await wait(hold);
}
const REAL = 'IT\'S REAL.';
const MIDDLE = { haven: [.52, .152, 1.06], mallory: [.495, .115, .95] };
const FACES_2 = FACES_ALL.filter(f => f[0] !== 'pedal-awake').map(f => [f[0], f[1], f[2], f[3], MIDDLE[f[0]]]);
async function theShow(way) {
    const logo = await logoIntro({ stay: 2.75 });
    await allHere();
    const s = put('shiba-ball', { cls: 'glow', h: 100, w: 150, y: 0 }), old = cam.querySelector('.logo');
    crystal.haze(14000, 'dark');
    old.style.zIndex = 9;
    cam.append(old);
    S.climb(TO_PARTY);
    S.slash();
    anim(old, [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }], 300);
    await wait(.3);
    logo.off();
    old.remove();
    await dogKnows(s);
    await crystalBall(null, FACES_2);
    S.rise(BITE + SLICE);
    await bite();
    await slice();
    await partyAtOnce('PARTY LOCATION: INTERNAL.', 3.4);
    await dream(false, REAL, way);
}
const theDream2 = finalDraft({
    name: 'The dream', home: 'home2.html', big: true, art: [...CAST, ...SHOW],
    async play() {
        await theShow();
    },
    last(quick) { dream(quick, REAL); },
});
const GIFT = { w: 755, h: 785 };
const cut = pts => `polygon(${pts.split(' ').map(p => { const [x, y] = p.split(',').map(Number); return `${(x / GIFT.w * 100).toFixed(1)}% ${(y / GIFT.h * 100).toFixed(1)}%`; }).join(',')})`;
Object.assign(SCENES, { 20: theDream2 });
if (!Q.has('pick'))
    start();
