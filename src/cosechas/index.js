import {esperaFruto} from '../jardineras/guias.js'
import {comestible} from '../feria/producto.js'
import {v} from '../art.js'
import {porClave} from '../vivero/catalogo.js'
import {aptitud,instruccion,limiteCosecha,restringida,piezas} from './motor.js'
import {prepararCultivo,prepararMesa,terrones,mostrarCollar} from './modelos.js'
import {libres} from './tienda.js'
import {sector as enSector} from '../huerto/medio.js'

const cesta='canasto-cosecha'
const ejes={lateral:'de lado',arriba:'hacia arriba',abajo:'hacia abajo'}
const aviso=(texto,prioridad=55)=>({texto,prioridad})
const incluye=(h,nodo)=>{
 for(let n=h?.object;n;n=n.parent)if(n===nodo)return true
 return false
}
const montaje={
 lavable:['abajo','Encaja el módulo lavable'],
 balanza:['lateral','Monta la balanza'],
 limpiar:['lateral','Enjuaga y selecciona la cosecha'],
 pesar:['abajo','Apoya el producto en la balanza'],
 cerrar:['lateral','Dobla la funda y ciñe la cinta']
}

export function crearCosechas(ctx){
 const {juego,ctrl,objects,avisar,sonido}=ctx
 const mesa=prepararMesa(objects.get('mostrador'))
 const modelos=new Map(),migas=terrones(ctx.scene),marco=mostrarCollar()
 let activo=false,arrastre=null
 mesa.g.visible=false
 const leer=()=>juego.leer()
 const vista=k=>ctx.vivero.mundo.vistos.get(k)?.g
 const espacio=k=>ctx.vivero.lugares.espacios.get(k)
 function liberar(k){
  modelos.get(k)?.liberar()
  modelos.delete(k)
  const raiz=vista(k)?.children[1]
  if(raiz){raiz.visible=true;raiz.position.y=0}
 }
 function sincronizar(){
  const e=leer(),s=e.vivero
  mesa.mostrar(e,ctx.util===cesta,arrastre)
  for(const k of modelos.keys()){
   if(!s.plantas[k]||!espacio(k)||!s.plantas[k].collar&&s.plantas[k].recogida?.paso!==2)liberar(k)
  }
  for(const [k,p]of Object.entries(s.plantas)){
   if(!p.collar&&p.recogida?.paso!==2)continue
   const x=espacio(k)
   if(!x)continue
   const firma=[p.id,p.aporcada,p.recogida?.paso,p.recogida?.unidades.map(u=>+u.extraida).join('')].join('/')
   if(modelos.get(k)?.firma!==firma){
    liberar(k)
    modelos.set(k,{firma,...prepararCultivo(x,p)})
   }
   const raiz=vista(k)?.children[1]
   if(raiz){
    raiz.visible=p.recogida?.paso!==2
    raiz.position.y=p.aporcada ? .085 : 0
   }
  }
 }
 function iniciar(){activo=true;sincronizar()}
 function salir(){
  activo=false;mesa.g.visible=false;soltar();migas.ocultar()
  for(const k of modelos.keys())liberar(k)
 }
 function paso(dt){
  if(activo){sincronizar();migas.paso(dt)}
 }
 function soltar(){
  if(arrastre?.pieza)arrastre.pieza.position.y=arrastre.altura
  marco.quitar()
  arrastre=null
 }
 function mover(id,eje,texto,pedido,d,pto,animacion='cosechar'){
  const prioridad=pedido==='recoger'?90:pedido==='collar'||pedido==='desmontar'?89:76
  return {id,prioridad,movimiento:eje,fijar:true,texto:texto+' · Clic y arrastra '+ejes[eje],
   progreso:arrastre?.id===id?arrastre.n:0,
   soltar,
   gesto({inicio,dx=0,dy=0}){
    if(inicio||arrastre?.id!==id){
     soltar()
     const pieza=modelos.get(d.lugar)?.unidades.get(d.unidad)
     arrastre={id,n:0,pedido,pieza,altura:pieza?.position.y}
    }
    if(arrastre.hecho||arrastre.pedido!==pedido)return
    const recorrido=eje==='lateral'?Math.abs(dx):Math.max(0,dy*(eje==='abajo'?1:-1))
    arrastre.n=Math.min(1,arrastre.n+recorrido/(pedido==='recoger'?48:84))
    if(!arrastre.n)return
    if(pedido==='collar')marco.presentar(espacio(d.lugar),arrastre.n)
    if(arrastre.pieza){
     const delta=Math.max(0,arrastre.n-.16)/.84
     arrastre.pieza.position.y=arrastre.altura+.132*delta*delta
     pto=arrastre.pieza.getWorldPosition(v())
    }
    ctx.huerto.efecto?.animar(animacion,pto,arrastre.n)
    if(arrastre.n<1)return
    arrastre.hecho=true;marco.quitar()
    const r=juego.accion('local',{tipo:'huerta',pedido,...d})
    avisar(r.mensaje);sonido(!r.ok?'error':pedido==='limpiar'?'agua':'hoja')
    if(r.ok){
     if(arrastre.pieza)migas.soltar(pto)
     sincronizar()
    }
   }}
 }
 function modulo(e,h){
  const s=e.vivero,t=s.preparacion||{},l=s.cosecha[0]
  if(ctx.util&&ctx.util!==cesta)return null
  const pedido=!t.lavable?'lavable':!t.balanza?'balanza':null
  if(pedido&&!e.mundo?.compras?.[pedido])return aviso('Casa&Jardín · Pide '+(pedido==='lavable'?'el módulo lavable':'la balanza')+' en Cosecha y recibe el envío.',76)
  if(!pedido&&(!l||ctx.util!==cesta))return aviso('Módulo de preparación · Trae el canasto del mesón negro.',76)
  if(!pedido&&l.alimento&&!l.apta)return aviso('Lleva el canasto a la compostera para separar los descartes.',85)
  if(!pedido&&(!l.alimento||l.cerrado))return aviso('Lleva el canasto a la caja y responde el pedido de la feria.',76)
  const trabajo=pedido||(!l.limpio?'limpiar':!l.pesado?'pesar':'cerrar')
  const z=mesa.g.worldToLocal(h.hit.point.clone()).z
  if(trabajo==='limpiar'&&z>.016)return aviso('Apunta a la pileta, detrás de la balanza, para lavar el lote.',76)
  if(trabajo==='pesar'&&z<.016)return aviso('Apunta al plato de la balanza para pesar el producto.',76)
  if(trabajo==='cerrar'&&z<.016)return aviso('Envuelve el lote sobre la balanza.',76)
  const [eje,accion]=montaje[trabajo]
  const titulo=pedido?accion:l.nombre+' · '+(l.pesado?l.pesado+' g · ':'')+accion
  return mover('preparacion',eje,titulo,trabajo,{id:l?.id},h.hit.point)
 }
 function tuberculo(k){
  if(arrastre?.pieza&&!arrastre.hecho)return {id:arrastre.pieza.name,punto:arrastre.pieza.getWorldPosition(v())}
  let mejor=.122,punto,id
  for(const [codigo,n]of modelos.get(k)?.unidades||[]){
   const p=n.getWorldPosition(v())
   const d=ctx.ray.ray.distanceToPoint(p)
   if(d<mejor){mejor=d;punto=p;id=codigo}
  }
  if(id)ctx.huerto.efecto?.apuntar(punto,.059)
  return {id,punto}
 }
 function racimo(k,p){
  const raiz=vista(k)?.children[1]
  const organos=raiz?.userData.organos
  if(!organos)return {}
  let mejor=Infinity,id,punto
  for(const u of p.recogida?.unidades||piezas(p)){
   if(u.extraida||p.recogida?.enCurso&&p.recogida.enCurso!==u.id)continue
   const n=organos[u.organo]
   if(!n)continue
   const q=raiz.localToWorld(v(...n.nudo))
   const d=ctx.ray.ray.distanceToPoint(q)
   if(d<mejor){mejor=d;punto=q;id=u.id}
  }
  if(id)ctx.huerto.efecto?.apuntar(punto,.025)
  return {id,punto}
 }
 function foco(){
  if(!activo||ctx.enModal||ctrl.turning||ctx.huerto.llevaCepellon)return null
  const mano=ctrl.moving?.id
  const caja=ctrl.moving?.type==='cosechera'
  if(caja&&ctrl.moving.alturaPila>ctrl.moving.h)return null
  if(!caja&&mano&&mano!=='pala'&&mano!=='saco')return null
  const e=leer(),h=ctx.hit()
  if(!h?.hit)return null
  if(!mano&&mesa.g.visible&&incluye(h.hit,mesa.g))return modulo(e,h)
  if(ctx.util)return null
  const k=ctx.huerto.zona(h),p=e.vivero.plantas[k]
  if(!p||p.acompanante||p.edad<4||restringida(p)||e.mercado?.acuerdo?.lote.some(x=>x.id===p.id))return null
  if(caja&&(!comestible(p.clave)||p.edad<7||instruccion(p).pala))return null
  const d={lugar:k,id:p.id,...(caja?{bandeja:mano}:{})},pto=h.hit.point,id='recolectar-'+p.id
  const esPapa=p.clave==='F019',sector=enSector(k)
  if(esPapa&&sector&&!p.aporcada){
   if(!p.collar){
    if(mano)return null
    if(!libres(e))return aviso('Pala para trasplantar · Para cosechar, pide un collar en Casa&Jardín.',73)
    return mover(id,'abajo','Pala para trasplantar · Para cosechar, encaja el collar','collar',d,pto)
   }
   if(!mano)return mover(id,'arriba','Saco para añadir 24 L · Para quitar el collar','desmontar',d,pto)
   if(mano!=='saco')return aviso('Q · Toma el saco para aporcar o retira el collar con la mano.',71)
   if(!e.vivero.medio?.apertura)return null
   return mover(id,'abajo','Inclina el saco · Aporca de 24 L','aporcar',d,pto,'verterTierra')
  }
  if(esPapa&&p.collar&&p.aporcada&&p.edad<=5&&!mano)return mover(id,'arriba','Aporca lista · Para deshacer y vender el plantín','desmontar',d,pto)
  if(esPapa&&p.aporcada&&p.edad<7&&mano==='pala')return aviso('Papa en crecimiento · Guarda la pala hasta que maduren los tubérculos.',74)
  if(mano==='saco'||p.edad<5)return null
  if(limiteCosecha(p)<7)return !mano?aviso('T · Precio del plantín · Para producir, trasplanta a un bancal o a Patio de 20 o 35 L.'):null
  if(p.edad<7){
   if(mano||!sector&&!p.cortes)return null
   const hito=esPapa?p.edad>=6?'Engorde':'Tuberización':p.clave==='F030'?p.edad>=6?'Fruto verde':'Floración':p.cortes?'Rebrote':'En producción'
   return aviso(porClave.get(p.clave).nombre+' · '+hito+' · '+Math.round(p.agua)+' % de agua'+(sector&&!p.collar?' · Pala para enmacetar':''),52)
  }
  const i=instruccion(p)
  if(esperaFruto(e.vivero,p))return aviso('En rebrote · Espera nuevos frutos.',62)
  if((mano==='pala')!==i.pala){
   if(!mano)return aviso(i.texto+' · Toma la pala para cosechar'+(sector?'':' · T para etiquetar'),62)
   if(p.recogida)return aviso('Q · Guarda la pala para continuar con la mano.',73)
   return null
  }
  const falta=aptitud(p)
  if(falta)return aviso(falta,95)
  let unidad,punto=pto
  if(i.tipo==='papas'&&i.paso===2){
   const u=tuberculo(k)
   if(!u.id)return aviso('Apunta a una papa descubierta · '+i.tomados+' de 3',90)
   unidad=u.id;punto=u.punto
  }
  if(i.tipo==='tomate'){
   const u=racimo(k,p)
   unidad=u.id;punto=u.punto||pto
  }
  const parte=['papas','tomate'].includes(i.tipo)?' · '+i.tomados+'/3':''
  const rotulo=i.texto+parte+(caja?' · A la bandeja':'')+(!p.recogida&&!sector&&!mano?' · T para etiquetar':'')
  return mover(id,i.eje,rotulo,'recoger',{...d,paso:i.paso,tomados:i.tomados,pala:i.pala,unidad},punto,i.pala?'extraer':'cosechar')
 }
 function objetivo(){
  if(!activo||ctx.huerto.llevaCepellon)return null
  const e=leer(),s=e.vivero,l=s.cosecha[0]
  if(e.mercado?.acuerdo&&ctx.util===cesta)return 'Q · Devuelve el canasto y entrega la planta que reservaste.'
  if(e.mercado?.acuerdo)return null
  if(!e.ventas&&ctx.util===cesta)return 'Q · Deja el canasto. Vende una planta viva para habilitar la feria.'
  const papas=Object.values(s.plantas).filter(p=>p.clave==='F019')
  const cosechando=papas.find(p=>p.recogida)
  if(cosechando&&!restringida(cosechando)&&!aptitud(cosechando)){
   const i=instruccion(cosechando)
   if(i.pala)return ctrl.moving?.id==='pala'?'Arrastra la pala hacia abajo para destapar las papas.':'Retoma la pala y aparta la tierra hacia abajo.'
   return ctrl.moving||ctx.util?'Q · Deja la herramienta para recoger las papas.':
    'Arrastra cada papa hacia arriba con la mano · '+i.tomados+' de 3 en el canasto.'
  }
  const enfocada=activo&&papas.length&&ctx.huerto.zona(ctx.hit())
  const papa=papas.find(p=>p.lugar===enfocada)
  if(papa&&papa.edad>=4&&!restringida(papa)&&!aptitud(papa)){
   if(papa.edad>=7&&limiteCosecha(papa)===7)return 'Cosecha de papa · Con la pala, arrastra primero de lado y luego hacia abajo.'
   if(papa.collar&&!papa.aporcada)return 'Añade 24 L con el saco o levanta el collar con la mano para trasplantar.'
   if(papa.aporcada||papa.lugar.startsWith('patio'))return 'Papa en producción · Mantén el riego hasta que maduren los tubérculos.'
  }
  if(!e.ventas)return null
  if(l?.alimento&&ctx.util===cesta&&!s.preparacion?.balanza){
   const k=s.preparacion?.lavable?'balanza':'lavable'
   const pieza=k==='balanza'?'la balanza':'el módulo lavable'
   return e.mundo?.compras?.[k]?'Monta '+pieza+' en el extremo del mostrador.':'Pide '+pieza+' en Casa&Jardín, sección Cosecha.'
  }
  if(ctx.util===cesta){
   if(l?.alimento&&!l.cerrado)return 'Prepara el lote en el extremo del mostrador y comprueba su peso.'
   if(l?.origen!=null&&!l.feria?.acordado)return 'Mira la caja y responde a Rosa, de la feria La Placita.'
   return 'Lleva el canasto a la caja y tira de la boleta hacia arriba.'
  }
  if(l&&!e.abierta&&!ctrl.moving&&!ctx.util)return 'Canasto de '+l.nombre+' junto al mesón negro · E para llevarlo al salón.'
  return null
 }
 return {mesa,iniciar,salir,paso,foco,objetivo,pausa(b){if(b){soltar();migas.ocultar()}}}
}
