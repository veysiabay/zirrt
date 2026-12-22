// Menüler ve tur akışı
const $ = s => document.querySelector(s), esc = n => Number(n).toLocaleString(Lang.code);
class App {
  constructor(scene) {
    this.scene = scene; scene.app = this; this.store = new Store(); this.sound = new Sound(this.store); this.ads = Ads.create(this.sound); window.zirrt = this;
    const on = (id, f) => $(id).addEventListener('click', () => { this.sound.wake(); this.sound.click(); f(); });
    on('#play', () => this.start()); on('#again', () => this.leave(() => this.start())); on('#home2', () => this.leave(() => this.home())); on('#home', () => { this.scene.scene.resume(); this.home(); });
    on('#revive', () => this.watch('#revive', () => { this.scene.run.revive(); this.scene.mode = 'play'; this.show('hudbox'); }));
    on('#twice', () => this.watch('#twice', () => { this.store.add(this.res); this.res *= 2; this.sound.buy(); $('#twice').hidden = true; this.count(); }));
    on('#pause', () => this.pause()); on('#resume', () => { this.scene.scene.resume(); this.show('hudbox'); }); on('#shopb', () => this.shop()); on('#goalb', () => this.goals());
    document.querySelectorAll('.back').forEach(b => b.addEventListener('click', () => { this.sound.click(); this.home(); }));
    document.querySelectorAll('.snd').forEach(b => b.addEventListener('click', () => { this.sound.toggle(); this.sound.click(); this.soundIcon(); }));
    on('#take', () => { this.store.takeGift(this.g); this.sound.buy(); $('#gift').hidden = true; this.count(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.pause(); this.sound.quiet(document.hidden); });
    $('#adset').addEventListener('click', () => this.ads.options()); if (this.ads.ready) this.ads.ready.then(() => { $('#adset').hidden = !this.ads.privacy; });
    const C = window.Capacitor; if (C && C.Plugins && C.Plugins.App) C.Plugins.App.addListener('backButton', () => { if (this.view === 'hudbox') this.pause(); else if (this.view === 'menu') C.Plugins.App.exitApp(); else if (this.view === 'over') this.leave(() => this.home()); else { this.scene.scene.resume(); this.home(); } });
    this.soundIcon(); this.home();
  }
  show(v) { this.view = v; document.querySelectorAll('.view').forEach(e => { e.hidden = e.id !== v; }); this.count(); }
  count() { document.querySelectorAll('.coins').forEach(e => { e.textContent = esc(this.store.d.lights); }); $('#best').textContent = esc(this.store.d.best); if (this.res) $('#oL').textContent = '+' + esc(this.res); }
  soundIcon() { document.querySelectorAll('.snd').forEach(b => b.classList.toggle('off', !this.sound.on)); }
  buzz(ms) { if (this.sound.on && navigator.vibrate) navigator.vibrate(ms); }
  home() { this.scene.reset(true); this.show('menu'); this.g = this.store.gift(); $('#gift').hidden = !this.g || !this.store.d.runs; if (this.g) { $('#gday').textContent = Lang.t('gday', this.g.day); $('#gtxt').textContent = Lang.t('gift', this.g.n); } $('#rec').hidden = !this.store.d.best; }
  start() { this.scene.reset(false); this.res = 0; this.show('hudbox'); $('#hint').hidden = this.store.d.runs > 2; this.scene.press(false); }
  pause() { if (this.view !== 'hudbox' || this.scene.mode !== 'play') return; this.scene.press(false); this.scene.scene.pause(); this.show('paused'); }
  hud(r) { // yalnız değişen metni yazar
    const set = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; }; set('#m', String(r.metres)); set('#l', String(r.got)); set('#x', r.combo >= 10 ? '×' + (1 + Math.min(4, Math.floor(r.combo / 10))) : '');
    $('#fill').style.transform = 'scaleX(' + (r.fever ? r.fever / 4 : r.charge / 18) + ')'; $('#bar').classList.toggle('hot', r.fever > 0); if (r.pos > 700) $('#hint').hidden = true;
  }
  over(why) {
    const r = this.scene.run; $('#why').textContent = Lang.t(why); $('#oM').textContent = esc(r.metres); $('#revive').hidden = r.revived || r.metres < 12; this.res = r.got; $('#twice').hidden = r.got < 20; $('#recnew').hidden = r.metres <= this.store.d.best || !this.store.d.runs; $('#dones').textContent = ''; this.busy = false; this.saved = false; this.show('over');
  }
  settle() { // tur kesin bitti: bir kez kaydet
    if (this.saved) return; this.saved = true; const f = this.store.finish(this.scene.run); f.done.forEach(g => { const p = document.createElement('p'); p.textContent = Lang.t('done', g.prize); $('#dones').append(p); }); if (f.done.length) this.sound.buy(); this.count(); return f.done.length;
  }
  async leave(go) { if (this.busy) return; this.busy = true; const n = this.settle(); if (n) await new Promise(r => setTimeout(r, 900)); await this.ads.between(); this.busy = false; go(); }
  async watch(id, win) {
    if (this.busy) return; this.busy = true; const b = $(id).querySelector('span'), old = b.textContent; b.textContent = Lang.t('wait');
    const twice = id === '#twice'; if (twice) { this.settle(); $('#revive').hidden = true; }
    const r = await this.ads.rewarded(); b.textContent = old; this.busy = false;
    if (r === 'none') { $('#toast').textContent = Lang.t('noad'); $('#toast').hidden = false; setTimeout(() => { $('#toast').hidden = true; }, 2200); }
    if (r !== 'no') { this.ads.last = Date.now(); win(); }
  }
  icon(i, el) { const c = document.createElement('canvas'); c.width = 120; c.height = 190; const x = c.getContext('2d'), p = PULLS[i]; Art.body(x, p[1], 60, 64, 1); [44, 76].forEach(e => { Art.blob(x, '#fff', e, 46, 13); Art.blob(x, '#241a33', e, 48, 6.5); }); Art.stroke(x, p[1], 10, [[60, 82], [60, 112]]); Art.charm(x, p[0], p[2], 60, 142, 1.35); el.append(c); }
  shop() {
    const box = $('#pulls'), d = this.store.d; box.textContent = '';
    PULLS.forEach((p, i) => { const own = d.own.includes(i), b = document.createElement('button'); b.className = 'pull' + (d.pull === i ? ' on' : '') + (!own && d.lights < p[3] ? ' poor' : ''); this.icon(i, b); const s = document.createElement('span'); s.textContent = d.pull === i ? Lang.t('used') : own ? Lang.t('use') : esc(p[3]); if (!own) s.className = 'price'; b.append(s);
      b.onclick = () => { if (this.store.pick(i)) { own ? this.sound.click() : this.sound.buy(); this.shop(); } else { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); } }; box.append(b); }); this.show('shop');
  }
  goals() {
    const box = $('#goals'); box.textContent = ''; this.store.goals().forEach(g => { const li = document.createElement('li'), t = document.createElement('b'), m = document.createElement('progress'), s = document.createElement('small'); t.textContent = Lang.t(g.k, esc(g.need)); m.max = g.need; m.value = g.have; s.textContent = esc(g.have) + ' / ' + esc(g.need) + '  ·  +' + esc(g.prize); li.append(t, m, s); box.append(li); }); this.show('goalv');
  }
}
Lang.init();
(document.fonts ? Promise.race([document.fonts.load('800 40px Baloo'), new Promise(r => setTimeout(r, 1500))]) : Promise.resolve()).catch(() => {}).then(() => {
  const game = new Phaser.Game({ type: Phaser.AUTO, parent: 'stage', backgroundColor: '#140d28', banner: false, audio: { noAudio: true }, width: W, height: clamp(Math.round(W * innerHeight / innerWidth), 1080, 1640), scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH }, scene: [GameScene] });
  game.events.once('zirrt-ready', s => new App(s));
});
if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.Capacitor) navigator.serviceWorker.register('sw.js');
