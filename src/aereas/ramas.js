import {colgantes} from './catalogo.js'
// Forma, número de guías, largo de entrenudo, ancho de hoja, tono y filotaxis.
export const perfiles={
 O082:['corazon',6,.086,.036,0x529140,2.4],O083:['corazon',5,.094,.041,0x327447,2.93],
 O095:['lanza',8,.068,.022,0x805782,3.04],X020:['grano',6,.042,.013,0x88baa6,2.4],
 X050:['perla',10,.057,.011,0x7eae52,2.5],X051:['banana',8,.066,.012,0x80a957,2.6],
 X052:['corazon',8,.072,.017,0x749683,2.93],X053:['ovalo',5,.084,.031,0x457744,2.95],
 X091:['junco',9,.077,.005,0x68a557,2.4]
}
const azar=n=>{const a=Math.sin(n*17.93)*43758.545;return a-Math.floor(a)}
export function ramifica(p){return p?.lugar?.startsWith('aerea-')&&colgantes.includes(p.clave)}
export function avanzarGuias(p,segundos,duracion){
 if(!ramifica(p)||p.muerta||p.cuarentena||p.edad<1)return
 const ultimo=Math.max(0,...Object.values(p.podas||{}).map(q=>q.t))
 p.impulso=Math.min(ultimo+18,(p.impulso??Math.max(0,p.edad-1))+segundos/duracion)
}
// La guía secundaria depende del nudo de origen. Su largo queda medido
// desde el último corte y solo se recupera con tiempo de crecimiento activo.
export function estructura(p,radio=.1,altura=1.65,pared=false){
 const [forma,total,largo,ancho,tono,paso]=perfiles[p.clave]
 const edad=p.impulso??Math.max(0,p.edad-1),sem=p.semillaVisual||1
 const ramas=[],piso=-Math.max(.04,altura-.034)
 function guia(id,raiz,angulo,max,vel,padre,nudo=0){
  const corte=p.podas?.[id]
  const avance=corte?corte.n+Math.max(0,edad-corte.t)*vel*.85:max
  const meta=Math.min(max,avance,78)
  if(meta<=0)return
  const puntos=[raiz],fase=sem+id*7
  let x=raiz.x,y=raiz.y,z=raiz.z
  for(let i=0;i<Math.ceil(meta);i++){
   const f=Math.min(1,meta-i),giro=angulo+.35*Math.sin(i*.52+fase)
   // Primero salva el borde. El peso acumulado curva los siguientes nudos.
   const t=(i+1)/4,arco=padre==null&&i<4
   const r=radio+.034+ancho*.5
   let dx,dy,dz
   if(arco){
    dx=Math.cos(angulo)*r*t-x;dz=Math.sin(angulo)*r*t-z
    dy=(forma==='grano'?.071+.022*azar(fase):.109)*Math.sin(t*2.68)+.015*t-y
   }else{
    const peso=1+ancho*i*.7,vuelo=padre!=null&&i<3?.58:.13/peso
    const s=largo*(.88+.22*azar(fase+i))
    dx=s*(vuelo*Math.cos(giro)+.19*Math.sin(fase+i*.51))
    dz=s*(vuelo*Math.sin(giro)+.17*Math.cos(fase+i*.42))
    dy=-s*Math.sqrt(Math.max(.1,1-(dx*dx+dz*dz)/(s*s)))
   }
   x+=dx*f;z+=dz*f;y=Math.max(piso,y+dy*f)
   if(pared)z=Math.max(z,-.05)
   if(!arco&&y>-.21){
    const d=Math.hypot(x,z)
    if(d<r&&d>.001){x*=r/d;z*=r/d}
   }
   puntos.push({x,y,z,f,a:angulo+paso*i+fase*.02})
   if(y<=piso)break
  }
  ramas.push({id,padre,nudo,puntos,forma,ancho,tono})
  if(padre==null){
   const k=5+id%4
   if(meta>k+1&&puntos[k])guia(total+id,puntos[k],angulo+(id%2?1:-1)*1.19,(meta-k-1)*.64,vel*.64,id,k)
  }
 }
 for(let i=0;i<total;i++){
  const angulo=pared?.16+(Math.PI-.32)*(i+.3)/total:(i/total+azar(sem))*Math.PI*2
  const vel=(.7+.44*azar(sem+i))*.38/largo
  const d=forma==='grano'?radio*(.18+.34*azar(sem+i+41)):0
  guia(i,{x:d*Math.cos(angulo),y:-.005,z:d*Math.sin(angulo)},angulo,Math.max(0,edad-i*.085)*vel,vel,null)
 }
 return ramas
}
export const afectado=(rama,n,id,k)=>rama.id===id?n>k:rama.padre===id&&rama.nudo>k
export function cortar(p,ramas,id,k){
 const r=ramas.find(x=>x.id===id)
 if(!r||!Number.isInteger(k)||k<(r.padre==null?3:1)||k>=r.puntos.length-1)return false
 p.podas??={}
 p.podas[id]={n:k,t:p.impulso??Math.max(0,p.edad-1)}
 for(const q of ramas)if(q.padre===id&&q.nudo>k)delete p.podas[q.id]
 return true
}
