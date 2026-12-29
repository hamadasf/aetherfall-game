using UnityEngine;
/// Both hands on the sword: he carries it low at his side while he runs, and plants it in the ground on his way home.
[DefaultExecutionOrder(12)] public class Grip : MonoBehaviour {
  class Arm { public Transform up, lo, ha, wp; public float a, b; } Arm L, R; Transform chest; float S; bool ok; public float run, stand, step, back = .125f; float w, s;
  public void Init(Transform root) { Transform F(string n) { foreach (var t in root.GetComponentsInChildren<Transform>()) if (t.name == n) return t; return null; } Arm A(string k) { var a = new Arm { up = F("sh" + k), lo = F("el" + k), ha = F("ha" + k), wp = F("wp" + k) }; a.a = (a.lo.position - a.up.position).magnitude; a.b = (a.ha.position - a.lo.position).magnitude; return a; } L = A("L"); R = A("R"); chest = F("chest"); S = root.lossyScale.x; ok = true; }
  void LateUpdate() {
    if (!ok) return; float dt = Time.deltaTime; w = Mathf.MoveTowards(w, run, dt * (run > w ? 5.5f : 11)); s = Mathf.MoveTowards(s, stand, dt * (stand > s ? 4 : 9)); float k = Mathf.Max(w, s); if (k < .002f) return; k = k * k * (3 - 2 * k); float m = s / Mathf.Max(.001f, w + s);
    Vector3 f = transform.forward, r = transform.right, u = Vector3.up, c = chest.position; float b = Mathf.Sin(step * 2) * .022f, y = Mathf.Sin(step) * .03f;
    // running: hands together before the right hip, the blade trailing low behind it. standing: the point in the ground before him
    Vector3 p1 = c + S * (r * (.17f + y) + u * (-.34f + b) + f * .27f), d1 = (r * .62f - f * .74f + u * (.1f + b * 3)).normalized, p2 = c + S * (u * -.2f + f * .37f), d2 = (Vector3.down + f * .06f).normalized; Vector3 p = Vector3.Lerp(p1, p2, m), d = Vector3.Slerp(d1, d2, m);
    Set(R, p, d, k, (r * .55f - u * .7f - f * .3f)); Vector3 q = R.wp.position - R.wp.forward * (back * S); Set(L, q, R.wp.forward, k, (-r * .75f - u * .6f - f * .1f));
  }
  /// two bones to a point, the elbow kept to its own side
  void Set(Arm a, Vector3 at, Vector3 blade, float k, Vector3 pole) {
    Quaternion lw = Quaternion.Inverse(a.ha.rotation) * a.wp.rotation; Vector3 off = a.ha.InverseTransformPoint(a.wp.position); Quaternion want = Quaternion.LookRotation(blade, Vector3.Slerp((a.up.position - at).normalized, Vector3.up, .15f)), q = Quaternion.Slerp(a.wp.rotation, want, k) * Quaternion.Inverse(lw);
    Vector3 t = Vector3.Lerp(a.ha.position, at - q * Vector3.Scale(off, a.ha.lossyScale), k), o = a.up.position, d = t - o; float D = Mathf.Clamp(d.magnitude, .05f, (a.a + a.b) * .995f); d.Normalize(); t = o + d * D; Vector3 cur = a.lo.position - o; cur -= d * Vector3.Dot(cur, d); pole -= d * Vector3.Dot(pole, d); Vector3 e = Vector3.Slerp(cur.normalized, pole.normalized, k); float x = (a.a * a.a - a.b * a.b + D * D) / (2 * D), h = Mathf.Sqrt(Mathf.Max(0, a.a * a.a - x * x)); Vector3 E = o + d * x + e * h;
    a.up.rotation = Quaternion.FromToRotation(a.lo.position - o, E - o) * a.up.rotation; a.lo.rotation = Quaternion.FromToRotation(a.ha.position - a.lo.position, t - a.lo.position) * a.lo.rotation; a.ha.rotation = q;
  }
}
