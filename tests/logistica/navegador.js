import {crearIndexedDB,especies,importar,compararProduccion,nombreBD} from '../../src/logistica/index.js'
import {sesion,recorrido} from './recorrido.js'

const el=id=>document.getElementById(id)
const clp=n=>n.toLocaleString('es-CL',{style:'currency',currency:'CLP'})
const etiquetas=['Mesón e insumos','Repisa','Cajón y herramientas','Local y macetas','Venta viva']
const nombres=['Cinta cortada','Primera siembra','Primera unión','Inversión completa','Cepellón en mano','Apertura','Despedida','Egreso']
function tabla(id,filas) {
  el(id).replaceChildren()
  for(const fila of filas) {
    const tr=el(id).insertRow()
    for(const valor of fila) tr.insertCell().textContent=valor
  }
}
let enlace
async function ejecutar() {
  const partida='demo-'+crypto.randomUUID()
  const conectar=()=>crearIndexedDB({partida})
  let bd=conectar()
  const estados={}
  el('iniciar').disabled=true
  el('estado').textContent='Registrando compras, montaje, trasplantes y venta…'
  try {
    const informe=await recorrido({almacenamiento:bd,
      guardar:(k,v)=>{importar(v);estados[k]=v},
      recargar:async()=>{await bd.cerrar();bd=conectar();return bd}})
    const {balance:b}=informe, producto=b.productos[0]
    if(!b.conciliado||b.saldoCLP!==11541050) throw Error('No se pudo conciliar la caja')
    el('inversion').textContent=clp(b.egresosCLP)
    el('venta').textContent=clp(b.ingresosCLP)
    el('saldo').textContent=clp(b.saldoCLP)
    tabla('caja',informe.caja.map((a,i)=>[etiquetas[i],clp(a.montoCLP),clp(a.saldoCLP)]))
    tabla('sobres',informe.sobres.map(o=>[especies[o.sku.split('.')[1]].nombre,o.lote,o.cantidad]))
    el('planta').textContent=producto.id+' · '+producto.lote+'. El costo directo fue de '+clp(b.costosCLP)+' y el margen fue de '+clp(b.margenCLP)+'.'
    el('comparacion').textContent='La semilla fue un regalo. Con reposición y consumibles estimados, el margen esperado es de '+clp(compararProduccion('lactuca_sativa_hoja').margenEsperadoCLP)+'.'
    el('restos').textContent='Quedan '+informe.aguaMl+' mL de agua y '+(informe.baseMl/1000).toLocaleString('es-CL')+' L de mezcla base.'
    el('punto').replaceChildren(...Object.keys(estados).map((k,i)=>new Option(nombres[i],k)))
    el('punto').onchange=()=>{
      if(enlace) URL.revokeObjectURL(enlace)
      const k=el('punto').value
      enlace=URL.createObjectURL(new Blob([estados[k]],{type:'application/json'}))
      el('descarga').href=enlace
      el('descarga').download=k+'.json'
    }
    el('punto').onchange()
    el('datos').hidden=false
    el('iniciar').textContent='Repetir recorrido'
    el('estado').textContent='Caja conciliada. Se recuperaron la cinta, el cepellón y la despedida. El cobro repetido conservó el recibo original.'
  } catch(error) {
    el('estado').textContent='Prueba interrumpida. '+error.message
    throw error
  } finally {
    await bd.cerrar()
    // Cada ejecución usa una base descartable. Los puntos de control se exportan desde memoria.
    indexedDB.deleteDatabase(nombreBD+'.'+partida)
    el('iniciar').disabled=false
  }
}
el('iniciar').onclick=ejecutar
if(location.search==='?pruebas') window.puertos={crearIndexedDB,sesion}
