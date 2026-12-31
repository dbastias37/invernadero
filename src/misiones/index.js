import {letra} from '../menu/opciones.js'
import {crearDiario} from './panel.js'
import {jornada} from './jornada.js'

export function crearMisiones(ctx,pasoLibre){
 const {juego,ctrl,datos,ventas,obras,huerto,feria,cuidados,aereas,cosechas,fotones,reparto,auxilio}=ctx
 let anterior,proxima=0,grupos=[]
 function leer(forzar=false){
  const e=juego.leer(),ahora=performance.now()
  // Los movimientos del jugador y las máscaras de obra pueden cambiar sin
  // crear una revisión. No recorrer el vivero en cada fotograma.
  if(!forzar&&ahora<proxima&&e?.id===anterior?.id&&e?.dia===anterior?.dia&&e?.sede===anterior?.sede)return grupos
  anterior=e;proxima=ahora+230
  const util=ctx.util||ctrl.moving?.id
  const enObras=['escoba','llave','plumilla','rodillo','isla-1','bolsa0','bolsa3'].includes(util)
  const salon=ctrl.player.x<8.4
  const tareas=obras.trabajos(!ctx.tactil&&ctx.prefs.ayudas)
  const extras=[
   ['auxilio','Ayuda de Cata',auxilio.objetivo(),true],
   ['aereas','Macetas colgantes',aereas.objetivo(),true],
   ['feria','Puesto de feria',!e.cliente?.feria&&feria.objetivo(),!!util],
   ['luz','Iluminación',fotones.objetivo(),true],
   ['cuidados','Carro de cuidados',!e.vivero.vecinal?.paciente&&cuidados.objetivo(),!!util],
   ['cosecha','Cosecha',cosechas.objetivo(),!!util]
  ]
  const puesto=ventas.estadoMostrador()
  grupos=jornada(e,{
   gata:{...ctx.amiga.gato.position,y:.24,nombre:'Amiga'},
   ...puesto,datos,salon,util,carro:cuidados.destino(),juntoCompost:Math.hypot(ctrl.player.x-19.76,ctrl.player.z-6.6)<2.5,cliente:ctx.barrio?.posicion,tactil:ctx.tactil,enObras,obras:tareas,pistaObra:enObras?obras.objetivo():'',
   accion:letra(ctx.prefs.teclas.KeyE||'KeyE'),hora:ctx.clock.natural,cepellon:huerto.llevaCepellon,turba:huerto.destinoTurba(),
   caja:ctx.objects.get('caja').parent?.id==='mostrador',acceso:pasoLibre(),
   reparto:reparto.objetivo(),feria:e.cliente?.feria&&feria.objetivo(),otras:extras
  })
  return grupos
 }
 return {leer,reiniciar(){anterior=null;proxima=0},diario:crearDiario(ctx,leer)}
}
