import test from 'node:test'
import assert from 'node:assert/strict'
import {crearCampana} from '../../src/campana/index.js'
import {productos} from '../../src/prologo/pedido.js'
import {envioCata,nota} from '../../src/prologo/envio.js'
import {estadoEnvio,pendientes} from '../../src/proveedor/reparto.js'
import {cajas} from '../../src/proveedor/vereda.js'
import {sobresCata,codigo} from '../../src/vivero/catalogo.js'
import {repartir,abrirCaja} from '../proveedor/repartir.js'

function iniciar(){
 const almacen={dato:null,getItem(){return this.dato},setItem(_,v){this.dato=v}}
 const cargar=()=>crearCampana({almacen})
 const j=cargar()
 assert.ok(j.accion('nueva',{nombre:'Tierra nueva',fuente:'tinta',fisica:true}).ok)
 const guardar=(j,cambios)=>{
  const {id,mundo}=j.leer()
  const m=structuredClone(mundo||{compras:{},prologo:{}})
  Object.assign(m.prologo,cambios)
  assert.ok(j.accion('bitacora',{id,mundo:m}).ok)
 }
 guardar(j,{correo:true,llamada:2})
 return {j,cargar,guardar,comprar:lineas=>assert.ok(j.accion('encargarInsumos',{revision:j.leer().revision,lineas}).ok)}
}
test('El regalo viaja una sola vez, espera sellado en la vereda y se guarda en manos y en el mesón',()=>{
 const {j,cargar,guardar,comprar}=iniciar()
 comprar(productos.slice(0,2))
 comprar(productos.slice(2,3))
 const saldo=j.leer().saldo
 repartir(j)
 const caja=envioCata(j.leer()),{numero}=caja
 const mover=(j,accion)=>j.accion('paqueteCata',{numero,accion}).ok
 const terminar=j=>j.accion('vivero',{orden:{tipo:'regalo'}}).ok
 assert.equal(caja.origen,'Concepción')
 assert.equal(estadoEnvio(j.leer(),caja),'En la vereda')
 assert.equal(cajas(j.leer()).length,3)
 assert.equal(j.accion('devolverEnvio',{numero}).ok,false)
 assert.equal(j.accion('recibirEnvio',{numero,paso:0}).ok,false)
 assert.equal(mover(j,'tomar'),false)
 for(const q of j.leer().envios.filter(q=>!q.cata))abrirCaja(j,q)
 assert.equal(mover(j,'tomar'),false)
 guardar(j,{llamada:3})
 assert.equal(terminar(j),false)
 assert.ok(mover(j,'tomar'))
 assert.equal(mover(j,'tomar'),false)
 assert.equal(mover(j,'apoyar'),false)
 const k=cargar()
 assert.equal(envioCata(k.leer()).ubicacion,'manos')
 assert.equal(cajas(k.leer()).length,0)
 assert.equal(pendientes(k.leer()).length,0)
 guardar(k,{instalado:true})
 assert.ok(mover(k,'apoyar'))
 assert.equal(terminar(k),false)
 guardar(k,{paso:6})
 const l=cargar()
 assert.equal(envioCata(l.leer()).ubicacion,'meson')
 assert.ok(terminar(l))
 assert.equal(terminar(l),false)
 const e=cargar().leer()
 assert.equal(e.saldo,saldo)
 assert.equal(e.envios.filter(q=>q.cata).length,1)
 assert.equal(envioCata(e),undefined)
 assert.deepEqual(e.vivero.lotes,Object.fromEntries(sobresCata.map(f=>[codigo(f.clave,0),f.unidades])))
 assert.equal(nota.join(' '),'Sabes que no soy buena para envolver, pero espero que cada semilla que viene aquí dentro se transforme en una plantita que te ayude a sentir compañía en tu nueva tienda.')
})
test('Un pedido incompleto no dispara la entrega. El resto del kit la incluye al día siguiente',()=>{
 const {j,comprar}=iniciar()
 comprar(productos.slice(0,1))
 repartir(j)
 assert.equal(envioCata(j.leer()),undefined)
 abrirCaja(j,j.leer().envios[0])
 comprar(productos.slice(1,3))
 assert.ok(j.accion('amanecer').ok)
 repartir(j)
 assert.ok(envioCata(j.leer()).suelo)
})
test('Un guardado anterior a la entrega física mantiene la apertura parcial en el mesón',()=>{
 const {j,cargar}=iniciar()
 const mundo={compras:{meson:1,bandeja:1,tierra:1},prologo:{llamada:3,paso:2,avances:.3,instalado:true}}
 assert.ok(j.accion('bitacora',{id:j.leer().id,mundo}).ok)
 const e=cargar().leer()
 assert.equal(envioCata(e).ubicacion,'meson')
 assert.equal(e.mundo.prologo.avances,.3)
 assert.equal(e.vivero.regalo,false)
 assert.equal(pendientes(e).length,0)
})
