package com.zeky.amigo;
import android.app.*;
import android.content.*;
import android.content.res.Configuration;
import android.net.Uri;
import android.os.*;
import android.view.*;
import android.webkit.*;
import java.io.*;
import java.nio.charset.StandardCharsets;

public class MainActivity extends Activity {
  WebView w; String pending; volatile String recibido="";
  void recoge(Intent i){ if(i!=null&&Intent.ACTION_SEND.equals(i.getAction())){ String t=i.getStringExtra(Intent.EXTRA_TEXT); if(t!=null&&t.length()<500000) recibido=t; } }
  @Override protected void onNewIntent(Intent i){ super.onNewIntent(i); recoge(i); js("window.onTexto&&onTexto()"); }
  @Override protected void onCreate(Bundle b){
    super.onCreate(b); if(b==null) recoge(getIntent());
    w=new WebView(this); w.setBackgroundColor(0); w.setSoundEffectsEnabled(false); w.setOverScrollMode(View.OVER_SCROLL_NEVER);
    WebSettings s=w.getSettings();
    s.setJavaScriptEnabled(true); s.setBlockNetworkLoads(true); s.setCacheMode(WebSettings.LOAD_NO_CACHE);
    s.setAllowContentAccess(false); s.setAllowFileAccess(true); s.setSaveFormData(false); s.setGeolocationEnabled(false);
    s.setAllowFileAccessFromFileURLs(false); s.setAllowUniversalAccessFromFileURLs(false);
    CookieManager.getInstance().setAcceptCookie(false);
    w.setWebViewClient(new WebViewClient(){ @Override public boolean shouldOverrideUrlLoading(WebView v,String u){return true;} });
    w.setWebChromeClient(new WebChromeClient());
    w.addJavascriptInterface(new Bridge(),"Nativo");
    setContentView(w);
    open();
  }
  // Pantallas: las de la APK o, si hay una actualización por archivo más nueva, las de esa actualización
  File web(){ return new File(getFilesDir(),"web"); }
  static int num(String s){ try{ return Integer.parseInt(s.trim()); }catch(Exception e){ return 0; } }
  int apkWeb(){ try{ return num(read(getAssets().open("version.txt"))); }catch(Exception e){ return 0; } }
  int updWeb(){ try{ File v=new File(web(),"version.txt"); return v.exists()?num(read(new FileInputStream(v))):0; }catch(Exception e){ return 0; } }
  static void del(File d){ File[] l=d.listFiles(); if(l!=null) for(File x:l) x.delete(); d.delete(); }
  SharedPreferences prefs(){ return getSharedPreferences("app",0); }
  void open(){
    int u=updWeb(),fails=prefs().getInt("fallos",0);
    if(u>0&&(u<=apkWeb()||fails>=2)){ del(web()); u=0; if(fails>=2) toast("La actualización fallaba y se ha quitado. Tus datos siguen bien."); }
    prefs().edit().putInt("fallos",u>0?fails+1:0).commit(); // vuelve a 0 cuando la pantalla avisa de que ha cargado
    w.loadUrl(u>0?Uri.fromFile(new File(web(),"index.html")).toString():"file:///android_asset/index.html");
  }
  @Override protected void onDestroy(){ w.destroy(); super.onDestroy(); }
  @Override public void onConfigurationChanged(Configuration c){ super.onConfigurationChanged(c); js("window.onTheme&&onTheme()"); }
  @Override public void onBackPressed(){
    w.evaluateJavascript("window.onBack?onBack():false",new ValueCallback<String>(){ public void onReceiveValue(String r){ if(!"true".equals(r)) moveTaskToBack(true); }});
  }
  void js(final String c){ runOnUiThread(new Runnable(){public void run(){ w.evaluateJavascript(c,null); }}); }
  void toast(final String t){ runOnUiThread(new Runnable(){public void run(){ android.widget.Toast.makeText(MainActivity.this,t,1).show(); }}); }
  File f(){ return new File(getFilesDir(),"datos.json"); }
  static String read(InputStream in) throws IOException { try{ ByteArrayOutputStream o=new ByteArrayOutputStream(); byte[] b=new byte[16384]; int n; while((n=in.read(b))>0){ o.write(b,0,n); if(o.size()>30000000) throw new IOException("grande"); } String t=new String(o.toByteArray(),StandardCharsets.UTF_8); return t.startsWith("\uFEFF")?t.substring(1):t; } finally { in.close(); } }

  File copias(){ File d=new File(getFilesDir(),"copias"); d.mkdirs(); return d; }
  File[] listaCopias(){ File[] l=copias().listFiles(); if(l==null) l=new File[0]; java.util.Arrays.sort(l,new java.util.Comparator<File>(){ public int compare(File a,File b){ return b.getName().compareTo(a.getName()); }}); return l; }

  @Override protected void onActivityResult(int q,int r,Intent d){
    if(r!=RESULT_OK||d==null||d.getData()==null) return;
    Uri u=d.getData();
    if(q==1){ boolean ok=false; try{ OutputStream o=getContentResolver().openOutputStream(u); try{ o.write(pending.getBytes(StandardCharsets.UTF_8)); ok=true; } finally { o.close(); } }catch(Exception e){} js("onSaved("+ok+")"); pending=null; }
    if(q==2){ try{ js("onImport("+org.json.JSONObject.quote(read(getContentResolver().openInputStream(u)))+")"); }catch(Exception e){ toast("No se ha podido leer el archivo"); } }
  }

  @Override public void onRequestPermissionsResult(int q,String[] p,int[] g){ js("window.onPerm&&onPerm()"); }
  @Override public void onWindowFocusChanged(boolean f){ super.onWindowFocusChanged(f); if(f) js("window.onPerm&&onPerm()"); }

  class Bridge {
    // Avisos
    @JavascriptInterface public void alarms(String j){ Avisos.set(MainActivity.this,j); }
    @JavascriptInterface public boolean notifOk(){ try{ return (Boolean)NotificationManager.class.getMethod("areNotificationsEnabled").invoke(Avisos.nm(MainActivity.this)); }catch(Exception e){ return true; } }
    @JavascriptInterface public void askNotif(){ if(Build.VERSION.SDK_INT>=33) runOnUiThread(new Runnable(){public void run(){ requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"},4); }}); else notifSettings(); }
    @JavascriptInterface public void notifSettings(){ runOnUiThread(new Runnable(){public void run(){ try{ startActivity(new Intent("android.settings.APPLICATION_DETAILS_SETTINGS",Uri.parse("package:"+getPackageName()))); }catch(Exception e){} }}); }
    // Copias internas: nombre = milisegundos + motivo. Se guardan las 40 últimas
    @JavascriptInterface public synchronized void copySave(String t,String why){ try{ File f=new File(copias(),System.currentTimeMillis()+"_"+Uri.encode(why)); FileOutputStream o=new FileOutputStream(f); try{ o.write(t.getBytes(StandardCharsets.UTF_8)); } finally { o.close(); } File[] l=listaCopias(); for(int i=40;i<l.length;i++) l[i].delete(); }catch(Exception e){} }
    @JavascriptInterface public synchronized String copyList(){ org.json.JSONArray a=new org.json.JSONArray(); for(File f:listaCopias()) try{ String n=f.getName(); int k=n.indexOf('_'); a.put(new org.json.JSONObject().put("id",n).put("ms",Long.parseLong(n.substring(0,k))).put("why",Uri.decode(n.substring(k+1)))); }catch(Exception e){} return a.toString(); }
    @JavascriptInterface public synchronized String copyRead(String id){ for(File f:listaCopias()) if(f.getName().equals(id)) try{ return read(new FileInputStream(f)); }catch(Exception e){} return ""; }
    @JavascriptInterface public synchronized String load(){ try{ File a=f(); if(!a.exists()) a=new File(getFilesDir(),"datos.bak"); return a.exists()?read(new FileInputStream(a)):""; }catch(Exception e){ keepBad(); return ""; } }
    @JavascriptInterface public synchronized void keepBad(){ File a=f(); if(a.exists()) a.renameTo(new File(getFilesDir(),"datos_"+System.currentTimeMillis()+".mal")); }
    @JavascriptInterface public void ready(){ prefs().edit().putInt("fallos",0).apply(); }
    // Devuelve "" si se ha instalado, o el motivo si no
    @JavascriptInterface public synchronized String update(String t){
      try{
        org.json.JSONObject o=new org.json.JSONObject(t); String d=o.getString("datos"); byte[] raw=d.getBytes(StandardCharsets.UTF_8);
        if(!Updater.verify(raw,o.getString("firma"))) return "El archivo no lleva la firma de esta app o está incompleto";
        org.json.JSONObject x=new org.json.JSONObject(d); if(!"amigo".equals(x.optString("app"))) return "Este archivo es de otra app"; int v=x.getInt("version");
        if(x.getInt("nativa")>Updater.NATIVE) return "Esta actualización necesita instalar la APK nueva";
        if(v<=Math.max(apkWeb(),updWeb())) return "Ya tienes esta versión o una más nueva";
        org.json.JSONObject fs=x.getJSONObject("archivos"); File n=new File(getFilesDir(),"web_nueva"); del(n); if(!n.mkdirs()) return "No se ha podido guardar la actualización";
        java.util.Iterator<String> it=fs.keys(); while(it.hasNext()){ String k=it.next(); if(!k.matches("[a-z]+\\.(html|js|css|txt)")) return "La actualización tiene un archivo no válido"; FileOutputStream f=new FileOutputStream(new File(n,k)); try{ f.write(fs.getString(k).getBytes(StandardCharsets.UTF_8)); f.getFD().sync(); } finally { f.close(); } }
        if(!new File(n,"index.html").exists()||!new File(n,"version.txt").exists()) return "La actualización está incompleta";
        del(web()); if(!n.renameTo(web())) return "No se ha podido guardar la actualización";
        prefs().edit().putInt("fallos",0).commit();
        runOnUiThread(new Runnable(){public void run(){ open(); toast("App actualizada"); }}); return "";
      }catch(Exception e){ return "El archivo de actualización está dañado"; }
    }
    @JavascriptInterface public synchronized void save(String t) throws IOException {
      File n=new File(getFilesDir(),"datos.tmp"); FileOutputStream o=new FileOutputStream(n);
      try{ o.write(t.getBytes(StandardCharsets.UTF_8)); o.getFD().sync(); } finally { o.close(); }
      if(!n.renameTo(f())) throw new IOException("guardar");
    }
    @JavascriptInterface public boolean isDark(){ return (getResources().getConfiguration().uiMode&Configuration.UI_MODE_NIGHT_MASK)==Configuration.UI_MODE_NIGHT_YES; }
    // Barras del sistema del mismo color que la pantalla
    @JavascriptInterface public void barras(String color,final boolean oscuro){ final int c; try{ c=android.graphics.Color.parseColor(color); }catch(Exception e){ return; } runOnUiThread(new Runnable(){public void run(){ Window x=getWindow(); x.setStatusBarColor(c); x.setNavigationBarColor(c); x.getDecorView().setBackgroundColor(c);
      x.getDecorView().setSystemUiVisibility(oscuro?0:View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|(Build.VERSION.SDK_INT>=26?0x10:0)); }}); }
    @JavascriptInterface public void copy(String t){ ((ClipboardManager)getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("Amigo invisible",t)); }
    @JavascriptInterface public String paste(){ try{ ClipData c=((ClipboardManager)getSystemService(CLIPBOARD_SERVICE)).getPrimaryClip(); return c==null||c.getItemCount()==0?"":String.valueOf(c.getItemAt(0).coerceToText(MainActivity.this)); }catch(Exception e){ return ""; } }
    @JavascriptInterface public void share(final String t){ runOnUiThread(new Runnable(){public void run(){ try{ startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT,t),null)); }catch(Exception e){ toast("No se puede compartir"); } }}); }
    // Texto que llega con «Compartir» desde otra app. Se entrega una sola vez
    @JavascriptInterface public String texto(){ String t=recibido; recibido=""; return t; }
    @JavascriptInterface public void exportFile(String n,String t){ pending=t; go(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(n.endsWith(".ics")?"text/calendar":"application/json").putExtra(Intent.EXTRA_TITLE,n),1); }
    @JavascriptInterface public void importFile(){ go(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"),2); }
    void go(final Intent i,final int q){ runOnUiThread(new Runnable(){public void run(){ try{ startActivityForResult(i,q); }catch(Exception e){ toast("No se puede abrir el selector de archivos"); } }}); }
  }
}
