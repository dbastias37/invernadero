import {exigir,idNuevo,emitir,local,lugar,registro,valores,asiento} from './base.js'
import {edificio,fundar} from './espacio.js'
import {arbol,accesible,trasladar,destino,objeto,existencias,abrir} from './stock.js'
import {enferma} from './ventas.js'

export function nuevaSede(id) {
  return {id,edificio:edificio(),techos:{},cartel:'cerrado',protegida:true,
    atencionSeg:0,hitos:{},restauracion:{},margenes:{},subgrupos:{}}
}
export function gestionarSede(ctx,p) {
  const {c,e}=ctx,l=e.logistica,s=local(e)
  switch(c.tipo) {
    case 'habilitar_riego': {
      const o=existencias(e,'mejora.riego')[0]
      exigir(o,'SIN_STOCK')
      abrir(o)
      o.instalado=true
      s.hitos.riego=true
      trasladar(ctx,o,lugar(e,'instalado'))
      return emitir(ctx,'riego_habilitado')
    }
    case 'arrendar': {
      exigir(['la-placita','pasaje-claro'].includes(p.sede)&&!l.sedes[p.sede])
      exigir(s.hitos.riego&&valores(s.margenes).filter(x=>x>0).length>=3,'ETAPA')
      asiento(ctx,'deposito',-2500000,p.sede)
      l.sedes[p.sede]=nuevaSede(p.sede)
      fundar({...e,sede:p.sede})
      return emitir(ctx,'sede_arrendada',{id:p.sede})
    }
    case 'cambiar_sede': {
      const siguiente=registro(l.sedes,p.sede)
      exigir(p.sede!==e.sede&&Object.keys(l.gestos).length===0,'ETAPA')
      s.protegida=true
      s.cartel='cerrado'
      e.sede=p.sede
      siguiente.protegida=false
      return emitir(ctx,'sede_activa',{origen:s.id,destino:p.sede})
    }
    case 'enviar_traslado': {
      registro(l.sedes,p.sede)
      exigir(p.sede!==e.sede)
      const o=accesible(e,objeto(e,p.id))
      exigir(!o.fijo&&!o.instalado&&!['paquete','planta','cajon','mueble'].includes(o.tipo))
      for(const x of arbol(e,o)) {
        exigir(!l.ofertas[x.id]&&!x.reserva&&!x.gesto&&!x.retenido,'OCUPADO')
        if(x.tipo==='planta') exigir(!enferma(e.cultivo.plantas[x.id]),'ETAPA')
      }
      const id=idNuevo(l,'envio')
      l.envios[id]={id,origen:e.sede,destino:p.sede,objeto:o.id,estado:'en_ruta'}
      trasladar(ctx,o,lugar(e,'envio'))
      return emitir(ctx,'traslado_enviado',l.envios[id])
    }
    case 'recibir_traslado': {
      const a=registro(l.envios,p.envio)
      exigir(a.destino===e.sede&&a.estado==='en_ruta','ETAPA')
      const o=objeto(e,a.objeto)
      for(const x of arbol(e,o)) {
        if(x.tipo==='planta') exigir(!enferma(e.cultivo.plantas[x.id]),'ETAPA')
        if(x!==o) x.ubicacion={...x.ubicacion,sede:e.sede}
      }
      trasladar(ctx,o,destino(e,o,p.destino))
      a.estado='recibido'
      return emitir(ctx,'traslado_recibido',a)
    }
  }
}
