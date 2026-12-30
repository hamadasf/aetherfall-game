using UnityEngine;
using System.Collections.Generic;
/// One thing in flight: an arrow, a disc, a star, a hook.
public class Missile {
  public Hero by; public Vector3 p, dir, from, side; public Unit to, skip; public float v = 20, left = 10, len = 10, w = .6f, dmg, size = .8f, slow, stun, boom, push = 3, wide, age; public Color c; public bool pierce, back, returning, heroes, block, basic, crit, fall; public int look, sk = -1;
  public System.Action<Unit> on; public System.Action<Hero> friends; public System.Action home; public readonly HashSet<Unit> seen = new HashSet<Unit>(); public Body b;
}
public class Body { public GameObject g; public TrailRenderer t; public MeshRenderer q; public Transform tr; }
/// Everything in flight, the zones on the ground, and the chain of the hook.
public class Shots : MonoBehaviour {
  VAssets A; readonly List<Missile> live = new List<Missile>(); readonly Stack<Body> free = new Stack<Body>(); class Zn { public Hero h; public Vector3 p; public float r, left, every, t; public System.Action f; public int look, sk; } readonly List<Zn> zones = new List<Zn>(); class Moon { public Hero h; public int n; public float left, r, dmg, a, cd; } readonly List<Moon> moons = new List<Moon>(); class Hk { public Hero h; public Vector3 dir, tip; public float len, w, dmg, out_; public int st; public Unit u; public LineRenderer l; public GameObject g; } readonly List<Hk> hooks = new List<Hk>(); class Lb { public Vector3 a, b; public float t, s; public System.Action f; public Color c; public Body o; } readonly List<Lb> lobs = new List<Lb>();
  static readonly int T = Shader.PropertyToID("_Tint"); MaterialPropertyBlock mb; bool sim;
  public void Init(VAssets a) { A = a; mb = new MaterialPropertyBlock(); sim = Game.I.sim; }
  Body Get(Color c, float size, int look) {
    if (sim) return null; Body b; if (free.Count > 0) b = free.Pop(); else { b = new Body { g = new GameObject("shot") }; b.tr = b.g.transform; b.tr.SetParent(transform); b.t = b.g.AddComponent<TrailRenderer>(); b.t.sharedMaterial = A.glow; b.t.time = .2f; b.t.minVertexDistance = .15f; b.t.numCapVertices = 0; b.t.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; b.t.alignment = LineAlignment.View; b.t.textureMode = LineTextureMode.Stretch; var q = new GameObject("q"); q.transform.SetParent(b.tr, false); q.AddComponent<MeshFilter>().sharedMesh = Game.I.fx.Quad; b.q = q.AddComponent<MeshRenderer>(); b.q.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; b.q.receiveShadows = false; }
    b.t.emitting = false; b.t.Clear(); b.g.SetActive(true); b.t.widthCurve = new AnimationCurve(new Keyframe(0, .9f * size), new Keyframe(1, 0)); b.t.startColor = c; b.t.endColor = new Color(c.r, c.g, c.b, 0); b.q.enabled = look > 0; if (look > 0) { b.q.sharedMaterial = look == 2 ? A.star : look == 3 ? A.ring : look == 6 ? A.bat : A.rune2; mb.SetColor(T, look == 6 ? Color.white : look == 2 ? Color.Lerp(c, Color.white, .3f) : c * 1.3f); b.q.SetPropertyBlock(mb); b.q.transform.localScale = Vector3.one * size * (look == 2 ? 1.7f : look == 4 ? .35f : look == 5 ? .6f : .85f); } return b;
  }
  void Drop(Body b) { if (b == null) return; b.g.SetActive(false); free.Push(b); }
  public void Add(Missile m) { m.from = m.p; m.side = new Vector3(m.dir.z, 0, -m.dir.x); m.len = m.left; m.b = Get(m.c, m.size, m.look); if (m.b != null) { m.b.tr.position = m.p; m.b.t.Clear(); m.b.t.emitting = true; } live.Add(m); }
  public void Zone(Hero h, Vector3 p, float r, float time, float every, System.Action f, int look) => zones.Add(new Zn { h = h, p = p, r = r, left = time, every = every, f = f, look = look, sk = h.now });
  public void Orbit(Hero h, int n, float time, float r, float dmg) { moons.RemoveAll(m => m.h == h); moons.Add(new Moon { h = h, n = n, left = time, r = r, dmg = dmg }); }
  public void Lob(Vector3 a, Vector3 b, float time, Color c, int look, System.Action f) { var o = Get(c, 1, look); if (o != null) { o.tr.position = a; o.t.Clear(); o.t.emitting = true; } lobs.Add(new Lb { a = a, b = b, s = time, c = c, f = f, o = o }); }
  public void Hook(Hero h, Vector3 dir, float len, float w, float dmg) {
    var k = new Hk { h = h, dir = dir, tip = h.P + Vector3.up * 1.2f, len = len, w = w, dmg = dmg }; if (!sim) { var g = new GameObject("chain"); k.l = g.AddComponent<LineRenderer>(); k.l.sharedMaterial = A.chain; k.l.textureMode = LineTextureMode.Tile; k.l.widthMultiplier = .3f; k.l.positionCount = 2; k.l.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; k.l.startColor = k.l.endColor = Color.white; k.g = h.Weapon(true); } hooks.Add(k);
  }
  public void Clear() { foreach (var m in live) Drop(m.b); live.Clear(); zones.Clear(); moons.Clear(); }
  void Strike(Missile m, Unit u) {
    int n0 = m.by.now; m.by.now = m.basic ? -1 : m.sk; m.seen.Add(u); float d = m.dmg * (m.returning ? .8f : 1); if (m.dmg > 0) { if (m.basic) m.by.Blow(u, d, m.crit, m.push); else m.by.Hurt(u, d, m.push, false, m.p - m.dir); } if (m.slow > 0 && m.boom <= 0) u.Slow(m.slow, 2); if (m.stun > 0) u.Stun(m.stun); m.on?.Invoke(u); m.by.now = n0;
  }
  void End(Missile m, Unit u) { if (m.boom > 0) { m.by.now = m.basic ? -1 : m.sk; Vector3 o = m.p; o.y = 0; Game.I.fx.Boomlet(o, m.c); if (m.boom > 2) Game.I.fx.Ring(o, m.boom, m.c); foreach (var q in m.by.Foes(o, m.boom)) if (q != u && !m.seen.Contains(q)) { m.by.Hurt(q, m.dmg * .75f, m.push, false, o); if (m.slow > 0) q.Slow(m.slow, 2); } else if (q == u && m.slow > 0) q.Slow(m.slow, 2); } }
  void Update() {
    float dt = Time.deltaTime; var G = Game.I; var fx = G.fx; if (dt <= 0) return;
    for (int i = live.Count - 1; i >= 0; i--) {
      var m = live[i]; m.age += dt; float st = m.v * dt; bool gone = false; Unit hit = null;
      if (m.to) { if (m.to.Dead) gone = true; else { Vector3 g = m.to.P + Vector3.up * m.to.height * .5f, d = g - m.p; m.dir = Unit.Flat(d).normalized; if (m.wide != 0) { d += m.side * m.wide * Mathf.Max(0, .5f - m.age) * 3; } if (d.magnitude <= st + m.to.radius * .6f) { hit = m.to; gone = true; m.p = g; } else m.p += d.normalized * st; if (!gone && m.block) foreach (var h in G.heroes) if (h != m.to && h.team != m.by.team && !h.Dead && Unit.Flat(h.P - m.p).magnitude < h.radius + m.w) { hit = h; gone = true; break; } } if (m.age > 4) gone = true; }
      else {
        if (m.returning) { Vector3 d = m.by.P + Vector3.up * 1.1f - m.p; if (d.magnitude < st + .5f || m.by.Dead) { gone = true; if (!m.by.Dead) m.home?.Invoke(); } else { m.dir = Unit.Flat(d).normalized; m.p += d.normalized * st; } }
        else { m.p += m.dir * st; if (m.wide != 0) m.p += m.side * m.wide * Mathf.Cos(Mathf.Clamp01(1 - m.left / m.len) * Mathf.PI) * dt * 1.6f; m.left -= st; if (m.fall) { } if (m.left <= 0) { if (m.back) { m.returning = true; m.seen.Clear(); } else gone = true; } }
        if (!gone || m.left <= 0) foreach (var u in Unit.All.ToArray()) { if (u == m.skip || u.Dead || u.isTower || m.seen.Contains(u) || m.heroes && !u.isHero) continue; float a = Unit.Flat(u.P - m.p).magnitude; if (u.team == m.by.team) { if (m.friends != null && u is Hero q && u != m.by && a < u.radius + m.w + .3f) { m.seen.Add(u); m.friends(q); } continue; } if (a > u.radius + m.w) continue; if (m.pierce) Strike(m, u); else { hit = u; gone = true; break; } }
      }
      if (hit) Strike(m, hit); if (m.b != null) { m.b.tr.position = m.p; if (m.look == 6) { m.b.q.transform.rotation = Quaternion.LookRotation(m.dir.sqrMagnitude > .01f ? m.dir : Vector3.forward); m.b.q.transform.localScale = new Vector3(m.size * (.55f + .22f * Mathf.Sin(m.age * 26)), 1, m.size * .5f); fx.Tail(m.p - m.dir * m.size * .2f, m.c, m.size * .5f); } else if (m.look > 0) m.b.q.transform.localRotation = Quaternion.Euler(m.look == 4 ? 60 : 0, m.age * (m.look == 2 ? 120 : 900), 0); if (G.Near(m.p) < 20) { if (m.look != 6) fx.Bolt(m.p, m.c, m.size * .75f); else if (Random.value < .4f) fx.Ember(m.p, m.c); if (m.look == 3) fx.Petals(m.p, m.w, m.c, 1); } }
      if (gone) { if (hit || m.boom > 0 && m.left <= 0) End(m, hit); Drop(m.b); live.RemoveAt(i); }
    }
    for (int i = zones.Count - 1; i >= 0; i--) { var z = zones[i]; z.left -= dt; z.t -= dt; if (z.t <= 0) { z.t = z.every; z.h.now = z.sk; z.f(); } if (!sim && G.Near(z.p) < 24) { fx.Zone(z.p, z.r, z.h.tint, z.look, dt); } if (z.left <= 0) zones.RemoveAt(i); }
    for (int i = moons.Count - 1; i >= 0; i--) { var o = moons[i]; o.left -= dt; o.a += dt * 3.4f; o.cd -= dt; for (int k = 0; k < o.n; k++) { float a = o.a + k * Mathf.PI * 2 / 5; Vector3 p = o.h.P + new Vector3(Mathf.Cos(a) * 1.5f, 1.2f + Mathf.Sin(a * 2) * .2f, Mathf.Sin(a) * 1.5f); if (!sim && G.Near(p) < 20) { Color c = Color.HSVToRGB(Mathf.Repeat(.75f + k * .17f, 1), .55f, 1); fx.Bolt(p, c, .55f); fx.Tail(p, c, .5f); } } if (o.cd <= 0 && o.n > 0) { Unit b = null; float bd = 1e9f; foreach (var u in o.h.Foes(o.h.P, o.r)) { float m = Unit.Flat(u.P - o.h.P).magnitude - (u.isHero ? 5 : 0); if (m < bd) { bd = m; b = u; } } if (b) { o.cd = .22f; o.n--; o.h.Fire(b.P - o.h.P, 20, .5f, o.dmg, m => { m.to = b; m.v = 17; m.size = .8f; }); } } if (o.left <= 0 || o.n <= 0 || o.h.Dead) moons.RemoveAt(i); }
    for (int i = lobs.Count - 1; i >= 0; i--) { var l = lobs[i]; l.t += dt / l.s; float k = Mathf.Min(1, l.t); if (l.o != null) l.o.tr.position = Vector3.Lerp(l.a, l.b, k) + Vector3.up * (1.6f * (1 - k) + Mathf.Sin(k * Mathf.PI) * 2.6f); if (k >= 1) { Drop(l.o); lobs.RemoveAt(i); l.f(); } }
    for (int i = hooks.Count - 1; i >= 0; i--) {
      var k = hooks[i]; float s = 27 * dt; bool done = k.h.Dead || G.over >= 0; Vector3 hand = k.h.Hand;
      if (!done && k.st == 0) { k.tip += k.dir * s; k.out_ += s; foreach (var u in Unit.All) if (u.team != k.h.team && !u.Dead && !u.isTower && Unit.Flat(u.P - k.tip).magnitude < u.radius + k.w) { k.u = u; break; } if (k.u) { k.st = 1; k.h.Hurt(k.u, k.dmg, 0); k.u.Stun(.75f, true); Vector3 to = World.Out(k.h.P + k.dir * (k.h.radius + k.u.radius + .3f), k.u.radius); float m = Unit.Flat(k.u.P - to).magnitude; if (!(k.u is Beast bb && bb.Boss)) k.u.Drag(to, Mathf.Max(.12f, m / 22), .3f); k.h.Shk(.3f, -k.dir); Snd.Play("clang0", .9f, k.u.P); fx.Splash(k.u.P, 1.6f, k.h.tint); } else if (k.out_ > k.len) k.st = 1; }
      else if (!done) { Vector3 d = hand - k.tip; if (k.u && !k.u.Dead && Unit.Flat(k.u.P - k.tip).magnitude < 6) k.tip = Vector3.MoveTowards(k.tip, k.u.P + Vector3.up * 1.1f, 60 * dt); else k.u = null; if (k.u ? !k.u.Dragged : d.magnitude < s * 1.6f) done = true; else if (!k.u) k.tip += d.normalized * s * 1.5f; }
      if (k.l) { k.l.SetPosition(0, hand); k.l.SetPosition(1, k.tip); if (k.g) k.g.transform.SetPositionAndRotation(k.tip, Quaternion.LookRotation(k.dir) * Quaternion.Euler(0, 0, Time.time * 200)); if (k.st == 0 && Random.value < dt * 40) fx.Ember(k.tip, k.h.tint); }
      if (done) { if (k.l) Destroy(k.l.gameObject); if (k.g) { Destroy(k.g); k.h.Weapon(false); } hooks.RemoveAt(i); }
    }
  }
}
