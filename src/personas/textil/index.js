// Guía de integración, referencias y ensayos en estudios/telas/README.md
import {Group,Matrix4,Vector3} from 'three'
import {patrones,tejidos} from './catalogo.js'
import {cuerpo,falda} from './patrones.js'
import {confeccionar} from './confeccion.js'
import {crearPano} from './dinamica.js'
import {apoyoFalda} from './apoyo.js'
import {superficie,superficieCosida} from './malla.js'
import {tejer} from './tejido.js'
export {patrones,tejidos,referencias} from './catalogo.js'
export {desdeManiqui,lectorVivero} from './adaptadores.js'
export {crearPano} from './dinamica.js'

const validar=(v,min,max,nombre)=>{
 if(!Number.isFinite(v)||v<min||v>max)throw new RangeError(nombre)
 return v
}

function construir(id,b,mat,tela,mundo){
 if(id!=='falda'){
  const red=confeccionar(id,b,mundo)
  const pano=crearPano({red,base:red.meta,libertad:red.libertad,tejido:tela})
  const {obj,actualizar}=superficieCosida(red,mat,patrones[id].nombre)
  return {obj,pano,mover(c,dt,gravedad,suelo,inversa){
   red.medir(c)
   if(dt===null)pano.recolocar(red.meta)
   else pano.paso(dt,red.meta,{gravedad,suelo})
   actualizar(pano.posiciones,inversa)
  }}
 }
 const n=40,m=16,total=n*(m+1)
 const meta=new Float64Array(3*total),libertad=new Float64Array(total)
 const apoyo=apoyoFalda(n,m),escala=mundo.getMaxScaleOnAxis()
 const tmp=new Vector3(),capsulas=[]
 for(const i of [0,1]){
  for(const [inicio,fin,radio] of [['cadera','rodilla',b.med.muslo],['rodilla','tobillo',b.med.muslo*.73]]){
   capsulas.push({a:new Vector3(),b:new Vector3(),i,inicio,fin,radio:radio*escala})
  }
 }
 function medir(c,primera=false){
  for(const q of capsulas){
   q.a.copy(c.lados[q.i][q.inicio]).applyMatrix4(mundo)
   q.b.copy(c.lados[q.i][q.fin]).applyMatrix4(mundo)
  }
  for(let j=0;j<=m;j++){
   const fila=falda(c,j/m)
   for(let i=0;i<n;i++){
    const k=j*n+i
    fila(tmp,i/n).applyMatrix4(mundo).toArray(meta,k*3)
    if(primera)libertad[k]=(j<2?0:.009+.22*(j/m)**2)*c.k*escala
   }
  }
  apoyo.actualizar(c,meta,mundo,capsulas)
 }
 medir(b,true)
 const pano=crearPano({columnas:n,filas:m+1,base:meta,libertad,tejido:tela})
 const {obj,actualizar}=superficie({n,m,nombre:'Falda'},mat)
 return {obj,pano,mover(c,dt,gravedad,suelo,inversa){
  medir(c)
  if(dt===null)pano.recolocar(meta)
  else pano.paso(dt,meta,{gravedad,suelo,cuerpos:capsulas,planos:apoyo.planos})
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
 const grupo=new Group(),inversa=new Matrix4()
 grupo.name='Textil · '+molde.nombre
 raiz.updateWorldMatrix(true,false)
 const mundo=raiz.matrixWorld
 let parametros={gramaje:base.gramaje,rigidez:1,gravedad:9.81,tension:1,compresion:.7,corte:1,amortiguacion:1,holgura:2},tela,retirada=false
 let parte
 function ajustar(valores){
  if(valores.tejido!==undefined&&valores.tejido!==tipo)throw new RangeError('Recrear para cambiar el tejido')
  const p={...parametros,...valores}
  if(p.suelo!==undefined&&!Number.isFinite(p.suelo)&&p.suelo!==-Infinity)throw new RangeError('suelo')
  validar(p.gramaje,30,1200,'gramaje')
  validar(p.rigidez,.1,5,'rigidez')
  validar(p.gravedad,0,30,'gravedad')
  for(const k of ['tension','compresion','corte','amortiguacion'])validar(p[k],.1,5,k)
  validar(p.holgura,0,12,'holgura')
  parametros=p
  tela={...base,gramaje:p.gramaje,flexion:base.flexion/p.rigidez,
   holgura:p.holgura,tension:p.tension,compresion:p.compresion,sesgo:base.sesgo/p.corte,perdida:base.perdida*p.amortiguacion}
  parte?.pano.calibrar(tela)
 }
 ajustar(opciones)
 const material=tejer(id,tipo,tela)
 parte=construir(id,b,material,tela,mundo)
 grupo.add(parte.obj)
 raiz.add(grupo)
 function aplicar(dt,p){
  if(retirada)throw new Error('Prenda retirada')
  raiz.updateWorldMatrix(true,false)
  inversa.copy(mundo).invert()
  const c=cuerpo(p.lados,medidas)
  parte.mover(c,dt,parametros.gravedad,parametros.suelo??0,inversa)
 }
 aplicar(null,pose)
 return {grupo,id,tejido:tipo,ajustar,
  get masaKg(){return parte.pano.masaKg},
  get nodos(){return parte.pano.posiciones.length/3},
  paso(dt,p){aplicar(dt,p)},
  recolocar(p){aplicar(null,p)},
  retirar(){
   if(retirada)return
   retirada=true;grupo.removeFromParent()
   parte.obj.geometry.dispose()
   material.map.dispose();material.bumpMap.dispose();material.dispose()
  }}
}
