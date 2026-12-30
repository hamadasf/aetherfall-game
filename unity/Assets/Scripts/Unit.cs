using UnityEngine;
using System.Collections.Generic;
/// Anything that can be struck: a hero, a soldier, a tower.
public class Unit : MonoBehaviour {
  public static readonly List<Unit> All = new List<Unit>();
  public int team; public float hp = 100, mhp = 100, radius = .6f, height = 2f; public bool isHero, isTower, guard, wild; float slowT, slowK; bool cold; public float Sp => slowT > 0 ? 1 - slowK : 1; public bool Slowed => slowT > 0; protected Vector3 kb;
  Renderer[] rs; MaterialPropertyBlock mb; float fl; Color fc; static readonly int F = Shader.PropertyToID("_Flash");
  public bool Dead => hp <= 0; public Vector3 P => transform.position; protected float stunT, dragT, dragS, dragH, rendT, rendK; Vector3 dragA, dragB; public bool Stunned => stunT > 0; public bool Dragged => dragT > 0;
  protected virtual void Awake() { All.Add(this); mb = new MaterialPropertyBlock(); }
  protected virtual void OnDestroy() { All.Remove(this); }
  protected void Unlist() => All.Remove(this);
  public void Bind() { rs = GetComponentsInChildren<Renderer>(); }
  public virtual void Knock(Vector3 v) { if (v.sqrMagnitude > kb.sqrMagnitude) kb = Flat(v); }
  /// push: how hard the blow throws, in metres a second
  public virtual void Hit(float d, Unit by, bool crit, Color c, float push = 2, Vector3? from = null) {
    if (Dead || guard) return; if (rendT > 0) d *= 1 + rendK; hp -= d; bool h = by is Hero; if (h && isHero) ((Hero)by).dealt += d; fl = h ? .5f : .3f; fc = c;
    Vector3 dir = from.HasValue ? Flat(transform.position - from.Value).normalized : by ? Flat(transform.position - by.transform.position).normalized : Vector3.zero; Vector3 at = transform.position + Vector3.up * height * .55f - dir * radius * .7f;
    if (Game.I.Near(at) < 22) Game.I.fx.Hit(at, dir, crit, h ? ((Hero)by).tint : new Color(1, .8f, .5f), h ? 1 : .45f); if (h && ((Hero)by).kit.Melee) Snd.Play("clang" + Random.Range(0, 3), crit ? .75f : .5f, at); if (h) Snd.Play(crit ? "crit" + Random.Range(0, 2) : "hit" + Random.Range(0, 3), crit ? .9f : .6f, at); Knock(dir * push);
    if (by == Game.I.me || this == Game.I.me) Game.I.hud.Number(this, d, crit, this == Game.I.me);
    if (hp <= 0) { hp = 0; Die(by); }
  }
  /// fire that keeps burning: d a second for t seconds; a new flame takes the place of the old one
  float searT, searD, searN; Unit searBy; protected Unit searFrom => searBy; public void Sear(Unit by, float d, float t) { if (Dead || guard || isTower) return; searBy = by; if (searT <= 0) searN = .5f; searD = d; searT = t; }
  protected virtual float Scorch(float d) => d;
  void Burnt(float dt) { searT -= dt; searN -= dt; if (searN > 0 || guard) return; searN = .5f; float d = Scorch(searD * .5f); if (d <= 0) return; hp -= d; if (Game.I.Near(P) < 20) Game.I.fx.Flame(P + Vector3.up * height * .4f, Vector3.up, 1, .4f, new Color(1, .45f, .15f)); if (searBy == Game.I.me || this == Game.I.me) Game.I.hud.Number(this, d, false, this == Game.I.me); if (hp <= 0) { hp = 0; searT = 0; Die(searBy); } }
  /// heavier feet for a while; the stronger slow wins
  public virtual void Slow(float k, float t) { if (Dead || isTower) return; bool fresh = slowT <= 0 || slowK <= .25f; if (slowT <= 0 || k >= slowK) slowK = k; slowT = Mathf.Max(slowT, t); if (fresh && k > .25f && Game.I.Near(transform.position) < 20) { Game.I.fx.Ring(transform.position, 1.5f, new Color(.35f, .65f, 1)); } }
  /// cannot move, strike or cast
  public void Unslow() { slowT = 0; }
  public virtual void Stun(float t, bool hard = false) { if (Dead || isTower) return; stunT = Mathf.Max(stunT, t); }
  /// carried through the air to another place
  public virtual void Drag(Vector3 to, float t, float high) { if (Dead || isTower) return; dragA = P; dragA.y = 0; dragB = to; dragB.y = 0; dragS = dragT = t; dragH = high; }
  public void Pull(Vector3 to, float v) { if (Dead || isTower || Dragged) return; Vector3 d = Flat(to - P); float m = Mathf.Min(d.magnitude, v * .3f); if (m > .05f) kb = d.normalized * m * 7.5f; }
  /// his armour is worn away for a while
  public void Rend(float k, float t) { rendK = Mathf.Min(.3f, (rendT > 0 ? rendK : 0) + k); rendT = t; }
  public virtual bool Hidden(int to) => false;
  protected virtual void Die(Unit by) { }
  protected virtual void Update() {
    if (searT > 0 && !Dead) Burnt(Time.deltaTime); if (Dead) searT = 0; if (rendT > 0) rendT -= Time.deltaTime; if (stunT > 0) { stunT -= Time.deltaTime; if (!Dead && Game.I.Near(P) < 20 && Random.value < Time.deltaTime * 22) { float a = Time.time * 7 + Random.Range(0, 3) * 2.1f; Game.I.fx.Tail(P + new Vector3(Mathf.Cos(a) * .45f, height + .15f, Mathf.Sin(a) * .45f), new Color(1, .85f, .35f), .32f); } }
    if (dragT > 0) { dragT -= Time.deltaTime; float k = Mathf.Clamp01(1 - dragT / dragS); Vector3 q = Vector3.Lerp(dragA, dragB, k); q = World.Out(q, radius); q.y = Mathf.Sin(k * Mathf.PI) * dragH; if (dragT <= 0) q.y = 0; transform.position = q; }
    if (kb.sqrMagnitude > .01f) { float m = kb.magnitude; if (!isTower) Move(kb / m, m * Time.deltaTime); kb *= Mathf.Exp(-7.5f * Time.deltaTime); }
    if (slowT > 0) { slowT -= Time.deltaTime; if (slowK > .25f && !Dead && Random.value < Time.deltaTime * 16 && Game.I.Near(transform.position) < 20) Game.I.fx.Chill(transform.position, radius); } bool ice = slowT > 0 && slowK > .25f && !Dead;
    if (rs == null || fl <= 0 && ice == cold) return; cold = ice; fl = Mathf.Max(0, fl - Time.deltaTime * (fl > .4f ? 2.6f : 5f)); bool h = fl > (ice ? .2f : 0); Color c = h ? fc : new Color(.25f, .5f, 1); c.a = h ? fl : .24f; mb.SetColor(F, c); foreach (var r in rs) if (r) r.SetPropertyBlock(h || ice ? mb : null);
  }
  public static Unit Nearest(Vector3 p, int team, float range, System.Func<Unit, float> bias = null, bool wild = false) {
    Unit b = null; float bd = 1e9f; foreach (var u in All) { if (u.team == team || u.Dead || u.guard || u.wild && !wild || u.Hidden(team)) continue; float d = Flat(u.transform.position - p).magnitude - u.radius; if (d > range) continue; float s = d + (bias?.Invoke(u) ?? 0); if (s < bd) { bd = s; b = u; } } return b;
  }
  public static Vector3 Flat(Vector3 v) { v.y = 0; return v; }
  /// slide round towers instead of stopping at them
  public void Move(Vector3 dir, float dist) {
    if (dir.sqrMagnitude < 1e-6f) return; dir = Flat(dir).normalized; Vector3 p = transform.position;
    foreach (var t in All) { if (!t.isTower || t.Dead || t == this) continue; Vector3 a = Flat(t.transform.position - p); float m = t.radius + radius; if (a.magnitude > m + dist + .05f || Vector3.Dot(a, dir) <= 0) continue; float s = Vector3.Cross(a, dir).y >= 0 ? 1 : -1; Vector3 n = a.normalized; dir = new Vector3(n.z, 0, -n.x) * s; break; }
    p += dir * dist; transform.position = World.Out(p, radius);
  }
}
