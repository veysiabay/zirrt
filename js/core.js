// Oyun kuralları: çizimden bağımsız, tek başına adımlanabilir (test botu da bunu kullanır)
const W = 720, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), LONG = 70000, hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

class Track { // fermuarın kıvrılan yolu
  x(d) { return W / 2 + clamp(40 + d * 0.01, 40, 165) * Math.sin(d / 620) * Math.cos(d / 1430); }
  angle(d) { return Math.atan2(this.x(d + 20) - this.x(d - 20), 40); }
}

class Obstacle {
  constructor(d, t0, hard) { this.d = d; this.t0 = t0; this.hard = hard; this.half = 34; this.gone = false; this.x = -999; this.freed = -9; }
  step(t, seam) { const was = this.hit; this.hit = this.touch(t + this.t0, seam); if (was && !this.hit) this.freed = t; }
}
class Paw extends Obstacle { // yandan uzanıp çekilen kedi patisi
  constructor(d, t0, hard, side) { super(d, t0, hard); this.kind = 'paw'; this.side = side; this.T = 2.7 - 0.8 * hard; }
  touch(t, seam) {
    const p = (t % this.T) / this.T, e = p < 0.12 ? p / 0.12 : p < 0.4 ? 1 : p < 0.52 ? 1 - (p - 0.4) / 0.12 : 0;
    this.warn = p > 0.8; // uzanmadan önce kıpırdar
    const rest = this.side < 0 ? 46 : W - 46, far = seam - this.side * 74;
    this.x = rest + (far - rest) * e * e * (3 - 2 * e) + (this.warn ? Math.sin(t * 50) * 6 : 0);
    return this.side < 0 ? this.x > seam - 30 : this.x < seam + 30;
  }
}
class Needle extends Obstacle { // kumaşı boydan boya diken iğne
  constructor(d, t0, hard) { super(d, t0, hard); this.kind = 'needle'; this.half = 22; this.w = 1.45 + 1.1 * hard; }
  touch(t, seam) { this.x = W / 2 + 320 * Math.sin(t * this.w); this.dir = Math.cos(t * this.w) < 0 ? -1 : 1; return Math.abs(this.x - seam) < 50; }
}
class Button extends Obstacle { // yuvarlanan düğmeler
  constructor(d, t0, hard, side) { super(d, t0, hard); this.kind = 'button'; this.side = side; this.v = 290 + 190 * hard; }
  touch(t, seam) { const p = (t * this.v) % (W + 260) - 130; this.x = this.side < 0 ? p : W - p; return Math.abs(this.x - seam) < 60; }
}

class Run { // bir tur
  constructor(emit) {
    this.emit = emit || (() => {}); this.track = new Track(); this.t = 0; this.pos = 0; this.v = 0; this.cut = -620;
    this.obs = []; this.lights = []; this.next = 1000; this.n = 0; this.combo = 0; this.got = 0; this.fever = 0; this.charge = 0; this.safe = 0;
    this.near = 0; this.fevers = 0; this.dead = false; this.hold = false; this.revived = false; this.fill();
  }
  get hard() { return clamp(this.pos / LONG, 0, 1); }
  get vmax() { return 500 + 330 * this.hard; }
  get metres() { return Math.floor(this.pos / 100); }
  get danger() { return clamp(1 - (this.pos - this.cut - 110) / 330, 0, 1); }
  fill() {
    while (this.next < this.pos + 2200) {
      const d = this.next, h = clamp(d / LONG, 0, 1), r = Math.random, side = r() < 0.5 ? -1 : 1, kinds = d < 2600 ? 1 : d < 5200 ? 2 : 3;
      const k = Math.floor(r() * kinds), ez = h - 0.6 * Math.max(0, 1 - d / 5000), /* ilk engeller ağır çekim */ mk = (dd, s) => k === 0 ? new Paw(dd, r() * 3, ez, s) : k === 1 ? new Button(dd, r() * 3, ez, s) : new Needle(dd, r() * 3, ez);
      this.obs.push(mk(d, side));
      const twin = d > 6000 && r() < 0.1 + 0.25 * h; if (twin) this.obs.push(mk(d + 150, -side));
      const gap = 760 - 210 * h + (twin ? 150 : 0), from = d + (twin ? 270 : 120), c = 2 + Math.floor(r() * 3), ph = r() * 6;
      for (let i = 0; i < c; i++) this.lights.push({ d: from + i * (gap - (twin ? 390 : 240)) / c, a: 34 + 48 * h * r(), w: 1.6 + r() * 1.6, ph: ph + i * 0.7, gold: this.n > 3 && r() < 0.04 });
      this.next += gap; this.n++;
    }
  }
  lightX(l) { return this.track.x(l.d) + l.a * Math.sin(this.t * l.w + l.ph); }
  step(dt) {
    if (this.dead) return;
    this.t += dt; this.safe = Math.max(0, this.safe - dt);
    if (this.fever > 0 && (this.fever -= dt) <= 0) { this.fever = 0; this.safe = 1.2; this.emit('feverEnd'); }
    const f = this.fever > 0, target = f ? this.vmax * 1.75 : this.hold ? this.vmax : 0;
    this.v += clamp(target - this.v, -(f || this.hold ? 2600 : 4200) * dt, 2600 * dt);
    const old = this.pos; this.pos += this.v * dt;
    // makas: geride kalırsa yetişir, oyuncu durdukça yaklaşır
    if (this.started || this.hold) { this.started = true; this.cut += (f ? this.v : this.vmax * (0.35 + 0.23 * this.hard)) * dt; }
    this.cut = Math.max(this.cut, this.pos - 640);
    for (const o of this.obs) {
      if (o.gone) continue;
      const seam = this.track.x(o.d); o.step(this.t, seam);
      if (Math.abs(o.d - this.pos) < o.half + 12 && o.hit) {
        if (f || this.safe > 0) { o.gone = true; if (f) { this.got += 5; this.emit('smash', o); } } else return this.die('hit', o);
      }
      if (!o.passed && o.d + o.half + 26 < this.pos) { o.passed = true; if (!f && this.t - o.freed < 0.3) { this.near++; this.got += 3; this.emit('near', o); } }
    }
    for (const l of this.lights) if (!l.done && l.d <= this.pos && l.d > old - 1) {
      l.done = true; const x = this.lightX(l);
      if (f || Math.abs(x - this.track.x(l.d)) < 50) {
        l.caught = true; this.combo++; const g = (l.gold ? 10 : 1) * (1 + Math.min(4, Math.floor(this.combo / 10))); this.got += g;
        if (!f && ++this.charge >= 18) { this.charge = 0; this.fever = 4; this.fevers++; this.emit('fever'); }
        this.emit('light', { x, d: l.d, g, gold: l.gold });
      } else { this.combo = 0; this.charge = Math.max(0, this.charge - 3); this.emit('miss', { x, d: l.d }); }
    }
    if (this.cut > this.pos - 70 && !f && this.safe <= 0) return this.die('cut');
    this.obs = this.obs.filter(o => o.d > this.pos - 900); this.lights = this.lights.filter(l => l.d > this.pos - 300); this.fill();
  }
  die(why, o) { this.dead = true; this.v = 0; this.emit('dead', { why, o }); }
  revive() {
    this.dead = false; this.revived = true; this.hold = false; this.safe = 2; this.cut = this.pos - 640; this.started = false;
    this.obs.forEach(o => { if (Math.abs(o.d - this.pos) < 420) o.gone = true; });
  }
}
if (typeof module !== 'undefined') module.exports = { Run, Track, W };
