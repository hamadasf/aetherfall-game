using UnityEngine;
using System.Collections.Generic;
public class Snd : MonoBehaviour {
  static Snd I; readonly Dictionary<string, AudioClip> c = new Dictionary<string, AudioClip>(); readonly AudioSource[] s = new AudioSource[16]; readonly Dictionary<string, float> last = new Dictionary<string, float>(); int k;
  public static void Init(VAssets A) { I = new GameObject("Snd").AddComponent<Snd>(); foreach (var a in A.snd) if (a) I.c[a.name] = a; for (int i = 0; i < 16; i++) { I.s[i] = I.gameObject.AddComponent<AudioSource>(); I.s[i].playOnAwake = false; } I.Loop("music", .22f); I.Loop("amb", .3f); }
  void Loop(string n, float v) { if (!c.TryGetValue(n, out var a)) return; var q = gameObject.AddComponent<AudioSource>(); q.clip = a; q.loop = true; q.volume = v; q.Play(); }
  public static void Play(string n, float v, Vector3 at, float pitch = 1) { if (!I || !Game.I.me || !I.c.TryGetValue(n, out var a)) return; Vector3 d = at - Game.I.me.transform.position; v *= Mathf.Clamp01(1.15f - d.magnitude / 17); if (v < .03f) return; if (I.last.TryGetValue(n, out float l) && Time.unscaledTime - l < .05f) return; I.last[n] = Time.unscaledTime; var q = I.s[I.k++ % 16]; q.clip = a; q.volume = v; q.panStereo = Mathf.Clamp(d.x / 14, -.7f, .7f); q.pitch = pitch * Random.Range(.94f, 1.06f); q.Play(); }
}
