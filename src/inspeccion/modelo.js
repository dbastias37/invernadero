import {enredadera} from '../jardineras/follaje.js'
import {trepa} from '../jardineras/guias.js'
import {follaje} from '../aereas/follaje.js'
import {ramifica} from '../aereas/ramas.js'
import * as T from 'three'
import {tejido,detalleCercano} from '../vivero/tejido.js'
import {v,limpiar} from '../estudio/malla.js'
import {acabado} from './optica.js'
import {sustrato} from './sustrato.js'
import {colonia} from './colonia.js'

function nervaduras(geo){
 const {position,color}=geo.attributes
 const uv=new T.BufferAttribute(new Float32Array(position.count*2),2)
 for(const {b,n,m,doble,carnosa} of geo.userData.laminas||[]){
  if(carnosa||n<4||m<3)continue
  const i=b+(n>>1)*m+(m>>2)
  if(!doble&&color.getY(i)<color.getX(i)*.97)continue
  for(let j=0;j<=n;j++)for(let k=0;k<m;k++){
   const t=doble?Math.min(k,m-1-k)/(m/2-1):k/(m-1)
   uv.setXY(b+j*m+k,j/n,1+2*t)
  }
 }
 geo.setAttribute('uv',uv)
}

// Elegir un triángulo real del limbo. El círculo inscrito mantiene los
// recorridos dentro del tejido y nunca atraviesa los huecos de la hoja.
function superficie(raiz,caja,enves){
 const a=v(),b=v(),c=v(),x=v(),z=v(),N=v(),centro=v()
 let mejor=0,sitio
 const tam=caja.getSize(v()),H=Math.max(.00001,tam.y)
 raiz.traverseVisible(o=>{
  if(!o.isMesh)return
  const {index,attributes:{position,color,uv}}=o.geometry
  if(!index||!color)return
  const paso=3*Math.max(1,Math.floor(index.count/48000))
  for(let i=0;i<index.count;i+=paso){
   const j=index.getX(i),k=index.getX(i+1),l=index.getX(i+2)
   const hoja=uv.getY(j)>0,verde=color.getY(j)>color.getX(j)*.94
   if(!verde&&!hoja&&mejor)continue
   a.fromBufferAttribute(position,j).applyMatrix4(o.matrixWorld)
   b.fromBufferAttribute(position,k).applyMatrix4(o.matrixWorld)
   c.fromBufferAttribute(position,l).applyMatrix4(o.matrixWorld)
   if(Math.min(a.y,b.y,c.y)<H*.055)continue
   x.subVectors(b,a);z.subVectors(c,a);N.crossVectors(x,z)
   const area=N.length()
   if(area<1e-15)continue
   N.multiplyScalar(1/area)
   const A=b.distanceTo(c),B=z.length(),C=x.length(),per=A+B+C
   const radio=area/per
   const nota=radio*(hoja?8:verde?1:.01)*(.4+.6*Math.abs(N.y))*(.72+.4*a.y/H)
   if(nota<=mejor)continue
   centro.copy(a).multiplyScalar(A).addScaledVector(b,B).addScaledVector(c,C).divideScalar(per)
   if((N.y>0)===enves)N.negate()
   x.normalize();z.crossVectors(x,N).normalize()
   sitio={centro:centro.clone(),normal:N.clone(),x:x.clone(),z:z.clone(),radio}
   mejor=nota
  }
 })
 return sitio
}

export function acabadoFoliar(planta,estado,w){
 const material=acabado(0,estado,w)
 planta.traverse(o=>{
  if(!o.isMesh||!o.geometry.attributes.color)return
  nervaduras(o.geometry)
  o.material.dispose()
  o.material=material
 })
}

export function modelo(estado,radio){
 const {p,e,estres,seco}=estado
 // Las especies muy ramificadas conservan el nivel medio del estudio.
 const lod=detalleCercano(p,e)
 const organos=(p.recogida?.unidades||[]).filter(q=>q.extraida&&q.organo).map(q=>({id:q.organo,cosechado:true}))
 const cae=ramifica(p)
 const guia=estado.ancla&&trepa(p.clave)&&p.edad>.88?enredadera(p,estado.ancla,true):null
 guia?.pintar()
 const planta=guia?guia.g:cae?follaje(p,estado.radioReal,estado.altura,estado.pared,true,seco).g:tejido(e,{ejemplar:p,pose:p.edad,semillaVisual:p.semillaVisual,variante:p.variante||0,
  detalle:true,estres:Math.max(seco?.63:0,estres*.006),organos,lod},true)
 const grupo=new T.Group()
 grupo.add(planta)
 // Dar apoyo a la cubierta antes de la emergencia.
 if(p.edad<.88&&e.inicio==='Semilla'){
  const giro=1-p.edad/.88
  const b=new T.Box3().setFromObject(planta,true)
  const h=b.getSize(v()).y
  planta.rotation.z=(h>b.getSize(v()).x*1.4?.81:0)*giro
  planta.position.y=-.14*h*giro
 }
 const limites=new T.Box3().setFromObject(planta,true)
 const tam=limites.getSize(v()),w=Math.max(.00024,tam.x,tam.z,limites.max.y)
 const r=Math.min(radio||.08,Math.max(.0068,w*1.36),Math.max(.0068,Math.max(tam.x,tam.z)*.9))
 const esc=Math.min(1,3.65*r/Math.max(.001,tam.x,tam.z))
 planta.scale.setScalar(cae||guia?1:esc)
 if(e.clave==='O101'&&!guia)planta.rotation.y=-Math.PI/2
 planta.updateMatrixWorld(true)
 const caja=new T.Box3().setFromObject(planta,true)
 if(!cae&&!guia)caja.min.y=Math.max(0,caja.min.y)
 const alto=caja.getSize(v())
 const ancho=Math.max(alto.x,alto.z,alto.y,.00025)
 acabadoFoliar(planta,estado,w)
 const cara=estado.foco==='acaros'||estado.foco==='pulgon'
 const parche=superficie(planta,caja,cara)
 const plaga=colonia(grupo,estado,parche)
 const suelo=sustrato(grupo,estado,r)
 if(!e.aerea){
  suelo.material.dispose();suelo.material=acabado(1,estado,r)
 }
 const centro=caja.getCenter(v())
 const semilla=p.edad<1.7
 const inicial={centro,ancho:ancho*(semilla?2.1:1.48),normal:v(.42,semilla?.81:.56,1).normalize()}
 const tierra={centro:v(.24*r,-.012*r,.18*r),ancho:1.07*r,normal:v(.28,1,.64).normalize()}
 const caraHoja=parche&&{centro:parche.centro,ancho:Math.min(ancho*.59,parche.radio*25),normal:parche.normal.clone().multiplyScalar(cara?-1:1)}
 const enves=caraHoja&&{...caraHoja,normal:caraHoja.normal.clone().negate()}
 return {grupo,planta,suelo,ancho,r,plaga,vistas:{planta:inicial,suelo:tierra,hoja:caraHoja,enves,foco:plaga?.sitio},
  destruir(){
   grupo.removeFromParent()
   grupo.traverse(o=>{if(o.isInstancedMesh)o.dispose()})
   limpiar(grupo)
  }}
}
