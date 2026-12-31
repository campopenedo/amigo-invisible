package com.zeky.amigo;
import android.content.*;
public class AvisoReceiver extends BroadcastReceiver {
  @Override public void onReceive(Context c,Intent i){ String k=String.valueOf(i.getAction()),id=i.getStringExtra("id");
    if(k.equals("luego")&&id!=null){ Avisos.nm(c).cancel(id,1); Avisos.loose(c,id,System.currentTimeMillis()+3600000L,i.getStringExtra("titulo"),i.getStringExtra("texto")); }
    else Avisos.run(c); }
}
