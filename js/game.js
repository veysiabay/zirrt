// Phaser sahnesi: Run'ı çizer, girdiyi iletir
const FAB_LEN = 5000, PITCH = 17;
class GameScene extends Phaser.Scene {
  constructor() { super('game'); }
  create() {
    new Art(this).build(); this.H = this.scale.height; this.sy = this.H * 0.66; this.fly = [];
    this.bgA = this.add.tileSprite(0, 0, W, this.H, 'fab0').setOrigin(0).setTileScale(1.15); this.bgB = this.add.tileSprite(0, 0, W, 10, 'fab1').setOrigin(0).setTileScale(1.15);
    this.g = this.add.graphics(); this.pool = {}; this.layer = {}; ['light', 'tooth', 'slider', 'ob', 'cut', 'fx'].forEach(k => { this.layer[k] = this.add.container(); });
    this.vig = this.add.image(0, this.H, 'vig').setOrigin(0, 1).setDisplaySize(W, this.H * 0.45).setAlpha(0);
    this.tab = this.add.image(0, 0, 'tab0').setOrigin(0.5, 0.08); this.body = this.add.image(0, 0, 'body0'); this.eyes = [-15, 15].map(() => [this.add.image(0, 0, 'eye'), this.add.image(0, 0, 'pupil')]);
    this.layer.slider.add([this.body, this.eyes[0][0], this.eyes[0][1], this.eyes[1][0], this.eyes[1][1], this.tab]); this.swing = 0; this.sv = 0;
    this.blades = [1, -1].map(s => this.add.image(0, 0, 'blade').setOrigin(0.5, 0.64).setFlipX(s < 0)); this.layer.cut.add(this.blades);
    this.spark = this.add.particles(0, 0, 'dot', { speed: { min: 60, max: 300 }, lifespan: 520, scale: { start: 0.8, end: 0 }, tint: [0xffe27a, 0xfff6d0], emitting: false });
    this.lint = this.add.particles(0, 0, 'fluff', { speed: { min: 80, max: 420 }, lifespan: 900, rotate: { min: 0, max: 360 }, scale: { start: 1.2, end: 0.2 }, gravityY: 500, emitting: false }); this.layer.fx.add([this.lint, this.spark]);
    this.input.on('pointerdown', () => this.press(true)); this.input.on('pointerup', () => this.press(false)); this.input.on('pointerupoutside', () => this.press(false));
    window.addEventListener('keydown', e => { if (e.code === 'Space' && !e.repeat && !/BUTTON|A/.test(document.activeElement.tagName)) this.press(true); }); window.addEventListener('keyup', e => { if (e.code === 'Space') this.press(false); }); window.addEventListener('blur', () => this.press(false));
    this.reset(true); this.game.events.emit('zirrt-ready', this);
  }
  press(on) { if (this.mode === 'play') { this.run.hold = on; if (on) this.app.sound.wake(); } }
  reset(demo) { this.mode = demo ? 'demo' : 'play'; this.run = new Run((e, a) => this.on(e, a)); this.cam = 0; this.fab = 0; this.snipT = 0; if (demo) { this.run.obs = []; this.run.next = 1e9; } }
  on(e, a) {
    if (this.mode === 'demo') return; const s = this.app.sound, x = this.run.track.x(this.run.pos);
    if (e === 'light') { s.light(this.run.combo, a.gold); this.spark.emitParticleAt(a.x, this.y(a.d), a.gold ? 22 : 7); if (a.gold || this.run.combo % 10 === 0) this.pop('+' + a.g, x, '#ffe27a'); }
    if (e === 'near') { s.near(); this.pop(Lang.t('near'), x, '#ffffff'); }
    if (e === 'fever') { s.fever(); this.pop(Lang.t('fever'), W / 2, '#ffe27a', 92); this.cameras.main.flash(180, 255, 230, 140); this.app.buzz(40); }
    if (e === 'smash') { s.smash(); this.lint.emitParticleAt(x, this.y(a.d), 16); this.cameras.main.shake(110, 0.008); this.app.buzz(15); }
    if (e === 'dead') { s.dead(); this.cameras.main.shake(320, 0.018); this.lint.emitParticleAt(x, this.sy, 40); this.app.buzz(120); this.mode = 'dead'; this.time.delayedCall(650, () => this.app.over(a.why)); }
  }
  pop(txt, x, col, size) { const t = this.add.text(clamp(x, 150, W - 150), this.sy - 130, txt, { fontFamily: 'Baloo, sans-serif', fontStyle: '800', fontSize: (size || 46) + 'px', color: col, stroke: '#2a1730', strokeThickness: 10, rtl: Lang.code === 'ar' }).setOrigin(0.5).setScale(0.4); this.layer.fx.add(t); this.tweens.add({ targets: t, scale: 1, duration: 200, ease: 'Back.out' }); this.tweens.add({ targets: t, y: t.y - 90, alpha: 0, delay: 450, duration: 350, onComplete: () => t.destroy() }); }
  y(d) { return this.sy - (d - this.cam); }
  gap(d) { // aralığın yarı genişliği: sürgünün üstünde açık, altında kapalı, makasın altında kesik
    const u = d - this.run.pos; if (u > 0) return 96 * (1 - Math.exp(-u / 120)); const k = this.run.cut - d; return k > 0 && this.mode !== 'demo' ? Math.min(150, k * 0.5) * (0.88 + 0.24 * hash(Math.floor(d / 24))) : 0;
  }
  get(k, tex) { const p = this.pool[k] || (this.pool[k] = { a: [], n: 0 }); let o = p.a[p.n++]; if (!o) { o = this.add.image(0, 0, tex); p.a.push(o); this.layer[k].add(o); } if (o.texture.key !== tex) o.setTexture(tex); return o.setVisible(true).setAlpha(1).setScale(1).setRotation(0).setFlipX(false).setOrigin(0.5).setTint(0xffffff); }
  update(_, ms) {
    const dt = Math.min(0.04, ms / 1000), r = this.run; if (!this.app) return;
    if (this.mode === 'demo') { r.hold = true; r.cut = r.pos - 9000; r.fever = 0; r.charge = 0; r.step(dt * 0.45); }
    if (this.mode === 'play') { r.step(dt); this.app.hud(r); this.app.sound.zip(r.v, dt); this.app.sound.music(r.fever ? 1.5 : 1 + r.hard * 0.25);
      if (r.started && !r.fever && (this.snipT -= dt) < 0) { this.snipT = 0.75 - 0.4 * r.danger; if (r.danger > 0) this.app.sound.snip(r.danger); } }
    this.draw(dt);
  }
  draw(dt) {
    const r = this.run, H = this.H, g = this.g, tr = r.track; this.cam = r.pos + (r.fever ? -40 : 0); Object.values(this.pool).forEach(p => { p.n = 0; });
    // kumaşlar ve ek yeri
    const base = Math.max(0, r.pos + this.sy - H), i = Math.floor(base / FAB_LEN), n = FABRICS.length, edge = this.y((i + 1) * FAB_LEN), scroll = -this.cam / 1.15;
    this.bgA.setTexture('fab' + i % n).tilePositionY = scroll; this.bgB.setVisible(edge > 0); if (edge > 0) { this.bgB.setTexture('fab' + (i + 1) % n).setSize(W, Math.min(edge, H)); this.bgB.tilePositionY = scroll; }
    const at = Math.floor(r.pos / FAB_LEN) % n; if (this.mode === 'play' && Math.floor(r.pos / FAB_LEN) !== this.fab) { this.fab = Math.floor(r.pos / FAB_LEN); this.pop(Lang.t('f' + at), W / 2, '#ffffff', 64); }
    const F = FABRICS[at]; g.clear();
    if (edge > 0 && edge < H) { g.fillStyle(0x000000, 0.25).fillRect(0, edge, W, 12); g.fillStyle(0xffffff, 0.85); for (let x = 8; x < W; x += 40) g.fillRect(x, edge - 16, 24, 6); }
    const best = this.mode !== 'demo' && this.app.store.d.best * 100; if (best > 3000 && Math.abs(best - r.pos) < H) { const y = this.y(best); g.fillStyle(0xffe27a, 0.9); for (let x = 0; x < W; x += 36) g.fillRect(x, y, 20, 5); }
    // açıklık: içi gece, kenarı dikişli bant
    const band = (d0, d1) => { if (d1 <= d0) return; const L = [], R = []; for (let d = d0; ; d = Math.min(d1, d + 24)) { const x = tr.x(d), w = this.gap(d), y = this.y(d); L.push({ x: x - w, y }); R.push({ x: x + w, y }); if (d >= d1) break; }
      g.fillStyle(0x140d28, 1).fillPoints(L.concat(R.slice().reverse()), true); [L, R].forEach((P, k) => { const s = k ? 1 : -1; g.lineStyle(26, F.hem, 1).strokePoints(P.map(p => ({ x: p.x + s * 13, y: p.y }))); g.lineStyle(4, 0x000000, 0.35).strokePoints(P); }); };
    const top = r.pos + this.sy + 30, low = r.pos + this.sy - H - 30; const tape = []; for (let d = Math.max(low, this.mode === 'demo' ? low : r.cut); d < r.pos + 24; d += 24) tape.push({ x: tr.x(d), y: this.y(d) }); g.lineStyle(58, F.hem, 1).strokePoints(tape).lineStyle(3, 0x000000, 0.4).strokePoints(tape); band(r.pos, top); if (this.mode !== 'demo') band(low, Math.min(r.cut, r.pos));
    g.fillStyle(0xffffff, 0.7); for (let k = Math.ceil(r.pos / 31); k * 31 < top; k++) { const w = this.gap(k * 31) - 8; if (w > 4) g.fillCircle(tr.x(k * 31) + (hash(k) * 2 - 1) * w, this.y(k * 31), 1 + hash(k + 9) * 2.2); }
    // dişler
    for (let k = Math.ceil(Math.max(low, this.mode === 'demo' ? low : r.cut) / PITCH); k * PITCH < top; k++) { const s = k & 1 ? 1 : -1, d = k * PITCH, w = this.gap(d); this.get('tooth', 'tooth').setPosition(tr.x(d) + s * (w + 8), this.y(d)).setFlipX(s > 0).setRotation(tr.angle(d)).setTint(F.tooth); }
    for (const l of r.lights) if (!l.done && l.d < top) { const p = 1 + 0.15 * Math.sin(r.t * 7 + l.ph); this.get('light', l.gold ? 'goldfly' : 'fly').setPosition(r.lightX(l), this.y(l.d)).setScale((l.gold ? 1 : 0.72) * p); }
    // engeller
    for (const o of r.obs) { const y = this.y(o.d); if (o.gone || y < -90 || y > H + 90) continue; const v = Math.floor(hash(o.d) * 3);
      if (o.kind === 'paw') this.get('ob', 'paw' + v).setFlipX(o.side > 0).setOrigin(o.side < 0 ? 752 / 760 : 8 / 760, 0.5).setPosition(o.x, y);
      if (o.kind === 'button') this.get('ob', 'btn' + v).setPosition(o.x, y).setRotation(o.x / 56);
      if (o.kind === 'needle') { g.lineStyle(5, 0xff5a6e, 1).beginPath(); for (let x = o.dir > 0 ? -10 : W + 10, k = 0; (o.x - x) * o.dir > 0; x += 24 * o.dir, k++) { const yy = y + Math.sin(k * 1.3 + r.t * 3) * 5; k ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.strokePath(); this.get('ob', 'needle').setPosition(o.x, y).setFlipX(o.dir < 0); } }
    Object.values(this.pool).forEach(p => { for (let k = p.n; k < p.a.length; k++) p.a[k].setVisible(false); });
    // sürgü: ucu hıza göre sallanır, gözleri önündeki tehlikeye bakar
    const x = tr.x(r.pos), a = tr.angle(r.pos), y = this.y(r.pos), pull = this.app.store.d.pull; this.sv += (-this.swing * 90 - this.sv * 5 + (r.v - (this.pv || 0)) * 0.5) * dt + (r.v / 600) * Math.sin(r.t * 24) * 0.5; this.pv = r.v; this.swing = clamp(this.swing + this.sv * dt, -1.1, 1.1);
    const sq = 1 + clamp(r.v / 6000, 0, 0.14); this.body.setTexture('body' + pull).setPosition(x, y).setRotation(a).setScale(2 - sq, sq); this.tab.setTexture('tab' + pull).setPosition(x, y + 14).setRotation(a + this.swing); this.layer.slider.setAlpha(r.safe > 0 && !r.dead ? 0.55 + 0.45 * Math.sin(r.t * 25) : 1);
    const o = r.obs.find(o => !o.gone && o.d > r.pos), lx = o ? clamp((o.x - x) / 60, -1, 1) : 0, blink = r.dead ? 0.15 : (r.t + 1) % 3.1 < 0.12 ? 0.15 : r.danger > 0.4 ? 1.25 : 1;
    this.eyes.forEach((e, k) => { const ex = x + (k ? 16 : -16), ey = y - 18; e[0].setPosition(ex, ey).setScale(1, blink); e[1].setPosition(ex + lx * 5, ey + (r.danger > 0.5 ? 5 : -4)).setVisible(blink > 0.5); });
    // makas
    const cy = this.y(r.cut) + 70, open = 0.12 + 0.2 * Math.abs(Math.sin(r.t * (6 + 5 * r.danger))), show = this.mode !== 'demo' && cy < H + 260; this.blades.forEach((b, k) => b.setVisible(show).setPosition(tr.x(r.cut), cy).setRotation((k ? 1 : -1) * open + tr.angle(r.cut)));
    this.vig.setAlpha(this.mode === 'play' && !r.fever ? r.danger * (0.55 + 0.25 * Math.sin(r.t * 12)) : 0);
    if (r.fever && this.mode === 'play') this.spark.emitParticleAt(x, y + 40, 2);
  }
}
