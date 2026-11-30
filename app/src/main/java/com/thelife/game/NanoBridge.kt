package com.thelife.game

import android.os.Build
import android.webkit.JavascriptInterface
import android.webkit.WebView
import androidx.activity.ComponentActivity
import androidx.lifecycle.lifecycleScope
import com.google.mlkit.genai.common.DownloadStatus
import com.google.mlkit.genai.common.FeatureStatus
import com.google.mlkit.genai.prompt.Generation
import com.google.mlkit.genai.prompt.TextPart
import com.google.mlkit.genai.prompt.generateContentRequest
import kotlinx.coroutines.flow.collect
import kotlinx.coroutines.launch
import org.json.JSONObject

class NanoBridge(
    private val activity: ComponentActivity,
    private val webView: WebView
) {
    private val model by lazy(LazyThreadSafetyMode.SYNCHRONIZED) { Generation.getClient() }
    private val downloadLock = Any()

    @Volatile
    private var currentStatus = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) "checking" else "unsupported"

    @Volatile
    private var downloading = false

    suspend fun checkStatus() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            updateStatus("unsupported")
            return
        }
        try {
            updateStatus("checking")
            updateStatus(statusName(model.checkStatus()))
        } catch (_: Throwable) {
            updateStatus("unsupported")
        }
    }

    @JavascriptInterface
    fun status(): String = currentStatus

    @JavascriptInterface
    fun download() {
        try {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
                updateStatus("unsupported")
                return
            }
            val shouldStart = synchronized(downloadLock) {
                if (downloading) false else {
                    downloading = true
                    true
                }
            }
            if (!shouldStart) return
            activity.lifecycleScope.launch {
                try {
                    updateStatus("downloading")
                    model.download().collect { status ->
                        when (status) {
                            is DownloadStatus.DownloadStarted -> updateStatus("downloading")
                            is DownloadStatus.DownloadProgress -> updateStatus("downloading")
                            DownloadStatus.DownloadCompleted -> updateStatus("available")
                            is DownloadStatus.DownloadFailed -> updateStatus("unsupported")
                            else -> updateStatus("downloading")
                        }
                    }
                    if (currentStatus == "downloading") checkStatus()
                } catch (_: Throwable) {
                    updateStatus("unsupported")
                } finally {
                    synchronized(downloadLock) { downloading = false }
                }
            }
        } catch (_: Throwable) {
            synchronized(downloadLock) { downloading = false }
            updateStatus("unsupported")
        }
    }

    @JavascriptInterface
    fun generate(id: String?, prompt: String?, maxTokens: Int) {
        val requestId = id.orEmpty()
        try {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O || currentStatus != "available") {
                postResult(requestId, false, "")
                return
            }
            val input = prompt.orEmpty().take(12000)
            activity.lifecycleScope.launch {
                try {
                    val response = model.generateContent(
                        generateContentRequest(TextPart(input)) {
                            temperature = 0.8f
                            maxOutputTokens = maxTokens.coerceIn(1, 256)
                        }
                    )
                    val text = response.candidates.firstOrNull()?.text.orEmpty()
                    postResult(requestId, text.isNotBlank(), text)
                } catch (_: Throwable) {
                    postResult(requestId, false, "")
                }
            }
        } catch (_: Throwable) {
            postResult(requestId, false, "")
        }
    }

    private fun statusName(status: Int): String = when (status) {
        FeatureStatus.UNAVAILABLE -> "unsupported"
        FeatureStatus.DOWNLOADABLE -> "downloadable"
        FeatureStatus.DOWNLOADING -> "downloading"
        FeatureStatus.AVAILABLE -> "available"
        else -> "unsupported"
    }

    private fun updateStatus(status: String) {
        currentStatus = status
        try {
            val value = JSONObject.quote(status)
            postJavascript("window.__tlNano&&window.__tlNano.onStatus($value)")
        } catch (_: Throwable) {
        }
    }

    private fun postResult(id: String, ok: Boolean, text: String) {
        try {
            val js = "window.__tlNano&&window.__tlNano.onResult(" +
                "${JSONObject.quote(id)},$ok,${JSONObject.quote(text)})"
            postJavascript(js)
        } catch (_: Throwable) {
        }
    }

    private fun postJavascript(script: String) {
        try {
            activity.runOnUiThread {
                try {
                    webView.evaluateJavascript(script, null)
                } catch (_: Throwable) {
                }
            }
        } catch (_: Throwable) {
        }
    }
}
