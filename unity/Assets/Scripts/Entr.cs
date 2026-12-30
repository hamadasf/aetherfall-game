using UnityEngine;
using UnityEngine.UI;
/// The entrance of a hero who has one: chosen, he comes out of the dark, and the hall belongs to him for a few breaths. A touch ends it.
public partial class Menu {
  Fx fx; Image backI; Color backC; string greeted; float entr = -1; int cue; CanvasGroup veil; GameObject lid; Text big, small; Transform tip, heart; TrailRenderer tail; string Rest => an && an["pose"] ? "pose" : "idle";
  // when, where the eye stands, what it looks at, how wide
  static readonly (float t, Vector3 p, Vector3 l, float f)[] Eye_ = {
    (0, new Vector3(1.7f, 2.9f, -3.9f), new Vector3(0, 2.45f, 0), 32), (.95f, new Vector3(.45f, 3.05f, -3.3f), new Vector3(0, 2.95f, 0), 30), (1.35f, new Vector3(-.4f, 2.7f, -4.2f), new Vector3(0, 2.6f, 0), 33), (2.2f, new Vector3(-1.9f, 2.4f, -5), new Vector3(0, 2.45f, 0), 34),
    (2.75f, new Vector3(-.6f, 1.2f, -7.6f), new Vector3(0, 2.5f, 0), 36), (3.4f, new Vector3(1.3f, .75f, -7), new Vector3(0, 2.7f, 0), 38), (3.7f, new Vector3(.8f, .8f, -5.4f), new Vector3(0, 1.1f, 0), 36), (4.25f, new Vector3(-.5f, 1.05f, -5), new Vector3(0, 1.25f, 0), 34), (5.1f, new Vector3(-.3f, 1.5f, -7.4f), new Vector3(0, 1.6f, 0), 28), (5.75f, new Vector3(0, 1.72f, -9.2f), new Vector3(0, 1.527f, 0), 23.5f) };
  void Greet(string to) { string h = to == "pick" ? id : to == "hero" ? look : null, key = h == null ? null : to + h; if (key == greeted) return; StopShow(); greeted = key; if (h != null && !filming && !locked && StartFilm(h, to == "pick")) return; if (h != null && !filming && !locked && an && an["entr"]) StartShow(); }
  void StartShow() {
    if (!fx) { fx = new GameObject("HallFx").AddComponent<Fx>(); fx.Init(A); } entr = 0; cue = 0; spin = 180; an.Stop(); an["entr"].time = 0; an["entr"].speed = 1; an.Play("entr"); an.Sample(); foreach (var q in model.GetComponentsInChildren<Transform>()) { if (q.name == "wpR") tip = q; if (q.name == "chest") heart = q; }
    veil = P.gameObject.GetComponent<CanvasGroup>(); if (!veil) veil = P.gameObject.AddComponent<CanvasGroup>(); veil.blocksRaycasts = false; lid = I(null, new Color(0, 0, 0, .001f), C, 0, 0, 4000, 2000, root, true).gameObject; var b = lid.AddComponent<Pad>(); b.down = p => { if (entr > .35f) StopShow(); }; var k = Kits.Get(shown); big = T(74, BL, 90, 150, k.name, new Color(1, .86f, .66f, 0), TextAnchor.MiddleLeft, lid.transform); small = T(26, BL, 94, 92, k.title, new Color(1, .5f, .5f, 0), TextAnchor.MiddleLeft, lid.transform); if (pad) pad.Hide(); Snd.Tap("sarmad_2");
  }
  public void StopShow() { StopFilm();
    if (entr < 0) return; entr = -1; if (lid) Destroy(lid); if (veil) { veil.alpha = 1; veil.blocksRaycasts = true; } cam.transform.SetPositionAndRotation(new Vector3(0, 1.72f, -9.2f), Quaternion.Euler(1.2f, 0, 0)); cam.fieldOfView = 23.5f; if (backI) backI.color = backC; if (tail) { Destroy(tail.gameObject); tail = null; } if (an) an.CrossFade(Rest, .25f); act = 0; if (pad) { pad.Foot(Vector3.zero, new Color(1, .84f, .45f, .75f)); pad.transform.localScale *= 1.5f; }
  }
  static Vector3 Cr(Vector3 a, Vector3 b, Vector3 c, Vector3 d, float u) => .5f * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
  bool Cue(float t, int n) { if (cue != n || entr < t) return false; cue++; return true; }
  void ShowStep(float dt) {
    if (entr < 0) return; entr += dt; float t = entr; if (t >= 5.75f) { StopShow(); return; }
    int i = 0; while (i < Eye_.Length - 2 && Eye_[i + 1].t < t) i++; var a = Eye_[Mathf.Max(0, i - 1)]; var b = Eye_[i]; var c = Eye_[i + 1]; var d = Eye_[Mathf.Min(Eye_.Length - 1, i + 2)]; float u = Mathf.Clamp01((t - b.t) / (c.t - b.t)); float us = Mathf.Lerp(u, u * u * (3 - 2 * u), .5f); Vector3 pos = Cr(a.p, b.p, c.p, d.p, us), at = Cr(a.l, b.l, c.l, d.l, us); float jolt = t > 3.62f ? Mathf.Exp(-(t - 3.62f) * 6) : 0; pos += new Vector3(Mathf.Sin(t * 91), Mathf.Cos(t * 77), 0) * .09f * jolt; cam.transform.position = pos; cam.transform.rotation = Quaternion.LookRotation(at - pos); cam.fieldOfView = Mathf.Lerp(b.f, c.f, us);
    float dark = t < 3.62f ? 1 : Mathf.Clamp01(1 - (t - 3.62f) / .9f); Color deep = new Color(.2f, .09f, .2f); if (backI) backI.color = Color.Lerp(backC, deep, dark * Mathf.Clamp01(t * 6 + .4f)); veil.alpha = t < .25f ? 1 - t * 4 : Mathf.Clamp01((t - 5.1f) / .6f); float w = Mathf.Clamp01((t - 3.75f) / .3f) * Mathf.Clamp01((5.35f - t) / .3f); big.color = new Color(1, .86f, .66f, w); small.color = new Color(1, .5f, .5f, w); big.rectTransform.anchoredPosition = new Vector2(90 - 60 * (1 - w), 150);
    Vector3 hv = heart ? heart.position : Vector3.up * 2.4f, tp = tip ? tip.position + tip.forward * .72f * model.transform.lossyScale.x : hv; Vector3 up = Vector3.up;
    if (t < 1 && Random.value < dt * 26) fx.Mist(hv + Random.insideUnitSphere * .7f - up * .3f, Random.insideUnitSphere * .7f, 1.5f, .7f, .5f); if (t > 1.15f && t < 3.6f) { fx.Tail(tp, Fx.Violet, .85f); if (Random.value < dt * 40) fx.Ember(tp, Random.value < .4f ? Fx.Blood : Fx.Violet); if (tail) tail.transform.position = tp; } if (t > 3.7f && t < 5 && Random.value < dt * 22) fx.Ember(new Vector3(Random.Range(-1.8f, 1.8f), .1f, Random.Range(-1, 1.4f)), Fx.Blood);
    if (Cue(0, 0)) fx.Swarm(heart, 20, 2.6f, 1.05f, true, .24f);
    if (Cue(.98f, 1)) { fx.Spark(hv + up * .1f, 1.5f, Fx.Blood); fx.Swarm(heart, 16, 4.4f, .95f, false, .25f); Snd.Tap("swing0"); }
    if (Cue(1.18f, 2)) { var g = new GameObject("tail"); g.transform.position = tp; tail = g.AddComponent<TrailRenderer>(); tail.sharedMaterial = A.tail; tail.time = .34f; tail.widthMultiplier = .5f; tail.minVertexDistance = .05f; tail.textureMode = LineTextureMode.Stretch; tail.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; Snd.Tap("swing1"); }
    if (Cue(1.75f, 3)) Snd.Tap("swing0"); if (Cue(2.2f, 4)) { fx.Moon(new Vector3(.1f, 3.5f, 5.5f), 3, 3.3f); fx.Shade(stand.transform, 1.45f, 1.55f, 1.1f); Snd.Tap("sarmad_1"); }
    if (Cue(2.62f, 5)) { fx.Slash(up * 2.4f, 150, 1.9f, Fx.Violet, 0, 14); Snd.Tap("swing1"); } if (Cue(2.86f, 6)) fx.Slash(up * 2.6f, 20, 2, Fx.Blood, 0, -10); if (Cue(3.08f, 7)) fx.Slash(up * 2.8f, 250, 2.1f, Fx.Violet, 180, 12);
    if (Cue(3.42f, 8)) { if (tail) tail.emitting = false; fx.Spark(tp, 1.6f, Fx.Blood); }
    if (Cue(3.62f, 9)) { fx.Pool(Vector3.zero, 3.6f, Fx.Blood, .5f); fx.Ring(Vector3.zero, 2.6f, new Color(1, .2f, .4f)); fx.After(.09f, () => fx.Ring(Vector3.zero, 3.6f, Fx.Violet * .7f)); fx.Scorch(Vector3.zero, 2.3f, new Color(1, .1f, .3f), 2); fx.Shards(Vector3.zero, 1.5f, .75f); fx.Drops(up * .5f, 16, 1.3f); fx.Dust(Vector3.zero, 1.6f, 8); for (int q = 0; q < 14; q++) fx.Mist(new Vector3(Random.Range(-1.4f, 1.4f), .3f, Random.Range(-.6f, 1)), up * Random.Range(1, 2.6f) + Random.insideUnitSphere * .8f, 1.7f, 1, .45f); Snd.Tap("boom"); Snd.Tap("sarmad_3"); }
    if (Cue(4.72f, 10)) { fx.Swarm(heart, 12, 5.5f, 1.3f, false, .24f); Snd.Tap("swing0"); }
  }
}
