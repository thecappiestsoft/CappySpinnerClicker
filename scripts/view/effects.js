// Cząsteczki na płótnie (canvas).
let shake = 0;
// Kształty w polu około -10..10
const SHAPE = {
  heart: 'M0 9C-14-1-10-10-4-9-1-9 0-6 0-5 0-6 1-9 4-9 10-10 14-1 0 9z',
  star: 'M0-10L3-3.500 10-3 4.500 1.700 6.300 9 0 5 -6.300 9 -4.500 1.700 -10-3 -3-3.500z',
  petal: 'M0-10C8-4 6 6 0 10-6 6-8-4 0-10z',
  leaf: 'M-10 6C-8-8 4-10 10-8 10 2 2 10-6 8L-10 11z',
  note: 'M-3 5V-10L8-8V4A4 3 0 1 1 5 1.500V-4L0-5V6A4 3 0 1 1-3 5z',
  snow: 'M-1.200-10h2.400v7.900l6.800-4 1.200 2-6.800 4 6.800 4-1.200 2-6.800-4V10h-2.400V1.900l-6.800 4-1.200-2 6.800-4-6.800-4 1.200-2 6.800 4z',
};
const P2 = {};
const shape = (k) => P2[k] || (P2[k] = new Path2D(SHAPE[k]));
const FX = {
  p: [],
  c: $('fx').getContext('2d'),
  size() {
    const r = $('stage').getBoundingClientRect(),
      d = Math.min(2, devicePixelRatio || 1);
    $('fx').width = r.width * d;
    $('fx').height = r.height * d;
    this.d = d;
    this.w = r.width;
    this.h = r.height;
  },
  add(o) {
    if (this.p.length > 220) this.p.shift();
    this.p.push(o);
  },
  text(s, x, y, big) {
    this.add({
      k: 't',
      s,
      x: x + (R() - 0.5) * 30,
      y: y - 10,
      vx: (R() - 0.5) * 30,
      vy: big ? -150 : -110,
      g: 40,
      l: big ? 1.4 : 0.9,
      m: big ? 1.4 : 0.9,
      z: big ? 38 : 23,
      c: big ? '#ffe23d' : '#fff',
    });
  },
  tapBurst(x, y, n) {
    const e = worn('fx');
    for (let i = 0; i < n; i++) {
      const a = R() * 6.28,
        fast = e.k === 'spark',
        up = e.k === 'bubble',
        v = (fast ? 200 : 70) + R() * 160,
        l = 0.7 + R() * 0.6;
      this.add({
        k: e.k,
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - (up ? 60 : 120),
        g: up ? -60 : fast ? 240 : 480,
        l,
        m: l,
        z: 6 + R() * 6,
        r: R() * 6,
        w: (R() - 0.5) * 9,
        c: e.col[Math.floor(R() * e.col.length)],
      });
    }
  },
  // fala i gwiazdki po awansie spinnera
  level() {
    if (RM) return;
    const x = this.w / 2,
      y = this.h / 2;
    for (let i = 0; i < 3; i++) this.add({ k: 'R', x, y, vx: 0, vy: 0, g: 0, l: 0.7 + i * 0.2, m: 0.7 + i * 0.2, z: 260 });
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 6.28;
      this.add({ k: 'star', x, y, vx: Math.cos(a) * 330, vy: Math.sin(a) * 330, g: 0, l: 1, m: 1, z: 10, r: a, w: 5, c: i % 2 ? '#ffe23d' : '#fff' });
    }
  },
  // pogoda wybranego widoku
  weather() {
    const k = AMB[$('stage').dataset.amb];
    if (k) this.add(k(this.w, this.h));
  },
  // przejście na pełnym ekranie: para onsenu albo lot do gwiazd
  wash(kind) {
    if (RM) return;
    const w = $('wash');
    w.className = '';
    w.innerHTML =
      kind === 'trip'
        ? [...Array(46)]
            .map(
              () =>
                `<i style="--a:${R() * 360}deg;--d:${(R() * 0.9).toFixed(2)}s;--l:${40 + Math.round(R() * 120)}px"></i>`,
            )
            .join('') + '<svg viewBox="0 0 48 48"><use href="#i-rocket"/></svg>'
        : [...Array(26)]
            .map(
              () =>
                `<i style="left:${Math.round(R() * 100)}%;--d:${(R() * 0.7).toFixed(2)}s;--s:${30 + Math.round(R() * 90)}px"></i>`,
            )
            .join('') + '<svg viewBox="-100 -120 230 205"><use href="#head"/><use href="#bliss"/><use href="#h-orange"/></svg>';
    void w.offsetWidth;
    w.className = kind;
    clearTimeout(this.wt);
    this.wt = setTimeout(() => {
      w.className = '';
      w.innerHTML = '';
    }, 2400);
  },
  burst(x, y, n, k) {
    if (RM) return;
    if (k === 'tap') return this.tapBurst(x, y, n);
    for (let i = 0; i < n; i++) {
      const a = R() * 6.28,
        v = 80 + R() * (k === 'fruit' ? 160 : 380),
        l = 0.6 + R() * 0.7;
      this.add({
        k: k === 'fruit' ? 'f' : 'c',
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 120,
        g: 560,
        l,
        m: l,
        z: 5 + R() * 6,
        r: R() * 6,
        c:
          k === 'gold'
            ? ['#ffd23d', '#fff3a0', '#ff9a1f'][i % 3]
            : ['#ff4f8b', '#ffe23d', '#5cd6c0', '#ff9a1f', '#a45ad0'][i % 5],
      });
    }
  },
  ring(x, y) {
    if (!RM) this.add({ k: 'r', x, y, vx: 0, vy: 0, g: 0, l: 0.4, m: 0.4, z: 50 });
  },
  steam() {
    this.add({
      k: 's',
      x: R() * this.w,
      y: this.h * 0.8,
      vx: (R() - 0.5) * 14,
      vy: -26 - R() * 22,
      g: 0,
      l: 4,
      m: 4,
      z: 14 + R() * 26,
    });
  },
  draw(dt) {
    const c = this.c;
    c.setTransform(this.d, 0, 0, this.d, 0, 0);
    c.clearRect(0, 0, this.w, this.h);
    this.p = this.p.filter((q) => (q.l -= dt) > 0);
    for (const q of this.p) {
      q.vy += q.g * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      const f = q.l / q.m;
      c.globalAlpha = Math.min(1, f * 2);
      if (q.k === 't') {
        c.font = `800 ${q.z}px "Baloo 2",sans-serif`;
        c.textAlign = 'center';
        c.lineWidth = 5;
        c.lineJoin = 'round';
        c.strokeStyle = '#3a2015';
        c.strokeText(q.s, q.x, q.y);
        c.fillStyle = q.c;
        c.fillText(q.s, q.x, q.y);
      } else if (q.k === 'f') {
        c.fillStyle = '#f58a12';
        c.beginPath();
        c.arc(q.x, q.y, q.z, 0, 7);
        c.fill();
        c.fillStyle = '#ffd79a';
        c.beginPath();
        c.arc(q.x - q.z * 0.2, q.y - q.z * 0.2, q.z * 0.55, 0, 7);
        c.fill();
      } else if (q.k === 'c') {
        c.save();
        c.translate(q.x, q.y);
        c.rotate(q.r + q.l * 9);
        c.fillStyle = q.c;
        c.fillRect(-q.z / 2, -q.z / 4, q.z, q.z / 2);
        c.restore();
      } else if (SHAPE[q.k]) {
        c.save();
        c.translate(q.x + (q.sway ? Math.sin(q.l * 1.6 + q.r) * q.sway : 0), q.y);
        c.rotate(q.r + q.l * (q.w || 0));
        c.scale(q.z / 9, q.z / 9);
        c.fillStyle = q.c;
        c.fill(shape(q.k));
        c.restore();
      } else if (q.k === 'spark') {
        c.strokeStyle = q.c;
        c.lineWidth = 4 * f + 1;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(q.x, q.y);
        c.lineTo(q.x - q.vx * 0.05, q.y - q.vy * 0.05);
        c.stroke();
      } else if (q.k === 'bubble') {
        c.strokeStyle = q.c;
        c.lineWidth = 2;
        c.beginPath();
        c.arc(q.x, q.y, q.z, 0, 7);
        c.stroke();
        c.beginPath();
        c.arc(q.x - q.z * 0.3, q.y - q.z * 0.3, q.z * 0.25, 0, 7);
        c.stroke();
      } else if (q.k === 'glow') {
        const a = Math.max(0, Math.sin(f * 3.14)) * (0.55 + 0.45 * Math.sin(q.l * 5 + q.r)),
          x = q.x + Math.sin(q.l + q.r) * 18;
        for (const [z, o] of [
          [q.z * 3, 0.2],
          [q.z, 1],
        ]) {
          c.globalAlpha = a * o;
          c.fillStyle = q.c;
          c.beginPath();
          c.arc(x, q.y, z, 0, 7);
          c.fill();
        }
      } else if (q.k === 'R') {
        c.strokeStyle = '#ffe569';
        c.lineWidth = 10 * f;
        c.beginPath();
        c.arc(q.x, q.y, q.z * (1 - f) + 60, 0, 7);
        c.stroke();
      } else if (q.k === 'r') {
        c.strokeStyle = '#fff';
        c.lineWidth = 5 * f;
        c.beginPath();
        c.arc(q.x, q.y, q.z * (1 - f) + 8, 0, 7);
        c.stroke();
      } else {
        c.globalAlpha = Math.sin(f * 3.14) * 0.22;
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(q.x, q.y, q.z * (1.6 - f * 0.6), 0, 7);
        c.fill();
      }
    }
    c.globalAlpha = 1;
  },
};
// Cząsteczki pogody: lekki spadek z kołysaniem, świetliki i spadające gwiazdy
const fall = (k, col, v, z) => (w, h) => {
  const l = (h * 0.95) / v;
  return { k, x: R() * w, y: -14, vx: 0, vy: v * (0.8 + R() * 0.5), g: 0, l, m: l, z: z + R() * 4, r: R() * 6, w: 0.9, sway: 26, c: col[Math.floor(R() * col.length)] };
};
const AMB = {
  petal: fall('petal', ['#ffc2d6', '#ff9ac0', '#ffe3ec'], 60, 6),
  snow: fall('snow', ['#ffffff'], 55, 5),
  leaf: fall('leaf', ['#e0762a', '#ffb42e', '#c8472e'], 70, 7),
  bubble: (w, h) => ({ k: 'bubble', x: R() * w, y: h, vx: (R() - 0.5) * 20, vy: -50 - R() * 30, g: 0, l: h / 75, m: h / 75, z: 5 + R() * 10, c: '#ffffff' }),
  fire: (w, h) => ({ k: 'glow', x: R() * w, y: h * (0.25 + R() * 0.6), vx: (R() - 0.5) * 24, vy: (R() - 0.5) * 16, g: 0, l: 5, m: 5, z: 3, r: R() * 6, c: '#fff08a' }),
  star: (w, h) => (R() < 0.6 ? { k: 'glow', x: R() * w, y: R() * h * 0.5, vx: 0, vy: 0, g: 0, l: 4, m: 4, z: 2, r: R() * 6, c: '#ffffff' } : { k: 'spark', x: R() * w, y: R() * h * 0.3, vx: 330, vy: 150, g: 0, l: 0.9, m: 0.9, z: 4, c: '#ffffff' }),
};
