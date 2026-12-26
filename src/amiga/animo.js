// Las necesidades cambian en segundos de juego. Son parámetros de conducta,
// no duraciones biológicas. Se guardan por campaña junto con las raciones.
export const inicial=Object.freeze({
 hambre:.35,sed:.25,comida:2,agua:3,energia:.81,curiosidad:.67,
 confianza:.54,estres:.06,afecto:.47,juego:.57,saturacion:0
})
const limitar=v=>Math.max(0,Math.min(1,v))
const nombres={calma:'Tranquila',curiosa:'Curiosa',alegre:'Contenta',alerta:'Alerta',
 molesta:'Necesita espacio',cansada:'Con sueño',mimosa:'Mimosa',
 hambrienta:'Con hambre',juguetona:'Juguetona'}
const reposo=new Set(['siesta','descansar','pan','echada','vistazo','mimo'])
const olfato=new Set(['rastro','oliendo','curiosa','escuchar','vigilar'])
const mimos=new Set(['caricia','mimo','frotar','lenta','saludo'])
const pelota=new Set(['acecho','toque','jugar','carrera'])
export function comportamiento(estado){
 let emocion='calma',premio=0,alarma=0,pausa=0
 function reiniciar(datos){
  Object.assign(estado,inicial)
  if(datos)for(const k of Object.keys(inicial)){
   if(!Number.isFinite(datos[k]))continue
   estado[k]=(k==='agua'||k==='comida')?Math.floor(Math.max(0,Math.min(inicial[k],datos[k]))):limitar(datos[k])
  }
  premio=alarma=pausa=0;emocion='calma'
 }
 function novedad(susto=false){
  estado.curiosidad=limitar(estado.curiosidad+.15)
  if(susto){
   alarma=2.15
   estado.estres=limitar(estado.estres+.15*(1.26-estado.confianza))
  }
 }
 function acariciar(){
  if(estado.saturacion>.79||estado.estres>.76){
   estado.estres=limitar(estado.estres+.23)
   estado.saturacion=1
   emocion='molesta';pausa=2.2
   return false
  }
  estado.saturacion=limitar(estado.saturacion+.325)
  estado.confianza=limitar(estado.confianza+.052)
  estado.afecto=limitar(estado.afecto-.46)
  estado.estres=limitar(estado.estres-.18)
  premio=5.2;alarma=pausa=0
  return true
 }
 function recompensa(id){
  if(id==='comer'||id==='beber'){
   estado.estres=limitar(estado.estres-.15)
   estado.energia=limitar(estado.energia+.06)
   premio=6
  }
  if(id==='toque'){
   estado.juego=limitar(estado.juego-.22)
   estado.curiosidad=limitar(estado.curiosidad-.16)
   estado.energia=limitar(estado.energia-.033)
   premio=3.6
  }
 }
 function actualizar(dt,id,vel,jugando,cerca){
  const duerme=reposo.has(id),activo=jugando||pelota.has(id)
  const actividad=duerme?.41:1+vel*.42+(activo?.25:0)
  estado.hambre=limitar(estado.hambre+dt*actividad/207)
  estado.sed=limitar(estado.sed+dt*actividad/169)
  estado.energia=limitar(estado.energia+dt*(duerme?(id==='siesta'?.036:.009):-.0028*actividad-(activo?.005:0)))
  estado.saturacion=limitar(estado.saturacion-dt*(duerme?.06:.021))
  estado.afecto=limitar(estado.afecto+dt*(mimos.has(id)?-.059:.004))
  estado.estres=limitar(estado.estres+dt*(cerca>1&&!duerme?.062:duerme?-.087:-.029))
  estado.curiosidad=limitar(estado.curiosidad+dt*(olfato.has(id)?-.069:.011))
  estado.juego=limitar(estado.juego+dt*(duerme?.002:activo?0:.01))
  premio=Math.max(0,premio-dt);alarma=Math.max(0,alarma-dt);pausa=Math.max(0,pausa-dt)
  const deseo=estado.estres>.67||estado.saturacion>.96&&id!=='caricia'?'molesta':
   alarma>0?'alerta':activo?'juguetona':mimos.has(id)?'mimosa':
   id==='vistazo'?'curiosa':duerme||id==='bostezo'||estado.energia<.23?'cansada':
   id==='pedir'||estado.hambre>.75||estado.sed>.75?'hambrienta':
   premio>0?'alegre':id==='atenta'?'alerta':olfato.has(id)||estado.curiosidad>.84?'curiosa':
   estado.afecto>.76&&estado.confianza>.43?'mimosa':'calma'
  if(deseo!==emocion&&(!pausa||deseo==='alerta'||deseo==='molesta')){
   emocion=deseo;pausa=.72
  }
 }
 return {reiniciar,actualizar,acariciar,novedad,recompensa,get emocion(){return emocion},
  get nombre(){return emocion==='hambrienta'&&estado.sed>estado.hambre?'Con sed':nombres[emocion]}}
}
