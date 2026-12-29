using UnityEngine;
using System.Collections.Generic;
/// Anything that can be struck: a hero, a soldier, a tower.
public class Unit : MonoBehaviour {
  public static readonly List<Unit> All = new List<Unit>();
  public int team; public float hp = 100, mhp = 100, radius = .6f, height = 2f; public bool isHero, isTower;
  Renderer[] rs; MaterialPropertyBlock mb; float fl; Color fc; static readonly int F = Shader.PropertyToID("_Flash");
  public bool Dead => hp <= 0;
  protected virtual void Awake() { All.Add(this); mb = new MaterialPropertyBlock(); }
  void OnDestroy() { All.Remove(this); }
  public void Bind() { rs = GetComponentsInChildren<Renderer>(); }
  public virtual void Hit(float d, Unit by, bool crit, Color c) {
    if (Dead) return; hp -= d; fl = by is Hero ? .5f : .3f; fc = c;
    Vector3 dir = by ? (transform.position - by.transform.position).normalized : Vector3.zero;
    Game.I.fx.Hit(transform.position + Vector3.up * height * .55f - dir * radius * .7f, dir, crit, by is Hero h ? h.tint : new Color(1, .8f, .5f));
    if (by == Game.I.me || this == Game.I.me) Game.I.hud.Number(this, d, crit, this == Game.I.me);
    if (hp <= 0) { hp = 0; Die(by); }
  }
  protected virtual void Die(Unit by) { }
  protected virtual void Update() {
    if (fl <= 0 || rs == null) return; fl = Mathf.Max(0, fl - Time.deltaTime * (fl > .4f ? 2.6f : 5f)); Color c = fc; c.a = fl; mb.SetColor(F, c); foreach (var r in rs) if (r) r.SetPropertyBlock(fl > 0 ? mb : null);
  }
  public static Unit Nearest(Vector3 p, int team, float range, System.Func<Unit, float> bias = null) {
    Unit b = null; float bd = 1e9f; foreach (var u in All) { if (u.team == team || u.Dead) continue; float d = Flat(u.transform.position - p).magnitude - u.radius; if (d > range) continue; float s = d + (bias?.Invoke(u) ?? 0); if (s < bd) { bd = s; b = u; } } return b;
  }
  public static Vector3 Flat(Vector3 v) { v.y = 0; return v; }
  /// slide round towers instead of stopping at them
  public void Move(Vector3 dir, float dist) {
    if (dir.sqrMagnitude < 1e-6f) return; dir = Flat(dir).normalized; Vector3 p = transform.position;
    foreach (var t in All) { if (!t.isTower || t.Dead || t == this) continue; Vector3 a = Flat(t.transform.position - p); float m = t.radius + radius; if (a.magnitude > m + dist + .05f || Vector3.Dot(a, dir) <= 0) continue; float s = Vector3.Cross(a, dir).y >= 0 ? 1 : -1; Vector3 n = a.normalized; dir = new Vector3(n.z, 0, -n.x) * s; break; }
    p += dir * dist; p.x = Mathf.Clamp(p.x, -40, 40); p.z = Mathf.Clamp(p.z, -7.5f, 7.5f); transform.position = p;
  }
}
