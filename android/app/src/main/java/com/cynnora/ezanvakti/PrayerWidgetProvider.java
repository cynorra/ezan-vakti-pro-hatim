package com.cynnora.ezanvakti;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.view.View;
import android.widget.RemoteViews;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Shows the next prayer and the day's six times, computed from the month of times the app
 * stored, so the widget stays current while the app is closed.
 */
public class PrayerWidgetProvider extends AppWidgetProvider {

    private static final String PREFS = "widget_prefs";
    private static final int[] NAME_IDS = {R.id.name0, R.id.name1, R.id.name2, R.id.name3, R.id.name4, R.id.name5};
    private static final int[] TIME_IDS = {R.id.time0, R.id.time1, R.id.time2, R.id.time3, R.id.time4, R.id.time5};

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        refresh(context);
    }

    private static final String ACTION_REFRESH = "com.cynnora.ezanvakti.REFRESH";
    private static final String CHANNEL = "countdown";
    private static final int ONGOING_ID = 7001;
    static final String ONGOING_KEY = "ongoing";

    @Override
    public void onReceive(Context context, Intent intent) {
        String action = intent.getAction();
        // The countdown notification must move on even when no widget is placed.
        if (ACTION_REFRESH.equals(action) || Intent.ACTION_BOOT_COMPLETED.equals(action)
                || Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)) {
            refresh(context);
        } else {
            super.onReceive(context, intent);
        }
    }

    /** Redraws widgets and the countdown notification, then wakes up at the next prayer. */
    static void refresh(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, PrayerWidgetProvider.class));
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        boolean ongoing = prefs.getBoolean(ONGOING_KEY, true);
        if (!ongoing) NotificationManagerCompat.from(context).cancel(ONGOING_ID);
        if (ids.length == 0 && !ongoing) return;

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_prayer);
        Intent open = context.getPackageManager().getLaunchIntentForPackage(context.getPackageName());
        if (open != null) {
            views.setOnClickPendingIntent(R.id.widget_root,
                    PendingIntent.getActivity(context, 0, open, PendingIntent.FLAG_IMMUTABLE));
        }

        long nextAt = 0;
        try {
            JSONObject data = new JSONObject(prefs.getString("schedule", "{}"));
            JSONArray days = data.getJSONArray("days");
            JSONArray names = data.getJSONArray("names");
            long now = System.currentTimeMillis();
            search:
            for (int d = 0; d < days.length(); d++) {
                JSONArray day = days.getJSONArray(d);
                for (int p = 0; p < day.length(); p++) {
                    JSONObject prayer = day.getJSONObject(p);
                    if (prayer.getLong("at") <= now) continue;
                    nextAt = prayer.getLong("at");
                    int next = prayer.getInt("i");
                    views.setTextViewText(R.id.widget_title, names.getString(next) + "  " + prayer.getString("time"));
                    views.setTextViewText(R.id.widget_city, data.optString("city"));
                    for (int column = 0; column < 6; column++) {
                        views.setTextViewText(NAME_IDS[column], names.getString(column));
                        views.setTextViewText(TIME_IDS[column], "--:--");
                    }
                    for (int k = 0; k < day.length(); k++) {
                        JSONObject item = day.getJSONObject(k);
                        int column = item.getInt("i");
                        views.setTextViewText(TIME_IDS[column], item.getString("time"));
                    }
                    for (int column = 0; column < 6; column++) {
                        int color = column == next ? 0xFFF4D03F : 0xFFFFFFFF;
                        views.setTextColor(NAME_IDS[column], color);
                        views.setTextColor(TIME_IDS[column], color);
                    }
                    views.setViewVisibility(R.id.widget_row, View.VISIBLE);
                    if (ongoing) {
                        showCountdown(context, names.getString(next) + "  " + prayer.getString("time"),
                                data.optString("city"), data.optString("label", "Countdown"), nextAt);
                    }
                    break search;
                }
            }
        } catch (JSONException ignored) {
            // Nothing stored yet: the layout's placeholder stays.
        }

        for (int id : ids) manager.updateAppWidget(id, views);
        if (nextAt > 0) scheduleRefresh(context, nextAt + 1000);
    }

    /** A quiet, permanent notification that counts down to the next prayer. */
    private static void showCountdown(Context context, String title, String city, String label, long at) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(CHANNEL, label, NotificationManager.IMPORTANCE_LOW);
            channel.setShowBadge(false);
            context.getSystemService(NotificationManager.class).createNotificationChannel(channel);
        }
        int icon = context.getResources().getIdentifier("notification_icon", "drawable", context.getPackageName());
        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL)
                .setSmallIcon(icon != 0 ? icon : context.getApplicationInfo().icon)
                .setColor(0xFF0D7A3E)
                .setContentTitle(title)
                .setContentText(city)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setShowWhen(true)
                .setWhen(at)
                .setUsesChronometer(true)
                .setChronometerCountDown(true)
                .setCategory(NotificationCompat.CATEGORY_STATUS)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC);
        Intent open = context.getPackageManager().getLaunchIntentForPackage(context.getPackageName());
        if (open != null) {
            builder.setContentIntent(PendingIntent.getActivity(context, 2, open, PendingIntent.FLAG_IMMUTABLE));
        }
        try {
            NotificationManagerCompat.from(context).notify(ONGOING_ID, builder.build());
        } catch (SecurityException ignored) {
            // Notifications not allowed yet.
        }
    }

    private static void scheduleRefresh(Context context, long at) {
        Intent intent = new Intent(context, PrayerWidgetProvider.class).setAction(ACTION_REFRESH);
        PendingIntent pending = PendingIntent.getBroadcast(context, 1, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S || alarms.canScheduleExactAlarms()) {
            alarms.setExact(AlarmManager.RTC, at, pending);
        } else {
            alarms.set(AlarmManager.RTC, at, pending);
        }
    }
}
