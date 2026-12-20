import {T,v} from '../art.js'
import {rect,overlap,touches,footprint,validGround,connected} from '../physics.js'
import {litros,pasosMarco} from '../huerto/medio.js'
import {peso} from '../vivero/catalogo.js'
import {clave,macetas,lineas,presupuesto,ampliable} from './catalogo.js'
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
   const x=19.25+i*.5,z=.81+.49*j,b=rect(x,z,o.w,o.d)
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
  ctrl.guardarDistribucion();ctx.equipar(null);cancelar()
  ctx.sonido('elegir');avisar(r.mensaje)
 }
 function marcar(){
  const fin=rincon()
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
  const pedido=etiqueta+' · '+kit.sacos+' sacos'+(tieneMartillo()?'':' + martillo')+' · Arrastra de lado para pagar · R girar · E rectificar'
  return {...arrastre('pedido-bancal',pedido,'lateral',()=>pedir(b)),usar(){plano=null}}
 }
 // El lote se registra mediante una sola compra. Las nueve referencias
 // viajan con la bitácora del cobro y conservan su identidad entre sedes.
 function juegoCacao(grupo){
  if(grupo.some(adquirido))return
  const hueco=entrega({w:.61,d:.61})
  if(!hueco){avisar('Despeja el suelo bajo el muestrario.');return}
  for(const p of grupo.slice(1))ctx.datos.compras[sku(p)]=1
  const r=ctx.comprar(sku(grupo[0]),9990)
  if(!r.ok){
   for(const p of grupo.slice(1))delete ctx.datos.compras[sku(p)]
   avisar(r.mensaje);return
  }
  grupo.forEach((p,i)=>{
   const o=objects.get(p.id)
   activar(o)
   poner(o,{x:hueco.x+(i%3-1)*.194,z:hueco.z+(Math.floor(i/3)-1)*.194})
  })
  ctrl.guardarDistribucion();ctx.sonido('elegir')
  avisar('Nueve macetas Cacao · Recógelas al pie del muestrario con E.')
 }
 function comprar(p){
  const o=objects.get(p.id),lugar=entrega(o)
  if(!lugar){avisar('Despeja el suelo bajo el muestrario.');return}
  const r=ctx.comprar(sku(p),p.precio)
  if(!r.ok){avisar(r.mensaje);return}
  activar(o);poner(o,lugar);ctrl.guardarDistribucion();ctrl.begin(o);ctx.sonido('elegir')
  avisar(p.nombre+' · E para colocar · Q para dejar al pie del muestrario')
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
  if(u.tipo===marca){
   return {...pista('E · Tomar huincha · Mide un bancal de 2 × 2 a 4 × 8 celdas'),usar(){
    cancelar();ctx.equipar(marca,cinta);avisar('Marca una esquina. Si rodeas un bancal vacío, reutilizas sus materiales.')
   }}
  }
  const grupo=macetas.filter(p=>p.tipo===u.tipo&&p.v===u.v)
  const modelo=grupo[0],p=grupo.find(p=>!adquirido(p))
  const tam=modelo.ml?litros(modelo.ml):'Ø '+Math.round(modelo.w*100)+' cm · Funda'
  if(u.tipo==='cacao'&&u.juego){
   if(grupo.some(adquirido))return pista('Juego Cacao incompleto · Rueda para comprar por unidad')
   return arrastre('cacao-9','Juego Cacao × 9 · '+peso(9990)+' · Arrastra hacia abajo para comprar · Rueda por unidad','abajo',()=>juegoCacao(grupo))
  }
  const texto=modelo.nombre+' '+tam+(modelo.tipo==='pliegue'&&modelo.ml===1500?' · Dos rosetas compatibles':'')+(grupo.length===9?' · Rueda para juego de 9':' · Rueda cambia tamaño')
  if(!p)return pista(texto+' · Agotado en esta sede')
  return arrastre('comprar-'+p.id,texto+' · '+peso(p.precio)+' · Arrastra hacia abajo para comprar','abajo',()=>comprar(p))
 }
 return {iniciar,salir,foco,paso(){
  if(activo&&ctx.util!==marca&&(ancla||silueta.g.visible))cancelar()
 },rueda(dy){
  if(!activo||ctrl.moving||ctx.util)return false
  const u=estante.leer(ctx)
  if(!u||u.tipo===marca)return false
  if(u.tipo==='cacao')u.juego=!u.juego
  const n=lineas.find(l=>l[0]===u.tipo).length-2
  u.v=(u.v+Math.sign(dy)+n)%n;estante.muestra(u)
  return true
 },tecla(k){
  if(ctx.util!==marca||!plano||k!=='KeyR')return false
  rotando=true
  const {w,d,x,z}=plano
  plano={w:d,d:w,x:ancla.x-(z-ancla.z),z:ancla.z+(x-ancla.x)}
  return true
 }}
}
