package io.cinemaglass.companion;

import android.content.SharedPreferences;
import android.os.SystemClock;
import java.io.*;
import java.net.*;
import java.security.SecureRandom;
import java.util.concurrent.*;
import org.json.JSONObject;

// One bounded, serial loopback endpoint. No notification data or external network requests.
final class Bridge {
    final Probe service;
    final SharedPreferences prefs;
    final SecureRandom rng=new SecureRandom();
    volatile ServerSocket listener;
    volatile boolean stopped;
    String code="";
    long expiry;
    int attempts;
    Bridge(Probe p){service=p;prefs=p.getSharedPreferences("link",0);}
    void pair(){
        code=String.valueOf(10000000+rng.nextInt(90000000));
        expiry=SystemClock.elapsedRealtime()+120000;attempts=5;
    }
    void close(){
        stopped=true;
        try{if(listener!=null)listener.close();}catch(IOException ignored){}
    }
    void start(){
        new Thread(()->{
            try(ServerSocket server=new ServerSocket()){
                server.setReuseAddress(true);
                server.bind(new InetSocketAddress("127.0.0.1",37941),4);
                listener=server;
                while(!stopped){
                    try(Socket socket=server.accept()){
                        socket.setSoTimeout(1500);
                        serve(socket);
                    }catch(Exception ignored){}
                }
            }catch(IOException ignored){}finally{listener=null;}
        },"CinemaLocal").start();
    }
    private void serve(Socket socket)throws Exception{
        BufferedInputStream in=new BufferedInputStream(socket.getInputStream());
        StringBuilder head=new StringBuilder();
        long limit=SystemClock.elapsedRealtime()+3000;
        while(head.length()<8192 && SystemClock.elapsedRealtime()<limit){
            int c=in.read();if(c<0)return;head.append((char)c);
            if(c==10 && head.toString().endsWith("\r\n\r\n"))break;
        }
        String[] lines=head.toString().split("\r\n");
        boolean options=lines[0].equals("OPTIONS /v1 HTTP/1.1");
        if(!options&&!lines[0].equals("POST /v1 HTTP/1.1"))return;
        String origin="",host="";int len=0;
        for(String line:lines){
            int sep=line.indexOf(':');if(sep<0)continue;
            String name=line.substring(0,sep),value=line.substring(sep+1).trim();
            if("Origin".equalsIgnoreCase(name))origin=value;
            if("Host".equalsIgnoreCase(name))host=value;
            if("Content-Length".equalsIgnoreCase(name))len=Integer.parseInt(value);
            if("Transfer-Encoding".equalsIgnoreCase(name))return;
        }
        if(!host.equals("127.0.0.1:37941")||!origin.matches("null|https?://[A-Za-z0-9.:-]{1,200}"))return;
        final String site=origin;
        String body="{}";
        if(!options){
            if(len<2||len>8192)return;
            byte[] data=new byte[len];
            for(int i=0;i<len;){
                if(SystemClock.elapsedRealtime()>limit)return;
                int n=in.read(data,i,len-i);if(n<1)return;i+=n;
            }
            JSONObject request=new JSONObject(new String(data,"UTF-8"));
            FutureTask<String> job=new FutureTask<>(()->handle(site,request));
            service.handler.post(job);
            try{body=job.get(2,TimeUnit.SECONDS);}finally{job.cancel(false);}
        }
        String headers="HTTP/1.1 200 OK\r\nConnection: close\r\nCache-Control: no-store\r\nContent-Type: application/json\r\nAccess-Control-Allow-Origin: "+origin+"\r\nAccess-Control-Allow-Methods: POST\r\nAccess-Control-Allow-Headers: content-type\r\nAccess-Control-Allow-Private-Network: true\r\n\r\n";
        socket.getOutputStream().write((headers+body).getBytes("UTF-8"));
    }
    String handle(String site,JSONObject q)throws Exception{
        if(stopped||service!=Probe.connected)return "{}";
        String op=q.optString("op");
        JSONObject ok=new JSONObject().put("ok",true);
        if("pair".equals(op)){
            if(code.isEmpty()||SystemClock.elapsedRealtime()>=expiry||attempts<=0)return "{}";
            attempts--;
            if(!code.equals(q.optString("code")))return "{}";
            code="";
            byte[] bytes=new byte[32];rng.nextBytes(bytes);
            String key=android.util.Base64.encodeToString(bytes,android.util.Base64.NO_WRAP);
            service.session.stop();
            prefs.edit().clear().putString("key",key).putString("site",site).apply();
            return ok.put("key",key).toString();
        }
        if(!site.equals(prefs.getString("site",""))||!prefs.getString("key","").equals(q.optString("key")))return "{}";
        if(op.equals("ping"))return ok.toString();
        if(op.equals("unlink")){
            service.session.end("Связь отключена");prefs.edit().clear().apply();code="";return ok.toString();
        }
        String id=q.optString("id");
        if(!id.matches("[0-9a-z]{8,48}"))return "{}";
        if(op.equals("read"))return id.equals(prefs.getString("id",""))?prefs.getString("progress","{}"):"{}";
        if(service.running)return "{}";
        if(op.equals("start"))service.session.start(id,q);
        else if(op.equals("marks")&&id.equals(service.session.id))service.session.marks(q);
        else return "{}";
        return ok.toString();
    }
}
