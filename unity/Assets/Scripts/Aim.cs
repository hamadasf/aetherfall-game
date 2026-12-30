using UnityEngine;
/// Marks on the ground: where a skill will go while its button is held, and how far each tower can reach.
public class Aim : MonoBehaviour {
  static readonly int T = Shader.PropertyToID("_Tint"), S = Shader.PropertyToID("_Size"), K = Shader.PropertyToID("_Kind"), B = Shader.PropertyToID("_Box");
  MeshRenderer r; MaterialPropertyBlock mb; static Mesh q;
  public static Aim Make(Material m, string n) { if (!q) { q = new Mesh { vertices = new[] { new Vector3(-1, 0, -1), new Vector3(-1, 0, 1), new Vector3(1, 0, 1), new Vector3(1, 0, -1) }, uv = new[] { Vector2.zero, Vector2.up, Vector2.one, Vector2.right }, triangles = new[] { 0, 1, 2, 0, 2, 3 } }; q.RecalculateBounds(); } var a = new GameObject(n).AddComponent<Aim>(); a.gameObject.AddComponent<MeshFilter>().sharedMesh = q; a.r = a.gameObject.AddComponent<MeshRenderer>(); a.r.sharedMaterial = m; a.r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; a.r.receiveShadows = false; a.mb = new MaterialPropertyBlock(); a.Hide(); return a; }
  public void Hide() { r.enabled = false; }
  void Put(Vector3 at, float yaw, Vector2 half, float kind, Color c) { r.enabled = true; at.y = .085f; transform.SetPositionAndRotation(at, Quaternion.Euler(0, yaw, 0)); transform.localScale = new Vector3(half.x, 1, half.y); mb.SetColor(T, c); mb.SetVector(S, half); mb.SetFloat(K, kind); r.SetPropertyBlock(mb); }
  public void Ring(Vector3 at, float rad, Color c) => Put(at, 0, Vector2.one * (rad + .12f), 0, c);
  public void Foot(Vector3 at, Color c, float yaw = 0) => Put(at, yaw, Vector2.one * 1.5f, 3, c);
  public void Circle(Vector3 at, float rad, Color c) => Put(at, 0, Vector2.one * (rad + .12f), 1, c);
  /// a long field at a distance, two threads tie it to him
  public void Box(Vector3 from, Vector3 d, float yaw, float dist, float l, float w, Color c) { float a = Mathf.Min(0, dist - l) - .3f, b = dist + l + .3f, m = (a + b) / 2; mb.SetVector(B, new Vector4(l, w, dist - m, -m)); Put(from + d * m, yaw, new Vector2(w + .3f, (b - a) / 2), 4, c); }
  public void Path(Vector3 from, float yaw, float len, float half, Color c) => Put(from + Quaternion.Euler(0, yaw, 0) * Vector3.forward * len * .5f, yaw, new Vector2(half * 1.5f, len * .5f), 2, c);
}
