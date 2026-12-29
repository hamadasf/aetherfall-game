using UnityEngine;
/// Kaylor: the legs run while the arms cut, one move flows into the next, the blow lands on the frame the blade arrives.
public class Hero : Unit {
  public Color tint = new Color(1f, .42f, .12f); public float speed = 5.4f; public Vector3 input; public bool wantAtk; public float[] cd = new float[3], cdm = { 6, 9, 24 };
  Animation an; float cdA, act, hitAt = -1, dead, leap = -1; int combo; System.Action onHit; Unit tg; float yaw, vel, turnV; public bool bot; string up = ""; Ribbon rib; Vector3 home; float dashT, fireT; Vector3 dashV, lastV, lean, leanV, flin, flinV, pos0; Transform model, wp, head, neck, chest, spine, fL, fR; float look, fl0, fr0; bool dnL, dnR;
  static readonly string[] U = { "atk1", "atk2", "skill1", "skill2" };
  public void Init(GameObject m, VAssets A, int team, bool bot) {
    this.team = team; this.bot = bot; isHero = true; hp = mhp = 3200; radius = .55f; height = 2.75f; home = transform.position; model = m.transform; model.SetParent(transform, false); model.localScale *= 1.32f; yaw = team == 0 ? 90 : -90; transform.rotation = Quaternion.Euler(0, yaw, 0);
    foreach (var r in m.GetComponentsInChildren<Renderer>()) { bool w = r.name.StartsWith("sword"); r.sharedMaterial = w ? A.sword : team == 0 ? A.azar : A.azarRed; if (r is SkinnedMeshRenderer s) { s.localBounds = new Bounds(Vector3.zero, Vector3.one * 9); s.skinnedMotionVectors = false; s.quality = SkinQuality.Bone4; } }
    foreach (var a in m.GetComponentsInChildren<Animation>()) DestroyImmediate(a);
    Transform root = null; foreach (var t in m.GetComponentsInChildren<Transform>()) if (t.name == "root") root = t; an = root.parent.gameObject.AddComponent<Animation>(); an.playAutomatically = false; an.cullingType = AnimationCullingType.AlwaysAnimate;
    // the cloth and the hair are measured in the rest pose, before the first clip moves anything
    gameObject.AddComponent<Cloak>().Init(root); gameObject.AddComponent<Sway>().Init(root);
    foreach (var c in A.clips) { if (!c) continue; an.AddClip(c, c.name); var s = an[c.name]; s.wrapMode = c.name == "idle" || c.name == "run" ? WrapMode.Loop : WrapMode.ClampForever; }
    spine = Find(root, "spine"); foreach (var n in U) if (an[n]) { an.AddClip(an[n].clip, n + "_u"); var s = an[n + "_u"]; s.layer = 2; s.wrapMode = WrapMode.ClampForever; s.AddMixingTransform(spine, true); an[n].layer = 1; }
    foreach (var n in new[] { "ult", "die", "stun" }) if (an[n]) an[n].layer = 3; wp = Find(root, "wpR"); head = Find(root, "head"); neck = Find(root, "neck"); chest = Find(root, "chest"); fL = Find(root, "anL"); fR = Find(root, "anR");
    an.Play("idle"); rib = Ribbon.Make(wp, A.slash, tint, .32f, 1.12f); pos0 = transform.position; Bind();
  }
  public void Revive(Vector3 at) { hp = mhp; dead = 0; act = 0; kb = Vector3.zero; transform.position = at; EndAct(); an.Stop(); an.Play("idle"); }
  static Transform Find(Transform t, string n) { foreach (var q in t.GetComponentsInChildren<Transform>()) if (q.name == n) return q; return t; }
  void Act(string n, float len, float hit, System.Action f) { act = len; hitAt = hit; onHit = f; bool mv = input.sqrMagnitude > .02f; up = n; rib.on = n != "stun"; if (an[n + "_u"]) { an[n + "_u"].time = 0; an.CrossFade(n + "_u", .07f, PlayMode.StopSameLayer); if (!mv) { an[n].time = 0; an.CrossFade(n, .08f, PlayMode.StopSameLayer); } } else { an[n].time = 0; an.CrossFade(n, .08f, PlayMode.StopSameLayer); } }
  void EndAct() { foreach (var n in new[] { up, up + "_u" }) if (up != "" && an[n]) an.Blend(n, 0, .2f); up = ""; rib.on = false; }
  void Face(Vector3 d) { d = Flat(d); if (d.sqrMagnitude > .001f) yaw = Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; }
  /// how far each skill goes: the crack, the dash, the leap
  public const float R1 = 6.2f, R2 = 4.8f, R3 = 5.4f; float far = 2; Vector3 leapV;
  public Unit Target(int i) => Nearest(transform.position, team, i == 1 ? 9 : 7, u => u.isHero ? -4 : u.isTower ? 1000 : 0) is Unit w && !w.isTower ? w : null;
  public float Facing => yaw; public float DeadFor => Dead ? dead : 0;
  /// aim: the way chosen by hand; without it the skill finds its own target
  public bool Cast(int i, Vector3? aim = null, float dist = 0) {
    if (Dead || cd[i] > 0 || up == "ult") return false; var t = Target(i); if (aim.HasValue) { Face(aim.Value); far = dist; } else if (t) { Vector3 q = t.transform.position - transform.position; Face(q); far = Flat(q).magnitude; } else far = 3;  if (aim.HasValue || t) { } else if (input.sqrMagnitude > .02f) Face(input);
    Vector3 f = Quaternion.Euler(0, yaw, 0) * Vector3.forward; cd[i] = cdm[i]; var g = Game.I.fx; Snd.Play("s" + (i + 1), .7f, transform.position); if (this == Game.I.me) { if (i == 2) { Snd.Talk("k5", 1, true); Snd.Play("v_ult", .55f, transform.position); } else if (Random.value < .4f && Time.time > lineT) { lineT = Time.time + 14; Snd.Talk(i == 0 ? "k3" : "k4", .95f, true); } else Snd.Talk("v_atk" + Random.Range(0, 4), .85f); } else Snd.Play(i == 2 ? "v_ult" : "v_atk" + Random.Range(0, 3), .5f, transform.position, .82f);
    if (i == 0) { fireT = .5f; Act("skill1", .62f, .22f, () => { Vector3 o = transform.position; Snd.Play("x1", 1, o); g.Slash(o + Vector3.up * 1.1f, yaw, 3.6f, tint, 0, 62); Game.I.Shake(.22f, f); Game.I.Stop(.03f); for (int k = 0; k < 4; k++) { float d = 1.3f + k * 1.25f; int q = k; g.After(k * .055f, () => { g.Burst(o + f * d, f, .8f + q * .16f, tint); Area(o + f * d, 1.15f + q * .12f, 105, 8, o); }); } }); }
    if (i == 1) { dashT = .2f; dashV = f * 24; fireT = .55f; Act("skill2", .6f, .2f, () => { Snd.Play("x2", 1, transform.position); g.Slash(transform.position + Vector3.up * 1.2f, yaw, 3.3f, tint, 180, 8); g.After(.05f, () => g.Slash(transform.position + Vector3.up * .8f, yaw + 70, 3f, tint, 0, 16)); g.Ring(transform.position, 3.2f, tint); g.Leaves(transform.position, 2.4f, 10, 5); g.Dust(transform.position, 1.8f, 7); Area(transform.position, 3.2f, 240, 9); Game.I.Shake(.2f, f); Game.I.Stop(.045f); }); }
    if (i == 2) { fireT = 1.1f; g.Gather(transform.position + Vector3.up * 1.6f, 3.4f, tint); leap = 0; leapV = f * (Mathf.Clamp(far, 2, R3) - 2) / .48f; Act("ult", 1.1f, .5f, () => { Vector3 o = transform.position + f * 2f; g.Boom(o, 5f, tint); g.Slash(transform.position + Vector3.up, yaw, 5f, tint, 0, 74); Area(o, 5f, 620, 14, o); Game.I.Shake(.62f, Vector3.down); Game.I.Stop(.09f); Game.I.Punch(1); Snd.Play("x3", 1.1f, o); Snd.Play("boom", .5f, o); }); }
    return true;
  }
  float lineT, hurtT; public int kills;
  void Area(Vector3 p, float r, float d, float push, Vector3? from = null) { foreach (var u in All.ToArray()) if (u.team != team && !u.Dead && !u.isTower && Flat(u.transform.position - p).magnitude < r + u.radius) u.Hit(d * Random.Range(.94f, 1.06f), this, false, new Color(1, .32f, .25f), push, from); }
  void Bot() {
    var t = Nearest(transform.position, team, 9, u => u.isHero ? -2 : u.isTower ? 3 : 0); bool low = hp < mhp * .25f; float s = team == 0 ? 1 : -1; if (low) { input = Flat(home - transform.position).normalized; wantAtk = false; if (Flat(home - transform.position).magnitude < 2) { hp = Mathf.Min(mhp, hp + mhp * .2f * Time.deltaTime); input = Vector3.zero; } return; }
    if (!t) { input = new Vector3(s, 0, -transform.position.z * .1f); wantAtk = false; return; }
    Vector3 d = Flat(t.transform.position - transform.position); input = d.magnitude > t.radius + 1.7f ? d.normalized : Vector3.zero; wantAtk = true; if (d.magnitude < 5 && act <= 0 && Random.value < Time.deltaTime * 1.4f) Cast(Random.Range(0, 3));
  }
  public override void Knock(Vector3 v) { base.Knock(v * .45f); if (v.magnitude > 3 && Time.time > hurtT && !Dead) { hurtT = Time.time + 1.6f; if (this == Game.I.me) Snd.Talk(Random.value < .5f ? "v_hurt" : "v_hurt1", .8f); else Snd.Play("v_hurt", .4f, transform.position, .82f); } if (v.magnitude > 1.8f) flinV += Vector3.Cross(Vector3.up, v.normalized) * Mathf.Min(340, 90 + v.magnitude * 22); }
  protected override void Update() {
    base.Update(); float dt = Time.deltaTime; for (int i = 0; i < 3; i++) cd[i] = Mathf.Max(0, cd[i] - dt); cdA -= dt;
    if (Dead) { dead -= dt; if (dead <= 0) { Revive(home); if (this == Game.I.me) Snd.Talk("k2", 1, true); Game.I.fx.Ring(home, 3, tint); Game.I.fx.Gather(home + Vector3.up, 3, tint); } return; }
    if (bot) Bot(); var fx = Game.I.fx;
    if (act > 0) { act -= dt; if (hitAt >= 0) { hitAt -= dt; if (hitAt < 0) { onHit?.Invoke(); } } if (act <= 0) EndAct(); }
    if (leap >= 0) { leap += dt; float k = leap / .5f; if (k < 1) Move(leapV, leapV.magnitude * dt); if (k >= 1) { leap = -1; model.localPosition = Vector3.zero; } else { model.localPosition = Vector3.up * (k < .6f ? Mathf.Sin(k / .6f * Mathf.PI * .5f) : Mathf.Cos((k - .6f) / .4f * Mathf.PI * .5f)) * 1.9f; } }
    if (dashT > 0) { dashT -= dt; Move(dashV, dashV.magnitude * dt); fx.Flame(transform.position + Vector3.up * .3f, -dashV * .05f, 1.7f, .4f); fx.Step(transform.position, dashV * .4f); if (Random.value < dt * 26) fx.Scorch(transform.position, .7f, tint, 1.1f); }
    // the blade burns: a little always, a lot in a skill
    fireT -= dt; float rate = fireT > 0 ? 60 : 7; if (Random.value < rate * dt) { Vector3 b = wp.TransformPoint(0, 0, Random.Range(.3f, 1.1f)); if (fireT > 0) fx.Flame(b, Vector3.up * .6f, .75f, .28f); fx.Ember(b, tint); }
    bool root = up == "ult"; float want = root ? 0 : Mathf.Min(1, input.magnitude) * speed; vel = Mathf.MoveTowards(vel, want, dt * (want > vel ? 30 : 38)); bool mv = vel > .4f && input.sqrMagnitude > .01f; if (mv && dashT <= 0) { Move(input, vel * dt); if (act <= 0) Face(input); }
    // bodies take up room: push past soldiers rather than walk through them
    foreach (var u in All) if (u != this && !u.isTower && !u.Dead) { Vector3 q = Flat(transform.position - u.transform.position); float m = q.magnitude, w = radius + u.radius - .1f; if (m < w && m > .01f) { q *= (w - m) / m; if (u.isHero) transform.position += q * .5f; else { transform.position += q * .25f; u.transform.position -= q * .6f; } } }
    if (wantAtk && cdA <= 0 && act <= 0) {
      tg = Nearest(transform.position, team, 6, u => u.isHero ? -1.5f : u.isTower ? 2 : 0);
      if (tg) { float d = Flat(tg.transform.position - transform.position).magnitude - tg.radius; if (d > 1.9f) { if (!bot && input.sqrMagnitude < .02f) { Vector3 q = tg.transform.position - transform.position; Face(q); Move(q, speed * dt); vel = speed; mv = true; } } else Swing(); } else if (!bot) Swing();
    }
    float y = Mathf.SmoothDampAngle(transform.eulerAngles.y, yaw, ref turnV, .06f); transform.rotation = Quaternion.Euler(0, y, 0);
    string bs = mv ? "run" : "idle"; if (!an.IsPlaying(bs) || an[bs].weight < .99f) an.CrossFade(bs, .16f, PlayMode.StopSameLayer); an["run"].speed = Mathf.Max(.55f, vel / 5.4f / 1.12f);
    if (mv && up != "" && an[up].enabled && an[up].layer == 1) an.Blend(up, 0, .1f);
  }
  /// weight: he leans into a start, back into a stop and over into a turn; a blow bends him; his eyes follow the enemy
  void LateUpdate() {
    if (!model) return; float dt = Mathf.Min(Time.deltaTime, .034f); if (dt <= 0) return; Vector3 v = (transform.position - pos0) / dt; pos0 = transform.position; if (v.magnitude > 40) v = lastV; Vector3 a = (v - lastV) / dt; lastV = Vector3.Lerp(lastV, v, .5f); a = transform.InverseTransformDirection(Vector3.ClampMagnitude(a, 60)); float sp = Mathf.Clamp01(vel / 5.4f);
    Vector3 want = Dead ? Vector3.zero : new Vector3(Mathf.Clamp(a.z * .32f, -13, 13) + sp * 3, 0, Mathf.Clamp(-turnV * .035f * sp, -13, 13)); leanV += ((want - lean) * 130 - leanV * 17) * dt; lean += leanV * dt; model.localRotation = Quaternion.Euler(lean); if (Dead) return;
    flinV += (-flin * 210 - flinV * 17) * dt; flin += flinV * dt; if (flin.sqrMagnitude > .01f) { float m = Mathf.Min(flin.magnitude, 26); Quaternion q = Quaternion.AngleAxis(m * .55f, flin); spine.rotation = q * spine.rotation; chest.rotation = q * chest.rotation; }
    float w = 0; if (up == "" && act <= 0) { var t = Nearest(transform.position, team, 8, u => u.isHero ? -4 : 0); if (t) { Vector3 d = transform.InverseTransformDirection(Flat(t.transform.position - transform.position)); w = Mathf.Clamp(Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg, -62, 62); if (d.z < -.5f * Mathf.Abs(d.x)) w = 0; } } look = Mathf.Lerp(look, w, 1 - Mathf.Exp(-7 * dt)); neck.rotation = Quaternion.AngleAxis(look * .4f, Vector3.up) * neck.rotation; head.rotation = Quaternion.AngleAxis(look * .5f, Vector3.up) * head.rotation;
    if (vel > 2) { Foot(fL, ref dnL, v); Foot(fR, ref dnR, v); }
  }
  void Foot(Transform f, ref bool dn, Vector3 v) { bool d = f.position.y < .27f; if (d && !dn) { Vector3 p = f.position; p.y = 0; Game.I.fx.Step(p, v); if (this == Game.I.me) Snd.Play("step" + Random.Range(0, 2), .22f, p); } dn = d; }
  void Swing() {
    if (tg) Face(tg.transform.position - transform.position); combo ^= 1; cdA = .78f; bool crit = Random.value < .22f; var t = tg; int cb = combo; Snd.Play("swing" + combo, .55f, transform.position); if (Random.value < .45f) { if (this == Game.I.me) Snd.Talk("v_atk" + Random.Range(0, 4), .55f); else Snd.Play("v_atk" + Random.Range(0, 3), .28f, transform.position, .82f); } if (t && input.sqrMagnitude < .02f) { float gap = Flat(t.transform.position - transform.position).magnitude - t.radius; if (gap > 1.1f) kb = Quaternion.Euler(0, yaw, 0) * Vector3.forward * Mathf.Min(6, (gap - .9f) * 7); }
    Act(combo == 1 ? "atk1" : "atk2", .56f, .2f, () => { if (t && !t.Dead && Flat(t.transform.position - transform.position).magnitude < t.radius + 3f) { if (crit) Game.I.fx.Slash(transform.position + Vector3.up * 1.3f, yaw, 2.7f, tint, cb == 1 ? 0 : 180, 28); t.Hit(Random.Range(150, 172) * (crit ? 1.9f : 1), this, crit, new Color(1, .35f, .28f), crit ? 7 : 3.4f); if (this == Game.I.me) { Game.I.Stop(crit ? .075f : .04f); Game.I.Shake(crit ? .2f : .07f, Quaternion.Euler(0, yaw, 0) * Vector3.forward); if (crit) Game.I.Punch(.35f); } } });
  }
  protected override void Die(Unit by) { dead = 6; act = 0; leap = -1; model.localPosition = Vector3.zero; EndAct(); input = Vector3.zero; an.CrossFade("die", .1f, PlayMode.StopAll); bool mine = this == Game.I.me; if (mine) { Snd.Talk("v_die", 1, true); Game.I.fx.After(3.4f, () => { if (Dead) Snd.Talk("k8", .85f); }); Snd.Play("dead", .5f, transform.position); Snd.Tell("an_dead"); Game.I.hud.Banner("YOU HAVE BEEN SLAIN", new Color(1, .4f, .35f)); } else { Snd.Play("v_die", .8f, transform.position, .82f); Snd.Play("kill", .9f, Game.I.me.transform.position); if (by is Hero k) { k.kills++; Snd.Tell(k.kills == 1 ? "an_first" : "an_kill"); Game.I.hud.Banner(k.kills == 1 ? "FIRST BLOOD" : "ENEMY SLAIN", new Color(1, .82f, .4f)); if (k == Game.I.me) Game.I.fx.After(1.7f, () => Snd.Talk(Random.value < .5f ? "k6" : "k7", 1, true)); } } Game.I.fx.After(.75f, () => Game.I.fx.Dust(transform.position, 1.2f, 8)); }
}
