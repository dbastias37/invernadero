import {archivoLocal} from '../respaldo.js'
import {esDemo} from '../demo/edicion.js'
import {verde,gris,tinta,papel,suave,borde,teja} from './ventana.js'
const sesiones=new WeakMap()
export function archivo({ctx,caja,ui,avisar}){
 const e=ctx.juego.leer()
 let ficha=sesiones.get(ctx)
 if(!ficha||ficha.id!==e.id){
  ficha={id:e.id,datos:archivoLocal(ctx,avisar)}
  sesiones.set(ctx,ficha)
 }
 const {usar,pendiente}=ficha.datos
 const {txt,boton,cabecera,tarjeta,icono,pintar}=ui
 pintar(()=>{
  cabecera('archivo','Mis archivos','Copias y partidas')
  txt('Día '+e.dia,1214,42,21,verde,700,192,'right')
  tarjeta(40,107,1180,468,14)
  txt('Archivo de la florería',76,152,31,verde,700,524,'left',true)
  txt(e.nombre,1181,152,23,gris,700,552,'right',false,true)
  caja(75,193,1106,1,borde)
  if(pendiente){
   txt('¿Abrir '+pendiente.nombre+' en el día '+pendiente.dia+'?',76,280,34,tinta,700,1090)
   txt('Solo cambiará el espacio '+ctx.juego.espacio+'. Al recargar, elígelo en Campañas.',76,347,24,gris)
   boton('cancelar','Conservar partida',78,440,317,58,()=>usar('cancelar'),{fondo:papel,letra:verde})
   boton('confirmarArchivo','Confirmar carga',427,440,317,58,()=>usar('confirmar'),{fondo:teja})
   return
  }
  const acciones=[
   ['exportar','Guardar una copia','Descarga la campaña completa con todas sus sucursales.'],
   ['importar','Abrir una copia','Recupera el progreso desde un archivo JSON de este juego.'],
   ['recuperar','Volver a la anterior','Recupera tu partida después de probar otro archivo.'],
   ['muestra','Probar el día 4',esDemo()?'Seis cultivos maduros y goteo en la florería de barrio.':'Seis cultivos maduros, goteo, obras y viajes disponibles.']
  ]
  acciones.forEach(([op,nombre,descripcion],i)=>{
   const y=227+i*84
   boton(op,nombre,75,y,328,58,()=>usar(op),{icono:op,fondo:i?i===3?'#ffdfa8':suave:verde,letra:i?verde:papel,n:21})
   txt(descripcion,439,y+30,21,tinta,400,736)
  })
  icono('recuperar',62,625,24,gris)
  txt('Las copias se guardan en tu equipo.',88,626,19,gris)
 })
}
