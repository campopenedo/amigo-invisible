package com.zeky.amigo;
import android.app.*;
import android.content.*;
import android.net.Uri;
import android.os.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import org.json.*;
/** Avisos con las alarmas del propio Android: ni Google ni internet. Solo se programa el siguiente; al saltar, programa otro. */
class Avisos {
  static SharedPreferences p(Context c){ return c.getSharedPreferences("avisos",0); }
  static File f(Context c){ return new File(c.getFilesDir(),"avisos.json"); }
  static List<Agenda.A> parse(String s){ List<Agenda.A> l=new ArrayList<Agenda.A>(); try{ JSONArray j=new JSONArray(s); for(int i=0;i<j.length();i++){ JSONObject o=j.getJSONObject(i); Agenda.A a=new Agenda.A(); a.id=o.getString("id"); a.t=o.optString("t"); a.ms=o.optLong("ms"); a.titulo=o.optString("titulo"); a.texto=o.optString("texto"); a.margen=o.optInt("margen",30); l.add(a); } }catch(Exception e){} return l; }
  static List<Agenda.A> all(Context c){ List<Agenda.A> l=new ArrayList<Agenda.A>(); try{ if(f(c).exists()) l=parse(MainActivity.read(new FileInputStream(f(c)))); }catch(Exception e){} l.addAll(parse(p(c).getString("sueltos","[]"))); return l; }
  static synchronized void set(Context c,String json){ run(c); // primero, lo que tocara con la lista anterior
    try{ File n=new File(c.getFilesDir(),"avisos.tmp"); FileOutputStream o=new FileOutputStream(n); try{ o.write(json.getBytes(StandardCharsets.UTF_8)); } finally { o.close(); } n.renameTo(f(c)); }catch(Exception e){} plan(c); }
  /** Avisos sueltos: «en 10 minutos» y la prueba de Ajustes. */
  static synchronized void loose(Context c,String id,long ms,String titulo,String texto){ try{ JSONArray a=new JSONArray(p(c).getString("sueltos","[]")),b=new JSONArray(); long now=System.currentTimeMillis(); for(int i=0;i<a.length();i++){ JSONObject o=a.getJSONObject(i); if(!o.getString("id").equals(id)&&o.getLong("ms")>now-3600000L) b.put(o); }
      if(ms>0) b.put(new JSONObject().put("id",id).put("ms",ms).put("titulo",titulo).put("texto",texto).put("margen",60)); p(c).edit().putString("sueltos",b.toString()).commit(); }catch(Exception e){} plan(c); }
  static synchronized void run(Context c){ long now=System.currentTimeMillis(),from=p(c).getLong("hasta",now); if(from>now) from=now; for(Agenda.A a:Agenda.due(all(c),from,now)) show(c,a); p(c).edit().putLong("hasta",now).commit(); plan(c); }
  static void plan(Context c){ AlarmManager m=(AlarmManager)c.getSystemService(Context.ALARM_SERVICE); PendingIntent i=PendingIntent.getBroadcast(c,0,new Intent(c,AvisoReceiver.class).setAction("tocar"),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT); long t=Agenda.next(all(c),Math.min(System.currentTimeMillis(),p(c).getLong("hasta",Long.MAX_VALUE)));
    if(t==0){ m.cancel(i); return; } try{ m.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,t,i); }catch(SecurityException e){ m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,t,i); } }
  static PendingIntent act(Context c,String k,Agenda.A a){ return PendingIntent.getBroadcast(c,0,new Intent(c,AvisoReceiver.class).setAction(k).setData(Uri.parse("aviso:"+Uri.encode(a.id))).putExtra("id",a.id).putExtra("titulo",a.titulo).putExtra("texto",a.texto),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT); }
  static NotificationManager nm(Context c){ return (NotificationManager)c.getSystemService(Context.NOTIFICATION_SERVICE); }
  static void show(Context c,Agenda.A a){ Notification.Builder b=new Notification.Builder(c);
    if(Build.VERSION.SDK_INT>=26) try{ Class<?> k=Class.forName("android.app.NotificationChannel"); String id="alarmas"; Object ch=k.getConstructor(String.class,CharSequence.class,int.class).newInstance(id,"Avisos del amigo invisible",4); k.getMethod("enableVibration",boolean.class).invoke(ch,true);
      NotificationManager.class.getMethod("createNotificationChannel",k).invoke(nm(c),ch); Notification.Builder.class.getMethod("setChannelId",String.class).invoke(b,id); }catch(Exception e){}
    else b.setPriority(Notification.PRIORITY_HIGH).setDefaults(Notification.DEFAULT_ALL);
    b.setSmallIcon(R.drawable.n).setContentTitle(a.titulo).setContentText(a.texto).setAutoCancel(true).setWhen(a.at()).setShowWhen(true).setCategory(Notification.CATEGORY_REMINDER).setVisibility(Notification.VISIBILITY_PRIVATE)
      .setContentIntent(PendingIntent.getActivity(c,0,new Intent(c,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT));
    b.addAction(new Notification.Action.Builder(null,"En 1 hora",act(c,"luego",a)).build());
    try{ nm(c).notify(a.id,1,b.build()); }catch(Exception e){} }
}
