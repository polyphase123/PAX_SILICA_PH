/* Puts the campus, the insides, the ground and the map together. */
(function (root) {
'use strict';
const T = THREE, GR = ['land', 'site', 'pit', 'pit_map', 'map', 'dc', 'well_g', 'floatpv', 'fab1', 'fab2', 'fab3', 'dcb', 'gasb', 'smr1', 'smr2'].concat(Object.keys(DATA.IN).flatMap(k => ['sh_' + k, 'in_' + k]), Array.from({ length: 8 }, (_, i) => 'pack' + (i + 1)), Array.from({ length: 24 }, (_, i) => 'well' + i), Array.from({ length: 10 }, (_, i) => 'bess' + i), Array.from({ length: 10 }, (_, i) => 'sun' + i));
class Scene extends Eng {
  constructor(host, lh, pick) {
    super(host, lh, pick, GR); this.inside = null; this.now = {}; this.p = Object.assign({}, Pax.DEF); Campus.build(this); Insides.build(this); Centers.map(this); this.ready(); for (const l of this.L) if (l.p.y > 0 && !l.m) l.m = 'site'; this.view('site', 1);
  }
  label(eq, x, y, z, t, f, pr) { super.label(eq, x, y, z, t, null, pr); const l = this.L[this.L.length - 1]; l.k = 0; }
  mode(m) { if (this.opt.mode === m && !this.inside) return; this.opt.mode = m; this.inside = null; this.snap = 1; this.refresh(); }
  refresh() { Campus.apply(this, this.p, this.r_ || { racks: 0 }); const m = this.opt.mode; this.G.map.visible = this.G.pit_map.visible = m === 'map'; this.G.dc.visible = m === 'dc'; this.G.well_g.visible = m === 'well'; this.sc.fog.near = m === 'site' ? 1500 : 1e5; this.sc.fog.far = m === 'site' ? 9000 : 2e5; this.cloud.visible = m === 'site'; this.sky.visible = true; if (this.onview) this.onview(); }
  set(p, r) { this.p = p; this.r_ = r; this.refresh(); }
  go(t, r, th, ph, fast) { const k = this.cam.aspect < 0.95 ? 1.45 : this.cam.aspect < 1.25 ? 1.2 : 1; this.goal = { t: new T.Vector3(...t), r: r * k, th, ph }; if (fast) { this.tg.copy(this.goal.t); Object.assign(this.sph, { r: this.goal.r, th, ph }); this.goal = null; } }
  view(n, fast) { const q = Campus.VIEW[n]; if (!q) return; this.mode('site'); if (this.inside) { this.inside = null; this.refresh(); } this.vn = n; this.go(...q, fast || this.snap); this.snap = 0; if (this.onview) this.onview(); }
  look(k) { const q = Insides.VIEW[k]; if (!q) return; if (this.opt.mode !== 'site') this.mode('site'); this.inside = k; this.vn = 'in.' + k; this.refresh(); this.go(...q, this.snap); this.snap = 0; }
  out() { const k = this.inside; this.inside = null; this.refresh(); const q = k && Insides.VIEW[k]; if (q) this.go(q[0], Math.max(150, q[1] * 1.9), q[2], 1.05); }
  ground() { this.mode('well'); this.vn = 'well'; this.go(...Insides.VIEW.well, 1); this.snap = 0; if (this.onview) this.onview(); }
  map() { this.mode('map'); this.vn = 'map'; const a = this.cam.aspect; this.go([0, 0, 0], a < 1 ? 900 : 780, 0, 0.62, 1); this.snap = 0; if (this.onview) this.onview(); }
  focus(eq) { if (eq === 'WELL') return this.ground(); const h = this.hits[eq]; if (!h) return; this.mode('site'); const p = h.position, s = Math.max(h.scale.x, h.scale.z); this.go([p.x, p.y, p.z], Pax.cl(s * 2.1, 60, 900), this.sph.th > 1.4 || this.sph.th < -1.4 ? 0.4 : this.sph.th, 1.08, this.snap); this.snap = 0; }
  update(p, r, day, t, ms, run, yrs) {
    this.adapt(ms); const dt = Math.min(0.1, ms / 1000), m = this.opt.mode; this.t += dt; this.camera(dt); this.light(m === 'site' && !this.inside ? t.h : m === 'dc' ? Math.max(8, Math.min(16, t.h)) : 10.5); if (this.inside) { this.sun.intensity *= 0.62; this.hemi.intensity *= 0.8; } if (m === 'map') Centers.pins(this); this.skyU.t.value += dt; if (m === 'site') { Campus.live(this, p, r, day, t); this.steam(dt); } this.runflows(p, dt * (run ? 1 : 0.4)); if (this.inside) this.dot.visible = false; Insides.update(this, p, r, day, t, dt, yrs); if (this.inside) { this.shT = (this.shT || 0) + ms; if (this.shT > 180) { this.shT = 0; this.r.shadowMap.needsUpdate = true; } }
    if (this.post && m === 'site') this.post.render(this.sc, this.cam); else this.r.render(this.sc, this.cam); this.r.shadowMap.needsUpdate = false; this.tags();
  }
}
root.Scene = Scene;
})(self);
