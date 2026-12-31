using UnityEngine;
using System.Collections.Generic;
public class Snd : MonoBehaviour {
  static Snd I; static float vS = .8f, vM = .6f, vV = .9f; public static void Level(float s, float m, float v) { vS = s; vM = m; vV = v; if (I && I.ambS) I.ambS.volume = .37f * s; } AudioSource ambS; readonly Dictionary<string, AudioClip> c = new Dictionary<string, AudioClip>(); AudioSource music, tell, talk; readonly Queue<string> line = new Queue<string>(); readonly AudioSource[] s = new AudioSource[20]; readonly Dictionary<string, float> last = new Dictionary<string, float>(); int k;
  public static void Init(VAssets A) { I = new GameObject("Snd").AddComponent<Snd>(); foreach (var a in A.snd) if (a) I.c[a.name] = a; for (int i = 0; i < 20; i++) { I.s[i] = I.gameObject.AddComponent<AudioSource>(); I.s[i].playOnAwake = false; } I.music = I.Loop("music", .2f); I.ambS = I.Loop("amb", .3f); Opt.Apply(); I.tell = I.gameObject.AddComponent<AudioSource>(); I.talk = I.gameObject.AddComponent<AudioSource>(); }
  /// the announcer: one call after another, never two at once
  public static void Tell(string n) { if (I && I.c.ContainsKey(n) && I.line.Count < 3) I.line.Enqueue(n); }
  /// the hero's own voice: a new cry waits for the last unless it matters more
  public static void Talk(string n, float v = .9f, bool over = false) { if (!I || !I.c.TryGetValue(n, out var a) || (I.talk.isPlaying && !over)) return; I.talk.Stop(); I.talk.clip = a; I.talk.volume = v * vV * 1.1f; I.talk.pitch = n.StartsWith("v_") ? Random.Range(.94f, 1.05f) : 1; I.talk.Play(); }
  /// the words of a hero: 1 when he is chosen, 2 with a skill, 3 with the great one, 4 after a kill, 5 when he falls
  static string Word(string id, int j) => id != "azar" ? id + "_v" + j : j switch { 1 => "k1", 2 => Random.value < .5f ? "k3" : "k4", 3 => "k5", 4 => Random.value < .5f ? "k6" : "k7", _ => "k8" };
  public static void Say(string id, int j, bool over = false) => Talk(Word(id, j), 1, over); public static bool Has(string id, int j) => I && I.c.ContainsKey(Word(id, j)); static float heardT;
  /// the great cry of another hero, heard from where he stands; two never shout at once
  public static void Cry(string id, int j, Vector3 at) { if (!I || !I.c.TryGetValue(Word(id, j), out var a) || !Game.I.me || Time.unscaledTime < heardT) return; float m = (at - Game.I.me.transform.position).magnitude, v = Mathf.Clamp01(1.15f - m / 19) * .62f * vV; if (v < .05f) return; heardT = Time.unscaledTime + a.length * .7f; var q = I.s[I.k++ % 20]; q.clip = a; q.volume = v; q.panStereo = Mathf.Clamp((at.x - Game.I.me.transform.position.x) / 14, -.7f, .7f); q.pitch = 1; q.Play(); }
  public static bool Hush; public static bool Talking => I && I.talk.isPlaying;
  /// a sound for a finger on the glass
  public static void Tap(string n) { if (I && I.c.TryGetValue(n, out var a)) { var q = I.s[I.k++ % 20]; q.panStereo = 0; q.pitch = 1; q.volume = .87f * vS; q.clip = a; q.Play(); } }
  /// a sound that lasts as long as something is being done
  AudioSource held; public static void Hold(string n, float v, bool on) { if (!I) return; if (!I.held) I.held = I.gameObject.AddComponent<AudioSource>(); if (!on) { I.held.Stop(); return; } if (!I.c.TryGetValue(n, out var a)) return; I.held.clip = a; I.held.volume = v * vS * 1.25f; I.held.Play(); }
  void Update() { if (!tell.isPlaying && line.Count > 0) { tell.clip = c[line.Dequeue()]; tell.volume = Mathf.Min(1, vV * 1.1f); tell.Play(); } float w = (Hush ? .02f : tell.isPlaying ? .13f : .33f) * vM; music.volume = Mathf.MoveTowards(music.volume, w, Time.unscaledDeltaTime * (Hush ? 1.2f : .4f)); }
  AudioSource Loop(string n, float v) { var q = gameObject.AddComponent<AudioSource>(); q.clip = c.TryGetValue(n, out var a) ? a : null; q.loop = true; q.volume = v; if (a) q.Play(); return q; }
  public static void Play(string n, float v, Vector3 at, float pitch = 1) { if (!I || !Game.I.me || !I.c.TryGetValue(n, out var a)) return; Vector3 d = at - Game.I.me.transform.position; v *= Mathf.Clamp01(1.15f - d.magnitude / 17); v *= vS * 1.25f; if (v < .03f) return; if (I.last.TryGetValue(n, out float l) && Time.unscaledTime - l < .05f) return; I.last[n] = Time.unscaledTime; var q = I.s[I.k++ % 20]; q.clip = a; q.volume = v; q.panStereo = Mathf.Clamp(d.x / 14, -.7f, .7f); q.pitch = pitch * Random.Range(.94f, 1.06f); q.Play(); }
}
