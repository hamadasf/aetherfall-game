package com.aetherfall.game;

import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.HashMap;
import java.util.Map;

/** Runs the game from the files packed in the app. Nothing is loaded from the internet. */
public class MainActivity extends Activity {
  private static final String HOST = "aetherfall.local";
  private static final String HOME = "https://" + HOST + "/index.html";
  private WebView web;
  private long lastBack;

  @Override protected void onCreate(Bundle state) {
    super.onCreate(state);
    Window w = getWindow();
    w.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    if (Build.VERSION.SDK_INT >= 28) {
      // LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES: draw beside the camera hole
      try {
        WindowManager.LayoutParams p = w.getAttributes();
        WindowManager.LayoutParams.class.getField("layoutInDisplayCutoutMode").setInt(p, 1);
        w.setAttributes(p);
      } catch (Exception ignored) { }
    }
    start();
  }

  private void start() {
    web = new WebView(this);
    web.setBackgroundColor(Color.rgb(10, 16, 38));
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    web.setHapticFeedbackEnabled(false);
    web.setLongClickable(true);
    web.setOnLongClickListener(new View.OnLongClickListener() {
      @Override public boolean onLongClick(View v) { return true; }
    });
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setTextZoom(100);
    s.setSupportZoom(false);
    s.setUserAgentString(s.getUserAgentString() + " AetherfallApp");
    web.setWebViewClient(new Files());
    web.addJavascriptInterface(new Host(), "AFHost");
    setContentView(web, new ViewGroup.LayoutParams(-1, -1));
    hideBars();
    web.loadUrl(HOME);
  }

  /** What the page may ask of the phone: how warm it is, how fast the screen runs, and to keep and share the picture of a result. */
  private class Host {
    /** 0 cool to 6, as Android 10 and later report it. Older phones cannot tell and answer 0. */
    @JavascriptInterface public int heat() {
      if (Build.VERSION.SDK_INT < 29) return 0;
      try {
        Object p = getSystemService("power");
        return (Integer) p.getClass().getMethod("getCurrentThermalStatus").invoke(p);
      } catch (Exception e) {
        return 0;
      }
    }

    /** The screen speed that fits the number of pictures the game draws. 0 leaves it to the phone. */
    @JavascriptInterface public void rate(final int hz) {
      if (hz < 0 || hz > 240) return;
      runOnUiThread(new Runnable() {
        @Override public void run() {
          try {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.preferredRefreshRate = hz;
            getWindow().setAttributes(p);
          } catch (Exception ignored) { }
        }
      });
    }

    @JavascriptInterface public boolean share(String jpeg) {
      if (Build.VERSION.SDK_INT < 29 || jpeg == null || jpeg.length() > 6000000) return false;
      try {
        ContentValues c = new ContentValues();
        c.put("_display_name", "VALORYX-" + System.currentTimeMillis() + ".jpg");
        c.put("mime_type", "image/jpeg");
        c.put("relative_path", "Pictures/VALORYX");
        Uri u = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, c);
        if (u == null) return false;
        OutputStream o = getContentResolver().openOutputStream(u);
        try { o.write(Base64.decode(jpeg, Base64.DEFAULT)); } finally { o.close(); }
        final Intent i = new Intent(Intent.ACTION_SEND).setType("image/jpeg").putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        runOnUiThread(new Runnable() { @Override public void run() { startActivity(Intent.createChooser(i, "VALORYX")); } });
        return true;
      } catch (Exception e) {
        return false;
      }
    }
  }

  private class Files extends WebViewClient {
    @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
      String path = r.getUrl().getPath();
      if (!HOST.equals(r.getUrl().getHost()) || path == null) return missing();
      try {
        InputStream in = getAssets().open("web" + ("/".equals(path) ? "/index.html" : path));
        Map<String, String> h = new HashMap<String, String>();
        h.put("Cache-Control", "no-cache");
        return new WebResourceResponse(type(path), text(path) ? "utf-8" : null, 200, "OK", h, in);
      } catch (Exception e) {
        return missing();
      }
    }

    public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
      return !HOST.equals(r.getUrl().getHost());
    }

    /** Android can stop the page to free memory: start it again instead of crashing. */
    public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
      ((ViewGroup) v.getParent()).removeView(v);
      v.destroy();
      start();
      return true;
    }
  }

  private static WebResourceResponse missing() {
    return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<String, String>(), new ByteArrayInputStream(new byte[0]));
  }

  private static boolean text(String p) {
    return p.endsWith("/") || p.endsWith(".html") || p.endsWith(".js") || p.endsWith(".css") || p.endsWith(".json");
  }

  private static String type(String p) {
    if (p.endsWith(".js")) return "text/javascript";
    if (p.endsWith(".css")) return "text/css";
    if (p.endsWith(".json")) return "application/json";
    if (p.endsWith(".mp3")) return "audio/mpeg";
    if (p.endsWith(".webm")) return "video/webm";
    if (p.endsWith(".webp")) return "image/webp";
    if (p.endsWith("/") || p.endsWith(".html")) return "text/html";
    return "application/octet-stream";
  }

  private void hideBars() {
    getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }

  @Override public void onWindowFocusChanged(boolean focus) {
    super.onWindowFocusChanged(focus);
    if (focus) hideBars();
  }

  @Override protected void onPause() { super.onPause(); web.onPause(); web.pauseTimers(); }

  @Override protected void onResume() { super.onResume(); web.resumeTimers(); web.onResume(); hideBars(); }

  @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }

  @Override public void onBackPressed() {
    web.evaluateJavascript("window.afBack?afBack():0", new ValueCallback<String>() {
      @Override public void onReceiveValue(String v) {
        if ("1".equals(v)) return;
        long now = System.currentTimeMillis();
        if (now - lastBack < 2000) finish();
        else { lastBack = now; Toast.makeText(MainActivity.this, "اضغط رجوع مرة أخرى للخروج", Toast.LENGTH_SHORT).show(); }
      }
    });
  }
}
