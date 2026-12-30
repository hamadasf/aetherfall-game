using UnityEngine;
using System.Collections.Generic;
/// What a piece of equipment does beyond its numbers. Each has its own rule; the words of the rule stand beside it in Items.
public partial class Hero {
  readonly HashSet<string> worn = new HashSet<string>(); public bool Worn(string id) => worn.Contains(id); float outAt = -9, relicT, angelT, chalT, bellT, auraT; int fourth;
  public float RelicWait => Worn("relic") ? Mathf.Max(0, relicT - Time.time) : -1;
  /// harm on its way out
  float Edged(Unit u, float d, bool basic) {
    if (worn.Count == 0) return d; if (Worn("phantom") && !u.isTower && Time.time - outAt > 5) { d *= 1.2f; if (Game.I.Near(P) < 20) G.Boomlet(u.P, new Color(.6f, .3f, 1)); } if (Worn("claw") && (u is Minion || u.wild)) d *= 1.25f; if (basic && !u.isTower) { if (Worn("quiver") && ++fourth % 4 == 0) d *= 1.6f; if (Worn("xbow")) d += Mathf.Min(u.hp * .03f, u.isHero ? 400 : 60); } if (!u.isTower) outAt = Time.time; return d;
  }
  /// what stays behind after a blow or a skill has landed
  void Landed(Unit u, bool basic) {
    if (worn.Count == 0 || !u || u.Dead || u.isTower) return; var h = u as Hero; if (h) { if (Worn("venom")) h.Sour(3); if (Worn("sunspear")) h.Rend(.03f, 4); if (basic && Worn("gaunt")) h.Slow(.15f, 1.2f); }
    if (basic && Worn("feather")) Haste(.08f, 1.5f); if (basic && Worn("blaze")) u.Sear(this, 14 + lvl * 3, 3); if (!basic && Worn("ember")) u.Sear(this, 16 + lvl * 3 + Sum.ap * .07f, 3);
  }
  float sourT; public void Sour(float t) { sourT = Time.time + t; } float Well => Time.time < sourT ? .6f : 1;
  /// harm on its way in
  float Borne(float d, Unit by) { if (worn.Count == 0) return d; if (Worn("horn") && hp < mhp * .5f) d *= .85f; if (Worn("bark") && by && by.wild) d *= .7f; return d; }
  protected override float Scorch(float d) { if (Game.I.over >= 0) return 0; calm = 0; d *= 120 / Mathf.Max(70, 120 + kit.arm + Sum.arm); Taken += d; if (searFrom is Hero h) { lastBy = h; lastAt = Time.time; h.dealt += d; } if (shield > 0) { float q = Mathf.Min(shield, d); shield -= q; d -= q; } return d >= hp && Spared(d) ? 0 : d; }
  /// the blow that would have killed him, once in three minutes
  bool Spared(float d) { if (!Worn("relic") || d < hp + shield || Time.time < relicT) return false; relicT = Time.time + 180; hp = mhp * .25f; Ward(mhp * .2f, 4); Haste(.25f, 2); if (Game.I.Near(P) < 22) { G.Beam(P, 1.8f, new Color(.8f, .5f, 1)); G.Ring(P, 2.8f, new Color(1, .82f, .4f)); Snd.Play("shield", .9f, P); } return true; }
  /// a skill has been cast
  void Chanted(int i) {
    if (worn.Count == 0) return; if (i == 2 && Worn("hour")) { cd[0] *= .7f; cd[1] *= .7f; } if (Worn("harp")) foreach (var h in Friends(P, 8)) h.Haste(.1f, 2);
    if (Worn("chalice") && Time.time > chalT) { chalT = Time.time + 8; Heal(mhp * .04f, true); var w = Weakest(8); if (w) w.Heal(w.mhp * .04f, true); }
  }
  /// a foe fell to him or to his friends beside him
  public void Reaped() { if (Dead) return; if (Worn("wolf")) { Haste(.2f, 4); Heal(mhp * .06f, true); } if (Worn("rwing")) Heal(mhp * .12f, true); }
  void Carried() {
    if (worn.Count == 0 || Time.time < auraT) return; auraT = Time.time + .5f; if (Worn("bark") && calm > 5) Heal(mhp * .004f, false); if (Worn("lotus")) foreach (var h in Friends(P, 8)) h.Heal(h.mhp * .003f, false);
    if (Worn("angel") && hp < mhp * .3f && Time.time > angelT) { angelT = Time.time + 60; Ward(mhp * .15f, 4); Haste(.2f, 3); if (Game.I.Near(P) < 20) { G.Ring(P, 2.4f, Color.white); Snd.Play("shield", .7f, P); } }
    if (Worn("bell") && Time.time > bellT) { var w = Weakest(10); if (w && w.hp < w.mhp * .35f) { bellT = Time.time + 45; w.Ward(240 + lvl * 25, 4); if (Game.I.Near(w.P) < 20) { G.Ring(w.P, 2.4f, new Color(.45f, .75f, 1)); Snd.Play("shield", .7f, w.P); } } }
  }
}
public partial class Hero {
  /// puts on each thing in turn and measures what its rule does
  public static System.Collections.IEnumerator Proof(string dir) {
    var W = Game.I; System.IO.Directory.CreateDirectory(dir); var sb = new System.Text.StringBuilder(); Hero m = W.me, e = W.heroes[5], f = W.heroes[1]; foreach (var h in W.heroes) { h.bot = false; h.auto = false; h.wantAtk = false; h.input = Vector3.zero; } yield return new WaitForSecondsRealtime(1); Vector3 at = World.Along(1, World.Len[1] * .5f - 4, out var dir_);
    void Put(params string[] id) { foreach (var h in W.heroes) { h.gold = 0; h.bag.Clear(); h.Count(); } foreach (var i in id) m.bag.Add(Items.Get(i)); m.Count(); m.Revive(at); e.Revive(at + dir_ * 2); f.Revive(at - dir_ * 2); m.outAt = Time.time; m.fourth = 0; m.relicT = m.angelT = m.chalT = m.bellT = 0; m.hasteT = e.sourT = 0; e.mhp = e.hp = 1e5f; e.guard = m.guard = f.guard = false; foreach (var u in All.ToArray()) if (u is Minion) u.Hit(1e7f, null, false, Color.white, 0); }
    void Say(string n, float got, float lo, float hi) => sb.AppendLine($"{(got >= lo && got <= hi ? "ok  " : "BAD ")} {n}: {got:0.000} (wanted {lo:0.000} to {hi:0.000})");
    Put("phantom"); m.outAt = Time.time - 6; Say("phantom first blow", m.Edged(e, 100, true), 119, 121); Say("phantom second blow", m.Edged(e, 100, true), 99, 101);
    Put("quiver"); float s = 0; for (int i = 0; i < 4; i++) s = m.Edged(e, 100, true); Say("quiver fourth", s, 159, 161); Put("xbow"); e.hp = 5000; Say("xbow", m.Edged(e, 100, true), 249, 251);
    { var b = Beast.Make(3, at + dir_ * 5); Put("claw"); Say("claw on beast", m.Edged(b, 100, true), 124, 126); Put("bark"); Say("bark against beast", m.Borne(100, b), 69, 71); Destroy(b.gameObject); Unit.All.Remove(b); }
    Put("horn"); Say("horn full", m.Borne(100, e), 99, 101); m.hp = m.mhp * .4f; Say("horn low", m.Borne(100, e), 84, 86);
    Put("blaze"); float h0 = e.Taken; m.Landed(e, true); yield return new WaitForSeconds(3.6f); Say("blaze burns", e.Taken - h0, 20, 80); Put("ember"); h0 = e.Taken; m.Landed(e, false); yield return new WaitForSeconds(3.6f); Say("ember burns", e.Taken - h0, 20, 100);
    Put("venom"); e.hp = 5e4f; h0 = e.hp; e.Heal(1000, false); Say("heal clean", e.hp - h0, 999, 1001); m.Landed(e, true); h0 = e.hp; e.Heal(1000, false); Say("heal poisoned", e.hp - h0, 599, 601);
    Put("gaunt"); m.Landed(e, true); Say("gaunt slows", e.Sp, .84f, .86f); yield return new WaitForSeconds(1.4f); Say("gaunt ends", e.Sp, .99f, 1.01f); Put("sunspear"); float d1; h0 = e.hp; e.Hit(1000, null, false, Color.white, 1); d1 = h0 - e.hp; for (int i = 0; i < 12; i++) m.Landed(e, true); h0 = e.hp; e.Hit(1000, null, false, Color.white, 1); Say("sunspear wears", (h0 - e.hp) / d1, 1.29f, 1.31f);
    Put("feather"); m.Landed(e, true); Say("feather haste", m.hasteT > 0 ? m.hasteK : 0, .079f, .081f); Put("rwing"); m.hp = m.mhp * .3f; h0 = m.hp; m.Reaped(); Say("rwing", (m.hp - h0) / m.mhp, .119f, .121f); Put("wolf"); m.hp = m.mhp * .3f; h0 = m.hp; m.Reaped(); Say("wolf heals", (m.hp - h0) / m.mhp, .059f, .061f); Say("wolf haste", m.hasteK, .199f, .201f);
    Put("hour"); m.cd[0] = 10; m.cd[1] = 10; m.Chanted(2); Say("hour", m.cd[0], 6.99f, 7.01f); Put("harp"); f.hasteT = 0; m.Chanted(0); Say("harp on friend", f.hasteT > 0 ? f.hasteK : 0, .099f, .3f); Put("chalice"); m.hp = m.mhp * .5f; f.hp = f.mhp * .5f; h0 = f.hp; m.Chanted(0); Say("chalice on friend", (f.hp - h0) / f.mhp, .039f, .041f);
    Put("lotus"); f.hp = f.mhp * .5f; h0 = f.hp; f.calm = 0; yield return new WaitForSeconds(4); float w1 = (f.hp - h0) / f.mhp; Put(); f.hp = f.mhp * .5f; f.calm = 0; h0 = f.hp; yield return new WaitForSeconds(4); Say("lotus on friend", w1 - (f.hp - h0) / f.mhp, .015f, .035f);
    Put("bell"); f.hp = f.mhp * .3f; yield return new WaitForSeconds(.8f); Say("bell shields friend", f.shield, 200, 900); Put("angel"); m.hp = m.mhp * .25f; yield return new WaitForSeconds(.8f); Say("angel shield", m.shield / m.mhp, .149f, .151f);
    Put("relic"); m.Hit(1e6f, e, false, Color.white, 1); Say("relic saves", m.Dead ? 0 : m.hp / m.mhp, .24f, .26f); m.shield = 0; m.Hit(1e6f, e, false, Color.white, 1); Say("relic only once", m.Dead ? 1 : 0, 1, 1); Put(); m.Hit(1e6f, e, false, Color.white, 1); Say("no relic, he falls", m.Dead ? 1 : 0, 1, 1);
    Put(); m.Give(1, 75 * .92f); m.Give(2, 75 * .4f); m.guard = true; yield return new WaitForSecondsRealtime(1); int n = 0; foreach (char c in "?amdsjr") { if (c != '?') W.hud.ShopAt(c); yield return new WaitForSecondsRealtime(.5f); yield return new WaitForEndOfFrame(); ScreenCapture.CaptureScreenshot($"{dir}/g_{n++}.png"); }
    System.IO.File.WriteAllText(dir + "/gear.txt", sb.ToString()); yield return new WaitForSecondsRealtime(.6f); Application.Quit();
  }
}
