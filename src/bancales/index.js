import {T,v} from '../art.js'
import {rect,overlap,touches,footprint,validGround,connected} from '../physics.js'
import {pasosMarco} from '../huerto/medio.js'
import {peso} from '../vivero/catalogo.js'
import {clave,macetas,presupuesto,ampliable} from './catalogo.js'
import {huincha,taller,guia,marco} from './modelos.js'

const marca='huincha'
const ajustar=a=>Math.round(a/.4)*.4
const sku=p=>'maceta.'+p.id
const eje=(a,b,max)=>Math.max(2,Math.min(max,Math.round(Math.abs(a-b)/.4)))
const pista=texto=>({texto,prioridad:69})
export function crearBancales(ctx){
 const {scene,objects,ctrl,avisar,vivero}=ctx
 const estante=taller(scene,objects),cinta=huincha(),silueta=guia(scene)
 const piezas=new Map(),espacios=vivero.lugares.espacios
 const viveroHoy=()=>ctx.juego.leer().vivero
 const medio=()=>viveroHoy().medio
 const tieneMartillo=()=>!!(ctx.datos.compras.kit||medio()?.martillo||medio()?.kit)
 const apoyos=()=>[...objects.values()].filter(o=>!o.parent&&o.node.visible&&!o.prologoInactivo)
 const adquirido=p=>!!ctx.datos.compras[sku(p)]
 let activo=false,ancla=null,plano=null,progreso=0,hecho=false,rotando=false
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
  for(let j=0;j<3;j++)for(const i of [0,-1,1,-2,-3,-4]){
   const x=19.25+i*.5,z=1.03+.49*j,b=rect(x,z,o.w,o.d)
   if(!touches(b,ctrl.player.x,ctrl.player.z)&&!libres.some(q=>overlap(q,b,.015)))return {x,z}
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
  activo=estante.g.visible=true
  for(const p of macetas){
   const o=objects.get(p.id)
   o.node.visible=adquirido(p)
   if(o.node.visible)activar(o)
   if(o.node.visible&&!o.parent&&o.node.position.x===12&&o.node.position.z===4)poner(o,entrega(o)||{x:19.25,z:.81})
  }
  for(const b of medio()?.bancales||[])instalar(b)
  vivero.mundo.sincronizar(viveroHoy())
 }
 function cancelar(){
  ancla=plano=null;silueta.g.visible=rotando=hecho=false;progreso=0
 }
 function salir(){
  activo=estante.g.visible=false
  if(ctx.util===marca)ctx.equipar(null)
  cancelar()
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
  return {id,texto,prioridad:71,fijar:true,progreso,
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
 function rincon(){
  const p=ctx.ray.ray.intersectPlane(new T.Plane(v(0,1,0),0),v())
  if(!p||p.distanceTo(ctx.ray.ray.origin)>4.25)return
  return {x:ajustar(p.x),z:ajustar(p.z)}
 }
 function medir(fin){
  const dx=fin.x-ancla.x,dz=fin.z-ancla.z
  const w=eje(fin.x,ancla.x,Math.abs(dx)>=Math.abs(dz)?8:4)
  const d=eje(fin.z,ancla.z,Math.abs(dx)>=Math.abs(dz)?4:8)
  return {w,d,x:ancla.x+(dx<0?-1:1)*.2*w,z:ancla.z+(dz<0?-1:1)*.2*d}
 }
 function conflicto({x,z,w,d},final=false){
  const a=rect(x,z,w*.4,d*.4),fin=8.4+(ctx.datos.expansion?.modulos||5)*2.4
  if(x-.2*w<8.51||x+.2*w>fin-.11)return 'Busca piso libre dentro del invernadero'
  if(z-.2*d<1.35||z+.2*d>7.88)return 'Deja libre el acceso al taller y al pasillo'
  if(touches(a,ctrl.player.x,ctrl.player.z))return 'Da un paso fuera del trazado'
  const previo=ampliable(viveroHoy(),{w,d,x,z})
  const obstaculos=apoyos().filter(o=>!previo||o.indiceBancal!==previo.n).map(footprint),agua=footprint(objects.get('agua'))
  const cajon=objects.get('cajon-01')
  if(!cajon.node.visible)obstaculos.push(footprint(cajon))
  if(obstaculos.some(b=>overlap(a,b,.56)))return 'Deja un espacio de trabajo entre los muebles'
  if(!validGround(a,obstaculos,ctrl.player,agua))return 'La puerta, el pasillo o la pileta quedarían bloqueados'
  if(final&&!connected([...obstaculos,a],ctrl.player,agua))return 'Desde aquí no se puede circular. Rectifica el plano.'
 }
 function pedir(b){
  const error=conflicto(b,true)
  if(error){avisar(error);return}
  if(!ctx.datos.trazado?.entregado){
   if(ctx.juego.leer().envios?.some(q=>!q.recibido&&q.items.some(p=>p.id==='bancal.medida'))){
    avisar('Hay un kit en tránsito. Recíbelo en el muelle del salón.');return
   }
   ctx.datos.trazado={...b}
   ctx.guardar();cancelar();ctx.equipar(null)
   avisar('Medidas guardadas · Confirma el bancal en Obras del notebook.')
   return
  }
  const previo=ampliable(viveroHoy(),b)
  const r=ctx.viveroAccion({...b,tipo:'bancal',tieneMartillo:tieneMartillo(),manual:true})
  if(!r.ok){avisar(r.mensaje);return}
  if(previo){
   piezas.get(previo.n).salir()
   piezas.delete(previo.n)
   for(let i=0;i<previo.w*previo.d;i++)espacios.delete(clave(previo.n,i))
   instalar(medio().bancales[previo.n-1])
  }else instalar(medio().bancales.at(-1))
  objects.get('martillo').node.visible=true
  delete ctx.datos.trazado;ctx.guardar();ctrl.guardarDistribucion();ctx.equipar(null);cancelar()
  ctx.sonido('elegir');avisar(r.mensaje)
 }
 function marcar(){
  const fin=rincon()
  const pendiente=ctx.datos.trazado
  if(pendiente?.entregado&&!plano&&fin){
   const w=pendiente.w,d=pendiente.d
   plano={x:fin.x,w,d,z:fin.z}
   ancla={x:fin.x-w*.2,z:fin.z-d*.2}
  }
  if(!ancla){
   if(!fin||fin.x<8.5||fin.z<1.35||fin.z>7.9)return pista('Huincha · Mira el suelo del invernadero · Q para devolver')
   return arrastre('clavar-estaca','Arrastra hacia abajo · Clavar la primera estaca · Q para cancelar','abajo',()=>{ancla=fin;ctx.sonido('pasos')})
  }
  if(!plano&&!fin){silueta.g.visible=false;return pista('Mira el piso y camina hasta la esquina opuesta · Q para cancelar')}
  const b=plano||medir(fin),error=conflicto(b),kit=presupuesto(viveroHoy(),b,!tieneMartillo())
  silueta.mostrar(b,!error)
  const etiqueta=(kit.amplia?'Ampliar '+kit.amplia+' · ':'')+b.w+' × '+b.d+' · '+kit.n+' plantas · '+peso(kit.total)
  if(error)return {...pista(error+' · '+(plano?'R girar · E rectificar':'Q cancelar')),usar(){plano=null;rotando=false}}
  if(!plano)return {...pista(etiqueta+' · Mide caminando · E fija esta esquina · Q cancela'),usar(){plano=b}}
  if(rotando)return {...pista(etiqueta+' · R gira · E confirma el ángulo'),usar(){rotando=false}}
  const pedido=etiqueta+' · '+kit.sacos+' sacos'+(tieneMartillo()?'':' + martillo')+(pendiente?.entregado?' · Kit pagado · Arrastra de lado para instalar · R girar · E reubicar':' · Arrastra de lado para guardar el plano · R girar · E rectificar')
  return {...arrastre('pedido-bancal',pedido,'lateral',()=>pedir(b)),usar(){plano=null}}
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
  if(ctx.util===marca)return marcar()
  if(ctx.util)return null
  const h=ctx.hit(),b=h?.o?.bancal
  if(b&&b.paso<6&&h.hit.distance<=2.86){
   if(ctrl.moving?.id!=='martillo')return pista('Kit de '+b.w+' × '+b.d+' · Toma el martillo del escritorio para montarlo')
   return encajar(b,h)
  }
  if(ctrl.moving)return null
  const u=estante.leer(ctx)
  if(!u)return null
  return cintaDisponible()
 }
 function cintaDisponible(){
  const t=ctx.datos.trazado
  return {...pista(t?.entregado?'E · Retirar kit de bancal y ubicarlo sobre el trazado':'E · Tomar huincha · Mide un bancal de 2 × 2 a 4 × 8 celdas'),usar(){
   cancelar();ctx.equipar(marca,cinta)
   if(t?.entregado){
    plano={x:t.x,z:t.z,w:t.w,d:t.d}
    ancla={x:t.x-t.w*.2,z:t.z-t.d*.2}
    avisar('Kit listo. Revisa el marco y arrastra de lado para instalarlo.')
   }else avisar('Marca una esquina. Al terminar, envía las medidas al notebook.')
  }}
 }
 return {iniciar,salir,foco,recibir,medir:()=>cintaDisponible().usar(),paso(){
  if(activo&&ctx.util!==marca&&(ancla||silueta.g.visible))cancelar()
 },tecla(k){
  if(ctx.util!==marca||!plano||k!=='KeyR')return false
  rotando=true
  const {w,d,x,z}=plano
  plano={w:d,d:w,x:ancla.x-(z-ancla.z),z:ancla.z+(x-ancla.x)}
  return true
 }}
}
