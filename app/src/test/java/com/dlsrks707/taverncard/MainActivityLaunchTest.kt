package com.dlsrks707.taverncard

import android.content.pm.PackageManager
import android.os.Build
import android.view.View
import android.view.ViewGroup
import android.webkit.WebSettings
import android.webkit.WebView
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

/**
 * 액티비티가 기기 없이도 예외 없이 생성/표시/종료되는지 확인합니다.
 * "아이콘을 누르면 바로 꺼짐" 유형의 문제는 대부분 onCreate 예외이므로,
 * 실제 매니페스트의 테마·리소스를 그대로 적용한 상태로 생명주기를 끝까지 돌려 봅니다.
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
        assertNotNull("WebView 가 화면에 붙어야 합니다 (실패 시 안내 화면)", webView)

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

    @Test
    fun backPressDoesNotCrashWhenWebViewIsPresent() {
        val controller = Robolectric.buildActivity(MainActivity::class.java).setup()
        val activity = controller.get()
        activity.onBackPressed()
        controller.pause().resume().stop().destroy()
    }

    @Test
    fun apiLevelIsSupported() {
        assertTrue(Build.VERSION.SDK_INT >= 24)
    }

    /** APK 버전이 1.2.0 인지 (사용자가 설치한 버전을 확인할 수 있는 값) */
    @Test
    fun versionNameIsOneTwoZero() {
        val controller = Robolectric.buildActivity(MainActivity::class.java).setup()
        val activity = controller.get()
        val info = activity.packageManager.getPackageInfo(activity.packageName, 0)
        assertEquals("1.2.0", info.versionName)
        assertEquals(10, info.versionCode)
        controller.pause().resume().stop().destroy()
    }

    /**
     * 업데이트 후 WebView 가 예전 assets 을 캐시에서 보여주지 않도록
     * LOAD_NO_CACHE + localStorage 가 켜져 있는지 확인합니다.
     */
    @Test
    fun webViewDoesNotUseCache() {
        val controller = Robolectric.buildActivity(MainActivity::class.java).setup()
        val activity = controller.get()
        val webView = findWebView(activity.findViewById<View>(android.R.id.content))
        assertNotNull("WebView 가 있어야 합니다", webView)
        webView?.let {
            assertEquals(
                "cacheMode 은 LOAD_NO_CACHE 여야 합니다",
                WebSettings.LOAD_NO_CACHE,
                it.settings.cacheMode
            )
            assertTrue("localStorage 를 써야 하므로 domStorage 가 켜져 있어야 합니다", it.settings.domStorageEnabled)
            assertTrue("게임 로직에 자바스크립트가 켜져 있어야 합니다", it.settings.javaScriptEnabled)
        }
        controller.pause().resume().stop().destroy()
    }

    /** 인터넷 권한이 없는 오프라인 앱인지 */
    @Test
    fun appRequestsNoDangerousPermissions() {
        val controller = Robolectric.buildActivity(MainActivity::class.java).setup()
        val activity = controller.get()
        val requested = activity.packageManager
            .getPackageInfo(activity.packageName, PackageManager.GET_PERMISSIONS)
            .requestedPermissions
        assertTrue(
            "권한이 없어야 합니다: ${requested?.joinToString()}",
            requested == null || requested.isEmpty()
        )
        controller.pause().resume().stop().destroy()
    }

    /** 게임 화면과 카드 일러스트가 APK assets 에 실제로 들어 있는지 */
    @Test
    fun gameAssetsArePackaged() {
        val controller = Robolectric.buildActivity(MainActivity::class.java).setup()
        val activity = controller.get()
        val assets = activity.assets

        val html = assets.open("index.html").bufferedReader().use { it.readText() }
        assertTrue("index.html 에 게임 제목이 있어야 합니다", html.contains("시작의 선술집"))
        assertTrue("index.html 이 app.js 를 불러야 합니다", html.contains("js/app.js"))

        val data = assets.open("js/data.js").bufferedReader().use { it.readText() }
        assertTrue("카드 데이터가 있어야 합니다", data.contains("\"cards\""))
        assertTrue("7종 캐릭터 중 톰이 있어야 합니다", data.contains("\"name\": \"톰\""))

        val engine = assets.open("js/engine.js").bufferedReader().use { it.readText() }
        assertTrue("게임 엔진이 있어야 합니다", engine.contains("createEngine"))

        assertTrue("산골마을 카드가 데이터에 있어야 합니다", data.contains("mountain_village"))
        assertTrue("산골마을 시리즈 특성이 있어야 합니다", data.contains("산골의 평온"))
        assertTrue("어두운 깊은 숲 카드가 데이터에 있어야 합니다", data.contains("dark_forest"))
        assertTrue("으스스한 공동묘지 카드가 데이터에 있어야 합니다", data.contains("spooky_graveyard"))
        assertTrue("언데드 종족 특성이 있어야 합니다", data.contains("오프라인 효율"))
        assertTrue("공동묘지 시리즈 특성이 있어야 합니다", data.contains("공동묘지의 정적"))
        assertTrue("미친박사의 연구실 카드가 데이터에 있어야 합니다", data.contains("mad_lab"))
        assertTrue("피조물 종족 특성이 있어야 합니다", data.contains("마일리지 상점 할인"))
        assertTrue("연구실 시리즈 특성이 있어야 합니다", data.contains("연구실의 과부하"))
        assertTrue("신규 시리즈가 데이터에 있어야 합니다", data.contains("spirit_tree") && data.contains("golden_pantheon"))
        assertTrue("자동 해금 조건이 데이터에 있어야 합니다", data.contains("autoUnlock"))
        assertTrue("신 종족 특성이 있어야 합니다", data.contains("신의 가호"))
        assertTrue("일일 선술집 의뢰 3종이 데이터에 있어야 합니다", data.contains("dailyQuests") && data.contains("오늘의 시음") && data.contains("암시장 순찰"))
        assertTrue("중·후반 업적(고유 카드·신화 수집)이 데이터에 있어야 합니다", data.contains("uniqueCards") && data.contains("rarityCollected"))

        val css = assets.open("css/style.css").bufferedReader().use { it.readText() }
        assertTrue("★5 금장 테두리가 있어야 합니다", css.contains("border: 2px solid #f2c96c"))
        assertTrue("일러스트를 덮는 홀로그램 효과가 없어야 합니다", !css.contains("@keyframes holo"))
        assertTrue("일일 의뢰·필터 UI 스타일이 있어야 합니다", css.contains(".quest") && css.contains(".reveal-filter"))

        val cards = assets.list("cards") ?: emptyArray()
        assertEquals("카드 일러스트 212장이 있어야 합니다", 212, cards.size)

        controller.pause().resume().stop().destroy()
    }

    private fun findWebView(root: View?): WebView? {
        if (root == null) return null
        if (root is WebView) return root
        if (root is ViewGroup) {
            for (i in 0 until root.childCount) {
                val found = findWebView(root.getChildAt(i))
                if (found != null) return found
            }
        }
        return null
    }
}
