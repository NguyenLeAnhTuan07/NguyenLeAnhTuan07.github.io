(() => {
  const $ = id => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  root.classList.add('js');

  /* Tạo phần tử: el('a', {href}, con1, con2) — chuỗi luôn là text, không phải HTML */
  function el(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    n.append(...kids);
    return n;
  }
  const out = url => ({ href: url, target: '_blank', rel: 'noopener' });
  function arrow() {
    const t = document.createElement('template');
    t.innerHTML = '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M8 5h11v11"/></svg>';
    return t.content.firstChild;
  }

  /* ── Đổ nội dung từ CONFIG ── */
  CONFIG.profile.about.forEach(t => $('about-copy').append(el('p', {}, t)));
  CONFIG.skills.forEach((s, i) => $('signs').append(el('li', { style: `--i:${i}` }, s)));
  CONFIG.publications.forEach(p => $('pubs').append(
    el('article', { class: 'pub rv' },
      el('h3', {}, p.title),
      el('div', {},
        el('p', { class: 'conf' }, p.conference),
        el('p', {}, p.desc),
        ...(p.links.length ? [el('div', { class: 'links' }, ...p.links.map(l => el('a', { class: 'btn', ...out(l.url) }, l.text)))] : [])))));
  CONFIG.certifications.forEach(c => $('certs').append(
    el('a', { class: 'row cert', ...out(c.link) }, el('strong', {}, c.title), el('span', {}, `${c.issuer}, ${c.year}`), arrow())));
  $('mail').href = 'mailto:' + CONFIG.email;
  $('mail').textContent = CONFIG.email;
  CONFIG.contacts.forEach(c => $('socials').append(
    el('a', { class: 'btn ghost', ...out(c.url) }, el('i', { class: 'fab ' + c.icon, 'aria-hidden': 'true' }), c.label)));

  /* ═══ DEMO ═══ */
  const enc = new TextEncoder();
  const demos = {
    /* SHA-256: đổi một ký tự, khoảng một nửa số bit đổi theo */
    sha() {
      const input = el('input', { id: 'sha-in', type: 'text', value: 'who knows?', maxlength: '200', spellcheck: 'false', autocomplete: 'off' });
      const bits = el('div', { class: 'bits', 'aria-hidden': 'true' });
      const cells = Array.from({ length: 256 }, () => bits.appendChild(el('i', {})));
      const say = el('p', { class: 'say', 'aria-live': 'polite' }), hex = el('p', { class: 'hex' });
      let prev = null, run = 0;
      async function hash() {
        const id = ++run;
        const h = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(input.value)));
        if (id !== run) return;
        let changed = 0;
        const now = cells.map((_, i) => h[i >> 3] >> (7 - (i & 7)) & 1);
        cells.forEach((c, i) => {
          const diff = prev && prev[i] !== now[i];
          if (diff) changed++;
          c.className = now[i] ? 'b1' : '';
          if (diff) { void c.offsetWidth; c.classList.add('ch'); }
        });
        say.replaceChildren(...(prev ? [el('b', {}, `${changed} of 256`), ' bits flipped by that edit.'] : ['Change one letter and watch the bits flip.']));
        hex.textContent = [...h].map(b => b.toString(16).padStart(2, '0')).join('');
        prev = now;
      }
      input.addEventListener('input', hash);
      hash();
      return [el('label', { for: 'sha-in' }, 'Type anything to hash it with SHA-256'), input, bits, say, hex];
    },

    /* KNN: k = 5, gốc toạ độ ở giữa khung */
    knn() {
      const cv = el('canvas', { class: 'knn', role: 'img', 'aria-label': 'Scatter plot of two classes. The pointer is classified by its five nearest neighbours.' });
      const say = el('p', { class: 'say' });
      const K = 5, metrics = {
        Euclidean: (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]),
        Manhattan: (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]),
        Cosine: (a, b) => 1 - (a[0] * b[0] + a[1] * b[1]) / ((Math.hypot(...a) * Math.hypot(...b)) || 1e-9)
      };
      let seed = 11;
      const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
      const pts = [];
      [[-.45, .35, 0], [.4, .5, 1], [.45, -.4, 0], [-.35, -.5, 1]].forEach(([x, y, c]) => {
        for (let i = 0; i < 9; i++) pts.push([x + (rnd() + rnd() - 1) * .42, y + (rnd() + rnd() - 1) * .42, c]);
      });
      const col = ['255,79,74', '111,208,189'], names = ['red', 'teal'];
      let metric = 'Euclidean', q = [.08, .12], map = null, W = 0, H = 0;
      const ctx = cv.getContext('2d');
      const nearest = p => pts.map(t => [metrics[metric](p, t), t]).sort((a, b) => a[0] - b[0]).slice(0, K).map(x => x[1]);
      const votes = n => n.reduce((s, t) => s + t[2], 0);
      const X = x => (x + 1) / 2 * W, Y = y => (1 - y) / 2 * H;
      function regions() {
        const nx = 64, ny = 56;
        map = document.createElement('canvas'); map.width = nx; map.height = ny;
        const m = map.getContext('2d');
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
          const v = votes(nearest([(i + .5) / nx * 2 - 1, 1 - (j + .5) / ny * 2]));
          m.fillStyle = `rgba(${col[v > K / 2 ? 1 : 0]},${.12 + Math.abs(v - K / 2) * .05})`;
          m.fillRect(i, j, 1, 1);
        }
      }
      function draw() {
        if (!W) return;
        const d = Math.min(devicePixelRatio || 1, 2);
        ctx.setTransform(d, 0, 0, d, 0, 0);
        ctx.clearRect(0, 0, W, H);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(map, 0, 0, W, H);
        const n = nearest(q), v = votes(n), win = v > K / 2 ? 1 : 0;
        ctx.strokeStyle = 'rgba(248,236,240,.8)'; ctx.lineWidth = 1.5;
        n.forEach(t => { ctx.beginPath(); ctx.moveTo(X(q[0]), Y(q[1])); ctx.lineTo(X(t[0]), Y(t[1])); ctx.stroke(); });
        const dot = (x, y, r, f) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = f; ctx.fill(); };
        pts.forEach(t => dot(X(t[0]), Y(t[1]), n.includes(t) ? 7 : 4.5, `rgb(${col[t[2]]})`));
        dot(X(q[0]), Y(q[1]), 11, '#f8ecf0'); dot(X(q[0]), Y(q[1]), 7, `rgb(${col[win]})`);
        say.replaceChildren('Your point is ', el('b', {}, names[win]), ', by ', el('b', {}, `${win ? v : K - v} of ${K}`), ' neighbours.');
      }
      const move = e => {
        const r = cv.getBoundingClientRect();
        q = [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2];
        draw();
      };
      cv.addEventListener('pointermove', move);
      cv.addEventListener('pointerdown', move);
      new ResizeObserver(() => {
        W = cv.clientWidth; H = cv.clientHeight;
        const d = Math.min(devicePixelRatio || 1, 2);
        cv.width = W * d; cv.height = H * d;
        if (!map) regions();
        draw();
      }).observe(cv);
      const seg = el('div', { class: 'seg', role: 'group', 'aria-label': 'Distance metric' }, ...Object.keys(metrics).map(name => {
        const b = el('button', { type: 'button', 'aria-pressed': String(name === metric) }, name);
        b.addEventListener('click', () => {
          metric = name;
          seg.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
          regions(); draw();
        });
        return b;
      }));
      return [cv, say, seg];
    },

    /* TOTP (RFC 6238, SHA-1, 30 giây) với khoá mẫu công khai trong RFC */
    otp() {
      const a = el('span', {}), b = el('span', {}), bar = el('i', {}), left = el('b', {});
      let last = -1;
      async function code(step) {
        const key = await crypto.subtle.importKey('raw', enc.encode('12345678901234567890'), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
        const msg = new DataView(new ArrayBuffer(8));
        msg.setUint32(0, Math.floor(step / 2 ** 32)); msg.setUint32(4, step >>> 0);
        const h = new DataView(await crypto.subtle.sign('HMAC', key, msg));
        return String((h.getUint32(h.getUint8(19) & 15) & 0x7fffffff) % 1e6).padStart(6, '0');
      }
      async function tick() {
        const t = Date.now() / 1000, step = Math.floor(t / 30);
        bar.style.transform = `scaleX(${1 - t % 30 / 30})`;
        left.textContent = `${30 - Math.floor(t % 30)}s`;
        if (step !== last) {
          last = step;
          const c = await code(step);
          a.textContent = c.slice(0, 3); b.textContent = c.slice(3);
        }
      }
      tick(); setInterval(tick, 250);
      return [el('p', { class: 'say' }, 'A live one-time password (TOTP)'), el('p', { class: 'code' }, a, b),
        el('div', { class: 'fuse' }, bar), el('p', { class: 'say' }, 'New code in ', left)];
    }
  };

  CONFIG.projectCategories.forEach((cat, i) => {
    const box = el('div', { class: 'cat' }, el('h3', {}, cat.categoryName));
    /* crypto.subtle chỉ có trên https / localhost */
    const usable = demos[cat.demo] && (cat.demo === 'knn' || (window.crypto && crypto.subtle));
    if (usable) box.append(el('div', { class: 'demo rv' }, ...demos[cat.demo]()));
    else box.classList.add('plain');
    if (usable && i % 2) box.classList.add('flip');
    box.append(el('div', {}, ...cat.items.map(p =>
      el('a', { class: 'row proj', ...out(p.link) }, el('strong', {}, p.title), el('span', {}, p.desc), arrow()))));
    $('cats').append(box);
  });

  /* ═══ TERMINAL ═══ */
  const log = $('term-out'), field = $('term-in');
  const print = (cls, ...parts) => { log.append(el('div', cls ? { class: cls } : {}, ...parts)); log.scrollTop = log.scrollHeight; };
  const link = (text, url) => el('a', url.startsWith('mailto:') ? { href: url } : out(url), text);
  const projects = CONFIG.projectCategories.flatMap(c => c.items);
  const commands = {
    help: () => print('', 'whoami, skills, projects, open <number>, papers, certs, contact, music, clear\nThere is also a file called flag.txt.'),
    whoami: () => print('', `${CONFIG.profile.name}\n${CONFIG.profile.typedSubTexts[0]}\n${CONFIG.profile.location}`),
    skills: () => print('', CONFIG.skills.join('\n')),
    projects: () => projects.forEach((p, i) => print('', String(i + 1).padStart(2) + '  ', link(p.title, p.link))),
    papers: () => CONFIG.publications.forEach(p => print('', p.links.length ? link(p.title, p.links[0].url) : p.title)),
    certs: () => CONFIG.certifications.forEach(c => print('', link(c.title, c.link), `\n${c.issuer}, ${c.year}`)),
    contact: () => { print('', link(CONFIG.email, 'mailto:' + CONFIG.email)); CONFIG.contacts.forEach(c => print('', link(c.label, c.url))); },
    music: () => toggleMusic().then(on => print('', on ? 'Music on.' : 'Music off.')),
    clear: () => log.replaceChildren(),
    ls: () => print('', 'about.txt  flag.txt  projects/'),
    sudo: () => print('err', 'visitor is not in the sudoers file. This incident will be reported.'),
    open: n => {
      const p = projects[n - 1];
      if (!p) return print('err', `open: pick a number from 1 to ${projects.length}`);
      print('', 'Opening ', link(p.title, p.link));
      window.open(p.link, '_blank', 'noopener');
    },
    cat: f => {
      if (f === 'flag.txt') print('', 'flag{wh0_kn0ws_?}');
      else if (f === 'about.txt') print('', CONFIG.profile.about.join('\n'));
      else print('err', `cat: ${f || 'missing file name'}${f ? ': No such file' : ''}`);
    }
  };
  const past = []; let at = 0;
  function run(line) {
    line = line.trim();
    if (!line) return;
    past.push(line); at = past.length;
    print('cmd', '$ ' + line);
    const [name, arg] = line.split(/\s+/), key = name.toLowerCase();
    Object.hasOwn(commands, key) ? commands[key](arg) : print('err', `${name}: command not found. Try help.`);
  }
  $('term-form').addEventListener('submit', e => { e.preventDefault(); run(field.value); field.value = ''; });
  field.addEventListener('keydown', e => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    at = Math.max(0, Math.min(past.length, at + (e.key === 'ArrowUp' ? -1 : 1)));
    field.value = past[at] || '';
  });
  ['help', 'whoami', 'projects', 'contact'].forEach(c => {
    const b = el('button', { type: 'button' }, c);
    b.addEventListener('click', () => run(c));
    $('chips').append(b);
  });
  print('', `Welcome to the terminal of ${CONFIG.profile.name}.`);
  run('whoami');

  /* ── Dòng chữ gõ ở hero ── */
  const roles = CONFIG.profile.typedSubTexts, role = $('role');
  if (calm) role.textContent = roles[0];
  else (function type(r, n, dir) {
    role.textContent = roles[r].slice(0, n);
    if (dir > 0 && n === roles[r].length) return setTimeout(type, 1800, r, n, -1);
    if (dir < 0 && n === 0) return setTimeout(type, 300, (r + 1) % roles.length, 1, 1);
    setTimeout(type, dir > 0 ? 50 : 25, r, n + dir, dir);
  })(0, 0, 1);

  /* ── Nav ── */
  const nav = $('nav'), burger = $('burger');
  const onScroll = () => nav.classList.toggle('solid', scrollY > innerHeight * .6);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const setMenu = open => { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.textContent = open ? 'Close' : 'Menu'; };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $('menu').addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); burger.focus(); } });
  const links = [...$('menu').children];
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id));
  }), { rootMargin: '-40% 0px -55%' });
  document.querySelectorAll('section[id]').forEach(s => spy.observe(s));

  /* ── Hiện dần, bật đèn neon ── */
  const once = (nodes, cls, threshold) => {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add(cls); io.unobserve(e.target); }
    }), { threshold });
    nodes.forEach(n => io.observe(n));
  };
  document.querySelectorAll('.portrait, .about-text, .lead').forEach(n => n.classList.add('rv'));
  once(document.querySelectorAll('.rv'), 'in', .1);
  once([$('signs')], 'lit', .3);

  /* ── Video chỉ chạy khi nhìn thấy (Home, Contact) ── */
  const video = $('bg-video'), seen = new Set();
  if (calm) { video.autoplay = false; video.pause(); }
  else {
    const vio = new IntersectionObserver(es => {
      es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target));
      seen.size ? video.play().catch(() => {}) : video.pause();
    });
    vio.observe($('hero')); vio.observe($('contact'));
  }

  /* ── Nhạc ── */
  const music = $('bg-music'), mbtn = $('music-btn');
  music.volume = .6;
  async function toggleMusic() {
    if (music.paused) { try { await music.play(); } catch { /* trình duyệt chặn */ } } else music.pause();
    return !music.paused;
  }
  ['play', 'pause'].forEach(ev => music.addEventListener(ev, () => mbtn.setAttribute('aria-pressed', String(!music.paused))));
  mbtn.addEventListener('click', toggleMusic);

  /* ── Con trỏ chữ thập (chỉ khi dùng chuột) ── */
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const cross = $('cross');
  let mx = 0, my = 0;
  addEventListener('pointermove', e => {
    mx = e.clientX; my = e.clientY;
    root.classList.add('crosshair');
    cross.style.transform = `translate3d(${mx}px,${my}px,0)`;
    cross.classList.toggle('hot', !!e.target.closest?.('a, button, #cat'));
  }, { passive: true });
  root.addEventListener('mouseleave', () => root.classList.remove('crosshair'));
})();
