package com.zeky.amigo;
import java.security.*;
import java.security.spec.X509EncodedKeySpec;
/** Comprueba la firma de las actualizaciones por archivo. */
public class Updater {
  static final int NATIVE=2; // sube cuando una pantalla necesite funciones nuevas de la parte Java
  static final String PUB="30820122300d06092a864886f70d01010105000382010f003082010a0282010100b0b345ae51391ac58f9d9052ffe7a2f6ae74b1934c8392a863ab091f643b4e95d3426bebc214f4076761872729ee77bc9c6d54c30e8156dcd750e087ca08d8e9f0c86daf3fd6eb298e79f45f652c9160808c47e4454010d1c452a6fbc368c34f6d1f3881f26c04ce9d6d9f7a1bd45014b456f49ff227956b6eb67f8ac55eae48114891617bd1ae7d4e3f60077a347de0ce40da1bb4eed27123cce092aafe0fe4bbfcc1833988675ca0345e80317d0fce1fec5319ca26b09ece52c3ad075a1971b5e425fb4f56d181bcd2f35e9f5dc558ea3a49b50935c171fc2e3ad41f1b08f41210ad5f7e37a1205cdafde6c8ea37bb7dc6b1226e47eb67d43b992d048040130203010001";
  static byte[] hex(String s){ byte[] b=new byte[s.length()/2]; for(int i=0;i<b.length;i++) b[i]=(byte)Integer.parseInt(s.substring(2*i,2*i+2),16); return b; }
  public static boolean verify(byte[] data,String sig){
    try{ Signature v=Signature.getInstance("SHA256withRSA"); v.initVerify(KeyFactory.getInstance("RSA").generatePublic(new X509EncodedKeySpec(hex(PUB)))); v.update(data); return v.verify(hex(sig)); }
    catch(Exception e){ return false; }
  }
}
