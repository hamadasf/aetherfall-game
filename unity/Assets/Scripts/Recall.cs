using UnityEngine;
/// The way home: a circle of signs opens under him, turns faster and faster, and a column of light closes round him.
public class Recall : MonoBehaviour {
  static readonly int T = Shader.PropertyToID("_Tint"); MeshRenderer a, b, c, d, g2, wg; MaterialPropertyBlock mb; float on, turn, ring; Fx fx;
  public static Recall Make(VAssets A) { var o = new GameObject("Recall"); var r = o.AddComponent<Recall>(); r.fx = Game.I.fx; r.mb = new MaterialPropertyBlock(); MeshRenderer P(Material m, Mesh q) { var g = new GameObject("p"); g.transform.SetParent(o.transform, false); g.AddComponent<MeshFilter>().sharedMesh = q; var e = g.AddComponent<MeshRenderer>(); e.sharedMaterial = m; e.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; e.receiveShadows = false; return e; } r.a = P(A.rune, r.fx.Quad); r.b = P(A.rune2, r.fx.Quad); r.c = P(A.beam, r.fx.Tube); r.d = P(A.beam, r.fx.Tube); r.g2 = P(A.glow, r.fx.Quad); r.wg = P(A.wing, r.fx.Quad); o.SetActive(false); return r; }
  /// k: how far the call has come, 0 to 1; below 0 the light goes out
  public void Show(Vector3 at, float k, Color t, float dt) {
    on = Mathf.MoveTowards(on, k >= 0 ? 1 : 0, dt * (k >= 0 ? 3.2f : 5)); if (on <= 0) { if (gameObject.activeSelf) gameObject.SetActive(false); ring = 0; return; } if (!gameObject.activeSelf) gameObject.SetActive(true); if (k >= 0) transform.position = at; else k = 0;
    turn += dt * (50 + 330 * k * k); float e = on * on * (3 - 2 * on), beat = 1 + .04f * Mathf.Sin(turn * .12f); Color w = Color.Lerp(t, new Color(1, .8f, .42f), .7f), v = new Color(.62f, .34f, 1);
    void Put(MeshRenderer m, Vector3 p, float y, Vector3 s, float al, bool vio = false) { m.transform.localPosition = p; m.transform.localRotation = Quaternion.Euler(0, y, 0); m.transform.localScale = s; Color q = vio ? v : w; q.a = al * on; mb.SetColor(T, q); m.SetPropertyBlock(mb); }
    Put(a, Vector3.up * .09f, turn, Vector3.one * (2.75f * e * beat), .75f + .5f * k); Put(b, Vector3.up * .11f, -turn * 1.4f, Vector3.one * (2.05f * e), .95f + .5f * k, true); Put(g2, Vector3.up * .07f, 0, Vector3.one * (2.3f * e), .55f + .3f * k, true); float h = 2.4f + 5.5f * k; Put(c, Vector3.zero, turn * 1.2f, new Vector3(1.7f - .5f * k, h * .55f, 1.7f - .5f * k), .16f + .4f * k, true); Put(d, Vector3.zero, -turn * .9f, new Vector3(.2f + .16f * k, 7.5f, .2f + .16f * k), .9f + .5f * k, true);
    // the winged light waits above him
    { var cam = Game.I.cam.transform; wg.transform.position = at + Vector3.up * (4.7f + .16f * Mathf.Sin(Time.time * 2.6f)) ; wg.transform.rotation = Quaternion.LookRotation(cam.up, -cam.forward); wg.transform.localScale = Vector3.one * (1.25f * e * (1 + .25f * k)); Color q = Color.white; q.a = on * (.85f + .5f * k); mb.SetColor(T, q); wg.SetPropertyBlock(mb); }
    // two threads of light wind upward round him
    for (int i = 0; i < 2; i++) { float z = Mathf.Repeat(Time.time * (.55f + k * .7f) + i * .5f, 1), g = Time.time * (4.5f + 5 * k) + i * Mathf.PI, r = 1.55f - .75f * z; Vector3 p = at + new Vector3(Mathf.Cos(g) * r, .15f + z * 3.3f, Mathf.Sin(g) * r); fx.Bolt(p, w, .3f + .2f * k); fx.Tail(p, w, .55f); }
    if (Random.value < dt * (10 + 46 * k)) fx.Lift(at, w, 1.9f); ring -= dt; if (ring <= 0) { ring = .85f - .5f * k; fx.Ring(at, 2.7f, w * .7f); } fx.Light(at + Vector3.up * 1.2f, 6.5f, w, .7f + 1.5f * k, .25f);
  }
}
