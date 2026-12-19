import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import casos from '../../prompts/casos.json' with {type:'json'}
import {crearEstudio,manifiesto,fichas} from '../../src/estudio/index.js'
import {perfil,porSku,equivalencias} from '../../src/estudio/manifiesto.js'
import {clips,secuencia,dedos} from '../../src/estudio/gestos.js'
import {mano20} from '../../src/qx/manos.js'
import {readFileSync} from 'node:fs'
const arte=crearEstudio({THREE:T})
const leer=n=>JSON.parse(readFileSync('assets/estudio/'+n+'.json'))
const planta=e=>({sku:'planta.'+e.id,id:'SH7',semillaVisual:74129,contexto:'estudio',pose:6.27})
const pos=a=>a.raiz.getObjectByName('Tejido').geometry.attributes.position.array

test('Cobertura de registros, códigos comerciales y capturas',()=>{
 let fotos=leer('fotos'),m=leer('medidas')
 assert.equal(new Set(manifiesto.map(o=>o.sku)).size,manifiesto.length)
 for(let o of manifiesto){
  for(let k of ['variante','autoria','referencias','medidas','material','estados','agarre','anclajes','animaciones','presupuestoTriangulos','lod','revision','pendiente'])assert.ok(o[k],o.sku+' '+k)
  if(o.revision==='sin modelo'){assert.ok(o.sku.startsWith('futura.'));continue}
  assert.ok(fotos[o.sku]?.startsWith('data:image/webp;base64,'),o.sku)
  assert.ok(m[o.sku].triangulos>0&&m[o.sku].triangulos<=o.presupuestoTriangulos,o.sku)
 }
 for(let [a,b] of Object.entries(equivalencias))assert.equal(porSku.get(a).sku,b)
 for(let k of [casos.visual.sku,casos.maceta,casos.ejemplos[0].payload.renglones[0].sku])assert.ok(porSku.has(k))
 assert.equal(fichas.length,7);assert.equal(manifiesto.filter(o=>o.familia==='Sobres').length,14)
 for(let e of fichas){
  const s='planta.'+e.id
  assert.equal(leer('vueltas')[s].flat().length,54)
  assert.equal(leer('sanidad')[s].flat().length,27)
 }
})
test('Volumen interior por sección útil y fondo opaco desde ambos lados',async()=>{
 for(let o of manifiesto.filter(x=>x.familia==='Maceteros'&&!['juego','trenza','plato'].includes(x.tipo))){
  let {k,n,interior,prof}=perfil(o.tipo,o.ml)
  const ml=1e6*n*Math.sin(2*Math.PI/n)/2*interior**2*prof*(1+k+k*k)/3
  assert.ok(Math.abs(ml-o.ml)<.01,o.sku)
  let a=await arte.instanciar({sku:o.sku,plato:false})
  a.raiz.updateMatrixWorld()
  let r=new T.Raycaster(new T.Vector3(0,-.25,0),new T.Vector3(0,1,0))
  assert.ok(r.intersectObject(a.raiz,true).length>0,o.sku+' abierto por debajo')
  const desdeBoca=new T.Raycaster(new T.Vector3(0,prof+.12,0),new T.Vector3(0,-1,0))
  assert.ok(desdeBoca.intersectObject(a.raiz,true).length>0,o.sku+' abierto por dentro')
  r.ray.origin.x=interior*.27;assert.ok(r.intersectObject(a.raiz,true).length>0,o.sku+" sin fondo")
  a.destruir()
 }
})
test('Una planta restaurada mantiene los vértices, las marcas y el ID',async()=>{
 let a=await arte.instanciar(casos.visual)
 const raiz=a.raiz
 const f={...casos.visual,sintomas:[{tipo:'oidio',organo:'h0',semilla:19,severidad01:.7}],organos:[{id:'h0',torsion:.54}]}
 a.actualizar(f)
 let copia=pos(a).slice(),nudos=structuredClone(a.raiz.userData.organos)
 a.actualizar({...f,maceta:casos.maceta,lod:2})
 assert.deepEqual(a.raiz.userData.organos.h0.foco,nudos.h0.foco)
 assert.equal(a.raiz,raiz)
 assert.equal(a.raiz.name,f.id)
 a.actualizar({...f,maceta:'macetero.basalto.1000ml'})
 assert.deepEqual(pos(a),copia)
 assert.deepEqual(a.raiz.userData.organos['oidio.h0'],nudos['oidio.h0'])
 let b=await arte.instanciar(JSON.parse(JSON.stringify(f)))
 assert.deepEqual(pos(b),copia)
 let c=await arte.instanciar({...f,semillaVisual:2345})
 assert.notDeepEqual(pos(c),copia)
 a.destruir();b.destruir();c.destruir()
})
for(let e of fichas)test(e.nombre+' · continuidad y recuperación en nueve muestras',async()=>{
 let a=await arte.instanciar(planta(e))
 const original=a.raiz
 for(let k of [3,4,5,6,7]){
  a.actualizar({pose:k-.00001})
  const antes=a.raiz.userData.organos.h0
  a.actualizar({pose:k+.00001})
  const despues=a.raiz.userData.organos.h0
  assert.ok(antes&&despues)
  assert.equal(antes.torsion,despues.torsion)
  assert.ok(Math.abs(antes.longitud-despues.longitud)<.00002)
  assert.equal(original,a.raiz)
 }
 for(let tipo of casos.sintomas){
  for(let [severidad01,activo] of [[.21,true],[.94,true],[.8,false]]){
   const s={tipo,organo:tipo==='hipoxia'?'raiz':'h0',semilla:17,severidad01,activo}
   a.actualizar({corte:tipo==='hipoxia',sintomas:[s]})
   assert.ok(a.medir().medidas.every(Number.isFinite))
   assert.equal(!!a.raiz.getObjectByName('Organismos'),activo&&['pulgon','acaros'].includes(tipo))
  }
 }
 a.actualizar({sintomas:[],corte:true,contexto:'tienda'})
 assert.equal(a.raiz.userData.organos.raiz,undefined)
 assert.equal(a.raiz.getObjectByName('Organismos'),undefined)
 a.actualizar({corte:true,contexto:'libro'})
 assert.ok(a.raiz.userData.organos.raiz)
 let material=0,geo=0
 a.raiz.getObjectByName('Tejido').geometry.addEventListener('dispose',()=>geo++)
 a.raiz.getObjectByName('Tejido').material.addEventListener('dispose',()=>material++)
 a.destruir();a.destruir();a.actualizar({pose:7})
 assert.deepEqual([geo,material,a.raiz.children.length],[1,1,0])
})
test('Pinza · medir las dos yemas sobre el guante subdividido de T1',()=>{
 for(let s of [.86,1,1.14]){
  const mano=mano20({detalle:1})
  for(let e of fichas){
   mano.update(dedos(clips.find(c=>c.id==='pellizcar'),s,0,e.mm[0]/20))
   const pos=mano.root.getObjectByName('Guante continuo').geometry.attributes.position
   for(let [j,sign] of [[1536,1],[2333,-1]]){
    let p=new T.Vector3().fromBufferAttribute(pos,j).multiplyScalar(s*1000)
    const error=p.distanceTo(new T.Vector3(sign*e.mm[0]*.5,0,0))
    assert.ok(error<.2,e.id+' · '+error+' mm')
   }
  }
 }
})
test('Cancelación, pausa, rechazo y contacto único por gesto a 30 y 120 Hz',async()=>{
 for(let c of clips)for(let fps of [30,120]){
  let n=0,ok=true
  const ejecutar=()=>secuencia(c,{async confirmar(cmd){assert.equal(cmd.opId,'x');n++;return {ok}}},{opId:'x'})
  let a=ejecutar();a.avanzar(.8);a.cancelar();a.avanzar(4)
  assert.equal(n,0)
  a=ejecutar();a.avanzar(1.4)
  for(let j=0;j<200;j++)a.avanzar(1/fps)
  await a.cerrar()
  a.pausar(true);assert.equal(a.estado.flujo,false);a.pausar(false)
  if(c.salida==='flujo'){assert.ok(a.estado.flujo);a.cancelar();assert.ok(!a.estado.flujo)}
  for(let j=0;j<fps*4;j++)a.avanzar(1/fps)
  assert.equal(n,c.tipo?1:0)
  ok=false;a=ejecutar();a.avanzar(3);await a.cerrar()
  if(c.tipo)assert.ok(a.estado.cancelado)
  assert.equal(a.estado.flujo,false)
 }
})

test('Zonas y nombres de fase emitidos por C',async()=>{
 let a=await arte.instanciar(casos.visual)
 a.actualizar({fase:'radícula',contexto:'libro',corte:true,progreso01:.7})
 assert.ok(a.raiz.userData.organos.raiz)
 a.actualizar({fase:'cepellón',progreso01:1,sintomas:[{organo:'brote',tipo:'pulgon',severidad01:.66,semilla:1}]})
 assert.ok(a.raiz.getObjectByName('Organismos'))
 a.actualizar({fase:'lista_cosecha',progreso01:1,cicatrices:[{organo:'h0',tipo:'pulgon',severidad01:.66,semilla:1}]})
 assert.equal(a.raiz.userData.organos['pulgon.h0'].activo,false)
 assert.equal(a.raiz.getObjectByName('Organismos'),undefined)
 a.destruir()
})
test('Cambiar de variante durante una carga no instala el resultado obsoleto',async()=>{
 const a=await arte.instanciar({sku:casos.maceta})
 const p=a.actualizar({apilar:true})
 await a.actualizar({apilar:false})
 await p
 assert.ok(!a.ficha.apilar)
 const t=a.actualizar({apilar:true});a.destruir();await t
 assert.equal(a.raiz.children.length,0)
})
test('Hoja de combinaciones y contactos',()=>{
 let {plantas,gestos}=leer('combinaciones')
 assert.equal(Object.values(plantas).flat().length,119)
 for(let c of clips)assert.equal(gestos[c.id].length,6)
 for(let x of Object.values(plantas))assert.equal(x.length,fichas.length)
})

test('Pinza desde la palma · separación entre guante y borde en 81 poses por talla',async()=>{
 const {montarClip}=await import('../../src/estudio/gestos.js')
 for(const tamano of [.86,1,1.14]){
  const a=await montarClip(clips.find(c=>c.id==='pellizcar'),tamano)
  try{
   const pt=new T.Vector3(),piel=a.mano[1].root.getObjectByName('Guante continuo')
   const pos=piel.geometry.getAttribute('position')
   let minimo=Infinity
   for(let j=0;j<=80;j++){
    await a.mostrar(j/80)
    a.raiz.updateMatrixWorld(true)
    for(let k=0;k<pos.count;k++){
     pt.fromBufferAttribute(pos,k).applyMatrix4(piel.matrixWorld)
     if(Math.max(Math.abs(pt.x),Math.abs(pt.z))<=.045)minimo=Math.min(minimo,pt.y)
    }
   }
   assert.ok(minimo>.095&&minimo<.14,'mínimo en m '+minimo)
  }finally{a.destruir()}
 }
})
test('Extracción y replantación conservan la hoja y cambian únicamente el soporte',async()=>{
 const a=await arte.instanciar({...planta(fichas[3]),maceta:casos.maceta})
 const nudo=a.raiz.userData.organos.h0
 for(const cepellon of [true,false]){
  a.actualizar({cepellon})
  assert.equal(!!a.raiz.getObjectByName('Recipiente'),!cepellon)
  assert.equal(!!a.raiz.getObjectByName('Pan de tierra'),cepellon)
  assert.deepEqual(a.raiz.userData.organos.h0,nudo)
 }
 a.destruir()
})
test('El manifiesto publicado corresponde a los modelos, los clips y sus mediciones',()=>{
 const {filas,clips:archivo}=leer('Manifiesto_02B')
 const medidas=leer('medidas')
 assert.deepEqual(archivo,clips)
 assert.equal(filas.length,manifiesto.length)
 for(const [i,o] of manifiesto.entries()){
  assert.equal(filas[i].sku,o.sku)
  assert.deepEqual(filas[i].medicion,medidas[o.sku]??null)
  assert.equal(!!filas[i].visor,o.revision!=='sin modelo')
 }
})
