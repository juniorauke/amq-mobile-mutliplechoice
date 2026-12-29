package com.amqmobile

import android.annotation.SuppressLint
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.view.WindowManager
import android.webkit.CookieManager
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature

class MainActivity : AppCompatActivity() {

    private lateinit var web: WebView
    private val home = "https://animemusicquiz.com/"
    private val origin = "https://animemusicquiz.com"

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        if (Build.VERSION.SDK_INT >= 28) {
            window.attributes.layoutInDisplayCutoutMode =
                WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
        }
        hideSystemBars()

        // pozwala podejrzeć stronę z komputera: Chrome → chrome://inspect (telefon przez USB)
        WebView.setWebContentsDebuggingEnabled(true)

        web = WebView(this)
        setContentView(web)

        with(web.settings) {
            javaScriptEnabled = true
            domStorageEnabled = true                 // logowanie / ustawienia AMQ
            mediaPlaybackRequiresUserGesture = false // muzyka bez dotykania ekranu
            useWideViewPort = true                   // szanuj <meta viewport>
            loadWithOverviewMode = false
            setSupportZoom(false)
            builtInZoomControls = false
        }
        CookieManager.getInstance().apply {
            setAcceptCookie(true)
            setAcceptThirdPartyCookies(web, true)
        }

        val script = currentScript()
        refreshScriptInBackground()   // nowa wersja skryptu wchodzi przy następnym uruchomieniu aplikacji
        val hasDocStart = WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)
        if (hasDocStart) {
            // skrypt startuje przed skryptami strony (jak @run-at document-start)
            WebViewCompat.addDocumentStartJavaScript(web, script, setOf(origin))
        }

        web.webViewClient = object : WebViewClient() {
            override fun onPageStarted(view: WebView, url: String?, favicon: android.graphics.Bitmap?) {
                // zapasowo, gdy WebView nie wspiera document-start
                if (!hasDocStart) view.evaluateJavascript(script, null)
            }
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                val host = request.url.host ?: return false
                if (host == "animemusicquiz.com" || host.endsWith(".animemusicquiz.com")) return false
                startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(request.url.toString())))
                return true
            }
        }

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() { moveTaskToBack(true) }  // gra ma własny przycisk "Leave"
        })

        if (savedInstanceState == null) web.loadUrl(linkFrom(intent) ?: home) else web.restoreState(savedInstanceState)
    }

    // --- skrypt hostowany w repozytorium zamiast na sztywno w APK ---
    // Źródło: publiczne repozytorium GitHub (plik leży tam samo, gdzie w projekcie: app/src/main/assets/amq-mobile.js).
    private val scriptUrl =
        "https://raw.githubusercontent.com/juniorauke/amq-mobile-mutliplechoice/main/app/src/main/assets/amq-mobile.js"

    // Plik w pamięci podręcznej jest związany z wersją zainstalowanej aplikacji: po instalacji nowego APK
    // stary plik jest ignorowany i do czasu pobrania świeżego używamy kopii wbudowanej w APK.
    private fun cacheFile(): java.io.File {
        val stamp = packageManager.getPackageInfo(packageName, 0).lastUpdateTime
        return java.io.File(filesDir, "amq-mobile-$stamp.js")
    }

    private fun currentScript(): String {
        val f = cacheFile()
        return if (f.exists() && f.length() > 0) f.readText()
        else assets.open("amq-mobile.js").bufferedReader().use { it.readText() }
    }

    private fun refreshScriptInBackground() {
        val target = cacheFile()
        Thread {
            try {
                val c = java.net.URL(scriptUrl).openConnection() as java.net.HttpURLConnection
                c.connectTimeout = 5000
                c.readTimeout = 8000
                if (c.responseCode == 200) {
                    val text = c.inputStream.bufferedReader().use { it.readText() }
                    // prosta kontrola: to musi wyglądać jak nasz skrypt, a nie strona błędu
                    if (text.contains("==UserScript==") && text.length > 2000) target.writeText(text)
                }
            } catch (e: Exception) {
                // brak sieci: zostaje poprzednia wersja
            }
        }.start()
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        web.saveState(outState)
    }

    // --- zaproszenia do pokoi: https://animemusicquiz.com/invite?roomId=...&password=... ---
    // Adres z linku, który otworzył aplikację (tylko animemusicquiz.com po https)
    private fun linkFrom(i: Intent?): String? {
        val u = i?.data ?: return null
        val host = u.host ?: return null
        val ok = u.scheme == "https" && (host == "animemusicquiz.com" || host.endsWith(".animemusicquiz.com"))
        return if (ok) u.toString() else null
    }

    // Aplikacja już działa, a ktoś kliknął kolejny link (launchMode=singleTask)
    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        linkFrom(intent)?.let { web.loadUrl(it) }
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) hideSystemBars()
    }

    private fun hideSystemBars() {
        val c = WindowCompat.getInsetsController(window, window.decorView)
        c.systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        c.hide(WindowInsetsCompat.Type.systemBars())
    }
}