import test from 'node:test'
import assert from 'node:assert/strict'
import casos from '../../prompts/casos.json' with {type:'json'}
import {catalogo,regalo,compararProduccion,nuevaPartida,crearMemoria,importar,exportar,migrar,
  cotizarKit,trazar,balance,labores} from '../../src/logistica/index.js'
import {sesion,comprarKit,recorrido} from './recorrido.js'
import {dobleC} from './doble.js'

const estados={}
const informe=await recorrido({guardar:(k,v)=>estados[k]=v})
const abrir=k=>sesion(undefined,importar(estados[k]))
const id='planta-0007', cliente='paula', sku='semilla.lactuca_sativa_hoja.temporada'
async function rechazar(s,tipo,payload,codigo) {
  const previo=s.leer()
  const r=await s.juego.enviar(s.comando(tipo,payload))
  assert.equal(r.codigo,codigo,JSON.stringify(r))
  assert.equal(r.ok,false)
  assert.equal(s.leer(),previo)
}
test('campaña sin muebles de ensayo, catalogación y lote por línea',async()=>{
  const s=await sesion()
  assert.equal(s.l().saldoCLP,12000000)
  assert.equal(s.l().disponibleCLP,12000000)
  assert.equal(s.l().sugerencia.operacionCLP,1500000)
  assert.equal(s.items('mueble.meson').length,0)
  assert.equal(s.items('herramienta.martillo').length,0)
  assert.equal(Object.keys(catalogo).filter(k=>k.startsWith('semilla.')).length,12)
  for(const f of Object.values(catalogo)) {
    assert.ok(f.medidasMm.every(x=>x>0)&&Number.isInteger(f.precioCLP)&&f.embalaje&&f.skuVisual&&f.variante)
    assert.ok(!('vencimiento' in f)&&!('fasesSeg' in f))
  }
  assert.throws(()=>s.leer().logistica.saldoCLP=1)
  await s.hacer('planificar',{operacionCLP:0})
  assert.equal(s.l().disponibleCLP,12000000)
})
test('casos.json literal, precondiciones, 100 reintentos y revisión obsoleta',async()=>{
  const e=nuevaPartida()
  e.logistica.objetos['bandeja-01']={id:'bandeja-01',tipo:'bandeja',sku:'bandeja.3x4',columnas:3,filas:4,
    ubicacion:{sede:e.sede,soporte:'recuperacion'},cantidad:1,costoCLP:0,
    celdas:{'0,1':{tierraMl:50,capacidadMl:50,aguaMl:15,costoCLP:0,mezcla:{almacigo:50}}}}
  let s=await sesion(undefined,e)
  let vistas=0
  const dejar=s.juego.suscribir(()=>vistas++)
  const [compra,recibir,sembrar]=casos.ejemplos, res=await s.juego.enviar(compra)
  for(const r of await Promise.all(Array.from({length:100},()=>s.juego.enviar(compra)))) assert.deepEqual(r,res)
  assert.equal(vistas,1)
  dejar()
  assert.equal(s.l().caja.length,1)
  assert.equal(s.l().saldoCLP,casos.esperado.saldoTrasRepetirCompra)
  assert.equal((await s.juego.enviar({...compra,opId:'obsoleta'})).codigo,'REVISION')
  await rechazar(s,'recibir',recibir.payload,'ETAPA')
  const lista=structuredClone(s.leer())
  lista.reloj.cultivoSeg=lista.logistica.pedidos['pedido-01'].llegaSeg
  s=await sesion(undefined,lista)
  assert.ok((await s.juego.enviar(recibir)).ok)
  const siembra=await s.juego.enviar(sembrar)
  assert.ok(siembra.ok,JSON.stringify(siembra))
  assert.deepEqual(await s.juego.enviar(sembrar),siembra)
  assert.equal(s.items(sku)[0].cantidad,casos.esperado.semillasTrasRepetirSiembra)
  await s.hacer('avanzar',{seg:360})
  const f=s.leer().cultivo.plantas[id]
  assert.equal(f.fase,casos.esperado.esperaTras360Seg)
  assert.equal(f.desarrolloSeg,casos.esperado.desarrolloSeg)
  assert.deepEqual(f.ubicacion,s.l().objetos[id].ubicacion)
})
test('reservar, cancelar, confirmar y devolver sin cobrar dos veces',async()=>{
  const s=await sesion(),renglones=[{sku,cantidad:2}]
  assert.equal(s.juego.cotizar(renglones).totalCLP,3980)
  assert.equal(s.leer().revision,0)
  const reservar=async()=>(await s.hacer('reservar_fondos',{renglones})).at(-1).datos.id
  const reserva=await reservar()
  assert.equal(s.l().disponibleCLP,11996020)
  assert.equal(s.l().saldoCLP,12000000)
  await s.hacer('cancelar_compra',{reserva})
  assert.equal(s.l().disponibleCLP,12000000)
  const otra=await reservar()
  const a=await s.hacer('confirmar',{reserva:otra,despachar:false})
  await rechazar(s,'confirmar',{reserva:otra},'ETAPA')
  const pedido=a.at(-1).datos.pedidos[0]
  await s.hacer('despachar',{pedido})
  const caja=await s.recibir(pedido)
  await rechazar(s,'mover',{id:s.id(sku),destino:s.lugar('bolsillo')},'ETAPA')
  await s.hacer('devolver',{id:caja})
  await rechazar(s,'devolver',{id:caja},'SIN_STOCK')
  assert.equal(s.l().saldoCLP,12000000)
  assert.equal(balance(s.leer()).conciliado,true)
  for(const cantidad of [0,-1,1.5,1e12]) await rechazar(s,'comprar',{renglones:[{sku,cantidad}]},'INCOMPATIBLE')
  await rechazar(s,'comprar',{renglones:[{sku:'mueble.meson',cantidad:100}]},'SIN_SALDO')
})
test('repisa llena, umbral ocupado y cola de entregas recuperable',async()=>{
  const s=await sesion()
  const [a]=await s.pedir('mueble.repisa')
  const m=await s.recibir(a,s.lugar('piso',{xMm:10800,zMm:350}))
  for(let i=0;i<3;i++) {
    const [pedido]=await s.pedir('regadera.roseta.4000ml')
    await s.recibir(pedido,s.lugar(m,{xMm:(i-1)*600,zMm:0}))
  }
  const [b]=await s.pedir('cubeta.balde')
  const bulto=await s.recibir(b,s.lugar(m,{nivel:0}))
  assert.equal(s.l().objetos[bulto].ubicacion.soporte,'umbral')
  const [c]=await s.pedir(sku)
  await s.recibir(c)
  assert.equal(s.l().pedidos[c].estado,'pendiente')
  assert.equal(s.items(sku).length,0)
  await s.hacer('mover',{id:bulto,destino:s.lugar(m,{nivel:2})})
  await s.recibir(c)
  await rechazar(s,'recibir',{pedido:c},'ETAPA')
  assert.equal(s.items(sku).length,1)
})
test('gesto reversible mantiene apoyo, dos manos y lotes fraccionados',async()=>{
  const s=await abrir('siembra'),o=s.items(sku)[0]
  await s.hacer('iniciar_gesto',{id:o.id},'tomar')
  await rechazar(s,'mover',{id:o.id,destino:s.lugar('bolsillo')},'OCUPADO')
  await s.hacer('cancelar_gesto',{gesto:'tomar'})
  assert.deepEqual(s.l().objetos[o.id],o)
  await s.hacer('dividir',{id:o.id,cantidad:7,destino:s.lugar('mano.derecha')})
  assert.deepEqual(s.items(sku).map(x=>x.cantidad),[12,7])
  assert.ok(s.items(sku).every(x=>x.lote===o.lote))
  await rechazar(s,'mover',{id:s.id('sustrato.almacigo.10000ml'),destino:s.lugar('mano.izquierda')},'OCUPADO')
  await s.hacer('mover',{id:o.id,destino:s.lugar('mano.izquierda')})
  await rechazar(s,'mover',{id:s.id('herramienta.pala'),destino:s.lugar('mano.izquierda')},'OCUPADO')
})
test('regalo único, corte y cobro recuperables, conciliación de inversión y margen',async()=>{
  const c=importar(estados.cinta),salida=importar(estados.despedida)
  assert.equal(c.logistica.objetos['paquete-01'].paso,1)
  assert.equal(c.logistica.objetos['paquete-01'].abierto,false)
  assert.deepEqual(informe.sobres.map(o=>o.sku),regalo.slice(0,6))
  assert.equal(new Set(informe.sobres.map(o=>o.lote)).size,6)
  assert.equal(informe.sobres.reduce((n,o)=>n+o.cantidad,0),83)
  assert.equal(informe.aguaMl,3485)
  assert.equal(informe.baseMl,79150)
  assert.equal(informe.mineralMl,0)
  assert.equal(importar(estados.inversion).logistica.saldoCLP,11538860)
  assert.equal(salida.logistica.reservas['reserva-01'].estado,'despedida')
  assert.equal(salida.logistica.caja.filter(a=>a.concepto==='venta').length,1)
  assert.equal(informe.balance.saldoCLP,11541050)
  assert.equal(informe.balance.margenCLP,903)
  assert.ok(informe.balance.conciliado)
  const s=await abrir('despedida')
  await rechazar(s,'vender',{reserva:'reserva-01',cliente},'ETAPA')
  const previo=s.leer()
  for(let i=0;i<100;i++) assert.ok((await s.juego.enviar(s.comando('vender',{},'cobro-1'))).ok)
  assert.equal(s.leer(),previo)
})
test('siembra rechazada sin gastar, agua y operación de C inválida sin efectos parciales',async()=>{
  const s=await abrir('siembra'),lote=s.items(sku)[0].lote
  const destino=s.lugar('bandeja-01',{columna:0,fila:1})
  await rechazar(s,'sembrar',{id:'planta-0008',lote,destino},'OCUPADO')
  await rechazar(s,'sembrar',{id:'planta-0008',lote,destino:{...destino,fila:0}},'ETAPA')
  assert.equal(s.items(sku)[0].cantidad,19)
  const fuente=s.id('regadera.roseta.4000ml')
  await rechazar(s,'regar',{fuente,destino,cantidad:4001},'SIN_STOCK')
  const invalido=await sesion(undefined,s.leer(),(e,c)=>{
    const r=dobleC(e,c)
    r.consumos.push({id:fuente,cantidad:4000,unidad:'mL'})
    return r
  })
  await rechazar(invalido,'avanzar',{seg:30},'SIN_STOCK')
  assert.deepEqual(s.leer(),invalido.leer())
})
for(const [w,d,precio,sacos,clavos] of [[2,2,87250,5,72],[3,5,243040,16,136],[4,4,255730,17,136]]) {
  for(const propio of [true,false]) test('obra '+w+'×'+d+' · martillo '+(propio?'previo':'incluido'),async()=>{
    let s=await sesion()
    if(propio) {
      const [pedido]=await s.pedir('herramienta.martillo')
      await s.recibir(pedido,s.lugar('escritorio'))
    }
    const {id,kit}=await comprarKit(s,w,d)
    assert.equal(kit.totalCLP,precio+(propio?0:8990))
    assert.equal(kit.sacos,sacos)
    assert.equal(kit.clavos,clavos)
    assert.equal(kit.litros,40*w*d)
    await s.hacer('armar',{id,paso:0})
    s=await sesion(s.almacenamiento)
    await rechazar(s,'armar',{id,paso:0},'REVISION')
    await s.hacer('armar',{id,paso:1,completar:true})
    const cama=s.l().objetos[id]
    assert.equal(cama.estado,'lleno')
    assert.equal(s.items('herramienta.martillo').length,1)
    assert.equal(s.items('obra.clavos').reduce((s,o)=>s+o.cantidad,0),kit.sobranteClavos)
    assert.equal(s.items('sustrato.base.40000ml').reduce((s,o)=>s+o.cantidad,0),kit.sobranteMl)
    assert.equal(Object.values(cama.celdas).reduce((s,c)=>s+c.tierraMl,0),40000*w*d)
    assert.equal(s.l().saldoCLP,12000000-precio-8990)
    assert.ok(balance(s.leer()).conciliado)
  })
}
test('trazado inverso, límites, duplicados, pileta, puerta, riego y collar',async()=>{
  const s=await sesion()
  assert.deepEqual(trazar({columna:4,fila:8},{columna:2,fila:4}),{columna:2,fila:4,columnas:3,filas:5})
  for(const [x,y] of [[1,2],[5,5],[9,2],[2.5,3]]) assert.throws(()=>cotizarKit(x,y))
  assert.equal(cotizarKit(3,2,{insertos:true,optimizar:true}).sacos,6)
  assert.equal(cotizarKit(2,2,{profundas:[1,2]}).litros,208)
  const plano=(x,z)=>({inicio:{columna:x,fila:z},fin:{columna:x+1,fila:z+1}})
  for(const [x,z] of [[1,20],[7,17],[1,3],[30,12]]) await rechazar(s,'armar',plano(x,z),'SIN_ESPACIO')
  await s.hacer('armar',plano(7,8))
  await rechazar(s,'armar',plano(7,8),'SIN_ESPACIO')
  await rechazar(s,'regar',{fuente:'desconocida',cantidad:1,destino:s.lugar('cajon-01')},'SIN_STOCK')
})
test('dos compradores, ausencia protegida, vencimiento en atención efectiva',async()=>{
  const s=await abrir('apertura')
  assert.equal(s.juego.disponibles({presupuestoCLP:2100}).length,0)
  assert.equal(s.juego.disponibles({hogar:{luz:'oscuro'}}).length,0)
  assert.equal(s.juego.disponibles({presentacion:'macetero.greda.1000ml',hogar:{luz:'sol'}}).length,1)
  const solicitudes=['ana','luis'].map(k=>s.comando('reservar',{id,cliente:k,plazoSeg:10},k))
  const [a,b]=await Promise.all(solicitudes.map(c=>s.juego.enviar(c)))
  assert.ok(a.ok)
  assert.equal(b.codigo,'REVISION')
  await rechazar(s,'reservar',{id,cliente:'luis'},'OCUPADO')
  await s.hacer('reanudar',{utcMs:259200000},'regreso')
  await s.hacer('reanudar',{utcMs:259200000},'regreso')
  assert.equal(s.leer().reloj.cultivoSeg,29280)
  assert.equal(s.l().reservas['reserva-01'].estado,'reservada')
  await s.hacer('cartel',{estado:'abierto'})
  await s.hacer('avanzar',{seg:10})
  assert.equal(s.juego.disponibles().length,1)
})
test('recuperación de partida, migración y comparación de revisión entre dos escritores',async()=>{
  const bd=crearMemoria({version:0,revision:2,saldoCLP:4900})
  const a=await sesion(bd),b=await sesion(bd)
  const [r]=await a.pedir(sku)
  assert.ok(r)
  assert.equal((await bd.respaldo()).version,0)
  assert.equal((await b.juego.enviar(b.comando('comprar',{renglones:[{sku,cantidad:1}]},'otra'))).codigo,'REVISION')
  assert.equal(b.l().saldoCLP,2910)
  assert.deepEqual(importar(exportar(a.leer())),b.leer())
  assert.throws(()=>migrar({version:7}))
  const mal=JSON.parse(estados.siembra)
  mal.estado.logistica.saldoCLP++
  assert.throws(()=>importar(JSON.stringify(mal)))
  const sinDisco=await sesion({cargar:async()=>null,guardar:async()=>{throw Error('cuota')}})
  await rechazar(sinDisco,'comprar',{renglones:[{sku,cantidad:1}]},'GUARDADO')
})

test('antes de inaugurar, cada cara y el 98 % de cada pared importan',async()=>{
  const s=await abrir('inversion')
  await rechazar(s,'cartel',{estado:'abierto'},'ETAPA')
  for(const labor of labores.filter(x=>!x.endsWith('vereda'))) await s.hacer('restaurar',{labor,milesimas:labor==='pared_1'?979:980})
  assert.deepEqual(s.juego.pendientes(),['pared_1','vidrio_1_vereda','vidrio_2_vereda','planta_viva'])
  await s.hacer('restaurar',{labor:'pared_1',milesimas:980})
  assert.equal(s.l().sedes['segunda-hoja'].restauracion.pared_1,1000)
  await rechazar(s,'cartel',{estado:'abierto'},'ETAPA')
})
test('brote en la fila retira la oferta, devuelve al sitio reservado y reintegra el anticipo',async()=>{
  const e=importar(estados.apertura)
  e.logistica.sedes[e.sede].hitos.primera_venta=true
  const s=await sesion(undefined,e)
  const encargo=(await s.hacer('encargar',{cliente,especie:casos.especies[0].id,cantidad:1,precioUnitarioCLP:2190,anticipoCLP:500}))[0].datos.id
  const reserva=(await s.hacer('reservar',{encargo,id,cliente}))[0].datos.id
  const maceta=s.l().objetos[id].ubicacion.soporte, origen=s.l().objetos[maceta].ubicacion
  await s.hacer('retirar',{reserva,cliente})
  await rechazar(s,'mover',{id:s.items('macetero.greda.1000ml')[1].id,destino:origen},'SIN_ESPACIO')
  await s.hacer('avanzar',{seg:5,brote:id})
  assert.deepEqual(s.l().objetos[maceta].ubicacion,origen)
  assert.equal(s.l().encargos[encargo].estado,'reembolsado')
  assert.equal(s.l().saldoCLP,e.logistica.saldoCLP)
  assert.equal(s.l().anticiposCLP,0)
  assert.equal(s.l().ofertas[id],undefined)
  await rechazar(s,'vender',{reserva,cliente},'ETAPA')
  assert.equal(s.juego.disponibles().length,0)
})
test('encargo de seis, anticipo una vez, reanudar y liquidar en apertura de retiros',async()=>{
  const e=importar(estados.apertura),l=e.logistica
  l.sedes[e.sede].hitos.primera_venta=true
  const ids=[id]
  const especie='tagetes_patula'
  e.cultivo.plantas[id].especie=l.objetos[id].especie=l.ofertas[id].especie=especie
  l.objetos[id].sku='planta.'+especie
  for(let i=0;i<6;i++) {
    const raiz='macetero-0'+(i+1), k=i?id+'-'+i:id
    if(i) ids.push(k)
    l.objetos[raiz].ubicacion={sede:e.sede,soporte:'vitrina-1',xMm:0,zMm:i*240-600,nivel:0}
    l.objetos[raiz].celdas={}
    l.objetos[k]={...l.objetos[id],id:k,ubicacion:{sede:e.sede,soporte:raiz},costoCLP:800}
    e.cultivo.plantas[k]={...e.cultivo.plantas[id],id:k}
    l.ofertas[k]={...l.ofertas[id],id:k,raiz}
  }
  let s=await sesion(undefined,e)
  const cmd=s.comando('encargar',{cliente,especie,cantidad:6,precioUnitarioCLP:5200,anticipoCLP:7800})
  const encargo=(await s.juego.enviar(cmd)).eventos[0].datos.id
  s=await sesion(s.almacenamiento)
  await s.juego.enviar(cmd)
  assert.equal(s.l().anticiposCLP,7800)
  const reserva=(await s.hacer('reservar',{encargo,ids,cliente}))[0].datos.id
  await s.hacer('reanudar',{utcMs:95000000})
  assert.equal(s.l().reservas[reserva].estado,'reservada')
  await s.hacer('cartel',{estado:'retiros'})
  await s.hacer('retirar',{reserva,cliente})
  await s.hacer('vender',{reserva,cliente})
  assert.equal(s.l().caja.at(-1).montoCLP,23400)
  assert.equal(s.l().saldoCLP,l.saldoCLP+31200)
  assert.equal(balance(s.leer()).margenCLP,20400)
  assert.equal(s.l().anticiposCLP,0)
  assert.equal(s.l().sedes[e.sede].hitos.encargo_multiple,true)
})
test('traslado conserva plato, maceta, planta y costo, con una sola sede activa',async()=>{
  const e=importar(estados.apertura), sede=e.sede,otra='la-placita',original=e.logistica.sedes[sede]
  original.margenes={0:1,1:10,2:3}
  let s=await sesion(undefined,e)
  await rechazar(s,'arrendar',{sede:otra},'ETAPA')
  const [p]=await s.pedir('mejora.riego','plato.redondo')
  const caja=await s.recibir(p)
  await s.hacer('abrir_paquete',{id:caja})
  await s.hacer('habilitar_riego')
  await s.hacer('arrendar',{sede:otra})
  await s.hacer('exhibir',{id,retirar:true})
  const plato=s.id('plato.redondo'), maceta=s.l().objetos[id].ubicacion.soporte,estante=s.id('mueble.repisa')
  await s.hacer('mover',{id:plato,destino:s.lugar(estante,{nivel:0})})
  await s.hacer('mover',{id:maceta,destino:s.lugar(plato)})
  await s.hacer('mover',{id:estante,destino:s.lugar('piso',{xMm:14500,zMm:500})})
  assert.equal(s.l().objetos[plato].ubicacion.soporte,estante)
  assert.equal(s.l().objetos[maceta].ubicacion.soporte,plato)
  assert.equal(s.l().objetos[id].ubicacion.soporte,maceta)
  const cuarentena=structuredClone(s.leer())
  cuarentena.cultivo.plantas[id].cuarentena=true
  await rechazar(await sesion(undefined,cuarentena),'enviar_traslado',{id:plato,sede:otra},'ETAPA')
  const envio=(await s.hacer('enviar_traslado',{id:plato,sede:otra})).at(-1).datos.id
  await rechazar(s,'mover',{id:maceta,destino:s.lugar(estante)},'SIN_STOCK')
  await s.hacer('cambiar_sede',{sede:otra})
  s=await sesion(s.almacenamiento)
  await s.hacer('recibir_traslado',{envio,destino:s.lugar('la-placita.vitrina-1')})
  for(const k of [plato,maceta,id]) assert.equal(s.l().objetos[k].ubicacion.sede,otra)
  assert.equal(s.leer().cultivo.plantas[id].ubicacion.sede,otra)
  assert.equal(s.l().objetos[id].costoCLP,e.logistica.objetos[id].costoCLP)
  await rechazar(s,'recibir_traslado',{envio,destino:s.lugar('la-placita.vitrina-1')},'ETAPA')
  assert.ok(s.l().sedes[sede].protegida)
  assert.ok(!s.l().sedes[otra].protegida)
  await s.hacer('cambiar_sede',{sede})
  await rechazar(s,'mover',{id:plato,destino:s.lugar(estante)},'SIN_STOCK')
})
test('cosecha pesada por lote, solo tras la primera venta y sin duplicar un alimento',async()=>{
  const s=await abrir('apertura')
  await s.hacer('exhibir',{id,retirar:true})
  const cosecha='hojas-001'
  await s.hacer('cosechar',{id,cosecha,gramos:200,destino:s.lugar('isla-1')})
  await rechazar(s,'pesar',{id:cosecha},'ETAPA')
  const e=structuredClone(s.leer())
  e.logistica.sedes[e.sede].hitos.primera_venta=true
  const v=await sesion(undefined,e)
  const [pedido]=await v.pedir('mejora.balanza','mejora.lavable')
  const caja=await v.recibir(pedido)
  await v.hacer('abrir_paquete',{id:caja})
  await v.hacer('pesar',{id:cosecha})
  await v.hacer('exhibir',{id:cosecha})
  const reserva=(await v.hacer('reservar',{id:cosecha,cliente}))[0].datos.id
  await v.hacer('retirar',{reserva,cliente})
  await v.hacer('vender',{reserva,cliente})
  const [producto]=balance(v.leer()).productos
  assert.equal(producto.precioCLP,2980)
  assert.equal(producto.unidad,'g')
  assert.equal(producto.lote,v.l().objetos[id].lote)
  assert.equal(v.l().objetos[cosecha].ubicacion.soporte,'salida')
  await rechazar(v,'pesar',{id:cosecha},'SIN_STOCK')
})
test('cuatro ampliaciones enteras, misma planta, rechazo de compra duplicada y límite de 288 m²',async()=>{
  const e=importar(estados.apertura)
  const s=await sesion(undefined,e)
  await rechazar(s,'comprar',{renglones:[{sku:'ampliacion.1',cantidad:1}]},'ETAPA')
  for(const f of Object.values(catalogo).filter(f=>f.familia==='ampliacion'))
    for(const h of f.requisitos) e.logistica.sedes[e.sede].hitos[h]=true
  let v=await sesion(undefined,e)
  for(let i=1;i<=4;i++) {
    const sku='ampliacion.'+i
    const [pedido]=await v.pedir(sku)
    await rechazar(v,'comprar',{renglones:[{sku,cantidad:1}]},'OCUPADO')
    await v.recibir(pedido)
    v=await sesion(v.almacenamiento)
  }
  const edif=v.l().sedes[e.sede].edificio
  assert.deepEqual([edif.testeroMm,edif.areaTotalM2,edif.panosLaterales],[30000,288,9])
  assert.equal(v.l().saldoCLP,e.logistica.saldoCLP-6800000)
  assert.deepEqual(v.l().objetos[id].ubicacion,e.logistica.objetos[id].ubicacion)
  await rechazar(v,'comprar',{renglones:[{sku:'ampliacion.5',cantidad:1}]},'INCOMPATIBLE')
})

test('inventario distingue en ruta, cerrado y disponible. Pellet y agua se descuentan una vez',async()=>{
  const s=await sesion()
  const [pedido]=await s.pedir('bandeja.3x4','pellet.42mm','regadera.roseta.4000ml',sku)
  assert.equal(s.juego.inventario()[sku].enCamino,20)
  const caja=await s.recibir(pedido,s.lugar('escritorio'))
  assert.equal(s.juego.inventario()[sku].embalado,20)
  await s.hacer('abrir_paquete',{id:caja})
  const destino=s.lugar(s.id('bandeja.3x4'),{columna:2,fila:3})
  const fuente=s.id('regadera.roseta.4000ml')
  await s.hacer('llenar',{id:fuente,cantidad:4000})
  await s.hacer('llenar',{id:s.id('pellet.42mm'),cantidad:1,destino})
  const lote=s.items(sku)[0].lote
  await rechazar(s,'sembrar',{id,lote,destino},'ETAPA')
  const chorro=s.comando('regar',{fuente,cantidad:15,destino})
  assert.ok((await s.juego.enviar(chorro)).ok)
  assert.ok((await s.juego.enviar(chorro)).ok)
  await s.hacer('sembrar',{id,lote,destino})
  assert.equal(s.juego.inventario()[sku].disponible,19)
  assert.equal(s.juego.inventario()['pellet.42mm'].disponible,11)
  assert.equal(s.l().objetos[fuente].aguaMl,3985)
  assert.equal(s.l().objetos[destino.soporte].celdas['2,3'].aguaMl,15)
})
test('vista previa y contacto. Cancelar no corta, saltar una vez y mantener los diez objetos',async()=>{
  const s=await sesion()
  const [pedido]=await s.pedir('mueble.meson','pellet.42mm')
  await s.hacer('resolver_llamada')
  await s.recibir('regalo-cata')
  assert.equal(s.l().pedidos['regalo-cata'].estado,'pendiente')
  const mesa=await s.recibir(pedido)
  const caja=await s.recibir('regalo-cata',s.lugar(mesa))
  const antes=s.leer()
  assert.ok(s.juego.validar(s.comando('abrir_paquete',{id:caja,paso:'cinta'})).ok)
  assert.equal(s.leer(),antes)
  await s.hacer('iniciar_gesto',{id:caja},'antes')
  await s.hacer('cancelar_gesto',{gesto:'antes'})
  assert.equal(s.l().objetos[caja].paso,0)
  await s.hacer('iniciar_gesto',{id:caja},'golpe')
  await s.hacer('contacto',{gesto:'golpe',accion:'abrir_paquete',payload:{id:caja,paso:'cinta'}})
  await rechazar(s,'cancelar_gesto',{gesto:'golpe'},'ETAPA')
  await s.hacer('abrir_paquete',{id:caja,saltar:true})
  await s.hacer('notificar_cata')
  assert.equal(Object.values(s.l().objetos).filter(x=>x.ubicacion.soporte===caja).length,10)
  for(const sku of regalo) assert.equal(s.items(sku).length,1)
})
test('un cajón a medias, vacío, seco o saturado nunca se queda con el cepellón',async()=>{
  for(const modo of ['a medias','vacío','seco','saturado']) {
    const e=importar(estados.inversion),cama=e.logistica.objetos['cajon-01']
    const destino={sede:e.sede,soporte:cama.id,columna:1,fila:1}
    const cel=cama.celdas['1,1']
    if(modo==='a medias') cama.estado='en_obra'
    if(modo==='vacío') {cel.tierraMl=0;cel.mezcla={}}
    cel.aguaMl=modo==='saturado'?40000:modo==='seco'?0:100
    const s=await sesion(undefined,e)
    await s.hacer('avanzar',{seg:30})
    await rechazar(s,'trasplantar',{id,destino},'ETAPA')
    assert.equal(s.l().objetos[id].ubicacion.columna,0)
    assert.equal(s.l().objetos[id].cepellonMl,50)
    assert.equal(s.l().objetos[cama.id].celdas['0,0'].tierraMl,40000)
  }
})
test('se rechazan ciclos y el guardado deriva un huérfano a recuperación',async()=>{
  const s=await abrir('siembra')
  const caja=s.id('paquete.cata')
  await rechazar(s,'mover',{id:caja,destino:s.lugar(caja)},'INCOMPATIBLE')
  const e=structuredClone(s.leer())
  e.logistica.objetos[caja].ubicacion.soporte=caja
  assert.throws(()=>migrar(e),/Ciclo/)
  e.logistica.objetos[caja].ubicacion.soporte='mesa-perdida'
  const v=migrar(e)
  assert.equal(v.logistica.objetos[caja].ubicacion.soporte,'recuperacion')
})
test('C propone el reloj y los consumos en conjunto. No puede crear agua ni falsificar un abono',async()=>{
  const e=importar(estados.siembra),fuente='regadera-01',destino=e.logistica.objetos[id].ubicacion
  const proponer=(e,c)=>{
    const r=dobleC(e,c)
    r.consumos=[{id:fuente,cantidad:5,unidad:'mL'}]
    r.aguaPorCelda=[{destino,aguaMl:c.payload.aguaMl}]
    if(c.payload.falso) r.eventos=[{tipo:'venta_cobrada',datos:{}}]
    return r
  }
  const s=await sesion(undefined,e,proponer)
  await rechazar(s,'reanudar',{utcMs:360000,aguaMl:26},'SIN_STOCK')
  await rechazar(s,'reanudar',{utcMs:360000,aguaMl:25,falso:true},'INCOMPATIBLE')
  const comando=s.comando('reanudar',{utcMs:360000,aguaMl:25})
  assert.ok((await s.juego.enviar(comando)).ok)
  const restaurada=await sesion(s.almacenamiento)
  assert.ok((await restaurada.juego.enviar(comando)).ok)
  assert.equal(restaurada.l().objetos[fuente].aguaMl,3975)
  assert.equal(restaurada.leer().reloj.utcMs,360000)
  assert.equal(restaurada.leer().reloj.cultivoSeg,480)
  assert.equal(restaurada.leer().cultivo.plantas[id].fase,'lista_para_cajon')
})

test('comparación de seis rutas del capítulo 16, separada de la caja de Cata',()=>{
  const rutas=casos.especies.map(f=>compararProduccion(f.id))
  assert.deepEqual(rutas.map(f=>f.costoEsperadoCLP),[1557,1557,1897,1680,1940,1794])
  assert.deepEqual(rutas.map(f=>f.margenEsperadoCLP),[633,1933,3093,4310,5050,6196])
  assert.equal(informe.balance.costosCLP,1287)
  assert.equal(informe.balance.rotacionSeg,24)
})
test('la pérdida del cartón no vuelve a emitir los sobres ya acreditados',async()=>{
  const e=importar(estados.siembra)
  delete e.logistica.objetos['paquete-01']
  const s=await sesion(undefined,e)
  await s.hacer('notificar_cata')
  await rechazar(s,'recibir',{pedido:'regalo-cata'},'ETAPA')
  for(const sku of regalo) assert.equal(s.items(sku).length,1)
  assert.equal(s.items(sku)[0].cantidad,19)
})
test('el martillo en camino evita comprarlo otra vez y el avance espera la herramienta',async()=>{
  const s=await sesion()
  const [pedido]=await s.pedir('herramienta.martillo')
  const {kit,id}=await comprarKit(s,2,2)
  assert.equal(kit.totalCLP,87250)
  for(let paso=0;paso<8;paso++) await s.hacer('armar',{id,paso})
  await rechazar(s,'armar',{id,paso:8},'SIN_STOCK')
  await s.recibir(pedido,s.lugar('escritorio'))
  await s.hacer('armar',{id,paso:8,completar:true})
  assert.equal(s.l().objetos[id].estado,'lleno')
  assert.equal(s.items('herramienta.martillo').length,1)
})
