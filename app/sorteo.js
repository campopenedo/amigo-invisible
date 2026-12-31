'use strict';
/* El sorteo. Con números al azar del sistema (crypto), nunca Math.random. */
const Sorteo=(()=>{
  // Entero al azar de 0 a n-1, sin que ninguno salga más que otro
  const azar=n=>{const max=Math.floor(4294967296/n)*n;for(;;){const b=nacl.randomBytes(4),x=b[0]*16777216+b[1]*65536+b[2]*256+b[3];if(x<max)return x%n}};
  const baraja=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=azar(i+1);[l[i],l[j]]=[l[j],l[i]]}return l};

  /* sortea(n, vale) devuelve a, donde la persona i regala a la persona a[i], o null si es imposible.
     1. Una rueda: se baraja a todos y cada uno regala al siguiente. Sirve igual con pares e impares.
        Si alguna pareja no vale, se baraja otra vez. Así todas las ruedas válidas salen con la misma probabilidad.
     2. Con muchas exclusiones puede no salir ninguna rueda. Entonces se busca cualquier reparto válido
        (varias ruedas a la vez) por caminos alternos, que lo encuentra siempre que exista. */
  function sortea(n,vale=()=>true){
    const ok=(i,j)=>i!==j&&vale(i,j),id=[...Array(n).keys()];if(n<3)return null;
    for(let k=0;k<3000;k++){const r=baraja(id);if(r.every((x,i)=>ok(x,r[(i+1)%n]))){const a=Array(n);r.forEach((x,i)=>a[x]=r[(i+1)%n]);return a}}
    const de=Array(n).fill(-1);
    const busca=(i,vis)=>{for(const j of baraja(id))if(ok(i,j)&&!vis.has(j)){vis.add(j);if(de[j]<0||busca(de[j],vis)){de[j]=i;return true}}return false};
    for(const i of baraja(id))if(!busca(i,new Set()))return null;
    const a=Array(n);de.forEach((i,j)=>a[i]=j);return a}
  return{azar,baraja,sortea}
})();
