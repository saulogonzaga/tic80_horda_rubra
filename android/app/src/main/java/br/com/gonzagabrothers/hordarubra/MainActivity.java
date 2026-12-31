package br.com.gonzagabrothers.hordarubra;

import android.app.Activity;
import android.os.Build;
import android.os.Bundle;
import android.view.DisplayCutout;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebSettings;
import android.webkit.WebView;

/** Tela única: mostra o jogo (assets/index.html) em tela cheia. O jogo não usa internet. */
public class MainActivity extends Activity {
    private WebView jogo;

    @Override protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        jogo = new WebView(this);
        jogo.setBackgroundColor(getColor(R.color.fundo));
        jogo.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = jogo.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        s.setAllowFileAccess(true); // só o próprio arquivo do jogo, dentro do aplicativo
        jogo.setWebViewClient(new android.webkit.WebViewClient() {
            @Override public void onPageFinished(WebView v, String url) { recorte(); }
        });
        setContentView(jogo);
        jogo.loadUrl("file:///android_asset/index.html");
    }

    /** Conta ao jogo a altura do recorte da câmera, para o placar não ficar embaixo dele. */
    private void recorte() {
        if (Build.VERSION.SDK_INT < 28 || jogo.getRootWindowInsets() == null) return;
        DisplayCutout c = jogo.getRootWindowInsets().getDisplayCutout();
        if (c == null) return;
        int px = Math.round(c.getSafeInsetTop() / getResources().getDisplayMetrics().density) + 4;
        jogo.evaluateJavascript("document.documentElement.style.setProperty('--topo','" + px + "px')", null);
    }

    @SuppressWarnings("deprecation")
    @Override public void onWindowFocusChanged(boolean foco) {
        super.onWindowFocusChanged(foco);
        if (foco) getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override protected void onPause() { jogo.evaluateJavascript("window.pausar&&pausar()", null); jogo.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); jogo.onResume(); }
    @Override protected void onDestroy() { jogo.destroy(); super.onDestroy(); }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() { jogo.evaluateJavascript("!!(window.voltar&&voltar())", r -> { if (!"true".equals(r)) finish(); }); }
}
