import {Matrix3,Matrix4,Vector3} from 'three'
import {limbos,superficies} from '../estudio/cuticula.js'
import {zonasPoda} from '../estudio/malla.js'
import {acomodarRosetas,medirRoseta,puntoRoseta} from './roseta.js'
import {capacidad} from './ramales.js'

const {abs,max,min,round,sqrt}=Math
const v=()=>new Vector3()
const tmp=v(),otro=v(),r=v(),eje=v(),tangente=v(),camara=v(),pos=v()
const directa=new Matrix3(),relativa=new Matrix4(),aMano=new Matrix4()
const vacio=new Float32Array(3*capacidad)

// El canal libre de flexibilidad identifica la lámina, incluso si varios
// foliolos comparten la misma bisagra de la brisa. No tocar tallos de cactus.
export function envolventes(mallas){
 const hojas=[]
 let roseta
 for(const m of mallas){
  const g=m.geometry,zonas=limbos.get(g)
  if(!g.userData.lechuga&&!zonas?.some(z=>z.tipo!=='epidermis'))continue
  const a=g.attributes.position,uso=new Uint8Array(a.count)
  for(const i of g.index.array)uso[i]=1
  const grupo={m,origen:v(),matriz:new Matrix4(),inversa:new Matrix3(),morfosis:-1}
  if(g.userData.lechuga)roseta=Object.assign(grupo,medirRoseta(g))
  for(const {b,n,c,tipo,r:clave} of zonas||[]){
   if(!n||tipo==='epidermis'||b+(n+1)*c>a.count)continue
   const medio=b+round(n/2)*c
   if(!uso[medio]&&!uso[medio+(c>>1)])continue // retiradas por poda
   const radial=tipo==='radial'||tipo==='abanico'
   const plana=tipo==='plana'||tipo==='doble'
   const fin=tipo==='doble'?c/2-1:plana?c-1:c>>1
   tmp.fromBufferAttribute(a,b)
   let largo=0
   for(const i of [medio,medio+fin,b+n*c,b+n*c+fin,b+n*c+(fin>>1)])
    largo=max(largo,tmp.distanceToSquared(otro.fromBufferAttribute(a,i)))
   if(largo<.004**2)continue
   const grosor=superficies.get(g).grosor/100
   hojas.push({b,n,c,grupo,tipo,radial,plana,fin,clave,largo:sqrt(largo),grosor})
  }
 }
 if(hojas.length>=capacidad){
  hojas.sort((a,b)=>b.largo-a.largo)
  hojas.length=capacidad-1
 }
 for(const [i,h] of hojas.entries()){
  const {b,c,n,tipo,grupo,radial}=h
  const datos=grupo.m.geometry.attributes.flexibilidad.array,polo=tipo==='sedum'?1:0
  h.id=i+1
  for(let j=b-polo;j<b+(n+1)*c+polo;j++)datos[3*j+2]=radial?-h.id:h.id
  if(tipo==='carnosa')adornos(h)
 }
 const roces=roseta||hojas.length?new Float32Array(vacio.length):vacio
 if(roseta)roces[0]=roces[2]=1
 const grupos=roseta?[roseta]:[...new Set(hojas.map(h=>h.grupo))]
 return {hojas,roces,roseta,grupos}
}

// Los dientes de las suculentas siguen la fila donde nacen. Conservan la
// máscara de tejido no foliar (tercer byte cero) y su material original.
function adornos(h){
 const g=h.grupo.m.geometry,{b,n,c}=h
 const inicio=b+(n+1)*c
 const zona=zonasPoda.get(g)?.find(z=>z.ini<=b&&z.fin>inicio)
 if(!zona)return
 const {position:a,flexibilidad:f,foliar:uv}=g.attributes,bandas=g.userData.bandas
 for(let k=0;k<bandas.length;k+=2){
  const i=bandas[k],fin=i+bandas[k+1]
  if(i<inicio)continue
  if(fin>zona.fin||uv.getZ(i))break
  tmp.fromBufferAttribute(a,i)
  let distancia=(h.largo*.06)**2,fila=-1
  for(let j=b;j<inicio;j++){
   const d=tmp.distanceToSquared(otro.fromBufferAttribute(a,j))
   if(d<distancia){distancia=d;fila=j}
  }
  if(fila<0)break
  for(let j=i;j<fin;j++){
   f.array[3*j+2]=h.id
   uv.array[3*j+1]=uv.array[3*fila+1]
  }
 }
}

// Se instancian únicamente al acercarse. Cada sección es un disco elíptico
// con espesor y orientación propios. Las hojas peltadas se dividen en sectores.
function secciones(h){
 const {b,n,c,radial,plana,fin,tipo}=h
 const partes=radial?6:min(n,h.largo<.055?2:4),lista=[]
 for(let k=0;k<partes;k++){
  const inicio=round(k*n/partes),finFila=round((k+1)*n/partes)
  const fila=b+round((inicio+finFila)/2)*c
  const arco=tipo==='radial'?c:c-1
  const i=round(k*arco/partes),j=round((k+1)*arco/partes),mitad=round((i+j)/2)
  const indice=radial?b+round(.6*n)*c:fila
  const centro=plana?fin>>1:0
  const a=radial?b+mitad:b+inicio*c+centro
  const d=radial?b+n*c+mitad:b+finFila*c+centro
  const izq=indice+(radial?i:0),der=indice+(radial?j%c:fin)
  const haz=radial?indice+mitad:indice+(plana?centro:round(c/4))
  const reves=radial||tipo==='plana'?haz:indice+(plana?c-1-centro:round(.75*c)%c)
  lista.push({h,a,d,izq,der,haz,reves,p:v(),prev:v(),l:v(),w:v(),normal:v(),valida:false})
 }
 h.delta=v()
 return lista
}

// Misma rotación de Cayley y mismo campo lateral que el programa de vértices.
// Sólo se evalúan las muestras de las secciones, después del crecimiento.
function doblar(b,p,i){
 if(!i)return
 const k=i*4,g=b.giros
 r.copy(p).sub(tmp.fromArray(b.pivotes,k))
 const u=min(1,r.length()*b.pivotes[k+3])
 eje.fromArray(g,k).multiplyScalar(u)
 eje.y+=g[k+3]*u*u*u
 tangente.crossVectors(eje,r)
 p.addScaledVector(tangente.addScaledVector(tmp.crossVectors(eje,tangente),.5),1/(1+.25*eje.lengthSq()))
}
function punto(h,b,i,p){
 const {m,matriz}=h.grupo
 if(h.grupo.morfosis)m.getVertexPosition(i,p)
 else p.fromBufferAttribute(m.geometry.attributes.position,i)
 if(b.piel.roseta)return puntoRoseta(b,p).applyMatrix4(matriz)
 if(b.forma.w&&!b.soloVara){
  const {x,y,z}=p,f=m.geometry.attributes.flexibilidad.array
  doblar(b,p,f[i*3]);doblar(b,p,f[i*3+1])
  const libre=max(0,y)+b.forma.z*max(0,-y),aire=b.aire
  const apoyo=libre*libre/(.24+1.6*libre)*b.forma.x
  const fase=Math.sin(x*5.6+z*7.4+aire.z),u=.0036+.0021*fase
  p.x+=apoyo*(aire.x*u-aire.y*.003*fase)
  p.z+=apoyo*(aire.y*u+aire.x*.003*fase)
 }
 return p.applyMatrix4(matriz)
}

const a=v(),d=v(),izq=v(),der=v(),haz=v(),reves=v()
function medir(s,b){
 const {h,p,l,w,normal}=s
 punto(h,b,s.a,a);punto(h,b,s.d,d)
 punto(h,b,s.izq,izq);punto(h,b,s.der,der)
 punto(h,b,s.haz,haz)
 if(s.reves===s.haz)reves.copy(haz)
 else punto(h,b,s.reves,reves)
 if(!h.plana&&!h.radial){
  punto(h,b,s.a+h.fin,otro);a.lerp(otro,.5)
  punto(h,b,s.d+h.fin,otro);d.lerp(otro,.5)
 }
 l.subVectors(d,a)
 w.subVectors(der,izq)
 normal.crossVectors(l,w)
 if(normal.lengthSq()<1e-18){s.valida=false;return false}
 normal.normalize()
 s.largo=l.length()*.64
 s.ancho=w.length()*.56
 l.normalize();w.crossVectors(normal,l)
 p.addVectors(izq,der).add(haz).add(reves).multiplyScalar(.25)
 const curvatura=abs(tmp.subVectors(haz,p).dot(normal))
 s.espesor=max(.00035+h.grosor*.001,curvatura,abs(tmp.subVectors(reves,p).dot(normal)))*1.18
 const uv=h.grupo.m.geometry.attributes.foliar
 const u=h.radial?(uv.getZ(s.haz)*255-128)/126:uv.getY(s.haz)
 s.peso=max(0,(u-.012)/.988)
 p.addScaledVector(h.delta,s.peso)
 if(!s.valida||s.prev.distanceToSquared(p)>.12**2)s.prev.copy(p)
 s.valida=true
 limites(s)
 return true
}
function limites(s){
 const {p,l,w,normal}=s
 const rx=extension(s,l.x,w.x,normal.x),ry=extension(s,l.y,w.y,normal.y),rz=extension(s,l.z,w.z,normal.z)
 s.minX=min(p.x,s.prev.x)-rx;s.maxX=max(p.x,s.prev.x)+rx
 s.minY=min(p.y,s.prev.y)-ry;s.maxY=max(p.y,s.prev.y)+ry
 s.minZ=min(p.z,s.prev.z)-rz;s.maxZ=max(p.z,s.prev.z)+rz
}

// Radio de apoyo de una elipse en una dirección dada, más su espesor.
function extension(s,x,y,z){
 return sqrt((s.largo*x)**2+(s.ancho*y)**2)+s.espesor*abs(z)
}
function radio(s,n){
 const x=s.largo*s.l.dot(n),y=s.ancho*s.w.dot(n)
 return sqrt(x*x+y*y)+s.espesor*abs(s.normal.dot(n))
}
const separacion=v(),antes=v(),direccion=v(),lateral=v()
function resolverPar(a,b){
 const A=a.h,B=b.h
 if(!A.flex&&!B.flex)return
 separacion.subVectors(a.p,b.p)
 antes.subVectors(a.prev,b.prev)
 let profundidad=Infinity
 // Si una cara cambió de lado entre muestras, mantener el lado de entrada.
 for(const n of [a.normal,b.normal]){
  const limite=radio(a,n)+radio(b,n),ahora=separacion.dot(n),previo=antes.dot(n)
  const signo=(abs(previo)>1e-6?previo:ahora)<0?-1:1
  const falta=limite-signo*ahora
  if(falta<=0)return
  if(falta<profundidad){profundidad=falta;direccion.copy(n).multiplyScalar(signo)}
 }
 // Descartar esquinas, puntas y secciones que ya se deslizaron de lado.
 for(const n of [a.l,a.w,b.l,b.w]){
  if(abs(separacion.dot(n))>=radio(a,n)+radio(b,n))return
 }
 if(A.grupo!==B.grupo){
  // Al arrimar dos recipientes, permitir que los bordes se deslicen
  // también hacia sus respectivas inserciones.
  lateral.subVectors(A.grupo.origen,B.grupo.origen)
  if(lateral.lengthSq()>.0001){
   lateral.normalize()
   const solape=radio(a,lateral)+radio(b,lateral)-separacion.dot(lateral)
   if(solape<=0)return
   direccion.addScaledVector(lateral,min(1,solape/profundidad)*1.25)
   profundidad=max(profundidad,.48*min(solape,a.largo+b.largo))
  }
 }
 const f=a.peso*A.flex,g=b.peso*B.flex
 const impulso=.74*profundidad/max(.055,a.peso*f+b.peso*g)
 empujar(A,f*impulso)
 empujar(B,-g*impulso)
}
function empujar(h,valor){
 tmp.copy(h.delta)
 h.delta.addScaledVector(direccion,valor).clampLength(0,h.tope)
 tmp.subVectors(h.delta,tmp)
 for(const s of h.partes)if(s.valida)s.p.addScaledVector(tmp,s.peso)
}
function porInicio(a,b){return a.minX-b.minX}
function barrer(lista){
 lista.sort(porInicio)
 for(let i=0;i<lista.length;i++){
  const a=lista[i]
  for(let j=i+1;j<lista.length;j++){
   const b=lista[j]
   if(b.minX>a.maxX)break
   if(a.h===b.h||a.maxY<b.minY||a.minY>b.maxY||a.maxZ<b.minZ||a.minZ>b.maxZ)continue
   resolverPar(a,b)
  }
 }
}

function actualizar(b){
 let cambio=false
 for(const g of b.piel.grupos){
  const m=g.m
  m.updateWorldMatrix(true,false)
  let visible=true
  for(let q=m;q;q=q.parent)if(!q.visible){visible=false;break}
  const morfosis=m.morphTargetInfluences?.[0]||0
  const mundo=b.piel.soporte?relativa.multiplyMatrices(aMano,m.matrixWorld):m.matrixWorld
  if(g.visible!==visible||g.morfosis!==morfosis||!g.matriz.equals(mundo)){
   g.visible=visible;g.morfosis=morfosis
   g.matriz.copy(mundo)
   g.origen.setFromMatrixPosition(mundo)
   g.inversa.setFromMatrix4(mundo).invert()
   g.escala=mundo.getMaxScaleOnAxis()
   cambio=true
  }
 }
 const ceso=!b.forma.w&&b.piel.aire
 b.piel.aire=b.forma.w
 return cambio||ceso
}

export function contactos(){
 const registrados=[],cerca=[],lista=[],mano=[],rosetas=[]
 let acumulado=0,turno=0,anteriores=0,reloj=0,cantidad=0
 function iniciar(){registrados.length=rosetas.length=0}
 function incluir(b,o,ctrl){
  if(!b.piel?.hojas.length&&!b.piel?.roseta)return
  b.piel.mano=false;b.piel.soporte=null
  // Las manos se renderizan en otra escena. Una bandeja sigue teniendo
  // contactos internos, pero no choca con cultivos en el origen del mundo.
  if(ctrl?.inHand)for(let q=o;q;q=q.parent)if(q===ctrl.moving){
   b.piel.mano=true;b.piel.soporte=q.node;break
  }
  registrados.push(b)
  if(b.piel.roseta)rosetas.push(b)
 }
 function resolver(cam,dt,moviendo){
  if(moviendo?.node){
   moviendo.node.updateWorldMatrix(true,false)
   aMano.copy(moviendo.node.matrixWorld).invert()
  }
  // Los límites de las lechugas se aplican también al LOD distante y
  // al primer fotograma tras colocar una maceta, antes del paso de brisa.
  let ajustar=cantidad!==rosetas.length
  cantidad=rosetas.length
  for(const b of rosetas){
   if(actualizar(b)||b.piel.enMano!==b.piel.mano)ajustar=true
   b.piel.enMano=b.piel.mano
  }
  if(ajustar)acomodarRosetas(rosetas)
  if(cantidad===registrados.length){
   cerca.length=lista.length=mano.length=anteriores=0
   return
  }
  acumulado+=dt;reloj+=dt
  for(const b of cerca){
   const {roces,objetivo}=b.piel
   if(!b.piel.volviendo||!dt)continue
   const t=1-Math.exp(-(b.forma.w?10:20)*dt)
   b.piel.volviendo=false
   for(let i=3;i<=3*b.piel.hojas.length+2;i++){
    const d=objetivo[i]-roces[i]
    if(abs(d)<1e-6)roces[i]=objetivo[i]
    else{roces[i]+=d*t;b.piel.volviendo=true}
   }
  }
  if(!ajustar&&turno&&dt&&(!moviendo||registrados.length>4)&&acumulado<1/30)return

  acumulado=0;turno++
  cam.getWorldPosition(camara)
  let cambio=ajustar,brisa=false,nueva=false
  cerca.length=0
  for(const b of registrados){
   const piel=b.piel
   if(!piel.mano&&b.raiz.getWorldPosition(pos).distanceToSquared(camara)>(piel.cerca?3.6:3.2)**2){
    piel.cerca=false
    continue
   }
   if(!piel.cerca||piel.antes!==piel.mano)nueva=true
   if(!piel.roseta&&actualizar(b))cambio=true
   piel.alViento=piel.mano||pos.distanceToSquared(camara)<2.15**2
   if(b.forma.w&&!b.soloVara&&piel.alViento)brisa=true
   piel.cerca=true;piel.antes=piel.mano
   cerca.push(b)
  }
  // Resolver de inmediato cambios de pose o de vecinos. Para la brisa basta
  // una pasada de corrección a 15 Hz, interpolada en los fotogramas siguientes.
  const rafaga=!nueva&&!cambio&&anteriores===cerca.length
  if(rafaga&&(!brisa||reloj<1/15))return
  anteriores=cerca.length;reloj=0
  // El vecino flexible puede ceder. Dentro de una roseta rígida los
  // contactos permanentes no deben producir impulsos entre hojas.
  if(cerca.every(b=>b.piel.roseta||b.soloVara))return
  lista.length=mano.length=0
  for(const b of cerca)for(const h of b.piel.hojas){
   if(rafaga&&!b.piel.alViento)continue
   const g=h.grupo
   if(!g.visible||!g.escala)continue
   h.partes??=secciones(h)
   h.flex=b.piel.roseta||b.soloVara?0:(1-.52*h.grosor)*(.66+.34*b.flex)
   h.tope=h.largo*g.escala*.285*(.76+h.flex)
   if(g.morfosis){
    // Un brote que aún está plegado no puede ceder como una hoja adulta.
    const s=h.partes[0],t=h.partes.at(-1)
    g.m.getVertexPosition(s.a,tmp);g.m.getVertexPosition(t.d,otro)
    h.tope=min(h.tope,tmp.distanceTo(otro)*g.escala*.5)
   }
   if(rafaga){
    directa.setFromMatrix4(g.matriz)
    h.delta.fromArray(b.piel.roces,3*h.id).applyMatrix3(directa).multiplyScalar(.91)
   }else h.delta.set(0,0,0)
   const destino=b.piel.mano?mano:lista
   for(const s of h.partes)if(medir(s,b))destino.push(s)
  }
  for(const secciones of [lista,mano]){
   const pasadas=rafaga?1:nueva?4:2
   for(let i=0;i<pasadas;i++){
    if(i)for(const s of secciones)limites(s)
    barrer(secciones)
   }
   for(const s of secciones)s.prev.copy(s.p)
  }

  for(const b of cerca)for(const h of b.piel.hojas){
   if(b.soloVara||(rafaga&&!b.piel.alViento)||!h.grupo.visible||!h.grupo.escala)continue
   const datos=b.piel.roces,i=3*h.id
   if(h.delta.lengthSq()<1e-10)h.delta.set(0,0,0)
   const objetivo=b.piel.objetivo??=new Float32Array(datos.length)
   h.delta.applyMatrix3(h.grupo.inversa)
   tmp.fromArray(datos,i)
   if(rafaga){
    // Limitar la velocidad de corrección en copas densas.
    h.delta.sub(tmp).clampLength(0,h.largo*.035).add(tmp)
   }
   h.delta.toArray(objetivo,i)
   const presion=!rafaga&&h.delta.lengthSq()>=tmp.lengthSq()&&(nueva||!b.forma.w)
   if(!dt||presion)h.delta.toArray(datos,i)
   else b.piel.volviendo=true
  }
 }
 return {iniciar,incluir,resolver}
}
