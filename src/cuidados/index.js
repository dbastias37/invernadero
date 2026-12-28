import {entregaVecinal} from './entrega.js'
import {malezaDe} from './malezas.js'
import {estadoLlamado,pasoVecinal} from '../agenda/vecinos.js'
import {rodar} from './carro.js'
import {Vector3,Box3,Ray} from 'three'
import {chorro} from '../agua/chorros.js'
import {alMundo} from '../agua/riego.js'
import {observacion} from './observacion.js'
import {anclar} from '../expansion/huella.js'
import {redDeAgua} from './conduccion.js'
import {porClave} from '../vivero/catalogo.js'
import {problemas} from '../cultivo/sanidad.js'
import {sintomaVecinal,montar,maquina,enMano,herramientas,centro,accesorio,frasco,rociador} from './puesto.js'
import {rescate,diagnostico,opciones} from './motor.js'

const marca='cuidados-'
const nombres=Object.fromEntries(herramientas.map(([k,n])=>[k,n]))
const pista=texto=>({texto,prioridad:86})
const clave=p=>p.lugar==='rescate'?'Tagete · Rescate':porClave.get(p.clave).nombre
const arrastre={bajar:'Arrastra ↓',subir:'Arrastra ↑',barrer:'Frota ↔',girar:'Gira en horizontal',rociar:'Barre las hojas ↔'}
const seleccion=['Una','Par','Cajón']

export function crearCuidados(ctx){
 const s=()=>ctx.juego.leer().vivero,actual=()=>ctx.util?.startsWith(marca)?ctx.util.slice(marca.length):null
 let puesto,activo=false,mano,progreso=0,hecho=false,alcance=0,revision=-1,modelo,delta=0
 let movimiento,bomba,red,mesa,mostrarCarro,mostrarBomba
 const propio=()=>!!ctx.datos.compras?.['salud.carro']
 const paciente=()=>s()?.vecinal?.paciente
 const entrega=entregaVecinal(ctx)
 const dosis=k=>{
  const p=paciente()
  return p&&(frasco(k)||rociador(k))&&pasoVecinal(p).util===k
 }
 const usos=k=>dosis(k)?1:s().cuidados?.stock[k]??12
 const salida=chorro(ctx.scene),origen=new Vector3(),destino=new Vector3()
 let tiempo=0,vertiendo=0
 const modelos=new Map(),piezas=new Map(),accesorios=new Map()
 function iniciar(){
  activo=true
  // El goteo antiguo se pagaba al abrir la válvula. El carro es una compra independiente.
  if(s().riego)ctx.datos.compras['salud.goteo']??=1
  puesto??=montar(ctx.scene)
  mesa??=observacion(ctx,puesto)
  bomba??=maquina(ctx.scene)
  red??=redDeAgua(ctx,bomba.raiz)
  mostrarCarro??=anclar(ctx,puesto.raiz,centro,7.6,1.2,.8)
  mostrarBomba??=anclar(ctx,bomba.raiz,12.77,7.15,.64,.62)
  ctx.datos.cuidados??={alcance:0}
  movimiento??=rodar(ctx,puesto,mostrarCarro.huella)
  alcance=ctx.datos.cuidados.alcance||0
  revision=-1;paso(0)
 }
 function soltar(){progreso=0;hecho=false;vertiendo=0;salida.parar()}
 function salir(){
  activo=false;soltar();movimiento?.cancelar()
  mesa?.limpiar();mostrarCarro?.(false);mostrarBomba?.(false);red?.limpiar()
  for(const o of piezas.values())o.removeFromParent()
  piezas.clear()
 }
 function tomar(k){
  if(!modelos.has(k))modelos.set(k,enMano(k))
  mano=modelos.get(k)
  if(k==='rescate')mano.actualizarRescate(rescate(s()))
  if(ctx.equipar(marca+k,mano))ctx.sonido('elegir')
 }
 function interactuar(id,texto,direccion,orden,largo=46){
  return {id:marca+id,prioridad:88,texto:arrastre[direccion]+' · '+texto,fijar:true,progreso,soltar,
   movimiento:direccion==='subir'?'arriba':direccion==='bajar'?'abajo':'lateral',
   gesto({dx,dy}){
    if(hecho)return
    const recorrido=direccion==='subir'?-dy:direccion==='bajar'?dy:Math.abs(dx)
    progreso=Math.min(1,progreso+Math.max(0,recorrido)/largo)
    if(progreso<1)return
    hecho=true
    const r=ctx.viveroAccion({tipo:'cuidar',...orden})
    ctx.avisar(r.mensaje)
    ctx.sonido(r.ok?['lavar','tratar','riego'].includes(orden.accion)?'agua':'hoja':'error')
    if(r.ok&&orden.accion==='adoptar')ctx.equipar(null)
   }}
 }
 function rueda(d){
  if(activo&&actual()==='carro'){movimiento.girar(d);return true}
  if(!activo||!rociador(actual())||!d)return false
  alcance=(alcance+(d>0?1:2))%3
  ctx.datos.cuidados.alcance=alcance
  ctx.avisar('Alcance · '+seleccion[alcance]+' · Solo plantas compatibles y aisladas.')
  return true
 }
 const local=new Ray(),contacto=new Vector3()
 const cuerpo=new Box3(new Vector3(-.6,.14,-.4),new Vector3(.6,.725,.41))
 const respaldo=new Box3(new Vector3(-.56,.72,-.4),new Vector3(.56,1.68,-.34))
 const asas=[-1,1].map(x=>new Box3(new Vector3(.54*x-.084,.72,-.25),new Vector3(.54*x+.084,1.08,.32)))
 const eje=new Vector3(0,1,0),centroLocal=new Vector3()
 function puntero(){
  let {origin:o,direction:d}=ctx.ray.ray
  const superficie=(base,z)=>{
   if(d.z>=-.025)return
   const t=(z+base.z-o.z)/d.z
   if(t<0||t>2.75||ctx.hit()?.hit?.distance<t-.22)return
   return {x:o.x+d.x*t-base.x,y:o.y+d.y*t}
  }
  if(bomba.raiz.visible){
   const p=superficie(bomba.raiz.position,.255)
   if(p&&Math.abs(p.x)<.296&&p.y>.22&&p.y<.95)return 'riego'
  }
  if(!puesto.raiz.visible)return
  local.copy(ctx.ray.ray)
  o=local.origin.sub(puesto.raiz.position).applyAxisAngle(eje,-puesto.raiz.rotation.y)
  d=local.direction.applyAxisAngle(eje,-puesto.raiz.rotation.y)
  const toca=caja=>local.intersectBox(caja,contacto)&&o.distanceTo(contacto)<Math.min(2.35,(ctx.hit()?.hit?.distance??Infinity)+.06)
  if(asas.some(toca)&&Math.abs(contacto.x)>.525)return 'carro'
  let elegida,puntaje=1.52
  for(const zona of puesto.zonas){
   const p=superficie(centroLocal,zona.z)
   if(!p)continue
   const distancia=Math.hypot((zona.x-p.x)/zona.w,(zona.y-p.y)/zona.h)
   if(distancia<puntaje){elegida=zona.k;puntaje=distancia}
  }
  return elegida||((toca(cuerpo)||toca(respaldo))?'carro':undefined)
 }
 function utilidad(k,t){
  if(k==='pileta'){
   const p=paciente()
   if(p?.sucio)return interactuar(k,'Enjuagar el rociador vecinal','barrer',{accion:'lavar',lugar:p.lugar,id:p.id},79)
   if(t?.sucio)return interactuar(k,'Enjuagar el rociador','barrer',{accion:'lavar'},79)
   return pista('Pileta limpia · Lava el rociador después de tratar las hojas.')
  }
  if(k==='riego'){
   const texto=t?.abierto?'Cerrar goteo · '+Math.round(t.ml)+' mL distribuidos':'Abrir goteo para todas las plantas'
   return interactuar(k,texto,'girar',{accion:'riego'},86)
  }
  if(dosis(k))return {...pista('E · '+nombres[k]+' · Dosis vecinal incluida'),usar:()=>tomar(k)}
  const quedan=t?.stock[k]??12
  if(!quedan)return pista(nombres[k]+' agotado · Pide una recarga en Casa&Jardín.')
  const txt=k==='aro'?'Separar un foco':k==='sonda'?'Medir y diagnosticar':k==='horquilla'?'Airear y quitar malezas':
   frasco(k)?'Nutrición · '+quedan+' usos':'Rociador de '+nombres[k]+' · '+quedan+' usos'
  return {...pista('E · '+nombres[k]+' · '+txt),usar:()=>tomar(k)}
 }
 function sobrePlanta(p,h,t){
  const c=p.cuidados,id=p.id,lugar=p.lugar
  const quien=clave(p),orden={id,lugar,producto:h}
  if(lugar==='rescate'&&!p.cuarentena)return {...pista('E · Llevar el tagete recuperado a una maceta preparada'),usar:()=>tomar('rescate')}
  if(p.cuarentena){
   if(c?.foco&&c.confirmado&&!c.barrera&&h!=='aro')return pista(problemas[c.foco].nombre+' · Toma el aro de aislamiento y bájalo sobre la planta')
   if(c?.foco&&c.barrera&&!rociador(h))return pista('Aislamiento · Toma el rociador de '+problemas[c.foco].nombre+' y barre las hojas')
   if(p.tratada&&t?.sucio)return pista('Tratamiento aplicado · Frota el rociador en la pileta azul')
   if(c?.revisiones>=2&&h!=='aro')return pista('Dos controles limpios · Toma el aro y levántalo')
   if(p.tratada&&c.revisiones<2&&h!=='sonda')return pista('Usa la sonda para revisar las hojas · '+c.revisiones+'/2')
  }
  if(h==='sonda')return interactuar(id,c?.foco?'Revisar hojas · '+problemas[c.foco].senal:p.cuarentena?
   t?.sucio?'Lava el rociador en la pileta':'Control limpio '+c.revisiones+'/2 · '+quien:
   diagnostico(p),'bajar',{...orden,accion:'sonda'})
  if(h==='aro')return interactuar(id,(c?.barrera?'Retirar el aro · ':'Bajar el aro · ')+quien,c?.barrera?'subir':'bajar',{...orden,accion:'aro'})
  if(rociador(h)){
   const {compatibles,excluidas}=opciones(s(),p,h,alcance)
   return interactuar(id,nombres[h]+' · Rueda '+seleccion[alcance]+' · '+compatibles.length+(compatibles.length===1?' uso':' usos')+' · '+excluidas+' fuera','rociar',{...orden,accion:'tratar',alcance},92)
  }
  if(frasco(h))return interactuar(id,nombres[h]+' · Reserva '+Math.round(c?.[h]??50)+' · Verter una medida','bajar',{...orden,accion:'nutrir'},66)
  if(h==='horquilla')return interactuar(id,'Soltar el suelo, drenar y desmalezar','barrer',{...orden,accion:'horquilla'},87)
  if(p.cuarentena)return pista(quien+' · '+(!c?.confirmado?'Revisa con la sonda':!c.barrera?'Instala el aro':
   c.foco?'Rocía con '+problemas[c.foco].nombre:t?.sucio?'Frota el rociador en la pileta':c.revisiones<2?'Revisa de nuevo con la sonda':'Retira el aro'))
  if(p.avisoCuidados&&!h)return pista(quien+' · '+p.avisoCuidados)
 }
 function atenderVecino(p,h){
  const {accion,util,guia}=pasoVecinal(p)
  const orden={lugar:p.lugar,id:p.id,accion,producto:h}
  if(!h&&accion==='horquilla'&&p.caso==='maleza')return tirar(p)
  if(h!==util||accion==='lavar')return pista(p.nombre+' · '+guia)
  const gesto=accion==='tratar'?'rociar':accion==='horquilla'?'barrer':accion==='aro'&&p.cuidados.barrera?'subir':'bajar'
  const texto=!p.revisada?problemas[p.caso].senal:guia
  return interactuar(p.id,clave(p)+' · '+texto,gesto,orden,gesto==='barrer'||gesto==='rociar'?82:46)
 }
 // El tirón es independiente del carro. Soltar antes del umbral deja
 // la raíz donde estaba y un clic breve conserva la inspección normal.
 function tirar(p){
  const {id,lugar}=p
  const planta=()=>lugar==='vecinal'?puesto.planta.getObjectByName('Maleza · '+malezaDe(p).nombre):
   ctx.vivero.mundo?.vistos.get(lugar)?.hierba
  const alzar=t=>{
   const o=planta()
   if(!o)return
   o.position.y=o.userData.altura+t*o.scale.x*.18
   o.rotation.z=-t*.14
  }
  const completar=()=>{
   if(hecho)return
   hecho=true
   const r=ctx.viveroAccion({tipo:'cuidar',accion:'desmalezar',id,lugar})
   if(!r.ok)alzar(0)
   ctx.avisar(r.mensaje);ctx.sonido(r.ok?'hoja':'error')
  }
  return {id:'arrancar-'+id,prioridad:92,texto:'Arrastra ↑ · Arrancar '+malezaDe(p).nombre.toLowerCase(),
   movimiento:'arriba',fijar:true,progreso,
   gesto({dy}){
    if(hecho)return
    progreso=Math.min(1,Math.max(0,progreso-dy/31))
    alzar(progreso)
    if(progreso===1)completar()
   },
   soltar(){alzar(0);soltar()}}
 }
 function foco(){
  if(!activo||ctx.enModal||ctx.ctrl.moving)return
  const h=actual()
  if(ctx.util&&!h)return
  if(h==='carro')return {movimiento:'rueda',texto:'WASD · Mover carro   Rueda · Girar   E / Q · Soltar',prioridad:150,usar:movimiento.soltar}
  const a=puntero(),t=s().cuidados
  const k=ctx.huerto.zona(ctx.hit())
  if(propio()){
   const intercambio=entrega.foco(s().vecinal,a)
   if(intercambio||entrega.lleva())return intercambio
   const f=mesa.foco(a,k,h,p=>sobrePlanta(p,h,t))
   if(f)return f
  }
  if(a==='carro')return h?pista('Q · Devolver herramienta para mover el carro'):{...pista('E · Tomar carro de cuidados'),usar:movimiento.tomar}
  if(a&&a!=='rescate')return utilidad(a,t)
  if(a==='rescate'){
   if(paciente())return atenderVecino(paciente(),h)
   if(s().vecinal?.visita)return pista('Bandeja reservada · Recibe la planta en el mesón.')
   const p=rescate(s())
   if(!p)return pista('Puesto de rescate · Tagete recuperado.')
   return sobrePlanta(p,h,t)
  }
  if(!k)return
  const p=s().plantas[k]
  if(!h&&p?.cuidados?.maleza&&!p.cuarentena&&!p.muerta)return tirar(p)
  if(h==='rescate'&&!p)return interactuar(k,'Plantar el tagete en tierra nivelada','bajar',{accion:'adoptar',lugar:k},78)
  if(!propio()){
   if(p&&(p.cuarentena||p.avisoCuidados))return pista((p.cuarentena?'Revisa las hojas':p.avisoCuidados.split(' · ')[0])+' · Encarga el carro de cuidados en Casa&Jardín.')
   return
  }
  if(p&&(!h&&p.cuarentena||h||p.avisoCuidados))return sobrePlanta(p,h,t)
 }
 function sincronizar(){
  const v=s(),t=v.cuidados,p=paciente(),r=p||(v.vecinal?.visita?null:rescate(v))
  puesto.planta.visible=!!r&&!entrega.lleva()&&(!!p||actual()!=='rescate')
  if(r)puesto.sintomas(p?sintomaVecinal(p):r.cuidados.foco,r.clave,r.semillaVisual,r)
  puesto.barrera.visible=!!r?.cuidados.barrera
  if(p){
   const {completados,total,nombre}=estadoLlamado(v),{util}=pasoVecinal(p)
   puesto.orientar('Rescate '+(completados+1)+'/'+total+' · '+nombre,util&&util!==actual()?util:'rescate')
  }else if(v.vecinal?.visita)puesto.orientar('Rescate · '+v.vecinal.visita.nombre,entrega.lleva()?'rescate':null)
  else puesto.orientar('')
  const activos=new Set()
  for(const [k,p] of Object.entries(v.plantas)){
   const a=ctx.vivero.lugares.espacios.get(k)
   if(!a)continue
   const poner=tipo=>{
    const id=k+':'+tipo
    let g=piezas.get(id)
    if(!g){
     if(!accesorios.has(tipo))accesorios.set(tipo,accesorio(tipo))
     g=accesorios.get(tipo).clone()
     g.traverse(o=>{o.raycast=()=>{}})
     piezas.set(id,g)
    }
    if(g.parent!==a.o.node)a.o.node.add(g)
    const esc=Math.min(1.65,(a.r||.1)*10)
    g.position.set(a.x,a.y+(tipo==='aro'?.078*esc:0),a.z)
    g.scale.setScalar(esc)
    activos.add(id)
   }
   const trasladada=mesa.enTraslado(p)
   if(!trasladada&&p.cuidados?.barrera)poner('aro')
   if(t?.abierto&&!porClave.get(p.clave).aerea)poner('goteo')
  }
  for(const [k,g] of piezas)if(!activos.has(k)){g.removeFromParent();piezas.delete(k)}
 }
 function paso(dt){
  if(!activo)return
  const v=s()
  entrega.actualizar(v.vecinal)
  const h=actual()
  const antes=puesto.raiz.visible
  mostrarCarro(propio());mostrarBomba(!!v.riego)
  if(propio()&&(!antes||revision===-1))movimiento.restaurar()
  movimiento.paso(dt);mesa.actualizar()
  if(v.revision!==revision||modelo!==ctx.util||delta>1){
   revision=v.revision;modelo=ctx.util;delta=0
   sincronizar();red.trazar(v)
   for(const [k,obj] of Object.entries(puesto.objetos)){
    obj.visible=h!==k
    obj.contenido?.actualizar(usos(k)/12)
   }
  }
  delta+=dt
  bomba.marcar(!!v.cuidados?.abierto)
  bomba.llave.rotation.z=(v.cuidados?.abierto?1.57:0)+(progreso&&puntero()==='riego'?progreso*1.57:0)
  const lavando=rociador(h)&&progreso&&puntero()==='pileta'
  puesto.lavar(lavando,dt)
  tiempo+=dt
  if(v.cuidados?.abierto)for(const [k,g] of piezas){
   if(!k.endsWith(':goteo'))continue
   const gota=g.getObjectByName('Gota de riego')
   const u=(tiempo*1.63+g.position.x*5.6+8)%1
   gota.position.y=.036-.034*u*u*u*u
   gota.scale.set(.003*u,.002+.004*u,.003*u)
  }
  salida.parar()
  if(h&&!entrega.lleva()&&h!=='traslado'&&h!=='carro'&&mano){
   const fase=Math.sin(progreso*Math.PI)
   mano.aplicar?.(fase,progreso)
   mano.rotation.x=-.18-fase*(frasco(h)?1.9:.36)
   mano.position.x=.18-(rociador(h)?.12:.04)*fase
   mano.position.y=-.15+(h==='aro'?.062:-.04)*fase
   mano.position.z=-.45-.1*fase
   mano.contenido?.actualizar(usos(h)/12,dt)
   if(mano.salida&&ctx.ojo&&fase>(frasco(h)?.79:.18)&&!lavando&&usos(h)>0){
    vertiendo+=dt
    ctx.ojo.aspect=ctx.camera.aspect;ctx.ojo.updateProjectionMatrix();ctx.ojo.updateMatrixWorld()
    alMundo(mano.envase.localToWorld(origen.copy(mano.salida)),ctx.ojo,ctx.camera)
    const p=ctx.hit().hit?.point
    if(p&&!puntero())destino.copy(p)
    else ctx.ray.ray.at(Math.max(.36,ctx.ray.ray.origin.distanceTo(puesto.raiz.position)-.54),destino)
    salida.mostrar(frasco(h)?'dosis':'spray',origen,destino,vertiendo,
     {ancho:frasco(h)?.012:.128,radio:.003,color:mano.colorProducto})
   }else vertiendo=0
  }
 }
 function objetivo(){
  if(!activo)return
  const h=actual()
  if(ctx.util==='tijeras')return 'Apunta a una planta y pulsa E para podar. Q para guardar las tijeras.'
  if(h==='carro')return 'Rueda para girar · E o Q para estacionar.'
  if(h==='traslado')return ctx.datos.cuidados.observacion?'Regresa a su celda de origen.':'Bandeja de observación en el centro del carro.'
  if(entrega.lleva())return paciente()?'Devuelve la maceta en el mesón.':'Deja la maceta en la bandeja Rescate.'
  if(h==='rescate')return 'Busca una maceta con tierra aplanada. Arrastra hacia abajo para plantar.'
  if(paciente()&&(h||puesto.raiz.position.distanceTo(ctx.ray.ray.origin)<3)){
   const {completados,total,guia}=estadoLlamado(s())
   return 'Rescate '+(completados+1)+'/'+total+' · '+guia
  }
  if(s().cuidados?.sucio)return 'Lava el rociador en la pileta azul de Cuidados.'
  if(h)return nombres[h]+' · Apunta a una planta y arrastra con clic. Q para devolver.'
 }
 function implementos(){
  if(!activo||!propio())return []
  return herramientas.map(([k,n])=>{
   const cantidad=frasco(k)||rociador(k)?usos(k):null
   return [marca+k,n+(dosis(k)?' · Vecinal':cantidad!=null?' × '+cantidad:''),frasco(k)?'frasco':rociador(k)?'spray':k,()=>tomar(k),cantidad===0?'Repón este tratamiento desde el notebook.':'']
  })
 }
 function ejemplar(){
  if(!activo||!propio())return
  const zona=puntero()
  if(zona==='rescate')return !entrega.lleva()&&!s().vecinal?.visita&&(paciente()||rescate(s()))
  if(zona==='aislado'){
   const ref=ctx.datos.cuidados.observacion
   const p=ref&&s().plantas[ref.lugar]
   if(p&&p.id===ref.id)return p
  }
 }
 function destinoCarro(){
  if(!puesto?.raiz.visible)return
  const {x,z}=puesto.raiz.position
  return {x,z,y:1,nombre:'Carro de cuidados'}
 }
 return {destino:destinoCarro,implementos,iniciar,foco,paso,ejemplar,recibir:()=>paso(0),salir,objetivo,rueda}
}
