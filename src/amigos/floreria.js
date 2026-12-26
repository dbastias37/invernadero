import ejemplo from '../campana/ejemplo.json' with {type:'json'}
import {crearCampana} from '../campana/index.js'
import {clavePartida,clavePlano} from '../campana/espacios.js'
import {identificador} from './pasaporte.js'

const prefijo=id=>'beta-'+id+'-'
export const dePrueba=(e,perfil)=>!!perfil&&!!e?.id?.startsWith(prefijo(perfil.id))

// Usa el escenario ya disponible en Archivo. Se reserva un espacio vacío por
// perfil. El plano y el ID son nuevos y nunca se reemplaza una campaña.
export function abrirFloreria(juego,perfil,almacen=localStorage){
 if(!perfil||juego.espacio)throw Error('Entra desde el menú principal con tu perfil de jardinero.')
 const lista=juego.listar()
 const previa=lista.find(m=>dePrueba(m.partida,perfil))
 if(previa)return juego.abrir(previa.n,previa.partida.id)
 const libre=lista.find(m=>!m.ocupado&&!m.temporal)
 if(!libre)throw Error('Necesitas un espacio de campaña libre. Conserva una copia antes de liberar uno.')
 const {estado,planos}=structuredClone(ejemplo)
 const id=estado.campana.id=prefijo(perfil.id)+identificador()
 estado.campana.nombre='Jardín de prueba'
 estado.campana.mundo.perfil.nombre=perfil.nombre
 const texto=JSON.stringify(estado)
 if(crearCampana({almacen:{getItem:()=>texto}}).leer()?.id!==id)throw Error('No se pudo preparar la florería.')
 const llave=clavePartida(libre.n),plano=clavePlano(id)
 if(almacen.getItem(llave)!==null)throw Error('El espacio ya está en uso. Prueba otra vez.')
 try{
  almacen.setItem(plano,JSON.stringify(planos.hoja))
  almacen.setItem(llave,texto)
 }catch{
  almacen.removeItem(plano)
  throw Error('Necesitas espacio libre en el navegador para guardar la prueba.')
 }
 return juego.abrir(libre.n,id)
}
