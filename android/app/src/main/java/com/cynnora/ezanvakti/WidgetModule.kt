package com.cynnora.ezanvakti

import android.app.AlarmManager
import android.content.Context
import android.os.Build
import android.os.PowerManager
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class WidgetModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String {
        return "WidgetModule"
    }

    /** Whether Android lets the prayer alerts fire on the minute. */
    @ReactMethod
    fun getAlarmStatus(promise: Promise) {
        val context = reactApplicationContext
        val alarms = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val power = context.getSystemService(Context.POWER_SERVICE) as PowerManager
        val map = Arguments.createMap()
        map.putBoolean("exact", Build.VERSION.SDK_INT < Build.VERSION_CODES.S || alarms.canScheduleExactAlarms())
        map.putBoolean("unrestricted", power.isIgnoringBatteryOptimizations(context.packageName))
        promise.resolve(map)
    }

    @ReactMethod
    fun getCountdown(promise: Promise) {
        val prefs = reactApplicationContext.getSharedPreferences("widget_prefs", Context.MODE_PRIVATE)
        promise.resolve(prefs.getBoolean(PrayerWidgetProvider.ONGOING_KEY, true))
    }

    @ReactMethod
    fun setCountdown(enabled: Boolean) {
        val context = reactApplicationContext
        context.getSharedPreferences("widget_prefs", Context.MODE_PRIVATE).edit()
            .putBoolean(PrayerWidgetProvider.ONGOING_KEY, enabled).apply()
        PrayerWidgetProvider.refresh(context)
    }

    @ReactMethod
    fun setSchedule(json: String) {
        val context = reactApplicationContext
        context.getSharedPreferences("widget_prefs", Context.MODE_PRIVATE).edit().putString("schedule", json).apply()
        PrayerWidgetProvider.refresh(context)
    }
}
