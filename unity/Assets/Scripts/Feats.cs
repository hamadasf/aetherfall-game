using UnityEngine;
using UnityEngine.UI;
using System.Collections.Generic;
/// The deeds of the fight: who struck down whom, on a plate with a crest for the deed. One after another, never two at once.
public partial class Hud {
  public enum Feat { First, Slain, Double, Triple, Quadra, Penta, Spree, Rampage, Unstoppable, Dominating, Godlike, Legendary, Shutdown, Revenge, Wipe, Executed }
  static readonly string[] FeatT = { "FIRST BLOOD", "ENEMY SLAIN", "DOUBLE KILL", "TRIPLE KILL", "QUADRA KILL", "PENTA KILL", "KILLING SPREE", "RAMPAGE", "UNSTOPPABLE", "DOMINATING", "GODLIKE", "LEGENDARY", "SHUTDOWN", "REVENGE", "TEAM WIPE", "EXECUTED" };
  static readonly int[] Crest = { 1, 6, 2, 3, 4, 5, 7, 8, 9, 10, 11, 11, 12, 1, 9, 12 }, Pips = { 1, 1, 2, 3, 4, 5, 3, 4, 5, 6, 7, 8, 0, 0, 0, 0 };
  static readonly Color32[] Tint = { new Color32(219, 84, 96, 255), new Color32(96, 167, 214, 255), new Color32(183, 140, 255, 255), new Color32(72, 213, 237, 255), new Color32(255, 122, 168, 255), new Color32(244, 182, 74, 255), new Color32(196, 164, 244, 255), new Color32(98, 223, 178, 255), new Color32(106, 201, 255, 255), new Color32(255, 152, 90, 255), new Color32(255, 224, 163, 255), new Color32(255, 241, 180, 255), new Color32(239, 97, 122, 255), new Color32(237, 133, 105, 255), new Color32(144, 230, 255, 255), new Color32(217, 146, 145, 255) };
  class Plate { public CanvasGroup g; public RectTransform r; public Image frame, glow, a, b, slash, crest; public Text t; public readonly List<Image> pips = new List<Image>(); }
  Plate plate; readonly Queue<(Hero a, Hero b, Feat f)> deeds = new Queue<(Hero, Hero, Feat)>(); float callT; const float PW = 480, PH = 75.5f;
  public void Call(Hero a, Hero b, Feat f) { if (deeds.Count < 4) deeds.Enqueue((a, b, f)); }
  Plate PlateOf() {
    var C = Vector2.one * .5f; var o = new GameObject("feat", typeof(RectTransform)); o.transform.SetParent(root, false); var p = new Plate { r = (RectTransform)o.transform, g = o.AddComponent<CanvasGroup>() }; p.g.blocksRaycasts = false; p.r.anchorMin = p.r.anchorMax = new Vector2(.5f, 1); p.r.anchoredPosition = new Vector2(0, -150); p.r.sizeDelta = new Vector2(PW, PH);
    p.frame = Ui.Img(p.r, null, Color.white, C, Vector2.zero, new Vector2(PW, PH)); p.glow = Ui.Img(p.r, A.Ic("kglow"), Color.white, C, new Vector2(0, -1), new Vector2(PW * .62f, PH * .68f));
    p.a = Ui.Img(p.r, null, Color.white, C, new Vector2(-PW * .4063f, -2.4f), Vector2.one * 50); p.b = Ui.Img(p.r, null, Color.white, C, new Vector2(PW * .4063f, -2.4f), Vector2.one * 50); p.slash = Ui.Img(p.b.transform, null, new Color(1, .86f, .74f), C, Vector2.zero, new Vector2(54, 2.6f)); p.slash.transform.localRotation = Quaternion.Euler(0, 0, 38);
    p.crest = Ui.Img(p.r, null, Color.white, C, Vector2.zero, Vector2.one * 100); p.t = Ui.Txt(p.r, 29, C, new Vector2(0, 1), "", new Color(1, .9f, .7f)); for (int i = 0; i < 8; i++) { var d = Ui.Img(p.r, null, Color.white, C, Vector2.zero, Vector2.one * 5); d.transform.localRotation = Quaternion.Euler(0, 0, 45); p.pips.Add(d); } p.g.alpha = 0; return p;
  }
  void KillDraw() {
    if (plate == null) plate = PlateOf(); float dt = Time.unscaledDeltaTime; if (callT > 0) { callT -= dt * (deeds.Count > 0 && callT < 1.4f ? 2.2f : 1); float age = 2.7f - callT, k = Mathf.Clamp01(age / .16f), z = 1.35f - .35f * (1 - (1 - k) * (1 - k)); plate.r.localScale = Vector3.one * (z + .03f * Mathf.Sin(Mathf.Clamp01((age - .16f) / .2f) * Mathf.PI)); plate.g.alpha = Mathf.Min(k, Mathf.Clamp01(callT / .3f)); var q = plate.crest.transform; q.localScale = Vector3.one * (1 + .5f * (1 - Mathf.Clamp01((age - .05f) / .22f))); if (callT <= 0) plate.g.alpha = 0; return; }
    if (deeds.Count == 0) return; var (a, b, f) = deeds.Dequeue(); int i = (int)f; var me = Game.I.me; bool ours = b.team != me.team; callT = 2.7f; plate.frame.sprite = A.Ic(ours ? "kfB" : "kfR"); Color c = Tint[i]; c.a = .4f; plate.glow.color = c; plate.a.sprite = a ? A.Face(a.kit.id) : A.Ic("tower"); plate.a.rectTransform.sizeDelta = Vector2.one * (a ? 50 : 34); plate.b.sprite = A.Face(b.kit.id); plate.b.color = new Color(.55f, .52f, .55f);
    plate.t.text = f == Feat.Slain ? b == me ? "YOU HAVE BEEN SLAIN" : ours ? a == me ? "ENEMY SLAIN" : "ENEMY DOWN" : "ALLY SLAIN" : FeatT[i]; int n = Pips[i]; plate.t.rectTransform.anchoredPosition = new Vector2(0, n > 0 ? 4 : 0); var s = A.Ic("kc" + Crest[i]); plate.crest.sprite = s; float w = 104 + Mathf.Min(n, 8) * 7; plate.crest.rectTransform.sizeDelta = new Vector2(w, w * s.rect.height / s.rect.width); plate.crest.rectTransform.anchoredPosition = new Vector2(0, PH / 2 + w * .2f);
    for (int j = 0; j < 8; j++) { var d = plate.pips[j]; d.enabled = j < n; d.color = Tint[i]; d.rectTransform.anchoredPosition = new Vector2((j - (n - 1) / 2f) * 13, -19); }
  }
}
