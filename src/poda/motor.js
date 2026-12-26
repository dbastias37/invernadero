import {formar,costeHoja,cargar,consejoPoda} from './formacion.js'
import {prepararRescate} from '../cuidados/motor.js'
import {hueco,macetas} from '../aereas/catalogo.js'
import {altura} from '../aereas/motor.js'
import {ramifica} from '../aereas/ramas.js'
import {follaje} from '../aereas/follaje.js'
import {tejido,detalleCercano} from '../vivero/tejido.js'
import {porClave} from '../vivero/catalogo.js'
import {limpiar} from '../estudio/malla.js'
import {zonasVisibles} from './follaje.js'
import {ubicar,impedimento} from './estado.js'

export function copa(p,visor=false){
 const e=porClave.get(p.clave)
 return tejido(e,{pose:p.edad,semillaVisual:p.semillaVisual,variante:p.variante||0,
  ejemplar:visor||p.formacion?p:null,nudos:visor?[]:null,detalle:visor,lod:visor?detalleCercano(p,e):1,recorrido:!visor,estres:p.agua<e.humedad[0]?.63:0},true)
}

// Se reconstruyen las claves del ejemplar confirmado. El puntero no puede
// inventar órganos ni conceder salud, cambiar el diagnóstico o dar el alta.
function comprobar(s,p,id){
 let g
 if(ramifica(p)){
  const h=hueco(s,p.lugar),m=macetas[h?.i]
  if(!m||!h.f.pos)return
  g=follaje(p,m.r,altura(h.f,h.j),m.pared).g
 }else g=copa(p)
 const zonas=zonasVisibles(g,p),z=zonas.get(id)
 limpiar(g)
 if(!z)return
 const afectadas={...p.hojasAfectadas}
 if(z.grado)for(const otra of zonas.values())if(otra.grado)afectadas[otra.id]=otra.grado
 return {grado:z.grado,afectadas,quedan:zonas.size-1}
}

export function podarRama(s,{lugar,id,rama,nudo},reservas=[]){
 if(reservas.some(r=>r.lugar===lugar))return {error:'Termina la venta antes de podar.'}
 const p=ubicar(s,lugar,id)
 if(!p||p.id!==id||p.lugar!==lugar)return {error:'El ejemplar cambió de lugar.'}
 const error=impedimento(p)
 if(error)return {error}
 const r=formar(p,porClave.get(p.clave),rama,nudo)
 if(!r.error)s.restosOrganicos=(s.restosOrganicos||0)+1
 return r
}

export function podarHoja(s,{lugar,id,hoja},reservas=[]){
 if(reservas.some(r=>r.lugar===lugar))return {error:'Termina la venta antes de podar.'}
 if(lugar==='rescate'&&!s.vecinal?.paciente)prepararRescate(s)
 const p=ubicar(s,lugar,id)
 if(!p||p.id!==id||p.lugar!==lugar)return {error:'El ejemplar cambió de lugar.'}
 const error=impedimento(p)
 if(error)return {error}
 if(typeof hoja!=='string'||p.hojasCortadas?.includes(hoja))return {error:'Selecciona una hoja que siga en la planta.'}
 const z=comprobar(s,p,hoja)
 if(!z)return {error:'Ese corte ya no está disponible.'}
 if(!z.quedan)return {error:'Conserva la última pieza para que la planta pueda crecer.'}
 p.hojasCortadas??=[]
 p.hojasCortadas.push(hoja)
 if(z.grado){
  const antes=p.salud??100
  // El beneficio es limitado por ejemplar, independientemente de si tiene
  // ocho hojas grandes o cientos de hojas pequeñas.
  const mejora=Math.min(2*z.grado,12-(p.sanadaPorPoda||0),100-antes)
  p.salud=antes+mejora
  p.sanadaPorPoda=(p.sanadaPorPoda||0)+mejora
  if(p.cuidados)p.cuidados.estres=Math.max(0,(p.cuidados.estres||0)-z.grado)
  // Fijar el daño remanente a las hojas que ya existían. Un brote posterior
  // al saneamiento sólo acusa las condiciones que sigan activas.
  delete p.danoFoliar
  p.hojasAfectadas=z.afectadas
  const aviso=p.cuidados?.foco?' · Sigue el tratamiento del carro.':''
  return {mensaje:'Saneamiento'+(mejora?' · Salud +'+Number(mejora.toFixed(1)):'')+aviso}
 }
 if(!p.caso&&lugar!=='rescate'&&lugar!=='vecinal')cargar(p,costeHoja(z.quedan+1))
 return {mensaje:consejoPoda(p)||'Poda de forma · Corte guardado.'}
}
