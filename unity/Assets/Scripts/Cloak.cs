using UnityEngine;
/// A real cloth: 7 x 8 points joined by threads. It has weight, catches the air, and slides over the back and the legs.
[DefaultExecutionOrder(20)] public class Cloak : MonoBehaviour {
  const int X = 7, Y = 8, N = X * Y; readonly Transform[] t = new Transform[N]; readonly Vector3[] p = new Vector3[N], q = new Vector3[N], rest = new Vector3[N], pin = new Vector3[N], pin0 = new Vector3[N]; readonly Quaternion[] off = new Quaternion[N];
  struct Thread { public int a, b; public float l, k; } Thread[] th; struct Cap { public Transform a, b; public float r; } Cap[] caps; Transform chest, hips; float S, acc; Vector3 last; bool ok; float seed;
  static int I(int i, int j) => j * X + i;
  public void Init(Transform root) {
    foreach (var c in root.GetComponentsInChildren<Transform>()) { if (c.name.Length == 4 && c.name[0] == 'k' && c.name[2] == '_') t[I(c.name[1] - '0', c.name[3] - '0')] = c; if (c.name == "chest") chest = c; if (c.name == "hips") hips = c; }
    foreach (var c in t) if (!c) return; S = root.lossyScale.x; seed = Random.value * 50;
    for (int i = 0; i < N; i++) { p[i] = q[i] = pin0[i] = t[i].position; rest[i] = chest.InverseTransformPoint(p[i]); } for (int i = 0; i < N; i++) off[i] = Quaternion.Inverse(Frame(i)) * t[i].rotation;
    var L = new System.Collections.Generic.List<Thread>(); void T(int a, int b, float k) => L.Add(new Thread { a = a, b = b, l = Vector3.Distance(p[a], p[b]), k = k });
    for (int j = 0; j < Y; j++) for (int i = 0; i < X; i++) { if (j + 1 < Y) T(I(i, j), I(i, j + 1), 1); if (i + 1 < X) T(I(i, j), I(i + 1, j), .85f); if (i + 1 < X && j + 1 < Y) { T(I(i, j), I(i + 1, j + 1), .35f); T(I(i + 1, j), I(i, j + 1), .35f); } if (j + 2 < Y) T(I(i, j), I(i, j + 2), .16f); if (i + 2 < X) T(I(i, j), I(i + 2, j), .1f); } th = L.ToArray();
    Transform F(string n) { foreach (var c in root.GetComponentsInChildren<Transform>()) if (c.name == n) return c; return root; }
    caps = new[] { new Cap { a = F("hips"), b = F("chest"), r = .165f }, new Cap { a = F("chest"), b = F("neck"), r = .17f }, new Cap { a = F("hipL"), b = F("knL"), r = .115f }, new Cap { a = F("hipR"), b = F("knR"), r = .115f }, new Cap { a = F("knL"), b = F("anL"), r = .1f }, new Cap { a = F("knR"), b = F("anR"), r = .1f }, new Cap { a = F("shL"), b = F("elL"), r = .08f }, new Cap { a = F("shR"), b = F("elR"), r = .08f } }; last = root.position; ok = true;
  }
  Quaternion Frame(int k) { int i = k % X, j = k / X; Vector3 x = p[I(Mathf.Min(X - 1, i + 1), j)] - p[I(Mathf.Max(0, i - 1), j)], y = p[I(i, Mathf.Max(0, j - 1))] - p[I(i, Mathf.Min(Y - 1, j + 1))]; Vector3 n = Vector3.Cross(x, y); return n.sqrMagnitude < 1e-10f ? Quaternion.identity : Quaternion.LookRotation(n, y); }
  void LateUpdate() {
    if (!ok) return; float dt = Mathf.Min(Time.deltaTime, .05f); Vector3 mv = transform.position - last; last = transform.position; if (mv.magnitude > 2.5f) for (int i = 0; i < N; i++) { p[i] += mv; q[i] += mv; pin0[i] += mv; }
    for (int i = 0; i < N; i++) pin[i] = chest.TransformPoint(rest[i]); acc += dt; const float h = 1 / 75f; int n = Mathf.Min(4, Mathf.FloorToInt(acc / h)); acc = Mathf.Min(acc - n * h, h);
    Vector3 back = -transform.forward; float time = Time.time + seed;
    for (int s = 1; s <= n; s++) { float f = s / (float)n; Step(h, f, back, time + s * h); } if (n > 0) System.Array.Copy(pin, pin0, N);
    for (int i = 0; i < N; i++) if (i < X) p[i] = pin[i]; for (int i = 0; i < N; i++) t[i].SetPositionAndRotation(p[i], Frame(i) * off[i]);
  }
  void Step(float h, float f, Vector3 back, float time) {
    Vector3 hp = hips.position; float side = transform.forward.z;
    for (int k = 0; k < N; k++) {
      int j = k / X; Vector3 a = Vector3.Lerp(pin0[k], pin[k], f); if (j == 0) { q[k] = p[k]; p[k] = a; continue; }
      Vector3 v = (p[k] - q[k]) / h; v = Vector3.ClampMagnitude(v, 22); float sp = v.magnitude; Vector3 nr = Frame(k) * Vector3.forward; float cut = Vector3.Dot(v, nr);
      Vector3 w = new Vector3(Mathf.PerlinNoise(time * .7f, k * .13f) - .5f, 0, Mathf.PerlinNoise(k * .17f, time * .8f) - .42f) * 2.6f + nr * (Mathf.PerlinNoise(time * 2.6f + k % X * .45f, j * .4f - time * 3.4f) - .5f) * (3 + sp * 3.6f);
      Vector3 g = new Vector3(0, -15, 0) - nr * cut * 2.7f - v * .75f + w; q[k] = p[k]; p[k] += (v + g * h) * h; p[k] = Vector3.Lerp(p[k], a, j == 1 ? .2f : j == 2 ? .035f : .0035f);
    }
    for (int it = 0; it < 4; it++) {
      for (int e = 0; e < th.Length; e++) { var c = th[e]; Vector3 d = p[c.b] - p[c.a]; float m = d.magnitude; if (m < 1e-5f) continue; d *= (m - c.l) / m * c.k; bool A = c.a < X, B = c.b < X; if (A && B) continue; if (A) p[c.b] -= d; else if (B) p[c.a] += d; else { p[c.a] += d * .5f; p[c.b] -= d * .5f; } }
      if (it % 2 == 1) continue;
      for (int c = 0; c < caps.Length; c++) { Vector3 a = caps[c].a.position, b = caps[c].b.position - a; float r = caps[c].r * S, bb = b.sqrMagnitude; for (int k = X; k < N; k++) { float u = Mathf.Clamp01(Vector3.Dot(p[k] - a, b) / bb); Vector3 d = p[k] - a - b * u; float m = d.sqrMagnitude; if (m < r * r) { m = Mathf.Sqrt(m); Vector3 o = m < 1e-4f ? back : d / m; if (c < 2 && Vector3.Dot(o, back) < .15f) o = (o + back * 1.4f).normalized; p[k] = a + b * u + o * r; } } }
      for (int k = X; k < N; k++) { float z = Vector3.Dot(p[k] - hp, back); float m = .1f * S * (k / X < 5 ? 1 : .2f); if (z < m && p[k].y > hp.y - .1f) p[k] += back * (m - z) * .6f; if (p[k].y < .04f) p[k].y = .04f; }
    }
  }
}
/// Locks of hair and the weight of the weapon: each follows on a spring, a little late, and swings past.
[DefaultExecutionOrder(10)] public class Sway : MonoBehaviour {
  class B { public Transform t, par; public Vector3 r, p, v; } B[] hair; Transform wp, rib; Vector3 tip, tv; bool ok; Vector3 last; float air, pace = 1;
  public void Init(Transform root) { var l = new System.Collections.Generic.List<B>(); foreach (var c in root.GetComponentsInChildren<Transform>()) { if (c.name.Length == 2 && c.name[0] == 'h' && "TBLRF".IndexOf(c.name[1]) >= 0) l.Add(new B { t = c, par = c.parent, r = c.localPosition, p = c.position }); if (c.name == "wpR") wp = c; if (c.name == "chest") rib = c; } air = Random.value * 6; hair = l.ToArray(); if (Coat.Has(root)) wp = null; if (wp) tip = wp.TransformPoint(0, 0, 1); ok = true; last = transform.position; }
  void LateUpdate() {
    if (!ok) return; float dt = Mathf.Min(Time.deltaTime, .034f); if (dt <= 0) return; float go = (transform.position - last).magnitude; bool jump = go > 2.5f; last = transform.position;
    // the ribs fill and empty; faster after a run
    if (rib) { pace = Mathf.Lerp(pace, !jump && go > dt ? 2 : 1, 1 - Mathf.Exp(-dt * .8f)); air += dt * 2.9f * pace; float b = Mathf.Sin(air) + .22f * Mathf.Sin(air * 2 + .6f); rib.localScale = new Vector3(1 + .011f * b, 1 + .009f * b, 1 + .034f * b); }
    foreach (var b in hair) { Vector3 g = b.par.TransformPoint(b.r); if (jump) { b.p = g; b.v = Vector3.zero; } for (int s = 0; s < 2; s++) { float h = dt / 2; b.v += ((g - b.p) * 420 - b.v * 13 + new Vector3(Mathf.PerlinNoise(Time.time * 2.2f, b.r.x * 9) - .5f, 0, Mathf.PerlinNoise(b.r.z * 9, Time.time * 2) - .5f) * 9) * h; b.p += b.v * h; } Vector3 d = b.par.InverseTransformVector(b.p - g); b.t.localPosition = b.r + Vector3.ClampMagnitude(d * 1.15f, .05f); }
    if (wp) { Vector3 g = wp.TransformPoint(0, 0, 1), o = wp.position; if (jump) { tip = g; tv = Vector3.zero; } for (int s = 0; s < 2; s++) { float h = dt / 2; tv += ((g - tip) * 900 - tv * 34) * h; tip += tv * h; } Quaternion q = Quaternion.FromToRotation(g - o, tip - o); wp.rotation = Quaternion.RotateTowards(Quaternion.identity, q, 13) * wp.rotation; }
  }
}
/// The path the blade has just cut through the air, taken from the blade itself.
[DefaultExecutionOrder(30)] public class Ribbon : MonoBehaviour {
  Transform w; float a0, a1; Mesh m; MeshRenderer r; const int N = 16, K = 3; readonly Vector3[] A = new Vector3[N], B = new Vector3[N]; readonly float[] tm = new float[N]; int n; public bool on; readonly Vector3[] v = new Vector3[N * K * 2]; readonly Vector2[] uv = new Vector2[N * K * 2]; readonly Color[] c = new Color[N * K * 2]; int[] ix; Color tint; MaterialPropertyBlock mb;
  public static Ribbon Make(Transform w, Material mat, Color tint, float a0, float a1) { var o = new GameObject("Ribbon"); var q = o.AddComponent<Ribbon>(); q.w = w; q.a0 = a0; q.a1 = a1; q.tint = tint; q.m = new Mesh(); q.m.MarkDynamic(); o.AddComponent<MeshFilter>().sharedMesh = q.m; q.r = o.AddComponent<MeshRenderer>(); q.r.sharedMaterial = mat; q.r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; q.mb = new MaterialPropertyBlock(); q.ix = new int[(N * K - 1) * 6]; for (int i = 0; i < N * K - 1; i++) { int e = i * 6, z = i * 2; q.ix[e] = z; q.ix[e + 1] = z + 1; q.ix[e + 2] = z + 2; q.ix[e + 3] = z + 2; q.ix[e + 4] = z + 1; q.ix[e + 5] = z + 3; } return q; }
  static Vector3 Cat(Vector3 a, Vector3 b, Vector3 c, Vector3 d, float t) => .5f * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  void LateUpdate() { if (!w) { Destroy(gameObject); return; } float now = Time.time; if (on || n > 0) { for (int i = Mathf.Min(n, N - 1); i > 0; i--) { A[i] = A[i - 1]; B[i] = B[i - 1]; tm[i] = tm[i - 1]; } if (on) { A[0] = w.TransformPoint(0, 0, a0); B[0] = w.TransformPoint(0, 0, a1); tm[0] = now; n = Mathf.Min(N, n + 1); } else { tm[0] = tm[1]; A[0] = A[1]; B[0] = B[1]; } while (n > 0 && now - tm[n - 1] > .17f) n--; } r.enabled = n > 2; if (n <= 2) { if (!on) n = 0; return; }
    int k = 0; for (int i = 0; i < N; i++) for (int s = 0; s < K; s++, k++) { int a = Mathf.Min(i, n - 1), b = Mathf.Min(i + 1, n - 1); float t = s / (float)K; int z0 = Mathf.Max(0, a - 1), z3 = Mathf.Min(n - 1, b + 1); v[k * 2] = Cat(A[z0], A[a], A[b], A[z3], t); v[k * 2 + 1] = Cat(B[z0], B[a], B[b], B[z3], t); float age = Mathf.Clamp01((now - Mathf.Lerp(tm[a], tm[b], t)) / .17f); uv[k * 2] = new Vector2(age, 0); uv[k * 2 + 1] = new Vector2(age, 1); c[k * 2] = c[k * 2 + 1] = new Color(1, 1, 1, (1 - age) * (1 - age)); }
    m.vertices = v; m.uv = uv; m.colors = c; if (m.GetIndexCount(0) == 0) m.triangles = ix; m.bounds = new Bounds(w.position, Vector3.one * 12); mb.SetColor("_Tint", tint); mb.SetFloat("_P", 3); r.SetPropertyBlock(mb); }
}
