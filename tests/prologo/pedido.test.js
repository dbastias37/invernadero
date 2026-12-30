import {repartir,abrirCaja} from '../proveedor/repartir.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {crearCampana} from '../../src/campana/index.js'
import {agenda,cotizar} from '../../src/prologo/promociones.js'
import {pagar,presupuesto,productos,semillas,listo} from '../../src/prologo/pedido.js'

function abrir(ctx){
 const r=ctx.viveroAccion({tipo:'tiempo',segundos:180})
 assert.ok(r.ok,r.mensaje)
 repartir(ctx.juego)
 for(const q of ctx.juego.leer().envios.filter(q=>!q.recibido&&!q.cata).sort((a,b)=>a.llega-b.llega)){
  for(let paso=0;paso<4;paso++){
   const r=ctx.juego.accion('recibirEnvio',{numero:q.numero,paso})
   assert.ok(r.ok,r.mensaje)
  }
 }
 Object.assign(ctx.datos.compras,ctx.juego.leer().mundo.compras)
}
function local(){
 const almacen={dato:null,getItem(){return this.dato},setItem(_,v){this.dato=v}}
 const juego=crearCampana({almacen})
 assert.equal(juego.accion('nueva',{nombre:'Patio de prueba',fuente:'tinta',fisica:true}).ok,true)
 const id=juego.leer().id
 const datos={prologo:{},compras:{}}
 return {juego,datos,abrir:()=>crearCampana({almacen}).leer(),
  guardar(){assert.equal(juego.accion('bitacora',{id,mundo:datos}).ok,true)},
  comprar(sku,precio,cantidad=1){
   const r=juego.accion('equipo',{id,mundo:datos,sku,precio,cantidad})
   if(r.ok)datos.compras[sku]=juego.leer().mundo.compras[sku]
   return r
  },
  viveroAccion:orden=>juego.accion('vivero',{orden,lugares:[]})}
}

test('Casa&Jardín · el trío del prólogo deja una entrega única y el saldo correcto',()=>{
 const ctx=local(),carro=productos.slice(0,3)
 assert.deepEqual(presupuesto({},carro),{costo:181480,reserva:0})
 assert.equal(pagar(ctx,carro),'')
 assert.equal(carro.length,0)
 assert.ok(!listo(ctx.abrir().mundo.compras))
 abrir(ctx)
 const s=ctx.abrir()
 assert.equal(s.saldo,12000000-181480)
 assert.equal(s.vivero.sustrato,10000)
 assert.equal(s.envios[0].items.length,3)
 assert.ok(listo(s.mundo.compras))
 assert.notEqual(pagar(ctx,[productos[0]]),'')
 assert.equal(ctx.abrir().saldo,s.saldo)
 assert.equal(pagar(ctx,[productos[2]]),'')
 assert.equal(ctx.abrir().saldo,s.saldo-9990)
 assert.equal(ctx.abrir().vivero.sustrato,10000)
 assert.ok(ctx.juego.accion('amanecer').ok)
 abrir(ctx)
 assert.equal(ctx.abrir().vivero.sustrato,20000)
})

test('Casa&Jardín · se puede corregir una cesta y encargar de nuevo antes del primer reparto',()=>{
 const ctx=local(),carro=productos.slice(0,3)
 assert.equal(pagar(ctx,carro),'')
 const primero=ctx.abrir()
 const sobre=semillas(primero,'lechuga').find(q=>q.clave==='F001')
 carro.push(...Array(9).fill(sobre))
 assert.ok(pagar(ctx,carro))
 assert.equal(carro.length,9)
 assert.equal(ctx.abrir().saldo,primero.saldo)
 assert.deepEqual(ctx.abrir().envios,primero.envios)
 carro.pop()
 assert.equal(pagar(ctx,carro),'')
 assert.equal(carro.length,0)
 carro.push(sobre)
 assert.equal(pagar(ctx,carro),'')
 const final=ctx.abrir()
 assert.deepEqual(final.envios.map(q=>q.items.length),[3,8,1])
 const ofertas=agenda(primero)
 assert.equal(final.saldo,primero.saldo-cotizar(Array(8).fill(sobre),ofertas).total-cotizar([sobre],ofertas).total)
})

test('Los sobres respetan la progresión del álbum y la entrega de Cata no se duplica',()=>{
 const ctx=local()
 assert.equal(semillas(ctx.juego.leer()).length,303)
 const estado=ctx.juego.leer()
 const sobre=semillas(estado,'lechuga').find(q=>q.clave==='F001')
 for(const texto of ['Laitue à couper','リーフレタス','りーふれたす']){
  assert.deepEqual(semillas(estado,texto).find(q=>q.clave==='F001'),sobre)
 }
 assert.equal(sobre.bloqueada,false)
 const bloqueada=semillas(ctx.juego.leer()).find(q=>q.bloqueada)
 assert.notEqual(pagar(ctx,[bloqueada]),'')
 assert.equal(ctx.juego.leer().saldo,12000000)
 assert.equal(ctx.viveroAccion({tipo:'regalo'}).ok,true)
 const recibido=ctx.abrir().vivero.lotes
 assert.equal(Object.keys(recibido).length,6)
 assert.equal(ctx.viveroAccion({tipo:'regalo'}).ok,false)
 assert.deepEqual(ctx.abrir().vivero.lotes,recibido)
 // La oferta del día depende del identificador de campaña. El precio mostrado
 // en la tienda puede incluir un descuento incluso para un único sobre.
 const precio=cotizar([sobre],agenda(ctx.juego.leer())).total
 assert.equal(pagar(ctx,[sobre],precio),'')
 assert.equal(ctx.abrir().vivero.lotes[sobre.id],recibido[sobre.id])
 abrir(ctx)
 assert.equal(ctx.abrir().vivero.lotes[sobre.id],recibido[sobre.id]*2)
 assert.equal(ctx.abrir().saldo,12000000-precio)
})

test('El pedido de cajón y decoración conserva cada comprobante, sin volver a cobrar el kit',()=>{
 const ctx=local()
 const compra=productos.filter(p=>['kit','cuadro','adorno'].includes(p.id))
 assert.equal(pagar(ctx,compra),'')
 assert.deepEqual(ctx.abrir().mundo.compras,{})
 abrir(ctx)
 const s=ctx.abrir()
 assert.deepEqual(s.mundo.compras,{kit:1,cuadro:1,adorno:1})
 assert.equal(s.saldo,12000000-125220-8990-5490)
 assert.notEqual(pagar(ctx,[productos[3]]),'')
 assert.equal(ctx.abrir().saldo,s.saldo)
})

test('Sacos · entrega, uso ilimitado y efectos persistentes en el suelo',()=>{
 const ctx=local(),lugar='patio'
 const manual=(tipo,d={})=>ctx.juego.accion('vivero',{orden:{tipo,manual:true,lugar,...d},lugares:[lugar]})
 const ids=['coco','urea','vermiculita']
 assert.equal(pagar(ctx,productos.filter(p=>p.id==='tierra'||ids.includes(p.id))),'')
 ctx.viveroAccion({tipo:'tiempo',segundos:180})
 repartir(ctx.juego)
 abrirCaja(ctx.juego,ctx.juego.leer().envios[0])
 assert.ok(manual('abrirSaco').ok)
 assert.ok(manual('verterTierra',{ml:35000}).ok)
 assert.equal(ctx.abrir().vivero.medio.suelos.patio.ml,35000)
 assert.ok(manual('alisar').ok)
 assert.equal(manual('enmendar',{material:'urea'}).ok,false)
 abrir(ctx)
 for(const material of ids){
  const r=manual('enmendar',{material})
  assert.ok(r.ok,r.mensaje)
 }
 const suelo=ctx.abrir().vivero.medio.suelos.patio.fertilidad
 assert.equal(suelo.aire,100)
 assert.equal(suelo.N,73)
 assert.equal(suelo.vermiculita,true)
 assert.equal(manual('enmendar',{material:'vermiculita'}).ok,false)
})
