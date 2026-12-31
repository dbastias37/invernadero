import {crearCafetera} from './cafe/index.js'
import {crearBonsais} from './bonsai/index.js'
import {crearJardineras} from './jardineras/index.js'
import {crearMisiones} from './misiones/index.js'
import {crearAgenda} from './agenda/index.js'
import {hayRetiros} from './agenda/comercio.js'
import {crearFilas} from './fotones/filas.js'
import {enSala} from './obras/recinto.js'
import {crearLlegada} from './amiga/llegada.js'
import {gruposAmiga} from './amiga/menu.js'
import {crearAereas} from './aereas/index.js'
import {crearGaleria} from './obras/galeria.js'
import {crearSelector} from './fachada/selector.js'
import {crearTecho} from './techo/index.js'
import {crearFeria} from './feria/index.js'
import {crearRueda} from './menu/rueda.js'
import {crearInspeccion} from './inspeccion/index.js'
import {crearCamara} from './campana/camara.js'
import {crearAcceso} from './acceso.js'
import {pantallaTactil} from './tactil/panel.js'
import {crearReparto} from './proveedor/escena.js'
import {crearLibreta} from './campana/libreta.js'
import {crearAuxilio} from './auxilio/index.js'
import {crearExpansion} from './expansion/index.js'
import {crearBarrios} from './barrios/index.js'
import {crearCuidados} from './cuidados/index.js'
import {crearFotones} from './fotones/index.js'
import {crearCosechas} from './cosechas/index.js'
import {crearBancales} from './bancales/index.js'
import {perchero} from './personas/perchero.js'
import {T} from './art.js'
import {alturaOjos} from './physics.js'
import {crearPrologo} from './prologo/index.js'
import {crearObras} from './obras/index.js'
import {zonaVisible} from './mirada/cultivo.js'
import {crearHuerto} from './huerto/index.js'
import {crearVentas} from './ventas/index.js'
import {camino,frente} from './barrio/ruta.js'

const datosIniciales=()=>({prologo:{},huerto:{},obras:{},ventas:{},compras:{},perfil:null})
const limite=n=>Math.min(1,Math.max(0,n))
export async function crearTurno(base,progreso){
 const {canvas,ctrl,camera,clock,juego,vivero,avisar,fachada,objects,sonido,renderer}=base
 const ray=new T.Raycaster(),centro=new T.Vector2()
 ray.far=3.48
 let activo=false,suspendido=false,enModal=false,util=null,modelo=null,id,sede,ultima='',ultimaHora=0
 let pulsado=false,dx=0,dy=0,previo=null,focos=[],hitActual
 const mano=new T.Scene(),ojo=new T.PerspectiveCamera(68,1,.008,8)
 const sol=new T.DirectionalLight(0xfff3de,2)
 sol.position.set(-1,3,2);mano.add(sol,new T.HemisphereLight(0xfff8ee,0x987766,1.82))
 const datos=datosIniciales()
 const ctx={...base,tactil:pantallaTactil(),T,ray,datos,ojo,mirar,guardar,equipar,comprar,modal,viveroAccion,
  get util(){return util},get enModal(){return enModal},
  hitos:()=>juego.leer().hitos,destino:juego.destino,
  hit:()=>hitActual??=ctrl.pick()}
 ctrl.ajustes.tactil=ctx.tactil
 const techo=crearTecho(ctx)
 const prologo=crearPrologo(ctx),obras=crearObras(ctx),huerto=crearHuerto(ctx),ventas=crearVentas(ctx)
 ctx.huerto=huerto;ctx.recibirEquipo=()=>prologo.recibir()
 await progreso(76)
 const expansion=crearExpansion(ctx),barrios=crearBarrios(ctx),bancales=crearBancales(ctx)
 const cuidados=crearCuidados(ctx),fotones=crearFotones(ctx),cosechas=crearCosechas(ctx)
 Object.assign(ctx,{ventas,expansion,bancales,cuidados,prologo,obras,cosechas})
 await progreso(79)
 const feria=ctx.feria=crearFeria(ctx)
 const auxilio=crearAuxilio(ctx),libreta=crearLibreta(ctx),reparto=crearReparto(ctx),acceso=crearAcceso(ctx)
 const camara=ctx.camara=crearCamara(ctx,libreta)
 const inspeccion=crearInspeccion(ctx)
 const aereas=ctx.aereas=crearAereas(ctx)
 const bonsai=ctx.bonsai=crearBonsais(ctx)
 const jardineras=ctx.jardineras=crearJardineras(ctx)
 const selector=crearSelector(ctx),galeria=crearGaleria(ctx)
 const filas=crearFilas(ctx)
 const agenda=crearAgenda(ctx)
 Object.assign(ctx,{auxilio,reparto,fotones})
 const llegada=ctx.llegada=crearLlegada(ctx)
 const misiones=crearMisiones(ctx,accesoMostrador)
 ctx.misiones=misiones
 const cafe=ctx.cafe=crearCafetera(ctx)
 const modulos=[cafe,agenda,filas,selector,galeria,bonsai,jardineras,aereas,feria,inspeccion,camara,reparto,auxilio,libreta,prologo,obras,bancales,cuidados,fotones,expansion,barrios,huerto,cosechas,ventas,acceso]
 const fisicos={pala:'Pala',regadera:'Regadera',spray:'Pulverizador',balde:'Balde',saco:'Saco de sustrato',martillo:'Martillo'}
 const disponible=()=>!cafe.ocupada&&!prologo.ubicando&&!prologo.llevando&&!reparto.dialogo&&!techo.subida&&!suspendido&&!enModal&&!ctrl.turning&&!pulsado&&base.puedeElegir()&&
  (!ctrl.moving||ctrl.moving.id==='cafetera'||Object.hasOwn(fisicos,ctrl.moving.id))&&!huerto.llevaCepellon&&
  !util?.startsWith('bolsa')&&!['cuidados-traslado','cuidados-rescate','cuidados-vecinal','cuidados-carro','cuidados-bomba'].includes(util)
 function grupos(){
  const tomar=id=>{
   const o=objects.get(id)
   return [id,fisicos[id],id,()=>ctrl.begin(o)]
  }
  const herramientas=Object.keys(fisicos).filter(k=>{
   const o=objects.get(k)
   return !o.prologoInactivo&&o.node.visible&&!o.fixed&&(!o.parent||o.parent.node.visible)
  }).map(tomar)
  const mano=['mano','Manos libres','mano',()=>{}]
  const mascota=gruposAmiga(base.amiga)
  if(!activo)return [['Herramientas',[mano,...herramientas,...techo.implementos()]],...mascota]
  const objetivo=['objetivo','Cámara','camara',()=>camara.tecla('KeyF')]
  const biblioteca=juego.leer().vivero.regalo?[
   objetivo,
   ['guia','La primera hoja','libro',()=>libreta.abrir('guia')],
   ['herbario','Lo que creció aquí','libro',()=>libreta.abrir('herbario')],
   ['album','Álbum de fotos','libro',()=>libreta.abrir('album')],
   ['diario','Diario de la florería','libro',()=>libreta.abrir('diario')]]:llegada.fase==='foto'?[objetivo]:[]
  return [['Herramientas',[mano,...bancales.implementos(),...herramientas,...ventas.implementos(),...techo.implementos()]],
    ['Equipos',cafe.herramientas()],['Taller',obras.implementos()],['Decoración',galeria.opciones()],
    ['Siembra',huerto.implementos()],['Cuidados',[aereas.herramientas()[0],...cuidados.implementos()]],
    ['Iluminación',fotones.implementos()],['Aéreas',aereas.herramientas()],['Jardineras',jardineras.herramientas()],['Bonsáis',bonsai.herramientas()],['Biblioteca',biblioteca],...mascota]
 }
 const rueda=crearRueda({...base,permitido:disponible,opciones:grupos,
  actual:()=>huerto.sobreEnMano||util||ctrl.moving?.id||'mano',
  liberar(){
   soltar()
   if(ctrl.moving)ctrl.cancel()
   if(util==='objetivo')camara.tecla('KeyQ')
   if(util)equipar(null)
   if(activo)huerto.paso(0)
  }})
 Object.assign(ctx,{rueda,techo,cancelarGesto:soltar})
 function mirar(x,y,z){
  const p=ctrl.player
  p.yaw=Math.atan2(p.x-x,p.z-z);p.pitch=Math.atan2(y-alturaOjos(p,ctrl.ajustes.elevacion),Math.hypot(p.x-x,p.z-z))
  ctrl.look()
 }
 function equipar(nuevo,objeto,capa=mano){
  if(nuevo&&ctrl.moving)return false
  modelo?.removeFromParent();util=nuevo||null;modelo=objeto||null
  if(modelo)capa.add(modelo)
  return true
 }
 function dibujar(){
  if(!modelo||modelo.parent!==mano||enModal)return
  if(ojo.aspect!==camera.aspect){ojo.aspect=camera.aspect;ojo.updateProjectionMatrix()}
  renderer.autoClear=false;renderer.clearDepth();renderer.render(mano,ojo);renderer.autoClear=true
 }
 function modal(valor){
  rueda.cerrar();enModal=!!valor
  acceso.pausa(enModal||suspendido)
  if(enModal)avisar('')
  soltar();ctrl.suspender(enModal||suspendido)
  if(!enModal)canvas.focus()
 }
 function viveroAccion(orden){
  const lugares=[...vivero.lugares.espacios].filter(([k,{o}])=>!o.cultivo||!!juego.leer().vivero.plantas[k]).map(([k])=>k)
  const pos=vivero.posicion(orden.destino||orden.lugar)
  return juego.accion('vivero',{orden:pos?{...orden,pos}:orden,lugares})
 }
 function comprar(sku,precio,cantidad=1){
  const r=juego.accion('equipo',{id,mundo:datos,sku,precio,cantidad})
  if(r.ok)datos.compras[sku]=juego.leer().mundo.compras[sku]
  return r
 }
 function guardar(salir=false,forzar=false){
  if(!activo||juego.leer()?.id!==id||juego.leer()?.sede!==sede)return
  const {x,z,pitch,yaw}=techo.visita
  datos.visita={x,z,pitch,yaw,hora:clock.natural,dia:juego.leer().dia}
  // Saltar las escrituras ociosas. En un cierre sí se guarda la hora UTC.
  const firma=JSON.stringify(datos)
  if(!forzar&&salir!==true&&firma===ultima)return
  const r=juego.accion('bitacora',{id,mundo:datos,salir:salir===true})
  if(r.ok)ultima=firma
  else avisar(r.mensaje)
  return r.ok
 }
 function iniciar(perfil){
  activo=true;suspendido=enModal=false;ctrl.ajustes.campana=true
  for(const k in datos)delete datos[k]
  const e=juego.leer()
  id=e.id;sede=e.sede;ultima='';ultimaHora=0
  misiones.reiniciar();distribucion=null;despejado=true
  if(e.ausente){
   const r=juego.accion('reanudar',{ahora:Date.now()})
   if(r.mensaje)avisar(r.mensaje)
  }
  Object.assign(datos,datosIniciales(),structuredClone(juego.leer().mundo||{}),{perfil})
  if(!e.fisica&&!e.mundo)Object.assign(datos.compras,{meson:1,bandeja:1,tierra:1,kit:1})
  const v=datos.visita
  if(v&&v.dia===e.dia&&[v.x,v.z,v.yaw,v.pitch,v.hora].every(Number.isFinite)&&v.x>=-4.65&&v.x<8.4+2.4*(datos.expansion?.modulos||5)&&((v.z>=-.25&&v.z<=9.85)||enSala(v.x,v.z))){
   const {x,z,yaw,pitch}=v;Object.assign(ctrl.player,{x,z,yaw,pitch});clock.natural=v.hora
  }
  ctrl.look()
  for(const m of [expansion,aereas,jardineras,ventas,agenda,obras,selector,galeria,prologo,bancales,huerto,cuidados,filas,fotones,cosechas,feria,barrios,auxilio,libreta,reparto,acceso,bonsai,cafe])m.iniciar?.()
  techo.iniciar(false)
  llegada.iniciar()
  guardar()
 }
 function iniciarLibre(){
  techo.iniciar(true)
  acceso.iniciar()
 }
 function salir(traslado=false){
  rueda.cerrar()
  techo.salir()
  if(!activo){acceso.salir();return}
  soltar()
  if(!traslado){
   if(!guardar(true))return false
   if(juego.persistente&&!juego.ensayo&&ctrl.guardarDistribucion()===false){
    avisar('No se pudo guardar la distribución. Libera espacio y vuelve a intentarlo.')
    return false
   }
  }
  llegada.salir()
  misiones.diario.cerrar()
  equipar(null)
  for(const m of modulos)m.salir?.()
  ctrl.ajustes.campana=false
  activo=enModal=suspendido=false;focos=[]
 }
 function pausa(b){
  if(b){rueda.cerrar();techo.soltar()}
  if(!activo){acceso.pausa(b);return}
  suspendido=b
  if(b){soltar();guardar()}
  for(const m of modulos)m.pausa?.(b)
 }
 function visibilidad(oculto){
  if(!activo)return
  if(oculto){techo.soltar();soltar();guardar(true)}
  else if(juego.leer().ausente){
   const r=juego.accion('reanudar',{ahora:Date.now()})
   if(r.ok&&juego.leer().mundo?.visita)clock.natural=juego.leer().mundo.visita.hora
   if(r.mensaje)avisar(r.mensaje)
  }
 }
 // La búsqueda de camino puede recorrer el salón completo. Sólo repetirla
 // al cambiar los obstáculos, y comprobar siempre al accionar el letrero.
 let distribucion=null,despejado=true
 function accesoMostrador(forzar=false){
  if(!forzar&&ctrl.moving)return despejado
  let firma=''
  for(const o of objects.values()){
   const p=o.node.position
   if(!o.parent&&!o.prologoInactivo&&o.node.visible&&p.x>.09&&p.x<8.5)
    firma+=o.id+','+p.x+','+p.z+','+o.node.rotation.y+','+o.w+','+o.d+'|'
  }
  if(!forzar&&distribucion===firma)return despejado
  distribucion=firma
  const caja=frente(objects),fin=camino(objects,{x:1.29,z:4.8},caja).at(-1)
  despejado=!!fin&&Math.hypot(fin.x-caja.x,fin.z-caja.z)<=.16
  return despejado
 }
 function pendientes(){
  const e=juego.leer(),faltas=[...(obras.faltas?.()||[])]
  if(objects.get('caja').parent?.id!=='mostrador')faltas.push('Devolver la caja al mostrador')
  if(!e.ventas&&!ventas.exhibidas())faltas.push('Una planta sana y con precio en exhibición')
  if(!accesoMostrador(true))faltas.push('Despejar el paso hasta el mostrador')
  return faltas
 }
 const abrigo=perchero(base.scene)
 function ropa(){
  if(util||ctrl.moving||camera.position.x<8.51||!ray.intersectObject(abrigo,true).length)return
  return {id:'delantal',texto:'E · Cambiar de ropa y apariencia',prioridad:79,usar:base.vestirse}
 }
 const letrero=fachada.horario.g
 let giro=0,listo=false,faltan=[],consulta=0
 function abrir(retiros=false){
  const e=juego.leer()
  if(e.abierta&&e.mercado?.acuerdo){avisar('Termina el cobro o vuelve a conversar antes de cerrar.');return}
  if(!e.abierta){
   if(llegada.fase==='puerta'){avisar('Ábrele la puerta a la gatita antes de girar el letrero.');return}
   faltan=pendientes()
   if(faltan.length){avisar('Pendiente · '+faltan.join(' · '));return}
   ventas.registrar()
   if(!e.restaurada){
    guardar()
    const r=juego.accion('restaurar',{fisica:true})
    if(!r.ok){avisar(r.mensaje);return}
   }
  }
  const r=juego.accion(e.abierta?'cerrar':'abrir',{retiros})
  if(r.ok)guardar()
  avisar(r.mensaje)
 }
 function cartel(){
  if(ctrl.moving||util||Math.abs(camera.position.x)>2.9)return
  const pos=letrero.localToWorld(new T.Vector3(0,-.356,0))
  const v=ray.ray.direction
  if(Math.abs(v.x)<.1)return
  const d=(pos.x-camera.position.x)/v.x
  if(d<0||d>3.18)return
  const q=ray.ray.at(d,new T.Vector3())
  if(Math.abs(q.z-pos.z)>.60||Math.abs(q.y-pos.y)>.32)return
  const e=juego.leer(),ahora=performance.now()
  if(!e.abierta&&ahora>consulta){faltan=pendientes();consulta=ahora+450}
  const citas=hayRetiros(e)
  const texto=e.abierta?'Arrastra de lado para cerrar':faltan.length?'Falta · '+faltan[0]+(faltan.length>1?'  ·  E  Ver todo':''):'De lado para abrir'+(citas?' · Arriba solo retiros':'')
  return {id:'horario',prioridad:32,texto,progreso:giro,
   movimiento:!e.abierta&&faltan.length?null:retiro?'arriba':'lateral',usar:()=>{
   if(!e.abierta&&faltan.length)avisar(faltan.join(' · '))
   else avisar(texto)
  },gesto:g=>{
   if(listo)return
   if(!e.abierta&&faltan.length){if(g.inicio)avisar(faltan.join(' · '));return}
   if(g.inicio)retiro=false
   if(!e.abierta&&citas&&-g.dy>Math.abs(g.dx)*1.4&&giro<.22)retiro=true
   giro=limite(giro+(retiro?Math.max(0,-g.dy):Math.abs(g.dx))/85)
   letrero.rotation.y=giro*Math.PI
   if(giro>=1){
    listo=true
    abrir(retiro)
   }
  },soltar:()=>{listo=retiro=false;giro=0;letrero.rotation.y=0}}
 }
 let retiro=false
 function buscar(){
  hitActual=null
  ray.setFromCamera(centro,camera)
  if(prologo.ubicando||prologo.llevando){
   const {x,z}=ctrl.player
   const interior=enSala(x,z),f=interior?obras.foco():(x<0&&reparto.foco(true))||prologo.foco()
   focos=f&&(!interior||f.id==='cuarto-servicio')?[f]:[]
   return
  }
  if(util==='objetivo'){focos=[camara.foco()];return}
  if(feria.editando){focos=[feria.foco()].filter(Boolean);return}
  if(bancales.editando){focos=[bancales.foco()].filter(Boolean);return}
  focos=ctrl.turning?[]:[...modulos.map(m=>m.foco?.()),cartel(),ropa()].filter(Boolean).sort((a,b)=>(b.prioridad||0)-(a.prioridad||0))
 }
 let pendiente=null,recorrido=0
 function soltar(){
  pendiente=null;recorrido=0
  pulsado=false;ctrl.ajustes.gestoFijo=false;dx=dy=0
  const f=previo;previo=null;f?.soltar?.()
 }
 function tecla(k,e){
  if(!activo||suspendido||enModal)return false
  if(libreta.escribir(k,e))return true
  if(camara.activa){
   if(e.repeat&&k==='KeyF')return true
   if(!camara.tecla(k,e))return false
   soltar();return true
  }
  if(k==='Tab'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
   if(!e.repeat&&!pulsado&&!ctrl.turning&&!techo.subida&&!selector.activa)misiones.diario.abrir()
   return true
  }
  if(prologo.ubicando||prologo.llevando){
   // La calle y el invernadero siguen siendo transitables. No permitir
   // que la misma E inicie el arrastre del lavadero, ni al soltarla.
   if(!e.repeat&&prologo.tecla(k))return true
   if(k==='KeyE'&&!e.repeat){ctrl.look();buscar();soltar();focos[0]?.usar?.()}
   return !['KeyW','KeyA','KeyS','KeyD','KeyC','ShiftLeft','ShiftRight','KeyH','KeyP','Escape'].includes(k)
  }
  if(reparto.dialogo&&reparto.tecla(k))return true
  if(k==='KeyQ'){
   if(!e.repeat){
    soltar()
    if(!ctrl.turning)ventas.tecla('Escape')
    if(ctrl.moving)ctrl.cancel()
    if(util)equipar(null)
   }
   return true
  }
  if(ctrl.turning)return false
  if(!e.repeat){
   for(const m of modulos)if(m.tecla?.(k,e))return true
   if(k==='Escape'&&util){soltar();equipar(null);return true}
  }
  if(k==='KeyE'&&!e.repeat){
   ctrl.look();buscar()
   const foco=focos.find(f=>f.usar)
   if(foco){soltar();foco.usar();return true}
   if(util&&!ctx.hit()?.door){avisar('Q · Devolver herramienta');return true}
  }
  return false
 }
 const puede=()=>!prologo.ubicando&&!prologo.llevando&&!techo.subida&&activo&&!suspendido&&!enModal&&!ctrl.turning
 const rayoClick=new T.Raycaster()
 const accionDirecta=f=>f?.directa||f?.abrirLuz||f?.abrirAgenda
 const seleccionable=()=>puede()&&!rueda.abierta&&!ctrl.moving&&!util&&!focos[0]?.id?.startsWith('nudo-')
 function seleccionar(x,y){
  if(!seleccionable()||accionDirecta(focos[0]))return
  if(!document.pointerLockElement&&x!=null&&y!=null){
   const r=canvas.getBoundingClientRect()
   rayoClick.setFromCamera(new T.Vector2(2*(x-r.left)/r.width-1,1-2*(y-r.top)/r.height),camera)
   rayoClick.far=ray.far
   const bajoCursor=inspeccion.elegir(ctrl.pick(rayoClick))
   if(bajoCursor)return bajoCursor
  }
  return inspeccion.elegir()
 }
 // Un toque breve apunta al píxel elegido, sin alterar la mirada ni
 // repetir la acción de la mira si el dedo no alcanza ningún objeto.
 ctx.tocarEscena=(x,y)=>{
  if(suspendido||enModal||ctrl.turning||pulsado||rueda.abierta||techo.subida||
     prologo.ubicando||reparto.dialogo||feria.editando||bancales.editando||camara.activa||focos[0]?.id?.startsWith('nudo-'))return false
  ctrl.look()
  const r=canvas.getBoundingClientRect()
  if(!r.width||!r.height||x<r.left||x>r.right||y<r.top||y>r.bottom)return false
  rayoClick.setFromCamera(new T.Vector2(2*(x-r.left)/r.width-1,1-2*(y-r.top)/r.height),camera)
  rayoClick.far=ray.far
  const h=ctrl.pick(rayoClick)
  if(activo){
   const accionCafe=cafe.foco(h)
   if(accionCafe?.directa){accionCafe.usar();return true}
  }
  if(activo&&huerto.tocar(rayoClick,h))return true
  if(ctrl.moving||util)return false
  if(activo){
   const foco=agenda.foco(rayoClick,h)||fotones.focoTactil(rayoClick,h)
   if(foco){foco.usar();return true}
   // La sonda de cuidados también consulta el rayo compartido.
   const antes=hitActual
   let vista
   try{
    hitActual=h;ray.ray.copy(rayoClick.ray)
    vista=inspeccion.elegir(h)
   }finally{ray.setFromCamera(centro,camera);hitActual=antes}
   if(vista){inspeccion.abrir(vista);return true}
  }
  if(h.door){ctrl.dispatch(h);return true}
  // Los objetos con una acción de campaña propia se resuelven con el
  // botón principal. No saltarse cobros ni levantar un almácigo al errar.
  if(h.o?.kind==='small'&&!h.o.fixed&&(!activo||Object.hasOwn(fisicos,h.o.id)||h.o.mascota)){
   ctrl.dispatch(h);return !!ctrl.moving
  }
  return false
 }
 ctx.aplicarEnMira=id=>{
  if(!puede()||pulsado||rueda.abierta)return
  ctrl.look();buscar()
  const f=focos[0]
  if(f?.id===id&&f?.tocar)f.tocar()
  else if(f?.texto)avisar(f.texto)
 }
 ctx.ajustarTactil=sentido=>{
  if(util==='escalera')return ctx.pulsarTactil(sentido<0?'ArrowUp':'ArrowDown')
  if(activo&&puede()&&!rueda.abierta&&modulos.some(m=>m.rueda?.(sentido*96)))return
  if(ctrl.moving&&!ctrl.turning)ctrl.ajustarDistancia(-sentido)
 }
 canvas.addEventListener('mousedown',e=>{
  if(!puede()||e.button!==0)return
  ctrl.look();buscar();pulsado=true;dx=dy=0
  pendiente=accionDirecta(focos[0])?focos[0]:seleccionar(e.clientX,e.clientY);recorrido=0
  ctrl.ajustes.gestoFijo=!!focos.find(f=>f.gesto)?.fijar||focos[0]?.id==='horario'
 },true)
 window.addEventListener('mousemove',e=>{
  if(!pulsado)return
  recorrido+=Math.hypot(e.movementX,e.movementY)
  if(recorrido>4)pendiente=null
  dx+=e.movementX;dy+=e.movementY
  if(previo?.fijar||focos.find(f=>f.gesto)?.fijar||focos[0]?.id==='horario')e.stopImmediatePropagation()
 },true)
 canvas.addEventListener('wheel',e=>{
  if(!e.deltaY||e.ctrlKey||e.metaKey||e.shiftKey||(e.buttons&2))return
  const contextual=!rueda.abierta&&puede()&&modulos.some(m=>m.rueda?.(e.deltaY))
  if(contextual||disponible()&&rueda.girar(-Math.sign(e.deltaY))){
   e.preventDefault();e.stopImmediatePropagation()
  }
 },{capture:true,passive:false})
 window.addEventListener('mouseup',e=>{
  if(e.button!==0)return
  if(puede()&&pulsado&&camara.activa&&recorrido<4)camara.disparar()
  if(pulsado&&pendiente&&(seleccionable()||pendiente.directa&&puede()&&pendiente.id===focos[0]?.id)){
   const vista=pendiente
   soltar()
   if(accionDirecta(vista))(vista.clic??vista.usar)()
   else inspeccion.abrir(vista)
   return
  }
  if(puede()&&pulsado&&(dx||dy)){
   const ultimo=previo||focos.find(f=>f.gesto)
   if(ultimo){
    const inicio=!previo;previo=ultimo
    sonido.gesto?.(ultimo.id,util,dx,dy)
    ultimo.gesto({dt:0,dx,dy,inicio})
   }
  }
  soltar()
 },true)
 window.addEventListener('blur',soltar)
 function paso(dt){
  if(!activo){acceso.paso(dt);return}
  if(suspendido)return
  if(llegada.cine){llegada.paso(dt);return}
  ray.setFromCamera(centro,camera);hitActual=null
  for(const m of modulos)m.paso?.(dt)
  llegada.paso(dt)
  if(enModal){focos=[];return}
  buscar()
  const actual=pulsado&&focos.find(f=>f.gesto)
  if(previo&&(!actual||(actual.continuidad||actual.id)!==(previo.continuidad||previo.id))){
   const viejo=previo;previo=null;viejo.soltar?.()
  }
  if(actual){
   const inicio=!previo;previo=actual
   sonido.gesto?.(actual.id,util,dx,dy)
   actual.gesto({dt,dx,dy,inicio})
  }
  dx=dy=0
  if((ultimaHora+=dt)>3){ultimaHora=0;guardar()}
 }
 function pista(){
  const p=pistaActual()
  if(ctx.tactil){
   const f=previo||focos[0],id=f?.id
   const ajuste=util==='escalera'||!!ctrl.moving&&!ctrl.turning||!!f?.abrirLuz||id?.startsWith('nudo-')||
    util==='rodillo'||util==='cuidados-sonda'||util==='cuidados-carro'||util==='cuidados-bomba'||/Rueda (para ver más|Una|Par|Cajón)/.test(p.texto)
   const directo=f?.tocar&&f.gesto?id:null
   const accion=f?.abrirLuz?'Ajustar':f?.abrirAgenda||id==='notebook'?'Abrir':f?.usar?'Acción':null
   acceso.contextual({texto:p.texto,ubicando:p.ubicando,boquilla:p.boquilla,ajuste,accion,directo})
  }
  return p
 }
 function pistaActual(){
  if(enModal)return {}
  const cubierta=!prologo.ubicando&&techo.pista()
  if(cubierta)return cubierta
  if(!activo)return {}
  if(prologo.ubicando||prologo.llevando)return {texto:focos[0]?.texto||'Vuelve al salón por la puerta',plano:focos[0]?.plano,movimiento:focos[0]?.movimiento,teclasFisicas:true,misiones:misiones.leer,ubicando:prologo.ubicando,util}
  const foco=previo||focos[0],e=juego.leer()
  const ver=seleccionable()&&inspeccion.elegir()
  // Compartir el impacto de la mira con la inspección y el riego.
  const zona=!rueda.abierta&&!ctrl.turning&&!ctrl.examinando&&!foco?.plano&&zonaVisible(ctx.hit()?.hit?.object)
  let mirada
  if(zona){
   const titular=ver?.titular||e.vivero.plantas[huerto.zona(ctx.hit())]
   if(titular){
    const p=zona==='tierra'?titular:ver?.p||huerto.ejemplar(ctx.hit())
    if(p)mirada={p,titular,zona}
   }
  }
  const foto=(ver?' · Clic para inspeccionar':'')+(!ctrl.moving&&!util&&e.vivero.regalo&&e.vivero.plantas[huerto.zona(ctx.hit())]?' · F Cámara':'')
  function objetivoAnterior(){
   const inicial=reparto.objetivo()||prologo.objetivo?.()||auxilio.objetivo?.()
   const cultivos=huerto.objetivo?.()
   const tienda=obras.objetivo?.()
   const enObras=['escoba','rodillo','plumilla','llave'].includes(util)||ctrl.moving?.id==='isla-1'||foco?.id==='correr'
   return (enObras&&tienda)||aereas.objetivo()||feria.objetivo()||inicial||barrios.objetivo?.()||expansion.objetivo?.()||fotones.objetivo?.()||cuidados.objetivo?.()||cosechas.objetivo?.()||(e.abierta?ventas.objetivo?.():null)||
    (ctrl.player.x<8.4?tienda||ventas.objetivo?.()||cultivos:cultivos||tienda||ventas.objetivo?.())||
    (e.abierta?'Atiende en el mostrador':'Gira el letrero junto a la entrada')
  }
  const detalle=mirada?foco?.breve??foco?.texto:foco?.texto
  return {mirada,texto:((detalle||'')+foto).replace(/^ · /,''),progreso:foco?.progreso,maduracion:foco?.maduracion,
   movimiento:foco?.movimiento||(ver||accionDirecta(foco)?'clic':null),
   planta:!!ver,teclasFisicas:!!foco?.plano,cepellon:huerto.llevaCepellon,
   get objetivo(){return objetivoAnterior()},misiones:misiones.leer,util,plano:foco?.plano}
 }
 return {ctx,llegada,agenda,misiones,reparto,techo,selector,galeria,camara,aereas,inspeccion,rueda,iniciar,iniciarLibre,salir,pausa,visibilidad,dibujar,tecla,paso,guardar,pista,pendientes,
  prologo,huerto,ventas,feria,obras,barrios,expansion,bancales,cuidados,cosechas,fotones,get activo(){return activo},get enModal(){return enModal}}
}
