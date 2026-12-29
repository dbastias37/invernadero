import {cobertura} from './cobertura.js'
import {barrido} from './barrido.js'
import {recogedor} from './escoba.js'
import {restosEnPiso} from './restos.js'

export function barrer(ctx,mundo,suelos,fin){
 const {ctrl,sonido}=ctx,pala=recogedor(mundo)
 let capa,d,actual,mirando
 function iniciar(datos){
  d=datos;d.barrido??={}
  for(const p of suelos){
   const id=p.id
   p.b=null
   if(d.avance[id]>=1)continue
   let fraccion=0
   if(!d.barrido[id]&&d.mascaras[id]){
    // El formato anterior sólo se lee aquí. El piso nuevo no tiene máscara.
    const m=cobertura(p.ancho,p.alto,p.area,32,90)
    m.cargar(d.mascaras[id]);fraccion=m.porcentaje()/100
   }
   p.b=barrido(id,p.fuera,d.barrido[id],fraccion,d.avance[id]||0)
  }
  if(suelos.some(p=>p.b))capa=restosEnPiso(mundo,suelos,pala)
 }
 function dejar(){
  if(actual){
   actual.b.parar();capa?.dibujar(actual,false)
   if(suelos.every(p=>!p.b||p.b.terminado)){capa?.quitar();capa=null}
   actual=null
  }
  pala.mostrar(null)
 }
 function salir(){
  dejar();capa?.quitar();capa=null;d=mirando=null
  for(const p of suelos)p.b=null
 }
 function activar(p){
  if(actual!==p){dejar();actual=p}
  const {x,z}=ctrl.player
  p.b.orientar(Math.atan2(x-p.cx,z-p.cz))
 }
 function foco(p,xy){
  const {b,id}=p
  if(!b||b.terminado)return null
  const x=p.x+xy.x-p.ancho/2,z=p.z+xy.y-p.alto/2
  const distancia=Math.hypot(ctrl.player.x-p.cx,ctrl.player.z-p.cz)
  const mira=Math.hypot(x-p.cx,z-p.cz)
  if(ctx.util!=='escoba')return !ctx.util&&mira<.57?{id,prioridad:12,texto:'Elige la escoba en la rueda del Taller'}:null
  if(mira>.82||distancia>1.55||distancia<.39)return {id,prioridad:52,
   texto:distancia<.39?'Da un paso atrás para barrer':mira>.82?'Apunta a la tierra y las hojas':'Acércate al montón para barrer'}
  mirando=p
  const progreso=(b.movidos+b.recogidos)/(2*b.restos.length)
  const texto=b.lista?'Empuja los restos hacia la pala de la izquierda':'Arrastra a la izquierda para barrer · Suelta para volver'
  return {id,prioridad:76,movimiento:'izquierda',fijar:true,texto,progreso,gesto:g=>{
   if(ctx.util!=='escoba'||p.b!==b||b.terminado)return
   if(actual!==p)activar(p)
   b.gesto(g.dx,g.dy)
  },soltar:()=>{b.soltar();ctx.guardar()}}
 }
 function paso(dt,modelo){
  const {x,z,yaw}=ctrl.player
  const visible=modelo&&ctx.util==='escoba'&&!ctx.enModal&&!ctrl.moving&&!ctx.llegada?.cine
  // Una pasada rápida puede llegar completa entre dos cuadros. Darle tiempo
  // al cabezal para alcanzarla aunque la mira ya esté volviendo al otro lado.
  const enCurso=actual&&(actual.b.activo||actual.b.terminado&&actual.b.q.salida<1)
  const p=enCurso?actual:mirando
  mirando=null
  if(!visible){dejar();if(modelo)modelo.visible=false;return}
  modelo.visible=true
  const altura=ctx.camera.position.y
  if(!p||p.fuera!==(x<0)||Math.hypot(x-p.cx,z-p.cz)>1.62){
   dejar()
   modelo.position.set(x,0,z);modelo.rotation.y=yaw
   modelo.pose(.49,-.73,-.43,.16,0,0,altura)
   return
  }
  activar(p)
  const {b,id}=p,{q}=b,terminado=b.terminado
  const {cambio,roce,dibujar}=b.avanzar(dt)
  if(roce)sonido('escoba')
  const dist=Math.hypot(x-p.cx,z-p.cz)
  modelo.rotation.y=b.angulo
  modelo.position.set(p.cx+Math.sin(b.angulo)*dist,p.y,p.cz+Math.cos(b.angulo)*dist)
  modelo.pose(q.x,q.z-dist,q.angulo,q.alto,q.presion,q.vx,altura-p.y)
  const giraPala=pala.base.rotation.y!==b.angulo&&b.recogidos>0
  pala.mostrar(p)
  if(dibujar||giraPala)capa.dibujar(p,true)
  if(!cambio)return
  if(!b.terminado){
   d.barrido[id]=b.guardar()
   d.avance[id]=b.recogidos/b.restos.length
  }else if(!terminado){
   d.mascaras[id]='1';d.avance[id]=1;delete d.barrido[id]
   fin()
  }
 }
 return {iniciar,salir,paso,foco}
}
