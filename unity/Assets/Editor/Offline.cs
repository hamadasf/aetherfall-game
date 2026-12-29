#if UNITY_ANDROID
using System.IO;
/// The game is played offline: Unity's own request for the internet is taken out of the app.
public class Offline : UnityEditor.Android.IPostGenerateGradleAndroidProject {
  public int callbackOrder => 99;
  public void OnPostGenerateGradleAndroidProject(string path) { foreach (var f in Directory.GetFiles(Path.Combine(path, ".."), "AndroidManifest.xml", SearchOption.AllDirectories)) { var s = File.ReadAllText(f); if (!s.Contains("android.permission.INTERNET") || f.Contains("intermediates")) continue; if (!s.Contains("xmlns:tools")) s = s.Replace("<manifest ", "<manifest xmlns:tools=\"http://schemas.android.com/tools\" "); s = System.Text.RegularExpressions.Regex.Replace(s, "<uses-permission[^>]*android.permission.INTERNET\"[^>]*/>", "<uses-permission android:name=\"android.permission.INTERNET\" tools:node=\"remove\" />"); File.WriteAllText(f, s); UnityEngine.Debug.Log("VX offline " + f); } }
}
#endif
