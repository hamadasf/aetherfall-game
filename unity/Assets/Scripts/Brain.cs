using UnityEngine;
using System.Collections.Generic;
/// How a computer hero plays: holds his lane with his soldiers, counts heads before a fight, falls back when hurt, comes to a tower that is in danger.
public class Brain {
  readonly Hero h; float t, repath, lazy; readonly List<Vector3> path = new List<Vector3>(); int pi; Vector3 goal, asked; float stop; bool back; public string mode = ""; Unit tgt;
  public Brain(Hero h) { this.h = h; t = Random.value * .3f; } public void Wake() { path.Clear(); back = false; t = 0; }
  /// how clever this side is: 0 easy, 1 normal, 2 hard
  int wit => Game.I.wit[h.team]; float dodgeT, lookT, lairT, lairOff, gankOff; Vector3 dodge, lair; static float[] W(float a, float b, float c) => new[] { a, b, c }; static readonly float[] Low = W(.13f, .2f, .23f), Hurt = W(.24f, .36f, .42f), Dare = W(.62f, .88f, .93f), Quick = W(.28f, .55f, .82f), Luck = W(0, .25f, .5f);
  static float Dist(Vector3 a, Vector3 b) => Unit.Flat(a - b).magnitude;
  void Go(Vector3 g, float near, string m) { goal = g; stop = near; mode = m; }
  Vector3 OnLane(int l, float d, float side = 0) { Vector3 p = World.Along(l, Mathf.Clamp(d, 4, World.Len[l] - 4), out var f); return p + new Vector3(-f.z, 0, f.x) * side; }
  public void Think(float dt) {
    t -= dt; if (t <= 0) { t = wit == 0 ? .42f + Random.value * .2f : wit == 2 ? .13f + Random.value * .06f : .2f + Random.value * .1f; tgt = null; Decide(); } h.focus = tgt && !tgt.Dead ? tgt : null; h.wantAtk = h.focus; Vector3 p = h.transform.position; if (h.Recalling) { h.input = Vector3.zero; return; }
    // a shot is on its way to him: one step aside, if he has seen it
    if (dodgeT > 0) { dodgeT -= dt; h.wantAtk = false; h.input = dodge; path.Clear(); return; } if (wit > 0 && h.act <= 0 && (lookT -= dt) < 0) { lookT = .06f; if (Game.I.shots.Threat(h, Luck[wit], out var side)) { dodge = side; dodgeT = .26f; h.wantAtk = false; h.input = dodge; path.Clear(); return; } }
    if (wit > 0 && !h.kit.Melee && h.focus is Hero fo && fo.kit.Melee && Dist(p, fo.P) < 3.4f && h.CdA > .22f && h.act <= 0) { Vector3 aw = (p - fo.P).normalized + (World.Spawn[h.team] - p).normalized * .7f; h.input = Unit.Flat(aw).normalized; path.Clear(); return; }
    Vector3 g = h.focus ? h.focus.transform.position : goal; float near = h.focus ? h.focus.radius + (h.kit.Melee ? h.Reach_ * .84f : h.Reach_ * .93f) : stop; float m = Dist(p, g); if (m <= near) { h.input = Vector3.zero; path.Clear(); return; }
    repath -= dt; if (path.Count == 0 || repath <= 0 || Dist(asked, g) > 2.5f) { World.Path(p, g, path); pi = 0; asked = g; repath = 1.1f + Random.value * .4f; } while (pi < path.Count - 1 && Dist(p, path[pi]) < .8f) pi++; h.input = pi < path.Count ? Unit.Flat(path[pi] - p).normalized : Vector3.zero;
  }
  /// what the player has called for: 1 attack, 2 fall back, 3 gather, 4 the lord
  bool Obey(Vector3 p, float hp) { var G = Game.I; if (G.order == 0 || !G.me || h.team != G.me.team || h == G.me || hp < .3f) return false; float m = Dist(p, G.me.P); if (G.order == 2) { bool near = false; foreach (var q in G.heroes) if (q.team != h.team && !q.Dead && q.seen && Dist(q.P, p) < 13) near = true; if (!near) return false; Go(p + (World.Spawn[h.team] - p).normalized * 10, 1, "back"); return true; } if (G.order == 3 && m > 6 && m < 60) { Go(G.me.P, 4, "gather"); return true; } if (G.order == 4) { foreach (var b in G.Beasts) if (b.Boss) { G.hunt[h.team] = b; break; } } return false; }
  /// the enemy tower whose fire would fall on this spot, and how many soldiers of ours stand under it to take it
  Tower Under(Vector3 q, out int sh) { sh = 0; Tower r = null; foreach (var w in Game.I.towers) if (w.team != h.team && w.tier < 3 && !w.Dead && Dist(w.P, q) < Tower.Reach + h.radius + .3f) r = w; if (r) foreach (var u in Unit.All) if (u is Minion && u.team == h.team && !u.Dead && Dist(u.P, r.P) < Tower.Reach - .3f) sh++; return r; }
  void Decide() {
    if (h.RestCd <= 0 && h.Calm > 2.5f && (h.hp < h.mhp * .55f || h.mp < h.mmp * .25f)) h.Rest(); if (!back && Obey(h.transform.position, h.hp / h.mhp)) return;
    var G = Game.I; Vector3 p = h.transform.position; int T = h.team; float hp = h.hp / h.mhp; int s = T == 0 ? 1 : -1; Hero foe = null; float mine = 0, theirs = 0, best = 1e9f, close = 1e9f; int foes = 0;
    foreach (var q in G.heroes) { if (q.Dead) continue; float m = Dist(p, q.transform.position), w = (q.hp / q.mhp + .15f) * (1 + .13f * q.lvl); if (q.team == T) { if (m < 11) mine += w; continue; } if (!q.seen) continue; close = Mathf.Min(close, m); if (m < 12) { theirs += w; foes++; float v = wit == 0 ? m : m + q.hp / q.mhp * 7 - (q == G.prey[T] && G.preyT[T] > G.time ? 3.2f : 0) - (q.kit.role is "MARKSMAN" or "MAGE" ? 1 : 0); if (m < 9.5f && v < best) { best = v; foe = q; } } }
    Tower danger = null; foreach (var w in G.towers) if (w.team != T && !w.Dead && Dist(w.transform.position, p) < Tower.Reach + 1.5f) danger = w; int shield = 0; if (danger) foreach (var u in Unit.All) if (u is Minion && u.team == T && !u.Dead && Dist(u.transform.position, danger.transform.position) < Tower.Reach) shield++;
    // hurt: home, and a recall once nobody is near
    if (back && hp > .92f && h.mp > h.mmp * .7f) back = false; if (!back && h.mp < h.mmp * .07f && foes == 0 && Dist(p, World.Spawn[T]) > 25 && h.kit.mage) back = true; if (!back && (hp < Low[wit] || hp < Hurt[wit] && foes > 0 && theirs > mine * .8f)) back = true;
    if (back && h.DoorT > 0 && foe && Dist(h.DoorAt, foe.P) > Dist(p, foe.P) + 2) h.StepBack();
    if (back) { if (h.Recalling && close > 9) return; float home = Dist(p, World.Spawn[T]); if (home > 22 && close > 13 && !danger) { h.Recall(); if (h.Recalling) return; } if (foe && Dist(p, foe.P) < 5) { for (int i = 0; i < 3; i++) { var k = h.kit.s[i]; if (h.cd[i] > 0 || h.sl[i] < 1 || h.mp < h.Cost(i)) continue; if (k.use == 2 && k.aim == Aims.Dir) { h.Cast(i, World.Spawn[T] - p, k.rng); break; } if (k.use == 1 || k.use == 3) { h.Cast(i); break; } } } if (foe && hp < .2f && Dist(p, foe.transform.position) < 4.5f) { if (h.spell.id is "flash" or "sprint" or "purify" or "vengeance" or "aegis" or "heal" or "petrify") h.UseSpell((World.Spawn[T] - p).normalized); } Go(World.Spawn[T], home < 7 ? 6 : 1, "home"); return; }
    if (h.Recalling) return;
    // a fight worth taking
    if (foe) {
      bool weak = foe.hp / foe.mhp < .3f; float m = Dist(p, foe.P); Vector3 spot = foe.P + (p - foe.P).normalized * Mathf.Min(m, h.kit.Melee ? 1 : h.Reach_ * .93f); var guns = Under(spot, out int cover);
      // under his tower he is left alone, unless soldiers take the fire, or one blow would end him
      bool yes = guns ? cover > 1 && guns.Mark != h && hp > .5f && mine >= theirs * 1.2f || foe.hp < foe.mhp * .1f && hp > .75f && m < h.Reach_ + 1.2f && foes == 1 : mine >= theirs * Dare[wit] * (h.bush >= 0 && lairT > 0 ? .7f : 1) || weak && hp > .35f;
      if (yes) { tgt = foe; mode = "fight"; lairT = 0; if (wit > 0 && (G.preyT[T] < G.time || !G.prey[T] || G.prey[T].Dead || foe == G.prey[T])) { G.prey[T] = foe; G.preyT[T] = G.time + 2.5f; } if (h.act <= 0 && Random.value < Quick[wit]) Use(foe, m, foes); return; }
      if (theirs > mine * 1.2f && m < 8.5f) { if (Random.value < .3f) for (int i = 0; i < 2; i++) if (h.kit.s[i].use == 0 && h.kit.s[i].aim != Aims.Self && h.cd[i] <= 0 && m < h.Range(i) * .9f) { h.Cast(i); break; } float me_ = World.Proj(h.lane, p, out _); Go(OnLane(h.lane, me_ - s * 9), .5f, "yield"); return; }
    }
    // he has run in under a tower: out again, the short way
    { var gun = Under(p, out int cov); if (gun && (cov == 0 || gun.Mark == h)) { Vector3 o = ((p - gun.P).normalized + (World.Spawn[T] - gun.P).normalized * .8f).normalized; Go(World.Out(gun.P + o * (Tower.Reach + 3), h.radius), .5f, "clear"); return; } }
    if (wit > 0 && hp > .5f && Join(p, T, s)) return;
    // a tower of ours under attack, and nobody nearer to help
    Tower help = null; float hb = 46; foreach (var w in G.towers) { if (w.team != T || w.Dead || w.guard) continue; int en = 0, al = 0; foreach (var q in G.heroes) if (!q.Dead) { float m = Dist(q.transform.position, w.transform.position); if (q.team != T && m < 10 && q.seen) en++; else if (q.team == T && q != h && m < Dist(p, w.transform.position)) al++; } float md = Dist(p, w.transform.position); if (en > 0 && al < en && md > 7 && md < hb) { hb = md; help = w; } }
    if (help) { Go(help.transform.position + (World.Spawn[T] - help.transform.position).normalized * 3, 2.5f, "defend"); Near(p, 5); return; }
    // the jungle: camps on our own side for the one without a lane, and a boss for those who are near him
    Beast B = G.hunt[T]; if (B && !B.Dead && hp > .45f && (h.roam || h.lane == 1 || h.lane == (B.camp == 13 ? 2 : 0) || B.camp == 12)) { float m = Dist(p, B.transform.position); int al = 0; foreach (var q in G.heroes) if (q.team == T && !q.Dead && Dist(q.transform.position, B.transform.position) < 13) al++; mode = "boss"; if (m > 8 || al < 3 && B.hp >= B.mhp) { Go(B.transform.position + (p - B.transform.position).normalized * 6.5f, 1, "boss"); return; } tgt = B; if (h.act <= 0 && Random.value < .4f) Use(B, Dist(p, B.P) - B.radius, 1); return; }
    if (h.roam && G.plan[T] < 0 && hp > .4f && (G.time + T * 20) % 80 < 52) { Beast c = null; float cb = 1e9f; foreach (var b in G.Beasts) { if (b.Boss || Dist(b.transform.position, World.Spawn[T]) > Dist(b.transform.position, World.Spawn[1 - T]) + 4) continue; float m = Dist(p, b.transform.position); if (m < cb) { cb = m; c = b; } } if (c) { if (cb > 8) Go(c.transform.position, 6, "camp"); else { tgt = c; mode = "camp"; if (h.act <= 0 && Random.value < .3f) Farm(cb); } return; } }
    int l = h.lane; if (G.plan[T] >= 0 && !(h.lane != G.plan[T] && !h.roam && h.lane != 1 && G.time < 600)) l = G.plan[T]; else if (h.roam) { float bd = 1e9f; for (int k = 0; k < 3; k++) { float f = G.Front(T, k), e = f < 0 ? World.Len[k] * .5f : f; float need = (T == 0 ? e : World.Len[k] - e) + (k == roamAt ? -9 : 0); if (need < bd) { bd = need; roamAt = k; } } l = roamAt; }
    if (wit > 0 && hp > .55f && G.plan[T] < 0 && G.mode != Modes.Brawl && Lurk(l, p, s, T)) return;
    Lane(l, p, s, T, danger, shield);
  }
  /// a friend who fights near by is not left alone; an enemy who has come too far, alone, is hunted by those without a lane; and before the lord comes some wait for him
  bool Join(Vector3 p, int T, int s) {
    var G = Game.I; Hero to = null; float bd = 1e9f; foreach (var q in G.heroes) { if (q.team != T || q == h || q.Dead) continue; float m = Dist(q.P, p); if (m < 7 || m > (q == G.me ? 24 : h.roam ? 26 : 18)) continue; bool fights = q.bot && q.brain.mode == "fight"; int en = 0, al = 0; foreach (var e in G.heroes) { if (e.Dead) continue; float d = Dist(e.P, q.P); if (e.team != T) { if (e.seen && d < 9) en++; } else if (d < 9) al++; } if (en == 0 || !fights && q != G.me) continue; if (al > en || al + 1 < en) continue; if (Under(q.P, out int c) && c == 0) continue; if (m < bd) { bd = m; to = q; } }
    if (to) { Go(to.P, 2.5f, "join"); return true; }
    if ((h.roam || wit == 2 && h.lane == 1) && G.time > 50 && G.time > gankOff) { Hero prey = null; bd = 42; foreach (var e in G.heroes) { if (e.team == T || e.Dead || !e.seen) continue; float m = Dist(e.P, p); if (m < 9 || m > bd) continue; bool deep = Dist(e.P, World.Spawn[T]) < Dist(e.P, World.Spawn[1 - T]) + 2; if (!deep && e.hp > e.mhp * .45f) continue; int en = 0, al = 1; foreach (var q in G.heroes) if (!q.Dead && Dist(q.P, e.P) < 11) { if (q.team == T) { if (q != h) al++; } else if (q.seen) en++; } if (al <= en || Under(e.P, out _)) continue; bd = m; prey = e; } if (prey) { Go(prey.P, 1, "gank"); return true; } }
    if (G.mode != Modes.Brawl && (h.roam || h.lane == 1)) { float due = G.Due(12); if (due > .1f && due < 13) { Vector3 c = World.Camp(12); Go(c + (World.Spawn[T] - c).normalized * 8, 2.5f, "muster"); return true; } }
    return false;
  }
  /// he waits in the tall grass beside the lane for whoever passes
  bool Lurk(int l, Vector3 p, int s, int T) {
    if (!h.roam && !(wit == 2 && h.kit.role is "ASSASSIN" or "TANK")) return false; var G = Game.I; if (G.time < 60) return false;
    if (lairT > 0) { lairT -= t + .05f; if (lairT <= 0) { lairOff = G.time + 20; return false; } Go(lair, .7f, "ambush"); return true; }
    if (G.time < lairOff) return false; float front = G.Front(T, l); if (front < 0) return false; Vector3 at = OnLane(l, front + s * 5); float bd = 15; bool any = false; var B = World.Bush; for (int i = 0; i < B.Length; i += 4) { Vector3 q = new Vector3(B[i], 0, B[i + 1]); if (Dist(q, p) > 40 || Under(q, out _)) continue; float m = Dist(q, at); if (m < bd) { bd = m; lair = q; any = true; } }
    if (!any) { lairOff = G.time + 8; return false; } lairT = 9 + Dist(lair, p) / 5; Go(lair, .7f, "ambush"); return true;
  }
  /// the battle spell, when it would matter
  void Aid(Unit foe, float m) { if (h.BlinkCd > 0) return; float hp = h.hp / h.mhp; bool go = h.spell.id switch { "heal" or "aegis" or "vengeance" => hp < .45f, "smite" => foe.wild ? foe.hp < 700 + h.lvl * 95 || ((Beast)foe).Boss : m < 4.5f && foe.hp < foe.mhp * .35f, "execute" => foe.isHero && m < 4.8f && foe.hp < foe.mhp * .22f, "petrify" => foe.isHero && m < 2.8f, "inspire" => foe.isHero && m < h.Reach_ + .5f, "flame" => foe.isHero && m < 7, "sprint" => foe.isHero && foe.hp < foe.mhp * .3f && m > 4, _ => false }; if (go) h.UseSpell((foe.P - h.P).normalized); }
  /// the skill that fits the moment: the great one when it counts, a leap to close in, strength before the blows
  void Use(Unit foe, float m, int foes) {
    Aid(foe, m);
    for (int i = 2; i >= 0; i--) { var k = h.kit.s[i]; if (h.cd[i] > 0 || h.sl[i] < 1 || h.mp < h.Cost(i)) continue; if (h.kit.exact && i == 0 && h.Cost(0) > h.mp * .4f) continue; if (k.heroes && !foe.isHero) continue; float R = h.Range(i); bool big = i == 2 && k.use == 0 && foes < 2 && foe.isHero && foe.hp > foe.mhp * .65f; if (big) continue;
      if (k.use == 0) { if (m < (k.aim == Aims.Self ? k.w * .85f : Mathf.Min(R, 12) * .93f)) { if (h.Cast(i)) return; } } else if (k.use == 1) { if (m < Mathf.Max(h.Reach_ + 2.2f, k.w)) { h.Cast(i); return; } } else if (k.use == 2) { if (m > (h.kit.Melee ? 2.4f : 99) && m < k.rng + 1.6f || !h.kit.Melee && m < 3.4f) { if (h.kit.Melee) h.Cast(i); else h.Cast(i, h.P - foe.P, k.rng); return; } } else { var w = h.Weakest(k.w); if (h.hp < h.mhp * .75f || w && w.hp < w.mhp * .75f) { h.Cast(i); return; } } }
  }
  void Farm(float m) { if (h.mp < h.mmp * .45f) return; for (int i = 0; i < 2; i++) { var k = h.kit.s[i]; if (h.sl[i] > 0 && k.use == 0 && !k.heroes && h.cd[i] <= 0 && m < (k.aim == Aims.Self ? k.w : k.rng) * .9f) { h.Cast(i); return; } } }
  int roamAt = 1;
  bool Near(Vector3 p, float r) { Unit b = null; float bd = r; foreach (var u in Unit.All) if ((u is Minion || u is Beast q && q.lane >= 0) && u.team != h.team && !u.Dead) { float m = Dist(u.transform.position, p) + u.hp / u.mhp * 1.6f; if (m < bd) { bd = m; b = u; } } if (b) tgt = b; return b; }
  void Lane(int l, Vector3 p, int s, int T, Tower danger, int shield) {
    var G = Game.I; float len = World.Len[l], at = World.Proj(l, p, out float off), front = G.Front(T, l), foeF = G.Front(1 - T, l); Tower next = null; float nd = 0; foreach (var w in G.towers) if (w.team != T && w.lane == l && !w.Dead && !w.guard) { next = w; nd = World.Proj(l, w.transform.position, out _); } if (!next && !G.core[1 - T].guard) { next = G.core[1 - T]; nd = T == 0 ? len : 0; }
    if (next) { shield = 0; foreach (var u in Unit.All) if (u is Minion && u.team == T && !u.Dead && Dist(u.transform.position, next.transform.position) < Tower.Reach - .3f) shield++; }
    if (off > 9 && Dist(p, OnLane(l, at)) > 9) { float to = front >= 0 ? front - s * 2 : Hold(T, l, len); Go(OnLane(l, to), 1.5f, "walk"); return; }
    if (front < 0) { Go(OnLane(l, Hold(T, l, len), Mathf.Sin(Time.time * .5f + h.lane + h.roamSeed) * 2.4f), 1, "wait"); if (!danger) Near(p, 5.5f); return; }
    if (next && shield > 1 && Dist(p, next.transform.position) < Tower.Reach + 6 && next.Mark != h && h.hp > h.mhp * .4f) { if (!Near(p, 3)) { tgt = next; mode = "siege"; } return; }
    if (danger && (shield == 0 || danger.Mark == h)) { Go(OnLane(l, at - s * 8), .5f, "clear"); return; }
    float lim = front - s * 1.2f; if (next && (nd - lim) * s < Tower.Reach + 2 && shield == 0) lim = nd - s * (Tower.Reach + 2.5f); if (Near(p, 7)) { mode = "farm"; float td = World.Proj(l, tgt.transform.position, out _); if ((td - lim) * s < 5) { if (h.act <= 0 && Random.value < .12f && Crowd(tgt.transform.position) > 2) Farm(Dist(p, tgt.P)); return; } tgt = null; }
    Go(OnLane(l, lim, Mathf.Sin(Time.time * .7f + h.roamSeed) * 1.8f), 1, "march");
  }
  int Crowd(Vector3 c) { int n = 0; foreach (var u in Unit.All) if (u is Minion && u.team != h.team && !u.Dead && Dist(u.transform.position, c) < 2.6f) n++; return n; }
  /// where to wait for the next wave: just in front of the foremost tower that still stands
  float Hold(int T, int l, float len) { float b = T == 0 ? 10 : len - 10; foreach (var w in Game.I.towers) if (w.team == T && w.lane == l && !w.Dead) { float d = World.Proj(l, w.transform.position, out _); if (T == 0 ? d > b : d < b) b = d; } return b + (T == 0 ? 2.5f : -2.5f); }
}
