import {group,box,green,pi} from '../art.js'
import {limpiar} from '../estudio/malla.js'
import {compostera} from './modelosCompost.js'
import {instalada,maduracion} from './compostaje.js'

export function crearCompost(ctx,padre){
 const base=group(padre,19.76,0,6.6);base.rotation.y=-pi/2
 box(base,0x857561,0,.029,0,.649,.049,.68,.013)
 for(const t of [-1,1])box(base,green,.221*t,.064,0,.062,.05,.572,.009)
 const sitio=group(base,0,.089,0)
 ctx.compostera=sitio
 let avance=0,termino=false,equipo,p
 function dibujar(){
  const actual=instalada(ctx.datos.compras)
  sitio.visible=!!actual
  if(actual!==equipo){
   if(p){limpiar(p.g);p.g.removeFromParent()}
   equipo=actual
   p=equipo&&compostera(sitio,equipo.nivel)
   avance=0;termino=false
   sitio.updateWorldMatrix(true,true)
  }
  if(!equipo)return
  const e=ctx.juego.leer(),c=e.vivero.compost,paso=c?.paso||0
  const valor=maduracion(c,e.tiempo,e.id==='ensayo-compost')
  const gesto=termino?0:avance
  p.actualizar(paso===0?1-gesto:0,paso===1?gesto:0,paso===2?gesto:0,valor,
   paso===0?(e.vivero.restosOrganicos||ctx.util==='bolsa0'?Math.min(1,gesto*3):0):1)
 }
 function soltar(){avance=0;termino=false;dibujar()}
 function foco(){
  if(ctx.ctrl.player.x<16.9||ctx.ctrl.moving||ctx.enModal)return
  if(!equipo){
   if(ctx.ray.intersectObject(base,true).some(h=>h.distance<2.8)&&!ctx.util)return {id:'sitio-compost',prioridad:57,texto:'Base para compostera · Pídela en Casa&Jardín, sección Equipos.'}
   return
  }
  if(!ctx.ray.intersectObject(sitio,true).some(h=>h.distance<2.8))return
  const e=ctx.juego.leer(),s=e.vivero,c=s.compost||{paso:0},n=c.paso
  const hojas=ctx.util==='bolsa0',practica=e.id==='ensayo-compost'
  const aviso=texto=>({id:'compost',prioridad:98,texto})
  const progreso=maduracion(c,e.tiempo,practica)
  if(n===2&&progreso<1)return {...aviso(c.enriquecido?'Compostera electrónica · Procesando la mezcla':'Compost en reposo · Espera a que se llene la barra verde'),maduracion:progreso}
  if(hojas&&n!==0)return aviso('Hay una tanda dentro. Guarda la bolsa para después.')
  if(ctx.util&&!hojas)return aviso(ctx.util==='bolsa3'?'La greda va al basurero.':'Deja lo que llevas para usar la compostera.')
  if(practica&&c.tutorialCompleto)return aviso('Tutorial completado · 3 L de compost en el saco de sustrato.')
  if(n===0&&!hojas&&!s.restosOrganicos)return aviso(equipo.nombre+' vacía · Reúne hojas, restos de poda o de cosecha.')
  const cargar=hojas?'Vaciar la bolsa de hojas':'Cargar restos vegetales'
  return {id:'compost-'+n,prioridad:100,fijar:true,movimiento:n===1?'lateral':'abajo',
   get progreso(){return avance},get maduracion(){return n===2&&!avance?1:undefined},
   texto:['Arrastra hacia abajo · '+cargar+(equipo.automatica?' e iniciar el ciclo automático':''),
    'Arrastra de lado · Girar la manivela para airear la mezcla',
    'Compost listo · Arrastra hacia abajo para recoger 3 L'+(c.enriquecido?' de compost enriquecido':'')][n],
   gesto({dx,dy}){
    if(termino)return
    avance=Math.max(0,Math.min(1,avance+(n===1?Math.abs(dx):dy)/(n===1?172:82)))
    dibujar()
    if(avance<1)return
    termino=true
    ctx.guardar()
    const r=ctx.juego.accion('compostar',{paso:n,hojas})
    if(r.ok){
     const m=ctx.juego.leer().mundo
     if(hojas){ctx.datos.obras.avance.bolsa0=1;ctx.equipar(null);ctx.llegada?.revisar()}
     if(n===2){Object.assign(ctx.datos.compras,m.compras);ctx.recibirEquipo()}
     ctx.guardar();ctx.sonido('hoja')
    }
    ctx.avisar(r.mensaje)
   },soltar}
 }
 return {foco,dibujar}
}
