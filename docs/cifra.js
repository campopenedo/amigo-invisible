'use strict';
/* Cifrado. Todo lo hace TweetNaCl (nacl.js): X25519 + XSalsa20-Poly1305 para cerrar sobres y Ed25519 para firmar.
   Aquí solo se decide qué se cierra, con qué llave y cómo se convierte en un texto que se pueda pegar en un chat. */
const Cifra=(()=>{
  const te=new TextEncoder(),td=new TextDecoder('utf-8',{fatal:true});
  const une=(...l)=>{const r=new Uint8Array(l.reduce((t,x)=>t+x.length,0));let i=0;for(const x of l){r.set(x,i);i+=x.length}return r};
  const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
  const de64=t=>{const s=atob(t),r=new Uint8Array(s.length);for(let i=0;i<s.length;i++)r[i]=s.charCodeAt(i);return r};
  // Solo letras y números, para que ningún chat lo tome por negrita, cursiva o enlace: + / Z pasan a Z1 Z2 Z0
  const texto=u=>b64(u).replace(/=+$/,'').replace(/[Z+/]/g,c=>({Z:'Z0','+':'Z1','/':'Z2'}[c]));
  const deTexto=t=>{if(/Z(?![012])/.test(t))throw Error('incompleto');return de64(t.replace(/Z([012])/g,(m,d)=>'Z+/'[d]))};

  // Sobre: lo cierra cualquiera con la llave pública del destinatario, y solo lo abre su llave privada.
  // Se usa una llave de usar y tirar, así que ni quien lo cierra puede volver a abrirlo.
  const nonce=(a,b)=>nacl.hash(une(a,b)).subarray(0,24);
  const cierra=(msg,pub)=>{const e=nacl.box.keyPair();return une(e.publicKey,nacl.box(msg,nonce(e.publicKey,pub),pub,e.secretKey))};
  const abre=(sobre,par)=>{if(sobre.length<49)return null;const e=sobre.subarray(0,32);return nacl.box.open(sobre.subarray(32),nonce(e,par.publicKey),e,par.secretKey)};

  // Código: AMIGOE… es de entrada y AMIGOG… el del grupo. Lleva 4 bytes de control para saber si se ha copiado a medias
  const codigo=(tipo,u)=>'AMIGO'+tipo+'1'+texto(une(nacl.hash(u).subarray(0,4),u));
  const RE=/AMIGO([EG])(\d)([0-9A-Za-z]+)/g;
  function codigos(t){const r=[];if(String(t).length>1e6)return r;for(const m of String(t).matchAll(RE)){if(m[2]!=='1'){r.push({tipo:m[1],error:'version'});continue}try{const u=deTexto(m[3]),d=u.subarray(4),h=nacl.hash(d);if(d.length<8||[0,1,2,3].some(i=>h[i]!==u[i]))throw 0;r.push({tipo:m[1],datos:d})}catch(e){r.push({tipo:m[1],error:'incompleto'})}}return r}
  return{te,td,une,b64,de64,cierra,abre,codigo,codigos}
})();
