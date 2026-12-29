using UnityEngine;
/// Everything the arena is made of. Filled in by the editor script, so nothing is looked up by name while playing.
public class VAssets : ScriptableObject {
  public GameObject hero, tower, minMB, minMR, minRB, minRR, tree, cliff;
  public AnimationClip[] clips;
  public Material azar, azarRed, sword, towerB, towerR, minion, treeM, cliffM, ground, glow, star, ring, slash;
  public Sprite atk, s1, s2, s3, face, disc, uiRing;
}
