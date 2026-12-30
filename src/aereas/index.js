import * as T from 'three'
import {impedimento} from '../poda/estado.js'
import {crearPoda} from './poda.js'
import {borde,radioTierra} from './interior.js'
import {decodificar,macetas,lugar,hueco} from './catalogo.js'
import {posicionValida,altura} from './motor.js'
import {ramifica} from './ramas.js'
import {conjunto,tijeras} from './modelos.js'
import {prepararEntrega} from './entrega.js'
import {limpiar,v} from '../estudio/malla.js'
import {porClave} from '../vivero/catalogo.js'
import {huellaMueble,touches} from '../physics.js'
import {aro,cil,arco,grupo} from '../estudio/taller.js'
const empacada='bolsa-aerea'
export function crearAereas(ctx){
 const {scene,ctrl,objects,vivero,juego,sonido,avisar}=ctx
 const tijera=tijeras(),poda=crearPoda(ctx,tijera),activos=new Map(),raices=new T.Group()
 const s=()=>juego.leer().vivero,acuerdo=()=>juego.leer().mercado?.acuerdo?.lote||[]
 const leer=id=>s().aereas?.find(f=>f.id===id)
 const espacios=vivero.lugares.espacios
 const fin=()=>8.4+2.4*(ctx.datos.expansion?.modulos||5)
 let vista,paquete,enMano,alturaElegida=1.53,ultimo
 const entregas=new Map()
 const quitar=g=>{if(g){g.removeFromParent();limpiar(g)}}
 function ubicar(g,pos){
  g.position.copy(pos)
  g.rotation.y=pos.z>4.8?Math.PI:0
  g.updateMatrixWorld(true)
 }
 function borrar(a,conservar=false){
  a.slots.forEach((f,j)=>{
   const k=lugar(a.id,j),o=objects.get(k)
   if(!o)return
   o.node.removeFromParent()
   if(!conservar){espacios.delete(k);objects.delete(k)}
  })
  quitar(a.g);activos.delete(a.id)
 }
 function sincronizar(){
  if(s()===ultimo)return
  ultimo=s()
  for(const a of activos.values())if(!leer(a.id))borrar(a)
  let cambio=false
  for(const f of s().aereas||[]){
   if(!f.pos)continue
   const previa=activos.get(f.id),firma=JSON.stringify(f)
   if(previa?.firma===firma)continue
   if(previa)borrar(previa,true)
   const q=decodificar(f.sku),m=macetas[q.i],a=conjunto(q,false,f.vasos)
   Object.assign(a,{id:f.id,firma});activos.set(f.id,a);raices.add(a.g)
   const alto=a.alto,gancho=grupo(a.g,0,alto,0)
   const techo=f.pos.x<8.4?3.09:2.98+.375*Math.min(f.pos.z,9.6-f.pos.z)
   if(!m.pared){
    const d=techo-f.pos.y-alto
    cil(gancho,0x685348,0,d*.5,0,.004,d,.004,8)
    cil(gancho,0x866340,0,d,0,.036,.025)
    aro(gancho,0xb98548,0,.012,0,.024,.004).rotation.set(0,Math.PI/2,0)
   }
   a.slots.forEach((slot,j)=>{
    const k=lugar(f.id,j),i=f.vasos[j]
    if(i===-1){espacios.delete(k);objects.delete(k);return}
    if(m.pared)arco(slot,0x7d5637,[[0,alto-slot.position.y,-.18],[0,alto-slot.position.y+.013,-m.r-.024],[0,alto-slot.position.y-.012,-m.r]],.006)
    const o=objects.get(k)||{node:new T.Group(),id:k,aerea:true,fixed:true,type:'aerea',kind:'small',w:m.r*2,d:m.r*2,h:m.h,bodyH:m.h,shelves:[]}
    o.pot=i==null?null:'aerea';o.salon=f.pos.x<8.4;o.slot=slot
    slot.add(o.node);slot.userData.part=k;objects.set(k,o)
    if(i!=null)espacios.set(k,{o,y:borde(m.h),r:radioTierra(m.r),radio:m.r,altura:altura(f,j),pared:m.pared,x:0,z:0,n:j+1})
   })
   ubicar(a.g,f.pos);cambio=true
  }
  if(cambio)vivero.mundo.sincronizar(s())
 }
 function iniciar(){
  scene.add(raices);ctrl.ajustes.colgantes=raices;ultimo=null;sincronizar()
 }
 function soltar(){
  if(enMano&&ctx.util!==empacada){
   quitar(paquete);enMano=paquete=null
  }
  for(const [k,g] of entregas)if(!acuerdo().some(p=>p.lugar===k)){
   quitar(g);entregas.delete(k)
  }
  for(const [id,a]of activos)for(let j=0;j<a.slots.length;j++){
   const k=lugar(id,j)
   a.slots[j].visible=k!==enMano&&!entregas.has(k)
  }
  if(vista&&ctx.util!=='aerea-'+vista.id){
   quitar(vista.g);vista=null
   for(const a of activos.values())a.g.visible=true
  }
 }
 function salir(){
  poda.cerrar();soltar()
  for(const g of entregas.values())quitar(g)
  entregas.clear()
  for(const a of activos.values())borrar(a)
  raices.removeFromParent();delete ctrl.ajustes.colgantes;ultimo=null
 }
 function empezar(f){
  const q=decodificar(f.sku)
  if(!ctx.equipar('aerea-'+f.id))return
  soltar()
  const {g}=conjunto(q,false,f.vasos)
  const marca=aro(g,0xe5bb73,0,-.032,0,macetas[q.i].n===3?.41:.17,.007)
  g.traverse(o=>{if(o.isMesh){o.material.transparent=true;o.material.opacity=.67;o.material.depthWrite=false;o.castShadow=false}})
  scene.add(g);vista={id:f.id,g,marca,m:macetas[q.i]}
  const anterior=activos.get(f.id)
  if(anterior)anterior.g.visible=false
 }
 function apuntar(){
  const {g,m,marca,id}=vista
  const {direction:d,origin:o}=ctx.ray.ray
  const t=m.pared?((d.z>0?9.42:.18)-o.z)/d.z:(3.04-o.y)/d.y
  const p=ctx.ray.ray.at(t,v())
  const pos={x:p.x,y:m.pared?p.y-.25:alturaElegida,z:m.pared?(d.z>0?9.42:.18):p.z}
  const dentro=o.x>.08&&o.x<fin()&&(o.x<8.4)===(p.x<8.4)
  const visible=dentro&&t>0&&t<3.5
  g.visible=visible
  if(!visible)return
  ubicar(g,pos)
  const valida=posicionValida(s(),leer(id),pos,fin())&&![...objects.values()].some(a=>
   !a.aerea&&!a.parent&&a.node.visible&&!a.prologoInactivo&&a.h>pos.y-(m.j===4?.38:.02)&&touches(huellaMueble(a),p.x,p.z,m.n===3?.39:.13))
  marca.material.color.set(valida?0x99ffb9:0xff6858)
  if(valida)return pos
 }
 function ejecutar(orden){
  const r=ctx.viveroAccion(orden)
  avisar(r.mensaje);sonido(r.ok?'hoja':'error')
  if(r.ok){ctx.equipar(null);sincronizar();soltar();ctx.guardar()}
 }
 function herramientas(){
  const lista=[['tijeras','Tijeras de poda','tijeras',()=>ctx.equipar('tijeras',tijera)]]
  for(const f of s().aereas||[])if(!f.pos){
   const q=decodificar(f.sku)
   lista.push(['aerea-'+f.id,q.nombre+' · '+(macetas[q.i].pared?'Pared':'Techo'),'colgante',()=>empezar(f)])
  }
  return lista
 }
 function empacar(k,h,p){
  enMano=k;paquete=prepararEntrega({sku:h.f.sku,i:h.i,p},true)
  ctx.equipar(empacada,paquete);soltar();sonido('hoja')
 }
 function depositar(){
  const k=enMano,h=hueco(s(),k)
  if(!h||!acuerdo().some(a=>a.lugar===k))return
  const mesa=objects.get('mostrador').node
  const sitio=new T.Vector3(.09,1.05,-.27+entregas.size*.23)
  if(ctx.amiga?.reservado(mesa.localToWorld(sitio.clone()),.16)){
   ctx.amiga.orden('bajar')
   avisar('Espera a que Amiga deje espacio para la planta.')
   return
  }
  const g=prepararEntrega({sku:h.f.sku,i:h.i,p:s().plantas[k]})
  g.userData.plantaEntregada=k
  mesa.add(g)
  g.position.copy(sitio);g.rotation.y=-Math.PI/2;g.scale.setScalar(.78)
  g.children[1].position.y=.244
  entregas.set(k,g);ctx.equipar(null);soltar();sonido('hoja')
 }
 function foco(){
  const h=ctx.hit(),k=h?.o?.id,p=s().plantas[k]
  const accion=(texto,usar,prioridad=108)=>({id:'colgante',texto,usar,prioridad})
  if(vista&&ctx.util==='aerea-'+vista.id){
   const pos=apuntar()
   return accion(pos?'E · Colgar aquí'+(vista.m.pared?'':' · Rueda para ajustar la altura')+' · Q Cancelar':
    (vista.g.visible?'Deja espacio libre':vista.m.pared?'Apunta a una pared lateral':'Apunta al techo')+' · Q Cancelar',()=>{if(pos)ejecutar({tipo:'colgar',soporte:vista.id,pos})})
  }
  if(enMano&&ctx.util===empacada)return accion(['mostrador','caja'].includes(k)?'E · Dejar la planta y la bolsa sobre el mostrador':'Lleva la planta y la bolsa al mostrador · Q Devolver',()=>{
   if(['mostrador','caja'].includes(k))depositar()
  },135)
  if(ctx.util==='tijeras'&&!ctrl.moving&&!ctx.enModal){
   const carro=ctx.cuidados.ejemplar()
   const planta=carro||ctx.huerto.ejemplar(h)
   if(!planta)return
   const lugar=planta.lugar
   if(!carro&&ctx.datos.cuidados?.observacion?.id===planta.id)return accion('La planta está en el carro de cuidados.')
   if(acuerdo().some(a=>a.lugar===lugar))return accion('Planta reservada · Termina la venta')
   const aviso=impedimento(planta)
   if(aviso)return accion(aviso)
   const nombre=porClave.get(planta.clave).nombre
   if(ramifica(planta)){
    const a=hueco(s(),lugar)
    if(!a)return
    const modelo=macetas[a.i],alto=altura(a.f,a.j),config=decodificar(a.f.sku)
    return accion('E · Podar '+nombre,()=>poda.abrir(planta,modelo,config,alto))
   }
   return accion('E · Podar '+nombre+(carro?' · Carro de cuidados':''),()=>poda.abrir(planta))
  }
  if(ctrl.moving||!h?.o?.aerea||h.hit.distance>2.86)return
  const a=hueco(s(),k)
  if(!a)return
  const {f,i}=a,q=decodificar(f.sku),m=macetas[q.i]
  const reservada=acuerdo().some(x=>x.lugar===k)
  if(ctx.util)return
  if(reservada)return accion('E · Descolgar y guardar las cuerdas en la bolsa',()=>empacar(k,a,p))
  const mover=()=>empezar(f)
  if(i==null){
   const otro=Object.keys(s().recambios||{}).map(Number).find(n=>s().recambios[n]&&macetas[n].j===m.j)
   if(otro!=null)return accion('E · Encajar '+macetas[otro].nombre,()=>ejecutar({tipo:'insertar',lugar:k,i:otro}))
   return accion('Falta maceta · Compra solo maceta de serie '+m.forma+' · E Mover',mover)
  }
  if(p){
   const estado=p.muerta?'Revisa la planta':p.plaga?'Revisa las hojas':p.agua<porClave.get(p.clave).humedad[0]?'Falta agua':Math.round(p.agua)+' %'
   const precio=p.precio?' · $'+p.precio.toLocaleString('es-CL')+' · T Cambiar':p.edad>=5?' · T Precio':''
   return accion(porClave.get(p.clave).nombre+' · '+estado+precio+' · E Mover · Tijeras para podar',mover,54)
  }
  return accion(m.nombre+' · E Mover · '+(s().medio?.suelos[k]?.llano?'Lista para plantar':'Llena con sustrato'),mover,40)
 }
 function objetivo(){
  if(vista)return vista.m.pared?'Apunta a una pared lateral y pulsa E cuando veas el aro verde.':'Apunta al techo, ajusta la altura con la rueda y confirma con E.'
  if(enMano)return 'E en el mostrador para dejar la planta y la bolsa.'
  const e=juego.leer()
  if(e.id!=='ensayo-aereas')return
  const p=s().plantas['aerea-1-0']
  if(!p)return 'Venta completada · Prueba otro soporte con la rueda en Aéreas.'
  if(acuerdo().some(a=>a.id===p.id))return entregas.has(p.lugar)?
   'Mira la caja y arrastra la boleta hacia arriba para cobrar.':'Con las manos libres, pulsa E en el potus para guardar las cuerdas en una bolsa.'
  if(ctx.util==='tijeras')return p.podas||p.hojasCortadas?.length?'Q para dejar las tijeras · Acércate a la clienta para ofrecer el potus.':'Apunta al potus y pulsa E · Selecciona un tramo con clic y confirma con E.'
  if(!p.podas&&!p.hojasCortadas?.length)return 'Elige Tijeras de poda en la categoría Aéreas de la rueda.'
  return 'Acércate a la clienta y ofrece el potus con precio.'
 }
 return {iniciar,salir,poda,herramientas,foco,objetivo,depositada:k=>entregas.has(k),
  paso(){sincronizar();soltar();if(enMano&&!acuerdo().some(a=>a.lugar===enMano)){ctx.equipar(null);soltar()}},
  rueda(d){if(!vista||vista.m.pared)return false;alturaElegida=T.MathUtils.clamp(alturaElegida-Math.sign(d)*.08,1.15,1.96);return true}}
}
