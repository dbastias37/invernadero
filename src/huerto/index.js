import {salida} from '../agua/pileta.js'
import {raizComun,unidad,lugar as plaza} from '../jardineras/catalogo.js'
import {contenido,raices,segundosVertido,volumenJardin} from '../jardineras/sustrato.js'
import {miniatura} from '../vivero/escena.js'
import {insumos} from './insumos.js'
import {sacoFlexible} from '../sacos.js'
import {crearAgua} from '../agua/riego.js'
import {validar} from '../aereas/motor.js'
import {cuenco,asociado,impedimento,roseta,nombrePareja,humedad as humedadComun} from '../bancales/rosetas.js'
import {prepararTurba,turbaVacia} from './discos.js'
import {clave,porId} from '../bancales/catalogo.js'
import * as T from 'three'
import {porClave,etapa} from '../vivero/catalogo.js'
import {limpiar} from '../estudio/malla.js'
import {apto,alveolo,sector,capacidad,depositos,presion,nuevoMedio,lleno,listo,litros,pasosMarco} from './medio.js'
import {tierraVacia} from './terreno.js'
import {construirCajon,prepararSaco,tarjetero,semillaEnMano} from './equipo.js'
import {crearGestos} from './gestos.js'

const v=(...a)=>new T.Vector3(...a)
const libre=k=>!sector(k)&&!alveolo(k)
const limitar=x=>Math.max(0,Math.min(1,x))
const texto=(texto,prioridad=42)=>({texto,prioridad})
const claveSobre='huerto-sobre',claveTurba='discos-turba'
const gestosDeUnToque=new Set(['ponerDisco','alisar','plantar'])
const herramientaAgua=k=>Object.hasOwn(depositos,k)
const alcance=2.86
const fotos=new Set(['pala','spray','saco','regadera','balde','martillo'])
const minutos=(p,e)=>{
 const fin=alveolo(p.lugar)?3:sector(p.lugar)&&p.edad<4?4:5
 let seg=0
 for(let i=Math.floor(p.edad);i<fin;i++)seg+=Math.min(1,i+1-p.edad)*(e.fasesSeg?.[i]||e.segundos/5)
 if(!seg)return ''
 const restante=Math.ceil(seg)
 return Math.floor(restante/60)+' min '+String(restante%60).padStart(2,'0')+' s'
}
function nota(p){
 const e=porClave.get(p.clave)
 const cab=e.nombre+' · '+Math.round(p.agua)+' %'
 if(p.plaga)return cab+' · '+e.riesgo+' · Revisa el follaje'
 if(p.agua<e.humedad[0])return cab+' · Falta agua'
 if(p.agua>e.humedad[1])return cab+' · Deja escurrir'
 if(p.edad>=7)return cab+' · Madura'
 if(alveolo(p.lugar)&&p.edad>=3)return cab+' · Cepellón listo · Usa la pala'
 if(p.collar)return cab+(p.aporcada?' · Papas en desarrollo':' · Añade 24 L con el saco')
 if(sector(p.lugar)&&p.edad>=4)return cab+' · Lista para enmacetar con la pala'
 const dur=minutos(p,e)
 return cab+' · '+etapa(e,p)+(dur?' · '+dur:'')
}
export function crearHuerto(ctx){
 const {ctrl,objects,vivero,sonido,avisar}=ctx
 const {espacios}=vivero.lugares
 const cajon=objects.get('cajon-01'),bandeja=objects.get('almaciguero'),bolsa=objects.get('saco')
 const perfil=nuevoMedio(),piezas=construirCajon(cajon),saco=prepararSaco(bolsa)
 const sobres=tarjetero(objects.get('repisa-fondo'),ctx),efecto=crearGestos(ctx),agua=crearAgua(ctx)
 const mezcla=new Map(),s=()=>ctx.juego.leer().vivero,medio=()=>s().medio??perfil
 const turba=prepararTurba(objects.get('repisa-fondo'))
 const quedanDiscos=()=>Math.max(0,(ctx.datos.compras.discos||0)*12-(medio().discosUsados||0))
 const soloKit=()=>!!ctx.datos.compras.discos&&!ctx.datos.compras.tierra
 const suelto=()=>Math.max(0,s().sustrato-(soloKit()?10000:0))
 const listoRegalo=()=>s().regalo
 let activo=false,pan=null,gesto=null,gestoT=0,señal=0
 const vista=(k)=>vivero.mundo.vistos.get(k)?.g
 const punto=k=>{
  const x=espacios.get(k)
  return x.o.node.localToWorld(v(x.x,x.y,x.z))
 }
 function retirar(k){
  const a=mezcla.get(k)
  if(a){a.raiz.removeFromParent();limpiar(a.raiz);mezcla.delete(k)}
 }
 function ejemplar(h){
  const k=zona(h),p=s().plantas[k]
  if(!p?.acompanante)return p
  for(let n=h.hit.object;n;n=n.parent){
   if(n.userData.ejemplarId)return asociado(p,n.userData.ejemplarId)||p
  }
  return h.o.node.worldToLocal(h.hit.point.clone()).x>0?p.acompanante:p
 }
 function vistaPan(){
  if(!pan)return null
  return pan.pareja?vivero.mundo.vistos.get(pan.origen)?.ejemplares?.get(pan.id):vista(pan.origen)
 }
 function soltarPan(){
  if(!pan)return
  const g=vistaPan()
  if(g)g.visible=true
  pan.salir();pan=null
 }
 function refrescar(){
  const m=medio()
  turba.ver(quedanDiscos())
  if(soloKit()&&m.mezcla)bolsa.node.visible=true
  cajon.node.visible=!!ctx.datos.compras.kit&&!ctx.datos.planoCajon
  if(cajon.node.visible){
   piezas.etapa(m.kit)
   piezas.presentar(gesto?.id==='armar-marco'&&!gesto.terminado?gesto.fraccion:0,señal)
  }
  if(!gesto?.id.startsWith('abrirSaco'))saco.boca(+m.apertura)
  sobres.actualizar(s())
  for(const k of mezcla.keys())if(!m.suelos[k]||!espacios.has(k))retirar(k)
  ctx.jardineras?.actualizarTierra(gesto)
  for(const [k,t]of Object.entries(m.suelos)){
   if(!espacios.has(k)||raizComun(k))continue
   if(!mezcla.has(k))mezcla.set(k,t.disco?turbaVacia(espacios.get(k)):tierraVacia(espacios.get(k),k))
   mezcla.get(k).pintar(t,gesto?.id==='alisar-'+k?gesto.fraccion:0)
  }
  if(pan){
   if(ctrl.moving?.id!=='pala'||!asociado(s().plantas[pan.origen],pan.id))soltarPan()
   else if(vistaPan())vistaPan().visible=false
  }
  if(sobres.elegido&&ctx.util!==claveSobre)sobres.devolver()
 }
 function iniciar(){
  activo=true
  for(let n=0;n<6;n++)espacios.set('sector-'+n,{o:cajon,y:.266,x:(n%3-1)*.37,z:(Math.floor(n/3)-.5)*.357,r:.176,n:n+1})
  vivero.mundo.sincronizar(s())
  piezas.iniciar();saco.activar();agua.paso(medio(),0);sobres.iniciar();refrescar()
 }
 function salir(){
  activo=false;gesto=null;soltarPan()
  turba.ver(0)
  if(ctx.util===claveSobre||ctx.util===claveTurba||Object.hasOwn(insumos,ctx.util))ctx.equipar(null)
  sobres.salir();agua.parar();efecto.parar()
  saco.reponer();piezas.salir()
  for(const k of mezcla.keys())retirar(k)
  vivero.mundo.sincronizar({plantas:{}})
  for(let n=0;n<6;n++)espacios.delete('sector-'+n)
 }
 const bolsas=new Map()
 function tomarInsumo(id){
  if(!bolsas.has(id)){
   const g=new T.Group(),f=insumos[id]
   sacoFlexible(g,{...f,abertura:1})
   g.scale.setScalar(.24/f.alto)
   bolsas.set(id,g)
  }
  ctx.equipar(id,bolsas.get(id))
 }
 function paso(dt){
  if(!activo)return
  señal+=dt
  if(gesto&&!gesto.terminado&&señal-gestoT>.45)gesto=null
  refrescar()
  const bolsaMano=bolsas.get(ctx.util)
  if(bolsaMano){
   const u=gesto?.id.startsWith('enmendar-')?Math.sin(Math.PI*gesto.fraccion):0
   bolsaMano.rotation.set(.29,-.31,.11+u*1.64)
   bolsaMano.position.set(Math.min(.32,.34*ctx.ojo.aspect),-.38+.19*u,-.52)
  }
  efecto.paso(dt)
  agua.paso(medio(),dt)
  sobres.inclinar(gesto?.id.startsWith('plantar-')?gesto.fraccion:0)
 }
 function ejecutar(orden,avisarExito=true){
  const r=ctx.viveroAccion({manual:true,...orden})
  if(!r.ok||avisarExito)avisar(r.mensaje)
  if(!r.ok)sonido('error')
  if(r.ok)refrescar()
  return r.ok
 }
 // Un golpe, un arrastre o un flujo. Los flujos contabilizan cada fracción
 // depositada, de modo que cambiar de blanco no abona el resto de la dosis.
 function herramienta(accion,blanco,rotulo,segundos,fin,confirmar,{arrastre=0,eje=null,flujo=0,nivel=0,potencia=1,ancho=.07,prioridad=66}={}){
  const id=accion+'-'+blanco
  let inicioPasada
  if(accion==='alisar'&&raizComun(blanco)){
   const [izq,,der]=raices(blanco)
   inicioPasada=punto(blanco===der?der:izq)
   fin=punto(blanco===der?izq:der)
  }
  const progreso=flujo?nivel:gesto?.id===id?gesto.fraccion:0
  const recarga=accion==='llenarAgua',esAgua=recarga||accion==='verterAgua'
  function soltar(){
   if(gesto?.id===id)gesto=null
   if(esAgua)agua.cortar()
  }
  function usarGesto({dt,dx=0,dy=0,inicio}){
   if(!gesto||gesto.id!==id||inicio)gesto={id,fraccion:0,tiempo:0,dist:0,vertido:0,pendiente:0}
   const a=gesto
   gestoT=señal
   if(a.terminado)return
   const anterior=a.tiempo
   a.tiempo+=Math.min(.18,dt)
   // En un arrastre manda el recorrido, no los fotogramas. Incluso un
   // movimiento completo entre dos frames llega por el evento de mouseup.
   a.dist+=eje==='horizontal'?Math.abs(dx):eje==='golpe'?Math.max(0,dy):Math.hypot(dx,dy)
   a.fraccion=limitar(arrastre?a.dist/arrastre:a.tiempo/segundos)
   if(esAgua)agua.emitir(accion,a.tiempo,fin,potencia,ancho)
   else if(accion==='verterTierra'&&espacios.has(blanco)){
    const lugar=espacios.get(blanco),suelo=mezcla.get(blanco)
    const impacto=fin.clone()
    if(raizComun(blanco))impacto.y=ctx.jardineras.alturaTierra(lugar.o)??lugar.base
    else impacto.y=suelo?suelo.raiz.localToWorld(v(0,lugar.r*.25*Math.min(1,(medio().suelos[blanco]?.ml||0)*3/capacidad(blanco)),0)).y:fin.y-lugar.y+.01
    efecto.animar(accion,impacto,a.fraccion)
   }else if(accion==='enmendar'){
    if(a.fraccion>.32&&a.fraccion<.72)efecto.animar('enmendar',fin,a.fraccion,undefined,insumos[ctx.util].granos[1])
   }else efecto.animar(accion,fin,a.fraccion,inicioPasada)
   if(accion==='abrirSaco')saco.boca(a.fraccion)
   if(flujo){
    // Integrar solo este intervalo: el caudal cambia al bajar el nivel.
    const desde=recarga?.346:.085
    a.pendiente+=flujo*Math.max(0,a.tiempo-Math.max(desde,anterior))
    const ml=Math.floor(a.pendiente)
    if(ml<Math.min(4,flujo*.052))return
    a.pendiente-=ml
    if(a.vertido===0)sonido(accion==='verterTierra'?'hoja':'agua')
    a.vertido+=ml
    if(!confirmar(ml)){a.terminado=true;if(esAgua)agua.cortar()}
   }else if(a.fraccion>=1){
    a.terminado=true
    sonido(accion==='armar'?'pasos':'hoja')
    confirmar()
   }
  }
  // El toque confirma la misma operación que el gesto terminado. Los
  // vertidos y el riego siguen contabilizando solo el tiempo real de uso.
  function tocar(){
   sonido('hoja')
   efecto.toque(accion,fin,inicioPasada)
   confirmar()
  }
  // El flujo depende del tiempo. En los gestos de distancia sugerimos una
  // pasada natural para cada herramienta, sin exigir un eje adicional.
  const movimiento=gesto?.id===id&&gesto.terminado?'soltar':!arrastre?'mantener':
   eje==='golpe'?'abajo':accion==='extraer'||accion==='extraerRoseta'?'arriba':'lateral'
  return {id,texto:rotulo,prioridad,progreso,movimiento,gesto:usarGesto,soltar,fijar:arrastre>0,
   tocar:gestosDeUnToque.has(accion)?tocar:null}
 }
 function zona(h,rayo){
  const {hit,o}=h||{}
  if(!o||!hit||hit.distance>alcance||!o.node.visible||o.cultivo)return null
  if(o.jardin&&!(o.plaza>=3)&&ctrl.moving?.id==='saco'){
   // Desde un costado la primera intersección suele ser la pared interior.
   // Mantener fija la plaza bajo la boca mientras sube la superficie.
   const f=s().jardineras.find(f=>f.id===o.jardin)
   if(f?.maceta!=null){
    const base=o.parent?.node||o.node,boca=espacios.get(plaza(f,1)).y+.023
    const q=base.worldToLocal(hit.point.clone()),ojo=base.worldToLocal((rayo||ctx.ray).ray.origin.clone())
    if(ojo.y>boca&&q.y<=boca+.002){
     q.lerp(ojo,(boca-q.y)/(ojo.y-q.y))
     if(Math.abs(q.x)<=.50&&Math.abs(q.z)<=.214)return plaza(f,q.x<-.149?0:q.x>.149?2:1)
    }
   }
  }
  if(o===bandeja||o===cajon||o.indiceBancal){
   for(let n=hit.object;n&&n!==o.node;n=n.parent){
    for(const [k,a]of vivero.mundo.vistos)if(n===a.g)return k
   }
   const q=o.node.worldToLocal(hit.point.clone())
   if(o.indiceBancal){
    const b=o.bancal
    if(b?.paso!==pasosMarco.length)return null
    const celda=(a,n)=>Math.min(n-1,Math.max(0,Math.floor(a/.4+n*.5)))
    return clave(b.n,celda(q.x,b.w)+b.w*celda(q.z,b.d))
   }
   if(o===bandeja){
    // Desde un costado el rayo puede tocar un tabique o el fondo de la
    // celda vecina. Proyecta el toque a la altura de la boca solo si
    // la primera superficie visible sí pertenece a esta bandeja.
    if(rayo){
     const origen=o.node.worldToLocal(rayo.ray.origin.clone()),boca=espacios.get('celda-0').y
     if(origen.y<=boca||origen.y<=q.y)return null
     q.lerp(origen,(boca-q.y)/(origen.y-q.y))
     if(Math.abs(q.x)>o.w/2||Math.abs(q.z)>o.d/2)return null
    }
    const x=Math.min(3,Math.max(0,Math.round(q.x/.089+1.5)))
    const z=Math.min(2,Math.max(0,Math.round(q.z/.089+1)))
    return 'celda-'+(x+4*z)
   }
   const x=Math.min(2,Math.max(0,Math.round(q.x/.37+1)))
   return 'sector-'+(x+(q.z>0?3:0))
  }
  if(espacios.has(o.id)&&!o.parent?.pot?.match(/^(greda|trenza)$/)&&![...objects.values()].some(a=>a.parent===o))return o.id
  return null
 }
 function guardarSobre(){
  sobres.devolver();ctx.equipar(null)
 }
 function tomarSobre(c){
  const [clave,variante]=c.split('-'),e=porClave.get(clave)
  return {...texto('E · '+e.nombre+' · '+e.formas[+variante]+' × '+s().lotes[c]+(sobres.pagina?' · Rueda para ver más':''),62),
   usar(){
    const modelo=sobres.tomar(c)
    if(modelo){
     ctx.equipar(claveSobre,modelo);sonido('hoja')
     avisar(e.nombre+' · '+(s().sellos?.[c]?.length?'Siembra o devuelve el sobre cerrado en el buzón de la vereda.':(e.siembra||e.inicio)+' · Apunta al sustrato'))
    }
   }}
 }
 function abrir(){
  const o=ctrl.moving
  const punto=o?ctx.camera.localToWorld(v(.04,-.104,-.44)):bolsa.node.localToWorld(v(.055,.346,0))
  return herramienta('abrirSaco','saco','Clic + arrastre · Tira del hilo del saco',.35,punto,
   ()=>ejecutar({tipo:'abrirSaco'}),{arrastre:32})
 }
 function construir(h){
  const {kit}=medio()
  if(ctrl.moving?.id!=='martillo')return texto('Cajón · Toma el martillo del escritorio para armarlo')
  const horizontal=kit===0||kit===4
  const indicacion=horizontal?'Clic + arrastre lateral':'Clic + arrastre hacia abajo'
  // El foco es el mismo entre etapas. El último golpe queda cerrado hasta
  // soltar el botón, aunque la siguiente hilera ya esté en la escena.
  const terminada=gesto?.id==='armar-marco'&&gesto.terminado
  const pista=terminada?'Suelta el clic · '+pasosMarco[kit]:indicacion+' · '+pasosMarco[kit]+' · '+(kit+1)+'/6'
  return herramienta('armar','marco',pista,0,h.hit.point,()=>ejecutar({tipo:'armar',paso:kit}),
   {arrastre:horizontal?42:32,eje:horizontal?'horizontal':'golpe'})
 }
 function plantar(k,pto){
  const c=sobres.elegido
  if(!c)return null
  const [clave,i]=c.split('-'),e=porClave.get(clave)
  const aviso=validar(s(),k,clave)
  if(aviso)return texto(aviso,88)
  if(alveolo(k)&&!e.sobre)return texto(e.inicio+' · Usa una maceta en vez de la bandeja',66)
  if(e.aerea&&(medio().suelos[k]||raizComun(k)))return texto('El clavel de aire necesita un soporte sin tierra',66)
  if(!e.aerea&&!listo(medio(),k))return texto('Prepara el sustrato · Q para guardar el sobre',66)
  const indicacion=ctx.tactil?(e.aerea?'Toca el soporte':'Toca la tierra'):'Mantén clic'
  return herramienta('plantar',k,indicacion+' · '+(e.sobre?'Sembrar ':'Plantar ')+e.nombre+' · Quedan '+s().lotes[c],.63,pto,()=>{
   if(ejecutar({tipo:'plantar',lugar:k,clave,variante:+i},false)){
    avisar(e.nombre+' · '+(s().plantas[k].agua<e.humedad[0]?'Dale su primer riego':'En tierra, con humedad suficiente'))
    if(!s().lotes[c])guardarSobre()
   }
  })
 }
 function regar(k,p,pto,mano){
  const m=medio(),agua=m.agua[mano]
  if(!agua)return texto('Sin agua · Mantén clic en el lavadero para recargar',66)
  const limite=p?humedadComun(p)[1]-2:74
  const humedad=p?.agua??m.suelos[k]?.agua
  if(humedad==null)return texto('Agrega sustrato antes de regar',66)
  if(humedad>=limite)return texto('Ya está húmeda · Quedan '+litros(agua),66)
  const potencia=presion(mano,agua),r=espacios.get(k).r
  const ancho=mano==='spray'?Math.min(.24,Math.max(.086,r*1.68)):Math.min(.125,r*.81)
  const caudal=(capacidad(k)>=6000?830:alveolo(k)?51:233)*potencia
  if(!p&&raizComun(k))pto.y=ctx.jardineras.alturaTierra(espacios.get(k).o)??pto.y
  if(!p&&mezcla.has(k))pto.y=mezcla.get(k).raiz.getWorldPosition(v()).y+.003
  if(mano==='spray'&&p&&ctx.hit().hit)pto.copy(ctx.hit().hit.point)
  return herramienta('verterAgua',k,'Mantén clic · '+(mano==='spray'?'Pulverizar':'Regar')+' · '+Math.round(humedad)+' % · Quedan '+litros(agua),1,pto,
   ml=>ejecutar({tipo:'verterAgua',lugar:k,id:p?.id,ml,herramienta:mano},false),
   {flujo:caudal*(mano==='spray'?.66:1),potencia,ancho,nivel:humedad/limite})
 }
 function pala(k,p,pto){
  if(pan){
   if(pan.origen===k)return {...texto('Cepellón en la pala · E para devolverlo',66),usar:soltarPan}
   const origen=s().plantas[pan.origen],planta=asociado(origen,pan.id),f=porClave.get(planta?.clave)
   if(!f)return null
   if(p&&cuenco(k)&&!pan.pareja){
    const aviso=impedimento(p,planta)
    if(aviso)return texto(aviso,70)
    return herramienta('unirRosetas',k,'Arrastra hacia abajo · Acomodar '+f.nombre+' junto a '+porClave.get(p.clave).nombre,.75,pto,()=>{
     if(pan&&ejecutar({tipo:'unirRosetas',id:pan.id,lugar:pan.origen,destino:k,titular:p.id}))soltarPan()
    },{arrastre:34,eje:'golpe',prioridad:73})
   }
   if(p||alveolo(k))return texto('Busca un lugar libre en el cajón o una maceta',66)
   if(!f.aerea&&!listo(medio(),k))return texto('Llena y aplana el destino · Q devuelve el cepellón',66)
   if(pan.pareja)return herramienta('separarRosetas',k,'Arrastra hacia abajo · Asentar '+f.nombre+' por separado',.75,pto,()=>{
    if(pan&&ejecutar({tipo:'separarRosetas',id:pan.id,lugar:pan.origen,destino:k,titular:origen.id}))soltarPan()
   },{arrastre:34,eje:'golpe',prioridad:73})
   return herramienta('trasplantar',k,'Mantén clic · Bajar y asentar '+f.nombre,.86,pto,()=>{
    if(!pan)return
    if(ejecutar({tipo:'trasplantar',id:pan.id,lugar:pan.origen,destino:k},false)){
     soltarPan();avisar('Trasplante listo · '+f.nombre+' conserva su cepellón')
    }
   })
  }
  if(!p||p.recogida?.paso>0||p.collar)return null
  if(p.acompanante){
   if(p.plaga||p.cuarentena||p.tratada)return texto('Completa el cuidado de ambas rosetas antes de separarlas.',70)
   const elegida=ejemplar(ctx.hit())
   if(!elegida)return null
   const id=elegida.id
   const malla=vivero.mundo.vistos.get(k)?.ejemplares?.get(id)
   if(!malla)return null
   const base=malla.getWorldPosition(v())
   efecto.apuntar(base,.034)
   return herramienta('extraerRoseta',k+'-'+id,'Clic y arrastre · Separar '+porClave.get(elegida.clave).nombre,.53,base,()=>{
    if(!vista(k)||!asociado(s().plantas[k],id))return
    pan=semillaEnMano(ctrl.moving,elegida,vista(k),malla);pan.pareja=true
    malla.visible=false;avisar('Llévala a tierra nivelada · Q para devolverla al cuenco')
   },{arrastre:20,prioridad:73})
  }
  if(p.edad<(alveolo(k)?3:sector(k)?4:2))return texto(nota(p),66)
  return herramienta('extraer',k,'Arrastra hacia arriba · Haz palanca con la pala y levanta el cepellón',.53,pto,()=>{
   if(!vista(k)||s().plantas[k]?.id!==p.id)return
   pan=semillaEnMano(ctrl.moving,p,vista(k))
   vista(k).visible=false
   avisar(roseta(p)?'Prueba una Pliegue de 1,5 L con otra roseta compatible.':'Cepellón en la pala · Llévalo a un lugar preparado')
  },{arrastre:13})
 }
 function tocar(rayo,h){
  if(!activo||ctx.enModal||ctrl.turning||pan||gesto||!rayo||!h||h.door)return false
  if(ctrl.moving&&ctrl.moving.id!=='pala'||ctx.util&&ctx.util!==claveTurba&&ctx.util!==claveSobre)return false
  const f=foco(rayo,h)
  if(!f?.tocar)return false
  f.tocar()
  return true
 }
 function foco(rayo,impacto){
  if(!rayo)efecto.apuntar(null)
  if(!activo||ctrl.turning||ctrl.moving?.kind==='large'||ctx.enModal)return null
  // Nunca usar la mira como sustituto de un toque que cayó en el vacío.
  const h=rayo?impacto:ctx.hit(),o=h.o,mano=ctrl.moving?.id,m=medio()
  if(ctx.util==='semillero')return sobres.foco()
  if(Object.hasOwn(insumos,ctx.util)){
   const material=ctx.util,k=zona(h),p=s().plantas[k],f=insumos[material]
   if(!k||(!p&&!m.suelos[k]?.llano))return texto(f.titulo+' · Apunta a tierra nivelada o una planta · Q para guardar',68)
   return herramienta('enmendar',k,'Mantén clic · '+f.titulo+' · '+f.detalle,.86,punto(k),
    ()=>ejecutar({tipo:'enmendar',material,lugar:k,id:p?.id}),{prioridad:85})
  }
  if(ctx.util===claveTurba){
   const k=zona(h,rayo)
   if(!alveolo(k)||m.suelos[k]||s().plantas[k])return texto(ctx.tactil?'Toca una celda vacía de la bandeja · Quedan '+quedanDiscos():'Busca una celda vacía de la bandeja · Q para dejar los discos',65)
   const pto=punto(k)
   if(!rayo)efecto.apuntar(pto,.036)
   return herramienta('ponerDisco',k,(ctx.tactil?'Toca una celda':'Arrastra hacia abajo')+' · Coloca un disco · Quedan '+quedanDiscos(),0,pto,()=>{
    if(ejecutar({tipo:'ponerDisco',lugar:k,paquetes:ctx.datos.compras.discos})&&!quedanDiscos())ctx.equipar(null)
   },{arrastre:21,eje:'golpe'})
  }
  if(ctx.util&&ctx.util!==claveSobre)return null
  if(!mano&&!ctx.util){
   if(turba.apunta(h)){
    const usar=()=>{ctx.equipar(claveTurba,turba.mano);avisar('Lleva los discos a la bandeja de almácigos.')}
    return {...texto('E · Tomar discos de turba · Quedan '+quedanDiscos(),67),usar,tocar:usar}
   }
   const c=sobres.detectar(rayo||ctx.ray,h.hit)
   if(c){
    const f=tomarSobre(c)
    return {...f,tocar:f.usar}
   }
  }
  if(mano&&!fotos.has(mano))return null
  if(mano==='saco'&&!m.apertura)return abrir()
  if(!mano&&!ctx.util&&o===bolsa&&bolsa.node.visible&&h.hit.distance<=alcance){
   if(!m.apertura)return abrir()
   const compost=s().compost
   if(compost?.ricoML||compost?.normalML)return texto('E · Tomar sustrato · '+litros(compost.ricoML||compost.normalML)+' de compost'+(compost.ricoML?' enriquecido':'')+' para el próximo vertido',52)
   return texto('E · Tomar sustrato · '+(ctx.datos.compras.tierra?'Uso ilimitado':'Quedan '+litros(suelto()))+(m.mezcla?' + '+litros(m.mezcla)+' de cajón':''),52)
  }
  if(o===cajon&&cajon.node.visible&&h.hit.distance<=alcance&&!apto(m,'sector-0'))return construir(h)
  if(o?.bonsai&&herramientaAgua(mano)&&h.hit?.distance<=alcance){
   const f=s().bonsai?.arboles.find(t=>t.id===o.bonsai),volumen=m.agua[mano]
   if(!f?.pos)return null
   if(!volumen)return texto('Sin agua · Mantén clic en el lavadero para recargar',66)
   if(f.S.water>=92)return texto('El bonsái ya está húmedo · Quedan '+litros(volumen),66)
   const potencia=presion(mano,volumen)
   return herramienta('verterAgua',o.id,'Mantén clic · Regar bonsái · '+Math.round(f.S.water)+' % · Quedan '+litros(volumen),1,
    o.node.localToWorld(v(.08,o.suelo,.02)),ml=>ejecutar({tipo:'bonsai',accion:'regar',unidad:o.bonsai,ml,herramienta:mano},false),
    {flujo:potencia*(mano==='spray'?105:225),potencia,ancho:.085,nivel:f.S.water/92})
  }
  if(herramientaAgua(mano)&&o?.id==='agua'&&h.hit.distance<=alcance){
   const volumen=m.agua[mano],tope=depositos[mano]
   if(volumen>=tope)return texto('Lleno · '+litros(tope),66)
   return herramienta('llenarAgua',mano,'Mantén clic · Recargar '+litros(volumen)+' / '+litros(tope),1,
    o.node.localToWorld(v(...salida)),ml=>ejecutar({tipo:'llenarAgua',ml,herramienta:mano},false),
    {flujo:mano==='spray'?940:2600,nivel:volumen/tope})
  }
  const k=zona(h,rayo)
  if(!k){
   if(ctx.util===claveSobre&&sobres.elegido)return texto('Sobre · '+porClave.get(sobres.elegido.split('-')[0]).nombre+' · Q para guardar',26)
   if(mano==='pala'&&pan)return texto('Busca sustrato ya nivelado · Q devuelve el cepellón',26)
   if(herramientaAgua(mano))return texto((mano==='spray'?'Pulverizador':mano==='balde'?'Balde':'Regadera')+' · '+litros(m.agua[mano])+(m.agua[mano]?' · Apunta al sustrato o a la planta':' · Busca el lavadero para recargar'),26)
   return null
  }
  const x=espacios.get(k),pto=punto(k),p=s().plantas[k],t=m.suelos[k]
  const jardin=raizComun(k)&&unidad(s(),k)
  const ml=jardin?contenido(s(),jardin).ml:t?.ml||0,cap=jardin?volumenJardin:capacidad(k)
  const etiqueta=jardin?'Jardinera · Espacio '+x.n:sector(k)?'Cajón '+x.n:alveolo(k)?'Celda '+x.n:(porId.get(k)?.nombre||'Maceta')+' '+litros(capacidad(k))
  if(!rayo)efecto.apuntar(pto,x.r*.92,!!t&&!t.llano&&lleno(m,k))
  if(p&&ctx.juego.leer().mercado?.acuerdo?.lote.some(item=>item.id===p.id))return null
  if(mano==='pala'&&!rayo){
   const f=pala(k,p,pto)
   if(f)return f
  }
  if(herramientaAgua(mano))return regar(k,p,pto,mano)
  if(p){
   // Con la ficha visible, reservar la ayuda inferior para las acciones.
   const accion=(extra,prioridad)=>{
    const breve=alveolo(k)&&p.edad>=3?'Cepellón listo · Usa la pala':
     p.collar&&!p.aporcada?'Añade 24 L con el saco':
     sector(k)&&p.edad>=4?'Lista para enmacetar con la pala':extra
    return {...texto(nota(p)+(extra?' · '+extra:''),prioridad),breve}
   }
   if(ctx.util||mano)return accion('',50)
   if(p.plaga&&!p.cuarentena)return herramienta('revisar',k,'Clic + arrastre · Revisar y limpiar hojas · '+porClave.get(p.clave).riesgo,.65,pto,
    ()=>ejecutar({tipo:'revisar',manual:false,lugar:k,id:p.id}),{arrastre:17,prioridad:89})
   if(p.acompanante){
    const arraigo=Math.min(p.edad,p.acompanante.edad)>=5
    const breve='Pala para separar'+(arraigo?' · T para etiquetar el par':' · En desarrollo')
    return {...texto(nombrePareja(p)+' · '+Math.round(p.agua)+' % · '+breve,p.precio?48:52),breve}
   }
   if(cuenco(k)&&roseta(p)&&p.edad>=2&&!p.precio)return accion('Añade otra roseta con la pala',49)
   return accion(libre(k)&&p.edad>=5?'T para etiquetar':'',42)
  }
  if(t?.disco&&!t.llano)return texto('Disco de turba · Usa el pulverizador para hincharlo · '+t.ml+' %',66)
  if(ctx.util===claveSobre)return plantar(k,pto)
  if(mano==='saco'&&!lleno(m,k)){
   const stock=suelto()+m.mezcla
   if(!ctx.datos.compras.tierra&&stock<=0)return texto('Sin mezcla · Pide otro saco en el notebook',66)
   const nombre=jardin?'jardinera desde '+['la izquierda','el centro','la derecha'][x.n-1]:etiqueta
   return herramienta('verterTierra',k,(ctx.tactil?'Mantén Usar':'Mantén clic')+' · Llenar '+nombre+' · '+litros(ml)+' / '+litros(cap),1,pto,
    ml=>ejecutar({tipo:'verterTierra',ml,lugar:k,soloKit:soloKit()},false),
    {flujo:cap/(jardin?segundosVertido:sector(k)?1.66:alveolo(k)?.63:.94),nivel:ml/cap})
  }
  if(t&&!lleno(m,k))return texto(etiqueta+' · Falta '+litros(cap-ml)+' de mezcla',43)
  if(t&&!t.llano){
   if(mano&&mano!=='pala')return texto(ctx.tactil?'Devuelve la herramienta y toca la tierra para aplanarla.':'Q para dejar la herramienta · Luego alisa con la mano',66)
   const pista=jardin?(ctx.tactil?'Toca para alisar toda la jardinera':'Clic + arrastre · Alisar toda la jardinera'):
    (ctx.tactil?'Toca la tierra para aplanar · ':'Clic + arrastre · Aplanar tierra de ')+etiqueta
   return herramienta('alisar',k,pista,.43,pto,
    ()=>ejecutar({tipo:'alisar',lugar:k}),{arrastre:alveolo(k)?10:21})
  }
  if(t&&jardin)return texto(etiqueta+' · Tierra lista · '+Math.round(t.agua)+' % · Usa un sobre o la pala')
  if(t)return texto(etiqueta+' · Lista · '+Math.round(t.agua)+' % · Usa un sobre o la pala')
  if(!mano&&ctrl.player.x>8.4){
   if(alveolo(k)&&quedanDiscos())return texto(etiqueta+' · Coloca un disco de la repisa superior y añade agua',42)
   return texto(etiqueta+' · Llena con el saco de la repisa'+(sector(k)?'':' · E para mover'),39)
  }
  return null
 }
 function objetivo(){
  if(!activo||!listoRegalo()||ctx.juego.leer().ventas)return null
  const m=medio(),plantas=Object.values(s().plantas)
  if(pan)return 'Con la pala, baja el cepellón sobre tierra preparada.'
  if(!plantas.length){
   if(s().cosecha.length&&!ctx.util&&!ctrl.moving)return 'Cosecha en el canasto. Cultiva una planta viva en maceta para abrir la florería.'
   const discos=Object.values(m.suelos).filter(t=>t.disco)
   if(discos.some(t=>t.llano))return ctx.util===claveSobre?(ctx.tactil?'Toca el disco húmedo para sembrar.':'Mantén clic para sembrar en el disco húmedo.'):'Toma un sobre y siembra en el disco hidratado.'
   if(discos.length)return ctx.tactil?'Guarda los discos. Usa el pulverizador hasta que se hinchen.':'Q para dejar los discos. Riega cada uno con el aspersor hasta que se hinche.'
   if(ctx.util===claveTurba)return ctx.tactil?'Toca una celda vacía para colocar el disco.':'Arrastra hacia abajo en una celda del almácigo para colocar el disco.'
   if(quedanDiscos()&&!m.apertura)return ctx.tactil?'Toca la caja de turba de la repisa superior.':'E sobre la caja de turba en el centro de la repisa superior.'
   if(!m.apertura&&soloKit()&&!m.mezcla)return 'Pide más discos o un saco en el notebook para volver a sembrar.'
   if(!m.apertura)return 'En la repisa del fondo, arrastra el hilo del saco y tómalo con E.'
   if(!Object.values(m.suelos).some(a=>a.llano)){
    if(Object.keys(m.suelos).some(k=>lleno(m,k)))return ctx.tactil?'Devuelve el saco y toca la tierra para aplanarla.':'Q para dejar el saco. Arrastra la mano por la tierra.'
    return ctx.tactil?'Con el saco, apunta a una celda y mantén Usar.':'Con el saco, apunta a una celda del mesón negro y mantén clic.'
   }
   if(ctx.util===claveSobre)return ctx.tactil?'Toca la tierra nivelada para sembrar.':'Mantén clic sobre la tierra nivelada para sembrar.'
   return 'Elige un sobre en Siembra. La lechuga crece rápido.'
  }
  const enferma=plantas.find(p=>p.plaga&&!p.cuarentena)
  if(enferma)return 'Revisa las hojas de '+porClave.get(enferma.clave).nombre+' con la mano libre.'
  const seca=plantas.find(p=>p.agua<porClave.get(p.clave).humedad[0])
  if(seca)return 'Riega '+porClave.get(seca.clave).nombre+' con el aspersor o llena la regadera en la pileta.'
  const avanzada=plantas.find(p=>p.edad>=5&&libre(p.lugar))
  if(avanzada)return null
  const primer=plantas.find(p=>alveolo(p.lugar))
  if(primer&&!ctx.datos.compras.kit&&!m.bancales?.length)return 'Pide el kit de cajón en el notebook mientras crece el almácigo.'
  if(primer&&ctx.datos.planoCajon?.entregado)return 'Mira el plano azul del cajón y arrastra de lado para instalarlo.'
  if(primer&&m.kit<pasosMarco.length&&!m.bancales?.some(b=>b.paso===6))return 'Toma el martillo del escritorio. Arrastra y suelta en cada etapa del cajón.'
  if(primer&&!Object.keys(m.suelos).some(k=>sector(k)&&listo(m,k)))return 'Llena y aplana un sector del cajón con la mezcla del kit.'
  if(primer&&primer.edad>=3)return 'Toma la pala y levanta el cepellón. Llévalo al cajón.'
  const instalado=plantas.find(p=>sector(p.lugar)&&!p.collar&&!p.recogida&&!p.cuarentena)
  if(instalado&&!Object.keys(m.suelos).some(k=>libre(k)&&listo(m,k)))return 'Prepara una maceta del mesón negro con tierra nivelada.'
  if(instalado&&instalado.edad>=4)return 'Saca el cepellón con la pala y asiéntalo en la maceta.'
  const papa=plantas.find(p=>p.collar&&!p.cuarentena)
  if(papa&&!papa.aporcada)return 'Apunta al collar. Añade 24 L con el saco o retíralo arrastrando hacia arriba con la mano.'
  if(papa&&papa.edad>=7)return 'Con la pala, afloja la tierra de la papa de lado y luego hacia abajo.'
  if(papa)return 'Las papas maduran en el cajón. Puedes sembrar otra planta para venderla en maceta.'
  return null
 }
 function implementos(){
  const sobresDisponibles=Object.entries(s().lotes).filter(([,n])=>n>0).map(([c,n])=>{
   const [k,v]=c.split('-'),e=porClave.get(k)
   const forma=e.formas[v]||''
   const nombre=e.nombre.toLowerCase().endsWith(forma.toLowerCase())?e.nombre:e.nombre+' · '+forma
   return [c,nombre+' × '+n,'sobre',()=>{sobres.actualizar(s());tomarSobre(c).usar()},null,()=>miniatura(e,+v)]
  })
  if(quedanDiscos())sobresDisponibles.unshift([claveTurba,'Turba × '+quedanDiscos(),'turba',()=>ctx.equipar(claveTurba,turba.mano)])
  for(const [id,f] of Object.entries(insumos))if(ctx.datos.compras[id])
   sobresDisponibles.unshift([id,f.titulo,'saco',()=>tomarInsumo(id)])
  return [...sobresDisponibles,...sobres.opciones()]
 }
 return {implementos,tocar,get sobreEnMano(){return sobres.elegido},get llevaCepellon(){return !!pan},
  aguaLibre(dt,balde=0){perfil.agua.balde=balde;agua.paso(perfil,dt)},iniciar,salir,paso,foco,zona,ejemplar,efecto,animar:efecto.animar,objetivo,pausa(on){if(on){gesto=null;efecto.parar();agua.parar()}},
  rueda(dy){return activo&&!ctrl.moving&&!ctx.util&&sobres.detectar(ctx.ray,ctx.hit().hit)&&sobres.rueda(dy)}}
}
