'use strict';
/* Datos, validación y las tres operaciones del amigo invisible: entrar, sortear y recibir. Sin nada de pantalla. */
const pad=n=>String(n).padStart(2,'0'),copy=o=>JSON.parse(JSON.stringify(o)),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),U=f=>new Date(f+'T00:00:00Z');
const add=(f,n)=>{const d=U(f);d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)},dow=f=>U(f).getUTCDay(),diff=(a,b)=>Math.round((U(b)-U(a))/864e5),monday=f=>add(f,-((dow(f)+6)%7));
const addMonth=(f,n)=>{const[y,m]=f.split('-').map(Number);return new Date(Date.UTC(y,m-1+n,1)).toISOString().slice(0,7)};
const esF=f=>typeof f==='string'&&/^\d{4}-\d\d-\d\d$/.test(f)&&!isNaN(U(f))&&U(f).toISOString().slice(0,10)===f,esH=h=>typeof h==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(h);
const str=(x,n)=>x==null||typeof x==='object'?'':String(x).replace(/[\u0000-\u0009\u000b-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,n),ent=(x,a,b,d)=>{x=Number(x);return Number.isInteger(x)&&x>=a&&x<=b?x:d},arr=x=>Array.isArray(x)?x:[],obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
const plano=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const MAXD=6,deseos=l=>arr(l).map(x=>str(x,60)).filter(Boolean).slice(0,MAXD);
const largo=(t,n)=>{try{return typeof t==='string'&&Cifra.de64(t).length===n}catch(e){return false}};
const huella=k=>k.slice(0,12); // para reconocer a alguien de un año a otro

const nuevaLlave=()=>Cifra.b64(nacl.box.keyPair().secretKey),par=S=>nacl.box.keyPair.fromSecretKey(Cifra.de64(S.yo.llave)),miPub=S=>Cifra.b64(par(S).publicKey);
const SEED=()=>({app:'amigo-json',formato:1,yo:{nombre:'',deseos:[],llave:nuevaLlave()},eventos:[],sorteos:[],ajustes:{tema:'auto',estilo:'auto',dias:3,hora:'10:00'}});
const nPers=p=>{p=obj(p);return largo(p.k,32)&&str(p.nombre,40)?{nombre:str(p.nombre,40),k:p.k,deseos:deseos(p.deseos),antes:arr(p.antes).filter(x=>/^[A-Za-z0-9+/]{12}$/.test(x)).slice(0,5)}:null};
const nCita=e=>({titulo:str(e.titulo,60)||'Amigo invisible',fecha:esF(e.fecha)?e.fecha:'',hora:esH(e.hora)?e.hora:'',lugar:str(e.lugar,100),tope:str(e.tope,20),nota:str(e.nota,300)});
function norm(o){o=obj(o);const b=SEED(),y=obj(o.yo),a=obj(o.ajustes),v=new Set(),un=k=>!v.has(k)&&v.add(k);
  return{app:'amigo-json',formato:1,yo:{nombre:str(y.nombre,40),deseos:deseos(y.deseos),llave:largo(y.llave,32)?y.llave:b.yo.llave},
    eventos:arr(o.eventos).slice(0,300).map(obj).filter(e=>largo(e.g,32)&&un('e'+e.g)).map(e=>{const p=obj(e.para);return{g:e.g,rev:ent(e.rev,1,1e9,1),num:ent(e.num,1,1e9,1),...nCita(e),host:str(e.host,40),total:ent(e.total,3,500,3),...(str(p.nombre,40)?{para:{nombre:str(p.nombre,40),deseos:deseos(p.deseos),id:str(p.id,12)}}:{}),aviso:e.aviso===null?null:{dias:ent(obj(e.aviso).dias,0,60,3),hora:esH(obj(e.aviso).hora)?e.aviso.hora:'10:00'}}}),
    sorteos:arr(o.sorteos).slice(0,100).map(obj).filter(s=>largo(s.firma,32)).map(s=>{const w=new Set(),h=obj(s.hecho);return{id:str(s.id,30)||uid(),firma:s.firma,...nCita(s),juego:s.juego!==false,noRepetir:s.noRepetir!==false,gente:arr(s.gente).slice(0,500).map(nPers).filter(p=>p&&!w.has(p.k)&&w.add(p.k)),parejas:arr(s.parejas).slice(0,2000).filter(x=>Array.isArray(x)&&x.length===2&&x[0]!==x[1]&&x.every(k=>largo(k,32))),rev:ent(s.rev,0,1e9,0),num:ent(s.num,0,1e9,0),
      hecho:typeof h.sobres==='string'&&Array.isArray(h.nombres)?{sobres:h.sobres,nombres:h.nombres.map(n=>str(n,40)),largo:ent(h.largo,49,5000,49),marca:str(h.marca,100)}:null}}),
    ajustes:{tema:['auto','claro','oscuro'].includes(a.tema)?a.tema:'auto',estilo:/^[a-z]{1,20}$/.test(a.estilo)?a.estilo:'auto',dias:ent(a.dias,0,60,3),hora:esH(a.hora)?a.hora:'10:00'}}}

/* ---------- 1. entrar: mi código, con mi nombre, mi llave pública y mis deseos ---------- */
// «a»: a quién regalé en sorteos ya pasados (solo su huella), para que no se repita
function miFicha(S,hoy){return{nombre:S.yo.nombre,k:miPub(S),deseos:S.yo.deseos,antes:S.eventos.filter(e=>e.para?.id&&e.fecha&&e.fecha<hoy&&e.fecha>add(hoy,-500)).sort((a,b)=>a.fecha<b.fecha?1:-1).map(e=>e.para.id).slice(0,5)}}
function codigoEntrada(S,hoy){const f=miFicha(S,hoy);return Cifra.codigo('E',Cifra.une(Cifra.de64(f.k),Cifra.te.encode(JSON.stringify({n:f.nombre,...(f.deseos.length?{d:f.deseos}:{}),...(f.antes.length?{a:f.antes}:{})}))))}
function leeEntrada(u){try{const o=JSON.parse(Cifra.td.decode(u.subarray(32)));return nPers({nombre:o.n,k:Cifra.b64(u.subarray(0,32)),deseos:o.d,antes:o.a})}catch(e){return null}}

/* ---------- 2. sortear: quien organiza ---------- */
const nuevoSorteo=()=>({id:uid(),firma:Cifra.b64(nacl.randomBytes(32)),titulo:'',fecha:'',hora:'',lugar:'',tope:'',nota:'',juego:true,noRepetir:true,gente:[],parejas:[],rev:0,num:0,hecho:null});
const firmante=s=>nacl.sign.keyPair.fromSeed(Cifra.de64(s.firma)),idDe=s=>Cifra.b64(firmante(s).publicKey);
const participantes=(S,s,hoy)=>{const yo=miPub(S);return[...(s.juego&&S.yo.nombre?[miFicha(S,hoy)]:[]),...s.gente.filter(p=>!s.juego||p.k!==yo)]};
// Resume quién juega y con qué condiciones: si cambia después de sortear, hay que repetir
const marca=(S,s,hoy)=>Cifra.b64(nacl.hash(Cifra.te.encode(JSON.stringify([participantes(S,s,hoy).map(p=>[p.k,p.nombre,p.deseos]),s.parejas])))).slice(0,32);
// Sortea y cierra cada resultado para su dueño. El reparto solo existe dentro de esta función: ni se guarda ni se devuelve.
function hazSorteo(S,s,hoy,repetir){const P=participantes(S,s,hoy);if(P.length<3)return'pocos';
  const no=(i,j)=>s.parejas.some(([a,b])=>(a===P[i].k&&b===P[j].k)||(b===P[i].k&&a===P[j].k)),rep=(i,j)=>s.noRepetir&&!repetir&&P[i].antes.includes(huella(P[j].k));
  const a=Sorteo.sortea(P.length,(i,j)=>!no(i,j)&&!rep(i,j));if(!a)return s.noRepetir&&!repetir&&Sorteo.sortea(P.length,(i,j)=>!no(i,j))?'repite':'imposible';
  const num=s.num+1,M=P.map((p,i)=>{const q=P[a[i]];return Cifra.te.encode(JSON.stringify({s:num,n:q.nombre,h:huella(q.k),d:q.deseos}))});
  // Todos los sobres miden lo mismo y van mezclados: ni el tamaño ni el orden dicen nada
  const L=Math.max(...M.map(m=>m.length)),ord=Sorteo.baraja(P.map((_,i)=>i)),sob=ord.map(i=>{const m=new Uint8Array(L).fill(32);m.set(M[i]);return Cifra.cierra(m,Cifra.de64(P[i].k))});
  s.num=num;s.rev++;s.hecho={sobres:Cifra.b64(Cifra.une(...sob)),nombres:ord.map(i=>P[i].nombre),largo:sob[0].length,marca:marca(S,s,hoy)};return''}
// Código del grupo, o el de una sola persona si se pasa su posición. Va firmado: nadie más puede cambiar la cita o anular el sorteo
function codigoGrupo(S,s,i){const h=s.hecho,t=Cifra.de64(h.sobres),b=i==null?t:t.subarray(i*h.largo,(i+1)*h.largo),f=firmante(s);
  const j=Cifra.te.encode(JSON.stringify({r:s.rev,s:s.num,c:h.nombres.length,l:h.largo,o:S.yo.nombre,...Object.fromEntries(Object.entries({t:s.titulo,f:s.fecha,h:s.hora,u:s.lugar,m:s.tope,x:s.nota}).filter(([,v])=>v))})),c=Cifra.une(f.publicKey,new Uint8Array([j.length>>8,j.length&255]),j,b);
  return Cifra.codigo('G',Cifra.une(nacl.sign.detached(c,f.secretKey),c))}

/* ---------- 3. recibir: cada uno prueba su llave en todos los sobres y solo abre el suyo ---------- */
function recibe(S,u){let o,g,b;try{const c=u.subarray(64);if(!nacl.sign.detached.verify(c,u.subarray(0,64),c.subarray(0,32)))return{error:'firma'};g=Cifra.b64(c.subarray(0,32));const n=c[32]*256+c[33];o=obj(JSON.parse(Cifra.td.decode(c.subarray(34,34+n))));b=c.subarray(34+n)}catch(e){return{error:'mal'}}
  const l=ent(o.l,49,5000,0),rev=ent(o.r,1,1e9,0),num=ent(o.s,1,1e9,0),total=ent(o.c,3,500,0);if(!l||!rev||!num||!total||b.length%l||!b.length)return{error:'mal'};
  const v=S.eventos.find(e=>e.g===g);if(v&&rev<v.rev)return{error:'viejo',e:v};
  const kp=par(S);let para=null;for(let i=0;i<b.length&&!para;i+=l){const m=Cifra.abre(b.subarray(i,i+l),kp);if(m)try{const q=obj(JSON.parse(Cifra.td.decode(m)));if(q.s===num&&str(q.n,40))para={nombre:str(q.n,40),deseos:deseos(q.d),id:str(q.h,12)}}catch(e){}}
  if(!para&&b.length/l<total)return{error:'otro'};if(!para&&!v)return{error:'fuera'};
  const cita=nCita({titulo:o.t,fecha:o.f,hora:o.h,lugar:o.u,tope:o.m,nota:o.x}),e={g,rev,num,...cita,host:str(o.o,40),total,...(para?{para}:{}),aviso:v?v.aviso:{dias:S.ajustes.dias,hora:S.ajustes.hora}};
  if(v)S.eventos[S.eventos.indexOf(v)]=e;else S.eventos.push(e);
  return{e,nuevo:!v,otra:!!v&&num>v.num,fuera:!para,igual:!!v&&rev===v.rev}}

/* ---------- avisos ---------- */
const cuando=e=>e.aviso&&e.para&&e.fecha?add(e.fecha,-e.aviso.dias)+'T'+e.aviso.hora:'';
const enDias=n=>n===0?'Es hoy':n===1?'Es mañana':'Faltan '+n+' días';
const avisos=(S,ahora)=>S.eventos.map(e=>({e,t:cuando(e)})).filter(x=>x.t&&x.t>ahora).sort((a,b)=>a.t<b.t?-1:1).map(({e,t})=>({id:'a|'+e.g+'|'+t,t,titulo:e.titulo,texto:enDias(e.aviso.dias)+'. ¿Tienes ya el regalo?',margen:1440}));
// Para el calendario del iPhone o de Google. No dice a quién regalas
function ics(e){const x=s=>s.replace(/[\\;,]/g,'\\$&').replace(/\n/g,'\\n'),d=e.fecha.replace(/-/g,''),h=e.hora?e.hora.replace(':','')+'00':'',L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Amigo invisible//ES','BEGIN:VEVENT','UID:'+[...Cifra.de64(e.g).subarray(0,12)].map(b=>b.toString(16).padStart(2,'0')).join('')+'@amigo-invisible','SEQUENCE:'+e.rev,'DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),h?'DTSTART:'+d+'T'+h:'DTSTART;VALUE=DATE:'+d,...(h?['DURATION:PT2H']:[]),'SUMMARY:'+x(e.titulo),...(e.lugar?['LOCATION:'+x(e.lugar)]:[]),...(e.tope?['DESCRIPTION:'+x('Tope: '+e.tope)]:[])];
  if(e.aviso){const m=e.aviso.dias*1440+(h?+e.hora.slice(0,2)*60+ +e.hora.slice(3):0)-(+e.aviso.hora.slice(0,2)*60+ +e.aviso.hora.slice(3));L.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+x('¿Tienes ya el regalo?'),'TRIGGER:'+(m>=0?'-':'')+'PT'+Math.abs(m)+'M','END:VALARM')}
  L.push('END:VEVENT','END:VCALENDAR');const pl=l=>{let r='',n=0;for(const c of l){const k=Cifra.te.encode(c).length;if(n+k>73){r+='\r\n ';n=1}r+=c;n+=k}return r};return L.map(pl).join('\r\n')+'\r\n'}
