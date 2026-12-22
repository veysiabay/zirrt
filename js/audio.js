// Bütün sesler kodla üretilir (dosya yok)
class Sound {
  constructor(store) { this.store = store; this.acc = 0; this.step = 0; this.nextT = 0; }
  get on() { return this.store.d.sound; }
  wake() { // tarayıcı sesi ilk dokunuştan sonra açar
    if (!this.ctx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      const c = this.ctx = new C(); this.out = c.createGain(); this.out.connect(c.destination); this.level();
      this.noise = c.createBuffer(1, c.sampleRate / 2, c.sampleRate); const a = this.noise.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }
  level() { if (this.out) this.out.gain.value = this.on ? 0.6 : 0; }
  toggle() { this.store.d.sound = !this.on; this.store.save(); this.wake(); this.level(); }
  quiet(m) { if (this.ctx) m ? this.ctx.suspend() : this.ctx.resume(); } // reklam ve arka planda
  tone(f, len, type, vol, at, to) {
    if (!this.ctx || !this.on) return; const c = this.ctx, t = at || c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len); o.connect(g); g.connect(this.out); o.start(t); o.stop(t + len);
  }
  hiss(f, len, vol, q, at) {
    if (!this.ctx || !this.on) return; const c = this.ctx, t = at || c.currentTime, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q || 1; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
    s.connect(b); b.connect(g); g.connect(this.out); s.start(t, Math.random() * 0.3, len + 0.02);
  }
  zip(v, dt) { this.acc += v * dt; if (this.acc > 26) { this.acc %= 26; this.hiss(1100 + v * 2.6, 0.03, 0.22, 5); } } // her dişte bir tık
  light(combo, gold) { const s = [0, 2, 4, 7, 9], n = combo % 15, f = 523 * Math.pow(2, (s[n % 5] + 12 * Math.floor(n / 5)) / 12); this.tone(f, 0.22, 'triangle', 0.22); this.tone(f * 2, 0.12, 'sine', 0.08); if (gold) this.tone(f * 1.5, 0.5, 'triangle', 0.2, this.ctx && this.ctx.currentTime + 0.08); }
  snip(near) { this.hiss(4200, 0.04, 0.1 + 0.25 * near, 3); if (this.ctx) this.hiss(2600, 0.06, 0.1 + 0.25 * near, 3, this.ctx.currentTime + 0.09); }
  near() { this.tone(700, 0.16, 'sine', 0.2, 0, 1400); }
  dead() { this.hiss(500, 0.35, 0.6, 0.7); this.tone(220, 0.5, 'sawtooth', 0.2, 0, 50); }
  smash() { this.hiss(900, 0.12, 0.4, 1); this.tone(180, 0.15, 'square', 0.1, 0, 70); }
  fever() { if (this.ctx) [0, 4, 7, 12, 16].forEach((n, i) => this.tone(392 * Math.pow(2, n / 12), 0.25, 'square', 0.09, this.ctx.currentTime + i * 0.06)); }
  click() { this.tone(520, 0.07, 'triangle', 0.18, 0, 760); }
  buy() { if (this.ctx) [0, 7, 12].forEach((n, i) => this.tone(523 * Math.pow(2, n / 12), 0.2, 'triangle', 0.2, this.ctx.currentTime + i * 0.09)); }
  music(tempo) { // yumuşak, dört akorluk döngü; coşkuda hızlanır
    if (!this.ctx || !this.on || this.ctx.state !== 'running') return; const now = this.ctx.currentTime; if (this.nextT < now) this.nextT = now + 0.05;
    while (this.nextT < now + 0.15) {
      const i = this.step++ % 64, root = [0, -3, -7, -5][i >> 4], arp = [0, 7, 12, 16, 19, 16, 12, 7][i % 8], f = n => 196 * Math.pow(2, n / 12);
      if (i % 8 === 0) this.tone(f(root - 12), 0.7, 'triangle', 0.13, this.nextT);
      if (hash(i >> 1) > 0.25 || i % 4 === 0) this.tone(f(root + (root === -3 && arp === 16 ? 15 : arp)), 0.28, 'sine', 0.07, this.nextT);
      if (i % 4 === 2) this.hiss(7000, 0.03, 0.03, 2, this.nextT);
      this.nextT += 0.15 / tempo;
    }
  }
}
