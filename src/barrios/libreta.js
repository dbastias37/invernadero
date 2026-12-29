import {rotular} from '../idioma/impresion.js'
import {group,box,pi,batch,ball,wood,iron,ivory,copper,sign} from '../art.js'
import {litros,resumen} from './parte.js'
import {direcciones} from './llaves.js'

const x=-3.74,y=1.61,z=10.024
const tinta='#204940',lacrado='#913a21'
const moneda=n=>'$'+n.toLocaleString('es-CL')
function papel(map,titulo,barrio,lineas,pie){
 const {width:w,height:h}=map.image,b=map.image.getContext('2d')
 b.fillStyle='#fff0cf';b.fillRect(0,0,w,h)
 function texto(t,x,y,size,ancho,color=tinta,centrar=false){
  b.fillStyle=color;b.font='bold '+size+'px '+(size<65?'DMInvernadero,Arial,sans-serif':'JardinHoja,Georgia,serif')
  b.textBaseline='middle';b.textAlign=centrar?'center':'left';b.fillText(rotular(t),x,y,ancho)
 }
 texto(titulo,w/2,h*.115,87,w*.92,tinta,true)
 texto(barrio,w/2,h*.184,50,w*.91,lacrado,true)
 let pos=h*.253
 for(const linea of lineas){
  if(typeof linea==='string'){
   b.fillStyle=tinta;b.fillRect(34,pos-40,w-68,80)
   texto(linea,w/2,pos,51,w-130,'#ffedc8',true)
  }else{
   const [label,valor,malo]=linea
   b.fillStyle='#d8c6a1';b.fillRect(50,pos+40,w-100,3)
   texto(label,60,pos,49,w*.68)
   b.textAlign='right';b.fillStyle=malo?lacrado:tinta;b.fillText(valor,w-62,pos,w*.25)
  }
  pos+=h*.068
 }
 if(Array.isArray(pie)){
  texto(pie[0],w/2,h*.856,42,w*.91,lacrado,true)
  texto(pie[1],w/2,h*.907,43,w*.91,lacrado,true)
 }else texto(pie,w/2,h*.928,43,w*.92,lacrado,true)
 map.needsUpdate=true
}
function pendientes(s){
 return [
  ['Piden agua',s.secas,s.secas>0],['Revisar salud',s.revision,s.revision>0],
  ['Retiros pendientes',s.encargos,s.encargos>0]
 ]
}
function datos(s,regreso){
 return [['Del almácigo al cajón',s.semillero],['Listas para maceta',s.macetas],
  regreso?['Flores nuevas',s.nuevas]:['En flor',s.flores],['Para cosechar',s.cosechas],['Agua de goteo',litros(s.ml)],...pendientes(s)]
}
function hojaSalida(s,d){
 const lineas=[...pendientes(s),d.nombre]
 if(d.alquilada){
  lineas.push(['Arriendo','Vigente'],['Para maceta',d.estado?.macetas||0],['Retiros',d.estado?.encargos||0])
 }else{
  lineas.push(['Jornadas con margen',Math.min(3,d.jornadas)+'/3',d.jornadas<3],
   ['Goteo instalado',d.riego?'Sí':'No',!d.riego],['Depósito',moneda(d.precio)])
  if(d.faltante)lineas.push(['Por reunir',moneda(d.faltante),true])
 }
 lineas.push(d.pendiente||'Puedes viajar')
 return lineas
}

export function libretaViaje(ctx,raiz){
 const base=group(raiz,x,y,z)
 base.rotation.y=pi
 box(base,wood(0x855036),0,-.43,0,.097,2.32,.077)
 box(base,wood(0x995332),0,0,.03,.954,1.309,.061,.027)
 box(base,ivory,0,0,.068,.885,1.204,.017)
 box(base,iron,0,.588,.097,.341,.084,.035,.01)
 box(base,copper,0,.55,.117,.336,.018,.018)
 for(const a of [-.13,.13])ball(base,copper,a,.597,.12,.014)
 batch(base)
 const hoja=sign(base,0,0,.082,.871,1.191,0,()=>{})
 const map=hoja.material.map
 let sede,clave,pagina,anterior='',tiempo=0,mov=0,hecho=false,lectura=''
 function imprimir(){
  const local=ctx.destino(sede)
  if(!local.estado)return
  const lugar=ctx.ctrl.moving?.id
  const d=ctx.destino(clave,lugar&&ctx.juego.leer().vivero?.plantas?.[lugar]?lugar:undefined)
  const parte=local.informe||local.estado
  const titulo=pagina?'Antes de salir':local.informe?'Parte de regreso':'Ronda de hoy'
  const etiqueta=local.nombre+' · Día '+(pagina?local.estado.dia:parte.dia)
  const lineas=pagina?hojaSalida(local.estado,d):datos(parte,local.informe)
  const pie=!pagina?'Pasa la hoja de lado para revisar el viaje.':
   d.vecina&&!d.pendiente?['Tu vecina · «Yo cuido la primera tienda.',lugar?'¡Esa maceta te acompaña!»':'¿Te llevas tu primera maceta?»']:'Las citas esperan en su local.'
  const firma=JSON.stringify([titulo,etiqueta,lineas,pie])
  if(anterior===firma)return
  anterior=firma
  papel(map,titulo,etiqueta,lineas,pie)
  lectura=pagina?[d.nombre,...(d.faltas||[]),local.estado.encargos+' retiros en esta tienda'].join(' · '):resumen(parte)
 }
 function soltar(){
  mov=0;hoja.rotation.z=0;hoja.position.x=0;hecho=false
 }
 function iniciar(id){
  sede=id;clave=direcciones.find(k=>k!==id)
  pagina=!ctx.destino(sede).informe
  soltar();imprimir()
 }
 function mirar(id,abrir=false){
  if(id===sede)return
  if(id!==clave||abrir){
   clave=id
   if(abrir)pagina=true
   imprimir()
  }
 }
 function paso(dt){
  if((tiempo-=dt)>0)return
  tiempo=.7
  if(ctx.ctrl.player.x<0&&ctx.ctrl.player.z>5.5)imprimir()
 }
 function foco(){
  const {origin:o,direction:d}=ctx.ray.ray
  if(o.x>=0||d.z<=0)return
  const t=(z-.082-o.z)/d.z
  if(t<.02||t>3.1||Math.abs(o.x+d.x*t-x)>.477||Math.abs(o.y+d.y*t-y)>.655)return
  return {id:'parte-viaje',prioridad:104,fijar:true,movimiento:'lateral',progreso:Math.abs(mov),
   texto:'Arrastra la hoja de lado · '+(pagina?'Ver el parte del local':'Antes de salir hacia '+ctx.destino(clave).nombre),
   usar:()=>ctx.avisar(lectura),
   gesto({dx}){
    if(hecho)return
    mov=Math.min(1,Math.max(-1,mov+dx/96))
    hoja.position.x=mov*.045;hoja.rotation.z=mov*.078
    if(Math.abs(mov)<1)return
    hecho=true;pagina=!pagina
    hoja.position.x=hoja.rotation.z=0
    imprimir();ctx.sonido?.('hoja')
   },soltar}
 }
 return {iniciar,paso,foco,mirar}
}
