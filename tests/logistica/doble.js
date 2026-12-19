// Exclusivo del banco de pruebas de A. Los límites de referencia vienen del contrato.
import casos from '../../prompts/casos.json' with {type:'json'}
export function dobleC(e,{tipo,payload:p}) {
  const cultivo=structuredClone(e.cultivo), plantas=cultivo.plantas
  const r={ok:true,cultivo,consumos:[],traslados:[],eventos:[]}
  const f=plantas[p.id]
  if(tipo==='avanzar'||tipo==='reanudar') {
    const utcMs=Math.max(e.reloj.utcMs,p.utcMs??0)
    const delta=tipo==='avanzar'?p.seg:Math.min(28800,(utcMs-e.reloj.utcMs)/1000)
    r.reloj={cultivoSeg:e.reloj.cultivoSeg+delta,utcMs}
    for(const x of Object.values(plantas)) {
      const fases=casos.especies.find(t=>t.id===x.especie).fasesSeg
      const fin=x.etapa===0?fases[0]+fases[1]+fases[2]:x.etapa===1?fases[3]:fases[4]
      x.desarrolloSeg=Math.min(fin,x.desarrolloSeg+delta)
      if(x.desarrolloSeg===fin) {
        x.fase=['lista_para_cajon','lista_para_enmacetar','lista_para_venta'][x.etapa]
        x.arraigada=x.etapa===2
      }
      if(x.id===p.brote) x.broteConfirmado=true
    }
    if(p.hito) r.eventos.push({tipo:p.hito,datos:{}})
  } else if(tipo==='sembrar') {
    const lote=e.logistica.lotes[p.lote]
    if(!lote) return {ok:false,codigo:'SIN_STOCK'}
    plantas[p.id]={id:p.id,lote:p.lote,especie:lote.especie,fase:'sembrada',semillaVisual:casos.semilla,
      desarrolloSeg:0,salud:98,etapa:0,hogar:{luz:['sol','parcial'],riego:'regular'},sintomas:[]}
    r.consumos.push({id:p.fuente||p.lote,cantidad:1,unidad:'u'})
    r.traslados.push({id:p.id,origen:null,destino:p.destino})
  } else if(tipo==='regar') {
    r.consumos.push({id:p.fuente,cantidad:p.cantidad,unidad:'mL'})
  } else if(tipo==='trasplantar') {
    if(!['lista_para_cajon','lista_para_enmacetar','en_mano'].includes(f.fase)) return {ok:false,codigo:'ETAPA'}
    r.traslados.push({id:p.id,origen:f.ubicacion,destino:p.destino})
    if(p.destino.soporte.startsWith('mano.')) f.fase='en_mano'
    else {
      f.etapa++
      f.fase='trasplantada'
      f.desarrolloSeg=0
    }
  } else if(tipo==='cosechar') {
    r.cosechas=[{id:p.cosecha,origen:p.id,gramos:p.gramos,apta:true,destino:p.destino}]
  } else return {ok:false,codigo:'INCOMPATIBLE'}
  return r
}
