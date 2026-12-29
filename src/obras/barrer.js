import {cobertura} from './cobertura.js'
import {alcance,barrido,pasada,suficiente} from './barrido.js'
import {footprint,touches} from '../physics.js'
import {recogedor} from './escoba.js'
import {restosEnPiso} from './restos.js'

export function barrer(ctx,mundo,suelos,fin){
 const {ctrl,sonido,objects}=ctx,pala=recogedor(mundo)
 let capa,d,actual,mirando
 const mano={x:.49,z:-.73,alto:.16}
 function iniciar(datos){
  d=datos;d.barrido??={}
  for(const p of suelos){
   const id=p.id
   p.b=null
   if(d.avance[id]>=1)continue
   let fraccion=d.avance[id]||0
   if(!d.barrido[id]&&d.mascaras[id]){
    const m=cobertura(p.ancho,p.alto,p.area,32,90)
    m.cargar(d.mascaras[id]);fraccion=Math.max(fraccion,m.porcentaje()/100)
   }
   p.b=barrido(p,d.barrido[id],fraccion)
   const avance=p.b.avance()
   if(suficiente(avance))completar(p,avance)
   else if(avance>0)guardar(p,avance)
  }
  for(const fuera of [false,true])if(suficiente(progreso(fuera))){
   for(const p of suelos)if(p.b&&p.fuera===fuera)completar(p)
  }
  if(suelos.some(p=>p.b))capa=restosEnPiso(mundo,suelos,pala)
 }
 function guardar(p,avance=p.b.avance()){
  d.avance[p.id]=avance
  d.barrido[p.id]=p.b.guardar()
 }
 function completar(p,avance=d.avance[p.id]){
  // No sumar dos veces el margen de los sectores y el del piso completo.
  if(avance<1)(d.margenBarrido??={})[p.id]=1-avance
  capa?.completar(p)
  d.mascaras[p.id]='1';d.avance[p.id]=1;delete d.barrido[p.id]
  p.b=null
 }
 function progreso(fuera){
  let hecho=0,total=0,pendiente=false
  for(const p of suelos)if(p.fuera===fuera){
   if(p.b)pendiente=true
   hecho+=p.metros*((d.avance[p.id]||0)-(d.margenBarrido?.[p.id]||0));total+=p.metros
  }
  return pendiente?hecho/total:1
 }
 function destino(p){
  // Apuntar a un resto real y estable, incluso si queda sólo una esquina.
  return p.b?.restos.find(r=>!r.dentro&&r.tipo<2)||p.b?.restos.find(r=>!r.dentro)||p
 }
 function terminar(){
  const a=actual
  actual=null;pala.mostrar(null)
  if(!a||!a.monton.length)return
  for(const p of a.afectados)guardar(p)
  const ladoListo=suficiente(progreso(a.fuera))
  let cambio=false
  for(const p of suelos)if(p.fuera===a.fuera&&p.b&&(ladoListo||suficiente(d.avance[p.id]))){
   completar(p);cambio=true
  }
  capa.dibujar(a,true)
  if(suelos.every(p=>!p.b)){capa.quitar();capa=null}
  if(cambio)fin(a.fuera)
  else ctx.guardar()
 }
 // Si se encadenan pasadas o se cambia de herramienta, cerrar sólo el
 // recorrido que se recibió. No se añade distancia a un arrastre corto.
 function cerrar(){
  if(!actual)return
  actual.soltar()
  while(!actual.fin)actual.avanzar(.12)
  terminar()
 }
 function salir(){
  cerrar();capa?.quitar();capa=null;d=mirando=null
  for(const p of suelos)p.b=null
 }
 function foco(p,xy){
  const {id,fuera}=p
  if(!suelos.some(s=>s.fuera===fuera&&s.b))return null
  const x=p.x+xy.x-p.ancho/2,z=p.z+xy.y-p.alto/2
  if(ctx.util!=='escoba')return !ctx.util&&p.b?.restos.some(r=>!r.dentro&&Math.abs(x-r.x)<.15&&Math.abs(z-r.z)<.15)?
   {id,prioridad:12,texto:'Elige la escoba en la rueda del Taller'}:null
  const dist=Math.hypot(ctrl.player.x-x,ctrl.player.z-z)
  if(dist<.32||dist>1.65)return {id,prioridad:52,texto:dist<.32?'Da un paso atrás para barrer':'Apunta al piso más cerca de tus pies'}
  mirando={dist}
  const valor=progreso(fuera)
  return {id,continuidad:fuera?'barrerFrontis':'barrerSalon',prioridad:76,movimiento:'izquierda',fijar:true,
   texto:(fuera?'Frontis':'Salón')+' · '+Math.floor(valor*100)+' % · Arrastra a la izquierda para barrer · Suelta para recoger',
   progreso:valor,gesto:g=>{
    if(ctx.util!=='escoba'||!d)return
    if(actual?.suelto)cerrar()
    if(!actual){
     if(!suelos.some(s=>s.fuera===fuera&&s.b))return
     const muebles=fuera?[]:['isla-1','mostrador'].map(id=>objects.get(id)).filter(Boolean).map(footprint)
     actual=pasada(suelos,fuera,x,z,ctrl.player.yaw,(x,z)=>muebles.some(m=>touches(m,x,z,.006)))
    }
    actual.gesto(g.dx,g.dy)
   },soltar:()=>actual?.soltar()}
 }
 function paso(dt,modelo){
  const {x,z,yaw}=ctrl.player
  const visible=modelo&&ctx.util==='escoba'&&!ctx.enModal&&!ctrl.moving&&!ctx.llegada?.cine
  const mira=mirando
  mirando=null
  if(!visible){cerrar();if(modelo)modelo.visible=false;return}
  modelo.visible=true
  modelo.position.set(x,.004,z);modelo.rotation.y=yaw
  let presion=0,vx=0,giro=0
  if(actual&&(actual.fuera!==(x<0)||Math.hypot(x-actual.x,z-actual.z)>1.91))cerrar()
  if(actual){
   const a=actual,{q}=a
   if(a.avanzar(dt))sonido('escoba')
   pala.mostrar(a)
   if(a.dibujar)capa.dibujar(a)
   const c=Math.cos(yaw),s=Math.sin(yaw),dx=a.x-x,dz=a.z-z
   mano.x=dx*c-dz*s+q.x+(alcance-q.x)*q.salida
   mano.z=dx*s+dz*c+q.z*(1-q.salida)
   mano.alto=q.alto+.064*Math.sin(Math.PI*q.salida)
   presion=q.presion;vx=q.vx
   if(a.fin)terminar()
  }else{
   const k=1-Math.exp(-dt*16)
   mano.x+=((mira?alcance:.49)-mano.x)*k
   mano.z+=((mira?-mira.dist:-.73)-mano.z)*k
   mano.alto+=((mira?.095:.16)-mano.alto)*k
   giro=mira?0:-.43
  }
  modelo.pose(mano.x,mano.z,giro,mano.alto,presion,vx,ctx.camera.position.y-.004)
 }
 return {iniciar,salir,paso,foco,destino,progreso}
}
