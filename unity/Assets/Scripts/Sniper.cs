using UnityEngine;
using UnityEngine.UI;
using UnityEngine.Video;
using System.Collections;
using System.Collections.Generic;
/// LYSSARA: the rifle, the glass she hides in, and the film that brings her.
public partial class Hero {
  float quiet; bool glass, loaded; static readonly int GlassId = Shader.PropertyToID("_Glass"), GemId = Shader.PropertyToID("_Gem"); static readonly Color Copper = new Color(1, .62f, .3f);
  /// the very end of the barrel
  public Vector3 Muzzle => wp && veil && !Game.I.sim ? wp.TransformPoint(0, .095f, .85f) : P + Quaternion.Euler(0, yaw, 0) * Vector3.forward * 1.9f + Vector3.up * 1.5f;
  /// a skill, or a few seconds of patience, puts the heavy round in: it flies farther and hits harder
  public void Lens(float dt) {
    quiet += dt; if (quiet > 4.5f && nextM < 1.4f) NextHit(1.7f); bool on = nextM > 1.4f; if (on) Reach(1.8f, .15f); if (Game.I.sim) return;
    if (on != loaded) { loaded = on; foreach (var r in arms) r.material.SetFloat(GemId, on ? 7 : 2.6f); if (on && veil) { G.Gather(Muzzle, 1.1f, tint); if (this == Game.I.me) Snd.Play("layal_r", .5f, P); } }
    if (on && veil && Random.value < dt * 9) G.Ember(Muzzle, Random.value < .3f ? Copper : tint); Glassy(ghost > 0); if (glass && veil && Random.value < dt * 16) G.Ember(P + Random.insideUnitSphere * .7f + Vector3.up, tint);
  }
  void Glassy(bool on) { if (on == glass) return; glass = on; foreach (var r in all) { r.material.SetColor(GlassId, on ? new Color(tint.r, tint.g, tint.b, .9f) : Color.clear); r.shadowCastingMode = on ? UnityEngine.Rendering.ShadowCastingMode.Off : UnityEngine.Rendering.ShadowCastingMode.On; } if (!on && veil && !Dead) { G.Shatter(P + Vector3.up * 1.1f, Vector3.zero, tint, 8, .8f); Trace(tint, .35f); } }
  void Rifle(Unit t, float d, bool crit, bool heavy) {
    Vector3 m = Muzzle, to = t.P + Vector3.up * Mathf.Min(1.3f, t.height * .5f), f = (to - m).normalized; Snd.Play(heavy ? "layal_c" : "layal_a", heavy ? .85f : .6f, P, Random.Range(.96f, 1.04f)); G.Shot(m, to, tint, heavy ? 1.05f : .42f); if (heavy) { G.Gate(m + f * .3f, f, 1.5f, Copper, .3f); G.Shatter(m, f, tint, 7, 1); Shk(.13f, -f); }
    Fire(Flat(f), 26, .4f, d, x => { x.p = m; x.to = t; x.basic = true; x.crit = crit || heavy; x.v = 50; x.size = heavy ? 1 : .55f; x.look = 12; x.push = heavy ? 3.4f : 1.4f; if (heavy) x.on = u => { G.Struck(u.P + Vector3.up * 1.2f, 1.7f, tint, Copper); G.Shatter(u.P + Vector3.up * 1.2f, f, tint, 6, .9f); }; });
  }
  /// four bullets of fate, from one knee
  public void Fated(Unit t) {
    Keep(2.05f); for (int i = 0; i < 4; i++) { int z = i; G.After(i * .42f, () => {
      if (Broken || up != "ult") return; if (!t || t.Dead) { act = Mathf.Min(act, .01f); holdT = 0; return; } FaceTo(t.P); Vector3 m = Muzzle, to = t.P + Vector3.up * 1.2f, f = (to - m).normalized; bool last = z == 3; now = 2; Snd.Play("layal_c", last ? 1 : .8f, P, last ? .86f : 1.02f + z * .03f); G.Shot(m, to, tint, last ? 1.5f : .9f); G.Gate(m + f * .3f, f, last ? 2.2f : 1.4f, Copper, .32f); G.Shatter(m, f, tint, last ? 14 : 7, last ? 1.5f : 1); if (this == Game.I.me && t is Hero) Game.I.hud.Word(t, (3 - z).ToString(), z == 3 ? new Color(1, .4f, .3f) : new Color(.5f, 1, .95f));
      Fire(Flat(f), 60, .7f, last ? 260 : 175, x => { x.p = m; x.to = t; x.v = 46; x.size = last ? 1.6f : 1.1f; x.heroes = true; x.block = true; x.look = 12; x.on = u => { G.Struck(u.P + Vector3.up * 1.2f, last ? 2.6f : 1.5f, tint, Copper); G.Shatter(u.P + Vector3.up * 1.2f, f, tint, last ? 16 : 7, last ? 1.6f : 1); if (last) { G.Sphere(u.P + Vector3.up, 2.4f, tint, .4f); G.Ring(u.P, 2.6f, Copper); G.Pool(u.P, 3, tint, .4f); } }; }); Shk(last ? .34f : .18f, -f); }); }
  }
}
public partial class Fx {
  /// splinters of glass: thrown along f, or out to every side
  public void Shatter(Vector3 p, Vector3 f, Color c, int n, float s) {
    if (Far(p)) return; Bodies(); for (int i = 0; i < n; i++) { var o = Take("shard", shard, A.gem); Vector3 d = f.sqrMagnitude > .01f ? (f * Random.Range(.7f, 1.3f) + Random.insideUnitSphere * .55f).normalized : (Random.onUnitSphere + Vector3.up * .3f).normalized; float v = Random.Range(3f, 9f) * s, sp = Random.Range(-900, 900), z = Random.Range(.16f, .5f) * s; Vector3 q = p, sc = new Vector3(Random.Range(.35f, .8f), Random.Range(.2f, .5f), Random.Range(.9f, 1.7f)) * z; var R = Random.rotation; bool cop = i % 5 == 4; Color k0 = cop ? new Color(.9f, .5f, .22f) : c; Run(Random.Range(.35f, .7f), (k, dt) => { v = Mathf.Lerp(v, 0, dt * 4.5f); q += (d * v + Vector3.down * 2.6f * k) * dt; o.t.SetPositionAndRotation(q, Quaternion.LookRotation(d) * Quaternion.Euler(k * sp * .3f, 0, k * sp) * (k < 0 ? R : Quaternion.identity)); o.t.localScale = sc * (1 - k * k); Solid(o, new Color(k0.r, k0.g, k0.b, 1 - k), Color.Lerp(k0, Color.white, .55f), .75f); }, () => Give("shard", o)); }
  }
  /// a thread of light from the barrel to the one she has chosen
  public void Thread(Hero h, Unit t, float l, Color c) {
    if (Far(h.P) && Far(t.P)) return; var o = Take("line", quad, A.ray); Run(l, (k, dt) => { if (!h || !t || h.Broken || t.Dead) { o.t.localScale = Vector3.zero; return; } Vector3 a = h.Muzzle, b = t.P + Vector3.up * 1.2f, d = (b - a).normalized; var cam = Camera.main ? Camera.main.transform : null; Vector3 n = cam ? Vector3.Cross(Vector3.Cross(d, -cam.forward), d).normalized : Vector3.up; float g = Mathf.Clamp01(k * l * 5) * Mathf.Clamp01((1 - k) * 8); o.t.SetPositionAndRotation((a + b) * .5f, Quaternion.LookRotation(d, n)); o.t.localScale = new Vector3(.07f + .02f * Mathf.Sin(k * l * 24), 1, (b - a).magnitude * .5f); Paint(o, new Color(c.r, c.g, c.b, .8f * g)); if (dt > 0 && Random.value < dt * 24) Emit(spark, a + d * Random.value * (b - a).magnitude, d * 3, .1f, .25f, c); }, () => Give("line", o));
  }
}
public partial class Menu {
  bool Shy(string z, bool pick) => System.Array.IndexOf(Films, z) >= 0 && !watched.Contains((pick ? "p" : "h") + z); static readonly string[] Films = { "layal", "yazan" }; static readonly HashSet<string> watched = new HashSet<string>(); GameObject reel; Coroutine reelRun; RenderTexture reelT;
  /// the first time she is chosen, or looked at, the film of her coming plays; a touch ends it
  bool StartFilm(string h, bool pick) {
    int i = System.Array.IndexOf(Films, h); if (i < 0 || A.come == null || i >= A.come.Length || !A.come[i] || !watched.Add((pick ? "p" : "h") + h)) return false; var k = Kits.Get(h); var bg = I(null, Color.black, C, 0, 0, 4000, 2000, root, true); reel = bg.gameObject; reelT = new RenderTexture(1280, 720, 0); var was = RenderTexture.active; RenderTexture.active = reelT; GL.Clear(false, true, Color.black); RenderTexture.active = was;
    var fr = new GameObject("film", typeof(RectTransform)).AddComponent<RawImage>(); fr.transform.SetParent(reel.transform, false); fr.texture = reelT; fr.raycastTarget = false; var fit = fr.gameObject.AddComponent<AspectRatioFitter>(); var hold = (RectTransform)fr.transform; hold.anchorMin = hold.anchorMax = C; float sw = ((RectTransform)root).rect.width, sh = ((RectTransform)root).rect.height, m = Mathf.Max(sw / 16, sh / 9); DestroyImmediate(fit); hold.sizeDelta = new Vector2(16, 9) * m;
    var word = new GameObject("words", typeof(RectTransform)); word.transform.SetParent(reel.transform, false); ((RectTransform)word.transform).sizeDelta = new Vector2(sw, sh); var cg = word.AddComponent<CanvasGroup>(); cg.alpha = 0; cg.blocksRaycasts = false; I(Ui.FadeUp, new Color(0, .02f, .04f, .85f), BC, 0, 130, 4000, 260, word.transform); T(76, BL, 90, 128, k.name, new Color(.85f, 1, .98f), TextAnchor.MiddleLeft, word.transform).fontStyle = FontStyle.Bold; T(27, BL, 94, 68, k.title, new Color(1, .72f, .42f), TextAnchor.MiddleLeft, word.transform); var sk = T(18, TR, -100, -34, "Tap to skip", new Color(1, 1, 1, .7f), TextAnchor.MiddleCenter, reel.transform);
    var v = reel.AddComponent<VideoPlayer>(); v.playOnAwake = false; v.source = VideoSource.VideoClip; v.clip = A.come[i]; v.renderMode = VideoRenderMode.RenderTexture; v.targetTexture = reelT; v.audioOutputMode = VideoAudioOutputMode.Direct; v.SetDirectAudioVolume(0, Opt.Sound / 100f); bool end = false; v.loopPointReached += _ => end = true; v.errorReceived += (_, e) => { Debug.LogWarning("VX film of a hero " + e); end = true; }; v.Play(); var pd = reel.AddComponent<Pad>(); bool tap = false; pd.down = _ => tap = true; pd.drag = _ => { }; pd.up = () => { }; Snd.Hush = true;
    IEnumerator Go() { float t = 0, late = 0; while (true) { t += Time.unscaledDeltaTime; cg.alpha = Mathf.Clamp01(((float)v.time - 4.75f) * 2.4f); if (end) { cg.alpha = 1; late += Time.unscaledDeltaTime; } if (tap && t > .5f || late > .7f || t > 10) break; yield return null; } var all = reel.AddComponent<CanvasGroup>(); all.blocksRaycasts = false; if (an) an.Play(Rest); for (float a = 1; a > 0; a -= Mathf.Min(.05f, Time.unscaledDeltaTime) * 3.2f) { all.alpha = a; v.SetDirectAudioVolume(0, a * Opt.Sound / 100f); yield return null; } reelRun = null; StopFilm(); }
    reelRun = StartCoroutine(Go()); return true;
  }
  void StopFilm() { if (reelRun != null) StopCoroutine(reelRun); reelRun = null; if (!reel) return; Destroy(reel); reel = null; if (reelT) reelT.Release(); Snd.Hush = false; }
  /// every hero on his stand at three moments of his breath, for the camera
  public IEnumerator Halls(string dir) {
    System.IO.Directory.CreateDirectory(dir); var keep = PlayerPrefs.GetString("save", ""); foreach (var f in Films) { watched.Add("h" + f); watched.Add("p" + f); } yield return new WaitForSecondsRealtime(1.2f); foreach (var k in Kits.All) { look = k.id; Show("hero"); StopShow(); yield return new WaitForSecondsRealtime(.7f); foreach (float t in new[] { 0f, .22f, .6f }) { an[Rest].normalizedTime = t; yield return new WaitForSecondsRealtime(.45f); yield return new WaitForEndOfFrame(); ScreenCapture.CaptureScreenshot($"{dir}/{k.id}_{Mathf.RoundToInt(t * 100):00}.png"); yield return null; } } yield return new WaitForSecondsRealtime(.6f); PlayerPrefs.SetString("save", keep); PlayerPrefs.Save(); Application.Quit();
  }
  /// her film and her stand, for the camera
  public IEnumerator FilmOf(string h, string dir) {
    System.IO.Directory.CreateDirectory(dir); var keep = PlayerPrefs.GetString("save", ""); yield return new WaitForSecondsRealtime(1.5f); look = h; Show("hero"); var sb = new System.Text.StringBuilder(); for (int i = 0; i < 24; i++) { yield return new WaitForSecondsRealtime(.42f); yield return new WaitForEndOfFrame(); ScreenCapture.CaptureScreenshot($"{dir}/v_{i:00}.png"); var v = reel ? reel.GetComponent<VideoPlayer>() : null; sb.AppendLine($"{i} film {(v ? v.time.ToString("0.00") : "over")}"); System.IO.File.WriteAllText(dir + "/film.txt", sb.ToString()); yield return null; if (i > 17) { if (i == 18) { spin = 200; Do(0); } if (i == 20) { spin = 130; Do(1); } if (i == 22) { spin = 160; Do(2); } } }
    id = h; Show("pick"); yield return new WaitForSecondsRealtime(1.6f); yield return new WaitForEndOfFrame(); ScreenCapture.CaptureScreenshot($"{dir}/v_30.png"); yield return new WaitForSecondsRealtime(7.5f); yield return new WaitForEndOfFrame(); ScreenCapture.CaptureScreenshot($"{dir}/v_31.png"); yield return new WaitForSecondsRealtime(.7f); PlayerPrefs.SetString("save", keep); PlayerPrefs.Save(); Application.Quit();
  }
}
