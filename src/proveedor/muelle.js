import {fuenteRotulo} from '../rotulos.js'
import {group,box,cyl,green,pine,ivory,copper,iron,sign,writing,wood,batch} from '../art.js'
import {peso} from '../vivero/catalogo.js'
import {siguiente} from './motor.js'

// Una única mesa de recepción por local. Las cajas esperan por orden de
// llegada y la cinta y las solapas conservan su estado al cambiar de sede.
export function crearMuelle(ctx){
 const g=group(ctx.scene,5.75,0,8.77)
 g.name='Muelle de Casa&Jardín';g.rotation.y=Math.PI;g.visible=false
 const base=group(g),tabla=wood(0xc6935a)
 for(const x of [-.53,.53])for(const z of [-.29,.29]){
  box(base,green,x,.26,z,.074,.45,.074,.014)
  cyl(base,iron,x,.075,z,.064,.038).rotation.z=Math.PI/2
 }
 for(const y of [.16,.47])box(base,tabla,0,y,0,1.19,.063,.75,.015)
 for(let i=-3;i<=3;i++)box(base,pine,i*.153,.28,0,.145,.169,.58,.005)
 box(base,green,0,.389,.35,1.2,.18,.066,.009)
 sign(base,0,.39,.385,1.08,.123,0,writing('CASA&JARDÍN     /     ENTREGAS'))
 const luz=box(g,copper,-.48,.495,.34,.105,.037,.027,.006)
 batch(base)
 const caja=group(g,-.143,.504,0)
 const carton=0xcf9052
 for(const s of [-1,1]){
  box(caja,carton,s*.41,.19,0,.013,.38,.51)
  box(caja,carton,0,.19,s*.255,.826,.38,.013)
 }
 box(caja,0x8b5533,0,.009,0,.82,.018,.51)
 const alas=[1,-1].map(s=>{
  const a=group(caja,s*.413,.382,0)
  box(a,0xe1ac6c,-s*.205,0,0,.408,.012,.514)
  return a
 })
 const cinta=box(caja,0xad7639,0,.394,0,.082,.006,.536)
 const contenido=group(caja)
 box(contenido,ivory,0,.18,0,.76,.29,.455,.037)
 box(contenido,green,0,.325,0,.068,.012,.46)
 box(contenido,green,0,.325,0,.76,.012,.044)
 const sello=sign(caja,0,.208,.263,.564,.211,0,()=>{})
 const rotulo=sello.material.map
 let devolucion=false,retorno=0
 let actual,visible=false,anterior='',avance=0,listo=false,anuncio=''
 const leyendas=['Tira de la cinta hacia abajo','Abre la solapa hacia la izquierda','Abre la solapa hacia la derecha','Levanta el contenido hacia arriba']
 function animar(){
  if(!actual)return
  const n=actual.paso
  caja.position.y=.504+(devolucion?.09:retorno*.09)
  caja.position.x=-.143+(devolucion?.22*avance:0)
  cinta.visible=n===0
  cinta.scale.z=devolucion?1:Math.max(.01,1-avance)
  cinta.position.z=devolucion?0:.268*avance
  alas[0].rotation.z=-2.2*(n>2?1:n===2?avance:0)
  alas[1].rotation.z=2.2*(n>1?1:n===1?avance:0)
  contenido.position.y=n===3?.34*avance:0
 }
 function refrescar(){
  const e=ctx.juego.leer()
  actual=siguiente(e.envios,e.tiempo)
  const clave=actual?.numero||''
  if(clave===anterior)return
  anterior=clave;devolucion=false;retorno=0
  caja.visible=luz.visible=!!actual
  if(!actual)return
  const {image:a}=rotulo,b=a.getContext('2d')
  b.fillStyle='#fff4d1';b.fillRect(0,0,a.width,a.height)
  b.fillStyle='#1a4838';b.font=fuenteRotulo(55);b.fillText('Casa&Jardín   /   '+e.nombre,42,83,940)
  b.font=fuenteRotulo(73);b.fillText(actual.items[0].nombre,42,195,940)
  b.fillStyle='#a54329';b.font=fuenteRotulo(46,'normal')
  b.fillText('Nº '+clave.slice(8)+'     ·     '+actual.items.length+' un.     ·     Día '+actual.dia,42,321,940)
  rotulo.needsUpdate=true
  animar();g.updateWorldMatrix(true,true)
 }
 function soltar(){listo=false;avance=retorno=0;animar()}
 function confirmar(){
  ctx.guardar()
  const {numero,paso}=actual
  const r=ctx.juego.accion('recibirEnvio',{numero,paso})
  if(r.ok&&paso===3){
   const m=ctx.juego.leer().mundo
   Object.assign(ctx.datos.compras,m.compras)
   if(m.expansion)ctx.datos.expansion=structuredClone(m.expansion)
   for(const k of ['trazado','planoCajon'])if(m[k])ctx.datos[k]=structuredClone(m[k])
   ctx.recibirEquipo()
   ctx.bancales.recibir()
   ctx.expansion.recibir?.()
   ctx.cuidados.recibir?.()
   ctx.guardar()
  }
  ctx.sonido(!r.ok?'error':paso===0?'cinta':paso===3?'elegir':'hoja')
  ctx.avisar(r.mensaje)
  avance=0;refrescar();animar()
 }
 function foco(){
  if(!visible||ctx.enModal||ctx.ctrl.moving||ctx.util||ctx.ctrl.player.x>=8.41)return
  if(!actual||!ctx.ray.intersectObject(caja,true).some(h=>h.object.visible&&h.distance<2.65))return
  const {numero,paso,items}=actual
  const total=items.reduce((s,p)=>s+p.precio,0)
  const instruccion=devolucion?'Devolver caja por '+peso(total)+' · Izquierda confirma · Abajo cancela':
   (paso+1)+'/4  ·  '+leyendas[paso]+(paso===0?' · Arriba para devolver':'')
  return {id:'despacho-'+numero+'-'+paso,prioridad:105,fijar:true,progreso:Math.max(avance,retorno),
   texto:items[0].nombre+'  ·  '+instruccion,soltar,
   usar(){ctx.avisar(items.map(p=>p.nombre).join(' · '))},
   gesto({dx,dy}){
    if(listo||actual?.numero!==numero||actual.paso!==paso)return
    if(devolucion){
     retorno=Math.max(0,retorno+dy/75)
     avance=Math.min(1,Math.max(0,avance-dx/105))
     if(retorno>=1||avance>=1){
      listo=true;devolucion=false
      if(retorno<1){
       ctx.guardar()
       const r=ctx.juego.accion('devolverEnvio',{numero})
       ctx.sonido(r.ok?'monedas':'error');ctx.avisar(r.mensaje);refrescar()
      }else ctx.avisar('Conservaste la caja.')
      avance=retorno=0
     }
     animar();return
    }
    if(paso===0){
     retorno=Math.max(0,retorno-dy/90)
     if(retorno>=1){
      listo=devolucion=true;avance=retorno=0
      ctx.avisar('Suelta y arrastra a la izquierda para devolver el paquete completo por '+peso(total)+'.')
      animar();return
     }
    }
    avance=Math.min(1,Math.max(0,avance+[dy,-dx,dx,-dy][paso]/85))
    animar()
    if(avance>=1){listo=true;confirmar()}
   }}
 }
 function paso(){
  if(!visible)return
  refrescar()
  if(actual&&!ctx.enModal&&anuncio!==actual.numero){
   anuncio=actual.numero;ctx.sonido('puerta');ctx.avisar('Llegó '+actual.items[0].nombre+' · Retira el pedido en el salón, junto al taller.')
  }
 }
 return {foco,paso,iniciar(){
  anterior=anuncio='';visible=g.visible=true;caja.visible=luz.visible=false
  refrescar();soltar()
 },salir(){visible=g.visible=false;actual=null},
 objetivo(){
  if(ctx.util||ctx.ctrl.moving)return
  if(devolucion)return 'Devolver paquete · Arrastra a la izquierda para confirmar o abajo para conservarlo.'
  if(actual)return 'Pedido listo · En el salón, abre la caja junto al taller. '+leyendas[actual.paso]+'.'
  const e=ctx.juego.leer()
  if(e.mundo?.trazado?.entregado||e.mundo?.planoCajon?.entregado)return 'Kit recibido. Mira el plano azul en el suelo y arrastra de lado para instalarlo. Con E puedes moverlo.'
 }}
}
