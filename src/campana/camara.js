import {porClave} from '../vivero/catalogo.js'
import {detalleFotografico} from '../vivero/fotografia.js'
import {encuadrar} from './encuadre.js'
import {crearObjetivo} from './objetivo.js'
import {guardarOriginal} from './originales.js'
import {visorFoto} from './visorFoto.js'

const aperturas=[1.8,2.8,4,5.6,8,11,16]
const modos=['auto','planta','conjunto','escena']
const limite=(v,min,max)=>Math.min(max,Math.max(min,v))
function miniatura(original){
 const copia=document.createElement('canvas')
 copia.width=240;copia.height=180
 const lapiz=copia.getContext('2d',{alpha:false})
 lapiz.imageSmoothingQuality='high'
 lapiz.drawImage(original,0,0,240,180)
 for(const calidad of [.84,.72,.55,.38,.24]){
  const jpeg=copia.toDataURL('image/jpeg',calidad)
  if(jpeg.length<32000)return jpeg
 }
}

export function crearCamara(ctx,libreta){
 const {camera,juego,avisar,ctrl}=ctx
 const activo=()=>ctx.util==='objetivo'
 const detalle=detalleFotografico()
 let visor,objetivo,nivel=2,zoomPrevio=1,recorrido=0,pendiente=false,usado=false
 let exposicion=0,manual=null,apertura=2.8,modo='auto',nombre='',ultimo=0
 function zoom(n){
  if(camera.zoom!==n){camera.zoom=n;camera.updateProjectionMatrix()}
 }
 function rueda(n){
  if(!activo())return
  nivel=limite(nivel-Math.sign(n)*.25,1,5)
  zoom(nivel);return true
 }
 function cerrar(){
  if(activo())ctx.equipar(null)
  if(!objetivo)return
  visor.visible(false);ctrl.ajustes.foto=false
  objetivo.soltar();objetivo=null;detalle.soltar()
  zoom(zoomPrevio);recorrido=0;usado=pendiente=false
  ctx.renderer.shadowMap.needsUpdate=true
 }
 function disparar(){
  if(activo()&&!pendiente&&!usado)pendiente=true
 }
 function tecla(k,e={}){
  if(activo()){
   if(k==='KeyF'||k==='Escape'||k==='KeyQ'){cerrar();return true}
   if(k==='KeyB'){cerrar();libreta.abrir('album');return true}
   if(k==='Enter'||k==='KeyE'){if(!e.repeat)disparar();return true}
   if(k==='ArrowLeft'||k==='ArrowRight'){
    manual=apertura=aperturas[limite(aperturas.indexOf(apertura)+(k==='ArrowRight'?1:-1),0,aperturas.length-1)]
    return true
   }
   if(k==='ArrowUp'||k==='ArrowDown'){
    exposicion=limite(exposicion+(k==='ArrowUp'?.5:-.5),-2,2)
    return true
   }
   if(k==='KeyT'){if(!e.repeat)modo=modos[(modos.indexOf(modo)+1)%modos.length];return true}
   if(k==='KeyR'){manual=null;exposicion=0;modo='auto';return true}
   return ['KeyM','KeyC','KeyN','KeyG','KeyJ','KeyL','KeyO','KeyZ'].includes(k)
  }
  if(k!=='KeyF'||!juego.leer().vivero.regalo)return false
  if(ctrl.moving||ctx.util){avisar('Deja lo que tienes en la mano antes de sacar la cámara.');return true}
  if(!ctx.equipar('objetivo'))return true
  ctx.huerto.efecto.parar()
  visor??=visorFoto(tecla,rueda)
  objetivo=crearObjetivo(ctx.renderer)
  zoomPrevio=camera.zoom;zoom(nivel);ctrl.ajustes.foto=true
  visor.visible(true);avisar('')
  return true
 }
 function foco(){
  if(!activo())return
  return {id:'foto',prioridad:500,fijar:true,movimiento:'clic',texto:nombre+' · Clic o Enter para fotografiar · F salir',
   progreso:recorrido,gesto:({dy})=>{
    if(usado||pendiente)return
    recorrido=limite(recorrido+dy/74,0,1)
    if(recorrido===1){disparar();usado=true}
   },soltar(){recorrido=0;usado=false}}
 }
 function guardar(imagen,datos){
  const {tipo,planta,cantidad}=datos
  const motivo=tipo==='planta'&&!planta.vitrina?{lugar:planta.lugar,id:planta.id}:
   tipo==='conjunto'?{tipo,cantidad}:{tipo:'escena'}
  const antes=juego.leer(),original=ultimo=Math.max(ultimo+1,Date.now())
  const r=juego.accion('fotografiar',{...motivo,apertura,exposicion,original,jpeg:miniatura(imagen)})
  if(!r.ok){avisar(r.mensaje);return}
  libreta.foto();ctx.sonido('hoja')
  avisar(r.mensaje)
  const actuales=new Set(juego.leer().album.map(f=>f.original))
  const retiradas=(antes.album||[]).map(f=>f.original).filter(id=>id&&!actuales.has(id))
  guardarOriginal(antes.id,original,imagen,retiradas,juego.persistente&&!juego.ensayo).then(ok=>{
   if(!ok&&juego.leer()?.id===antes.id&&ultimo===original)
    avisar('Se guardó la miniatura. Abre el álbum con B para descargar la foto antes de salir.')
  })
 }
 function dibujar(){
  const h=ctx.hit(),apuntada=ctx.huerto.ejemplar(h)
  const toma=pendiente
  pendiente=false
  let foto,datos
  detalle.dibujar(ctx.scene,camera,plantas=>{
   const encuadre=encuadrar(camera,plantas,apuntada,h?.hit?.distance,modo)
   const {tipo,planta,cantidad}=encuadre
   apertura=manual??(tipo==='conjunto'?5.6:tipo==='planta'?2.8:4)
   datos={...encuadre,apertura,exposicion}
   const raiz=planta&&!planta.vitrina&&juego.leer().vivero.plantas[planta.lugar]
   const p=raiz&&(raiz.id===planta.id?raiz:raiz.acompanante)
   nombre=tipo==='escena'?'Vista general':tipo==='conjunto'?cantidad+' plantas en foco':
    p?porClave.get(p.clave).nombre+' · '+Math.round(p.agua)+' % de agua':'Planta en vitrina'
   visor.pintar(datos,nombre,modo,nivel,recorrido)
   objetivo.visor(ctx.scene,camera,datos)
   if(toma)try{foto=objetivo.capturar(ctx.scene,camera,datos)}
   catch{avisar('No se pudo tomar la foto. Vuelve a intentarlo.')}
  })
  // La acción puede reconstruir la vitrina. Publicar tras restaurar sus mallas.
  if(foto)guardar(foto,datos)
 }
 return {tecla,foco,disparar,dibujar,get activa(){return activo()},salir:cerrar,pausa(b){if(b)cerrar()},
  paso(){if(objetivo&&!activo())cerrar()},
  rueda}
}
