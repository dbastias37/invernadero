import {porClave,peso} from '../vivero/catalogo.js'
import {problemas} from '../cultivo/sanidad.js'
import {montar,enMano,herramientas,centro,accesorio,frasco,rociador} from './puesto.js'
import {rescate,diagnostico,costoRiego,costoRecarga,opciones} from './motor.js'

const marca='cuidados-'
const nombres=Object.fromEntries(herramientas.map(([k,n])=>[k,n]))
const pista=texto=>({texto,prioridad:86})
const clave=p=>p.lugar==='rescate'?'Tagete · Rescate':porClave.get(p.clave).nombre
const arrastre={bajar:'Arrastra ↓',subir:'Arrastra ↑',barrer:'Frota ↔',girar:'Gira en horizontal',rociar:'Barre las hojas ↔'}
const seleccion=['Una','Par','Cajón']

export function crearCuidados(ctx){
 const s=()=>ctx.juego.leer().vivero,actual=()=>ctx.util?.startsWith(marca)?ctx.util.slice(marca.length):null
 let puesto,activo=false,mano,progreso=0,hecho=false,alcance=0,revision=-1,modelo,delta=0
 const modelos=new Map(),piezas=new Map(),accesorios=new Map()
 function iniciar(){
  activo=true
  puesto??=montar(ctx.scene)
  puesto.raiz.visible=true
  ctx.datos.cuidados??={alcance:0}
  alcance=ctx.datos.cuidados.alcance||0
  revision=-1;paso(0)
 }
 function soltar(){progreso=0;hecho=false}
 function salir(){
  activo=false;soltar()
  if(puesto)puesto.raiz.visible=false
  for(const o of piezas.values())o.removeFromParent()
  piezas.clear()
 }
 function tomar(k){
  if(!modelos.has(k))modelos.set(k,enMano(k))
  mano=modelos.get(k)
  if(ctx.equipar(marca+k,mano))ctx.sonido('elegir')
 }
 function interactuar(id,texto,direccion,orden,largo=46){
  return {id:marca+id,prioridad:88,texto:arrastre[direccion]+' · '+texto,fijar:true,progreso,soltar,
   gesto({dx,dy}){
    if(hecho)return
    const recorrido=direccion==='subir'?-dy:direccion==='bajar'?dy:Math.abs(dx)
    progreso=Math.min(1,progreso+Math.max(0,recorrido)/largo)
    if(progreso<1)return
    hecho=true
    const r=ctx.viveroAccion({tipo:'cuidar',...orden})
    ctx.avisar(r.mensaje)
    ctx.sonido(r.ok?['lavar','tratar','riego'].includes(orden.accion)?'agua':'hoja':'error')
    if(r.ok&&orden.accion==='adoptar')ctx.equipar(null)
   }}
 }
 function rueda(d){
  if(!activo||!rociador(actual())||!d)return false
  alcance=(alcance+(d>0?1:2))%3
  ctx.datos.cuidados.alcance=alcance
  ctx.avisar('Alcance · '+seleccion[alcance]+' · Solo plantas compatibles y aisladas.')
  return true
 }
 function puntero(){
  const {origin:o,direction:d}=ctx.ray.ray
  if(d.z>=-.03||o.z<.26)return
  const t=(.325-o.z)/d.z
  if(t<0||t>2.8||ctx.hit()?.hit?.distance<t-.33)return
  const x=o.x+d.x*t-centro,y=o.y+d.y*t
  return puesto.zonas.find(a=>Math.abs(a.x-x)<=a.w&&Math.abs(a.y-y)<=a.h)?.k
 }
 function utilidad(k,t){
  if(k==='pileta'){
   if(t?.sucio)return interactuar(k,'Enjuagar el rociador','barrer',{accion:'lavar'},79)
   return pista('Pileta limpia · Lava el rociador después de tratar las hojas.')
  }
  if(k==='riego'){
   const texto=s().riego?(t?.abierto?'Cerrar goteo · '+Math.round(t.ml)+' mL distribuidos':'Abrir goteo para todas las plantas'):'Instalar goteo automático · '+peso(costoRiego)
   return interactuar(k,texto,'girar',{accion:'riego'},s().riego?48:113)
  }
  const usos=t?.stock[k]??12
  if(!usos)return interactuar(k,'Recargar '+nombres[k]+' · '+peso(costoRecarga),'bajar',{accion:'reponer',producto:k})
  const txt=k==='aro'?'Separar un foco':k==='sonda'?'Medir y diagnosticar':k==='horquilla'?'Airear y quitar malezas':
   frasco(k)?'Nutrición · '+usos+' usos':'Rociador de '+nombres[k]+' · '+usos+' usos'
  return {...pista('E · '+nombres[k]+' · '+txt),usar:()=>tomar(k)}
 }
 function sobrePlanta(p,h,t){
  const c=p.cuidados,id=p.id,lugar=p.lugar
  const quien=clave(p),orden={id,lugar,producto:h}
  if(lugar==='rescate'&&!p.cuarentena)return {...pista('E · Llevar el tagete recuperado a una maceta preparada'),usar:()=>tomar('rescate')}
  if(p.cuarentena){
   if(c?.foco&&c.confirmado&&!c.barrera&&h!=='aro')return pista(problemas[c.foco].nombre+' · Toma el aro de aislamiento y bájalo sobre la planta')
   if(c?.foco&&c.barrera&&!rociador(h))return pista('Aislamiento · Toma el rociador de '+problemas[c.foco].nombre+' y barre las hojas')
   if(p.tratada&&t?.sucio)return pista('Tratamiento aplicado · Frota el rociador en la pileta azul')
   if(c?.revisiones>=2&&h!=='aro')return pista('Dos controles limpios · Toma el aro y levántalo')
   if(p.tratada&&c.revisiones<2&&h!=='sonda')return pista('Usa la sonda para revisar las hojas · '+c.revisiones+'/2')
  }
  if(h==='sonda')return interactuar(id,c?.foco?'Revisar hojas · '+problemas[c.foco].senal:p.cuarentena?
   t?.sucio?'Lava el rociador en la pileta':'Control limpio '+c.revisiones+'/2 · '+quien:
   diagnostico(p),'bajar',{...orden,accion:'sonda'})
  if(h==='aro')return interactuar(id,(c?.barrera?'Retirar el aro · ':'Bajar el aro · ')+quien,c?.barrera?'subir':'bajar',{...orden,accion:'aro'})
  if(rociador(h)){
   const {compatibles,excluidas}=opciones(s(),p,h,alcance)
   return interactuar(id,nombres[h]+' · Rueda '+seleccion[alcance]+' · '+compatibles.length+(compatibles.length===1?' uso':' usos')+' · '+excluidas+' fuera','rociar',{...orden,accion:'tratar',alcance},92)
  }
  if(frasco(h))return interactuar(id,nombres[h]+' · Reserva '+Math.round(c?.[h]??50)+' · Verter una medida','bajar',{...orden,accion:'nutrir'},66)
  if(h==='horquilla')return interactuar(id,'Soltar el suelo, drenar y desmalezar','barrer',{...orden,accion:'horquilla'},87)
  if(p.cuarentena)return pista(quien+' · '+(!c?.confirmado?'Revisa con la sonda':!c.barrera?'Instala el aro':
   c.foco?'Rocía con '+problemas[c.foco].nombre:t?.sucio?'Frota el rociador en la pileta':c.revisiones<2?'Revisa de nuevo con la sonda':'Retira el aro'))
  if(p.avisoCuidados&&!h)return pista(quien+' · '+p.avisoCuidados)
 }
 function foco(){
  if(!activo||ctx.enModal||ctx.ctrl.moving)return
  const h=actual()
  if(ctx.util&&!h)return
  const a=puntero(),t=s().cuidados
  if(a&&a!=='rescate')return utilidad(a,t)
  if(a==='rescate'){
   const p=rescate(s())
   if(!p)return pista('Puesto de rescate · Tagete recuperado.')
   return sobrePlanta(p,h,t)
  }
  const k=ctx.huerto.zona(ctx.hit())
  if(!k)return
  const p=s().plantas[k]
  if(h==='rescate'&&!p)return interactuar(k,'Plantar el tagete en tierra nivelada','bajar',{accion:'adoptar',lugar:k},78)
  if(p&&(!h&&p.cuarentena||h||p.avisoCuidados))return sobrePlanta(p,h,t)
 }
 function sincronizar(){
  const v=s(),t=v.cuidados,r=rescate(v)
  puesto.planta.visible=!!r&&actual()!=='rescate'
  puesto.manchas.visible=!!r?.cuidados.foco
  puesto.barrera.visible=!!r?.cuidados.barrera
  const activos=new Set()
  for(const [k,p] of Object.entries(v.plantas)){
   const a=ctx.vivero.lugares.espacios.get(k)
   if(!a)continue
   const poner=tipo=>{
    const id=k+':'+tipo
    let g=piezas.get(id)
    if(!g){
     if(!accesorios.has(tipo))accesorios.set(tipo,accesorio(tipo))
     g=accesorios.get(tipo).clone()
     g.traverse(o=>{o.raycast=()=>{}})
     piezas.set(id,g)
    }
    if(g.parent!==a.o.node)a.o.node.add(g)
    const esc=Math.min(1.65,(a.r||.1)*10)
    g.position.set(a.x,a.y+(tipo==='aro'?.078*esc:0),a.z)
    g.scale.setScalar(esc)
    activos.add(id)
   }
   if(p.cuidados?.barrera)poner('aro')
   if(p.cuidados?.foco)poner(p.cuidados.foco)
   if(p.cuidados?.maleza)poner('maleza')
   if(t?.abierto&&!porClave.get(p.clave).aerea)poner('goteo')
  }
  for(const [k,g] of piezas)if(!activos.has(k)){g.removeFromParent();piezas.delete(k)}
 }
 function paso(dt){
  if(!activo)return
  const h=actual(),v=s()
  if(v.revision!==revision||modelo!==ctx.util||delta>1){
   revision=v.revision;modelo=ctx.util;delta=0
   sincronizar()
   for(const [k,obj] of Object.entries(puesto.objetos))obj.visible=h!==k
  }
  delta+=dt
  puesto.llave.rotation.z=(v.cuidados?.abierto?1.57:0)+(progreso&&puntero()==='riego'?progreso*1.57:0)
  if(h&&mano){
   const fase=Math.sin(progreso*Math.PI)
   mano.rotation.x=-.18-fase*(frasco(h)?1.9:.36)
   mano.position.x=.18-(rociador(h)?.12:.04)*fase
   mano.position.y=-.15+(h==='aro'?.062:-.04)*fase
   mano.position.z=-.45-.1*fase
  }
 }
 function objetivo(){
  if(!activo)return
  const h=actual()
  if(h==='rescate')return 'Busca una maceta con tierra aplanada. Arrastra hacia abajo para plantar.'
  if(s().cuidados?.sucio)return 'Lava el rociador en la pileta azul de Cuidados.'
  if(h)return nombres[h]+' · Apunta a una planta y arrastra con clic. Q para devolver.'
 }
 return {iniciar,foco,paso,salir,objetivo,rueda}
}
