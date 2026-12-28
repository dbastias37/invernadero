import {activa as encargo,efectos,coincide,revistas,tema,enfoque} from '../revistas/editoriales.js'
import {porClave} from '../vivero/catalogo.js'
import {detalleFotografico} from '../vivero/fotografia.js'
import {encuadrar,vistaSalon,formato} from './encuadre.js'
import {crearObjetivo} from './objetivo.js'
import {guardarOriginal} from './originales.js'
import {visorFoto} from './visorFoto.js'

const aperturas=[1.8,2.8,4,5.6,8,11,16]
const modos=['auto','planta','conjunto','escena']
const limite=(v,min,max)=>Math.min(max,Math.max(min,v))
function miniatura(original){
 const copia=document.createElement('canvas')
 const vertical=original.width<original.height
 copia.width=vertical?180:240;copia.height=vertical?240:180
 const lapiz=copia.getContext('2d',{alpha:false})
 lapiz.imageSmoothingQuality='high'
 lapiz.drawImage(original,0,0,copia.width,copia.height)
 for(const calidad of [.84,.72,.55,.38,.24]){
  const jpeg=copia.toDataURL('image/jpeg',calidad)
  if(jpeg.length<32000)return jpeg
 }
}

export function crearCamara(ctx,libreta){
 const {camera,juego,avisar,ctrl}=ctx
 const activo=()=>ctx.util==='objetivo'
 const detalle=detalleFotografico()
 const paraCata=()=>ctx.llegada?.fase==='foto'
 // Proyectar el centro de la cabeza animada dentro del recorte del JPEG.
 // La comprobación de oclusión usa los mismos obstáculos que la mira.
 function retrato(marco){
  const a=ctx.amiga
  if(!a?.grupo.visible)return
  const punto=a.retrato.clone().applyMatrix4(camera.matrixWorldInverse),z=-punto.z
  if(z<.24||z>4.6)return
  punto.applyMatrix4(camera.projectionMatrix)
  const w=marco*formato(vertical)/camera.aspect
  if(Math.abs(punto.x)>.88*w||Math.abs(punto.y)>.87*marco)return
  const rayo=new ctx.T.Raycaster()
  rayo.setFromCamera(punto,camera)
  rayo.far=camera.position.distanceTo(a.retrato)-.095
  const h=ctrl.pick(rayo)
  if(h.hit||h.door)return
  return z
 }
 let vertical=false,efecto=0,desbloqueada=false,oferta,campana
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
   if(desbloqueada&&k==='KeyV'){if(!e.repeat)vertical=!vertical;return true}
   if(desbloqueada&&k==='KeyX'){if(!e.repeat)efecto=(efecto+1)%efectos.length;return true}
   if(k==='KeyT'){if(!e.repeat)modo=modos[(modos.indexOf(modo)+1)%modos.length];return true}
   if(k==='KeyR'){manual=null;exposicion=efecto=0;modo='auto';return true}
   return ['KeyM','KeyN','KeyG','KeyJ','KeyL','KeyO','KeyZ'].includes(k)
  }
  if(k!=='KeyF'||!juego.leer().vivero.regalo&&!paraCata())return false
  if(ctrl.moving||ctx.util){avisar('Deja lo que tienes en la mano antes de sacar la cámara.');return true}
  if(!ctx.equipar('objetivo'))return true
  ctx.huerto.efecto.parar()
  const eActual=juego.leer()
  desbloqueada=!!eActual.prensa?.camara
  if(campana!==eActual.id){
   vertical=false;efecto=0;modo='auto';oferta=null;campana=eActual.id
   nivel=2;exposicion=0;manual=null
  }
  if(!desbloqueada){vertical=false;efecto=0}
  const nueva=encargo(eActual.prensa)
  if(nueva){
   vertical=true;modo=revistas.get(nueva.revista).tipo
   if(nueva.id!==oferta?.id)nivel=modo==='planta'?2:1
  }
  if(paraCata()){
   modo='auto';vertical=false
   // Partir más cerca si ya mira a la gata. Conservar el control del encuadre.
   const d=camera.position.distanceTo(ctx.amiga.retrato)
   nivel=limite(Math.round(d*8)/4,1,4)
  }
  oferta=nueva
  visor??=visorFoto(tecla,rueda,ctx)
  visor.edicion(desbloqueada)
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
  const antes=juego.leer(),original=ultimo=Math.max(ultimo+1,Date.now(),(antes.album?.at(-1)?.original||0)+1)
  if(vertical)motivo.vertical=true
  if(efecto)motivo.efecto=efecto
  if(vertical&&motivo.tipo==='escena')motivo.salon=!!datos.salon
  const r=juego.accion('fotografiar',{...motivo,apertura,exposicion,original,jpeg:miniatura(imagen)})
  if(!r.ok){avisar(r.mensaje);return}
  libreta.foto();ctx.sonido('hoja')
  const despues=juego.leer()
  avisar(coincide(oferta,despues.album.at(-1))?'¡Lista para '+revistas.get(oferta.revista).nombre+'! Adjunta la foto en Correo.':r.mensaje)
  if(datos.amiga&&paraCata()){
   const {jpeg,vertical}=despues.album.at(-1)
   const a=ctx.datos.prologo.amiga
   Object.assign(a,{jpeg,original,vertical:!!vertical,fase:'correo'})
   ctx.guardar()
   avisar('Foto de Amiga lista. En el notebook, elige Correo y luego Redactar.')
   cerrar()
  }
  const actuales=new Set(despues.album.map(f=>f.original))
  for(const v of despues.prensa?.publicadas||[])actuales.add(v.original)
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
   const marco=visor.marco(camera.aspect,vertical)
   const encuadre=encuadrar(camera,plantas,apuntada,h?.hit?.distance,modo,vertical,marco)
   const {tipo,planta,cantidad}=encuadre
   apertura=manual??(tipo==='conjunto'?5.6:tipo==='planta'?2.8:4)
   const salon=vertical&&tipo==='escena'&&vistaSalon(camera,ctrl.player)
   datos={...encuadre,apertura,exposicion,vertical,efecto,marco,salon}
   const raiz=planta&&!planta.vitrina&&juego.leer().vivero.plantas[planta.lugar]
   const p=raiz&&(raiz.id===planta.id?raiz:raiz.acompanante)
   nombre=tipo==='escena'?'Vista general':tipo==='conjunto'?cantidad+' plantas en foco':
    p?porClave.get(p.clave).nombre+' · '+Math.round(p.agua)+' % de agua':'Planta en vitrina'
   if(paraCata()){
    const z=retrato(marco)
    if(z){
     Object.assign(datos,{amiga:true,tipo:'escena',desde:Math.max(.03,z-.18),hasta:z+.33,planta:null})
     nombre='Amiga · Encuadre listo'
    }else nombre='Encuadra a Amiga'
   }else if(oferta){
    datos.cumple=coincide(oferta,{tipo,cantidad,vertical,salon,clave:tipo==='planta'?p?.clave:undefined})
    const falta=!vertical?'V · Vertical':modo!==revistas.get(oferta.revista).tipo?'T · '+enfoque(oferta):
     tipo==='escena'&&oferta.revista==='patio'?'Apunta al interior del salón':tema(oferta)
    datos.guia=revistas.get(oferta.revista).nombre+'  ·  '+(datos.cumple?'✓ Encuadre listo':falta)
   }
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
