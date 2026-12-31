using UnityEngine;
using System.Collections.Generic;
/// A long open coat and long loose hair, each on its own chains of bones: they have weight, drag in the air, stay off the legs and the back, and settle late.
[DefaultExecutionOrder(22)] public class Coat : MonoBehaviour {
  class Chain { public Transform an; public Transform[] t; public Vector3[] rest, p, q, tar, a0, a1; public Quaternion[] rr; public float[] len; public bool hair; } readonly List<Chain> cs = new List<Chain>(); struct Cap { public Transform a, b; public float r; } Cap[] legs, back; float S, acc, seed, turn; Vector3 last; bool ok; float[,] gap;
  public static bool Has(Transform root) { foreach (var t in root.GetComponentsInChildren<Transform>()) if (t.name == "vc00") return true; return false; }
  public static void Wear(GameObject o, Transform root) { if (Has(root)) o.AddComponent<Coat>().Init(root); }
  void Init(Transform root) {
    var d = new Dictionary<string, Transform>(); foreach (var t in root.GetComponentsInChildren<Transform>()) d[t.name] = t; S = root.lossyScale.x; seed = Random.value * 40;
    foreach (var (k, n, an) in new[] { ("vc", 5, "hips"), ("vh", 3, "head") }) for (int c = 0; c < n; c++) { var l = new List<Transform>(); while (d.TryGetValue($"{k}{c}{l.Count}", out var t)) l.Add(t); int m = l.Count; if (m < 2) continue; var h = new Chain { an = d[an], t = l.ToArray(), hair = k == "vh", rest = new Vector3[m], p = new Vector3[m], q = new Vector3[m], tar = new Vector3[m], a0 = new Vector3[m], a1 = new Vector3[m], rr = new Quaternion[m], len = new float[m] }; for (int i = 0; i < m; i++) { h.rest[i] = h.an.InverseTransformPoint(l[i].position); h.rr[i] = Quaternion.Inverse(h.an.rotation) * l[i].rotation; h.p[i] = h.q[i] = h.a0[i] = l[i].position; if (i > 0) h.len[i] = (l[i].position - l[i - 1].position).magnitude; } cs.Add(h); }
    gap = new float[5, 4]; for (int c = 0; c < 4; c++) for (int i = 0; i < 4; i++) gap[c, i] = (cs[c].p[i] - cs[c + 1].p[i]).magnitude;
    legs = new[] { new Cap { a = d["hipL"], b = d["knL"], r = .125f }, new Cap { a = d["hipR"], b = d["knR"], r = .125f }, new Cap { a = d["knL"], b = d["anL"], r = .1f }, new Cap { a = d["knR"], b = d["anR"], r = .1f } }; back = new[] { new Cap { a = d["hips"], b = d["chest"], r = .15f }, new Cap { a = d["chest"], b = d["neck"], r = .155f }, new Cap { a = d["shL"], b = d["elL"], r = .07f }, new Cap { a = d["shR"], b = d["elR"], r = .07f } }; last = transform.position; ok = true;
  }
  void LateUpdate() {
    if (!ok || Game.I && Game.I.sim) return; float dt = Mathf.Min(Time.deltaTime, .05f); Vector3 mv = transform.position - last; last = transform.position; bool jump = mv.magnitude > 2.5f;
    foreach (var c in cs) for (int i = 0; i < c.t.Length; i++) { c.a1[i] = c.an.TransformPoint(c.rest[i]); if (jump) { c.p[i] += mv; c.q[i] += mv; c.a0[i] += mv; } }
    acc += dt; const float h = 1 / 80f; int n = Mathf.Min(4, Mathf.FloorToInt(acc / h)); acc = Mathf.Min(acc - n * h, h); float tm = Time.time + seed;
    for (int s = 1; s <= n; s++) Step(h, s / (float)n, tm + s * h); if (n > 0) foreach (var c in cs) System.Array.Copy(c.a1, c.a0, c.a1.Length);
    foreach (var c in cs) { int m = c.t.Length; c.p[0] = c.a1[0]; Quaternion R = c.an.rotation; for (int i = 0; i < m; i++) { int j = Mathf.Min(i, m - 2); Vector3 r = c.a1[j + 1] - c.a1[j], w = c.p[j + 1] - c.p[j]; if (i == m - 1) c.t[i].SetPositionAndRotation(c.p[i], c.t[i - 1].rotation * Quaternion.Inverse(c.rr[i - 1]) * c.rr[i]); else c.t[i].SetPositionAndRotation(c.p[i], Quaternion.FromToRotation(r, w) * R * c.rr[i]); } }
  }
  static readonly float[] KC = { 1, .17f, .05f, .03f }, KH = { 1, .2f, .075f, .04f, .03f };
  void Step(float h, float f, float tm) {
    int id = 0; foreach (var c in cs) {
      var K = c.hair ? KH : KC; for (int i = 0; i < c.t.Length; i++) {
        Vector3 a = Vector3.Lerp(c.a0[i], c.a1[i], f); c.tar[i] = a; if (i == 0) { c.q[0] = c.p[0]; c.p[0] = a; continue; }
        Vector3 v = Vector3.ClampMagnitude((c.p[i] - c.q[i]) / h, 24); float air = c.hair ? 2.1f : 1.7f; Vector3 wind = new Vector3(Mathf.PerlinNoise(tm * .8f, id * .7f + i * .2f) - .5f, 0, Mathf.PerlinNoise(id * .9f, tm * .9f + i * .3f) - .45f) * 3.2f + Vector3.Cross(Vector3.up, v) * (Mathf.Sin(tm * 11 + id * 1.3f - i * 1.1f) * .55f);
        Vector3 g = new Vector3(0, c.hair ? -8 : -10, 0) - v * air + wind; c.q[i] = c.p[i]; c.p[i] += (v + g * h) * h; c.p[i] = Vector3.Lerp(c.p[i], a, K[i]);
      } id++; }
    for (int it = 0; it < 3; it++) {
      if (it < 2) for (int c = 0; c < 4; c++) for (int i = 1; i < 4; i++) { var A = cs[c]; var B = cs[c + 1]; Vector3 d = B.p[i] - A.p[i]; float m = d.magnitude, r = gap[c, i], w = Mathf.Clamp(m, r * .72f, r * 1.22f); if (m < 1e-4f || w == m) continue; d *= (m - w) / m * .4f; A.p[i] += d; B.p[i] -= d; }
      foreach (var c in cs) {
        foreach (var k in c.hair ? back : legs) { Vector3 a = k.a.position, b = k.b.position - a; float r = k.r * S; for (int i = 1; i < c.t.Length; i++) { float u = Mathf.Clamp01(Vector3.Dot(c.p[i] - a, b) / b.sqrMagnitude); Vector3 d = c.p[i] - a - b * u; float m = d.sqrMagnitude; if (m < r * r) { m = Mathf.Sqrt(m); Vector3 o = (c.tar[i] - a - b * u).normalized; o = m < 1e-4f ? o : (d / m + o * .5f).normalized; c.p[i] = a + b * u + o * r; } } }
        for (int i = 1; i < c.t.Length; i++) { Vector3 d = c.p[i] - c.p[i - 1]; float m = d.magnitude; if (m > 1e-5f) c.p[i] = c.p[i - 1] + d * (c.len[i] / m); if (c.p[i].y < .06f) c.p[i].y = .06f; }
      }
    }
  }
}
