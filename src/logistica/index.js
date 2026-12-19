import {clave,congelar,emitir,exigir,local,natural,registro} from './base.js'
import {comprar,cotizacion,recibir,abrirPaquete,devolver,notificar} from './compras.js'
import {accesible,objeto,arbol,mover,dividir,inventario} from './stock.js'
import {armar} from './obra.js'
import {aplicarCultivo,llenar} from './cultivo.js'
import {restaurar,cambiarCartel,reservar,exhibir,pesar,encargar,atender,sanear,disponibles,pendientes} from './ventas.js'
import {gestionarSede} from './sedes.js'
import {nuevaPartida,crearMemoria,migrar,verificar} from './persistencia.js'

export {catalogo,especies,regalo,cotizar,compararProduccion} from './catalogo.js'
export {cotizarKit,trazar} from './obra.js'
export {disponibles,pendientes,balance,labores} from './ventas.js'
export {inventario} from './stock.js'
export {gestosCaja} from './compras.js'
export {nuevaPartida,crearMemoria,crearIndexedDB,nombreBD,migrar,exportar,importar} from './persistencia.js'

function gesto(ctx,p) {
  const {e,c}=ctx,l=e.logistica
  if(c.tipo==='iniciar_gesto') {
    const o=accesible(e,objeto(e,p.id))
    exigir(!arbol(e,o).some(x=>x.gesto||x.reserva||l.ofertas[x.id]),'OCUPADO')
    o.gesto=c.opId
    l.gestos[c.opId]={id:o.id,actor:c.actor,origen:o.ubicacion}
    return emitir(ctx,'gesto_iniciado',l.gestos[c.opId])
  }
  const g=registro(l.gestos,p.gesto)
  exigir(g.actor===c.actor,'OCUPADO')
  delete objeto(e,g.id).gesto
  delete l.gestos[p.gesto]
  if(c.tipo==='cancelar_gesto') return emitir(ctx,'gesto_cancelado',g)
  exigir(['mover','abrir_paquete','llenar','trasplantar','regar','sembrar'].includes(p.accion))
  const datos=p.payload||{}
  exigir(datos.id===g.id||datos.fuente===g.id||(datos.lote&&datos.lote===objeto(e,g.id).lote))
  procesar({...ctx,c:{...c,tipo:p.accion,payload:datos}})
}
function procesar(ctx) {
  const {c,e}=ctx,p=c.payload
  switch(c.tipo) {
    case 'cotizar': case 'reservar_fondos': case 'confirmar': case 'cancelar_compra': case 'comprar': return comprar(ctx,p)
    case 'despachar': case 'recibir': return recibir(ctx,p)
    case 'resolver_llamada': case 'notificar_cata': return notificar(ctx)
    case 'abrir_paquete': return abrirPaquete(ctx,p)
    case 'devolver': return devolver(ctx,p)
    case 'mover': case 'almacenar': return mover(ctx,p)
    case 'dividir': return dividir(ctx,p)
    case 'llenar': return llenar(ctx,p)
    case 'iniciar_gesto': case 'contacto': case 'cancelar_gesto': return gesto(ctx,p)
    case 'armar': return armar(ctx,p)
    case 'restaurar': return restaurar(ctx,p)
    case 'cartel': return cambiarCartel(ctx,p)
    case 'exhibir': return exhibir(ctx,p)
    case 'pesar': return pesar(ctx,p)
    case 'encargar': return encargar(ctx,p)
    case 'reservar': return reservar(ctx,p)
    case 'retirar': case 'cancelar_reserva': case 'cancelar_encargo': case 'vender': case 'despedir': return atender(ctx,p)
    case 'arrendar': case 'cambiar_sede': case 'enviar_traslado': case 'recibir_traslado': case 'habilitar_riego': return gestionarSede(ctx,p)
    case 'sembrar': case 'regar': case 'nutrir': case 'tratar': case 'trasplantar': case 'cosechar':
    case 'avanzar': case 'reanudar': return aplicarCultivo(ctx,p,ctx.reducir)
    case 'planificar':
      exigir(natural(p.operacionCLP)&&p.operacionCLP<=e.logistica.inicialCLP)
      e.logistica.sugerencia={operacionCLP:p.operacionCLP,obrasCLP:e.logistica.inicialCLP-p.operacionCLP}
      return emitir(ctx,'presupuesto_actualizado',e.logistica.sugerencia)
    default: exigir(false,'INCOMPATIBLE','Comando desconocido')
  }
}
export function crearLogistica({estadoInicial,almacenamiento=crearMemoria(),reducirCultivo}={}) {
  let actual=congelar(migrar(estadoInicial??nuevaPartida()))
  const vistas=new Set()
  const listo=Promise.resolve().then(()=>almacenamiento.cargar()).then(guardado=>{
    if(guardado) actual=congelar(migrar(guardado))
    return actual
  })
  let cola=listo
  const error=(codigo,detalle)=>({ok:false,codigo,revision:actual.revision,eventos:[],detalle})
  function preparar(c) {
    exigir(c&&clave(c.opId)&&c.version===1&&clave(c.actor)&&clave(c.tipo)&&c.payload&&typeof c.payload==='object'&&!Array.isArray(c.payload))
    const recibo=actual.logistica.recibos[c.opId]
    if(recibo) return {recibo}
    exigir(c.revision===actual.revision,'REVISION')
    exigir(c.sede===actual.sede&&!local(actual).protegida,'ETAPA')
    const e=structuredClone(actual), eventos=[]
    const ctx={e,c,eventos,reducir:reducirCultivo}
    procesar(ctx)
    sanear(ctx)
    e.revision++
    verificar(e)
    const resultado={ok:true,codigo:'OK',revision:e.revision,eventos}
    e.logistica.recibos[c.opId]=resultado
    e.logistica.diario.push({revision:e.revision,opId:c.opId,sede:c.sede,tipo:c.tipo,actor:c.actor,seg:e.reloj.cultivoSeg})
    return {e,resultado}
  }
  async function ejecutar(c) {
    let paso
    try {paso=preparar(c)}
    catch(fallo){return error(fallo.codigo||'INCOMPATIBLE',fallo.message)}
    if(paso.recibo) return paso.recibo
    const {e,resultado}=paso
    try {
      await almacenamiento.guardar(e,actual.revision)
    } catch(fallo) {
      if(fallo.codigo==='REVISION') {
        const guardado=await almacenamiento.cargar()
        if(guardado) actual=congelar(migrar(guardado))
        return actual.logistica.recibos[c.opId]||error('REVISION','Actualiza la vista')
      }
      return error('GUARDADO',fallo.message)
    }
    actual=congelar(e)
    for(const vista of [...vistas]) {
      try {vista(actual,resultado.eventos)} catch(fallo){console.error('Vista de logística',fallo)}
    }
    return resultado
  }
  return {
    listo,leer:()=>actual,
    enviar(comando) {
      const c=structuredClone(comando)
      const respuesta=cola.then(()=>ejecutar(c))
      cola=respuesta.then(()=>undefined,()=>listo)
      return respuesta
    },
    validar(c) {
      try { const paso=preparar(structuredClone(c)); return paso.recibo||paso.resultado }
      catch(fallo){return error(fallo.codigo||'INCOMPATIBLE',fallo.message)}
    },
    cotizar:renglones=>cotizacion(actual,renglones),
    inventario:sede=>inventario(actual,sede),
    disponibles:perfil=>disponibles(actual,perfil),
    pendientes:()=>pendientes(actual),
    suscribir(fn){vistas.add(fn);return ()=>vistas.delete(fn)}
  }
}
