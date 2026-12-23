import {rect,overlap,touches,footprint,validGround} from '../physics.js'
import {pasosMarco} from '../huerto/medio.js'
import {clave,macetas} from './catalogo.js'
import {marco} from './modelos.js'
import {crearPlanos} from './edicion.js'

const sku=p=>'maceta.'+p.id
const pista=texto=>({texto,prioridad:69})
export function crearBancales(ctx){
 const {scene,objects,ctrl,avisar,vivero}=ctx
 const piezas=new Map(),espacios=vivero.lugares.espacios
 const viveroHoy=()=>ctx.juego.leer().vivero
 const medio=()=>viveroHoy().medio
 const tieneMartillo=()=>!!(ctx.datos.compras.kit||medio()?.martillo||medio()?.kit)
 const apoyos=()=>[...objects.values()].filter(o=>!o.parent&&o.node.visible&&!o.prologoInactivo)
 const adquirido=p=>!!ctx.datos.compras[sku(p)]
 const planos=crearPlanos(ctx,apoyos,construir)
 let activo=false,progreso=0,hecho=false
 function instalar(b){
  const {w,d,n,x,z,paso}=b,o=objects.get('bancal-'+n)
  if(!o)return
  o.node.visible=true;o.w=w*.4;o.d=d*.4;o.node.position.set(x,0,z);o.bancal=b
  o.node.rotation.set(0,0,0);o.shade.scale.set(w*.47,d*.47,1)
  if(!piezas.has(n))piezas.set(n,marco(o,b))
  piezas.get(n).etapa(paso)
  o.node.updateWorldMatrix(true,true)
  if(paso===pasosMarco.length)for(let i=0;i<w*d;i++){
   espacios.set(clave(n,i),{o,x:(i%w+.5-w/2)*.4,y:.281,z:(Math.floor(i/w)+.5-d/2)*.4,r:.195,n:i+1})
  }
 }
 function entrega(o){
  const libres=apoyos().filter(a=>a!==o).map(footprint)
  // La zona junto al vidrio ya no tiene mesa. Priorizar el suelo libre y
  // evitar que una entrega de macetas tape un plano todavía sin construir.
  for(const p of [ctx.datos.trazado,ctx.datos.planoCajon])if(p)libres.push(rect(p.x,p.z,p.w*.4,p.d*.4))
  const agua=footprint(objects.get('agua'))
  for(let j=0;j<12;j++)for(let i=0;i<17;i++){
   const x=19.74-i*.48,z=.56+.49*j,b=rect(x,z,o.w,o.d)
   if(!touches(b,ctrl.player.x,ctrl.player.z)&&!libres.some(q=>overlap(q,b,.015))&&validGround(b,libres,ctrl.player,agua))return {x,z}
  }
 }
 function activar(o){
  o.materializar()
  if(o.pot!=='trenza')espacios.set(o.id,{o,y:o.bodyH-.013,x:0,z:0,r:o.w*.408,n:macetas.findIndex(p=>p.id===o.id)+1})
 }
 function poner(o,p){
  scene.add(o.node);o.parent=null;o.level=0
  o.node.position.set(p.x,0,p.z);o.node.rotation.set(0,0,0);o.node.visible=true
  o.node.updateWorldMatrix(true,true)
 }
 function iniciar(){
  activo=true;planos.iniciar()
  for(const p of macetas){
   const o=objects.get(p.id)
   o.node.visible=adquirido(p)
   if(o.node.visible)activar(o)
   if(o.node.visible&&!o.parent&&o.node.position.x===12&&o.node.position.z===4)poner(o,entrega(o)||{x:19.25,z:.81})
  }
  for(const b of medio()?.bancales||[])instalar(b)
  vivero.mundo.sincronizar(viveroHoy())
 }
 function salir(){
  activo=hecho=false;progreso=0;planos.salir()
  vivero.mundo.sincronizar({plantas:{}})
  for(const p of macetas){
   const o=objects.get(p.id)
   o.node.visible=false;o.pot=null;espacios.delete(o.id)
  }
  for(const [n,pieza]of piezas){
   const o=objects.get('bancal-'+n)
   pieza.salir();o.node.visible=false;o.bancal=null
  }
  for(const [k,a]of espacios)if(a.o.indiceBancal)espacios.delete(k)
  piezas.clear()
 }
 function arrastre(id,texto,direccion,fn,pto){
  return {id,texto,prioridad:71,fijar:true,progreso,movimiento:hecho?'soltar':direccion,
   gesto({inicio,dx=0,dy=0}){
    if(inicio){progreso=0;hecho=false}
    if(hecho)return
    progreso=Math.min(1,progreso+(direccion==='lateral'?Math.abs(dx):Math.max(0,dy))/42)
    if(pto)ctx.huerto?.animar?.('armar',pto,progreso)
    if(progreso===1){hecho=true;fn()}
   },
   soltar(){progreso=0;hecho=false}}
 }
 function encajar(b,h){
  const lateral=b.paso===0||b.paso===4
  const accion=lateral?'Arrastra de lado':'Arrastra hacia abajo'
  return arrastre('montar-bancal-'+b.n,accion+' · '+pasosMarco[b.paso]+' · '+(b.paso+1)+'/6',lateral?'lateral':'abajo',()=>{
   const r=ctx.viveroAccion({manual:true,tipo:'montarBancal',n:b.n,paso:b.paso})
   if(r.ok){
    instalar(medio().bancales[b.n-1])
    ctx.sonido('pasos')
   }
   avisar(r.mensaje)
  },h.hit.point)
 }
 function construir(b,previo){
  const r=ctx.viveroAccion({...b,tipo:'bancal',tieneMartillo:tieneMartillo(),manual:true})
  if(!r.ok){avisar(r.mensaje);return false}
  if(previo){
   piezas.get(previo.n).salir();piezas.delete(previo.n)
   for(let i=0;i<previo.w*previo.d;i++)espacios.delete(clave(previo.n,i))
   instalar(medio().bancales[previo.n-1])
  }else instalar(medio().bancales.at(-1))
  objects.get('martillo').node.visible=true;avisar(r.mensaje)
  return true
 }
 function recibir(){
  for(const p of macetas){
   const o=objects.get(p.id)
   if(!adquirido(p)||o.node.visible)continue
   const hueco=entrega(o)
   activar(o);poner(o,hueco||{x:18.48,z:2.6})
  }
  ctrl.guardarDistribucion()
 }
 function foco(){
  if(!activo||ctrl.turning||ctx.enModal)return null
  const plano=planos.foco(arrastre)
  if(plano)return plano
  if(ctx.util)return null
  const h=ctx.hit(),b=h?.o?.bancal
  if(b&&b.paso<6&&h.hit.distance<=2.86){
   if(ctrl.moving?.id!=='martillo')return pista('Kit de '+b.w+' × '+b.d+' · Toma el martillo del escritorio para montarlo')
   return encajar(b,h)
  }
  return null
 }
 return {iniciar,salir,foco,recibir,implementos:planos.implementos,tecla:planos.tecla,
  paso(){if(activo)planos.paso()},get editando(){return planos.ocupado}}
}
