import {alCambiar} from '../idioma/texto.js'
import {robotoLista} from '../plantipedia/tipo.js'
import {montarPizarra} from './soporte.js'
import {crearEditor} from './editor.js'
import {pintarMes} from './pizarra.js'
import {citas} from './comercio.js'
import {eventoEn,nombreEvento,rotuloFecha,mesDe} from './fechas.js'

export function crearAgenda(ctx){
 const lienzo=document.createElement('canvas')
 lienzo.width=1680;lienzo.height=1120
 const {grupo,textura,ubicar,apunta}=montarPizarra(ctx.scene,lienzo)
 const editor=crearEditor(ctx)
 let anterior=null,firma='',aviso=''
 function paso(){
  const e=ctx.juego.leer()
  if(!grupo.visible||!e||e===anterior)return
  anterior=e
  const lista=citas(e),{primero,ultimo}=mesDe(e.dia),eventos=[]
  for(let d=primero;d<=ultimo;d++)eventos.push(eventoEn(e,d)?.tipo)
  const clave=JSON.stringify([e.dia,eventos,lista.map(q=>[q.dia,q.tipo])])
  const hoy=eventoEn(e,e.dia),turnos=lista.filter(q=>q.dia===e.dia)
  const evento=hoy&&!hoy.terminado?nombreEvento[hoy.tipo]+(hoy.tipo==='nocturna'?' · 19:00':hoy.tipo==='rebajas'?' · −20 %':''):''
  aviso=[evento,turnos.length===1?nombreEvento[turnos[0].tipo]+' de '+turnos[0].nombre:turnos.length?turnos.length+' citas':''].filter(Boolean).join(' · ')
  if(firma===clave)return
  firma=clave
  pintarMes(lienzo,e,lista,e.dia)
  textura.needsUpdate=true
 }
 function iniciar(){
  anterior=null;firma=''
  ubicar(ctx.juego.leer().sede)
  grupo.visible=!ctx.juego.ensayo
  paso()
 }
 alCambiar(()=>{anterior=null;firma='';paso()})
 Promise.all([document.fonts?.ready,robotoLista]).then(()=>{anterior=null;firma='';paso()})
 function foco(rayo,h){
  if(ctx.enModal||ctx.ctrl.moving||ctx.util||!apunta(ctx.camera,undefined,rayo?.ray.direction)||!apunta(ctx.camera,(h||ctx.hit())?.hit?.distance,rayo?.ray.direction))return
  return {id:'agenda',prioridad:108,abrirAgenda:true,texto:'E · Agenda de la florería · '+rotuloFecha(ctx.juego.leer().dia),usar:editor.abrir}
 }
 return {iniciar,paso,foco,salir(){grupo.visible=false;anterior=null;editor.cerrar()},
  get abierta(){return editor.abierta},recordatorio(){paso();return aviso}}
}
