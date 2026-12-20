import {group} from '../art.js'
import {direcciones,gancho,parada} from './llaves.js'
import {crearCorreo} from './correo.js'
import {libretaViaje} from './libreta.js'
import {ambientar} from './rincones.js'

const moneda=n=>'$'+n.toLocaleString('es-CL')
const pistas={
 hoja:'El local original',
 placita:'La feria pide lotes y plantas para la huerta',
 pasaje:'En los balcones prefieren plantas compactas y colgantes'
}
export function crearBarrios(ctx){
 const raiz=group(ctx.scene)
 raiz.name='Sucursales del barrio';raiz.visible=false
 const llavero=parada(raiz),correo=crearCorreo(ctx,raiz),libreta=libretaViaje(ctx,raiz)
 let barrio,entorno,firma,caduca=0,avance=0,hecho=false
 function soltar(){
  hecho=false;avance=0;llavero.mover(-1,0,false)
 }
 function iniciar(){
  const sede=ctx.juego.leer().sede||'hoja'
  raiz.visible=true
  soltar();firma=null
  if(barrio!==sede){
   entorno?.retirar()
   entorno=ambientar(raiz,sede)
   barrio=sede
  }
  correo.iniciar()
  libreta.iniciar(sede)
  llavero.rotular(direcciones.map(id=>ctx.destino(id)))
 }
 function salir(){
  soltar();firma=null;raiz.visible=false
 }
 function foco(){
  const carta=correo.foco()
  if(carta)return carta
  const informe=libreta.foco()
  if(informe)return informe
  const i=gancho(ctx.ray.ray)
  if(i<0)return
  const id=direcciones[i]
  libreta.mirar(id)
  const objeto=ctx.ctrl.moving
  const lugar=objeto&&ctx.juego.leer().vivero?.plantas?.[objeto.id]?objeto.id:undefined
  const d=ctx.destino(id,lugar)
  const bloqueo=ctx.util?'Q · Devuelve la herramienta':objeto&&!lugar?'Solo puedes trasladar una maceta con planta':d.pendiente
  const firmar=firma===id&&!d.alquilada
  const accion=d.actual?'Estás aquí':bloqueo||(
   d.alquilada?'Tira de la llave hacia abajo'+(lugar?' con la maceta':' para viajar'):
   firmar?'Suelta y arrastra a la derecha para firmar · '+moneda(d.precio):
   'Tira hacia abajo para revisar el arriendo · '+moneda(d.precio))
  const detalle=[d.nombre,pistas[id],d.alquilada?d.resumen:'Depósito '+moneda(d.precio),d.actual?'':bloqueo].filter(Boolean).join(' · ')
  return {
   id:'llave-'+id,prioridad:105,fijar:true,
   texto:d.nombre+' · '+accion+' · E Ver detalles',progreso:avance,
   usar:()=>{libreta.mirar(id,true);ctx.avisar(detalle)},
   gesto({dx,dy,inicio}){
    if(hecho)return
    if(inicio)libreta.mirar(id,true)
    if(d.actual||bloqueo){
     if(inicio)ctx.avisar(detalle)
     return
    }
    if(inicio&&!firmar)firma=null
    avance=Math.max(0,Math.min(1,avance+(firmar?dx/118:dy/86)))
    llavero.mover(i,avance,firmar)
    if(avance<1)return
    hecho=true
    // Un nuevo arrastre, en otro eje, confirma el arriendo.
    if(!d.alquilada&&!firmar){
     firma=id;caduca=16;ctx.sonido?.('hoja')
     ctx.avisar(d.vecina?'Tu vecina · «'+d.vecina+'»':pistas[id]+' · Arriendo '+moneda(d.precio)+' · Suelta y desliza a la derecha para firmar')
     return
    }
    firma=null
    const r=ctx.viajar(id,lugar)
    if(!r.ok)ctx.avisar(r.mensaje)
   },soltar
  }
 }
 function paso(dt){
  correo.paso()
  libreta.paso(dt)
  entorno?.paso(dt)
  if(firma&&((caduca-=dt)<=0||direcciones[gancho(ctx.ray.ray)]!==firma))firma=null
 }
 function objetivo(){
  const {x,z}=ctx.ctrl.player
  if(x<0&&correo.pendiente)return 'Carta de la oficina · Busca el sobre a la izquierda del llavero'
  if(x<0&&z>7)return 'Consulta el parte a la derecha de las llaves · Puedes viajar con una maceta'
 }
 return {iniciar,foco,paso,salir,objetivo}
}
