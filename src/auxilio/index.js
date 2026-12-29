import {rotular} from '../idioma/impresion.js'
import {group,box,ball,cyl,sign,green,copper,pine,ivory,pi,batch} from '../art.js'
import {reposicion} from './motor.js'

// El buzón queda en el pilar izquierdo de la puerta, bajo el farol.
// El frente mira hacia la vereda y la tapa se abre hacia quien lo usa.
function buzon(scene){
 const g=group(scene,-.281,1.44,3.68)
 g.name='Buzón de Cata'
 g.rotation.y=-pi/2
 box(g,green,0,0,0,.41,.585,.136,.021)
 box(g,0x193832,0,-.046,.069,.358,.32,.015,.01)
 box(g,copper,0,.293,.018,.454,.053,.207,.013)
 for(let x of [-.188,.188]){
  box(g,pine,x,-.04,.087,.036,.339,.085)
  for(let y of [-.256,.254])ball(g,copper,x,y,.069,.011)
 }
 box(g,ivory,0,-.245,.07,.327,.042,.007,.004)
 box(g,pine,0,-.245,.076,.231,.015,.007)
 batch(g)
 sign(g,0,.19,.070,.337,.119,0,(b,w,h)=>{
  b.fillStyle='#ffdda0';b.textAlign='center';b.textBaseline='middle'
  b.font='bold 104px DMInvernadero,Arial,sans-serif';b.fillText(rotular('CORREO'),w/2,h*.226)
  b.fillStyle='#fff3cd';b.font='italic bold 204px JardinHoja,Georgia,serif';b.fillText('Cata',w/2,h*.642)
 })
 const carta=group(g,0,.076,.083)
 box(carta,0xe5b87b,0,0,0,.326,.077,.021,.006)
 for(const s of [-1,1])box(carta,0xa05b32,s*.073,.01,.012,.144,.006,.002).rotation.z=s*.27
 cyl(carta,0xad4e36,0,-.006,.018,.021,.012).rotation.x=pi/2
 const tapa=group(g,0,-.207,.134)
 box(tapa,pine,0,.12,0,.357,.238,.017,.006)
 box(tapa,copper,0,.168,.012,.289,.063,.021,.007)
 box(tapa,green,0,.168,.024,.246,.027,.005)
 const regalo=group(g,0,-.039,.131)
 box(regalo,0xd99c65,0,0,0,.292,.188,.106,.014)
 box(regalo,0xffe4ad,0,0,0,.035,.193,.11)
 box(regalo,0xffe4ad,0,0,0,.295,.024,.11)
 for(let s of [-1,1])ball(regalo,0xb64d32,s*.021,.104,0,.023,.016,.017).rotation.z=s*.5
 batch(regalo)
 const aviso=ball(g,0xf8c856,0,-.245,.083,.016)
 return {g,dibujar(disponible,pendiente,a){
  aviso.visible=!!disponible||pendiente
  carta.visible=!pendiente
  carta.position.x=a*.129
  carta.position.z=.083+a*.059
  carta.rotation.z=-a*.21
  tapa.rotation.x=pendiente?1.19:0
  regalo.visible=pendiente
  regalo.position.y=-.055+a*.368
  regalo.position.z=.131+a*.18
  regalo.rotation.x=-a*.33
 }}
}
export function crearAuxilio(ctx){
 const modelo=buzon(ctx.scene)
 modelo.g.visible=false
 let disponible=null,pendiente=false,numero=0,avance=0,bloqueado=false,antes
 function actualizar(){
  const e=ctx.juego.leer()
  if(antes===e)return
  antes=e
  const s=e.vivero
  numero=s.auxilio?.numero??0;pendiente=!!s.auxilio?.pendiente
  disponible=e.fisica&&reposicion(s,ctx.datos.compras,e.saldo)
  modelo.dibujar(disponible,pendiente,avance)
 }
 function iniciar(){
  modelo.g.visible=true;antes=null
  actualizar()
  modelo.g.updateWorldMatrix(true,true)
 }
 function soltar(){
  avance=0;bloqueado=false
  modelo.dibujar(disponible,pendiente,0)
 }
 function salir(){soltar();modelo.g.visible=false;antes=null}
 function objetivo(){
  if(pendiente)return 'Buzón de Cata · Retira el paquete junto a la puerta, en la vereda.'
  if(disponible)return 'Cata puede ayudarte · Busca el buzón verde junto a la puerta de la tienda.'
 }
 function enviar(){
  ctx.guardar()
  const recoger=pendiente
  const r=ctx.viveroAccion({tipo:'auxilio',accion:recoger?'recoger':'pedir',numero:recoger?numero:numero+1})
  if(r.ok&&recoger){
   const compras=ctx.juego.leer().mundo?.compras||{}
   const hayEquipo=Object.keys(compras).some(k=>compras[k]!==ctx.datos.compras[k])
   Object.assign(ctx.datos.compras,compras)
   const plano=ctx.juego.leer().mundo?.planoCajon
   if(plano)ctx.datos.planoCajon=structuredClone(plano)
   if(hayEquipo)ctx.recibirEquipo()
   ctx.guardar()
  }
  ctx.sonido(r.ok?'hoja':'error')
  ctx.avisar(r.mensaje)
  avance=0;antes=null;actualizar()
 }
 function foco(){
  if(!modelo.g.visible||ctx.enModal||ctx.ctrl.moving||(ctx.util&&ctx.util!=='huerto-sobre')||ctx.ctrl.player.x>-.23)return
  const impacto=ctx.ray.intersectObject(modelo.g,true).find(h=>h.object.visible&&h.object.parent.visible)
  if(!impacto||impacto.distance>2.28)return
  const base={id:'buzon-cata',prioridad:97}
  if(ctx.util==='huerto-sobre'){
   const k=ctx.huerto.sobreEnMano,numero=ctx.juego.leer().vivero.sellos?.[k]?.at(-1)
   if(!numero)return {...base,texto:'Casa&Jardín · Solo recibimos sobres comprados y sin abrir.'}
   return {...base,id:'retorno-'+numero,progreso:avance,fijar:true,movimiento:'abajo',soltar,
    texto:'Casa&Jardín · Arrastra el sobre hacia abajo para devolverlo y recuperar el pago.',
    gesto({dy}){
     if(bloqueado||ctx.huerto.sobreEnMano!==k)return
     avance=Math.max(0,Math.min(1,avance+dy/130))
     modelo.dibujar(disponible,pendiente,avance)
     if(avance<1)return
     bloqueado=true
     const r=ctx.juego.accion('devolverSobre',{k,numero})
     if(r.ok)ctx.equipar(null)
     ctx.sonido(r.ok?'monedas':'error')
     ctx.avisar(r.mensaje)
    }}
  }
  if(!disponible&&!pendiente)return {...base,texto:'Buzón de Cata · Ayuda de emergencia y devolución de sobres cerrados.'}
  return {...base,progreso:avance,fijar:true,movimiento:pendiente?'arriba':'derecha',soltar,
   texto:pendiente?'Cata · Clic y arrastra ↑ para retirar el lote sin costo':'Cata · Clic y arrastra la carta → para pedir insumos sin costo',
   gesto({dx=0,dy=0}){
    if(bloqueado)return
    avance=Math.max(0,Math.min(1,avance+(pendiente?-dy:dx)/105))
    modelo.dibujar(disponible,pendiente,avance)
    if(avance===1){bloqueado=true;enviar()}
   }}
 }
 return {iniciar,salir,objetivo,foco,paso:actualizar}
}
