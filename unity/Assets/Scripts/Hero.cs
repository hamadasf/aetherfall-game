using UnityEngine;
/// Kaylor: the legs run while the arms cut, one move flows into the next, the blow lands on the frame the blade arrives.
public class Hero : Unit {
  public Color tint = new Color(1f, .55f, .2f); public float speed = 5.4f; public Vector3 input; public bool wantAtk; public float[] cd = new float[3], cdm = { 6, 9, 24 };
  Animation an; float cdA, act, hitAt = -1, side, dead; int combo; System.Action onHit; Unit tg; float yaw, vel, turnV; public bool bot; string up = ""; TrailRenderer trail; Vector3 home; float dashT; Vector3 dashV;
  static readonly string[] U = { "atk1", "atk2", "skill1", "skill2" };
  public void Init(GameObject model, VAssets A, int team, bool bot) {
    this.team = team; this.bot = bot; isHero = true; hp = mhp = 3200; radius = .55f; height = 2.75f; home = transform.position; model.transform.SetParent(transform, false); model.transform.localScale *= 1.32f; yaw = team == 0 ? 90 : -90;
    foreach (var r in model.GetComponentsInChildren<Renderer>()) { bool w = r.name.StartsWith("sword"); r.sharedMaterial = w ? A.sword : team == 0 ? A.azar : A.azarRed; if (r is SkinnedMeshRenderer s) s.updateWhenOffscreen = true; }
    foreach (var a in model.GetComponentsInChildren<Animation>()) DestroyImmediate(a);
    Transform root = null; foreach (var t in model.GetComponentsInChildren<Transform>()) if (t.name == "root") root = t; an = root.parent.gameObject.AddComponent<Animation>(); an.playAutomatically = false; an.cullingType = AnimationCullingType.AlwaysAnimate;
    foreach (var c in A.clips) { if (!c) continue; an.AddClip(c, c.name); var s = an[c.name]; s.wrapMode = c.name == "idle" || c.name == "run" ? WrapMode.Loop : WrapMode.ClampForever; }
    Transform spine = Find(root, "spine"); foreach (var n in U) if (an[n]) { an.AddClip(an[n].clip, n + "_u"); var s = an[n + "_u"]; s.layer = 2; s.wrapMode = WrapMode.ClampForever; s.AddMixingTransform(spine, true); an[n].layer = 1; }
    foreach (var n in new[] { "ult", "die", "stun" }) if (an[n]) an[n].layer = 3;
    an.Play("idle"); var tip = new GameObject("tip"); tip.transform.SetParent(Find(root, "wpR"), false); tip.transform.localPosition = new Vector3(0, 0, .95f); trail = tip.AddComponent<TrailRenderer>(); trail.time = .13f; trail.widthCurve = new AnimationCurve(new Keyframe(0, .55f), new Keyframe(1, .05f)); trail.sharedMaterial = A.glow; trail.startColor = tint; trail.endColor = new Color(tint.r, tint.g * .5f, 0, 0); trail.minVertexDistance = .05f; trail.emitting = false; trail.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; Bind();
  }
  static Transform Find(Transform t, string n) { foreach (var q in t.GetComponentsInChildren<Transform>()) if (q.name == n) return q; return t; }
  void Act(string n, float len, float hit, System.Action f) { act = len; hitAt = hit; onHit = f; bool mv = input.sqrMagnitude > .02f; up = n; trail.emitting = n != "stun"; if (an[n + "_u"]) { an[n + "_u"].time = 0; an.CrossFade(n + "_u", .07f, PlayMode.StopSameLayer); if (!mv) { an[n].time = 0; an.CrossFade(n, .08f, PlayMode.StopSameLayer); } } else { an[n].time = 0; an.CrossFade(n, .08f, PlayMode.StopSameLayer); } }
  void EndAct() { foreach (var n in new[] { up, up + "_u" }) if (up != "" && an[n]) an.Blend(n, 0, .2f); up = ""; trail.emitting = false; }
  void Face(Vector3 d) { d = Flat(d); if (d.sqrMagnitude > .001f) yaw = Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; }
  public bool Cast(int i) {
    if (Dead || cd[i] > 0 || up == "ult") return false; var t = Nearest(transform.position, team, i == 1 ? 9 : 7, u => u.isHero ? -4 : u.isTower ? 50 : 0); if (t) Face(t.transform.position - transform.position); else if (input.sqrMagnitude > .02f) Face(input);
    Vector3 f = Quaternion.Euler(0, yaw, 0) * Vector3.forward; cd[i] = cdm[i]; var g = Game.I.fx;
    if (i == 0) Act("skill1", .62f, .22f, () => { g.Slash(transform.position + Vector3.up * .9f, yaw, 3.6f, tint, 0); g.Wave(transform.position + f * 1.2f, f, tint); Area(transform.position + f * 2.4f, 3f, 290); Game.I.Shake(.16f); });
    if (i == 1) { dashT = .2f; dashV = f * 24; Act("skill2", .6f, .2f, () => { g.Slash(transform.position + Vector3.up, yaw, 3.2f, tint, 180); g.Ring(transform.position, 3.2f, tint); Area(transform.position, 3.2f, 240); Game.I.Shake(.14f); }); }
    if (i == 2) Act("ult", 1.05f, .5f, () => { g.Boom(transform.position + f * 2.2f, 5f, tint); g.Slash(transform.position + Vector3.up, yaw, 5f, new Color(1, .75f, .35f), 0); Area(transform.position + f * 2.2f, 5f, 620); Game.I.Shake(.42f); });
    return true;
  }
  void Area(Vector3 p, float r, float d) { foreach (var u in All.ToArray()) if (u.team != team && !u.Dead && Flat(u.transform.position - p).magnitude < r + u.radius) u.Hit(d * (u.isTower ? .5f : 1) * Random.Range(.94f, 1.06f), this, false, new Color(1, .32f, .25f)); }
  void Bot() {
    var t = Nearest(transform.position, team, 9, u => u.isHero ? -2 : u.isTower ? 3 : 0); bool low = hp < mhp * .25f; float s = team == 0 ? 1 : -1; if (low) { input = Flat(home - transform.position).normalized; wantAtk = false; if (Flat(home - transform.position).magnitude < 2) { hp = Mathf.Min(mhp, hp + mhp * .2f * Time.deltaTime); input = Vector3.zero; } return; }
    if (!t) { input = new Vector3(s, 0, -transform.position.z * .1f); wantAtk = false; return; }
    Vector3 d = Flat(t.transform.position - transform.position); input = d.magnitude > t.radius + 1.7f ? d.normalized : Vector3.zero; wantAtk = true; if (d.magnitude < 5 && act <= 0 && Random.value < Time.deltaTime * 1.4f) Cast(Random.Range(0, 3));
  }
  protected override void Update() {
    base.Update(); float dt = Time.deltaTime; for (int i = 0; i < 3; i++) cd[i] = Mathf.Max(0, cd[i] - dt); cdA -= dt;
    if (Dead) { dead -= dt; if (dead <= 0) { hp = mhp; transform.position = home; an.Stop(); an.Play("idle"); up = ""; Game.I.fx.Ring(home, 3, tint); } return; }
    if (bot) Bot();
    if (act > 0) { float a = act; act -= dt; if (hitAt >= 0) { hitAt -= dt; if (hitAt < 0) { onHit?.Invoke(); } } if (act <= 0) EndAct(); }
    if (dashT > 0) { dashT -= dt; Move(dashV, dashV.magnitude * dt); }
    bool root = up == "ult"; float want = root ? 0 : Mathf.Min(1, input.magnitude) * speed; vel = Mathf.MoveTowards(vel, want, dt * 42); bool mv = vel > .4f && input.sqrMagnitude > .01f; if (mv && dashT <= 0) { Move(input, vel * dt); if (act <= 0) Face(input); }
    if (wantAtk && cdA <= 0 && act <= 0) {
      tg = Nearest(transform.position, team, 6, u => u.isHero ? -1.5f : u.isTower ? 2 : 0);
      if (tg) { float d = Flat(tg.transform.position - transform.position).magnitude - tg.radius; if (d > 1.9f) { if (!bot && input.sqrMagnitude < .02f) { Vector3 q = tg.transform.position - transform.position; Face(q); Move(q, speed * dt); vel = speed; mv = true; } } else Swing(); } else if (!bot) Swing();
    }
    float y = Mathf.SmoothDampAngle(transform.eulerAngles.y, yaw, ref turnV, .055f); transform.rotation = Quaternion.Euler(0, y, 0);
    string b = mv ? "run" : "idle"; if (!an.IsPlaying(b) || an[b].weight < .99f) an.CrossFade(b, .16f, PlayMode.StopSameLayer); an["run"].speed = Mathf.Max(.55f, vel / 5.4f);
    if (mv && up != "" && an[up].enabled && an[up].layer == 1) an.Blend(up, 0, .1f);
  }
  void Swing() {
    if (tg) Face(tg.transform.position - transform.position); combo ^= 1; cdA = .78f; bool crit = Random.value < .22f; var t = tg; float yy = yaw;
    Act(combo == 1 ? "atk1" : "atk2", .56f, .2f, () => { Game.I.fx.Slash(transform.position + Vector3.up * 1.05f, yy, 2.5f, tint, combo == 1 ? 0 : 180); if (t && !t.Dead && Flat(t.transform.position - transform.position).magnitude < t.radius + 3f) { t.Hit(Random.Range(150, 172) * (crit ? 1.9f : 1), this, crit, new Color(1, .35f, .28f)); if (this == Game.I.me) Game.I.Stop(crit ? .07f : .035f); } });
  }
  protected override void Die(Unit by) { dead = 6; act = 0; EndAct(); input = Vector3.zero; an.CrossFade("die", .1f, PlayMode.StopAll); }
}
