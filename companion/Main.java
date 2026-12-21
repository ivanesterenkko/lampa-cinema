package io.cinemaglass.companion;

import android.app.*;
import android.content.*;
import android.graphics.*;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import android.view.*;
import android.widget.*;

public class Main extends Activity {
    LinearLayout menu;
    TextView status, report;
    final Handler handler=new Handler(Looper.getMainLooper());
    int dp(int n){return Math.round(n*getResources().getDisplayMetrics().density);}
    GradientDrawable glass(int a,int b) {
        GradientDrawable g=new GradientDrawable(GradientDrawable.Orientation.TL_BR,new int[]{a,b});
        g.setCornerRadius(dp(14));g.setStroke(dp(1),0x48cbebff);return g;
    }
    TextView line(LinearLayout parent,String value,int size,int color){
        TextView t=new TextView(this); t.setText(value);t.setTextColor(color);t.setTextSize(size);t.setLineSpacing(0,1.08f);
        t.setPadding(0,dp(4),0,dp(4));parent.addView(t,new LinearLayout.LayoutParams(-1,-2));return t;
    }
    void action(String value,Runnable run){
        TextView t=line(content,value,16,Color.WHITE);
        t.setFocusable(true);t.setClickable(true);t.setPadding(dp(18),dp(11),dp(18),dp(11));
        ((LinearLayout.LayoutParams)t.getLayoutParams()).bottomMargin=dp(8);
        t.setBackground(glass(0x23bed8ff,0x10bed8ff));
        t.setOnFocusChangeListener((v,f)->{t.setBackground(f?glass(0xffe6f5ff,0xffa5d6ff):glass(0x23bed8ff,0x10bed8ff));t.setTextColor(f?0xff101c30:Color.WHITE);});
        t.setOnClickListener(v->run.run());
    }
    void settings(boolean overlay) {
        try {
            Intent i=new Intent(overlay?Settings.ACTION_MANAGE_OVERLAY_PERMISSION:Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS);
            if(overlay)i.setData(Uri.parse("package:"+getPackageName()));
            startActivity(i);
        } catch (RuntimeException e) {
            Toast.makeText(this,"Откройте настройки ТВ → Приложения → Специальный доступ",Toast.LENGTH_LONG).show();
        }
    }
    void check(boolean commands){
        Probe p=Probe.connected;
        if(p==null){settings(false);return;}
        if(p.running)return;
        if(!commands){p.arm(false);moveTaskToBack(true);return;}
        new AlertDialog.Builder(this).setTitle("Проверить ViMu?")
            .setMessage("Запустите тестовый ролик в ViMu в течение 90 секунд. Если ViMu уже играет, тест начнётся сразу. Видео перемотается на 10 секунд вперёд, затем ненадолго встанет на паузу. Позиция просмотра может сохраниться.")
            .setNegativeButton("Отмена",null).setPositiveButton("Начать",(d,w)->{
                if(Probe.connected==p){p.arm(true);moveTaskToBack(true);}
            }).show();
    }
    LinearLayout content;
    TextView tip;
    int tab=-1;
    final String[] sections={"Подключение","Разрешения","Проверка ViMu","Управление"};
    LinearLayout column(ViewGroup parent,int weight){
        LinearLayout l=new LinearLayout(this);l.setOrientation(1);
        l.setPadding(dp(22),dp(22),dp(22),dp(20));
        parent.addView(l,new LinearLayout.LayoutParams(0,-1,weight));return l;
    }
    void tab(int index){
        if(index==tab)return;
        tab=index;content.removeAllViews();status=null;report=null;
        for(int i=1;i<=sections.length;i++){
            View v=menu.getChildAt(i);
            if(!v.hasFocus())v.setBackground(i==index+1?glass(0x405eafff,0x263e86df):null);
        }
        heading(content,sections[index]);
        if(index==0){
            status=line(content,"",14,0xffa4e7df);
            report=line(content,"",24,Color.WHITE);
            action("Получить код",()->{
                Probe p=Probe.connected;
                if(p==null){settings(false);return;}
                if(p.bridge.listener!=null)p.bridge.pair();
                else Toast.makeText(this,"Локальный порт недоступен. Перезапустите Companion",Toast.LENGTH_LONG).show();
                update();
            });
            line(content,"В Lampa откройте Cinema Glass → Настройки → Companion → Подключить ViMu.",14,0xffd0def1);
            tip.setText("Код действует 2 минуты на этом ТВ. Вводите его только в Cinema Glass.");
        }else if(index==1){
            status=line(content,"",14,0xffa4e7df);
            action("Доступ к уведомлениям",()->settings(false));
            action("Поверх других приложений",()->settings(true));
            line(content,"В списке Android выберите Cinema Glass Companion. Второе разрешение нужно для кнопок поверх ViMu.",14,0xffd0def1);
            tip.setText("Android даёт широкий доступ к уведомлениям для поиска плеера. Текст не обрабатывается. Сеть используется для связи внутри ТВ.");
        }else if(index==2){
            action("Проверить без перемотки",()->check(false));
            action("Тест ViMu   ·   +10 с и пауза",()->check(true));
            report=line(content,"",14,0xffd0def1);
            tip.setText("Откройте ролик за 90 секунд и вернитесь сюда. Тест завершает текущий сеанс Smart Skip.");
        }else{
            status=line(content,"",14,0xffa4e7df);
            action("Остановить сеанс",()->{
                Probe p=Probe.connected;
                if(p!=null){p.session.end("Сеанс остановлен");if(p.running)p.finish("Тест остановлен");p.hide();}
                update();
            });
            action("Отключить и очистить",()->{
                Probe p=Probe.connected;
                if(p!=null){p.session.end("");p.bridge.code="";if(p.running)p.finish("");p.hide();}
                getSharedPreferences("probe",0).edit().clear().apply();
                getSharedPreferences("link",0).edit().clear().apply();update();
            });
            line(content,"Заставки и повторы настраиваются в разделе просмотра Cinema Glass. Таймер сна и остаток времени — в Companion внутри Lampa.",14,0xffd0def1);
            tip.setText("Сброс удалит ключ, последний результат теста и позицию на этом ТВ. Доступы можно отозвать в разделе «Разрешения».");
        }
        update();
    }
    void heading(LinearLayout parent,String value){
        TextView t=line(parent,value,22,Color.WHITE);t.setTypeface(Typeface.create("sans-serif-medium",0));
        t.setLetterSpacing(-.025f);t.setPadding(0,0,0,dp(16));
    }
    public void onCreate(Bundle b){
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
        FrameLayout root=new FrameLayout(this);
        GradientDrawable sky=new GradientDrawable(GradientDrawable.Orientation.TL_BR,new int[]{0xff334967,0xff101928,0xff080c14});
        sky.setGradientType(GradientDrawable.RADIAL_GRADIENT);sky.setGradientCenter(.78f,.1f);
        sky.setGradientRadius(getResources().getDisplayMetrics().widthPixels*.85f);
        root.setBackground(sky);
        LinearLayout sheet=new LinearLayout(this);sheet.setBackground(glass(0xc927384f,0xea0a101c));
        sheet.setClipToOutline(true);sheet.setElevation(dp(20));
        android.util.DisplayMetrics dm=getResources().getDisplayMetrics();
        root.addView(sheet,new FrameLayout.LayoutParams((int)(dm.widthPixels*.88f),(int)(dm.heightPixels*.82f),Gravity.CENTER));
        menu=column(sheet,32);menu.setBackgroundColor(0x12c3deff);
        heading(menu,"Cinema Glass");
        for(int i=0;i<sections.length;i++){
            final int n=i;
            TextView t=line(menu,sections[i],15,Color.WHITE);t.setFocusable(true);
            t.setPadding(dp(12),dp(11),dp(9),dp(11));
            ((LinearLayout.LayoutParams)t.getLayoutParams()).bottomMargin=dp(6);
            t.setOnFocusChangeListener((v,f)->{
                if(f)tab(n);
                t.animate().scaleX(f?1.025f:1f).scaleY(f?1.025f:1f).setDuration(150).start();
                t.setTextColor(f?0xff111a28:Color.WHITE);
                t.setBackground(f?glass(0xffffffff,0xffc7e5ff):tab==n?glass(0x405eafff,0x263e86df):null);
            });
            t.setOnClickListener(v->{tab(n);content.requestFocus();});
        }
        menu.addView(new View(this),new LinearLayout.LayoutParams(-1,0,1));
        line(menu,"Companion   0.2.0",13,0xffc0cfe4);
        LinearLayout main=column(sheet,68);
        ScrollView scroll=new ScrollView(this);
        main.addView(scroll,new LinearLayout.LayoutParams(-1,0,1));
        content=new LinearLayout(this);content.setOrientation(1);scroll.addView(content);
        View rule=new View(this);rule.setBackgroundColor(0x30cfdeff);main.addView(rule,new LinearLayout.LayoutParams(-1,dp(1)));
        tip=line(main,"",13,0xffc0cfe4);tip.setPadding(0,dp(12),0,0);
        setContentView(root);tab(0);menu.getChildAt(1).requestFocus();
    }
    public void onBackPressed(){
        if(content.hasFocus())menu.getChildAt(tab+1).requestFocus();else super.onBackPressed();
    }
    void update(){
        handler.removeCallbacksAndMessages(null);
        Probe p=Probe.connected;
        boolean linked=getSharedPreferences("link",0).contains("key");
        String state=p==null?"Нужен доступ к уведомлениям":p.bridge.listener==null?"Нет локальной связи":linked?"Lampa подключена":"Готово к подключению";
        if(tab==0){
            status.setText(state);
            Bridge link=p==null?null:p.bridge;
            long left=link==null?0:(link.expiry-SystemClock.elapsedRealtime()+999)/1000;
            report.setText(left>0&&link.attempts>0&&!link.code.isEmpty()?link.code.substring(0,4)+" "+link.code.substring(4)+"   ·   "+left+" с":linked?"ViMu   /   Smart Skip":"Связать с Lampa");
        }else if(tab==1)status.setText((p==null?"Нет доступа":"Уведомления ✓")+(Settings.canDrawOverlays(this)?"   ·   Окно ✓":"   ·   Окно выключено"));
        else if(tab==2)report.setText(getSharedPreferences("probe",0).getString("last","Пока нет результатов"));
        else if(tab==3)status.setText(p!=null&&!p.session.status.isEmpty()?p.session.status:state);
        handler.postDelayed(this::update,1000);
    }
    public void onResume(){super.onResume();update();}
    public void onPause(){handler.removeCallbacksAndMessages(null);super.onPause();}
}
