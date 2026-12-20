package com.engashwaqalmunmms.bloomstudio

import android.content.ContentValues
import android.content.Context
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import android.util.Base64
import android.view.HapticFeedbackConstants
import android.webkit.WebView
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.lifecycleScope
import androidx.webkit.JavaScriptReplyProxy
import androidx.webkit.WebMessageCompat
import androidx.webkit.WebViewCompat
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONObject

/** What the game asks of the phone: a light tap when a flower lands, and saving a photograph. */
class Bridge(context: Context, private val lifecycleOwner: LifecycleOwner) : WebViewCompat.WebMessageListener {
    private val resolver = context.applicationContext.contentResolver

    override fun onPostMessage(
        view: WebView,
        message: WebMessageCompat,
        sourceOrigin: Uri,
        isMainFrame: Boolean,
        replyProxy: JavaScriptReplyProxy,
    ) {
        val body = runCatching { JSONObject(message.data.orEmpty()) }.getOrNull() ?: return
        val reply = { ok: Boolean -> replyProxy.postMessage(JSONObject().put("id", body.optInt("id")).put("ok", ok).toString()) }
        when (body.optString("type")) {
            "tap" -> {
                view.performHapticFeedback(feedback(body.optString("kind")))
                reply(true)
            }
            "photo" -> lifecycleOwner.lifecycleScope.launch {
                reply(withContext(Dispatchers.IO) { save(body.optString("image")) })
            }
            else -> reply(false)
        }
    }

    private fun feedback(kind: String) =
        if (kind == "finish" && Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) HapticFeedbackConstants.CONFIRM
        else HapticFeedbackConstants.CONTEXT_CLICK

    private fun save(image: String): Boolean {
        val data = runCatching { Base64.decode(image, Base64.DEFAULT) }.getOrNull()?.takeIf { it.isNotEmpty() } ?: return false
        val details = ContentValues().apply {
            put(MediaStore.Images.Media.DISPLAY_NAME, "Bloom Studio ${System.currentTimeMillis()}.png")
            put(MediaStore.Images.Media.MIME_TYPE, "image/png")
            put(MediaStore.Images.Media.RELATIVE_PATH, "${Environment.DIRECTORY_PICTURES}/Bloom Studio")
            put(MediaStore.Images.Media.IS_PENDING, 1)
        }
        val uri = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, details) ?: return false
        return runCatching {
            checkNotNull(resolver.openOutputStream(uri)).use { it.write(data) }
            resolver.update(uri, ContentValues().apply { put(MediaStore.Images.Media.IS_PENDING, 0) }, null, null)
        }.onFailure { resolver.delete(uri, null, null) }.isSuccess
    }
}
