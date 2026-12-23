import {T,v} from '../art.js'
import {rect,overlap,touches,huellaMueble,footprint,validGround,connected,testero} from '../physics.js'
import {peso} from '../vivero/catalogo.js'
import {ampliable,maxBancales,compatible} from './catalogo.js'
import {herramientaPlano,proyeccion} from './blueprint.js'
import {BANCAL,CAJON,tipos,visuales,otro,envio,pago,valido,medir,mover,esquina,dentro,cotizacion,inicialCajon} from './planos.js'
import {letra} from '../menu/opciones.js'

const nombre=k=>k===CAJON?'Cajón':'Bancal'
const zona=b=>rect(b.x,b.z,b.w*.4,b.d*.4)
const metros=n=>(n*.4).toFixed(2).replace('.',',')
const piso=new T.Plane(v(0,1,0),0)
const pista=texto=>({texto,prioridad:106})
export function crearPlanos(ctx,apoyos,construir){
 const {datos,objects,ctrl,avisar,sonido}=ctx
 const guias=Object.fromEntries(tipos.map(k=>[k,proyeccion(ctx.scene,k)]))
 const modelos=new Map()
 const leer=()=>ctx.juego.leer()
 const tecla=letraBase=>letra(ctx.prefs?.teclas?.[letraBase]||letraBase)
 const proyecto=k=>valido(datos[k],k)?datos[k]:null
 const admiteCajon=()=>!datos.compras.kit||!!proyecto(CAJON)
 const enMano=()=>visuales.includes(ctx.util)
 const recibido=k=>k===CAJON?!!datos.compras.kit:!!leer().vivero.kitPagado&&!!proyecto(k)?.entregado
 const estado=k=>recibido(k)?'entregado':envio(leer(),k)?'viaje':'guardado'
 const modelo=()=>modelos.get(ctx.util)
 let tipo=null,ancla=null,base=null,giro=false,origen=null
 function mostrarGuardados(){
  for(const k of tipos)if(k!==tipo){
   const b=proyecto(k)
   guias[k].mostrar(b,b?estado(k):null)
  }
 }
 function cancelar(){
  tipo=base=ancla=origen=null;giro=false
 }
 function salir(){
  cancelar()
  for(const k of tipos)guias[k].mostrar(null)
  if(enMano())ctx.equipar(null)
 }
 function iniciar(){
  cancelar();mostrarGuardados()
 }
 function preparar(k,desde=null){
  cancelar();tipo=k
  const b=proyecto(k)
  base=k===CAJON?b||inicialCajon():b
  if(desde&&base)origen={x:base.x-desde.x,z:base.z-desde.z}
  mostrarGuardados()
  modelo().dibujar(base,tipo)
 }
 function tomar(id,k,desde=null){
  if(ctrl.moving)return
  if(!modelos.has(id))modelos.set(id,herramientaPlano(id===visuales[1]))
  const m=modelos.get(id)
  ctx.equipar(id,m.g)
  m.preparar();m.encuadrar(ctx.camera?.aspect||1.6)
  datos.visualPlano=id
  preparar(k,desde)
 }
 function elegir(id){
  const k=tipos.find(t=>proyecto(t)&&recibido(t))||
   (tipos.includes(datos.ultimoPlano)&&proyecto(datos.ultimoPlano)?datos.ultimoPlano:tipos.find(proyecto))||BANCAL
  tomar(id,k)
 }
 function implementos(){
  return visuales.map((id,i)=>[id,i?'Dos planos enrollados':'Plano azul',id,()=>elegir(id)])
 }
 function suelo(){
  const ray=ctx.ray.ray,p=ray.intersectPlane(piso,v())
  if(!p||ray.origin.x<8.4||p.distanceTo(ray.origin)>4.8)return null
  return p
 }
 function bloqueo(k,b,kit,final=false){
  const a=zona(b)
  if(b.x-a.w/2<8.51||b.x+a.w/2>testero-.11||b.z-a.d/2<.11||b.z+a.d/2>7.95)return 'Busca piso libre dentro del invernadero'
  if(touches(a,ctrl.player.x,ctrl.player.z))return 'Da un paso fuera del plano'
  const otroPlano=proyecto(otro(k))
  if(otroPlano&&overlap(a,zona(otroPlano),.02))return 'Se cruza con el otro plano'
  if(k===BANCAL){
   if(!kit.amplia&&leer().vivero.medio?.bancales?.length>=maxBancales)return 'Límite de bancales · Amplía uno vacío'
   if(!compatible(b,pago(leer(),k),kit))return 'El kit corresponde a otro trazado. Revisa la ampliación.'
  }
  const obstaculos=apoyos().filter(o=>!kit.amplia||o.indiceBancal!==kit.amplia).map(huellaMueble)
  const agua=footprint(objects.get('agua'))
  if(obstaculos.some(q=>overlap(q,a,.025)))return 'Espacio ocupado · Separa el plano del mueble'
  if(!validGround(a,obstaculos,ctrl.player,agua))return 'Deja libres la puerta, el pasillo y la pileta'
  if(final&&!connected([...obstaculos,a],ctrl.player,agua))return 'La estructura cortaría el paso. Prueba otra ubicación.'
 }
 function conservar(k,b){
  const anterior=datos[k],ultimo=datos.ultimoPlano
  if(b){datos[k]=b;datos.ultimoPlano=k}
  else delete datos[k]
  const r=ctx.guardar()
  if(r!==false&&r?.ok!==false)return true
  if(anterior)datos[k]=anterior
  else delete datos[k]
  datos.ultimoPlano=ultimo
  return false
 }
 function guardar(b){
  const k=tipo
  const error=bloqueo(k,b,cotizacion(leer(),k,b),true)
  if(error){sonido('error');avisar(error);return}
  const listo=recibido(k),pedido=envio(leer(),k)
  if(!conservar(k,listo?{...b,entregado:true}:b))return
  ctx.equipar(null);cancelar();mostrarGuardados();sonido('hoja')
  avisar(listo?'Plano guardado · Arrastra de lado sobre el plano para instalar':pedido?'Ubicación guardada · Tu envío sigue en camino':
   'Plano guardado · Pide '+(k===CAJON?'el kit de cajón en Insumos':'el bancal en Obras')+' del notebook')
 }
 function instalar(k,b){
  if(proyecto(k)!==b||!recibido(k))return
  const error=bloqueo(k,b,cotizacion(leer(),k,b),true)
  if(error){sonido('error');avisar(error);return}
  if(k===CAJON){
   if(!conservar(k,null))return
   const cajon=objects.get('cajon-01')
   cajon.node.position.set(b.x,0,b.z)
   cajon.node.rotation.y=b.w===3?0:Math.PI/2
   cajon.node.visible=true;cajon.node.updateWorldMatrix(true,true)
   avisar('Cajón listo para armar · Toma el martillo del escritorio')
  }else{
   if(!construir(b,ampliable(leer().vivero,b)))return
   delete datos[k];ctx.guardar()
  }
  ctrl.guardarDistribucion();mostrarGuardados();sonido('elegir')
 }
 function ficha(k,b,kit,estado,error){
  const pagado=pago(leer(),k)
  const precio=pagado?.precio||kit.total
  const detalle=estado==='entregado'?'Kit recibido':estado==='viaje'?'En camino':peso(precio)
  return {nombre:(kit.amplia?'Ampliación':nombre(k))+'  '+b.w+' × '+b.d,medidas:metros(b.w)+' × '+metros(b.d)+' m',
   capacidad:kit.n+' celdas · '+kit.sacos+' sacos',detalle,error:!!error}
 }
 function editar(){
  const p=suelo(),e=tecla('KeyE'),r=tecla('KeyR')
  const cambio=admiteCajon()&&!ancla?' · T '+nombre(otro(tipo)):''
  const guia=guias[tipo]
  if(!p||p.x<8.41||p.x>testero||p.z<0||p.z>9.6){
   guia.mostrar(proyecto(tipo),estado(tipo))
   return pista(nombre(tipo)+' · Mira el suelo del invernadero'+cambio+' · Q Salir')
  }
  const punto=esquina(p)
  const inicio=!base&&!ancla
  const b=base?mover(base,{x:p.x+(origen?.x||0),z:p.z+(origen?.z||0)},giro):
   medir(ancla||punto,punto)
  if(!base&&giro)Object.assign(b,{w:b.d,d:b.w})
  const kit=cotizacion(leer(),tipo,b)
  const error=bloqueo(tipo,b,kit)
  guia.mostrar(b,error?'error':'editar')
  modelo().dibujar(b,tipo)
  const panel=ficha(tipo,b,kit,estado(tipo),error)
  if(inicio)return {...pista(e+' Primera esquina'+cambio+' · Q Salir'),plano:panel,usar(){
   ancla=punto;sonido('hoja')
  }}
  const opciones=r+' Girar'+(base?cambio:'')+' · Q Cancelar'
  return {...pista((error||e+' Guardar '+(base?'ubicación':'plano'))+' · '+opciones),plano:panel,usar(){guardar(b)}}
 }
 function seleccionado(){
  const p=suelo()
  if(!p)return null
  for(const k of tipos){
   const b=proyecto(k)
   if(!b||!dentro(b,p))continue
   const h=ctx.hit()
   if(h?.door)return null
   if(h?.o&&h.hit.distance+.05<p.distanceTo(ctx.ray.ray.origin)){
    if(k!==BANCAL||!h.o.indiceBancal||h.o.indiceBancal!==ampliable(leer().vivero,b)?.n)return null
   }
   return {k,b,p}
  }
 }
 function foco(arrastre){
  if(enMano()&&tipo)return editar()
  if(ctx.util||ctrl.moving||!tipos.some(proyecto))return
  const sel=seleccionado()
  if(!sel)return
  const {k,b,p}=sel,st=estado(k),kit=cotizacion(leer(),k,b)
  const error=bloqueo(k,b,kit),visual=visuales.includes(datos.visualPlano)?datos.visualPlano:visuales[0]
  const mover=tecla('KeyE')+' Mover'
  const info=st==='viaje'?'Recibe el kit en la vereda':st==='entregado'?'Arrastra de lado para instalar':
   k===CAJON?'Notebook · Insumos':'Notebook · Obras'
  let accion=pista(mover+' · '+(error||info))
  if(st==='entregado'&&!error)accion=arrastre('instalar-'+k,mover+' · '+info,'lateral',()=>instalar(k,b))
  else if(st==='guardado')accion.texto+=' · T Retirar plano'
  return {...accion,prioridad:106,plano:ficha(k,b,kit,st,error),usar(){tomar(visual,k,p)}}
 }
 function teclaPlano(k){
  if(!enMano()){
   if(k!=='KeyT'||ctrl.moving||ctx.util||!tipos.some(proyecto))return false
   const sel=seleccionado()
   if(!sel||estado(sel.k)!=='guardado')return false
   if(conservar(sel.k,null)){
    mostrarGuardados();sonido('hoja');avisar('Plano retirado · Puedes dibujar otro en Herramientas')
   }
   return true
  }
  if(k==='KeyR'){
   if(base||ancla){giro=!giro;sonido('hoja')}
   return true
  }
  if(k==='KeyT'){
   if(admiteCajon()&&!ancla){preparar(otro(tipo));sonido('hoja')}
   return true
  }
  return false
 }
 return {iniciar,salir,implementos,foco,tecla:teclaPlano,paso(){
  if(!enMano()&&tipo)cancelar()
  if(enMano())modelo()?.encuadrar(ctx.camera?.aspect||1.6)
  mostrarGuardados()
 },get ocupado(){return enMano()}}
}
