import {T,group,geom,box,cyl,tube,batch,wood,green,ivory,iron} from '../art.js'
import {pendientes,posicionPizarra} from './pendientes.js'

const filas=4
const miel='#ffcc7e',blanco='#fff2cf',menta='#a3dbc4'
function pintar(b,lista,pagina,dia){
 const trazo=(t,x,y,tam,ancho,color=blanco,fuente='bold Arial,sans-serif',alinear='left')=>{
  b.fillStyle=color;b.font=fuente.replace(' ', ' '+tam+'px ');b.textAlign=alinear
  b.fillText(t,x,y,ancho)
 }
 const raya=(y,color)=>{b.fillStyle=color;b.fillRect(56,y,1424,3)}
 const fondo=b.createLinearGradient(0,0,0,880)
 fondo.addColorStop(0,'#245145');fondo.addColorStop(.67,'#163d36');fondo.addColorStop(1,'#12342f')
 b.fillStyle=fondo;b.fillRect(0,0,1536,880)
 for(let j=0;j<1800;j++){
  b.fillStyle=j%2?'#ffffff08':'#11181110'
  b.fillRect((j*227.37)%1536,(j*379.859)%880,1+j%22,2)
 }
 function rama(x,y,tam){
  b.save();b.translate(x,y);b.scale(tam,tam)
  b.lineCap='round';b.lineWidth=5;b.strokeStyle=menta
  b.beginPath();b.moveTo(-34,36);b.quadraticCurveTo(0,22,28,-38);b.stroke()
  for(const [dx,dy,a] of [[-19,8,-.16],[-6,-9,-.1],[15,-31,.68],[25,-4,1.22],[8,16,1.34]]){
   b.beginPath();b.ellipse(dx,dy,7,16,a,0,2*Math.PI);b.fillStyle=menta;b.fill()
  }
  b.restore()
 }
 rama(99,88,1.06)
 trazo('Pedidos',174,126,108,620,blanco,'bold Georgia,serif')
 trazo('Día '+dia,1470,107,56,380,miel,'bold Georgia,serif','right')
 raya(167,miel)
 if(!lista.length){
  rama(769,350,2.3)
  trazo('Sin pedidos pendientes',768,551,76,1300,blanco,'italic Georgia,serif','center')
  trazo('Aquí aparecerán los encargos y las entregas.',768,635,44,1300,menta,'bold Arial,sans-serif','center')
 }
 for(const [i,[nombre,planta,n,estado,detalle]] of lista.slice(pagina*filas,(pagina+1)*filas).entries()){
  const y=235+i*148
  trazo('×'+n,64,y+39,61,105,miel)
  trazo(nombre,213,y-6,43,770,menta)
  trazo(planta,211,y+57,58,862)
  trazo(estado,1465,y+4,51,350,miel,'bold Arial,sans-serif','right')
  if(detalle)trazo(detalle,1465,y+57,37,354,blanco,'bold Arial,sans-serif','right')
  raya(y+86,'#97c2a566')
 }
 trazo(lista.length===1?'1 pendiente':lista.length+' pendientes',62,845,44,750,menta)
 trazo((pagina+1)+' / '+Math.max(1,Math.ceil(lista.length/filas)),1470,845,43,360,blanco,'bold Arial,sans-serif','right')
}

export function crearMural(ctx){
 const soporte=group(ctx.building.galeria.fondo,-.045,0,0)
 soporte.name='Riel de pedidos'
 soporte.rotation.y=-Math.PI/2
 soporte.visible=false
 const roble=wood(0xcb8951),laton=0xe6ad5a
 box(soporte,iron,4.8,2.34,0,9.46,.047,.018)
 box(soporte,laton,4.8,2.354,.011,9.46,.006,.004)
 const tablero=group(soporte)
 tablero.name='Pizarra de pedidos'
 box(tablero,green,0,0,.015,1.924,1.142,.03,.012)
 for(const s of [-1,1]){
  box(tablero,roble,s*.941,0,.027,.055,1.16,.038,.006)
  box(tablero,roble,0,s*.555,.027,1.837,.057,.038,.005)
  box(tablero,laton,0,s*.528,.039,1.839,.006,.006)
  box(tablero,laton,s*.915,0,.039,.006,1.056,.006)
  for(const t of [-1,1])cyl(tablero,laton,s*.943,t*.554,.047,.011,.005,.011,12).rotation.x=Math.PI/2
 }
 box(tablero,roble,.524,-.569,.05,.689,.023,.068,.006)
 box(tablero,iron,.602,-.534,.062,.185,.044,.034,.005)
 box(tablero,0xa06b40,.602,-.51,.062,.19,.012,.036,.003)
 for(let i=0;i<2;i++)cyl(tablero,i?ivory:laton,.27+i*.1,-.546,.066,.01,.082).rotation.z=Math.PI/2
 batch(tablero)
 const tensores=[-1,1].map(s=>{
  const g=group(soporte,0,2.34,.014)
  tube(g,laton,[[0,-.057,.003],[0,.024,.013],[0,.032,-.004],[0,.024,-.023],[0,-.023,-.023]],.008,9)
  const cinta=box(g,0x895533,0,0,0,.032,1,.01)
  return {g,cinta,s}
 })
 const hoja=document.createElement('canvas')
 hoja.width=1536;hoja.height=880
 const textura=new T.CanvasTexture(hoja)
 textura.colorSpace=T.SRGBColorSpace;textura.anisotropy=4
 const cara=geom(tablero,new T.PlaneGeometry(1.835,1.054),new T.MeshBasicMaterial({map:textura}),0,0,.034)
 cara.castShadow=false
 const dialogo=document.createElement('dialog')
 dialogo.setAttribute('aria-label','Pedidos de la sucursal')
 dialogo.style.cssText='width:min(92vw,128vh,1050px);padding:0;background:#163d36;border:8px solid #bc844e;border-radius:9px;box-shadow:0 10px 100px #071d19b0;color:#fff3d4'
 dialogo.innerHTML='<div style="display:flex;justify-content:center;gap:1em;padding:.6em"></div>'
 const nav=dialogo.firstChild
 dialogo.prepend(hoja)
 hoja.style.height='auto'
 let ultima=null,firma='',pagina=0,lista=[],moviendo=false
 function boton(texto,accion){
  const b=document.createElement('button')
  b.textContent=texto;b.onclick=accion
  b.style.cssText='border:1px solid #edca84;border-radius:.4em;padding:.5em .9em;color:#fff3d4;font:600 16px Arial;background:#295749;cursor:pointer'
  nav.append(b);return b
 }
 const anterior=boton('‹ Anterior',()=>cambiar(-1)),siguiente=boton('Siguiente ›',()=>cambiar(1))
 boton('Cerrar',()=>dialogo.close())
 dialogo.addEventListener('close',()=>{if(soporte.visible)ctx.modal(false)})
 dialogo.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')cambiar(e.key==='ArrowLeft'?-1:1)
  e.stopPropagation()
 })
 document.body.append(dialogo)
 function cambiar(salto){
  const n=Math.max(1,Math.ceil(lista.length/filas))
  pagina=(pagina+salto+n)%n
  anterior.hidden=siguiente.hidden=n<2
  hoja.setAttribute('aria-label',lista.slice(pagina*filas,(pagina+1)*filas).map(f=>f.join(' · ')).join(' / ')||'Sin pedidos pendientes')
  pintar(hoja.getContext('2d'),lista,pagina,ultima.dia)
  textura.needsUpdate=true
 }
 function ubicar(pos){
  const {z,y}=posicionPizarra(pos)
  tablero.position.set(z,y,0)
  for(const {g,cinta,s} of tensores){
   g.position.x=z+s*.715
   cinta.scale.y=2.34-y-.565;cinta.position.y=-cinta.scale.y/2
  }
  soporte.updateWorldMatrix(true,true)
 }
 function iniciar(){
  ultima=null;firma='';pagina=0
  ubicar(ctx.datos.ventas?.pizarra||{})
  soporte.visible=true
 }
 function paso(e){
  if(e===ultima)return
  ultima=e
  const nuevas=pendientes(e),clave=JSON.stringify([e.dia,nuevas])
  if(firma===clave)return
  firma=clave;lista=nuevas
  cambiar(0)
 }
 function foco(){
  if(!soporte.visible||ctx.util||ctx.ctrl.moving||ctx.enModal)return
  if(!moviendo){
   if(Math.abs(ctx.camera.position.x-ctx.building.galeria.fondo.position.x)>3.6)return
   const impacto=ctx.ray.intersectObject(tablero,true)[0]
   if(!impacto||impacto.distance>(ctx.hit()?.hit?.distance??Infinity)+.012)return
  }
  return {id:'mural-pedidos',prioridad:95,fijar:true,
   texto:moviendo?'Suelta para fijar la pizarra':'Pedidos · E para leer · Clic y arrastre para mover',
   usar(){ctx.modal(true);dialogo.showModal()},
   gesto({dx,dy}){
    if(!dx&&!dy)return
    moviendo=true
    ubicar({z:tablero.position.x+dx*.0045,y:tablero.position.y-dy*.003})
   },
   soltar(){
    if(!moviendo)return
    moviendo=false
    ;(ctx.datos.ventas??={}).pizarra={z:tablero.position.x,y:tablero.position.y}
    ctx.guardar()
   }}
 }
 function salir(){
  soporte.visible=false;moviendo=false
  if(dialogo.open)dialogo.close()
 }
 return {iniciar,paso,foco,salir}
}
