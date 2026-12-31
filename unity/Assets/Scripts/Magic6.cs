using UnityEngine;
using System.Collections.Generic;
/// The mirrors of MARLOW: splinters of glass, a looking-glass he walks through, a prison of diamond mirrors.
public partial class Fx {
  Mesh splintM, paneM, frameM; static readonly Color Copper_ = new Color(.95f, .5f, .22f), Silver = new Color(.86f, .86f, 1.05f), Void_ = new Color(.3f, .1f, .82f);
  void Mirrors() {
    if (paneM) return; var p = new List<Vector3>(); var s = new List<float>(); void Tri(Vector3 a, Vector3 b, Vector3 c, float x) { p.Add(a); p.Add(b); p.Add(c); s.Add(x); s.Add(x * .92f); s.Add(x * .8f); } void Quad(Vector3 a, Vector3 b, Vector3 c, Vector3 d, float x) { Tri(a, b, c, x); Tri(a, c, d, x * .9f); }
    // a long splinter: its point along z
    { Vector3 t = Vector3.forward * .66f, b = Vector3.back * .4f; var r = new[] { new Vector3(.15f, 0, -.04f), new Vector3(.03f, .055f, .02f), new Vector3(-.12f, 0, .05f), new Vector3(-.02f, -.055f, -.03f) }; float[] sh = { .95f, .55f, .8f, .4f }; for (int i = 0; i < 4; i++) { Tri(r[i], r[(i + 1) % 4], t, sh[i]); Tri(r[(i + 1) % 4], r[i], b, sh[3 - i]); } splintM = Facets(p, s); }
    // the pane: a tall diamond in the plane of x and y, cut on both faces; the frame round it
    p.Clear(); s.Clear(); Vector3[] D(float k, float z) => new[] { new Vector3(0, 1 * k, z), new Vector3(.56f * k, 0, z), new Vector3(0, -1.2f * k, z), new Vector3(-.56f * k, 0, z) };
    for (int e = -1; e < 2; e += 2) { var o = D(.9f, .01f * e); var m = D(.5f, .07f * e); float[] sh = { .92f, .5f, .38f, .7f }; for (int i = 0; i < 4; i++) Quad(o[i], o[(i + 1) % 4], m[(i + 1) % 4], m[i], sh[i]); Tri(m[0], m[1], m[3], .78f); Tri(m[2], m[3], m[1], .46f); } paneM = Facets(p, s);
    p.Clear(); s.Clear(); { var a = D(.86f, 0); var b = D(.98f, 0); var c = D(1.1f, 0); Vector3 z = Vector3.forward * .06f; for (int i = 0; i < 4; i++) { int j = (i + 1) % 4; for (int e = -1; e < 2; e += 2) { Quad(a[i], a[j], b[j] + z * e, b[i] + z * e, i % 2 == 0 ? .75f : .5f); Quad(b[i] + z * e, b[j] + z * e, c[j], c[i], i % 2 == 0 ? .5f : .85f); } } void Tip(Vector3 q, Vector3 d, float r, float l) { Vector3 x = Vector3.Cross(d, Vector3.forward).normalized * r, y = Vector3.forward * r; var k = new[] { q + x, q + y, q - x, q - y }; for (int i = 0; i < 4; i++) { Tri(k[i], k[(i + 1) % 4], q + d * l, .5f + .12f * i); Tri(k[(i + 1) % 4], k[i], q - d * r * 1.5f, .45f); } } Tip(c[0], Vector3.up, .075f, .26f); Tip(c[2], Vector3.down, .07f, .3f); Tip(c[1], Vector3.right, .05f, .1f); Tip(c[3], Vector3.left, .05f, .1f); frameM = Facets(p, s); }
  }
  /// a mirror in its frame. crack: 0 whole, 1 white with light
  void Mirror(O g, O f, Vector3 p, Quaternion q, float s, float a, float crack, Color c) { g.t.SetPositionAndRotation(p, q); f.t.SetPositionAndRotation(p, q); g.t.localScale = f.t.localScale = Vector3.one * s; Solid(g, A_(Color.Lerp(Void_, Silver, .04f + .6f * crack), a), Color.Lerp(c * .7f, Color.white, .75f * crack)); Solid(f, A_(Copper_ * .85f, a), new Color(.8f, .5f, .25f)); }
  /// one splinter in flight, with a thread of violet light behind it
  public void Splinter(Missile m, float s, int n, Color c) {
    if (Far(m.p)) return; Mirrors(); var o = Take("splint", splintM, A.gem); var tr = Trail(A.glow, .3f * s + .1f, .2f); var tl = (TrailRenderer)tr.r; Color q = n % 3 == 2 ? Color.Lerp(Copper_, Color.white, .3f) : Ripe(c, 1.25f); tl.startColor = q; tl.endColor = A_(q, 0); tr.t.position = m.p; tl.Clear(); float t = 0, em = 0;
    While(dt => { if (m.gone) return false; t += dt; o.t.SetPositionAndRotation(m.p, Quaternion.LookRotation(m.dir) * Quaternion.Euler(0, 0, n * 47 + t * 760)); o.t.localScale = Vector3.one * s * Pop(t * 9); Solid(o, n % 3 == 1 ? Silver : Color.Lerp(Void_, c, .55f), Color.Lerp(c, Color.white, .6f)); tr.t.position = m.p; if (dt > 0) { Emit(glow, m.p, Vector3.zero, s * 1.3f, .05f, q); em += dt; if (em > .05f) { em = 0; Emit(star, m.p, Random.insideUnitSphere, .22f, .22f, Color.white, 90); } } return true; }, () => { Give("splint", o); After(.2f, () => Give("trail", tr)); });
  }
  /// what a splinter leaves where it struck
  public void Chip(Vector3 p, Vector3 f, Color c) { if (Far(p)) return; Struck(p, 1.1f, c, Color.white); Shatter(p, f, c, 4, .55f); }
  /// the fan opens: a mirror stands before his hand for a moment and breaks
  public void Fan(Vector3 p, Vector3 f, Color c) {
    if (Far(p)) return; Mirrors(); var g = Take("pane", paneM, A.gem); var h = Take("frame", frameM, A.gem); var q = Quaternion.LookRotation(f); Pool(new Vector3(p.x, 0, p.z), 2.6f, c, .5f); Light(p, 5, c, 1.8f, .35f); Spark(p, 1.8f, c);
    Run(.52f, (k, dt) => { Mirror(g, h, p + f * .15f * k, q * Quaternion.Euler(0, 0, 8 * Mathf.Sin(k * 26) * (1 - k)), .95f * Pop(k * 6), Mathf.Clamp01((1 - k) * 5), Mathf.Repeat(k * 8, 1), c); }, () => { Give("pane", g); Give("frame", h); Shatter(p, f * .6f, c, 7, .7f); });
  }
  /// a tall mirror stands where he was, or where he comes out; he goes through and it falls to pieces
  public void Glass(Vector3 p, Vector3 f, bool inward, Color c) {
    if (Far(p)) return; Mirrors(); var g = Take("pane", paneM, A.gem); var h = Take("frame", frameM, A.gem); var q = Quaternion.LookRotation(f); float l = inward ? .62f : .34f; Vector3 up = Vector3.up * 1.45f; Ring(p, 2.1f, c); Pool(p, 3, c, .5f); Light(p + up, 6, c, 2.2f, .4f); Spark(p + up, 2.4f, c);
    Run(l, (k, dt) => { float s = 1.28f * Pop(k * l * 7); Mirror(g, h, p + up, q, s, inward ? 1 : Mathf.Clamp01((1 - k) * 3), inward ? k * k : 1 - k, c); if (dt > 0 && Random.value < dt * 40) Emit(ember, p + up + q * new Vector3(Random.Range(-.6f, .6f), Random.Range(-1.2f, 1.2f), 0), Vector3.up * .8f, .15f, .5f, Random.value < .3f ? Copper_ : c); }, () => { Give("pane", g); Give("frame", h); Shatter(p + up, inward ? Vector3.zero : f, c, inward ? 20 : 9, inward ? 1.15f : .8f); if (inward) { Sphere(p + up, 1.7f, c, .3f); Dust(p, .9f, 3); } });
  }
  /// the great mirror on the way to its mark
  public void Casket(Missile m, float s, Color c) {
    if (Far(m.p)) return; Mirrors(); var g = Take("pane", paneM, A.gem); var h = Take("frame", frameM, A.gem); var tr = Trail(A.glow, 1.3f * s, .3f); var tl = (TrailRenderer)tr.r; tl.startColor = Ripe(c); tl.endColor = A_(c, 0); tr.t.position = m.p; tl.Clear(); float t = 0, em = 0;
    While(dt => { if (m.gone) return false; t += dt; Mirror(g, h, m.p, Quaternion.LookRotation(m.dir) * Quaternion.Euler(0, 0, -20) * Quaternion.Euler(0, t * 900, 0), s * Pop(t * 7), 1, .4f + .4f * Mathf.Sin(t * 40), c); tr.t.position = m.p; if (dt > 0) { Emit(glow, m.p, Vector3.zero, s * 3, .06f, c); em += dt; while (em > .02f) { em -= .02f; Emit(ember, m.p + Random.insideUnitSphere * s * .6f, -m.dir * 3, .2f, .5f, Random.value < .3f ? Copper_ : c); } } return true; }, () => { Give("pane", g); Give("frame", h); After(.3f, () => Give("trail", tr)); });
  }
  /// eight mirrors close round one, turn with him and draw in while a star of light grows under his feet
  public void Prison(Unit u, float l, Color c) {
    if (Far(u.P)) return; Mirrors(); const int N = 8; var g = new O[N]; var h = new O[N]; for (int i = 0; i < N; i++) { g[i] = Take("pane", paneM, A.gem); h[i] = Take("frame", frameM, A.gem); } var st = Take("prisonS", quad, A.sight); var rn = Take("holdR", quad, A.rune); var ht = Take("hitstar", quad, A.star); Vector3 p = u.P; float em = 0, spin = Random.value * 6; bool dead = false; Struck(p + Vector3.up * 1.2f, 2.2f, c, Color.white); Ring(p, 2.4f, c); Light(p + Vector3.up, 7, c, 2, .5f);
    Run(l, (k, dt) => { if (u && !u.Dead) p = u.P; else dead = true; float t = k * l, r = Mathf.Lerp(1.95f, 1.2f, k * k), beat = Mathf.Pow(.5f + .5f * Mathf.Sin(t * (5 + k * 20)), 3), v = dead ? 0 : 1; spin += dt * (.9f + k * 4.5f);
      for (int i = 0; i < N; i++) { float a = spin + i * 6.283f / N, on = Pop((t - i * .035f) * 6); Vector3 d = Round(a); Vector3 q = p + d * (r + (1 - on) * 1.2f) + Vector3.up * (1.22f + .07f * Mathf.Sin(t * 4 + i * 1.7f)); Mirror(g[i], h[i], q, Quaternion.LookRotation(-d) * Quaternion.Euler(6 + k * 10, 0, 0), .82f * Mathf.Max(0, on) * v, 1, Mathf.Max(beat * k, 1 - t * 5), c); }
      rn.t.SetPositionAndRotation(p + Vector3.up * .13f, Quaternion.Euler(0, -spin * 40, 0)); rn.t.localScale = Vector3.one * r * 1.5f * Pop(t * 5); Paint(rn, A_(c, .85f * v)); st.t.SetPositionAndRotation(p + Vector3.up * .15f, Quaternion.Euler(0, spin * 57.3f, 0)); st.t.localScale = Vector3.one * Mathf.Lerp(.5f, 1.7f, k); Paint(st, A_(Color.Lerp(c, Color.white, beat * .6f), v)); ht.t.SetPositionAndRotation(p + Vector3.up * .16f, Quaternion.Euler(0, 45, 0)); ht.t.localScale = Vector3.one * (.5f + 2.2f * k + .5f * beat); Paint(ht, A_(Color.Lerp(c, Color.white, .3f), (.35f + .5f * k) * v));
      if (dead) return; em += dt; while (em > .035f) { em -= .035f; Vector3 d = Round(Random.value * 6.28f); Emit(ember, p + d * r + Vector3.up * Random.Range(.2f, 2), Vector3.up * (.6f + k * 2) - d * (1 + k * 2), .16f, .6f, Random.value < .3f ? Copper_ : c); }
    }, () => { for (int i = 0; i < N; i++) { Give("pane", g[i]); Give("frame", h[i]); } Give("prisonS", st); Give("holdR", rn); Give("hitstar", ht); });
  }
  /// all of them break at once
  public void Burst(Vector3 p, float r, Color c) {
    if (Far(p)) return; Mirrors(); Boom(p, r, c); Sphere(p + Vector3.up, r * 1.25f, c, .4f); Shatter(p + Vector3.up * 1.2f, Vector3.zero, c, 26, 1.5f); Struck(p + Vector3.up * 1.2f, 3.2f, Color.white, c); Beam(p, 1.6f, c); const int N = 8; var g = new O[N]; var h = new O[N]; for (int i = 0; i < N; i++) { g[i] = Take("pane", paneM, A.gem); h[i] = Take("frame", frameM, A.gem); }
    Run(.75f, (k, dt) => { for (int i = 0; i < N; i++) { Vector3 d = Round(i * 6.283f / N + .2f); float e = Out(k); Vector3 q = p + d * (1.2f + e * (r + (i % 3) * .5f)) + Vector3.up * Mathf.Max(.15f, 1.2f + (3.4f + i % 2) * k - 6.5f * k * k); Mirror(g[i], h[i], q, Quaternion.LookRotation(-d) * Quaternion.Euler(k * (380 + i * 30), 0, k * 120 * (i % 2 * 2 - 1)), .72f * (1 - k * .5f), Mathf.Clamp01((1 - k) * 3), 1 - k, c); } }, () => { for (int i = 0; i < N; i++) { Give("pane", g[i]); Give("frame", h[i]); } });
  }
}
