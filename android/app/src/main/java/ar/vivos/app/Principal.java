package ar.vivos.app;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import androidx.swiperefreshlayout.widget.SwipeRefreshLayout;

public class Principal extends Activity {
    private static final String INICIO = "https://jro-ar.github.io/livedata-ar/";
    private static final String HOST = "jro-ar.github.io";

    private WebView web;
    private SwipeRefreshLayout tirar;
    private FrameLayout raiz;
    private View pantallaCompleta;
    private WebChromeClient.CustomViewCallback cerrarPantallaCompleta;

    @Override
    protected void onCreate(Bundle guardado) {
        super.onCreate(guardado);
        raiz = new FrameLayout(this);
        raiz.setBackgroundColor(Color.parseColor("#0f1115"));

        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#0f1115"));
        tirar = new SwipeRefreshLayout(this);
        tirar.setColorSchemeColors(Color.parseColor("#fc2044"));
        tirar.setProgressBackgroundColorSchemeColor(Color.parseColor("#1a1e26"));
        tirar.addView(web, new ViewGroup.LayoutParams(-1, -1));
        tirar.setOnChildScrollUpCallback((padre, hijo) -> web.getScrollY() > 0);
        tirar.setOnRefreshListener(() -> web.reload());
        raiz.addView(tirar, new FrameLayout.LayoutParams(-1, -1));
        setContentView(raiz);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setSupportMultipleWindows(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setUserAgentString(s.getUserAgentString() + " vivosARApp");
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, true);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest pedido) {
                if (!pedido.isForMainFrame()) return false;
                Uri u = pedido.getUrl();
                if (HOST.equals(u.getHost()) && u.getPath() != null && u.getPath().startsWith("/livedata-ar")) return false;
                abrirAfuera(u);
                return true;
            }

            @Override
            public void onPageFinished(WebView v, String url) {
                tirar.setRefreshing(false);
            }

            @Override
            public void onReceivedError(WebView v, WebResourceRequest pedido, WebResourceError error) {
                if (pedido.isForMainFrame()) {
                    tirar.setRefreshing(false);
                    v.loadDataWithBaseURL(INICIO,
                        "<html><body style='background:#0f1115;color:#eee;font-family:sans-serif;text-align:center;padding-top:40vh'>"
                        + "<h3>Sin conexión</h3><p style='color:#999'>Revisá internet y deslizá hacia abajo para reintentar.</p>"
                        + "<button onclick=\"location.href='" + INICIO + "'\" style='background:#fc2044;color:#fff;border:0;border-radius:8px;padding:10px 18px;font-size:15px'>Reintentar</button>"
                        + "</body></html>", "text/html", "utf-8", null);
                }
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onShowCustomView(View vista, CustomViewCallback cb) {
                if (pantallaCompleta != null) { cb.onCustomViewHidden(); return; }
                pantallaCompleta = vista;
                cerrarPantallaCompleta = cb;
                raiz.addView(vista, new FrameLayout.LayoutParams(-1, -1));
                tirar.setVisibility(View.GONE);
                getWindow().addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
            }

            @Override
            public void onHideCustomView() {
                salirPantallaCompleta();
            }
        });

        if (guardado != null) {
            web.restoreState(guardado);
        } else {
            web.loadUrl(destino(getIntent()));
        }
    }

    private String destino(Intent i) {
        if (i != null && i.getData() != null) {
            Uri u = i.getData();
            if (HOST.equals(u.getHost())) return u.toString();
        }
        return INICIO;
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        if (i != null && i.getData() != null) web.loadUrl(destino(i));
    }

    private void abrirAfuera(Uri u) {
        try {
            Intent i = new Intent(Intent.ACTION_VIEW, u);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(i);
        } catch (ActivityNotFoundException e) {
            // nada que hacer
        }
    }

    private void salirPantallaCompleta() {
        if (pantallaCompleta == null) return;
        raiz.removeView(pantallaCompleta);
        pantallaCompleta = null;
        tirar.setVisibility(View.VISIBLE);
        getWindow().clearFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
        if (cerrarPantallaCompleta != null) cerrarPantallaCompleta.onCustomViewHidden();
        cerrarPantallaCompleta = null;
    }

    @Override
    public void onBackPressed() {
        if (pantallaCompleta != null) { salirPantallaCompleta(); return; }
        if (web.canGoBack()) { web.goBack(); return; }
        super.onBackPressed();
    }

    @Override
    protected void onSaveInstanceState(Bundle b) {
        super.onSaveInstanceState(b);
        web.saveState(b);
    }

    @Override
    protected void onResume() { super.onResume(); web.onResume(); }

    @Override
    protected void onPause() { web.onPause(); super.onPause(); }
}
