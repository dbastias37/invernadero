import test from 'node:test'
import assert from 'node:assert/strict'
import {semillero} from '../campana/avanzada.js'
import {niveles,desbloqueada} from '../../src/album/progreso.js'
import {etapas} from '../../src/barrio/jornada.js'
import {fichaMercado} from '../../src/ventas/fichas.js'
import {grupo,paso} from '../../src/misiones/lista.js'
import {agenda,incluye} from '../../src/prologo/promociones.js'
import {semillas} from '../../src/prologo/pedido.js'
import {sinLeer,prepararNota,leerNota} from '../../src/prologo/administracion.js'

function local(nivel=1){
 const {j}=semillero(),e=structuredClone(j.leer())
 e.mercado.xp=etapas[nivel-1].xp
 for(const n of niveles.slice(0,nivel-1).flat())e.pegatinas[n.clave]=1
 e.mundo.prologo.correo=true
 const datos=e.mundo,p=datos.prologo
 const nota=(cesta=[],grupos=[])=>prepararNota(e,datos,grupos,cesta)
 return {j,e,datos,p,nota}
}
test('Cata conserva la tarea y su ayuda, sin generar avisos entre pasos ni al recargar',()=>{
 const {e,p,datos,nota}=local()
 const grupos=[grupo('lista','Terminada',[paso('Hecho',true)]),
  grupo('riego','Cuida tus plantas',[paso('Riega la lavanda',false,'Llena la regadera'),paso('Examina el tomate')])]
 const antes=structuredClone(grupos),n=nota([],grupos)
 assert.equal(n.tareas.length,1)
 assert.equal(n.tareas[0].texto,'Riega la lavanda')
 assert.equal(n.tareas[0].ayuda,'Llena la regadera')
 assert.deepEqual(grupos,antes)
 assert.ok(sinLeer(e,p))
 leerNota(p,n);leerNota(p,n)
 assert.equal(p.notasCata.length,1)
 assert.ok(!sinLeer(e,JSON.parse(JSON.stringify(datos)).prologo))
 assert.ok(sinLeer(e,{correo:true}))
 assert.ok(!sinLeer(e,{correo:false}))
 e.mercado.xp=50
 assert.ok(sinLeer(e,p))
 for(let i=0;i<25;i++){
  e.dia++
  assert.ok(sinLeer(e,p))
  leerNota(p,nota())
 }
 assert.equal(p.notasCata.length,14)
})
test('Seis niveles, 303 fichas, sin adelantar compras por compatibilidad con el muro',()=>{
 for(const {nivel} of etapas){
  const {e,nota}=local(nivel)
  const lista=semillas(e)
  assert.equal(lista.length,303)
  for(const q of lista)assert.equal(q.bloqueada,!desbloqueada(q.clave,e.pegatinas),q.nombre)
  const {ficha}=nota()
  assert.equal(fichaMercado(ficha.clave).nivel,nivel)
  assert.equal(ficha.compra,nivel>1)
  assert.equal(ficha.encargo,nivel>1)
 }
 const {j,e}=local(),cola=semillas(e,'X020')[0]
 assert.equal(semillas(e).filter(q=>!q.bloqueada).length,6)
 assert.ok(cola.bloqueada)
 assert.equal(j.accion('encargarInsumos',{revision:e.revision,lineas:[cola]}).ok,false)
 assert.equal(j.accion('vivero',{orden:{tipo:'comprar',clave:cola.clave,variante:0}}).ok,false)
 assert.equal(j.leer().saldo,e.saldo)
})
test('El encargo sigue la misma especie con otra variedad, en tránsito, en caja, recibida o sembrada',()=>{
 const {e,p,nota}=local(2)
 const n=nota()
 leerNota(p,n)
 const {clave}=n.ficha
 assert.equal(nota([{id:clave,clave,precio:1}]).ficha.estado,'cesta')
 e.envios=[{paso:0,items:[{clave}]}]
 assert.equal(nota().ficha.estado,'viaje')
 e.envios[0].suelo={x:1,z:1}
 assert.equal(nota().ficha.estado,'caja')
 assert.match(nota().pista,/cinta/)
 e.envios[0].recibido=true
 e.vivero.lotes[clave+'-1']=1
 assert.equal(nota().ficha.estado,'bodega')
 e.vivero.plantas.a={clave,edad:1}
 assert.equal(nota().ficha.estado,'cultivo')
 assert.equal(nota().ficha.compra,false)
})
test('Se aprovecha lo que hay y se evita sugerir compras que excedan el saldo',()=>{
 const {e,datos,nota}=local(4)
 e.saldo=3
 datos.compras.compostera=1
 e.vivero.restosOrganicos=3
 assert.match(nota().pista,/compostera/)
 assert.ok(!nota().ficha.compra)
 e.vivero.compost={paso:1}
 assert.match(nota().pista,/manivela/)
 e.vivero.compost={paso:2,lista:e.tiempo}
 assert.match(nota().pista,/tres litros/)
})
test('Cata solo enlaza promociones vigentes, disponibles y con su mínimo real',()=>{
 const {e,nota}=local()
 const tipos=new Set()
 for(let dia=1;dia<=112;dia++){
  e.dia=dia
  const {oferta}=nota().ficha
  assert.ok(oferta)
  const p=agenda(e)[oferta.seccion==='Hoy'?0:1]
  assert.equal(oferta.codigo,p.codigo)
  assert.ok(oferta.texto.includes(p.titulo)&&oferta.texto.includes(p.etiqueta))
  assert.ok(oferta.texto.includes(p.hasta===p.desde?'Solo hoy':'Hasta el día '+p.hasta))
  if(p.tipo==='flor')assert.ok(semillas(e).some(q=>incluye(p,q)&&!q.bloqueada))
  if(p.min==='par')assert.match(oferta.texto,/menor precio/)
  tipos.add(p.tipo)
 }
 assert.equal(tipos.size,4)
 e.saldo=1
 assert.ok(!nota().ficha.oferta)
})
test('Un vecino recomendado por Cata solo entra en la agenda si aceptas y no se duplica',()=>{
 const {j,cerrar}=semillero()
 cerrar(0)
 const e=j.leer()
 const {invitacion}=prepararNota(e,e.mundo,[]).ficha
 assert.ok(invitacion)
 assert.equal(e.mercado.encargos.length,0)
 assert.equal(j.accion('agenda',{...invitacion,dia:e.dia}).ok,false)
 assert.ok(j.accion('agenda',invitacion).ok)
 assert.equal(j.accion('agenda',invitacion).ok,false)
 const actual=j.leer(),q=actual.mercado.encargos[0]
 assert.equal(actual.mercado.encargos.length,1)
 assert.equal(q.id,invitacion.especie)
 assert.equal(q.diaCita,e.dia+1)
 assert.equal(q.tipoCita,'pedido')
 assert.equal(actual.saldo,e.saldo)
 assert.ok(j.accion('agenda',{accion:'cancelarCita',id:q.idCita}).ok)
 assert.equal(j.accion('agenda',invitacion).ok,false)
})
test('Una herramienta en el suelo se distingue de la que está guardada o en mano',()=>{
 const {e,datos}=local()
 const o={node:{visible:true,position:{x:10,y:0}}},objetos=new Map([['pala',o]])
 const pista=()=>prepararNota(e,datos,[],[],objetos).pista
 assert.match(pista(),/pala quedó en el suelo del invernadero/)
 o.parent={id:'repisa-fondo'}
 assert.doesNotMatch(pista(),/pala quedó/)
 o.parent=null;o.node.position.y=-.031
 assert.doesNotMatch(pista(),/pala quedó/)
})
test('El regalo de Concepción se recoge cerrado y se abre en el mesón',()=>{
 const {e,nota,p}=local()
 e.vivero.regalo=false
 const q={cata:true,numero:'CCP-1-3',items:[],paso:0,dia:e.dia,llega:e.tiempo}
 e.envios=[q]
 assert.match(nota().pista,/Q-Express/)
 q.suelo={x:0,z:1}
 assert.match(nota().pista,/Concepción.*vereda/)
 assert.doesNotMatch(nota().pista,/cinta/)
 delete q.suelo
 q.ubicacion='manos';p.instalado=false
 assert.match(nota().pista,/instala el mesón/)
 p.instalado=true
 assert.match(nota().pista,/Deja mi caja/)
 q.ubicacion='meson'
 assert.match(nota().pista,/Ábrela ahí/)
})
