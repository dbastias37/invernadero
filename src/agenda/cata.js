import {etapa,espacioParaCita,compatible} from '../barrio/jornada.js'
import {apta} from '../campana/caja.js'
import {porClave,comercial} from '../vivero/catalogo.js'
import {incluyeEspecie} from '../demo/catalogo.js'

// Una recomendación por nivel y sucursal. No comprometer la primera venta,
// una planta reservada ni la fecha de otro vecino.
export function referido(a,v,clave){
 const s=a.mercado,f=porClave.get(clave)
 if(!s||!f||!a.ventas||a.cliente||!incluyeEspecie(clave))return
 const nivel=etapa(s).nivel,venta=comercial(f)
 if(venta.nivel!==nivel||s.referidosCata?.[nivel])return
 if(!Object.values(v.plantas).some(p=>p.clave===clave&&!p.muerta&&apta(p)))return
 if([...s.retiros,...s.encargos].some(q=>compatible(venta,q)))return
 if(!espacioParaCita(s,a.dia+1))return
 return {accion:'referido',dia:a.dia+1,nivel,clave,especie:venta.id,tipo:'pedido',n:1}
}
