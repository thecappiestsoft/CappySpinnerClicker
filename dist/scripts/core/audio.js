// Wszystkie dźwięki powstają na żywo w Web Audio.
const Snd = {
  ctx: null,
  sfx: true,
  mus: true,
  step: 0,
  next: 0,
  init() {
    if (this.ctx) return;
    try {
      const c = (this.ctx = new AudioContext());
      this.out = c.createDynamicsCompressor();
      this.out.connect(c.destination);
      this.fx = c.createGain();
      this.fx.connect(this.out);
      this.mu = c.createGain();
      this.mu.connect(this.out);
      const b = (this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate)),
        d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const s = c.createBufferSource();
      s.buffer = b;
      s.loop = true;
      this.wf = c.createBiquadFilter();
      this.wf.type = 'bandpass';
      this.wf.Q.value = 2;
      this.wg = c.createGain();
      this.wg.gain.value = 0;
      s.connect(this.wf).connect(this.wg).connect(this.fx);
      s.start();
      this.next = c.currentTime + 0.1;
      this.set();
      setInterval(() => this.play(), 90);
    } catch {
      this.ctx = null;
    }
  },
  set() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.fx.gain.setTargetAtTime(this.sfx ? 0.8 : 0, t, 0.03);
    this.mu.gain.setTargetAtTime(this.mus ? 0.4 : 0, t, 0.1);
  },
  note(f, at = 0, len = 0.2, vol = 0.15, type = 'triangle', to = 0, bus) {
    const c = this.ctx;
    if (!c || c.state !== 'running') return;
    const t = Math.max(c.currentTime, bus ? at : c.currentTime + at),
      o = c.createOscillator(),
      g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.02, len * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(bus || this.fx);
    o.start(t);
    o.stop(t + len + 0.02);
  },
  hit(at, len, vol, freq, bus) {
    const c = this.ctx,
      s = c.createBufferSource(),
      g = c.createGain(),
      f = c.createBiquadFilter();
    s.buffer = this.noise;
    f.type = 'highpass';
    f.frequency.value = freq;
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    s.connect(f).connect(g).connect(bus);
    s.start(at, Math.random() * 0.5);
    s.stop(at + len);
  },
  tap(r) {
    const p = [0, 2, 4, 7, 9, 12, 14, 16][Math.min(7, Math.floor(r * 8))];
    this.note(330 * 2 ** (p / 12) * (1 + Math.random() * 0.02), 0, 0.09, 0.16, 'triangle');
  },
  crit() {
    [0, 4, 7, 12].forEach((n, i) => this.note(660 * 2 ** (n / 12), i * 0.035, 0.18, 0.12, 'square'));
  },
  buy() {
    this.note(392, 0, 0.09, 0.16);
    this.note(587, 0.07, 0.14, 0.16);
  },
  up() {
    [0, 4, 7, 11, 14].forEach((n, i) => this.note(440 * 2 ** (n / 12), i * 0.06, 0.25, 0.12));
  },
  no() {
    this.note(170, 0, 0.12, 0.1, 'triangle', 120);
  },
  gold() {
    [0, 7, 12, 16, 19, 24].forEach((n, i) => this.note(784 * 2 ** (n / 12), i * 0.05, 0.5, 0.08, 'sine'));
  },
  pop() {
    this.note(500 + Math.random() * 300, 0, 0.1, 0.14, 'sine', 1300);
  },
  fever() {
    this.note(200, 0, 0.6, 0.14, 'sawtooth', 1200);
    [0, 4, 7, 12, 16].forEach((n, i) => this.note(523 * 2 ** (n / 12), 0.35 + i * 0.07, 0.35, 0.12, 'square'));
  },
  medal() {
    [0, 5, 9, 12].forEach((n, i) => this.note(523 * 2 ** (n / 12), i * 0.1, 0.4, 0.13));
  },
  bath() {
    for (let i = 0; i < 14; i++)
      this.note(200 + Math.random() * 500, i * 0.09, 0.25, 0.1, 'sine', 900 + Math.random() * 600);
  },
  trip() {
    this.note(110, 0, 2.2, 0.14, 'sawtooth', 880);
    [0, 4, 7, 11, 14, 19, 23].forEach((n, i) => this.note(523 * 2 ** (n / 12), 0.9 + i * 0.12, 0.7, 0.1, 'sine'));
  },
  friend() {
    [0, 7, 4, 12].forEach((n, i) => this.note(587 * 2 ** (n / 12), i * 0.09, 0.22, 0.13, 'sine'));
  },
  whirr(r) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.wf.frequency.setTargetAtTime(180 + r * 900, t, 0.1);
    this.wg.gain.setTargetAtTime(r * r * 0.07, t, 0.1);
  },
  hot: false,
  play() {
    const c = this.ctx;
    if (c.state !== 'running' || !this.mus) {
      this.next = c.currentTime + 0.1;
      return;
    }
    if (this.next < c.currentTime) this.next = c.currentTime + 0.05;
    const CH = [
        [174.6, 220, 261.6, 329.6],
        [164.8, 196, 246.9, 293.7],
        [146.8, 174.6, 220, 261.6],
        [130.8, 164.8, 196, 246.9],
      ],
      PEN = [523.3, 587.3, 659.3, 784, 880];
    while (this.next < c.currentTime + 0.25) {
      const i = this.step % 16,
        ch = CH[Math.floor(this.step / 16) % 4],
        t = this.next,
        m = this.mu,
        q = this.hot ? 0.115 : 0.19;
      if (i === 0) ch.forEach((f) => this.note(f, t, q * 15, 0.05, 'triangle', 0, m));
      if (i % 8 === 0 || i === 6) this.note(ch[0] / 2, t, q * 2.5, 0.2, 'sine', 0, m);
      if (i % 8 === 0) this.note(120, t, 0.14, 0.28, 'sine', 45, m);
      if (i % 8 === 4) this.hit(t, 0.12, 0.07, 1500, m);
      if (i % 2 === 0) this.hit(t, 0.04, 0.025, 7000, m);
      if (Math.random() < (this.hot ? 0.55 : 0.28))
        this.note(PEN[Math.floor(Math.random() * 5)] * (Math.random() < 0.2 ? 2 : 1), t, 0.45, 0.06, 'sine', 0, m);
      this.next += q * (i % 2 ? 0.86 : 1.14);
      this.step++;
    }
  },
};
