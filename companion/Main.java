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
        g.setCornerRadius(dp(18));g.setStroke(dp(1),0x48cbebff);return g;
    }
    TextView line(LinearLayout parent,String value,int size,int color){
        TextView t=new TextView(this); t.setText(value);t.setTextColor(color);t.setTextSize(size);t.setLineSpacing(0,1.08f);
        t.setPadding(0,dp(4),0,dp(4));parent.addView(t,new LinearLayout.LayoutParams(-1,-2));return t;
    }
    void action(String value,Runnable run){
        TextView t=line(menu,value,16,Color.WHITE);
        t.setFocusable(true);t.setClickable(true);t.setPadding(dp(18),dp(11),dp(18),dp(11));
        ((LinearLayout.LayoutParams)t.getLayoutParams()).bottomMargin=dp(8);
        t.setBackground(glass(0xc0374f70,0xb41a2842));
        t.setOnFocusChangeListener((v,f)->{t.setBackground(f?glass(0xffe6f5ff,0xffa5d6ff):glass(0xc0374f70,0xb41a2842));t.setTextColor(f?0xff101c30:Color.WHITE);});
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
    public void onCreate(Bundle b){
        super.onCreate(b);
        ScrollView scroll=new ScrollView(this);scroll.setFillViewport(true);
        scroll.setBackground(new GradientDrawable(GradientDrawable.Orientation.TL_BR,new int[]{0xff243f63,0xff0a1224,0xff121931}));
        LinearLayout root=new LinearLayout(this);root.setOrientation(1);root.setGravity(Gravity.CENTER_VERTICAL);
        root.setPadding(dp(42),dp(24),dp(42),dp(24));scroll.addView(root);
        line(root,"C I N E M A   G L A S S      /      C O M P A N I O N     0.1",12,0xffacd9ff);
        line(root,"Проверка внешнего плеера",29,Color.WHITE);
        LinearLayout row=new LinearLayout(this);row.setPadding(0,dp(14),0,dp(10));root.addView(row);
        menu=new LinearLayout(this);menu.setOrientation(1);row.addView(menu,new LinearLayout.LayoutParams(0,-2,4));
        LinearLayout panel=new LinearLayout(this);panel.setOrientation(1);panel.setBackground(glass(0x88375072,0xaa18253b));
        panel.setPadding(dp(19),dp(14),dp(19),dp(15));
        LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(0,-2,6);lp.leftMargin=dp(18);row.addView(panel,lp);
        status=line(panel,"",15,0xff98e9dd);
        report=line(panel,"",16,Color.WHITE);
        line(panel,"Начните проверку, откройте видео и вернитесь сюда за результатом. Окно поверх видео необязательно.",14,0xffc7d9ed);
        action("1    Доступ к уведомлениям",()->settings(false));
        action("2    Окно поверх видео",()->settings(true));
        action("Проверить без перемотки",()->check(false));
        action("Тест ViMu   ·   +10 с и пауза",()->check(true));
        action("Остановить и очистить",()->{
            Probe p=Probe.connected;
            if (p!=null){p.finish("");p.hide();}
            getSharedPreferences("probe",0).edit().clear().apply();update();
        });
        line(root,"Android даёт широкий доступ к уведомлениям для поиска медиасессий. Companion не обрабатывает их текст. Результат хранится только на ТВ. После теста можно отключить оба разрешения.",13,0xffbfd1e8);
        setContentView(scroll);menu.getChildAt(0).requestFocus();
    }
    void update(){
        handler.removeCallbacksAndMessages(null);
        Probe p=Probe.connected;
        status.setText((p==null?"Доступ не подключён":p.running?"Идёт проверка":"Готово к проверке")+(Settings.canDrawOverlays(this)?"   ·   Окно разрешено":""));
        report.setText(getSharedPreferences("probe",0).getString("last","Пока нет результатов"));
        handler.postDelayed(this::update,1000);
    }
    public void onResume(){super.onResume();update();}
    public void onPause(){handler.removeCallbacksAndMessages(null);super.onPause();}
}
