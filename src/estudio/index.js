import * as T from 'three'
import {manifiesto,porSku,perfil} from './manifiesto.js'
import {fichas,edad} from './fichas.js'
import {planta} from './botanica.js'
import {grupo,recipiente,tierra,soldar} from './taller.js'
import {objeto} from './objetos.js'
import {limpiar,medir,v} from './malla.js'
export {manifiesto,fichas,medir}

function sembrar(g,o,f){
 const e=fichas.find(e=>e.id===o.especie),t=edad(f)
 const maceta=porSku.get(f.maceta)
 const corte=f.corte&&['libro','estudio'].includes(f.contexto)
 if(maceta?.familia==="Maceteros"&&!f.cepellon&&!f.aislarOrgano&&!f.variante?.solo&&!corte&&maceta.tipo!=='juego'&&maceta.tipo!=='plato'){
  const {h}=perfil(maceta.tipo,maceta.ml)
  let base=grupo(g,0,-h+.009-(maceta.tipo==='basalto'?.005:0),0,'Recipiente')
  recipiente(base,maceta,{lleno:true,humedad01:f.humedad01,lod:f.lod})
  if(maceta.tipo==='trenza'){
   const interno=porSku.get('macetero.greda.'+(maceta.ml===1000?350:maceta.ml===3000?1000:3000)+'ml')
   let a=perfil('greda',interno.ml)
   recipiente(grupo(base,0,h-a.h),interno,{lleno:true,lod:f.lod})
  }
  soldar(base)
 }
 if(f.cepellon&&!corte)objeto(grupo(g,0,-.046,0,'Pan de tierra'),porSku.get('cepellon.50ml'),f)
 return planta(g,e,{...f,pose:t})
}

export function crearEstudio({THREE=T}={}){
 async function instanciar(inicial){
  const {columnas,filas}=inicial
  const sku=inicial.sku==='kit.cajon'&&columnas&&filas?'kit.cajon.'+Math.min(columnas,filas)+'x'+Math.max(columnas,filas):inicial.sku
  const o=porSku.get(sku)
  if(!o||o.revision==='sin modelo')throw new RangeError('SKU sin modelo · '+inicial.sku)
  const raiz=new THREE.Group()
  raiz.name=inicial.id??o.sku
  const fijo={sku:inicial.sku,id:raiz.name,semillaVisual:inicial.semillaVisual??74129}
  raiz.userData={...fijo,anclajes:structuredClone(o.anclajes)}
  const bio=['Botánica','Semillas'].includes(o.familia)
  let firma,pendiente,revision=0,reloj=0,fin=false,actual,estado
  function mover(delta){
   reloj+=Math.max(0,delta||0)
   if(actual?.activos)actual.activos.position.x=.00015*Math.sin(reloj*6)
  }
  function actualizar(ficha={},delta=0){
   if(fin)return
   const f={...inicial,...ficha,...fijo,lod:Math.max(0,Math.min(2,Math.round(Number(ficha.lod??inicial.lod)||0)))}
   if(o.familia==='Semillas')Object.assign(f,{pose:f.abertura??0,suelta:true})
   const nuevo=JSON.stringify(f)
   if(firma===nuevo){
    if(pendiente){revision++;pendiente=null}
    mover(delta);return
   }
   if(pendiente?.firma===nuevo)return pendiente.promesa
   const r=++revision,temp=new THREE.Group()
   function instalar(datos){
    if(fin||r!==revision){limpiar(temp);return}
    pendiente=null;limpiar(raiz);raiz.add(temp)
    firma=nuevo;estado=f;actual=datos
    raiz.userData.organos=datos?.organos??{}
    mover(delta)
   }
   if(bio)return instalar(sembrar(temp,o,f))
   const promesa=objeto(temp,o,f).then(()=>instalar()).catch(e=>{
    if(r===revision)pendiente=null
    limpiar(temp);throw e
   })
   pendiente={firma:nuevo,promesa}
   return promesa
  }
  await actualizar()
  return {raiz,actualizar,medir:()=>medir(raiz),get ficha(){return structuredClone(estado)},
   destruir(){if(!fin){fin=true;revision++;raiz.removeFromParent();limpiar(raiz);actual=null}}
  }
 }
 return {instanciar,manifiesto,fichas}
}
