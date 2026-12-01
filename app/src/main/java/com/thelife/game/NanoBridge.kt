package com.thelife.game

import android.content.Context
import android.os.Build
import android.webkit.JavascriptInterface
import android.webkit.WebView
import androidx.activity.ComponentActivity
import androidx.lifecycle.lifecycleScope
import com.google.mlkit.genai.common.DownloadStatus
import com.google.mlkit.genai.common.FeatureStatus
import com.google.mlkit.genai.prompt.Generation
import com.google.mlkit.genai.prompt.ModelPreference
import com.google.mlkit.genai.prompt.ModelReleaseStage
import com.google.mlkit.genai.prompt.TextPart
import com.google.mlkit.genai.prompt.generateContentRequest
import com.google.mlkit.genai.prompt.generationConfig
import com.google.mlkit.genai.prompt.modelConfig
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.collect
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject
import java.util.concurrent.atomic.AtomicBoolean

class NanoBridge(
    private val activity: ComponentActivity,
    private val webView: WebView
) {
    private val preferences by lazy {
        activity.getSharedPreferences("thelife_nano", Context.MODE_PRIVATE)
    }
    private val checkLock = AtomicBoolean(false)
    private val downloadLock = AtomicBoolean(false)

    private inner class ModelOption(
        val id: String,
        val label: String,
        private val releaseStage: Int,
        private val modelPreference: Int
    ) {
        @Volatile
        var status = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) "checking" else "unsupported"

        @Volatile
        var model = ""

        @Volatile
        var error = ""

        val client by lazy(LazyThreadSafetyMode.SYNCHRONIZED) {
            Generation.getClient(generationConfig {
                modelConfig = modelConfig {
                    releaseStage = this@ModelOption.releaseStage
                    preference = modelPreference
                }
            })
        }
    }

    private val options = listOf(
        ModelOption("stable_full", "Full · Stable", ModelReleaseStage.STABLE, ModelPreference.FULL),
        ModelOption("stable_fast", "Fast · Stable", ModelReleaseStage.STABLE, ModelPreference.FAST),
        ModelOption("preview_full", "Full · Preview", ModelReleaseStage.PREVIEW, ModelPreference.FULL),
        ModelOption("preview_fast", "Fast · Preview", ModelReleaseStage.PREVIEW, ModelPreference.FAST)
    )

    @Volatile
    private var selectedId = try {
        preferences.getString("model", null)?.takeIf { id -> options.any { it.id == id } } ?: "stable_full"
    } catch (_: Throwable) {
        "stable_full"
    }

    @Volatile
    private var currentStatus = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) "checking" else "unsupported"

    @Volatile
    private var downloadedBytes: Long = 0L

    @Volatile
    private var totalDownloadBytes: Long = 0L

    suspend fun checkAll() {
        if (!checkLock.compareAndSet(false, true)) return
        try {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
                options.forEach {
                    it.status = "unsupported"
                    it.model = ""
                    it.error = ""
                }
                updateStatus("unsupported")
                return
            }

            updateStatus("checking")
            var attempt = 0
            while (true) {
                var successfulChecks = 0
                options.forEach { option ->
                    option.status = "checking"
                    option.model = ""
                    option.error = ""
                    val status = try {
                        option.client.checkStatus()
                    } catch (error: Throwable) {
                        option.status = "error"
                        option.error = errorMessage(error)
                        return@forEach
                    }
                    successfulChecks++
                    option.status = statusName(status)
                    if (status != FeatureStatus.UNAVAILABLE) {
                        try {
                            option.model = option.client.getBaseModelName()
                        } catch (error: Throwable) {
                            option.error = errorMessage(error)
                        }
                    }
                }
                if (successfulChecks > 0 || attempt >= 2) break
                attempt++
                delay(1500)
                updateStatus("checking")
            }

            val selected = chooseSelectedOption()
            selectedId = selected.id
            updateStatus(selected.status)
        } catch (error: Throwable) {
            val selected = selectedOption()
            selected.status = "error"
            selected.error = errorMessage(error)
            updateStatus("error")
        } finally {
            checkLock.set(false)
        }
    }

    @JavascriptInterface
    fun status(): String = currentStatus

    @JavascriptInterface
    fun downloadProgress(): String = try {
        val total = totalDownloadBytes
        val done = downloadedBytes
        val pct = if (total > 0L) ((done * 100L) / total).coerceIn(0L, 100L).toInt() else -1
        JSONObject()
            .put("bytes", done)
            .put("total", total)
            .put("pct", pct)
            .put("downloading", downloadLock.get())
            .toString()
    } catch (_: Throwable) {
        "{}"
    }

    @JavascriptInterface
    fun models(): String = try {
        val selected = selectedId
        JSONArray().apply {
            options.forEach { option ->
                put(JSONObject()
                    .put("id", option.id)
                    .put("label", option.label)
                    .put("status", option.status)
                    .put("model", option.model)
                    .put("error", option.error)
                    .put("selected", option.id == selected))
            }
        }.toString()
    } catch (_: Throwable) {
        "[]"
    }

    @JavascriptInterface
    fun select(id: String?) {
        try {
            val option = options.firstOrNull { it.id == id } ?: return
            selectedId = option.id
            preferences.edit().putString("model", option.id).apply()
            updateStatus(if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) "unsupported" else option.status)
            activity.lifecycleScope.launch { checkAll() }
        } catch (_: Throwable) {
            updateStatus("error")
        }
    }

    @JavascriptInterface
    fun recheck() {
        try {
            activity.lifecycleScope.launch { checkAll() }
        } catch (_: Throwable) {
            updateStatus("error")
        }
    }

    @JavascriptInterface
    fun lastError(): String = try {
        selectedOption().error
    } catch (_: Throwable) {
        ""
    }

    @JavascriptInterface
    fun download() {
        try {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
                updateStatus("unsupported")
                return
            }
            if (!downloadLock.compareAndSet(false, true)) return
            val option = selectedOption()
            downloadedBytes = 0L
            totalDownloadBytes = 0L
            option.status = "downloading"
            option.error = ""
            postSelectedStatus(option)
            activity.lifecycleScope.launch {
                var failed = false
                try {
                    option.client.download().collect { status ->
                        when (status) {
                            is DownloadStatus.DownloadStarted -> {
                                totalDownloadBytes = status.bytesToDownload
                                downloadedBytes = 0L
                                option.status = "downloading"
                                option.error = ""
                                postSelectedStatus(option)
                            }
                            is DownloadStatus.DownloadProgress -> {
                                downloadedBytes = status.totalBytesDownloaded
                                option.status = "downloading"
                                option.error = ""
                                postSelectedStatus(option)
                            }
                            DownloadStatus.DownloadCompleted -> {
                                if (totalDownloadBytes > 0L) downloadedBytes = totalDownloadBytes
                                option.status = "available"
                                option.error = ""
                                postSelectedStatus(option)
                            }
                            is DownloadStatus.DownloadFailed -> {
                                failed = true
                                setOptionError(option, status.toString().ifBlank { "Download failed" })
                            }
                            else -> {
                                option.status = "downloading"
                                postSelectedStatus(option)
                            }
                        }
                    }
                    if (!failed) checkAll()
                } catch (error: Throwable) {
                    setOptionError(option, errorMessage(error))
                } finally {
                    downloadLock.set(false)
                }
            }
        } catch (error: Throwable) {
            downloadLock.set(false)
            val option = options.firstOrNull { it.id == selectedId }
            if (option != null) setOptionError(option, errorMessage(error)) else updateStatus("error")
        }
    }

    @JavascriptInterface
    fun generate(id: String?, prompt: String?, maxTokens: Int) {
        generateWithTemp(id, prompt, maxTokens, 0.8f)
    }

    @JavascriptInterface
    fun generateWithTemp(id: String?, prompt: String?, maxTokens: Int, temp: Float) {
        val requestId = id.orEmpty()
        try {
            val option = selectedOption()
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O || option.status != "available") {
                postResult(requestId, false, "")
                return
            }
            val input = prompt.orEmpty().take(16000)
            val clampedTemp = if (temp.isFinite()) temp.coerceIn(0.1f, 1.5f) else 0.8f
            activity.lifecycleScope.launch {
                try {
                    val response = option.client.generateContent(
                        generateContentRequest(TextPart(input)) {
                            temperature = clampedTemp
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

    fun close() {
        options.forEach { option ->
            try {
                option.client.close()
            } catch (_: Throwable) {
            }
        }
    }

    private fun selectedOption(): ModelOption =
        options.firstOrNull { it.id == selectedId } ?: options.first()

    private fun chooseSelectedOption(): ModelOption {
        val savedId = preferences.getString("model", null)
        val saved = options.firstOrNull { it.id == savedId }
        if (saved != null && (
                saved.status == "available" ||
                    saved.status == "downloadable" ||
                    saved.status == "downloading"
            )
        ) return saved
        return options.firstOrNull { it.status == "available" }
            ?: options.firstOrNull { it.status == "downloadable" || it.status == "downloading" }
            ?: options.first { it.id == "stable_full" }
    }

    private fun statusName(status: Int): String = when (status) {
        FeatureStatus.UNAVAILABLE -> "unsupported"
        FeatureStatus.DOWNLOADABLE -> "downloadable"
        FeatureStatus.DOWNLOADING -> "downloading"
        FeatureStatus.AVAILABLE -> "available"
        else -> "error"
    }

    private fun errorMessage(error: Throwable): String = try {
        val name = error.javaClass.simpleName.ifBlank { "Exception" }
        val message = error.message.orEmpty().take(120)
        if (message.isBlank()) name else "$name: $message"
    } catch (_: Throwable) {
        "Exception"
    }

    private fun setOptionError(option: ModelOption, message: String) {
        option.status = "error"
        option.error = message.ifBlank { "Unknown error" }.take(160)
        postSelectedStatus(option)
    }

    private fun postSelectedStatus(option: ModelOption) {
        if (option.id == selectedId) updateStatus(option.status) else postStatus()
    }

    private fun updateStatus(status: String) {
        currentStatus = status
        postStatus()
    }

    private fun postStatus() {
        try {
            val value = JSONObject.quote(currentStatus)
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
