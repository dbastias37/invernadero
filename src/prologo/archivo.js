import {archivoLocal} from '../respaldo.js'
import {esDemo} from '../demo/edicion.js'
const sesiones=new WeakMap()
export function archivo({ctx,caja,texto,boton,avisar}){
 const e=ctx.juego.leer()
 let ficha=sesiones.get(ctx)
 if(!ficha||ficha.id!==e.id){
  ficha={id:e.id,datos:archivoLocal(ctx,avisar)}
  sesiones.set(ctx,ficha)
 }
 const {usar,pendiente}=ficha.datos
 const tinta='#194c3d',papel='#fffdf7',teja='#ad4e35'
 caja(35,157,1190,507,papel,18)
 texto('Archivo de la florería',74,214,42,tinta,'bold serif')
 texto(e.nombre+'   /   Día '+e.dia,1180,215,25,tinta,'bold',530,'right')
 caja(76,250,1104,2,'#d5ddca')
 if(pendiente){
  texto('¿Abrir '+pendiente.nombre+' en el día '+pendiente.dia+'?',76,330,35,tinta,'bold serif',1080)
  texto('Solo cambiará el espacio '+ctx.juego.espacio+'. Al recargar, elígelo en Campañas.',76,406,25)
  boton('cancelar','Conservar partida',78,508,317,64,()=>usar('cancelar'),'#ebe5cf',tinta)
  boton('confirmarArchivo','Confirmar carga',427,508,317,64,()=>usar('confirmar'),teja)
  return
 }
 const acciones=[
  ['exportar','Guardar una copia','Descarga la campaña completa con todas sus sucursales.'],
  ['importar','Abrir una copia','Recupera el progreso desde un archivo JSON de este juego.'],
  ['recuperar','Volver a la anterior','Recupera tu partida después de probar otro archivo.'],
  ['muestra','Probar el día 4',esDemo()?'Seis cultivos maduros y goteo en la florería de barrio.':'Seis cultivos maduros, goteo, obras y viajes disponibles.']
 ]
 acciones.forEach(([op,nombre,descripcion],i)=>{
  const y=280+i*92
  boton(op,nombre,75,y,342,65,()=>usar(op),i===3?'#efbd65':tinta,i===3?tinta:papel,25)
  texto(descripcion,451,y+34,24,tinta,'',726)
 })
}
