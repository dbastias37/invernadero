import {T,box,ivory} from '../art.js'
import {porClave} from '../vivero/catalogo.js'

// El encuadre sale de la escena actual, antes de dibujar manos y visor.
export function crearCamara(ctx,libreta){
 const {camera,juego,canvas,avisar,ctrl}=ctx
 const herramienta='objetivo',visor=new T.Group()
 const activo=()=>ctx.util===herramienta
 const imagen=document.createElement('canvas')
 imagen.width=240;imagen.height=180
 const lapiz=imagen.getContext('2d',{alpha:false})
 let nivel=2,recorrido=0,pendiente=null,usado=false,ancho=0,zoomPrevio=1
 const marcas=[]
 for(const x of [-1,1])for(const y of [-1,1]){
  const marca=new T.Group()
  box(marca,ivory,-x*.04,0,0,.08,.006,.004)
  box(marca,ivory,0,-y*.04,0,.006,.08,.004)
  visor.add(marca);marcas.push({marca,x,y})
 }
 function marco(){
  if(ancho===camera.aspect)return
  ancho=camera.aspect
  const h=Math.tan(34*Math.PI/180)*.83*Math.min(1,ancho*.75)
  for(const {marca,x,y} of marcas)marca.position.set(x*h*4/3,y*h,-1)
 }
 function zoom(n){
  if(camera.zoom!==n){camera.zoom=n;camera.updateProjectionMatrix()}
 }
 function cerrar(){
  if(activo())ctx.equipar(null)
  if(ancho)zoom(zoomPrevio)
  recorrido=ancho=0;usado=false;pendiente=null
 }
 function sujeto(){
  const h=ctx.hit()
  return ctx.huerto.ejemplar?.(h)??juego.leer().vivero.plantas[ctx.huerto.zona(h)]
 }
 function tecla(k){
  if(activo()){
   if(k==='KeyF'||k==='Escape'||k==='KeyQ'){cerrar();return true}
   return ['KeyE','KeyT','KeyM','KeyC','KeyR'].includes(k)
  }
  if(k!=='KeyF'||!juego.leer().vivero.regalo)return false
  if(ctrl.moving||ctx.util){avisar('Deja lo que tienes en la mano antes de sacar la cámara.');return true}
  zoomPrevio=camera.zoom;ctx.equipar(herramienta,visor);marco();zoom(nivel)
  return true
 }
 function foco(){
  if(!activo())return
  const p=sujeto()
  const nombre=p?porClave.get(p.clave).nombre+' · '+Math.round(p.agua)+' % de agua':'Apunta a un cultivo'
  return {id:'foto-'+(p?.id??''),prioridad:500,fijar:true,
   texto:nombre+' · Rueda '+nivel.toFixed(1)+'×'+(p?' · Arrastra abajo para fotografiar':'')+' · F guardar cámara',
   progreso:recorrido,gesto:({dy})=>{
    if(!p||usado||pendiente)return
    recorrido=Math.min(1,Math.max(0,recorrido+dy/74))
    if(recorrido===1){pendiente=p;usado=true}
   },soltar(){recorrido=0;usado=false}}
 }
 function revelar(){
  if(!pendiente||!activo())return
  const p=pendiente;pendiente=null
  if(sujeto()?.id!==p.id){avisar('Vuelve a encuadrar la planta.');return}
  const h=.83*Math.min(canvas.height,canvas.width*.75),w=h*4/3
  lapiz.drawImage(canvas,(canvas.width-w)/2,(canvas.height-h)/2,w,h,0,0,240,180)
  let jpeg=imagen.toDataURL('image/jpeg',.77)
  if(jpeg.length>31000)jpeg=imagen.toDataURL('image/jpeg',.5)
  const r=juego.accion('fotografiar',{lugar:p.lugar,id:p.id,jpeg})
  if(r.ok){libreta.foto(p.clave);ctx.sonido('hoja')}
  avisar(r.mensaje)
 }
 return {tecla,foco,revelar,salir:cerrar,pausa(b){if(b)cerrar()},
  paso(){if(activo())marco();else if(ancho)cerrar()},
  rueda(n){if(activo()){nivel=Math.max(1,Math.min(5,nivel-Math.sign(n)*.25));zoom(nivel);return true}}}
}
