import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,PerspectiveCamera} from 'three'
import {crearCampana} from '../../src/campana/index.js'
import {recorte,camaraFoto,vistaSalon} from '../../src/campana/encuadre.js'
import {cabeceras,candidatas} from '../../src/revistas/editoriales.js'
import {exportarRespaldo,validarRespaldo} from '../../src/respaldo.js'
import {semillero} from '../campana/avanzada.js'
import ejemplo from '../../src/campana/ejemplo.json' with {type:'json'}

const jpeg='data:image/jpeg;base64,/9j/AA=='
function partida(){
 const almacen={dato:JSON.stringify(ejemplo.estado),getItem(k){return k==='invernadero.campana.v1'?this.dato:JSON.stringify(ejemplo.planos.hoja)},setItem(_,t){this.dato=t}}
 const cargar=()=>crearCampana({almacen})
 const j=cargar()
 const accion=(accion,id,original)=>j.accion('revista',{accion,id,original})
 const foto=(original,lugar,extra={})=>{
  const p=j.leer().vivero.plantas[lugar]
  return j.accion('fotografiar',{vertical:true,jpeg,original,lugar,id:p?.id,...extra})
 }
 const dias=n=>{for(let i=0;i<n;i++)assert.ok(j.accion('amanecer').ok)}
 return {j,cargar,almacen,accion,foto,dias}
}
test('Solo dos entregas bien evaluadas abren el buzón. Se respetan los plazos y la revista elegida',()=>{
 const {j,cerrar,almacen}=semillero()
 assert.equal(j.leer().prensa,undefined)
 cerrar(0)
 assert.equal(j.leer().prensa.total,1)
 assert.equal(j.leer().prensa.ofertas.length,0)
 j.accion('amanecer');cerrar(1)
 const p=j.leer().prensa
 assert.equal(p.total,2)
 assert.equal(p.ofertas.length,2)
 assert.ok(p.resenas.every(v=>v.estrellas>=4&&v.comentario))
 const id=p.ofertas[0].id
 assert.ok(j.accion('revista',{accion:'elegir',id}).ok)
 for(let i=1;i<=9;i++){
  j.accion('amanecer')
  assert.equal(j.leer().prensa.ofertas.length,Math.min(6,2*(1+Math.floor(i/3))))
 }
 const reabierta=crearCampana({almacen}).leer().prensa
 assert.equal(reabierta.total,2)
 assert.equal(reabierta.activa,id)
 assert.equal(new Set(reabierta.ofertas.map(o=>o.revista)).size,6)
 assert.equal(new Set(cabeceras.map(r=>r.fuente)).size,6)
})
test('Cambio de revista, encuadre, adjunto, reemplazo y cobro se validan en la campaña',()=>{
 const {j,cargar,almacen,accion,foto}=partida()
 const antes=j.leer(),[a,b]=antes.prensa.ofertas
 assert.equal(antes.prensa.total,3)
 assert.equal(foto(4,'sector-2').codigo,'ETAPA')
 assert.ok(accion('elegir',a.id).ok)
 assert.ok(foto(4,'sector-2',{vertical:false}).ok)
 assert.ok(foto(5,'sector-3').ok)
 assert.ok(foto(6,'sector-2',{efecto:2}).ok)
 assert.equal(foto(6,'sector-2').codigo,'FOTO')
 assert.equal(foto(7,'sector-2',{efecto:6}).codigo,'FOTO')
 assert.ok(foto(7,'sector-2').ok)
 assert.deepEqual(candidatas(j.leer(),a).map(f=>f.original),[7,6])
 assert.equal(accion('adjuntar',a.id,5).codigo,'FOTO')
 assert.equal(accion('enviar',a.id,6).codigo,'FOTO')
 assert.ok(accion('adjuntar',a.id,6).ok)
 assert.equal(cargar().leer().prensa.adjunta,6)
 assert.ok(accion('elegir',b.id).ok)
 assert.equal(j.leer().prensa.adjunta,undefined)
 assert.equal(accion('enviar',a.id,6).codigo,'ETAPA')
 assert.ok(accion('elegir',a.id).ok)
 assert.ok(accion('adjuntar',a.id,6).ok)
 assert.ok(accion('adjuntar',a.id,7).ok)
 assert.equal(accion('enviar',a.id,6).codigo,'FOTO')
 assert.equal(j.leer().saldo,antes.saldo)
 assert.ok(accion('enviar',a.id,7).ok)
 assert.equal(accion('enviar',a.id,7).codigo,'ETAPA')
 const despues=cargar().leer()
 assert.equal(despues.saldo,antes.saldo+a.pago)
 assert.equal(despues.ventas,antes.ventas)
 assert.equal(despues.balance.ingresos,antes.balance.ingresos+a.pago)
 assert.equal(despues.balance.egresos,antes.balance.egresos)
 assert.equal(despues.prensa.publicadas[0].original,7)
 assert.deepEqual(candidatas(despues,a).map(f=>f.original),[6])
 const copia=exportarRespaldo(almacen,despues,{teclas:{}})
 assert.equal(validarRespaldo(copia).estado.prensa.publicadas[0].tienda,antes.nombre)
})
test('Las seis editoriales seleccionan especies del vivero, un grupo o el salón. Un pago por edición',()=>{
 const {j,accion,dias,foto,cargar}=partida()
 const antes=j.leer().saldo
 let suma=0,original=100
 for(let i=0;i<3;i++){
  const lista=j.leer().prensa.ofertas
  assert.equal(lista.length,2)
  for(const o of lista){
   assert.ok(accion('elegir',o.id).ok)
   if(o.clave){
    const p=Object.values(j.leer().vivero.plantas).find(p=>p.clave===o.clave)
    assert.ok(foto(++original,p.lugar).ok)
   }else{
    assert.ok(foto(++original,null,{tipo:'escena',salon:false}).ok)
    assert.equal(accion('adjuntar',o.id,original).codigo,'FOTO')
    const d=o.revista==='patio'?{tipo:'escena',salon:true}:{tipo:'conjunto',cantidad:3}
    assert.ok(foto(++original,null,d).ok)
   }
   assert.ok(accion('adjuntar',o.id,original).ok)
   assert.ok(accion('enviar',o.id,original).ok)
   suma+=o.pago
  }
  dias(3)
 }
 const e=cargar().leer()
 assert.equal(e.saldo,antes+suma)
 assert.equal(e.prensa.publicadas.length,6)
 assert.equal(e.prensa.ofertas.length,2)
 assert.notEqual(e.prensa.ofertas[0].clave,'O001')
})
test('El álbum puede rotar y la cuota o una pestaña vieja nunca duplican honorarios',()=>{
 const {j,cargar,almacen,accion,foto}=partida()
 const [a]=j.leer().prensa.ofertas
 accion('elegir',a.id);foto(1,'sector-2');accion('adjuntar',a.id,1)
 const otra=cargar(),antes=j.leer(),guardar=almacen.setItem
 almacen.setItem=()=>{throw new Error('Sin espacio')}
 assert.equal(accion('enviar',a.id,1).codigo,'ESPACIO')
 assert.equal(j.leer(),antes)
 almacen.setItem=guardar
 assert.ok(accion('enviar',a.id,1).ok)
 assert.equal(otra.accion('revista',{accion:'enviar',id:a.id,original:1}).codigo,'REVISION')
 for(let i=2;i<=24;i++)assert.ok(foto(i,null,{tipo:'escena',salon:true}).ok)
 assert.equal(j.leer().album.length,20)
 assert.equal(cargar().leer().prensa.publicadas[0].jpeg,jpeg)
 assert.equal(cargar().leer().saldo,antes.saldo+a.pago)
})
test('El sensor vertical reproduce los cuatro bordes incluso al reservar espacio para controles táctiles',()=>{
 for(const aspecto of [.5,.75,1.6,2.4])for(const h of [recorte(aspecto,true),.41]){
  const cam=new PerspectiveCamera(68,aspecto,.025,115)
  cam.zoom=2.5;cam.updateProjectionMatrix();cam.updateMatrixWorld()
  const retrato=camaraFoto(cam,true,h)
  for(const x of [-1,1])for(const y of [-1,1]){
   const q=new Vector3(x,y,.85).unproject(retrato).project(cam)
   assert.ok(Math.abs(q.x-x*h*.75/aspecto)<1e-9)
   assert.ok(Math.abs(q.y-y*h)<1e-9)
  }
 }
})
test('Casa Patio pide una vista hacia el salón y descarta la vereda, el fondo y el techo',()=>{
 const c=new PerspectiveCamera()
 const mira=(x,z,dx,dy,dz)=>{
  c.position.set(x,1.6,z)
  c.lookAt(x+dx,1.6+dy,z+dz)
  return vistaSalon(c,{x,z})
 }
 assert.equal(mira(1,4,1,0,0),true)
 assert.equal(mira(.3,4,-1,0,0),false)
 assert.equal(mira(-1,4,1,0,0),false)
 assert.equal(mira(8,4,1,0,0),false)
 assert.equal(mira(3,4,.1,1,0),false)
})
