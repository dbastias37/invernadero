import {colgantes} from './catalogo.js'

// Las guías originales y sus laterales conservan los ID de las podas guardadas.
// Largo, ancho y caída se expresan en metros. Las cortas llenan la corona.
export const perfiles={
 O082:{forma:'corazon',total:6,cortas:4,largo:.049,ancho:.034,tono:0x49823b,paso:2.40,caida:.65},
 O083:{forma:'corazon',total:5,cortas:3,largo:.053,ancho:.037,tono:0x286842,paso:2.93,caida:.72},
 O095:{forma:'lanza',total:8,cortas:6,largo:.037,ancho:.019,tono:0x6e4173,paso:3.04,caida:.48},
 X020:{forma:'grano',total:6,cortas:3,largo:.033,ancho:.013,tono:0x76af9b,paso:2.40,caida:.56},
 X050:{forma:'perla',total:10,cortas:3,largo:.041,ancho:.009,tono:0x70a54a,paso:2.50,caida:.82},
 X051:{forma:'banana',total:8,cortas:3,largo:.042,ancho:.011,tono:0x77a14d,paso:2.60,caida:.68},
 X052:{forma:'corazon',total:8,cortas:2,largo:.041,ancho:.016,tono:0x537e69,paso:2.93,caida:.79},
 X053:{forma:'ovalo',total:5,cortas:3,largo:.047,ancho:.026,tono:0x326942,paso:2.95,caida:.59},
 X091:{forma:'junco',total:9,cortas:5,largo:.047,ancho:.005,tono:0x62974d,paso:2.40,caida:.66}
}
const azar=n=>{const a=Math.sin(n*17.93)*43758.545;return a-Math.floor(a)}
export function ramifica(p){return p?.lugar?.startsWith('aerea-')&&colgantes.includes(p.clave)}
export function ritmoCultivo(p){
 if(!ramifica(p))return 1
 return p.muerta||p.cuarentena?0:.65
}
export const edadGuias=p=>p.impulso??Math.max(0,p.edad-1)
export function avanzarGuias(p,segundos,duracion){
 if(!ramifica(p)||p.muerta||p.cuarentena||segundos<=0)return
 const ultimo=Math.max(0,...Object.values(p.podas||{}).map(q=>q.t))
 // También si un salto de tiempo cruza el final del enraizamiento.
 const paso=segundos*ritmoCultivo(p)/duracion-Math.max(0,1-p.edad)
 if(paso>0&&edadGuias(p)<ultimo+12)p.impulso=Math.min(ultimo+12,edadGuias(p)+paso)
}

export function estructura(p,radio=.1,altura=1.65,pared=false){
 const {forma,total,cortas,largo,ancho,tono,paso,caida}=perfiles[p.clave]
 const edad=edadGuias(p),sem=p.semillaVisual||1
 const ramas=[],piso=-Math.max(.04,altura-.034)
 const borde=radio+.017+ancho*.46
 function guia(id,raiz,angulo,reloj,vel,limite,padre=null,nudo=0,corta=false){
  const corte=p.podas?.[id]
  const rebrote=corte?corte.n+Math.max(0,edad-corte.t)*vel*.85:Infinity
  const meta=Math.min(limite,reloj,rebrote)
  if(meta<=0)return
  const puntos=[raiz],fase=sem+id*7,lateral=padre!=null
  const alturaArco=(corta?.031:forma==='grano'||forma==='perla'?.046:.057)+.046*azar(fase)
  const lado=(padre%2?1:-1)*(id>=3*total?-1:1)
  let x=raiz.x,y=raiz.y,z=raiz.z
  for(let i=0;i<Math.ceil(meta);i++){
   const f=Math.min(1,meta-i),arco=!lateral&&i<4
   let X,Y,Z
   if(arco){
    // El tallo sale de la tierra, pasa sobre el labio y luego cambia de peso.
    const t=(i+1)/4,r=Math.hypot(raiz.x,raiz.z)
    const d=r+(borde-r)*t,az=angulo+.12*Math.sin(t*Math.PI+fase)
    X=Math.cos(az)*d;Z=Math.sin(az)*d
    Y=alturaArco*Math.sin(t*2.87)+.016*t
   }else{
    // Separación tangencial acotada. No sumar una deriva radial en cada nudo.
    const j=lateral?i+1:i-3
    const desvio=lateral?lado*(1-Math.exp(-j*.53))*(.31+.28*azar(fase)):0
    const az=angulo+desvio+.14*Math.sin(fase+j*.46)+.07*Math.sin(fase+j*.82)
    const d=borde+.011+.011*Math.sin(fase+j*.57)+(lateral?.009:0)
     -.022*Math.min(1,j/7)*azar(fase+4)
    X=Math.cos(az)*d;Z=Math.sin(az)*d
    const s=largo*(.86+.22*azar(fase+i))*(lateral?.86:1)
    Y=y-s*(lateral&&i<2?.56:1)
   }
   if(pared)Z=Math.max(Z,-.044)
   x+=(X-x)*f;z+=(Z-z)*f;y=Math.max(piso,y+(Y-y)*f)
   const a=angulo+paso*i+fase*.27+.29*Math.sin(i*1.31+fase)
   puntos.push({x,y,z,f,a})
   if(y<=piso)break
  }
  ramas.push({id,padre,nudo,puntos,forma,ancho,tono,completa:meta===limite||y<=piso})
  if(lateral||corta)return
  function brotar(clave,k,factor,tope){
   if(!puntos[k]||puntos[k].f<1||puntos[k].y<=piso)return
   // El corte bajo una bifurcación conserva lo que ya creció por encima.
   const avance=corte&&corte.n<k?Math.min(reloj,rebrote):reloj
   const origen=puntos[k]
   guia(clave,origen,Math.atan2(origen.z,origen.x),(avance-k-.65)*factor,vel*factor,tope,id,k)
  }
  brotar(total+id,5+id%4,.62,limite*(.31+.21*azar(fase+52)))
  if(id%2===0||forma==='lanza'||forma==='junco')brotar(3*total+id,4,.49,3+3*azar(fase+34))
 }
 for(let i=0;i<total+cortas;i++){
  const corta=i>=total,id=corta?total+i:i
  // Las secundarias de corona ocupan huecos entre las guías principales.
  const posicion=corta?(Math.floor((i-total)*total/cortas)+.5)/total:i/total
  const angulo=pared?.12+(Math.PI-.24)*(posicion+.25/total):(posicion+azar(sem))*Math.PI*2
  const vel=(.82+.32*azar(sem+id))*.207/largo
  const d=radio*(.12+.36*azar(sem+id+41))
  const max=4+caida/largo*(corta?.12+.22*azar(sem+id+78):.61+.39*azar(sem+id+78))
  const orden=i%2?Math.ceil(total/2)+(i>>1):i/2
  const inicio=corta?.65+(i-total)*.26:orden*.115
  // Estas nueve especies se plantan por esqueje. La primera hoja ya está
  // presente mientras enraíza y conserva su identidad al salir el brote.
  const reloj=(edad-inicio)*vel+(id===0?1.36:0)
  guia(id,{x:d*Math.cos(angulo),y:-.008,z:d*Math.sin(angulo)},angulo,reloj,vel,max,null,0,corta)
 }
 return ramas
}
export const afectado=(rama,n,id,k)=>rama.id===id?n>k:rama.padre===id&&rama.nudo>k
export function cortar(p,ramas,id,k){
 const r=ramas.find(x=>x.id===id)
 if(!r||!Number.isInteger(k)||k<(r.padre==null?3:1)||k>=r.puntos.length-1)return false
 p.podas??={}
 p.podas[id]={n:k,t:edadGuias(p)}
 for(const q of ramas)if(q.padre===id&&q.nudo>k)delete p.podas[q.id]
 // El tejido que vuelva a nacer por debajo de la sección es nuevo.
 const porId=new Map(ramas.map(q=>[q.id,q]))
 function retirado(clave){
  const partes=/^g(\d+)\.(\d+)\.\d+$/.exec(clave)
  const rama=partes&&porId.get(+partes[1])
  return rama&&afectado(rama,+partes[2],id,k)
 }
 if(p.hojasCortadas)p.hojasCortadas=p.hojasCortadas.filter(h=>!retirado(h))
 if(p.hojasAfectadas)for(const h of Object.keys(p.hojasAfectadas))if(retirado(h))delete p.hojasAfectadas[h]
 return true
}
