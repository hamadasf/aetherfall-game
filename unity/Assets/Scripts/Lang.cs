using UnityEngine;
using System.Collections.Generic;
using System.Text;
/// Two languages. The code speaks English; T gives the Arabic, and Fix joins and orders the letters for a Text that knows only left to right.
public static class L {
  static int on = -1; public static bool Ar { get { if (on < 0) on = PlayerPrefs.GetString("lang", "ar") == "ar" ? 1 : 0; return on == 1; } set { on = value ? 1 : 0; PlayerPrefs.SetString("lang", value ? "ar" : "en"); PlayerPrefs.Save(); } }
  static Dictionary<string, string> d; static void Load() { d = new Dictionary<string, string>(); foreach (var src in new[] { Words.Match, Words.Heroes, Words.Menus }) foreach (var q in src.Split('\n')) { int i = q.IndexOf('='); if (i > 0) d[q.Substring(0, i).Trim()] = q.Substring(i + 1).Trim(); } }
  public static bool Has(string s) { if (d == null) Load(); return d.ContainsKey(s); }
  public static string T(string s) { if (!Ar || string.IsNullOrEmpty(s)) return s; if (d == null) Load(); return d.TryGetValue(s, out var a) ? a : s; }
  /// T with values put in for {0}, {1}
  public static string F(string s, params object[] v) => string.Format(T(s), v);
  // ---- joining
  static readonly Dictionary<char, (char c, bool two)> form = new Dictionary<char, (char, bool)>(); static L() { void A(string s, int at, bool two) { foreach (char c in s) { form[c] = ((char)at, two); at += two ? 2 : 4; } } A("\u0622\u0623\u0624\u0625", 0xFE81, true); A("\u0626", 0xFE89, false); A("\u0627", 0xFE8D, true); A("\u0628", 0xFE8F, false); A("\u0629", 0xFE93, true); A("\u062A\u062B\u062C\u062D\u062E", 0xFE95, false); A("\u062F\u0630\u0631\u0632", 0xFEA9, true); A("\u0633\u0634\u0635\u0636\u0637\u0638\u0639\u063A", 0xFEB1, false); A("\u0641\u0642\u0643\u0644\u0645\u0646\u0647", 0xFED1, false); A("\u0648\u0649", 0xFEED, true); A("\u064A", 0xFEF1, false); }
  static bool Mark(char c) => c >= 0x64B && c <= 0x655 || c == 0x670; static bool Arab(char c) => c >= 0x600 && c <= 0x6FF || c >= 0xFB50 && c <= 0xFEFF; static bool Fwd(char c) => c == 0x640 || form.TryGetValue(c, out var f) && !f.two; static bool Joins(char c) => c == 0x640 || form.ContainsKey(c);
  static string Join(string s) {
    var t = new StringBuilder(); foreach (char c in s) if (!Mark(c)) t.Append(c); s = t.ToString(); t.Clear();
    for (int i = 0; i < s.Length; i++) { char c = s[i]; if (!form.TryGetValue(c, out var f)) { t.Append(c); continue; } bool p = i > 0 && Fwd(s[i - 1]), n = !f.two && i + 1 < s.Length && Joins(s[i + 1]); if (c == 0x644 && i + 1 < s.Length) { int k = "\u0622\u0623\u0625\u0627".IndexOf(s[i + 1]); if (k >= 0) { t.Append((char)(0xFEF5 + k * 2 + (p ? 1 : 0))); i++; continue; } } t.Append((char)(f.c + (f.two ? p ? 1 : 0 : p ? n ? 3 : 1 : n ? 2 : 0))); }
    return t.ToString();
  }
  static bool Ltr(char c) => !Arab(c) && (char.IsLetterOrDigit(c));
  /// one line, turned round so that it reads right when drawn from the left; numbers and Latin words keep their own order
  static string Line(string s) {
    bool any = false; foreach (char c in s) if (Arab(c)) { any = true; break; } if (!any) return s; s = Join(s); var r = new List<string>(); int i = 0; while (i < s.Length) { if (Ltr(s[i]) || "+-".IndexOf(s[i]) >= 0 && i + 1 < s.Length && char.IsDigit(s[i + 1])) { int e = i + 1, last = i + 1; while (e < s.Length && !Arab(s[e]) && !(s[e] == ' ' && e + 1 < s.Length && s[e + 1] == ' ') && "()[]\u00B7".IndexOf(s[e]) < 0) { if (Ltr(s[e]) || "%'\u2019".IndexOf(s[e]) >= 0) last = e + 1; e++; } r.Add(s.Substring(i, last - i)); i = last; } else { char c = s[i++]; r.Add((c == '(' ? ')' : c == ')' ? '(' : c == '[' ? ']' : c == ']' ? '[' : c).ToString()); } } r.Reverse(); return string.Concat(r);
  }
  public static string Fix(string s) { if (string.IsNullOrEmpty(s)) return s; if (s.IndexOf('\n') < 0) return Line(s); var p = s.Split('\n'); for (int i = 0; i < p.Length; i++) p[i] = Line(p[i]); return string.Join("\n", p); }
  /// cut into lines no wider than w, before the turning
  public static string Wrap(string s, Font f, int size, FontStyle st, float w) {
    if (string.IsNullOrEmpty(s)) return s; f.RequestCharactersInTexture(Join(s) + " ", size, st); float W(string q) { float m = 0; foreach (char c in Join(q)) if (f.GetCharacterInfo(c, out var ci, size, st)) m += ci.advance; return m; } var o = new List<string>();
    foreach (var par in s.Split('\n')) { string cur = ""; foreach (var word in par.Split(' ')) { string t = cur == "" ? word : cur + " " + word; if (cur != "" && W(t) > w) { o.Add(cur); cur = word; } else cur = t; } o.Add(cur); } for (int i = 0; i < o.Count; i++) o[i] = Line(o[i]); return string.Join("\n", o);
  }
}
