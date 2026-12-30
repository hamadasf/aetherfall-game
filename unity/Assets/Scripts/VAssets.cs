using UnityEngine;
[System.Serializable] public class BeastArt { public string n; public GameObject g; public Material m; public AnimationClip[] c; }
[System.Serializable] public class HeroArt { public string id; public GameObject g; public Material m, wm; public AnimationClip[] c; public Sprite[] k; public Sprite card; }
/// Everything the arena is made of. Filled in by the editor script, so nothing is looked up by name while playing.
public class VAssets : ScriptableObject {
  public Font font; public Sprite[] faces; public Material wing, bat, plain, batW, shade, shadeE, tail, hitR, tide, fangD, chainV, moon; public Sprite Face(string id) { foreach (var s in faces) if (s && s.name == "f_" + id) return s; return null; } public Sprite[] ic, sp, badge, art; public Sprite Ic(string n) { foreach (var s in ic) if (s && s.name == "i_" + n) return s; return null; } public Sprite Sp(string n) { foreach (var s in sp) if (s && s.name == "q_" + n) return s; return flash; } public Sprite Pic(string n) { foreach (var s in art) if (s && s.name == n) return s; return null; }
  public HeroArt[] heroes; public Sprite[] t; public Sprite coin, logo, lobby, atk2; public HeroArt Art(string id) { foreach (var h in heroes) if (h.id == id) return h; return heroes[0]; } public Sprite Item(string id) { foreach (var s in t) if (s.name == "t_" + id) return s; return null; }
  public GameObject[] stones; public GameObject tower, solM, solR, tree, cliff, core;
  public AnimationClip[] clipsM, clipsR; public AudioClip[] snd; public Mesh[] towerBits; public Vector3[] towerAt; public Mesh rock;
  public Material towerB, towerR, solMB, solMR, solRB, solRR, treeM, stone, stoneK, leafy, slab, ground, grass, glow, star, ring, slash, flame, smoke, leaf, scorch, rockM, aim, rune, rune2, beam, chain, petal, flameW, glowS, ray, coreB, coreR;
  public Sprite atk, disc, uiRing, mini, flash, recall, red, blue; public BeastArt[] beasts; public TextAsset field, map;
}
