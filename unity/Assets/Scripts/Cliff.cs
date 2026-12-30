using UnityEngine;
using System.Collections.Generic;
/// The rock of the arena as one body: every group of stones grows out of the same mesh, block against block, with grass on its back.
public partial class World {
  static uint Mix(int x, int y, uint s) { uint h = (uint)x * 374761393u + (uint)y * 668265263u + s * 2246822519u; h = (h ^ (h >> 13)) * 1274126177u; return h ^ (h >> 16); }
  static float U(uint h, int k) => ((h >> (k * 8)) & 255) / 255f;
  /// the nearest block to a point: its number, the way to the joint beside it, and where its middle lies
  static uint Block(float x, float z, float size, uint seed, out float joint, out float cx, out float cz) {
    float u = x / size, v = z / size; int i = Mathf.FloorToInt(u), j = Mathf.FloorToInt(v); float a = 9, b = 9; uint id = 0; cx = cz = 0;
    for (int y = -1; y <= 1; y++) for (int q = -1; q <= 1; q++) { uint h = Mix(i + q, j + y, seed); float px = i + q + .12f + .76f * U(h, 0), pz = j + y + .12f + .76f * U(h, 1), d = Mathf.Sqrt((px - u) * (px - u) + (pz - v) * (pz - v)); if (d < a) { b = a; a = d; id = h; cx = px * size; cz = pz * size; } else if (d < b) b = d; }
    joint = (b - a) * size; return id;
  }
  static float Far(float x, float z) { float o = Mathf.Max(Mathf.Abs(x), Mathf.Abs(z)) - 64 * K; return o > 0 ? Mathf.Max(3, Wall(Mathf.Clamp(x, -64 * K, 64 * K), Mathf.Clamp(z, -64 * K, 64 * K))) : Wall(x, z); }
  static float Step(float a, float b, float x) { x = Mathf.Clamp01((x - a) / (b - a)); return x * x * (3 - 2 * x); }
  /// the stones round the two great beasts are kept low and small, so that nothing hides the fight
  static float Low(float x, float z) { float d = Mathf.Min((V(x, z) - Camp(12)).magnitude, (V(x, z) - Camp(13)).magnitude); return Mathf.Lerp(.58f, 1, Step(7.6f, 8.8f, d)); }
  /// height of the rock over a point, how deep in a joint it lies, and how much grass grows there
  public static float Rise(float x, float z, float w, out float shade, out float green) {
    shade = 1; green = 0; if (w <= 0) return -.3f;
    uint b = Block(x, z, 2.7f, 5, out float j0, out float cx, out float cz), s = Block(x, z, 1.15f, 9, out float j1, out float sx, out float sz);
    float open = Mathf.Min(Far(x, z + 2.2f), Far(x, z + 3.8f)), tall = Mathf.Lerp(.35f, .85f, Step(-.4f, 2.2f, open)) * Low(x, z), n = Mathf.PerlinNoise(x * .16f + 31, z * .16f + 17);
    float back = Step(1.1f, 1.7f, w), top = tall * (.52f + .7f * U(b, 2)) + ((x - cx) * (U(b, 1) - .5f) + (z - cz) * (U(b, 3) - .7f)) * .5f + (U(s, 2) - .5f) * .62f + ((x - sx) * (U(s, 1) - .5f) + (z - sz) * (U(s, 0) - .6f)) * .7f;
    float c0 = Step(.04f, .55f, j0), c1 = Step(.03f, .34f, j1); top *= Mathf.Lerp(.42f, 1, c0); top -= (1 - c1) * .24f; if (w < .5f + .75f * U(s, 0) && U(s, 3) > .3f) top = Mathf.Min(top, .3f + .75f * U(s, 1) - (1 - c1) * .2f); float flat = tall * .86f + (n - .5f) * .5f; float edge = Mathf.Pow(Mathf.Clamp01((w - .3f * U(s, 3)) / .42f), .5f);
    shade = Mathf.Lerp(Mathf.Lerp(.42f, 1, c0) * Mathf.Lerp(.7f, 1, c1), 1, back) * Mathf.Lerp(.55f, 1, edge); green = Mathf.Max(back, Step(.25f, .7f, w)); return Mathf.Lerp(top, flat, back) * edge - .12f * (1 - edge);
  }
  static void Cliffs(VAssets A) {
    const float s = .3f; int half = Mathf.CeilToInt(82 / s), n = half * 2 + 1; var at = new Vector3[n * n]; var w = new float[n * n]; for (int j = 0; j < n; j++) for (int i = 0; i < n; i++) { float x = (i - half) * s, z = (j - half) * s; at[j * n + i] = V(x, z); w[j * n + i] = Far(x, z); }
    // the points beside the edge step onto it, so the foot of the rock runs smooth
    var col = new Color32[n * n]; for (int j = 1; j < n - 1; j++) for (int i = 1; i < n - 1; i++) { int o = j * n + i; float d = w[o]; if (d < -s * 1.6f) { at[o].y = -.3f; continue; } Vector3 p = at[o]; if (d < s * .42f) { float gx = (w[o + 1] - w[o - 1]) / (2 * s), gz = (w[o + n] - w[o - n]) / (2 * s), l = gx * gx + gz * gz; if (l > .05f) { float want = d <= 0 ? 0 : s * .42f, k = Mathf.Clamp((want - d) / l, -s, s); p.x += gx * k; p.z += gz * k; } d = d <= 0 ? 0 : Mathf.Max(d, s * .42f); } p.y = Rise(p.x, p.z, d, out float sh, out float gr); at[o] = p; col[o] = new Color(sh, gr, 0, 1); }
    const int B = 42; var map = new int[n * n]; for (int bj = 1; bj < n - 2; bj += B) for (int bi = 1; bi < n - 2; bi += B) {
      for (int q = 0; q < map.Length; q++) map[q] = 0; var v = new List<Vector3>(); var c = new List<Color32>(); var nr = new List<Vector3>(); var ix = new List<int>();
      int Vx(int o) { if (map[o] > 0) return map[o] - 1; Vector3 e = at[o + 1] - at[o - 1], f = at[o + n] - at[o - n]; v.Add(at[o]); c.Add(col[o]); nr.Add(Vector3.Cross(f, e).normalized); map[o] = v.Count; return v.Count - 1; }
      for (int j = bj; j < Mathf.Min(bj + B, n - 2); j++) for (int i = bi; i < Mathf.Min(bi + B, n - 2); i++) { int o = j * n + i; if (w[o] <= 0 && w[o + 1] <= 0 && w[o + n] <= 0 && w[o + n + 1] <= 0) continue; int a = Vx(o), b = Vx(o + 1), d = Vx(o + n), e = Vx(o + n + 1); if (Mathf.Abs(at[o].y - at[o + n + 1].y) < Mathf.Abs(at[o + 1].y - at[o + n].y)) { ix.Add(a); ix.Add(e); ix.Add(b); ix.Add(a); ix.Add(d); ix.Add(e); } else { ix.Add(a); ix.Add(d); ix.Add(b); ix.Add(b); ix.Add(d); ix.Add(e); } }
      if (ix.Count == 0) continue; var me = new Mesh(); me.SetVertices(v); me.SetColors(c); me.SetNormals(nr); me.SetTriangles(ix, 0); me.RecalculateBounds(); me.UploadMeshData(true); var g = new GameObject("Rock"); g.AddComponent<MeshFilter>().sharedMesh = me; g.AddComponent<MeshRenderer>().sharedMaterial = A.stone;
    }
  }
}
