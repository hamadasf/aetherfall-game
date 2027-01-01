using UnityEngine;
using System.Collections.Generic;
using System.Linq;
/// All that is kept between matches, on this phone only.
[System.Serializable] public class HeroRec { public string id; public int g, w, k, d, a, mvp, paint, build, spell = -1, emblem = -1, t0 = -1, t1 = -1, t2 = -1; public string b0 = "", b1 = "", b2 = ""; public List<int> paints = new List<int>(); }
[System.Serializable] public class MatchRec { public string id, items; public int k, d, a, mode, secs, lvl, gold, dmg; public bool win, mvp; public long at; }
[System.Serializable] public class Data {
  public int v = 1, coins = 12000, gems = 300, xp, lvl = 1, stars, best, streak, bestStreak, towers, wood = 1, royal, coin2, xp2, guard, coinOn, xpOn, guardOn, season, day, week; public bool elite, named; public string name = "Player"; public long secs, dmg, gold;
  public List<string> own = new List<string>(); public List<HeroRec> heroes = new List<HeroRec>(); public List<MatchRec> log = new List<MatchRec>(); public int[] emb = { 1, 1, 1, 1, 1, 1, 1 }; public int[] free = new int[31], rich = new int[31], mis = new int[8], got = new int[8];
}
/// the reward of one step or one mission
public struct Gift { public int coins, gems, wood, royal, coin2, xp2, guard; public (string n, int k, string icon) Show => coins > 0 ? ("Coins", coins, "coin") : gems > 0 ? ("Gems", gems, "gem") : wood > 0 ? ("Wooden chest", wood, "chest") : royal > 0 ? ("Royal chest", royal, "trophy") : coin2 > 0 ? ("Double coins", coin2, "bag") : xp2 > 0 ? ("Double experience", xp2, "book") : ("Star guard", guard, "shield"); }
public static class Save {
  static Data d; public static Data D { get { if (d == null) Load(); return d; } }
  static readonly string[] First = { "azar", "aylin", "nyra", "borgan", "dahham", "thane", "orrin", "zafir", "cela", "sidra" };
  static void Load() { try { d = JsonUtility.FromJson<Data>(PlayerPrefs.GetString("save", "")); } catch (System.Exception) { d = null; } if (d == null || d.v < 1) d = new Data(); foreach (var f in First) if (!d.own.Contains(f)) d.own.Add(f); Days(); }
  public static void Write() { PlayerPrefs.SetString("save", JsonUtility.ToJson(D)); PlayerPrefs.Save(); }
  public static void Erase() { d = null; PlayerPrefs.DeleteKey("save"); PlayerPrefs.DeleteKey("hero"); PlayerPrefs.DeleteKey("lesson"); Load(); Write(); }
  public static bool Owns(string id) => D.own.Contains(id);
  public static HeroRec Rec(string id) { var r = D.heroes.Find(h => h.id == id); if (r == null) { r = new HeroRec { id = id }; D.heroes.Add(r); } return r; }
  /// coins, gems
  public static (int, int) Price(string id) => id is "sarmad" or "yazan" or "layal" or "kairn" or "lotara" or "neris" ? (2400, 130) : (2000, 110);
  public const int PaintGems = 60;
  // ---- the seven emblems
  public class Emb { public string n, icon, role; public (string k, float b, float p)[] s; }
  public static readonly Emb[] Embs = {
    new Emb { n = "Common", icon = "crest", role = "", s = new[] { ("hp", 40f, 10f), ("ad", 1, .5f), ("reg", 1, .25f) } }, new Emb { n = "TANK", icon = "tank", role = "TANK", s = new[] { ("hp", 60f, 14f), ("arm", 2, .6f), ("reg", 1, .3f) } }, new Emb { n = "ASSASSIN", icon = "ass", role = "ASSASSIN", s = new[] { ("atk", 2f, .7f), ("pen", .01f, .003f), ("spd", .008f, .0012f) } }, new Emb { n = "MAGE", icon = "mage", role = "MAGE", s = new[] { ("ap", 4f, 1.4f), ("cdr", .01f, .003f), ("mp", 40, 12) } },
    new Emb { n = "FIGHTER", icon = "fight", role = "FIGHTER", s = new[] { ("atk", 2f, .6f), ("ls", .01f, .002f), ("arm", 1.5f, .4f) } }, new Emb { n = "SUPPORT", icon = "sup", role = "SUPPORT", s = new[] { ("hp", 40f, 9f), ("cdr", .01f, .003f), ("mp", 40, 10) } }, new Emb { n = "MARKSMAN", icon = "mm", role = "MARKSMAN", s = new[] { ("as", .015f, .005f), ("atk", 2, .5f), ("ls", .01f, .002f) } } };
  public class Tal { public string n, d, icon; public string k; public float v; }
  public static readonly Tal[][] Tals = {
    new[] { new Tal { n = "Agility", d = "Runs a little faster.", icon = "boots", k = "spd", v = .03f }, new Tal { n = "Fury", d = "More attack, or more magic for mages.", icon = "sword", k = "ad", v = 9 }, new Tal { n = "Vigour", d = "More health from the start.", icon = "heart", k = "hp", v = 150 }, new Tal { n = "Firmness", d = "More armour.", icon = "vest", k = "arm", v = 7 } },
    new[] { new Tal { n = "Focus", d = "Skills come back 5% sooner.", icon = "book", k = "cdr", v = .05f }, new Tal { n = "Thirst", d = "4% life steal.", icon = "fang", k = "ls", v = .04f }, new Tal { n = "Piercing", d = "Goes through 6% of the armour.", icon = "spear", k = "pen", v = .06f }, new Tal { n = "Renewal", d = "Health and mana come back faster.", icon = "wreath", k = "reg", v = 7 } },
    new[] { new Tal { n = "Thunderbolt", d = "Every 12 seconds a hit on a hero adds pure damage.", icon = "thunder", k = "burst" }, new Tal { n = "Feast", d = "A kill or a help gives back 14% of health and mana.", icon = "exec", k = "feast" }, new Tal { n = "Last Refuge", d = "Under 30% health you gain a shield. Every 45 seconds.", icon = "aegis", k = "guard" }, new Tal { n = "Chase", d = "Hitting a hero makes you 18% faster for 2 seconds. Every 8 seconds.", icon = "wings", k = "chase" } } };
  public static readonly int[] TalAt = { 1, 3, 5 };
  public static int EmbCost(int lv) => 150 + lv * 110;
  static void Put(Item t, string k, float v, bool mage) { switch (k) { case "hp": t.hp += v / 1.6f; break; case "atk": t.atk += v / 1.25f; break; case "ap": t.ap += v; break; case "ad": if (mage) t.ap += v * 1.6f; else t.atk += v / 1.25f; break; case "arm": t.arm += v; break; case "cdr": t.cdr += v; break; case "spd": t.spd += v; break; case "as": t.as_ += v; break; case "ls": t.ls += v; break; case "pen": t.pen += v; break; case "reg": t.reg += v; break; case "mp": t.mp += v; break; } }
  public static string Stat(string k, float v) { string p = v < .9f && k is not ("hp" or "arm" or "reg" or "mp") ? $"+{v * 100:0.0}%" : $"+{v:0.#}"; return L.F(k switch { "hp" => "{0} health", "atk" or "ad" => "{0} attack", "ap" => "{0} magic", "arm" => "{0} armour", "cdr" => "{0} skill wait", "spd" => "{0} speed", "as" => "{0} attack speed", "ls" => "{0} life steal", "pen" => "{0} armour pierced", "reg" => "{0} regeneration", _ => "{0} mana" }, p); }
  /// what a hero takes into the match: emblem, three talents, spell, six items
  public class Kitbag { public Item stats = new Item(); public string gift = ""; public int spell; public string[] build; public int emblem; public int[] tal; }
  static readonly Dictionary<string, (int e, int[] t, int s)> Def = new Dictionary<string, (int, int[], int)> { { "TANK", (1, new[] { 3, 3, 2 }, 7) }, { "ASSASSIN", (2, new[] { 1, 2, 1 }, 3) }, { "MAGE", (3, new[] { 1, 0, 0 }, 0) }, { "FIGHTER", (4, new[] { 2, 1, 2 }, 9) }, { "SUPPORT", (5, new[] { 2, 0, 2 }, 2) }, { "MARKSMAN", (6, new[] { 1, 1, 3 }, 0) } };
  public static Kitbag Bag(Kit k, bool mine, int lv = 5) {
    var q = Def[k.role]; var r = mine ? Rec(k.id) : null; var b = new Kitbag { emblem = r != null && r.emblem >= 0 ? r.emblem : q.e, spell = r != null && r.spell >= 0 ? r.spell : q.s, tal = (int[])q.t.Clone(), build = Build(k, r == null ? 0 : r.build) }; if (r != null) { if (r.t0 >= 0) b.tal[0] = r.t0; if (r.t1 >= 0) b.tal[1] = r.t1; if (r.t2 >= 0) b.tal[2] = r.t2; lv = D.emb[b.emblem]; }
    foreach (var (s, a, p) in Embs[b.emblem].s) Put(b.stats, s, a + p * (lv - 1), k.mage); for (int i = 0; i < 3; i++) if (lv >= TalAt[i]) { var t = Tals[i][b.tal[i]]; if (t.v > 0) Put(b.stats, t.k, t.v, k.mage); else b.gift = t.k; } return b;
  }
  public static string[] Build(Kit k, int i) { var r = Rec(k.id); string s = i == 0 ? r.b0 : i == 1 ? r.b1 : r.b2; return string.IsNullOrEmpty(s) ? Base(k, i) : s.Split(' '); }
  public static void SetBuild(Kit k, int i, string[] v) { var r = Rec(k.id); string s = v == null ? "" : string.Join(" ", v); if (i == 0) r.b0 = s; else if (i == 1) r.b1 = s; else r.b2 = s; Write(); }
  static string[] Base(Kit k, int i) => i == 0 ? k.build : (k.role switch { "TANK" => i == 1 ? "boots3 thorn horn plate heart relic" : "roam bell angel winter plate heart", "SUPPORT" => i == 1 ? "boots4 tome harp lotus crystal angel" : "roam bell winter chalice wreath relic", "MAGE" => i == 1 ? "boots4 ember hour staff crystal eye" : "boots4 thunder frost mask hour relic", "MARKSMAN" => i == 1 ? "boots2 feather xbow spear crit rwing" : "boots2 spear quiver exec fang aegis", "ASSASSIN" => i == 1 ? "boots5 dusk venom phantom exec rwing" : "jungle sickle wolf sunspear axe heart", _ => i == 1 ? "boots3 gaunt rwing plate horn relic" : "boots2 exec blaze crit gaunt dusk" }).Split(' ');
  // ---- rank: four stars to a step, three steps to a tier
  public static readonly string[] Tiers = { "Bronze", "Silver", "Golden", "Platinum", "Diamond", "Master", "Legend", "Glory" };
  public static int Tier(int s) => Mathf.Min(7, s / 12); public static string RankName(int s) { int t = Tier(s); return L.T(Tiers[t]) + (t == 7 ? "" : " " + new[] { "III", "II", "I" }[s % 12 / 4]); }
  public static (int on, int of) Stars(int s) => Tier(s) == 7 ? (s - 84, 0) : (s % 4, 4);
  // ---- account, season, missions
  public static int NeedXp(int l) => 200 + l * 90; public const int StepXp = 220, Steps = 30; public static int SeasonLv => Mathf.Min(Steps, D.season / StepXp);
  public static Gift Free(int i) => (i % 5) switch { 0 => new Gift { gems = 30 }, 1 => new Gift { coins = 300 + i * 10 }, 2 => new Gift { wood = 1 }, 3 => new Gift { coin2 = 1 }, _ => new Gift { coins = 400 + i * 10 } };
  public static Gift Rich(int i) => (i % 5) switch { 0 => new Gift { royal = 1 }, 1 => new Gift { gems = 15 }, 2 => new Gift { xp2 = 1 }, 3 => new Gift { guard = 1 }, _ => new Gift { coins = 800 + i * 15 } };
  public const int EliteGems = 400;
  public class Mis { public string n; public int k, of, xp; public Gift g; public bool week; }
  public static readonly Mis[] Missions = { new Mis { n = "Play 2 matches", k = 0, of = 2, xp = 80, g = new Gift { coins = 200 } }, new Mis { n = "Win a match", k = 1, of = 1, xp = 80, g = new Gift { gems = 10 } }, new Mis { n = "Slay 8 heroes", k = 2, of = 8, xp = 80, g = new Gift { coins = 250 } }, new Mis { n = "Help in 10 kills", k = 3, of = 10, xp = 80, g = new Gift { wood = 1 } }, new Mis { n = "Play a ranked match", k = 4, of = 1, xp = 60, g = new Gift { coins = 200 } }, new Mis { n = "Play 12 matches", k = 5, of = 12, xp = 300, g = new Gift { gems = 40 }, week = true }, new Mis { n = "Win 6 matches", k = 6, of = 6, xp = 300, g = new Gift { royal = 1 }, week = true }, new Mis { n = "Destroy 15 towers", k = 7, of = 15, xp = 250, g = new Gift { coins = 900 }, week = true } };
  static void Days() { int day = (int)(System.DateTime.Now.Date - new System.DateTime(2026, 1, 3)).TotalDays, wk = day / 7; if (d.day != day) { d.day = day; for (int i = 0; i < 5; i++) d.mis[i] = d.got[i] = 0; } if (d.week != wk) { d.week = wk; for (int i = 5; i < 8; i++) d.mis[i] = d.got[i] = 0; } }
  public static void Fresh() { if (D != null) Days(); }
  public static void Take(Gift g) { D.coins += g.coins; D.gems += g.gems; D.wood += g.wood; D.royal += g.royal; D.coin2 += g.coin2; D.xp2 += g.xp2; D.guard += g.guard; }
  public static bool Waiting => MissionWaiting || SeasonWaiting; public static bool MissionWaiting { get { for (int i = 0; i < 8; i++) if (D.got[i] == 0 && D.mis[i] >= Missions[i].of) return true; return false; } } public static bool SeasonWaiting { get { for (int i = 1; i <= SeasonLv; i++) if (D.free[i] == 0 || D.elite && D.rich[i] == 0) return true; return false; } }
  /// what a finished match leaves behind; shown on the last page
  public class Prize { public int coins, xp, season, star, up, tier = -1; public string rank; public bool kept; }
  public static Prize End(Game G, bool win, Hero mvp) {
    Fresh(); var p = new Prize(); var h = G.me; var r = Rec(h.kit.id); float min = G.time / 60; bool real = G.mode != Modes.Practice; int secs = (int)G.time; r.g++; r.k += h.kills; r.d += h.d; r.a += h.a; if (win) r.w++; if (mvp == h) r.mvp++;
    D.log.Insert(0, new MatchRec { id = h.kit.id, items = string.Join(" ", h.bag.Select(i => i.id)), k = h.kills, d = h.d, a = h.a, mode = (int)G.mode, secs = secs, lvl = h.lvl, gold = (int)h.earned, dmg = (int)h.dealt, win = win, mvp = mvp == h, at = System.DateTime.Now.Ticks }); if (D.log.Count > 40) D.log.RemoveAt(40);
    D.secs += secs; D.dmg += (long)h.dealt; D.gold += (long)h.earned; int tw = G.towers.Count(w => w.team != h.team && w.Dead); D.towers += tw; D.streak = win ? D.streak + 1 : 0; D.bestStreak = Mathf.Max(D.bestStreak, D.streak);
    p.coins = Mathf.RoundToInt((40 + min * 14 + h.kills * 6 + h.a * 3) * (win ? 1.4f : 1) * (real ? 1 : .35f)); p.xp = Mathf.RoundToInt((50 + min * 10) * (win ? 1.3f : 1) * (real ? 1 : .35f)); p.season = Mathf.RoundToInt(p.xp * .8f); if (D.coinOn > 0) { p.coins *= 2; D.coinOn--; } if (D.xpOn > 0) { p.xp *= 2; p.season *= 2; D.xpOn--; }
    D.coins += p.coins; D.xp += p.xp; D.season += p.season; while (D.lvl < 60 && D.xp >= NeedXp(D.lvl)) { D.xp -= NeedXp(D.lvl); D.lvl++; D.gems += 20; p.up++; }
    if (real) { D.mis[0]++; D.mis[5]++; if (win) { D.mis[1]++; D.mis[6]++; } D.mis[2] += h.kills; D.mis[3] += h.a; D.mis[7] += tw; if (G.mode == Modes.Ranked) D.mis[4]++; }
    if (G.mode == Modes.Ranked) { int t0 = D.stars / 4; if (win) { int tb = Tier(D.stars); D.stars++; p.star = 1; if (Tier(D.stars) > tb) p.tier = tb; if (D.stars / 4 > t0) p.rank = RankName(D.stars); } else if (D.guardOn > 0) { D.guardOn--; p.kept = true; } else if (D.stars > 0) { D.stars--; p.star = -1; } D.best = Mathf.Max(D.best, D.stars); }
    Write(); return p;
  }
}
public enum Modes { Classic, Ranked, Brawl, Custom, Practice }
/// The battle spells.
public class Spell { public string id, n, d; public float cd, r; public bool aim; }
public static class Spells {
  public static readonly Spell[] All = {
    new Spell { id = "flash", n = "Flicker", d = "Jumps 4.6 metres at once, through walls too.", cd = 120, r = Hero.RB, aim = true }, new Spell { id = "sprint", n = "Sprint", d = "Runs 50% faster for 6 seconds and cannot be slowed.", cd = 100 }, new Spell { id = "heal", n = "Revitalize", d = "Opens a spring for 4 seconds that heals you and the friends who stand in it.", cd = 75, r = 7 }, new Spell { id = "smite", n = "Retribution", d = "Heavy pure damage to the nearest beast. A hero is hurt less but slowed.", cd = 35, r = 5 },
    new Spell { id = "execute", n = "Execute", d = "Pure damage to the nearest hero, stronger the weaker he is. A kill cuts the wait by 40%.", cd = 90, r = 5 }, new Spell { id = "aegis", n = "Aegis", d = "A strong shield for 5 seconds, for you and the friend nearest to you.", cd = 75, r = 8 }, new Spell { id = "purify", n = "Purify", d = "Frees you from stuns and slows, and nothing can hold you for 1.5 seconds.", cd = 90 }, new Spell { id = "petrify", n = "Petrify", d = "Turns the enemies around you to stone for 0.8 seconds, then slows them.", cd = 75, r = 3.4f },
    new Spell { id = "inspire", n = "Inspire", d = "Strikes 60% faster for 5 seconds.", cd = 75 }, new Spell { id = "vengeance", n = "Vengeance", d = "You take 35% less damage for 4 seconds, and a quarter of each blow goes back to whoever struck you.", cd = 75 }, new Spell { id = "flame", n = "Flameshot", d = "A bolt of fire: it hurts more from afar and throws back a hero who is near.", cd = 50, r = 9.5f, aim = true }, new Spell { id = "arrival", n = "Arrival", d = "After 3 seconds takes you to the friend or tower you point at, or to the foremost tower of your lane.", cd = 75, aim = true } };
  static Fx G => Game.I.fx;
  /// true when it was used
  public static bool Use(Hero h, Spell s, Vector3 dir) {
    if (h.Dead || h.BlinkCd > 0 || s.id != "purify" && h.Stunned) return false; Vector3 p = h.P; Color gold = new Color(1, .85f, .4f); void On(string snd, float pitch = 1) => Snd.Play(snd, .8f, p, pitch); Hero Foe(float r) => Unit.Nearest(p, h.team, r, u => u.isHero ? 0 : 999) is Hero q ? q : null;
    switch (s.id) {
      case "flash": h.Blink(dir); return true;
      case "sprint": h.Haste(.5f, 6); h.Free(6); h.Glow(6); G.Wind(p, h.transform.forward, h.tint); G.Ring(p, 2.4f, new Color(.5f, .9f, 1)); On("swing1", 1.4f); break;
      case "heal": { Vector3 o = p; float v = h.mhp * .028f; Color g = new Color(.45f, 1, .5f); h.Zone(o, 4.2f, 4, .5f, () => { foreach (var q in h.Friends(o, 4.4f)) q.Heal(q == h ? h.mhp * .03f : Mathf.Max(v, q.mhp * .022f), false); G.Ring(o, 4.2f, g); G.Heals(o + new Vector3(Random.Range(-2f, 2), 0, Random.Range(-2f, 2)), 1); }, 1); G.Beam(p, 1.6f, g); On("heal"); break; }
      case "smite": { Unit b = Unit.Nearest(p, h.team, s.r, u => u.wild ? -9 : u.isHero ? 0 : 999, true); if (!b || !b.wild && !b.isHero) { h.Tell("NO TARGET"); return false; } G.Beam(b.P, 1.8f, gold); G.Boomlet(b.P, gold); h.Pure(b, b.wild ? 700 + h.lvl * 95 : 160 + h.lvl * 24); if (b.isHero) b.Slow(.4f, 2); On("boom", 1.2f); break; }
      case "execute": { var b = Foe(s.r); if (!b) { h.Tell("NO TARGET"); return false; } G.Slash(b.P + Vector3.up * 1.2f, h.Facing, 3, new Color(1, .2f, .2f), 0, 60); G.Boomlet(b.P, new Color(1, .2f, .2f)); h.Pure(b, 150 + h.lvl * 28 + (b.mhp - b.hp) * .13f); On("crit0"); h.SpellCd(s.cd * (b.Dead ? .6f : 1)); return true; }
      case "aegis": { float v = 480 + h.lvl * 75; h.Ward(v, 5); var w = h.Weakest(s.r); if (w) { w.Ward(v * .7f, 5); G.Ring(w.P, 2, gold); } G.Ring(p, 2.6f, gold); G.Boomlet(p, gold); On("clang1", .7f); break; }
      case "purify": h.Cleanse(1.5f); G.Beam(p, 1.7f, new Color(.7f, 1, 1)); G.Ring(p, 2.6f, Color.white); On("level", 1.3f); break;
      case "petrify": foreach (var u in h.Foes(p, s.r)) { u.Stun(.8f); u.Slow(.5f, 2.4f); h.Hurt(u, 90, 0); } G.Ring(p, s.r, new Color(.8f, .75f, .65f)); G.Dust(p, s.r, 16); h.Shk(.3f, Vector3.down); On("boom", .8f); break;
      case "inspire": h.Fast(.6f, 5); h.Glow(5); G.Ring(p, 2.4f, new Color(1, .55f, .2f)); On("level", 1.1f); break;
      case "vengeance": h.Guard(.35f, 4); h.Mirror(4); h.Glow(4); G.Ring(p, 2.6f, new Color(1, .3f, .25f)); G.Boomlet(p, new Color(1, .3f, .25f)); On("clang0", .7f); break;
      case "flame": if (dir.sqrMagnitude < .01f) dir = h.transform.forward; h.FaceTo(p + dir); h.Fire(dir, s.r, .7f, 0, m => { m.v = 24; m.size = 1.3f; m.heroes = true; m.boom = 1.4f; m.c = new Color(1, .45f, .12f); m.on = u => { float far = Mathf.Clamp01(Unit.Flat(u.P - p).magnitude / s.r); h.Pure(u, 120 + h.lvl * 14 + 170 * far); if (far < .5f) u.Knock((u.P - p).normalized * 26); u.Slow(.3f, 1.5f); }; }); On("s1", 1.2f); break;
      case "arrival": if (!h.Arrive(dir)) return false; break;
    } h.SpellCd(s.cd); return true;
  }
}
