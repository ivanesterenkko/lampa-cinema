package io.cinemaglass.companion;

import android.content.*;
import android.graphics.*;
import android.graphics.drawable.GradientDrawable;
import android.media.MediaMetadata;
import android.media.session.*;
import android.os.*;
import android.provider.Settings;
import android.service.notification.NotificationListenerService;
import android.view.*;
import android.widget.TextView;

// No notification payload callbacks, boot receivers or player launching.
public class Probe extends NotificationListenerService {
    static Probe connected;
    static final String VIMU = "net.gtvbox.videoplayer";
    final Handler handler = new Handler(Looper.getMainLooper());
    final Runnable tick = this::poll;
    long deadline, due, goal, foundAt;
    int phase;
    boolean commands, running, resume;
    MediaController target;
    TextView badge;
    String info = "", overlay = "";
    final Session session=new Session(this);
    Bridge bridge;
    public void onListenerConnected() {
        if(connected==this)return;
        connected=this;bridge=new Bridge(this);bridge.start();
    }
    public void onListenerDisconnected() { disconnect(); }
    public void onDestroy() { disconnect(); super.onDestroy(); }
    void disconnect() {
        session.stop(); if(bridge!=null)bridge.close();
        if (connected==this) connected=null;
        if (running) finish("Проверка прервана Android");
        hide();
    }
    void report(String text) {
        getSharedPreferences("probe",0).edit().putString("last",text+"\n"+info+"\n"+overlay).apply();
    }
    void arm(boolean active) {
        if (running) return;
        session.stop();
        target=null; phase=0; resume=false; commands=active; running=true;
        info=""; overlay=""; deadline=SystemClock.elapsedRealtime()+90000;
        report(active?"Запустите видео в ViMu в течение 90 с":"Запустите видео в течение 90 с");
        handler.postDelayed(tick,2500);
    }
    void finish(String text) {
        handler.removeCallbacks(tick);
        if (resume && target!=null) {
            try {target.getTransportControls().play();} catch (RuntimeException ignored) {}
        }
        resume=false; running=false; target=null;
        report(text);
    }
    static long position(PlaybackState s,long now) {
        return Checks.position(s.getPosition(),s.getLastPositionUpdateTime(),now,
            s.getState()==PlaybackState.STATE_PLAYING,s.getPlaybackSpeed());
    }
    void poll() {
        long now=SystemClock.elapsedRealtime();
        try {
            if (now>deadline) { finish("Время истекло. Подходящая сессия не найдена"); return; }
            if (target==null) {
                for (MediaController c:getSystemService(MediaSessionManager.class).getActiveSessions(new ComponentName(this,Probe.class))) {
                    PlaybackState state=c.getPlaybackState();
                    if (state==null || state.getState()!=PlaybackState.STATE_PLAYING) continue;
                    if (commands && !VIMU.equals(c.getPackageName())) continue;
                    target=c; foundAt=now; break;
                }
            }
            if (target!=null) {
                PlaybackState s=target.getPlaybackState();
                if (s==null) {finish("Плеер перестал передавать состояние");return;}
                long p=position(s,now), actions=s.getActions();
                boolean seek=(actions&PlaybackState.ACTION_SEEK_TO)!=0;
                boolean pause=(actions&PlaybackState.ACTION_PAUSE)!=0 && (actions&PlaybackState.ACTION_PLAY)!=0;
                if (phase==0) {
                    if(s.getState()!=PlaybackState.STATE_PLAYING){target=null;handler.postDelayed(tick,800);return;}
                    info=target.getPackageName()+"   ·   "+(p<0?"Позиция неизвестна":p/1000+" с")+
                        "\nЗаявлено     Перемотка "+(seek?"✓":"—")+"    Пауза и запуск "+(pause?"✓":"—");
                    if (commands && now-foundAt<5000 && (!seek || p<0 || target.getMetadata()==null || target.getMetadata().getLong(MediaMetadata.METADATA_KEY_DURATION)<=0)) {handler.postDelayed(tick,600);return;}
                    show();
                    if (!commands) {finish("Сессия найдена. Команды не отправлялись");return;}
                    MediaMetadata data=target.getMetadata();
                    long duration=data==null?0:data.getLong(MediaMetadata.METADATA_KEY_DURATION);
                    if (!seek || !Checks.safe(p,duration,s.getPlaybackSpeed())) {
                        finish("Нужны позиция, перемотка, скорость 1× и запас 20 с до конца");return;
                    }
                    deadline=now+12000; goal=p+10000; phase=1; due=now+1800;
                    target.getTransportControls().seekTo(goal);
                } else if (now>=due) {
                    if (phase==1) {
                        boolean moved=Checks.confirmed(p,goal);
                        info+="\nПосле команды +10 с     "+(moved?"позиция подтверждена":"нет подтверждения");
                        if (!moved || !pause || s.getState()!=PlaybackState.STATE_PLAYING) {finish("Тест перемотки завершён");return;}
                        phase=2; due=now+1200; resume=true;
                        target.getTransportControls().pause();
                    } else if (phase==2) {
                        info+="\nПауза     "+(s.getState()==PlaybackState.STATE_PAUSED?"подтверждена":"не подтверждена");
                        target.getTransportControls().play(); resume=false; phase=3; due=now+1500;
                    } else {finish(s.getState()==PlaybackState.STATE_PLAYING?"Воспроизведение продолжается":"Проверьте воспроизведение");return;}
                }
            }
            handler.postDelayed(tick,phase==0?850:250);
        } catch (RuntimeException ex) {finish("Проверка прервана · "+ex.getClass().getSimpleName());}
    }
    void show() {
        overlay="Окно поверх видео · нет разрешения";
        if (!Settings.canDrawOverlays(this)) return;
        try {
            hide();
            badge=new TextView(this);badge.setText("   Cinema Glass     •     Сессия найдена   ");
            badge.setTextColor(Color.WHITE);badge.setTextSize(18);badge.setPadding(22,16,22,16);
            GradientDrawable bg=new GradientDrawable();bg.setCornerRadius(50);bg.setColor(0xe624385a);bg.setStroke(2,0x88ceebff);badge.setBackground(bg);
            WindowManager.LayoutParams p=new WindowManager.LayoutParams(-2,-2,WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE,PixelFormat.TRANSLUCENT);
            p.gravity=Gravity.BOTTOM|Gravity.RIGHT;p.x=55;p.y=75;
            getSystemService(WindowManager.class).addView(badge,p);
            overlay="Окно отправлено на 4 с. Проверьте видимость глазами";
            handler.postDelayed(this::hide,4000);
        } catch (RuntimeException ex) {overlay="Окно недоступно";hide();}
    }
    void hide() {
        if (badge!=null) try {getSystemService(WindowManager.class).removeView(badge);} catch (RuntimeException ignored) {}
        badge=null;
    }
}
