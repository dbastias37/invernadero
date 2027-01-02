// Guía de integración, referencias y ensayos en estudios/telas/README.md
import {Group,Matrix4,Vector3} from 'three'
import {patrones,tejidos} from './catalogo.js'
import {cuerpo,paneles} from './patrones.js'
import {crearPano} from './dinamica.js'
import {apoyoFalda} from './apoyo.js'
import {superficie} from './malla.js'
import {tejer} from './tejido.js'
export {patrones,tejidos,referencias} from './catalogo.js'
export {desdeManiqui,lectorVivero} from './adaptadores.js'
export {crearPano} from './dinamica.js'

const validar=(v,min,max,nombre)=>{
 if(!Number.isFinite(v)||v<min||v>max)throw new RangeError(nombre)
 return v
}

function construir(panel,b,mat,tela,mundo){
 const {n,m,abierto}=panel,columnas=abierto?n+1:n,total=columnas*(m+1)
 const meta=new Float64Array(3*total),libertad=new Float64Array(total)
 const apoyo=panel.contacto==='piernas'?apoyoFalda(n,m):null
 const escala=mundo.getMaxScaleOnAxis()
 const tmp=new Vector3(),capsulas=[]
 function tramo(i,inicio,fin,radio){
  capsulas.push({a:new Vector3(),b:new Vector3(),i,inicio,fin,radio:radio*escala})
 }
 for(const i of [0,1]){
  if(panel.contacto==='brazo'&&i===panel.i){
   tramo(i,'hombro','codo',b.med.brazo);tramo(i,'codo','muneca',b.med.brazo*.76)
  }
  if(panel.contacto==='piernas'||(panel.contacto==='pierna'&&i===panel.i)){
   tramo(i,'cadera','rodilla',b.med.muslo);tramo(i,'rodilla','tobillo',b.med.muslo*.73)
  }
 }
 function medir(c,primera=false){
  for(const q of capsulas){
   q.a.copy(c.lados[q.i][q.inicio]).applyMatrix4(mundo)
   q.b.copy(c.lados[q.i][q.fin]).applyMatrix4(mundo)
  }
  for(let j=0;j<=m;j++){
   const fila=panel.fila(c,j/m)
   for(let i=0;i<columnas;i++){
    const k=j*columnas+i
    fila(tmp,i/n).applyMatrix4(mundo).toArray(meta,k*3)
    if(primera)libertad[k]=panel.libre(j/m,i/n)*c.k*escala
   }
  }
  apoyo?.actualizar(c,meta,mundo,capsulas)
 }
 medir(b,true)
 const pano=crearPano({columnas,filas:m+1,cerrado:!abierto,base:meta,libertad,tejido:tela})
 const {obj,actualizar}=superficie(panel,mat)
 return {obj,pano,mover(c,dt,gravedad,suelo,inversa){
  medir(c)
  if(dt===null)pano.recolocar(meta)
  else pano.paso(dt,meta,{gravedad,suelo,cuerpos:capsulas,planos:apoyo?.planos})
  actualizar(pano.posiciones,inversa)
 }}
}

// pose.lados son puntos locales a raiz en metros. La física se resuelve en
// mundo para que un giro o una frenada de la raíz también muevan la tela.
export function crearPrenda(raiz,id,pose,opciones={}){
 if(!Object.hasOwn(patrones,id))throw new RangeError('Molde desconocido')
 const molde=patrones[id],tipo=opciones.tejido??molde.tejido
 if(!Object.hasOwn(tejidos,tipo))throw new RangeError('Tejido desconocido')
 const base=tejidos[tipo],medidas={...pose.medidas}
 const b=cuerpo(pose.lados,medidas)
 const grupo=new Group(),materiales=new Map(),inversa=new Matrix4()
 grupo.name='Textil · '+molde.nombre
 raiz.updateWorldMatrix(true,false)
 const mundo=raiz.matrixWorld
 let parametros={gramaje:base.gramaje,rigidez:1,gravedad:9.81},tela,retirada=false
 const partes=[]
 function ajustar(valores){
  if(valores.tejido!==undefined&&valores.tejido!==tipo)throw new RangeError('Recrear para cambiar el tejido')
  const p={...parametros,...valores}
  if(p.suelo!==undefined&&!Number.isFinite(p.suelo)&&p.suelo!==-Infinity)throw new RangeError('suelo')
  validar(p.gramaje,30,1200,'gramaje')
  validar(p.rigidez,.1,5,'rigidez')
  validar(p.gravedad,0,30,'gravedad')
  parametros=p
  tela={...base,gramaje:p.gramaje,flexion:base.flexion/p.rigidez}
  for(const {pano} of partes)pano.calibrar(tela)
 }
 ajustar(opciones)
 for(const panel of paneles(id)){
  const clave=!!panel.manga
  if(!materiales.has(clave))materiales.set(clave,tejer(id,tipo,tela,clave))
  const parte=construir(panel,b,materiales.get(clave),tela,mundo)
  partes.push(parte);grupo.add(parte.obj)
 }
 raiz.add(grupo)
 function aplicar(dt,p){
  if(retirada)throw new Error('Prenda retirada')
  raiz.updateWorldMatrix(true,false)
  inversa.copy(mundo).invert()
  const c=cuerpo(p.lados,medidas)
  for(const parte of partes)parte.mover(c,dt,parametros.gravedad,parametros.suelo??0,inversa)
 }
 aplicar(null,pose)
 return {grupo,id,tejido:tipo,ajustar,
  get masaKg(){return partes.reduce((s,p)=>s+p.pano.masaKg,0)},
  get nodos(){return partes.reduce((s,p)=>s+p.pano.posiciones.length/3,0)},
  paso(dt,p){aplicar(dt,p)},
  recolocar(p){aplicar(null,p)},
  retirar(){
   if(retirada)return
   retirada=true;grupo.removeFromParent()
   for(const {obj} of partes)obj.geometry.dispose()
   for(const mat of materiales.values()){mat.map.dispose();mat.bumpMap.dispose();mat.dispose()}
   materiales.clear()
  }}
}
