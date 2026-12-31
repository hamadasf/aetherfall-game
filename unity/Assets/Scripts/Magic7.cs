using UnityEngine;
/// What the towers throw, and the green light of rest.
public partial class Fx {
  static readonly Color Leafy = new Color(.2f, 1, .3f);
  // ---------------------------------------------------------------- the tower
  /// the shot of a tower: a lance of crystal, two lights that wind round it, hoops left hanging in the air, and a hard blow at the end
  public void Siege(Vector3 at, Vector3 to, System.Func<Vector3> pos, System.Func<bool> over, Color c, float s) {
    if (Far(at) && Far(to)) return; Mirrors(); Vector3 f = (to - at).normalized; Color w = Color.Lerp(c, Color.white, .55f); Gate(at + f * .5f, f, 2.3f * s, c, .32f); Spark(at, 2.4f * s, c); Light(at, 8, c, 2.4f, .3f); for (int i = 0; i < 12; i++) Emit(spark, at, (f * 1.5f + Random.insideUnitSphere * .8f) * Random.Range(5, 12), .2f, Random.Range(.18f, .34f), i % 3 == 0 ? Color.white : c);
    var o = Take("splint", splintM, A.gem); var tail = Trail(A.glow, 1.25f * s, .24f); var tl = (TrailRenderer)tail.r; tl.startColor = c; tl.endColor = A_(c, 0); tail.t.position = at; tl.Clear(); var tw = new O[2]; for (int i = 0; i < 2; i++) { tw[i] = Trail(A.glow, .22f, .26f); var q = (TrailRenderer)tw[i].r; q.startColor = w; q.endColor = A_(c, 0); tw[i].t.position = at; q.Clear(); }
    float t = 0, em = 0, hoop = .05f; Vector3 was = at;
    While(dt => {
      if (over()) return false; t += dt; Vector3 p = pos(); if ((p - was).sqrMagnitude > 1e-5f) f = (p - was).normalized; was = p; var R = Quaternion.LookRotation(f) * Quaternion.Euler(0, 0, t * 900); o.t.SetPositionAndRotation(p, R); o.t.localScale = new Vector3(2.6f, 2.6f, 2.7f) * s * Pop(t * 10); Solid(o, Color.Lerp(c, Color.white, .1f), Color.Lerp(c, Color.white, .5f)); tail.t.position = p - f * .3f; for (int i = 0; i < 2; i++) tw[i].t.position = p + R * new Vector3(i == 0 ? .42f : -.42f, 0, 0) * s;
      if (dt <= 0) return true; Emit(glow, p, Vector3.zero, 3 * s, .05f, c); Emit(glow, p, Vector3.zero, .8f * s, .05f, Color.white); Light(p, 5, c, 1.3f, .1f); em += dt; while (em > .018f) { em -= .018f; Emit(ember, p + Random.insideUnitSphere * .3f, Random.insideUnitSphere - f * 2, .16f, .4f, Random.value < .4f ? w : c); } if (t > hoop) { hoop += .085f; Gate(p, f, 1.15f * s, c, .26f); } return true;
    }, () => { Give("splint", o); After(.28f, () => { Give("trail", tail); foreach (var q in tw) Give("trail", q); }); });
  }
  /// where it lands
  public void Smite(Vector3 p, Vector3 foot, Vector3 f, Color c, float s) {
    if (Far(p)) return; Struck(p, 2.5f * s, c, Color.white); Shatter(p, f * .7f, c, 9, .95f * s); Sphere(p, 1.5f * s, c, .26f); Spark(p, 2.2f * s, c); Light(p, 7, c, 2.2f, .3f); Ring(foot, 1.9f * s, c); After(.06f, () => Ring(foot, 1.2f * s, Color.Lerp(c, Color.white, .5f))); Scorch(foot, 1.15f * s, c, 1.5f); for (int i = 0; i < 14; i++) Emit(spark, p, (f * .7f + Rnd(1.2f)) * Random.Range(4, 10), .18f, Random.Range(.2f, .42f), i % 3 == 0 ? Color.white : c); Dust(foot, .7f, 3);
  }
  /// the thread of light from the crystal to the hero it has chosen
  public void Sight(Tower w, Unit u, Vector3 from, Color c) {
    if (Far(w.P)) return; var o = Take("line", quad, A.ray); float t = 0;
    While(dt => { if (!w || w.Dead || !u || u.Dead || w.Mark != u) return false; t += dt; Vector3 b = u.P + Vector3.up * 1.2f, d = b - from; float l = d.magnitude; d /= l; var cam = Camera.main ? Camera.main.transform : null; Vector3 n = cam ? Vector3.Cross(Vector3.Cross(d, -cam.forward), d).normalized : Vector3.up; o.t.SetPositionAndRotation((from + b) * .5f, Quaternion.LookRotation(d, n)); o.t.localScale = new Vector3(.1f, 1, l * .5f); Paint(o, A_(c, Mathf.Clamp01(t * 6) * (.42f + .16f * Mathf.Sin(t * 13)))); return true; }, () => Give("line", o));
  }
  // ---------------------------------------------------------------- rest
  /// one green cross that rises and fades
  public void Plus(Vector3 p, float s) => Emit(plus, p, Vector3.up * Random.Range(1, 1.9f), s, Random.Range(.8f, 1.25f), Leafy, 0);
  public void Heals(Vector3 at, float r) { for (int i = 0; i < 6; i++) { Vector3 q = Random.insideUnitSphere * .85f * r; q.y = Random.Range(.4f, 1.9f); Plus(at + q, Random.Range(.4f, .75f)); } for (int i = 0; i < 9; i++) { Vector3 q = Random.insideUnitSphere * .9f; q.y = Random.Range(.2f, 1.6f); Emit(ember, at + q, Vector3.up * 1.6f, .2f, .8f, Leafy); } Pool(at, 2.2f * r, Leafy, .5f); }
  /// while he rests: two lights climb round him, a green ring turns under his feet, crosses rise
  public void Regen(Hero h) {
    if (Far(h.P)) return; Ring(h.P, 2.4f, Leafy); Light(h.P + Vector3.up, 6, Leafy, 1.4f, .5f); var rn = Take("holdR", quad, A.rune); var tw = new O[2]; for (int i = 0; i < 2; i++) { tw[i] = Trail(A.glow, .26f, .45f); var q = (TrailRenderer)tw[i].r; q.startColor = i == 0 ? Leafy : Color.Lerp(Leafy, Color.white, .5f); q.endColor = A_(Leafy, 0); tw[i].t.position = h.P; q.Clear(); } float t = 0, em = 0;
    While(dt => {
      if (!h || h.Dead || !h.Resting) return false; t += dt; Vector3 p = h.P; bool see = !h.Hidden(Game.I.me.team); float a = Mathf.Clamp01(t * 4) * (see ? 1 : 0); rn.t.SetPositionAndRotation(p + Vector3.up * .12f, Quaternion.Euler(0, t * 70, 0)); rn.t.localScale = Vector3.one * (1.35f + .08f * Mathf.Sin(t * 5)) * Pop(t * 4); Paint(rn, A_(Leafy, .8f * a));
      for (int i = 0; i < 2; i++) { float q = t * 5.5f + i * Mathf.PI, y = Mathf.Repeat(t * .85f, 1); var r = (TrailRenderer)tw[i].r; r.emitting = see && y > .04f && y < .96f; tw[i].t.position = p + new Vector3(Mathf.Cos(q), 0, Mathf.Sin(q)) * (.95f - .35f * y) + Vector3.up * (.1f + 2.3f * y); }
      if (dt > 0 && see) { em += dt; while (em > .085f) { em -= .085f; float q = Random.value * 6.283f, d = Random.Range(.35f, 1); Plus(p + new Vector3(Mathf.Cos(q) * d, Random.Range(.15f, 1.5f), Mathf.Sin(q) * d), Random.Range(.32f, .7f)); if (Random.value < .5f) Emit(ember, p + new Vector3(Mathf.Sin(q) * d, .2f, Mathf.Cos(q) * d), Vector3.up * 1.6f, .13f, .8f, Leafy); } } return true;
    }, () => { Give("holdR", rn); foreach (var q in tw) ((TrailRenderer)q.r).emitting = true; After(.5f, () => { foreach (var q in tw) Give("trail", q); }); });
  }
  // ---------------------------------------------------------------- the mirror that waits
  /// it stands where he left it for as long as he may come back
  public void Door(Hero h, Vector3 p, Vector3 f, Color c) {
    if (Far(p)) return; Mirrors(); var g = Take("pane", paneM, A.gem); var fr = Take("frame", frameM, A.gem); var rn = Take("holdR", quad, A.rune); float t = 0, em = 0; Vector3 at = p; var q = Quaternion.LookRotation(new Vector3(f.x * .45f, 0, -1).normalized); /* he must see its face, whichever way he went */ Ring(p, 2.1f, c); Light(p + Vector3.up, 6, c, 2, .4f); Spark(p + Vector3.up * 1.4f, 2.2f, c);
    While(dt => {
      if (!h || h.DoorT <= 0 || h.DoorAt != at) return false; t += dt; float left = h.DoorT, low = left < 1.2f ? .5f + .5f * Mathf.Sin(t * 26) : 0, s = 1.18f * Pop(t * 6); Mirror(g, fr, p + Vector3.up * (1.5f + .06f * Mathf.Sin(t * 2.4f)), q * Quaternion.Euler(0, 9 * Mathf.Sin(t * 1.3f), 0), s, 1, .12f + .14f * Mathf.Sin(t * 5) + .55f * low, c); rn.t.SetPositionAndRotation(p + Vector3.up * .12f, Quaternion.Euler(0, -t * 50, 0)); rn.t.localScale = Vector3.one * 1.15f * Pop(t * 5); Paint(rn, A_(c, .8f));
      if (dt > 0) { em += dt; while (em > .06f) { em -= .06f; Emit(ember, p + new Vector3(Random.Range(-.7f, .7f), Random.Range(.2f, 2.4f), Random.Range(-.3f, .3f)), Vector3.up * .9f, .15f, .7f, Random.value < .3f ? Copper_ : c); } } return true;
    }, () => { Give("pane", g); Give("frame", fr); Give("holdR", rn); Shatter(p + Vector3.up * 1.45f, Vector3.zero, c, 16, 1); Ring(p, 1.8f, c); });
  }
}
