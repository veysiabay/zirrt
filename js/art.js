// Bütün görseller açılışta kodla çizilir; dosya yok, her çözünürlükte aynı
const FABRICS = [ // taban, desen, koyu kenar, diş rengi
  { base: '#33547f', ink: '#426a9c', hem: 0x223a5c, tooth: 0xe0a850, draw: 'twill' }, { base: '#e59aa8', ink: '#fbe3cf', hem: 0xb8677a, tooth: 0xfff4e4, draw: 'moons' },
  { base: '#b5532f', ink: '#d47a48', hem: 0x7e3319, tooth: 0xf4dcae, draw: 'knit' }, { base: '#f3e7d2', ink: '#d5463d', hem: 0xa8352f, tooth: 0x5a6b7d, draw: 'check' },
  { base: '#5b2a5e', ink: '#7a3f7c', hem: 0x391639, tooth: 0xe9c46a, draw: 'dots' }, { base: '#5c7f4e', ink: '#6e9460', hem: 0x3a5532, tooth: 0x2d3830, draw: 'ripstop' },
  { base: '#d5dbe4', ink: '#b9c2cf', hem: 0x8792a4, tooth: 0xff7a3d, draw: 'quilt' }];

class Art {
  constructor(scene) { this.s = scene; }
  tex(key, w, h, f) { if (this.s.textures.exists(key)) return; const t = this.s.textures.createCanvas(key, w, h), c = t.getContext(); c.lineCap = c.lineJoin = 'round'; f(c, w, h); t.refresh(); }
  static stroke(c, col, w, pts) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
  static blob(c, col, x, y, rx, ry, r) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry || rx, r || 0, 0, 7); c.fill(); }
  static patterns = {
    twill(c, ink) { for (let i = -128; i < 256; i += 16) Art.stroke(c, ink, 4, [[i, 128], [i + 128, 0]]); },
    moons(c, ink, base) { [[34, 34], [98, 98]].forEach(([x, y]) => { Art.blob(c, ink, x, y, 13); Art.blob(c, base, x + 6, y - 4, 11); }); [[98, 30], [30, 98]].forEach(([x, y]) => Art.blob(c, ink, x, y, 3)); },
    knit(c, ink) { for (let y = -32; y < 160; y += 16) for (let x = 0; x < 128; x += 32) { Art.stroke(c, ink, 7, [[x + 3, y], [x + 16, y + 13], [x + 29, y]]); } },
    check(c, ink) { c.fillStyle = ink; c.globalAlpha = 0.5; c.fillRect(0, 0, 64, 128); c.fillRect(0, 0, 128, 64); c.globalAlpha = 1; },
    dots(c, ink) { [[32, 32], [96, 96]].forEach(([x, y]) => Art.blob(c, ink, x, y, 15)); },
    ripstop(c, ink) { for (let i = 0; i < 128; i += 32) { Art.stroke(c, ink, 3, [[i, 0], [i, 128]]); Art.stroke(c, ink, 3, [[0, i], [128, i]]); } },
    quilt(c, ink) { c.setLineDash([9, 7]); Art.stroke(c, ink, 4, [[0, 0], [128, 128]]); Art.stroke(c, ink, 4, [[128, 0], [0, 128]]); c.setLineDash([]); },
  };
  static charm(c, k, col, x, y, s) { // fermuar ucu şekilleri
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col; c.strokeStyle = 'rgba(40,20,40,.55)'; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath();
    const star = (n, a, b) => { for (let i = 0; i < n * 2; i++) { const r = i % 2 ? b : a, t = Math.PI * i / n - Math.PI / 2; c.lineTo(Math.cos(t) * r, Math.sin(t) * r); } c.closePath(); };
    ({
      ring() { c.arc(0, 0, 21, 0, 7); c.moveTo(11, 0); c.arc(0, 0, 11, 0, 7, true); }, heart() { c.moveTo(0, 20); c.bezierCurveTo(-34, -4, -18, -28, 0, -11); c.bezierCurveTo(18, -28, 34, -4, 0, 20); }, star() { star(5, 24, 11); },
      bone() { c.moveTo(-6, -10); c.arc(-9, -17, 8, 1, 5.6); c.arc(9, -17, 8, 3.8, 8.2); c.lineTo(6, 10); c.arc(9, 17, 8, -2, 2.6); c.arc(-9, 17, 8, 0.6, 5.2); c.closePath(); },
      fish() { c.ellipse(0, -5, 13, 18, 0, 0, 7); c.moveTo(0, 8); c.lineTo(-13, 25); c.lineTo(13, 25); c.closePath(); }, moon() { c.arc(0, 0, 22, 0.6, 5.2); c.arc(9, -3, 17, 4.6, 1.1, true); c.closePath(); },
      clover() { [[0, -11], [11, 1], [0, 13], [-11, 1]].forEach(p => { c.moveTo(p[0] + 11, p[1]); c.arc(p[0], p[1], 11, 0, 7); }); }, bolt() { [[4, -26], [-14, 4], [-2, 4], [-6, 26], [14, -6], [2, -6]].forEach(p => c.lineTo(p[0], p[1])); c.closePath(); },
      crown() { [[-22, 16], [-24, -14], [-10, 0], [0, -20], [10, 0], [24, -14], [22, 16]].forEach(p => c.lineTo(p[0], p[1])); c.closePath(); }, rocket() { c.moveTo(0, -27); c.quadraticCurveTo(16, -8, 10, 14); c.lineTo(17, 25); c.lineTo(-17, 25); c.lineTo(-10, 14); c.quadraticCurveTo(-16, -8, 0, -27); },
    })[k](); c.stroke(); c.fill(k === 'ring' ? 'evenodd' : 'nonzero'); if (k === 'rocket') Art.blob(c, '#bfe6ff', 0, -4, 5); if (k === 'fish') Art.blob(c, '#222', 5, -12, 2.4); c.restore();
  }
  static body(c, col, x, y, s) { // sürgü gövdesi ve yüzü
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(3, 8, 44, 50, 0, 0, 7); c.fill();
    c.beginPath(); c.moveTo(-42, -40); c.quadraticCurveTo(0, -58, 42, -40); c.quadraticCurveTo(46, 14, 22, 46); c.quadraticCurveTo(0, 56, -22, 46); c.quadraticCurveTo(-46, 14, -42, -40); c.fillStyle = col; c.fill(); c.lineWidth = 5; c.strokeStyle = 'rgba(30,20,40,.6)'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-14, -36, 20, 7, -0.15, 0, 7); c.fill(); c.restore();
  }
  build() {
    FABRICS.forEach((f, i) => this.tex('fab' + i, 128, 128, c => { c.fillStyle = f.base; c.fillRect(0, 0, 128, 128); Art.patterns[f.draw](c, f.ink, f.base); }));
    this.tex('tooth', 44, 18, c => { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(2, 5, 34, 11); c.fillStyle = '#fff'; c.fillRect(0, 2, 28, 11); Art.blob(c, '#fff', 30, 7.5, 9, 7); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, 10, 32, 3); });
    this.tex('eye', 30, 30, c => { Art.blob(c, '#fff', 15, 15, 13); }); this.tex('pupil', 14, 14, c => { Art.blob(c, '#241a33', 7, 7, 6.5); Art.blob(c, '#fff', 9, 5, 2); });
    PULLS.forEach((p, i) => { this.tex('body' + i, 110, 120, c => Art.body(c, p[1], 55, 60, 1)); this.tex('tab' + i, 60, 110, c => { Art.stroke(c, 'rgba(30,20,40,.6)', 15, [[30, 10], [30, 50]]); Art.stroke(c, p[1], 9, [[30, 10], [30, 50]]); Art.charm(c, p[0], p[2], 30, 74, 1.1); }); });
    const glow = (k, a, b) => this.tex(k, 96, 96, c => { const g = c.createRadialGradient(48, 48, 2, 48, 48, 46); g.addColorStop(0, a); g.addColorStop(0.25, b); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 96, 96); });
    glow('fly', '#fffef0', 'rgba(255,226,110,.75)'); glow('goldfly', '#ffffff', 'rgba(255,140,60,.9)');
    this.tex('dot', 16, 16, c => Art.blob(c, '#fff', 8, 8, 7));
    this.tex('fluff', 20, 20, c => Art.stroke(c, '#fff', 3, [[3, 14], [8, 5], [13, 14], [17, 6]]));
    [['#f0a04b', '#d67f2c'], ['#5d5f73', '#45475a'], ['#f7efe3', '#d9cbb6']].forEach(([a, b], i) => this.tex('paw' + i, 760, 130, c => { // pati sağa bakar
      c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.roundRect(-40, 34, 780, 78, 39); c.fill(); c.fillStyle = a; c.beginPath(); c.roundRect(-40, 24, 730, 78, 39); c.fill(); Art.blob(c, a, 688, 63, 64, 56);
      for (let x = 30; x < 600; x += 74) Art.stroke(c, b, 15, [[x, 32], [x + 14, 56]]); Art.blob(c, '#f58b9b', 676, 64, 22, 26); [[714, 30], [734, 54], [734, 78], [714, 100]].forEach(p => Art.blob(c, '#f58b9b', p[0], p[1], 11, 10)); }));
    [['#e2435a', '#b02a40'], ['#3fa7a0', '#2a7a75'], ['#f2b63c', '#c98d1d']].forEach(([a, b], i) => this.tex('btn' + i, 120, 124, c => { Art.blob(c, 'rgba(0,0,0,.25)', 62, 68, 54); Art.blob(c, b, 60, 60, 56); Art.blob(c, a, 60, 58, 52); c.lineWidth = 5; c.strokeStyle = b; c.beginPath(); c.arc(60, 58, 38, 0, 7); c.stroke(); [[46, 44], [74, 44], [46, 72], [74, 72]].forEach(p => Art.blob(c, '#2a1a26', p[0], p[1], 7)); }));
    this.tex('needle', 170, 34, c => { Art.stroke(c, 'rgba(0,0,0,.25)', 12, [[12, 22], [140, 22]]); c.fillStyle = '#dfe5ee'; c.beginPath(); c.moveTo(168, 15); c.lineTo(120, 6); c.lineTo(14, 5); c.arc(14, 15, 10, -1.57, 1.57, true); c.lineTo(120, 24); c.closePath(); c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#6d7789'; c.stroke(); Art.stroke(c, '#3b4253', 5, [[14, 15], [32, 15]]); });
    this.tex('blade', 120, 340, c => { // tek makas ağzı, ucu yukarıda, mili (60,220)
      c.fillStyle = '#dbe2ec'; c.beginPath(); c.moveTo(56, 4); c.quadraticCurveTo(92, 110, 78, 226); c.lineTo(44, 226); c.closePath(); c.fill(); c.lineWidth = 5; c.strokeStyle = '#5a6375'; c.stroke(); Art.stroke(c, '#fff', 4, [[62, 40], [74, 180]]);
      c.lineWidth = 20; c.strokeStyle = '#e2435a'; c.beginPath(); c.ellipse(66, 284, 32, 42, 0, 0, 7); c.stroke(); Art.blob(c, '#8a93a5', 60, 216, 11); });
    this.tex('vig', 64, 64, c => { const g = c.createLinearGradient(0, 64, 0, 0); g.addColorStop(0, 'rgba(226,40,60,.85)'); g.addColorStop(1, 'rgba(226,40,60,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  }
}
