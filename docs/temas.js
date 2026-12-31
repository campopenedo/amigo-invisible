'use strict';
/* El estilo de cada día: colores claros y oscuros, y una guirnalda con dibujos propios. Lo que no es fiesta es estación. */
const Temas=(()=>{
  const add=(f,n)=>{const d=new Date(f+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)},p2=n=>String(n).padStart(2,'0');
  // Domingo de Pascua (algoritmo de Butcher)
  function pascua(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=b>>2,e=b%4,g=Math.floor((8*b+13)/25),h=(19*a+b-d-g+15)%30,i=c>>2,k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),x=h+l-7*m+114;return y+'-'+p2(Math.floor(x/31))+'-'+p2(x%31+1)}
  const primerDom=(y,m)=>{const w=new Date(Date.UTC(y,m-1,1)).getUTCDay();return y+'-'+p2(m)+'-'+p2(1+(7-w)%7)};

  // c: tono y saturación del fondo claro, del oscuro, y del color principal. d: los tres colores de los dibujos
  const T={
   anonuevo:{n:'Año Nuevo',s:'¡Feliz Año Nuevo!',c:[45,45,232,38,43,78],d:['#d9a62e','#8f7fd0','#e8c879'],m:['copa','fuegos','estrella','reloj']},
   reyes:{n:'Reyes',s:'¡Felices Reyes!',c:[36,50,262,32,40,75],d:['#d49b2a','#a4569a','#4f86c6'],m:['corona','estrella','regalo','corona']},
   valentin:{n:'San Valentín',s:'¡Feliz San Valentín!',c:[348,55,345,26,346,70],d:['#d9486a','#f0a0b2','#b5304f'],m:['corazon','sobre','corazon','flor']},
   carnaval:{n:'Carnaval',s:'¡Feliz Carnaval!',c:[290,42,285,28,292,52],d:['#b04fc0','#2fa5a0','#eeb02e'],m:['antifaz','globo','fuegos','globo']},
   padre:{n:'Día del Padre',s:'¡Feliz Día del Padre!',c:[210,40,214,30,212,58],d:['#3f78b8','#c9824a','#8fb4dc'],m:['corbata','corazon','taza']},
   pascua:{n:'Pascua',s:'¡Felices Pascuas!',c:[80,42,150,20,268,48],d:['#a98bd6','#6fbf9b','#f2b84c'],m:['huevo','conejo','flor','huevo']},
   libro:{n:'Día del Libro',s:'¡Feliz Día del Libro!',c:[30,48,350,22,356,62],d:['#cc3d45','#4d8a5b','#d8a050'],m:['libro','flor','libro']},
   madre:{n:'Día de la Madre',s:'¡Feliz Día de la Madre!',c:[330,48,325,24,332,58],d:['#dc6f9e','#f3b84f','#69a878'],m:['flor','corazon','taza']},
   sanjuan:{n:'San Juan',s:'¡Feliz San Juan!',c:[28,60,235,34,20,82],d:['#e8672c','#f5b83d','#5b6fc4'],m:['hoguera','luna','estrella','hoguera']},
   halloween:{n:'Halloween',s:'¡Feliz Halloween!',c:[30,62,272,34,25,88],d:['#ea7a22','#7a56b8','#4e9e5a'],m:['calabaza','murcielago','fantasma','calabaza']},
   santos:{n:'Todos los Santos',s:'',c:[32,42,290,20,28,68],d:['#e58a2e','#9a62b0','#f3c662'],m:['vela','flor','calabaza']},
   inocentes:{n:'Santos Inocentes',s:'¡Cuidado con las inocentadas!',c:[190,45,200,28,188,60],d:['#2fa3b5','#f0f4f5','#ee8d5a'],m:['monigote','antifaz','monigote']},
   navidad:{n:'Navidad',s:'¡Felices fiestas!',c:[12,48,158,30,358,62],d:['#c9343c','#3c8a58','#dca93c'],m:['bola','arbol','estrella','regalo']},
   invierno:{n:'Invierno',s:'',c:[208,45,212,30,206,58],d:['#4f97c8','#a9cfe8','#7f8fc9'],m:['copo','taza','copo']},
   primavera:{n:'Primavera',s:'',c:[110,36,140,20,338,52],d:['#e283a6','#6db37c','#f2bf55'],m:['flor','hoja','flor']},
   verano:{n:'Verano',s:'',c:[48,62,200,34,190,60],d:['#f2a62e','#2fa7b8','#ee7d68'],m:['sol','helado','ola']},
   otono:{n:'Otoño',s:'',c:[30,48,22,24,18,62],d:['#cf6a30','#d9a03a','#8f5a3a'],m:['hoja','seta','hoja']}};
  // Cada fiesta: su día y cuántos días antes y después dura el estilo. Lo normal, 2 y 2
  const fiestas=y=>{const P=pascua(y);return[['anonuevo',y+'-01-01'],['reyes',y+'-01-06'],['valentin',y+'-02-14'],['carnaval',add(P,-47)],['padre',y+'-03-19'],['pascua',P],['libro',y+'-04-23'],['madre',primerDom(y,5)],['sanjuan',y+'-06-24'],['halloween',y+'-10-31',5,0],['santos',y+'-11-01',0,2],['navidad',y+'-12-25',24,4],['inocentes',y+'-12-28',0,0]]};
  // Si coinciden dos, gana la que tenga su día más cerca
  function de(f){const y=+f.slice(0,4),q=f.slice(5);let r='',m=99;for(const[k,d,a=2,b=2]of[...fiestas(y),...fiestas(y+1).slice(0,1)]){const n=Math.round((new Date(f)-new Date(d))/864e5);if(n>=-a&&n<=b&&Math.abs(n)<m){r=k;m=Math.abs(n)}}
    return r||(q<'03-20'?'invierno':q<'06-21'?'primavera':q<'09-22'?'verano':'otono')}

  const hex=(h,s,l)=>{s/=100;l/=100;const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return'#'+f(0)+f(8)+f(4)};
  function colores(k,osc){const[h,s,hd,sd,a,as]=T[k].c,[d1,d2,d3]=T[k].d;return osc?{bg:hex(hd,sd,10),card:hex(hd,sd*.85,15),ink:hex(hd,24,95),mut:hex(hd,16,73),line:hex(hd,sd*.8,24),soft:hex(hd,sd*.85,21),p:hex(a,as*.9,73),pt:hex(a,60,11),k:hex(a,as,75),d1,d2,d3}
    :{bg:hex(h,s,95.5),card:hex(h,s,99),ink:hex(h,20,17),mut:hex(h,13,37),line:hex(h,s*.7,88),soft:hex(h,s*.75,90),p:hex(a,as,80),pt:hex(a,60,15),k:hex(a,as,39),d1,d2,d3}}

  // Dibujos de 24 x 24, colgados por arriba. 1, 2 y 3 son los colores del tema
  const c=n=>`fill="var(--d${n})"`,t=(n,w=1.6)=>`fill="none" stroke="var(--d${n})" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
  const star='M12 2l2.900 6.400 7 .8-5.200 4.700 1.400 6.900L12 17.300l-6.100 3.500 1.400-6.900L2.100 9.200l7-.8z';
  const G={
   bola:`<path d="M10 2h4v4h-4z" ${c(3)}/><circle cx="12" cy="14" r="8.500" ${c(1)}/><path d="M4 12.500c5 3 11 3 16 0" ${t(3)}/>`,
   arbol:`<path d="M10.500 19h3v4h-3z" ${c(3)}/><path d="M12 1l6 8h-3l5 6h-3.500l4 5h-17l4-5H4l5-6H6z" ${c(2)}/><circle cx="10" cy="13" r="1.300" ${c(3)}/><circle cx="14" cy="17" r="1.300" ${c(1)}/>`,
   estrella:`<path d="${star}" ${c(3)}/>`,
   regalo:`<path d="M4 11h16v11H4z" ${c(1)}/><path d="M3 7h18v5H3z" ${c(2)}/><path d="M12 7v15M12 7C6 7 6 1 9 2c2 .5 3 3 3 5zM12 7c6 0 6-6 3-5-2 .5-3 3-3 5z" ${t(3,1.800)}/>`,
   corona:`<path d="M2 7l5 5 5-9 5 9 5-5-2 14H4z" ${c(1)}/><circle cx="12" cy="15" r="2" ${c(2)}/><circle cx="7" cy="16" r="1.300" ${c(3)}/><circle cx="17" cy="16" r="1.300" ${c(3)}/>`,
   copa:`<path d="M7 2h10l-1 9a4 4 0 01-8 0z" ${c(3)}/><path d="M12 15v6M8 22h8" ${t(1)}/><circle cx="11" cy="7" r="1" ${c(1)}/><circle cx="13.500" cy="10" r=".8" ${c(1)}/>`,
   fuegos:`<path d="M12 2v5M12 17v5M2 12h5M17 12h5" ${t(1,2)}/><path d="M5 5l3.500 3.500M15.500 15.500L19 19M19 5l-3.500 3.500M8.500 15.500L5 19" ${t(2,2)}/><circle cx="12" cy="12" r="2" ${c(3)}/>`,
   reloj:`<circle cx="12" cy="13" r="9" ${c(1)}/><circle cx="12" cy="13" r="6.500" ${c(3)}/><path d="M12 13V8M12 13l-1.500-4" ${t(2,1.800)}/>`,
   corazon:`<path d="M12 21C5 16 2 12 2 8a5 5 0 0110-2 5 5 0 0110 2c0 4-3 8-10 13z" ${c(1)}/>`,
   sobre:`<rect x="2" y="5" width="20" height="14" rx="2.500" ${c(2)}/><path d="M3 7l9 7 9-7" ${t(3)}/>`,
   flor:`<path d="M12 13v10" ${t(2,2)}/>${[0,72,144,216,288].map(a=>`<ellipse cx="12" cy="5" rx="3.400" ry="4.200" transform="rotate(${a} 12 9.500)" ${c(1)}/>`).join('')}<circle cx="12" cy="9.500" r="2.600" ${c(3)}/>`,
   antifaz:`<path d="M1 8c4-3 8-2 11 0 3-2 7-3 11 0 0 7-3 10-6 10-2.500 0-3.500-3-5-3s-2.500 3-5 3c-3 0-6-3-6-10z" ${c(1)}/><ellipse cx="7" cy="11.500" rx="2.500" ry="1.600" ${c(3)}/><ellipse cx="17" cy="11.500" rx="2.500" ry="1.600" ${c(3)}/>`,
   globo:`<ellipse cx="12" cy="9" rx="7" ry="8" ${c(2)}/><path d="M10.500 19h3L12 16.500z" ${c(2)}/><path d="M12 19c-2 2 2 2 0 4" ${t(3,1.200)}/>`,
   corbata:`<path d="M9 2h6l-1.500 5h-3z" ${c(1)}/><path d="M10.500 7h3L17 18l-5 5-5-5z" ${c(1)}/><path d="M9 13l6-3M8 18l8-4" ${t(3)}/>`,
   taza:`<path d="M4 9h13v8a5 5 0 01-5 5H9a5 5 0 01-5-5z" ${c(1)}/><path d="M17 11h2a2.500 2.500 0 010 6h-2" ${t(1,2)}/><path d="M8 2c-1.500 2 1.500 2.500 0 4.500M12.500 2c-1.500 2 1.500 2.500 0 4.500" ${t(3)}/>`,
   huevo:`<path d="M12 1c5 0 8 8 8 13a8 8 0 01-16 0C4 9 7 1 12 1z" ${c(1)}/><path d="M5 10l3 2.500 4-3 4 3 3-2.500" ${t(3,1.800)}/><path d="M5 17h14" ${t(2,2.200)}/>`,
   conejo:`<ellipse cx="9" cy="6" rx="2.200" ry="5.500" ${c(2)}/><ellipse cx="15" cy="6" rx="2.200" ry="5.500" ${c(2)}/><circle cx="12" cy="16" r="7" ${c(2)}/><circle cx="9.500" cy="15" r="1" fill="#33302c"/><circle cx="14.500" cy="15" r="1" fill="#33302c"/><path d="M11 18h2l-1 1.200z" ${c(3)}/>`,
   libro:`<path d="M12 6C9 4 5 4 2 5v15c3-1 7-1 10 1z" ${c(1)}/><path d="M12 6c3-2 7-2 10-1v15c-3-1-7-1-10 1z" ${c(3)}/><path d="M12 6v15" ${t(2,1.200)}/>`,
   hoguera:`<path d="M12 1c1 5 7 7 7 13a7 7 0 01-14 0c0-3 2-4 2.500-7C10 8 12 5 12 1z" ${c(1)}/><path d="M12 10c.5 3 3.500 3.500 3.500 6.500a3.500 3.500 0 01-7 0C8.500 14 11.500 13 12 10z" ${c(2)}/><path d="M4 23l16-2M4 21l16 2" stroke="#8a5a3a" stroke-width="1.800" stroke-linecap="round"/>`,
   luna:`<path d="M15 2a10 10 0 106 16A11 11 0 0115 2z" ${c(3)}/>`,
   calabaza:`<path d="M11 6c0-2 1-4 3-4" ${t(3,2.200)}/><ellipse cx="7.500" cy="14" rx="5.500" ry="7.500" ${c(1)}/><ellipse cx="16.500" cy="14" rx="5.500" ry="7.500" ${c(1)}/><ellipse cx="12" cy="14" rx="5" ry="8" ${c(1)}/><path d="M6.500 13L8.500 9.500l2 3.500zM13.500 13l2-3.500 2 3.500zM6 16h12c-1 4-4 4.500-6 4.500S7 20 6 16z" fill="#3a1d2e"/>`,
   murcielago:`<path d="M12 8l1.500-3 1 3c3-3 6-3 8.500-2-2 2-2 5-2 7-2-1.500-4-1-5 1-1 0-2 1-4 5-2-4-3-5-4-5-1-2-3-2.500-5-1 0-2 0-5-2-7 2.500-1 5.500-1 8.500 2l1-3z" ${c(2)}/>`,
   fantasma:`<path d="M4 22V10a8 8 0 0116 0v12l-2.700-2-2.600 2-2.700-2-2.700 2-2.600-2z" fill="#f4eef8" stroke="var(--d2)" stroke-width="1.200"/><circle cx="9" cy="10" r="1.400" fill="#3a1d2e"/><circle cx="15" cy="10" r="1.400" fill="#3a1d2e"/><ellipse cx="12" cy="14.500" rx="1.300" ry="1.800" fill="#3a1d2e"/>`,
   vela:`<path d="M12 1c3 3 3 7 0 7s-3-4 0-7z" ${c(1)}/><path d="M12 7v4" ${t(2)}/><rect x="8" y="10" width="8" height="13" rx="1.500" ${c(3)}/>`,
   hoja:`<path d="M12 1c7 4 9 9 7 14-1 3-4 4-7 4s-6-1-7-4C3 10 5 5 12 1z" ${c(2)}/><path d="M12 6v17M12 12l4-3M12 15l-4-3" ${t(3,1.300)}/>`,
   monigote:`<path d="M12 2a3.500 3.500 0 013 5.500L22 9v3l-7 .5L18 22h-4l-2-6-2 6H6l3-9.500L2 12V9l7-1.500A3.500 3.500 0 0112 2z" ${c(2)} stroke="var(--d1)" stroke-width="1.200" stroke-linejoin="round"/>`,
   copo:`<path d="M12 2v20M3.300 7l17.400 10M20.700 7L3.300 17M9 3.500l3 3 3-3M9 20.500l3-3 3 3M3 11l4-1.500L6 5M21 13l-4 1.500 1 4.500M21 11l-4-1.500L18 5M3 13l4 1.500L6 19" ${t(1,1.500)}/>`,
   sol:`<circle cx="12" cy="12" r="5" ${c(1)}/><path d="M12 1.500v3M12 19.500v3M1.500 12h3M19.500 12h3M4.600 4.600l2 2M17.400 17.400l2 2M19.400 4.600l-2 2M6.600 17.400l-2 2" ${t(1,2)}/>`,
   helado:`<path d="M7 11h10l-5 12z" fill="#dba463"/><circle cx="8.500" cy="8.500" r="4" ${c(3)}/><circle cx="15.500" cy="8.500" r="4" ${c(2)}/><circle cx="12" cy="5" r="4" ${c(1)}/>`,
   ola:`<path d="M1 20c0-9 5-15 12-15 5 0 8 3 8 7-2-3-7-3-8 1-1 3 2 7 10 7z" ${c(2)}/>`,
   seta:`<path d="M9 12h6l1 9c0 2-8 2-8 0z" fill="#f3e6d3"/><path d="M2 13C2 6 7 3 12 3s10 3 10 10z" ${c(1)}/><circle cx="8" cy="8.500" r="1.500" fill="#fff" fill-opacity=".85"/><circle cx="14.500" cy="7" r="1.300" fill="#fff" fill-opacity=".85"/><circle cx="17" cy="11" r="1.100" fill="#fff" fill-opacity=".85"/>`};
  const dibujo=(k,i=0)=>{const x=T[k];return`<svg class="dib" viewBox="0 0 24 24" aria-hidden="true" style="--d1:${x.d[0]};--d2:${x.d[1]};--d3:${x.d[2]}">${G[x.m[i%x.m.length]]}</svg>`};
  // Cuerda curva con siete dibujos colgando
  function guirnalda(k){const m=T[k].m,y=x=>8+15*(1-((x-180)/180)**2),n=7;let r='';for(let i=0;i<n;i++){const x=24+i*52,h=i%2?17:7,z=i%2?1:1.150;r+=`<g class="col" style="transform-origin:${x}px ${y(x).toFixed(1)}px;animation-delay:-${i*.7}s"><path d="M${x} ${y(x).toFixed(1)}v${h}" class="hilo"/><g transform="translate(${x-12*z} ${(y(x)+h-1).toFixed(1)}) scale(${z})">${G[m[i%m.length]]}</g></g>`}
    return`<svg viewBox="0 0 360 72" preserveAspectRatio="xMidYMin meet" aria-hidden="true"><path d="M-40 1Q180 ${2*23-1} 400 1" class="hilo"/>${r}</svg>`}
  return{T,G,de,pascua,colores,dibujo,guirnalda}
})();
