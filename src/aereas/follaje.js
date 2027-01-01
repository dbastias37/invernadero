import * as T from 'three'
import {Malla,v,tinta,polar,y,offset} from '../estudio/malla.js'
import {hojasSedum} from '../estudio/sedum.js'
import {estructura} from './ramas.js'
import {aplicarPoda} from '../poda/follaje.js'

const {sin,cos,PI,abs}=Math

function limbo(m,clave,variante,base,ang,tam,col,tallo,seco,detalle,id){
 const lanza=clave==='O095',cera=clave==='X053',collar=clave==='X052'
 const corazon=!lanza&&!cera
 const dir=polar(ang),lat=polar(ang+PI/2)
 const corona=T.MathUtils.smoothstep(base.y,-.022,.073)
 const cuello=offset(base,dir,tam*(lanza?.17:.49),y,tam*(.34+corona*.36))
 m.peciolo([base,cuello],tam*.045,tallo,tam*.028,5)
 const largo=lanza?4.48:collar?1.94:cera?2.78:2.29
 const inclinacion=.84+.3*sin(ang*2.3)-.92*corona+Number(seco)*.36
 const vuelo=largo*cos(inclinacion),caida=largo*sin(inclinacion)
 const giro=.45*sin(ang*4.2),an=detalle?9:5
 // Plegar cada mitad alrededor del nervio. Los lóbulos retroceden a ambos
 // lados del pecíolo sin desplazar el punto de inserción.
 m.banda(detalle?12:6,an,(u,phi,k)=>{
  const t=2*k/(an-1)-1,arco=sin(PI*u),borde=abs(t)
  const w=corazon?arco**.62*(1.41-.91*u):arco**(lanza?.91:.58)
  const oreja=corazon?1.1*borde*w*(1-u)**3:0
  const pliegue=w*(.22*borde+giro*t*u)
  const q=offset(cuello,dir,tam*(vuelo*u+.3*arco-oreja*.45+pliegue*sin(inclinacion)),
   lat,tam*(t*w+.16*giro*arco),y,tam*(.4*arco-caida*u+oreja+pliegue*cos(inclinacion)-.36*u*u))
  const nervio=t===0
  let luz=0xd7df80,mezcla=nervio?.22:0
  if(lanza){
   luz=variante?0xe098cb:0xcad6c7
   mezcla=borde===.5?(variante?.4:.56):nervio?.05:0
  }else if(collar){
   luz=variante&&borde===1?0xee97af:0xdde3ce
   mezcla=variante&&borde===1?.69:nervio?.36:.13+.23*cos(u*23+t*7+ang)
  }else if(clave==='O082'){
   luz=variante?0xfff7da:0xe7db69
   mezcla+=Math.max(0,sin(5*t+ang*3+u*5)+.41*cos(17*u-ang)-.57)*(variante?.91:.48)
  }else if(variante){
   if(cera){luz=0xf9eaca;mezcla=borde===1?.81:mezcla}
   else mezcla=nervio?.88:borde<.66&&sin(ang+u*6+t*2)>.34?.5:0
  }
  m.punto(q,mezcla?tinta(col,luz,mezcla):col,.73+.24*u+.07*cos(18*u-3*borde)+.05*t)
 },false)
 m.limbo(id)
}

function collar(m,a,base,lado,tam,col,perla,detalle,id){
 for(let j=0;j<2;j++){
  const ini=m.pos.length/3,ang=lado+j*2.4,dir=polar(ang)
  const raiz=base.clone().lerp(a,.5*j)
  if(perla){
   const centro=offset(raiz,dir,tam*.7),luz=tinta(col,0xd4e887,.28)
   // Cuatro filas mantienen el ecuador también con los índices lejanos.
   m.banda(detalle?8:4,detalle?10:4,(u,phi,k)=>{
    const r=tam*sin(PI*u),h=cos(PI*u)
    m.punto(v(centro.x+r*cos(ang+phi),centro.y+tam*(h+.15*(1-u)**8),centro.z+r*sin(ang+phi)),k?col:luz,.87+.13*h)
   })
  }else{
   // Curvatura continua desde la inserción hasta la punta de la hoja carnosa.
   const lat=polar(ang+PI/2)
   m.banda(detalle?8:4,detalle?8:4,(u,phi)=>{
    const r=tam*.61*(.12+sin(PI*u)**.64)*(1.1-.35*u)
    const angulo=2.45*u-.26
    m.punto(offset(raiz,dir,tam*1.47*(sin(angulo)+sin(.41))+r*cos(phi)*sin(angulo),
     y,tam*1.47*(cos(angulo)-cos(.41))+r*cos(phi)*cos(angulo),lat,r*sin(phi)),col,.69+.31*u+.09*cos(phi))
   })
  }
  m.limbo(id+j,'carnosa')
  m.foliar(ini,id+j)
 }
}

export function follaje(p,r,altura=1.65,pared,detalle=false,seco=false){
 const ramas=estructura(p,r,altura,pared),g=new T.Group(),tramos=[]
 const m=new Malla(detalle?0:1,detalle)
 m.epidermis(p.clave,p.semillaVisual,p.edad)
 const verde=seco?0x96834a:p.clave==='O095'||p.clave==='X052'?0x784450:0x5e833c
 if(!ramas.length)m.huevo(v(0,.006,0),.009,.019,.012,verde)
 for(const rama of ramas){
  const {id,puntos,forma,ancho,tono}=rama
  const color=tinta(tono,p.variante?0xe0e997:0x437331,p.variante?.11:.05)
  for(let n=1;n<puntos.length;n++){
   const a=puntos[n-1],b=puntos[n],ini=m.pos.length/3,cara=m.ind.length/3
   const base=v().copy(b),junco=forma==='junco',lateral=rama.padre!=null
   const escala=Math.sqrt(b.f)*(lateral?.9:1)*(.97+.11*sin(id*3.73+n*2.39))
   const lado=b.a,tam=ancho*escala
   const col=tinta(color,seco?0xae8d50:forma==='grano'?0xbfe0c9:0xbddd65,seco?.55:.08+.08*cos(n*1.42+id))
   const grosor=(junco?.0043:.0011+ancho*.031)*(lateral?.78:1)
   m.tallo([v().copy(a),base],grosor,junco?col:verde,grosor*.94,forma==='grano'?7:6)
   const clave='g'+id+'.'+n+'.',desde=m.pos.length/3
   if(junco){
    m.limbo(clave+'t','epidermis')
    if(n%2===0){
     const dir=polar(lado)
     m.tallo([base,offset(base,dir,5*tam,y,-3*tam),offset(base,dir,7*tam,y,-13*tam)],tam*.72,col,tam*.38,6)
     m.limbo(clave+0,'epidermis')
     m.foliar(desde,clave+0,'Brote')
    }
   }else if(forma==='grano'){
    hojasSedum(m,v().copy(a),base,(n-1)*10,id,col,escala*.89,detalle)
   }else if(forma==='banana'||forma==='perla'){
    collar(m,a,base,lado,tam,col,forma==='perla',detalle,clave)
   }else{
    const cuenta=p.clave==='X052'||forma==='ovalo'?2:1
    // Las hojas del borde se abren hacia fuera y las inferiores se alternan.
    const az=Math.atan2(b.z,b.x)
    const ang=cuenta===2?az+PI/2+.88*sin(lado):az+1.39*sin(lado)
    for(let j=0;j<cuenta;j++){
     const inicio=m.pos.length/3
     limbo(m,p.clave,p.variante,base,ang+j*PI,tam,col,verde,seco,detalle,clave+j)
     m.foliar(inicio,clave+j)
    }
   }
   tramos.push({rama,n,ini,fin:m.pos.length/3,cara,hasta:m.ind.length/3})
  }
 }
 // El mismo tope físico sirve para el suelo de la tienda y el visor de entrega.
 for(let i=1;i<m.pos.length;i+=3)m.pos[i]=Math.max(m.pos[i],-altura+.009)
 const mesh=m.montar(g,'Guías colgantes')
 mesh.userData.tramos=tramos
 aplicarPoda(g,p)
 g.userData.completa=ramas.length>0&&ramas.every(r=>r.completa)
 return {g,mesh,tramos,ramas}
}
// Cada entrenudo tiene identidad estable aunque otra guía añada vértices.
// Sólo interpolamos las puntas y hojas que cambian durante el intervalo.
export function transicionGuia(antes,nueva,segundos){
 const viejo=antes.children[0],actual=nueva.children[0]
 const anterior=viejo?.geometry.attributes.position,geo=actual.geometry
 if(!anterior||!actual.userData.tramos||!viejo.userData.tramos)return
 const origen=new Map(viejo.userData.tramos.map(t=>[t.rama.id+'-'+t.n,t]))
 const pos=geo.attributes.position,cambios=[]
 for(const tramo of actual.userData.tramos){
  const {rama,n,ini,fin}=tramo,ref=origen.get(rama.id+'-'+n)
  const desde=ini*3,hasta=fin*3
  if(ref&&!ref.punta&&ref.rama.puntos[n].f===rama.puntos[n].f)continue
  const meta=pos.array.slice(desde,hasta)
  let arranque
  if(ref&&ref.fin-ref.ini===fin-ini){
   arranque=ref.punta??ref.rama.puntos[n]
   pos.array.set(anterior.array.subarray(ref.ini*3,ref.fin*3),desde)
  }else{
   // Cuando nacen varios nudos a la vez, todos se despliegan desde la
   // última punta visible. Un lateral arranca en el nudo de su madre.
   const previo=n>1?origen.get(rama.id+'-'+(n-1)):origen.get(rama.padre+'-'+rama.nudo)
   arranque=previo?.punta??previo?.rama.puntos[previo.n]??rama.puntos[0]
   for(let i=ini;i<fin;i++)pos.setXYZ(i,arranque.x,arranque.y,arranque.z)
  }
  const inicio=pos.array.slice(desde,hasta)
  tramo.punta=v().copy(arranque)
  tramo.destino=new T.Box3().setFromArray(meta)
  cambios.push({tramo,desde,inicio,meta,arranque:v().copy(arranque)})
  origen.set(rama.id+'-'+n,tramo)
 }
 if(!cambios.length)return
 geo.computeBoundingSphere()
 for(const {tramo} of cambios)geo.boundingSphere.union(tramo.destino.getBoundingSphere(new T.Sphere()))
 let t=0
 return dt=>{
  t=Math.min(1,t+dt/segundos)
  pos.clearUpdateRanges()
  for(const {tramo,desde,inicio,meta,arranque} of cambios){
   for(let i=0;i<meta.length;i++)pos.array[desde+i]=inicio[i]+(meta[i]-inicio[i])*t
   pos.addUpdateRange(desde,meta.length)
   tramo.punta.lerpVectors(arranque,tramo.rama.puntos[tramo.n],t)
   if(t===1){tramo.punta=null;tramo.destino=null}
  }
  pos.needsUpdate=true
  return t>=1
 }
}
