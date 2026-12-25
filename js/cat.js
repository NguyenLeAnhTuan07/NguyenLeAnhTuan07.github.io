/* ═══ Mèo Anh lông ngắn (pixel) ═══
   - Đi theo chuột, ở xa thì chạy; rảnh thì liếm lông, để yên lâu thì ngủ
   - Vẩy chuột nhanh gần mèo: mèo rình rồi vồ
   - Nhấn giữ để túm gáy nhấc lên, thả ra thì ngồi yên ở chỗ mới
   - Nhấn nhẹ để vuốt ve; mèo đang ngồi yên sẽ lại đi theo chuột
   Hình vẽ nằm trong js/cat_sprites.js */
(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const PX = 3;                          // độ to của một ô pixel
  const WALK = 135, RUN = 330;           // tốc độ, px mỗi giây
  const START = 190, STOP = 105;         // xa hơn START thì đi, gần hơn STOP thì dừng
  const FAR = 430;                       // xa hơn mức này thì chạy
  const SLEEP_AFTER = 16;                // giây

  const { W, H, GROUND, PALETTE, pose } = CatSprites;
  const PAD = 16, CW = W + PAD * 2, CH = H + PAD + 2;  // khung rộng hơn mèo để chứa tim, bụi, đung đưa
  const FEET = PAD + GROUND + 1, SCRUFF = PAD + 1;     // hàng chân chạm đất, hàng gáy bị túm

  const cat = document.createElement('div');
  cat.id = 'cat';
  cat.setAttribute('aria-hidden', 'true');
  const cv = document.createElement('canvas');
  cv.width = CW; cv.height = CH;
  cv.style.width = CW * PX + 'px'; cv.style.height = CH * PX + 'px';
  const hit = document.createElement('div');
  hit.className = 'hit';
  cat.append(cv, hit);
  document.body.append(cat);
  const ctx = cv.getContext('2d');
  const root = document.documentElement;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);

  /* (x, y) = điểm chân mèo chạm đất */
  let x = innerWidth - 110, y = innerHeight - 30;
  let mx = x, my = y - 50, moved = false, fuss = 0;
  let state = '', time = 0, phase = 0, dir = -1, speed = 0;
  let stay = calm, rest = 0, nextGroom = rand(5, 8), pounceWait = 4, landed = 9;
  let blinkAt = 2, twitchAt = 3, clock = 0;
  let grab = null, angle = 0, spin = 0, lastPx = 0, handV = 0;
  let bits = [], lastKey = '';

  function go(s) {
    if (s === state) return;
    state = s; time = 0;
    if (s !== 'walk' && s !== 'run') phase = 0;
    cat.dataset.pose = s;
  }
  const limit = () => ({ x0: 62, x1: innerWidth - 62, y0: 110, y1: innerHeight - 8 });
  function keepInside() { const l = limit(); x = clamp(x, l.x0, l.x1); y = clamp(y, l.y0, l.y1); }
  function place() {
    const snap = v => Math.round(v / PX) * PX;
    cat.style.transform = `translate3d(${snap(x) - CW / 2 * PX}px,${snap(y) - FEET * PX}px,0)`;
  }

  /* ── Hạt nhỏ: tim, chữ z, bụi ── */
  const ART = {
    heart: [['.oo.oo.', 'orrorro', 'ohrrrro', 'orrrrro', '.orrro.', '..oro..', '...o...'], { o: '#881337', r: '#fb7185', h: '#ffe4e6' }],
    zzz: [['wwww', '..w.', '.w..', 'wwww'], { w: '#dbeafe' }],
    puff: [['.w.', 'www', '.w.'], { w: '#cbb3c4' }],
    speck: [['w'], { w: '#cbb3c4' }]
  };
  const emit = (art, bx, by, vx, vy, life) => { if (!calm) bits.push({ art, x: bx, y: by, vx, vy, life, age: 0 }); };

  addEventListener('pointermove', e => {
    fuss += Math.hypot(e.clientX - mx, e.clientY - my);
    mx = e.clientX; my = e.clientY; moved = true;
    if (grab && !grab.lifted && Math.hypot(mx - grab.x, my - grab.y) > 5) lift();
  }, { passive: true });
  addEventListener('resize', () => { if (!grab) { keepInside(); place(); } });

  /* ── Túm gáy ── */
  function lift() {
    if (!grab || grab.lifted) return;
    clearTimeout(grab.timer);
    grab.lifted = true;
    angle = spin = handV = 0; lastPx = mx;
    bits = [];
    go('grab');
  }
  cat.addEventListener('pointerdown', e => {
    if (e.button) return;
    e.preventDefault();
    mx = e.clientX; my = e.clientY;
    cat.setPointerCapture(e.pointerId);
    grab = { x: mx, y: my, lifted: false, timer: setTimeout(lift, 180) };
    root.classList.add('grabbing');
  });
  function release(e) {
    if (!grab) return;
    clearTimeout(grab.timer);
    const { lifted } = grab;
    grab = null; rest = 0; fuss = 0;
    root.classList.remove('grabbing');
    if (lifted) {
      stay = true; landed = 0;
      keepInside(); go('idle');
      [-1, 1].forEach(s => { emit('puff', CW / 2 + s * 9, FEET - 3, s * 14, -3, .45); emit('speck', CW / 2 + s * 7, FEET - 4, s * 20, -12, .4); });
      return;
    }
    if (e.type === 'pointercancel') return;
    /* Mèo đang ngồi đè lên một nút hay link: nhường cú nhấn cho nó */
    const under = document.elementsFromPoint(e.clientX, e.clientY).find(n => !cat.contains(n));
    const target = under && under.closest('a, button, input');
    if (target) { target.focus({ preventScroll: true }); target.click(); return; }
    stay = calm;
    if (calm) return;
    go('happy'); time = 0;
    emit('heart', CW / 2 - 3, PAD - 4, 0, -7, 1.4);
    emit('heart', CW / 2 + 9, PAD + 1, 3, -6, 1.1);
  }
  cat.addEventListener('pointerup', release);
  cat.addEventListener('pointercancel', release);

  /* ── Mèo nghĩ gì ── */
  function think(dt) {
    const l = limit(), tx = clamp(mx, l.x0, l.x1), ty = clamp(my + 45, l.y0, l.y1);
    const dx = tx - x, dy = ty - y, d = Math.hypot(dx, dy);
    const chase = moved && !stay, turn = () => { if (Math.abs(mx - x) > 24) dir = Math.sign(mx - x); };
    time += dt; pounceWait -= dt;
    fuss *= Math.exp(-dt * 1.6);

    if (state === 'happy') { phase += dt * 1.1; if (time > 1.5) go('idle'); return; }
    if (state === 'stretch') { phase = Math.min(1, time / 1.25); if (time > 1.25) go('idle'); return; }
    if (state === 'crouch') {
      phase += dt * 3.2; turn();
      if (time > .95) go('leap');
      return;
    }
    if (state === 'leap') {
      phase = Math.min(1, time / .42);
      if (d > 20) { x += clamp(dx / d * 260, -260, 260) * dt; y += dy / d * 170 * dt; }
      keepInside();
      if (time > .42) { go('idle'); landed = .08; pounceWait = 7; fuss = 0; emit('puff', CW / 2 + dir * 10, FEET - 3, dir * 10, -3, .4); }
      return;
    }

    const moving = state === 'walk' || state === 'run';
    if (chase && d > (moving ? STOP : START)) {
      rest = 0;
      if (state === 'sleep') { go('stretch'); return; }
      const want = d > (state === 'run' ? FAR * .5 : FAR) ? RUN : WALK;
      speed += (want - speed) * Math.min(1, dt * 5);
      go(speed > (WALK + RUN) / 2 ? 'run' : 'walk');
      if (Math.abs(dx) > 10) dir = Math.sign(dx);
      const len = speed * dt;
      x += dx / d * len; y += dy / d * len;
      /* Nhịp chân theo quãng đường nên chân không bị trượt */
      const before = phase;
      phase += len / (state === 'run' ? 92 : 58);
      if (state === 'run' && Math.floor(before * 2) !== Math.floor(phase * 2)) emit('speck', CW / 2 - dir * 9, FEET - 2, -dir * 12, -8, .35);
      return;
    }
    speed = 0;
    rest += dt;
    if (moving) go('idle');
    if (state === 'sleep') {
      phase += dt * .3;
      if (Math.floor(time / 1.3) !== Math.floor((time - dt) / 1.3)) emit('zzz', CW / 2 + 3, PAD + 8, 4, -7, 2);
      return;
    }
    if (chase && pounceWait < 0 && fuss > 900 && d < 280) { turn(); go('crouch'); rest = 0; return; }
    if (state === 'groom') { phase += dt * .95; if (time > 3.2) { go('idle'); nextGroom = rest + rand(5, 8); } return; }
    phase += dt * .5; turn();
    if (rest > SLEEP_AFTER) go('sleep');
    else if (rest > nextGroom && landed > 2) go('groom');
    else if (rest < 1) nextGroom = rand(4, 7);
  }

  function hang(dt) {
    /* Con lắc: tay kéo đi thì thân mèo văng lại phía sau */
    phase += dt * .9;
    if (dt > 0) {
      const v = (mx - lastPx) / dt;
      lastPx = mx;
      const smooth = handV + (v - handV) * Math.min(1, dt * 14), push = clamp((smooth - handV) / dt, -9000, 9000);
      handV = smooth;
      if (!calm) {
        spin += (push * .011 - angle * 70 - spin * 4.5) * dt;
        angle = clamp(angle + spin * dt, -.62, .62);
      }
    }
    x = mx; y = my + (FEET - SCRUFF) * PX;
  }

  /* ── Vẽ ── */
  function options() {
    if (state === 'sleep') return { twitch: clock % 5 < .15 ? 1 : 0 };
    if (state !== 'idle') return {};
    const q = landed < .1 ? 2 : landed < .2 ? 1.2 : landed < .28 ? .4 : 0;
    const dx = (mx - x) * dir, dy = my - (y - 50);
    if (clock > blinkAt + .13) blinkAt = clock + (Math.random() < .25 ? .16 : rand(1.8, 4.5));
    if (clock > twitchAt + .16) twitchAt = clock + rand(2, 6);
    return {
      squash: q, eyes: q || clock > blinkAt ? 'blink' : 'normal', twitch: clock > twitchAt ? 1 : 0,
      lx: moved && dx > 70 ? 1 : 0, ly: !moved ? 0 : dy < -70 ? -1 : dy > 90 ? 1 : 0
    };
  }
  function draw(p, opt) {
    ctx.clearRect(0, 0, CW, CH);
    if (state !== 'grab') {
      const w = state === 'sleep' ? 12 : state === 'leap' ? 7 : 9;
      ctx.fillStyle = 'rgba(8,5,12,.38)';
      ctx.fillRect(CW / 2 - w, FEET - 3, w * 2, 2);
      ctx.fillRect(CW / 2 - w + 2, FEET - 1, w * 2 - 4, 1);
    }
    const data = pose(state, p, opt), lean = state === 'grab' ? -Math.tan(angle) : 0, flip = dir < 0 && state !== 'grab';
    for (let j = 0; j < H; j++) {
      const shift = Math.round(Math.max(0, j - 1) * lean);
      for (let i = 0; i < W; i++) {
        const t = data[j * W + i];
        if (!t) continue;
        ctx.fillStyle = PALETTE[t];
        ctx.fillRect(PAD + (flip ? W - 1 - i : i) + shift, PAD + j, 1, 1);
      }
    }
    bits.forEach(b => {
      const [rows, colors] = ART[b.art];
      ctx.globalAlpha = b.age > b.life * .65 ? .5 : 1;
      rows.forEach((r, j) => [...r].forEach((c, i) => {
        if (c === '.') return;
        ctx.fillStyle = colors[c];
        ctx.fillRect(Math.round(b.x) + i, Math.round(b.y) + j, 1, 1);
      }));
    });
    ctx.globalAlpha = 1;
  }

  let prev = performance.now();
  function frame(now) {
    const dt = Math.min((now - prev) / 1000, .05);
    prev = now; clock += dt; landed += dt;
    if (grab && grab.lifted) hang(dt);
    else if (!grab && !calm) think(dt);
    bits = bits.filter(b => (b.age += dt) < b.life);
    bits.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; });

    /* 16 khung mỗi chu kỳ, chỉ vẽ lại khi có gì thay đổi */
    const once = state === 'leap' || state === 'stretch';
    const p = calm ? 0 : once ? Math.round(phase * 16) / 16 : Math.floor(phase % 1 * 16) / 16;
    const opt = calm ? {} : options();
    const key = [state, dir, p, Math.round(angle * 40), Object.values(opt), bits.map(b => [Math.round(b.x), Math.round(b.y), b.age > b.life * .65])].join();
    if (key !== lastKey) { lastKey = key; draw(p, opt); }
    place();
    requestAnimationFrame(frame);
  }
  go('idle'); place();
  requestAnimationFrame(frame);
})();
