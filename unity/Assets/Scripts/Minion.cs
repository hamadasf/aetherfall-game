using UnityEngine;
public class Minion : Unit {
  public bool ranged; Transform body; float cd, t, lunge; Unit tg; float seek;
  public void Init(GameObject m, Material mat, int team, bool r) { this.team = team; ranged = r; hp = mhp = r ? 420 : 640; radius = .42f; height = 1.6f; m.transform.SetParent(transform, false); m.transform.localScale = Vector3.one * .8f; body = m.transform; foreach (var q in m.GetComponentsInChildren<Renderer>()) q.sharedMaterial = mat; t = Random.value * 9; Bind(); }
  protected override void Update() {
    base.Update(); if (Dead) return; float dt = Time.deltaTime; cd -= dt; t += dt; seek -= dt; if (seek <= 0 || (tg && tg.Dead)) { seek = .3f; tg = Nearest(transform.position, team, ranged ? 6.5f : 5, u => u.isHero ? 2 : u.isTower ? 1 : 0); }
    float s = team == 0 ? 1 : -1; Vector3 d = tg ? Flat(tg.transform.position - transform.position) : new Vector3(s, 0, 0); bool go = !tg || d.magnitude > tg.radius + (ranged ? 5.2f : 1.2f);
    if (go) { Vector3 w = d.normalized; foreach (var u in All) if (u is Minion && u != this && !u.Dead) { Vector3 q = Flat(transform.position - u.transform.position); float m = q.magnitude; if (m < .95f && m > .01f) w += q / m * (.95f - m) * 1.6f; } Move(w, 3.4f * dt); d = w; }
    else if (cd <= 0) { cd = 1.25f; lunge = 1; if (ranged) Game.I.Shoot(this, tg, 34, new Color(.5f, .75f, 1), .5f); else tg.Hit(28, this, false, Color.white); }
    lunge = Mathf.Max(0, lunge - dt * 4); transform.rotation = Quaternion.Slerp(transform.rotation, Quaternion.LookRotation(d), dt * 10);
    body.localPosition = new Vector3(0, go ? Mathf.Abs(Mathf.Sin(t * 9)) * .1f : 0, Mathf.Sin(lunge * Mathf.PI) * .35f); body.localRotation = Quaternion.Euler(Mathf.Sin(lunge * Mathf.PI) * 24, 0, go ? Mathf.Sin(t * 9) * 5 : 0);
  }
  protected override void Die(Unit by) { Game.I.fx.Puff(transform.position + Vector3.up * .7f, team == 0 ? new Color(.4f, .7f, 1) : new Color(1, .45f, .35f)); if (by == Game.I.me) Game.I.gold += 40; Destroy(gameObject); }
}
public class Tower : Unit {
  float cd; Unit tg;
  public void Init(GameObject m, Material mat, int team, float h) { this.team = team; isTower = true; hp = mhp = 9000; radius = 1.5f; height = h; m.transform.SetParent(transform, false); foreach (var q in m.GetComponentsInChildren<Renderer>()) q.sharedMaterial = mat; Bind(); }
  protected override void Update() { base.Update(); if (Dead) return; cd -= Time.deltaTime; if (cd > 0) return; if (!tg || tg.Dead || Flat(tg.transform.position - transform.position).magnitude > 9) tg = Nearest(transform.position, team, 8, u => u.isHero ? 20 : 0); if (tg) { cd = 1.1f; Game.I.Shoot(this, tg, tg.isHero ? 260 : 190, team == 0 ? new Color(.35f, .75f, 1) : new Color(1, .4f, .3f), 1.5f); } }
  protected override void Die(Unit by) { Game.I.fx.Boom(transform.position, 6, team == 0 ? Color.cyan : Color.red); Game.I.Shake(.6f); gameObject.SetActive(false); }
}
