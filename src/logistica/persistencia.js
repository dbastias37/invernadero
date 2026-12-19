import {exigir,natural,valores,clave,disponible} from './base.js'
import {nuevaSede} from './sedes.js'
import {fundar} from './espacio.js'
import {verificarArbol,raices} from './stock.js'
import {balance} from './ventas.js'

export const nombreBD='invernadero.segunda-hoja.logistica'
export function nuevaPartida() {
  const sede='segunda-hoja'
  const e={version:1,revision:0,sede,semilla:74129,reloj:{cultivoSeg:0,utcMs:0},cultivo:{plantas:{}},
    logistica:{inicialCLP:12000000,saldoCLP:12000000,disponibleCLP:12000000,reservadoCLP:0,anticiposCLP:0,
      sugerencia:{operacionCLP:1500000,obrasCLP:10500000},series:{},cata:{articulos:0,llamada:'pendiente'},
      sedes:{[sede]:nuevaSede(sede)},fondos:{},pedidos:{},objetos:{},lotes:{},gestos:{},envios:{},
      ofertas:{},encargos:{},reservas:{},ventas:{},caja:[],recibos:{},diario:[]}}
  e.logistica.sedes[sede].protegida=false
  fundar(e)
  return e
}
export function verificar(e) {
  const l=e.logistica
  exigir(e.version===1&&natural(e.revision)&&natural(e.reloj.utcMs)&&Number.isFinite(e.reloj.cultivoSeg)&&e.reloj.cultivoSeg>=0,'VERSION')
  exigir(clave(e.sede)&&l.sedes[e.sede]&&!l.sedes[e.sede].protegida&&valores(l.sedes).filter(s=>!s.protegida).length===1)
  let saldo=l.inicialCLP
  for(const a of l.caja) {
    saldo+=a.montoCLP
    exigir(natural(saldo)&&saldo===a.saldoCLP,'CAJA')
  }
  exigir(saldo===l.saldoCLP&&l.reservadoCLP===valores(l.fondos).filter(q=>q.estado==='reservado').reduce((n,q)=>n+q.totalCLP,0),'CAJA')
  exigir(natural(l.reservadoCLP)&&natural(l.anticiposCLP)&&natural(disponible(l))&&balance(e).conciliado,'CAJA')
  l.disponibleCLP=disponible(l)
  verificarArbol(e)
  return e
}
export function migrar(datos) {
  if(datos==null) return nuevaPartida()
  const e=structuredClone(datos)
  exigir([0,1].includes(e.version),'VERSION')
  if(e.version===0) {
    // Prototipo de una sola sede con saldo inicial ya neto y sin libro de caja.
    const base=nuevaPartida()
    exigir(natural(e.saldoCLP)&&natural(e.revision)&&!e.logistica,'VERSION')
    base.logistica.inicialCLP=base.logistica.saldoCLP=e.saldoCLP
    base.revision=e.revision
    Object.assign(base.reloj,e.reloj||{})
    return verificar(base)
  }
  const l=e.logistica
  exigir(l&&l.objetos&&l.sedes&&l.recibos&&Array.isArray(l.diario)&&e.cultivo?.plantas,'VERSION')
  for(const o of valores(l.objetos)) {
    if(!raices.includes(o.ubicacion.soporte)&&!Object.hasOwn(l.objetos,o.ubicacion.soporte)) {
      o.ubicacion={sede:o.ubicacion.sede,soporte:'recuperacion'}
    }
  }
  for(const a of valores(l.pedidos)) if(a.estado==='recibido'&&!l.objetos[a.objeto]) {
    // Si se perdió el cartón pero siguen los artículos, nunca volver a emitir su contenido.
    const restos=valores(l.objetos).filter(o=>o.pedido===a.id)
    if(restos.length) {
      a.estado='recuperado'
      a.recuperados=restos.map(o=>o.id)
    } else a.estado='en_ruta'
  }
  for(const r of valores(l.reservas)) {
    if(!['retirada','reservada'].includes(r.estado)||r.ids.every(id=>l.objetos[id]&&l.ofertas[id]&&l.objetos[l.ofertas[id].raiz])) continue
    r.estado='incidencia'
    if(r.encargo) l.encargos[r.encargo].estado='incidencia'
    for(const o of valores(l.objetos)) if(o.reserva===r.id) {
      delete o.reserva
      o.ubicacion={sede:r.sede,soporte:'recuperacion'}
    }
    for(const id of r.ids) delete l.ofertas[id]
  }
  for(const id of Object.keys(l.ofertas)) if(!l.objetos[id]||!l.objetos[l.ofertas[id].raiz]) delete l.ofertas[id]
  return verificar(e)
}
export function exportar(estado) {
  const copia=migrar(estado)
  return JSON.stringify({formato:nombreBD,revision:copia.revision,estado:copia})
}
export function importar(texto) {
  const copia=JSON.parse(texto)
  exigir(copia.formato===nombreBD&&copia.estado.revision===copia.revision,'VERSION')
  return migrar(copia.estado)
}
export function crearMemoria(inicial=null) {
  let actual=structuredClone(inicial),anterior=null
  return {
    async cargar(){return actual===null?null:migrar(actual)},
    async respaldo(){return structuredClone(anterior)},
    async guardar(e,revision) {
      exigir((actual?.revision??revision)===revision&&e.revision===revision+1,'REVISION')
      anterior=actual
      actual=structuredClone(e)
    }
  }
}
// Comprobar la revisión y rotar ambos puntos dentro del mismo bloqueo readwrite.
// Si la copia activa es ilegible, se conserva la anterior hasta confirmar el reemplazo.
export function crearIndexedDB({indexedDB=globalThis.indexedDB,partida='principal'}={}) {
  exigir(indexedDB&&clave(partida))
  let conexion
  function abrir() {
    return conexion??=new Promise((resolve,reject)=>{
      const req=indexedDB.open(nombreBD+'.'+partida,2)
      req.onupgradeneeded=()=>{
        if(!req.result.objectStoreNames.contains('estado')) req.result.createObjectStore('estado')
      }
      req.onsuccess=()=>{
        req.result.onversionchange=()=>{req.result.close();conexion=null}
        resolve(req.result)
      }
      req.onerror=()=>reject(req.error)
    })
  }
  async function transaccion(modo,accion) {
    const db=await abrir()
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('estado',modo), store=tx.objectStore('estado')
      let valor,fallo
      tx.onabort=()=>reject(fallo||tx.error)
      tx.oncomplete=()=>resolve(valor)
      const actual=store.get('actual'), previa=store.get('anterior')
      previa.onsuccess=()=>{
        try {valor=accion(store,actual.result,previa.result)}
        catch(error){fallo=error;tx.abort()}
      }
    })
  }
  function leer(a,b) {
    if(a===undefined&&b===undefined) return null
    try {return migrar(a??b)}
    catch(error) {
      if(!b||a?.version>1) throw error
      return migrar(b)
    }
  }
  return {
    cargar:()=>transaccion('readonly',(_,a,b)=>leer(a,b)),
    respaldo:()=>transaccion('readonly',(_,a,b)=>b??null),
    guardar:(e,rev)=>transaccion('readwrite',(store,a,b)=>{
      const previo=leer(a,b)
      exigir((previo?.revision??rev)===rev&&e.revision===rev+1,'REVISION')
      if(previo) store.put(a?.version===0?a:previo,'anterior')
      store.put(e,'actual')
    }),
    async cerrar(){(await conexion)?.close();conexion=null}
  }
}
