package com.dlsrks707.littlepocketfantasy

import android.view.View
import android.view.ViewGroup
import android.webkit.WebView
import org.junit.Assert.assertNotNull
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

/**
 * 액티비티가 기기 없이도 예외 없이 생성/표시/종료되는지 확인합니다.
 */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34])
class MainActivityLaunchTest {

    @Test
    fun activityStartsAndFinishesWithoutCrash() {
        val controller = Robolectric.buildActivity(MainActivity::class.java).setup()
        val activity = controller.get()
        assertNotNull("activity 가 생성되어야 합니다", activity)

        val content = activity.findViewById<View>(android.R.id.content)
        assertNotNull("루트 뷰가 붙어야 합니다", content)

        val webView = findWebView(content)
        assertNotNull("WebView 가 화면에 붙어야 합니다", webView)

        controller.pause().resume().stop().destroy()
    }

    @Test
    @Config(sdk = [24])
    fun activityStartsOnAndroid7() {
        val controller = Robolectric.buildActivity(MainActivity::class.java).setup()
        val activity = controller.get()
        assertNotNull(activity)
        val webView = findWebView(activity.findViewById<View>(android.R.id.content))
        assertNotNull("API 24 에서도 WebView 가 붙어야 합니다", webView)
        controller.pause().resume().stop().destroy()
    }

    private fun findWebView(view: View): WebView? {
        if (view is WebView) return view
        if (view is ViewGroup) {
            for (i in 0 until view.childCount) {
                val found = findWebView(view.getChildAt(i))
                if (found != null) return found
            }
        }
        return null
    }
}
