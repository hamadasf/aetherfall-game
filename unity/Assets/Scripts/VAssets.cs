using UnityEngine;
/// Everything the arena is made of. Filled in by the editor script, so nothing is looked up by name while playing.
public class VAssets : ScriptableObject {
  public GameObject hero, tower, solM, solR, tree, cliff, core;
  public AnimationClip[] clips, clipsM, clipsR; public AudioClip[] snd; public Mesh[] towerBits; public Vector3[] towerAt; public Mesh rock;
  public Material azar, azarRed, sword, towerB, towerR, solMB, solMR, solRB, solRR, treeM, cliffM, ground, grass, glow, star, ring, slash, flame, smoke, leaf, scorch, rockM, aim, coreB, coreR;
  public Sprite atk, s1, s2, s3, face, disc, uiRing, mini, flash, recall; public TextAsset field, map;
}
