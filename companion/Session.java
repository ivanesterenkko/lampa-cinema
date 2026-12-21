package io.cinemaglass.companion;

import android.content.ComponentName;
import android.graphics.*;
import android.graphics.drawable.GradientDrawable;
import android.media.MediaMetadata;
import android.media.session.*;
import android.os.SystemClock;
import android.provider.Settings;
import android.view.*;
import android.widget.TextView;
import org.json.*;
import java.util.*;

final class Session implements Runnable {
    final Probe p;
    Session(Probe service){p=service;}
    String id="",title="",label="",status="";
    JSONArray list;
    JSONObject choice,active;
    final Set<String> seen=new HashSet<>();
    MediaController player;
    TextView badge;
    int mode;
    long started,duration,saveAt,expires,sleepAt,expected,noticeAt,lastTime,lastTick;
    boolean auto,remaining,next;
    void start(String token,JSONObject q){
        stop();
        id=token;started=SystemClock.elapsedRealtime();
        mode=q.optInt("mode");remaining=q.optBoolean("remaining");
        int minutes=q.optInt("sleep");
        sleepAt=minutes==15||minutes==30||minutes==60?started+minutes*60000L:0;
        choice=new JSONObject();seen.clear();saveAt=0;duration=0;noticeAt=0;lastTick=0;
        p.bridge.prefs.edit().putString("id",id).remove("progress").apply();
        marks(q);status="Ожидание ViMu · 90 с";
        p.handler.postDelayed(this,450);
    }
    void marks(JSONObject q){
        list=q.optJSONArray("marks");expected=q.optLong("duration");
        next=q.optBoolean("next");
        if(active!=null){seen.remove(active.optString("type"));hide();}
    }
    void stop(){
        p.handler.removeCallbacks(this);hide();player=null;id="";
    }
    void end(String message){status=message;stop();}
    void hide(){
        if(badge!=null)try{p.getSystemService(WindowManager.class).removeView(badge);}catch(RuntimeException ignored){}
        active=null;badge=null;
    }
    void show(String text,JSONObject mark,long now,boolean automatic){
        if(!Settings.canDrawOverlays(p))return;
        hide();
        try{
            int pad=Math.round(14*p.getResources().getDisplayMetrics().density);
            badge=new TextView(p);badge.setTextSize(15);badge.setTextColor(0xff102034);
            badge.setPadding(pad*2,pad,pad*2,pad);
            GradientDrawable g=new GradientDrawable(GradientDrawable.Orientation.TL_BR,new int[]{0xfff8fdff,0xffacd9ff});
            g.setCornerRadius(pad*3);g.setStroke(2,Color.WHITE);badge.setBackground(g);
            active=mark;auto=automatic;label=text;
            expires=now+(auto?4000:mark==null?3500:8000);
            badge.setText(label+(auto?"  ·  4 с    Назад — отменить":""));
            int flags=WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL;
            if(mark==null)flags|=WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE|WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE;
            else{
                badge.setFocusableInTouchMode(true);
                badge.setOnClickListener(v->accept());
                badge.setOnKeyListener((v,k,e)->{
                    boolean ok=k==KeyEvent.KEYCODE_DPAD_CENTER||k==KeyEvent.KEYCODE_ENTER;
                    if(!ok&&k!=KeyEvent.KEYCODE_BACK)return false;
                    if(e.getAction()==KeyEvent.ACTION_UP){
                        if(ok)accept();
                        else{
                            if(auto&&mode==2){remember(false);save(lastTime);}
                            hide();
                        }
                    }
                    return true;
                });
            }
            WindowManager.LayoutParams params=new WindowManager.LayoutParams(-2,-2,WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,flags,PixelFormat.TRANSLUCENT);
            params.gravity=Gravity.BOTTOM|Gravity.END;params.x=pad*3;params.y=pad*4;
            p.getSystemService(WindowManager.class).addView(badge,params);
            if(mark!=null)badge.requestFocus();
        }catch(RuntimeException ex){hide();}
    }
    void remember(boolean value){
        if(active!=null&&active.optBoolean("trusted"))
            try{choice.put(active.optString("type"),value);}catch(JSONException ignored){}
    }
    void accept(){
        try{
            if(active==null||player==null||!badge.hasWindowFocus()||!sameMedia())return;
            PlaybackState state=player.getPlaybackState();
            if(state==null||state.getState()!=PlaybackState.STATE_PLAYING)return;
            long time=Probe.position(state,SystemClock.elapsedRealtime());
            if(state.getPlaybackSpeed()!=1f||time<active.optLong("a")||time>=active.optLong("b"))return;
            if("next".equals(active.optString("type"))){
                if(next&&(state.getActions()&PlaybackState.ACTION_SKIP_TO_NEXT)!=0){
                    save(time);player.getTransportControls().skipToNext();end("Переход запрошен");
                }
            }else if((state.getActions()&PlaybackState.ACTION_SEEK_TO)!=0){
                player.getTransportControls().seekTo(active.optLong("b"));
                if(mode==2){remember(true);save(time);}
            }
        }catch(RuntimeException ignored){}finally{hide();}
    }
    void save(long time){
        try{
            JSONObject data=new JSONObject().put("ok",true).put("time",time).put("duration",duration).put("choice",choice);
            p.bridge.prefs.edit().putString("progress",data.toString()).apply();
        }catch(JSONException ignored){}
    }
    String title(MediaMetadata m){return String.valueOf(m.getString(MediaMetadata.METADATA_KEY_TITLE));}
    boolean sameMedia(){
        MediaMetadata m=player.getMetadata();
        return m!=null&&duration==m.getLong(MediaMetadata.METADATA_KEY_DURATION)&&title.equals(title(m));
    }
    public void run(){
        try{poll();}catch(RuntimeException ex){end("Связь с ViMu прервана");}
        if(!id.isEmpty())p.handler.postDelayed(this,badge==null?900:250);
    }
    void poll(){
        long now=SystemClock.elapsedRealtime();
        if(player==null){
            if(now-started>90000){end("ViMu не найден за 90 с");return;}
            for(MediaController c:p.getSystemService(MediaSessionManager.class).getActiveSessions(new ComponentName(p,Probe.class))){
                if(!Probe.VIMU.equals(c.getPackageName()))continue;
                PlaybackState s=c.getPlaybackState();MediaMetadata m=c.getMetadata();
                if(s==null||s.getState()!=PlaybackState.STATE_PLAYING||s.getLastPositionUpdateTime()<started-1500||m==null)continue;
                long d=m.getLong(MediaMetadata.METADATA_KEY_DURATION);
                if(d<10000||d>86400000||expected>0&&Math.abs(expected-d)>2000)continue;
                player=c;duration=d;title=title(m);break;
            }
            if(player==null)return;
        }
        PlaybackState s=player.getPlaybackState();
        if(s==null||!sameMedia()||now-started>86400000||s.getState()==PlaybackState.STATE_STOPPED||
           s.getState()==PlaybackState.STATE_NONE||s.getState()==PlaybackState.STATE_ERROR){end("Сеанс завершён");return;}
        long time=Probe.position(s,now);
        if(time<0||time>duration+2000){hide();return;}
        if(active!=null && lastTick>0 && Math.abs((time-lastTime)-(now-lastTick))>1750)hide();
        lastTime=time;lastTick=now;
        if(now>=saveAt&&time>0){save(Math.min(duration,time));saveAt=now+4000;}
        if(s.getState()!=PlaybackState.STATE_PLAYING){
            if(sleepAt>0&&now>=sleepAt)sleepAt=0;
            hide();return;
        }
        long actions=s.getActions();
        status="ViMu   ·   Осталось "+((duration-time+59999)/60000)+" мин";
        if(sleepAt>0&&now>=sleepAt){
            sleepAt=0;boolean pause=(actions&PlaybackState.ACTION_PAUSE)!=0;
            if(pause)player.getTransportControls().pause();
            show(pause?"Таймер сна  ·  Пауза запрошена":"Таймер сна  ·  Пауза недоступна",null,now,false);
            return;
        }
        if(badge!=null){
            if(active!=null&&(s.getPlaybackSpeed()!=1f||time<active.optLong("a")||time>=active.optLong("b")||!Settings.canDrawOverlays(p)))hide();
            else if(now>=expires){if(auto)accept();else hide();}
            else if(auto){
                String countdown=label+"  ·  "+((expires-now+999)/1000)+" с    Назад — отменить";
                if(!countdown.contentEquals(badge.getText()))badge.setText(countdown);
            }
            if(badge!=null)return;
        }
        if(mode>0&&list!=null&&s.getPlaybackSpeed()==1f){
            for(int i=0;i<Math.min(list.length(),8);i++){
                JSONObject m=list.optJSONObject(i);if(m==null)continue;
                String kind=m.optString("type");long a=m.optLong("a"),b=m.optLong("b");
                if(seen.contains(kind)||time<a||time>b-1500)continue;
                boolean tail=kind.equals("next");
                if(tail){
                    if(!next||a<duration*.55||b!=duration||(actions&PlaybackState.ACTION_SKIP_TO_NEXT)==0)continue;
                }else if((!kind.equals("intro")&&!kind.equals("recap"))||!Checks.mark(a,b,duration,expected)||(actions&PlaybackState.ACTION_SEEK_TO)==0)continue;
                seen.add(kind);
                boolean automatic=!tail&&Checks.automatic(mode,m.optBoolean("trusted"),m.optBoolean("remember"),b-time);
                String text=tail?"Следующая серия":kind.equals("intro")?"Пропустить заставку":"Пропустить повтор";
                show(automatic?text:"OK   "+text+"    ·    Назад",m,now,automatic);
                return;
            }
        }
        if(remaining&&now>=noticeAt){noticeAt=now+900000;show(status,null,now,false);}
    }
}
