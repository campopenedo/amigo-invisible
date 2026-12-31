package com.zeky.amigo;
import java.text.*;
import java.util.*;
/** Decide qué avisos tocan y cuándo es el siguiente. Sin nada de Android, para poder probarlo. */
class Agenda {
  static class A { String id,t,titulo,texto; long ms; int margen=30; /* minutos que sigue teniendo sentido si el móvil estaba apagado */
    long at(){ return ms>0?ms:parse(t); } }
  /** Hora de pared: si cambias de huso, el aviso de las 7:00 sigue siendo a las 7:00. */
  static long parse(String t){ try{ SimpleDateFormat f=new SimpleDateFormat("yyyy-MM-dd'T'HH:mm",Locale.US); f.setLenient(true); return f.parse(t).getTime(); }catch(Exception e){ return -1; } }
  static List<A> due(List<A> l,long from,long now){ List<A> r=new ArrayList<A>(); for(A a:l){ long t=a.at(); if(t>from&&t<=now&&now-t<=a.margen*60000L) r.add(a); } return r; }
  static long next(List<A> l,long now){ long m=Long.MAX_VALUE; for(A a:l){ long t=a.at(); if(t>now&&t<m) m=t; } return m==Long.MAX_VALUE?0:m; }
}
