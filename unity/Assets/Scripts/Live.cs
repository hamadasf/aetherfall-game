using UnityEngine;
using UnityEngine.UI;
using UnityEngine.Video;
using System.Collections.Generic;
/// A hero with a film stays in its last picture, and there he lives: he breathes, blinks, looks at you, while the pages come in over him from both sides.
public partial class Menu {
  GameObject live; RawImage liveI; VideoPlayer liveV; RenderTexture liveT; string liveH; float bareT, liveA, liveX, liveY, goX, goY, over_; bool noLive;
  /// how far to the left the picture moves so that the hero stands between the panels, and in the lobby
  static readonly Dictionary<string, (float page, float lobby)> Aside = new Dictionary<string, (float, float)> { { "layal", (.065f, .03f) }, { "yazan", (.2f, .1f) } };
  bool LiveOn(string to, string h) { int i = System.Array.IndexOf(Films, h); return !noLive && Clear.Contains(to) && i >= 0 && A.live != null && i < A.live.Length && A.live[i] && Save.Rec(h).paint == 0 && tryPaint <= 0 && !(to == "hero" && tab == 1); }
  void Live(string to) {
    string h = to == "hero" ? look : id; if (!LiveOn(to, h)) { KillLive(); return; } var s = Aside[h]; goX = to == "lobby" ? s.lobby : s.page; if (live && liveH == h) return; KillLive(); liveH = h; int i = System.Array.IndexOf(Films, h);
    float sw = root.rect.width, sh = root.rect.height, m = Mathf.Max(sw / 16, sh / 9); if (sw < 10) { sw = Wide; sh = 720; m = Mathf.Max(sw / 16, sh / 9); } over_ = (9 * m - sh) / 2; live = new GameObject("live", typeof(RectTransform)); live.transform.SetParent(root, false); live.transform.SetAsFirstSibling(); liveI = live.AddComponent<RawImage>(); liveI.raycastTarget = false; liveI.rectTransform.anchorMin = liveI.rectTransform.anchorMax = C; liveI.rectTransform.sizeDelta = new Vector2(16, 9) * m; var st = A.still[i].texture; st.wrapMode = TextureWrapMode.Mirror; liveI.texture = st;
    liveT = new RenderTexture(1280, 720, 0) { wrapMode = TextureWrapMode.Mirror }; liveV = live.AddComponent<VideoPlayer>(); liveV.playOnAwake = false; liveV.source = VideoSource.VideoClip; liveV.clip = A.live[i]; liveV.renderMode = VideoRenderMode.RenderTexture; liveV.targetTexture = liveT; liveV.isLooping = true; liveV.audioOutputMode = VideoAudioOutputMode.None; liveV.errorReceived += (_, e) => Debug.LogWarning("VX living picture " + e); liveV.Prepare(); liveV.Play(); goY = -over_ * .85f; liveX = goX; liveY = goY; liveA = 1; bareT = 0; Put();
  }
  void Put() { if (!liveI) return; liveI.uvRect = new Rect(liveX, 0, 1, 1); liveI.rectTransform.anchoredPosition = new Vector2(0, liveY); liveI.color = new Color(1, 1, 1, liveA); }
  void KillLive() { if (!live) return; Destroy(live); live = null; liveI = null; liveV = null; if (liveT) liveT.Release(); liveT = null; liveH = null; bareT = 0; if (stand && Clear.Contains(page)) Wake(); }
  /// under the film he waits in the very place where the film ends; then he goes to his own place
  void LiveHold() { if (!live) return; liveV.Pause(); liveX = 0; liveY = 0; bareT = 0; Put(); }
  void LiveGo() { if (live && !liveV.isPlaying) liveV.Play(); }
  void Wake() { if (!stand || stand.activeSelf) return; stand.SetActive(true); if (an) an.Play(Rest); }
  /// for a while the figure on the stand takes his place: to be turned, or to show a skill
  void Bare(float t, bool now = false) { if (!live) return; if (bareT <= 0 && !now) spin = 166; bareT = Mathf.Max(bareT, t); Wake(); }
  void LiveStep(float dt) {
    if (!live) return; dt = Mathf.Min(dt, .05f); if (liveV.frame >= 1 && liveI.texture != liveT) liveI.texture = liveT; bareT -= dt; bool on = bareT <= 0 && act <= 0; liveA = Mathf.MoveTowards(liveA, on ? 1 : 0, dt * 5); if (!reel) { float k = 1 - Mathf.Exp(-dt * 4.5f); liveX = Mathf.Lerp(liveX, goX, k); liveY = Mathf.Lerp(liveY, goY, k); } Put(); if (stand && liveA >= 1 && stand.activeSelf) stand.SetActive(false);
  }
  // ---------------------------------------------------------------- the pages come in from the sides
  readonly List<(RectTransform r, Vector2 at, Vector2 off)> slid = new List<(RectTransform, Vector2, Vector2)>(); float slideT = -1; CanvasGroup slideG;
  CanvasGroup Dim(float a) { var g = P.GetComponent<CanvasGroup>(); if (!g) g = P.gameObject.AddComponent<CanvasGroup>(); g.alpha = a; g.blocksRaycasts = a > .5f; return g; }
  void SlideIn() {
    if (!P || page == "load") return; EndSlide(); slideG = Dim(0); slideG.blocksRaycasts = true; float w = root.rect.width > 10 ? root.rect.width : Wide;
    foreach (Transform t in P) { if (!(t is RectTransform r)) continue; float x = r.anchorMin.x * w + r.anchoredPosition.x, y = r.anchorMin.y * 720 + r.anchoredPosition.y; Vector2 off = r.sizeDelta.x >= 2000 || x > w * .36f && x < w * .64f ? new Vector2(0, y > 360 ? 90 : -110) : new Vector2(x < w * .5f ? -300 : 340, 0); slid.Add((r, r.anchoredPosition, off)); }
    slideT = 0; SlideStep(0);
  }
  void EndSlide() { foreach (var (r, at, _) in slid) if (r) r.anchoredPosition = at; slid.Clear(); if (slideG) slideG.alpha = 1; slideG = null; slideT = -1; }
  void SlideStep(float dt) { if (slideT < 0) return; slideT += Mathf.Min(dt, .05f) / .38f; if (slideT >= 1) { EndSlide(); return; } float e = Mathf.Pow(1 - slideT, 3); foreach (var (r, at, off) in slid) if (r) r.anchoredPosition = at + off * e; if (slideG) slideG.alpha = Mathf.Clamp01(slideT * 1.8f); }
  // ---------------------------------------------------------------- a short entrance for every other hero: the eye goes round him, he shows his great skill, the pages come in
  bool brief; int briefCue; static readonly (float t, Vector3 p, Vector3 l, float f)[] Eyes = { (0, new Vector3(1.5f, 2.5f, -3.3f), new Vector3(0, 2.3f, 0), 31), (.6f, new Vector3(.5f, 2.1f, -4.2f), new Vector3(0, 2, 0), 33), (1.2f, new Vector3(-1.5f, 1.3f, -5.4f), new Vector3(0, 1.6f, 0), 35), (1.8f, new Vector3(-1, 1.1f, -7), new Vector3(0, 1.6f, 0), 31), (2.6f, new Vector3(0, 1.72f, -9.2f), new Vector3(0, 1.527f, 0), 23.5f) };
  void Brief() {
    if (!fx) { fx = new GameObject("HallFx").AddComponent<Fx>(); fx.Init(A); } brief = true; briefCue = 0; entr = 0; spin = 172; act = 0; an.Play(Rest); veil = Dim(0); lid = I(null, new Color(0, 0, 0, .001f), C, 0, 0, 4000, 2000, root, true).gameObject; lid.AddComponent<Pad>().down = p => { if (entr > .25f) StopShow(); }; var k = Kits.Get(shown); Color q = Color.Lerp(k.c, Color.white, .35f); q.a = 0; big = T(74, BL, 90, 150, k.name, q, TextAnchor.MiddleLeft, lid.transform); small = T(26, BL, 94, 92, k.title, new Color(1, .84f, .5f, 0), TextAnchor.MiddleLeft, lid.transform); if (pad) pad.Hide(); foreach (var z in model.GetComponentsInChildren<Transform>()) if (z.name == "chest") heart = z; BriefStep(0, 0);
  }
  void BriefStep(float t, float dt) {
    if (t >= 2.6f) { StopShow(); return; } int i = 0; while (i < Eyes.Length - 2 && Eyes[i + 1].t < t) i++; var a = Eyes[Mathf.Max(0, i - 1)]; var b = Eyes[i]; var c = Eyes[i + 1]; var d = Eyes[Mathf.Min(Eyes.Length - 1, i + 2)]; float u = Mathf.Clamp01((t - b.t) / (c.t - b.t)), us = i == Eyes.Length - 2 ? 1 - (1 - u) * (1 - u) : u; Vector3 pos = Cr(a.p, b.p, c.p, d.p, us), at = Cr(a.l, b.l, c.l, d.l, us); cam.transform.position = pos; cam.transform.rotation = Quaternion.LookRotation(at - pos); cam.fieldOfView = Mathf.Lerp(b.f, c.f, us);
    var k = Kits.Get(shown); float dark = Mathf.Clamp01(1 - (t - 1) / .9f); if (backI) backI.color = Color.Lerp(backC, Color.Lerp(k.c * .28f, new Color(.08f, .1f, .2f), .5f) + new Color(0, 0, 0, 1), dark * Mathf.Clamp01(t * 6 + .3f)); float w = Mathf.Clamp01((t - .7f) / .25f) * Mathf.Clamp01((2.5f - t) / .25f); var q = big.color; q.a = w; big.color = q; q = small.color; q.a = w; small.color = q; big.rectTransform.anchoredPosition = new Vector2(90 - 60 * (1 - w), 150); Vector3 hv = heart ? heart.position : Vector3.up * 2;
    if (dt > 0 && t < 2 && Random.value < dt * 26) fx.Ember(new Vector3(Random.Range(-1.6f, 1.6f), .1f, Random.Range(-1, 1.2f)), k.c); if (briefCue == 0) { briefCue = 1; fx.Gather(hv, 2.4f, k.c); } if (briefCue == 1 && t > .5f) { briefCue = 2; float keep = spin; Do(2); spin = keep; } if (briefCue == 2 && t > .95f) { briefCue = 3; fx.Pool(Vector3.zero, 3.4f, k.c, .6f); fx.Ring(Vector3.zero, 2.6f, k.c); fx.After(.09f, () => fx.Ring(Vector3.zero, 3.6f, k.c * .7f)); fx.Scorch(Vector3.zero, 2, k.c, 1.6f); fx.Dust(Vector3.zero, 1.6f, 7); }
  }
}
