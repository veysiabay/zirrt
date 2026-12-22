// Kalıcı kayıt, görevler, günlük hediye
const PULLS = [ // fermuar uçları: şekil, gövde rengi, uç rengi, fiyat
  ['ring', '#c9ced6', '#e8b84a', 0], ['heart', '#d9a7b0', '#e2435a', 800], ['star', '#b9c4dd', '#ffd34d', 1800], ['bone', '#c8c2b4', '#fff6e0', 3200], ['fish', '#a9cdd0', '#ff8a4c', 5000],
  ['moon', '#8f96c4', '#f6f1c9', 7500], ['clover', '#a9c9a4', '#3fae5a', 11000], ['bolt', '#6f7686', '#ffe14d', 16000], ['crown', '#d8b45a', '#ffcf3a', 24000], ['rocket', '#e6ebf2', '#ff5a3c', 36000]];
const GOALS = { dist: [60, 120, 200, 300, 450, 650, 900], light: [80, 400, 1200, 3000, 7000, 15000], nears: [3, 15, 40, 100, 250], fevers: [1, 5, 15, 40, 100] };

class Store {
  constructor() {
    this.d = { best: 0, lights: 0, own: [0], pull: 0, sound: true, level: {}, prog: {}, day: '', streak: 0, runs: 0 };
    try { Object.assign(this.d, JSON.parse(localStorage.getItem('zirrt') || '{}')); } catch (e) {}
  }
  save() { try { localStorage.setItem('zirrt', JSON.stringify(this.d)); } catch (e) {} }
  add(n) { this.d.lights += n; this.save(); }
  pick(i) { // sahipse takar, değilse satın alır
    const d = this.d; if (!d.own.includes(i)) { if (d.lights < PULLS[i][3]) return false; d.lights -= PULLS[i][3]; d.own.push(i); }
    d.pull = i; this.save(); return true;
  }
  goals() { return Object.keys(GOALS).map(k => { const l = this.d.level[k] || 0, a = GOALS[k], need = l < a.length ? a[l] : Math.round(a[a.length - 1] * Math.pow(1.5, l - a.length + 1)); return { k, need, have: Math.min(need, this.d.prog[k] || 0), prize: 100 * (l + 1) }; }); }
  finish(run) { // tur bitti: rekor, ışık, görevler; dönen: {record, done[]}
    const d = this.d, p = d.prog, record = run.metres > d.best; d.runs++; if (record) d.best = run.metres;
    p.dist = Math.max(p.dist || 0, run.metres); p.light = (p.light || 0) + run.got; p.nears = (p.nears || 0) + run.near; p.fevers = (p.fevers || 0) + run.fevers;
    const done = this.goals().filter(g => g.have >= g.need); done.forEach(g => { d.level[g.k] = (d.level[g.k] || 0) + 1; d.lights += g.prize; });
    d.lights += run.got; this.save(); return { record: record && d.runs > 1, done };
  }
  gift() { // bugün alınmadıysa {day, n}
    const day = new Date().toDateString(); if (this.d.day === day) return null;
    const s = this.d.day === new Date(Date.now() - 864e5).toDateString() ? this.d.streak + 1 : 1; return { day: s, n: 100 * Math.min(s, 7) };
  }
  takeGift(g) { this.d.day = new Date().toDateString(); this.d.streak = g.day; this.add(g.n); }
}
