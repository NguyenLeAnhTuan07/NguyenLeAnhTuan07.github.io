/* ═══ Hình vẽ mèo Anh lông ngắn ═══
   Lấy từ con mèo "grey" của LexFlow (js/pet_sprites.js, MIT, Nguyễn Lê Anh Tuấn),
   thêm dáng vươn vai, nhún khi chạm đất, nhúm gáy và chuyển động mượt hơn.
   CatSprites.pose(tên, p, tuỳ_chọn) trả về lưới 36 x 32 ô; p chạy từ 0 đến 1 trong một chu kỳ. */
const CatSprites = (() => {
  const W = 36, H = 32, GROUND = 29, FLOOR = 26;
  const PALETTE = {
    o: '#232a36', // viền
    b: '#8a97ab', // lông
    h: '#b0bccf', // lông sáng
    s: '#68758a', // sọc
    d: '#525e72', // chân phía xa
    l: '#dce4ef', // ngực, mõm, bàn chân
    p: '#e89cb0', // tai trong, mũi
    k: '#f5b8c9', // má hồng
    e: '#2b1c0e', // con ngươi
    i: '#f59e0b', // mắt hổ phách
    w: '#ffffff'
  };

  class Buf {
    constructor() { this.data = new Array(W * H).fill(null); }
    set(x, y, t) {
      x = Math.round(x); y = Math.round(y);
      if (x >= 0 && y >= 0 && x < W && y < H) this.data[y * W + x] = t;
    }
    rect(x, y, w, h, t) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, t); }
    oval(cx, cy, rx, ry, t) {
      for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        if (((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1) this.set(x, y, t);
      }
    }
    line(x0, y0, x1, y1, r, t) {
      const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
      for (let i = 0; i <= n; i++) this.oval(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, r, t);
    }
    tri(ax, ay, bx, by, cx, cy, t) {
      const sign = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay) > 0 ? 1 : -1;
      const edge = (x0, y0, x1, y1, x, y) => ((x1 - x0) * (y - y0) - (y1 - y0) * (x - x0)) * sign >= -.01;
      for (let y = Math.floor(Math.min(ay, by, cy)); y <= Math.max(ay, by, cy); y++)
        for (let x = Math.floor(Math.min(ax, bx, cx)); x <= Math.max(ax, bx, cx); x++)
          if (edge(ax, ay, bx, by, x + .5, y + .5) && edge(bx, by, cx, cy, x + .5, y + .5) && edge(cx, cy, ax, ay, x + .5, y + .5)) this.set(x, y, t);
    }
    outline() {
      const c = this.data.slice(), at = (x, y) => x >= 0 && y >= 0 && x < W && y < H && c[y * W + x];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
        if (!c[y * W + x] && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) this.data[y * W + x] = 'o';
    }
  }

  function tail(b, pts, r = 1.35) {
    for (let i = 0; i < pts.length - 1; i++)
      b.line(...pts[i], ...pts[i + 1], Math.max(1.05, r - i / (pts.length - 1) * .28), i % 2 ? 's' : 'b');
  }
  function leg(b, hx, hy, px, py, r, fur = 'b', paw = 'l') {
    const mx = (hx + px) / 2, my = (hy + py) / 2;
    b.line(hx, hy, mx, my, r + .15, fur);
    b.line(mx, my, px, py, r, fur);
    b.oval(px + .8, py, r + .45, Math.max(1, r - .1), paw);
  }
  const paw = (b, x, y = FLOOR - .1, rx = 2.4) => b.oval(x, y, rx, 1.5, 'l');
  function body(b, cx, cy, rx, ry, mx = cx, my = cy, mrx = rx - 1, mry = ry - 1) {
    b.oval(cx, cy, rx, ry, 'b');
    [-3.5, -.5, 2.5].forEach(o => b.line(mx + o, my - mry + .8, mx + o - .6, my - .6, .7, 's'));
    b.oval(mx - .5, my - mry + 1.2, mrx * .45, .9, 'h');
  }

  function head(b, cx, cy, { eyes = 'normal', side = false, droop = 0, back = 0, twitch = 0, blush = false, lx = 0, ly = 0, scruff = false } = {}) {
    if (scruff) { // phần da gáy bị nhúm lên giữa hai tai
      b.rect(cx - 1, cy - 9, 2, 5, 'b');
      b.rect(cx - 1, cy - 8, 1, 3, 's');
    }
    const ex = 5.2, ey = cy - 3.2;
    const lt = [cx - 5.6 - back * 1.1, cy - 8.4 + droop * 1.5], rt = [cx + 4.4 - back, cy - 8.4 + droop * 1.5 - twitch * .9];
    b.tri(cx - ex - 1.5, ey + 1.2, cx - ex + 2.4, ey + .2, ...lt, 'b');
    b.tri(cx - ex - .3, ey + .2, cx - ex + 1.4, ey - .1, lt[0] + .5, lt[1] + 2, 'p');
    b.tri(cx + ex - 2.6, ey + .2, cx + ex + 1.5, ey + 1.2, ...rt, 'b');
    b.tri(cx + ex - 1.5, ey - .1, cx + ex + .4, ey + .2, rt[0] - .2, rt[1] + 2, 'p');
    b.oval(cx, cy, 7.6, 5.6, 'b');
    b.oval(cx - 1, cy - 3.4, 3.6, 1.3, 'h');
    b.oval(cx, cy + 2.1, 6.8, 3, 'b');
    [[-1, -4], [1, -4], [0, -3], [-2, -3], [2, -3]].forEach(([x, y]) => b.set(cx + x, cy + y, 's'));
    b.oval(cx + (side ? .8 : 0) + lx * .5, cy + 2.6, 3.6, 1.9, 'l');

    const x = Math.round(cx + (side ? 1 : 0)) + lx, y = Math.round(cy + 1 + ly);
    const both = f => [-3, 2].forEach(o => f(x + o));
    if (eyes === 'normal') both(v => { b.rect(v, y - 1, 2, 2, 'e'); b.set(v, y - 1, 'w'); b.set(v + 1, y, 'i'); });
    else if (eyes === 'wide') both(v => { b.rect(v, y - 1, 2, 3, 'e'); b.set(v, y - 1, 'w'); b.set(v + 1, y + 1, 'i'); });
    else if (eyes === 'blink') both(v => b.rect(v, y, 2, 1, 'e'));
    else {
      const up = eyes === 'happy' ? 1 : 0; // ^ ^ hoặc ◡ ◡
      [-3, 3].forEach(o => { b.set(x + o - 1, y - 1 + up, 'e'); b.set(x + o, y - up, 'e'); b.set(x + o + 1, y - 1 + up, 'e'); });
    }
    const wide = eyes === 'wide' ? 1 : 0;
    b.set(x, y + 1, 'p');
    if (scruff) b.set(x, y + 2 + wide, 'o');
    else if (eyes !== 'sleep') { b.set(x - 1, y + 2, 's'); b.set(x + 1, y + 2, 's'); }
    if (blush) { b.set(x - 4, y + 1 + wide, 'k'); b.set(x + 4, y + 1 + wide, 'k'); }
  }

  const { sin, cos, abs, max, PI } = Math;
  const step = (base, phi, reach, lift) => [base + sin(phi) * reach, FLOOR - max(0, cos(phi) * lift)];

  const poses = {
    idle(b, a, o) {
      const br = sin(a) * .55, sw = sin(a) * 2.8, q = o.squash || 0;
      tail(b, [[12, 23], [9, 22], [6 + sw * .3, 19 + q * .5], [5 + sw * .7, 14.5 + q], [6 + sw * 1.1, 10.5 + q], [8 + sw * 1.2, 8.5 + q]]);
      const y = 20.5 + br * .4 + q * .6;
      body(b, 17, y, 7.2 + q * .5, 5.4 - q * .5, 16, y - .5, 6.2, 4.3 - q * .4);
      b.oval(19.5, y - .5, 4.2, 4.5 - q * .5, 'l');
      b.oval(12.2, 23, 3, 2.7, 's');
      paw(b, 18 - q * .4); paw(b, 21.4 + q * .4);
      head(b, 19.5, 11.2 + br * .5 + q * 1.5, { eyes: o.eyes || 'normal', twitch: o.twitch, lx: o.lx, ly: o.ly });
    },
    walk(b, a, o) {
      const bob = abs(sin(a)), y = 18.2 - bob, w = sin(a + .6) * 2.2;
      tail(b, [[10.2, y - .5], [7.2, y - 2.4], [5.8 + w * .4, y - 5.8], [6.4 + w * .8, y - 9], [8 + w, y - 10.6]], 1.3);
      leg(b, 12, y + 1.5, ...step(12.2, a + .45, 3.8, 2.3), 1.5, 'd', 's');
      leg(b, 21.8, y + 1.5, ...step(22, a + PI, 3.8, 2.3), 1.4, 'd', 's');
      body(b, 17, y, 7.6, 4.3, 17, y, 7, 3.9);
      b.oval(17.5, y + 3, 5.2, 1.4, 'l');
      leg(b, 12.4, y + 1.6, ...step(12.2, a + PI + .45, 3.8, 2.3), 1.6);
      leg(b, 21.6, y + 1.6, ...step(22, a, 3.8, 2.3), 1.5);
      head(b, 24.4, 11.4 - bob * .8, { side: true, eyes: o.eyes, ly: o.ly });
    },
    run(b, a) {
      const bob = abs(sin(a)) * 1.4, y = 17.8 - bob, s = sin(a) * .45, w = sin(a + .5) * 2;
      tail(b, [[10, y - .6], [7.2, y - 2.4 + w * .3], [5.4, y - 5.2 + w * .6], [6.2, y - 8.2 + w * .9], [7.8, y - 9.4 + w]], 1.25);
      leg(b, 12.6, y + 1.5, ...step(12.6, a + PI + .85, 4.4, 2.9), 1.45, 'd', 's');
      leg(b, 21.8, y + 1.5, ...step(21.8, a + .85, 4.4, 2.9), 1.4, 'd', 's');
      body(b, 17, y, 7.7 + s, 4.1 - s * .25, 17, y, 7, 3.7);
      b.oval(17.5, y + 2.8, 5.2, 1.35, 'l');
      leg(b, 12.2, y + 1.6, ...step(12.2, a + PI, 4.4, 2.9), 1.55);
      leg(b, 22.2, y + 1.6, ...step(22.2, a, 4.4, 2.9), 1.45);
      head(b, 24.6, 11.1 - bob * .85, { side: true, back: .45, blush: true });
    },
    sleep(b, a, o) {
      const br = sin(a) * .85;
      body(b, 18, 21.6 - br * .4, 10.4, 5.4 + br * .5, 18, 21.4 - br * .4, 9.2, 4.4);
      b.oval(19, 25, 8.2, 1.9, 'l');
      paw(b, 16); paw(b, 20.6);
      const t = sin(a * 2) > .9 ? -.8 : 0; // chóp đuôi giật nhẹ khi mơ
      tail(b, [[27, 24], [28.5, 25.2], [25.5, 26.2], [21.5, 26.2 + t]]);
      head(b, 14.8, 18.4 - br * .35, { eyes: 'sleep', droop: .7, blush: true, twitch: o.twitch });
    },
    groom(b, a) {
      const wipe = sin(a), sw = sin(a / 2) * 1.8;
      tail(b, [[12, 23], [8.5, 22], [6 + sw * .4, 18.5], [5.8 + sw * .8, 14.5], [7 + sw, 11]], 1.3);
      body(b, 17, 20.6, 7.1, 5.3, 16, 20, 6, 4.2);
      b.oval(19.5, 20.2, 4, 4.2, 'l');
      paw(b, 16.6);
      head(b, 19.5, 11.2 + wipe * .45, { eyes: 'sleep', blush: true });
      const x = 23.8 - wipe, y = 13.6 + abs(wipe) * 2;
      b.line(21.2, 19, x, y, 1.5, 'b');
      b.oval(x, y, 1.85, 1.85, 'l');
    },
    happy(b, a) {
      const y = -abs(sin(a)) * 3.2, w = sin(a * 2) * 3.2;
      tail(b, [[12, 23 + y], [8.5, 21 + y], [6 + w * .4, 16.5 + y], [6.5 + w * .9, 11.5 + y], [8.5 + w * 1.2, 8.5 + y]]);
      body(b, 17.5, 20.5 + y, 7, 5.2, 16.5, 20 + y, 5.8, 4.1);
      b.oval(19.5, 20.4 + y, 4.1, 4.2, 'l');
      leg(b, 15.5, 19.5 + y, 12.8, 17 + y - sin(a) * 1.1, 1.45);
      leg(b, 22.2, 19.5 + y, 25, 17 + y + sin(a) * 1.1, 1.45);
      paw(b, 15.2, FLOOR - .1 + y, 2.2); paw(b, 20.6, FLOOR - .1 + y, 2.2);
      head(b, 19.5, 10.8 + y, { eyes: 'happy', blush: true });
    },
    /* Rình: hạ thấp người, lắc mông */
    crouch(b, a) {
      const w = sin(a) * 1.4, f = sin(a) * 2.2;
      tail(b, [[10, 18.5], [7, 16.5], [5.2 + f * .4, 13], [6 + f, 10]], 1.3);
      b.oval(13.2 + w * .4, 19.4 + w * .35, 5.2, 4.1, 'b');
      body(b, 19, 21.2, 5.8, 3.5, 16, 19.8, 6.8, 3.3);
      b.oval(19.5, 23.6, 4.6, 1.4, 'l');
      paw(b, 11.4, undefined, 2.2); paw(b, 23.5);
      head(b, 24.4, 15.2, { eyes: 'wide', side: true, back: 1 });
    },
    /* Vồ: p từ 0 đến 1 là một cú nhảy */
    leap(b, a, o, p) {
      const arc = sin(p * PI) * 3, y = 17.5 - arc;
      tail(b, [[9.5, y + 1], [5.8, y - .5], [3.2, y - 2], [2, y - 1.4]], 1.25);
      leg(b, 11.5, y + 2, 8.2, FLOOR - arc * .45, 1.45, 'd', 's');
      body(b, 17.5, y, 7.6, 3.9, 17, y, 6.6, 3.5);
      b.oval(18, y + 2.7, 5, 1.3, 'l');
      leg(b, 12.2, y + 2, 9.8, FLOOR - .4 - arc * .35, 1.55);
      leg(b, 22, y + 1, 27.4, y + 1 + p * 4, 1.4, 'd', 's');
      leg(b, 23, y + .5, 29, y - 1.5 + p * 6, 1.5);
      head(b, 24.6, 11.5 - arc, { side: true, back: .8 });
    },
    /* Vươn vai: p từ 0 đến 1, chúi ngực xuống rồi trở lại */
    stretch(b, a, o, p) {
      const k = Math.min(1, sin(p * PI) * 1.5), w = sin(p * PI * 6) * k;
      tail(b, [[9.5, 17.5], [6.5, 15], [5.5, 11.5], [6.5 + w, 8]], 1.3);
      leg(b, 11.6, 19, 11, FLOOR, 1.5, 'd', 's');
      leg(b, 20, 21, 23 + k * 4, FLOOR, 1.4, 'd', 's');
      b.oval(12.6, 18.2, 5, 4.3, 'b');
      b.line(12, 18.4, 21, 19 + k * 2.6, 3.2, 'b');
      body(b, 17.4, 18.6 + k * 1.6, 6.6, 3.8, 15.5, 18.4 + k, 6.4, 3.8);
      b.oval(17.5, 21.4 + k * 1.2, 4.6, 1.2, 'l');
      leg(b, 13.6, 19.5, 13.6, FLOOR, 1.6);
      leg(b, 20.5, 20 + k * 1.6, 24 + k * 5, FLOOR, 1.5);
      head(b, 23.6 + k * .4, 12.4 + k * 4.6, { side: true, eyes: k > .4 ? 'happy' : 'blink', back: k * .6, blush: k > .4 });
    },
    grab(b, a) {
      const d = sin(a) * 1.9;
      tail(b, [[13.5, 21.5], [10.2, 23.8], [8.6 + d * .6, 26], [9.8 + d, 27.4]], 1.25);
      body(b, 18, 19.8, 6.2, 6, 18, 19.4, 5.2, 4.8);
      b.oval(18.5, 20.2, 3.8, 4.6, 'l');
      leg(b, 15.2, 23.5, 14.2 - d * .7, 27.2, 1.45);
      leg(b, 20.8, 23.5, 21.8 - d * .7, 27.2, 1.45);
      leg(b, 14.2, 17.5, 11.8, 20.5 + d * .4, 1.35);
      leg(b, 21.8, 17.5, 23, 20.5 - d * .4, 1.35);
      head(b, 18, 11.2, { eyes: 'wide', droop: .5, blush: true, scruff: true });
    }
  };

  function pose(name, p, opts = {}) {
    const b = new Buf();
    poses[name](b, p * PI * 2, opts, p);
    b.outline();
    return b.data;
  }
  return { W, H, GROUND, PALETTE, pose };
})();
