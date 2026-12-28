import {composicion} from '../jardineras/motor.js'
import {unidad,plazas} from '../jardineras/catalogo.js'
import {enRebaja,precioVenta} from '../agenda/comercio.js'
import {eventoEn,rotuloFecha,nombreEvento} from '../agenda/fechas.js'
import {bolsa as bolsaFeria} from '../feria/manos.js'
import {frescura} from '../feria/producto.js'
import {crearMural} from './mural.js'
import {nombrePareja} from '../bancales/rosetas.js'
import {pizarra} from './pizarra.js'
import {fichaMercado} from './fichas.js'
import {compatible,requisitos,clp} from '../barrio/jornada.js'
import {frase} from '../barrio/voces.js'
import {detalles} from '../barrio/detalles.js'
import {apta,referencia,evaluarLote} from '../campana/ventas.js'
import {burbujas} from './burbujas.js'
import {rotulos,acercarse,llevarMaceta,modeloCesta,mostrarCesta,telefonoFeria,impresora,soporte,mostrada,angulo} from './escena.js'

const cestaId='canasto-cosecha'
const letra=k=>({Digit1:1,Digit2:2,Digit3:3,Numpad1:1,Numpad2:2,Numpad3:3})[k]
const cantidad=(n,palabra)=>n+' '+palabra+(n===1?'':'s')
export function crearVentas(ctx){
 const {juego,ctrl,barrio,scene,objects,camera,sonido,avisar}=ctx
 const libreta=pizarra(ctx),mural=crearMural(ctx)
 const voz=burbujas(ctx),tags=rotulos(objects),boleta=impresora(objects)
 const cesta=modeloCesta(),enManos=cesta.clone()
 enManos.position.set(.107,-.33,-.62)
 enManos.rotation.x=.18
 cesta.visible=false
 scene.add(cesta)
 const caja=objects.get('caja'),mesa=objects.get('meson')
 const telefono=telefonoFeria(caja)
 const leer=()=>juego.leer()
 const nombreMaceta=p=>p.arreglo?p.arreglo.nombre:p.acompanante?.clave?nombrePareja(p):fichaMercado(p.clave).nombre
 const plantas=()=>Object.values(leer().vivero.plantas).map(p=>composicion(leer().vivero,p))
 const senalada=()=>{
  const v=leer().vivero,k=ctrl.moving?.id||ctrl.hover,f=unidad(v,k)
  if(!f)return v.plantas[k]
  return composicion(v,plazas(f).map(key=>v.plantas[key]).find(q=>q?.precio)||v.plantas[k])
 }
 const enMostrador=p=>objects.get(p.lugar)?.enConsulta?barrio.listo&&barrio.maceta?.id===p.id:ctx.aereas?.depositada(p.lugar)||ctx.jardineras?.depositada(p.lugar)||soporte(objects.get(p.lugar))?.id==='mostrador'
 const expuestas=()=>plantas().filter(p=>apta(p)&&p.precio&&!objects.get(p.lugar)?.enConsulta&&mostrada(objects.get(p.lugar)))
 const ids=()=>expuestas().map(p=>p.id)
 const mercado=()=>leer().mercado
 let visita,etiqueta,cobro,comentario,trato,preguntas,demora=0
 function orden(tipo,datos={}){
  const r=juego.accion('local',{tipo,cliente:leer().cliente?.id,...datos})
  if(!r.ok){sonido('error');avisar(r.mensaje)}
  return r
 }
 function registrar(){
  return orden('exponer',{expuestas:ids()})
 }
 function iniciar(){
  mural.iniciar()
  const ubicaciones={}
  for(const o of objects.values())if(o.cultivo&&o.pot)ubicaciones[o.cultivo.id]=o.id
  if(!mercado())orden('preparar',{ubicaciones})
  tags.actualizar(leer().vivero,enRebaja(leer()))
  visita=etiqueta=cobro=comentario=trato=null
  preguntas=0
  barrio.mirarVitrina(visitarPlanta)
 }
 function visitarPlanta(c){
  const s=mercado(),q=s?.actual
  if(!q||c.feria||c.rescate||c.retira||q.npc!==c.npc)return null
  // Al reanudar una venta, buscar el ejemplar exacto del acuerdo guardado.
  const p=s.acuerdo?expuestas().find(p=>s.acuerdo.lote.length===1&&s.acuerdo.lote[0].id===p.id):
   buscar(q,false)[0]||expuestas()[0]
  if(!p)return null
  const o=objects.get(p.lugar),punto=acercarse(o)
  if(q.n!==1||q.tipoCita||!o.pot||o.aerea||o.jardin||!compatible(fichaMercado(p.clave),q))return s.acuerdo?null:punto
  punto.recoger=(carga,pos)=>{
   const e=leer(),actual=e.vivero.plantas[p.lugar]
   if(e.cliente?.id!==c.id||actual?.id!==p.id||!apta(actual)||!actual.precio||
      etiqueta?.id===p.id||!mostrada(o)||!o.node.visible||o.enConsulta)return null
   for(let a=o;a;a=a.parent)if(ctrl.moving===a)return null
   const ahora=acercarse(o)
   if(Math.hypot(pos.x-ahora.x,pos.z-ahora.z)>.38)return null
   return {id:p.id,lugar:p.lugar,estante:()=>mostrada(o)&&acercarse(o),...llevarMaceta(o,carga,ctx.renderer)}
  }
  return punto
 }
 function enManosDelCliente(){
  const m=barrio.maceta
  const p=m&&leer().vivero.plantas[m.lugar]
  return p&&p.id===m.id?p:null
 }
 function salir(){
  voz.ocultar()
  tags.limpiar()
  libreta.salir();mural.salir()
  cesta.visible=telefono.visible=false
  boleta.reiniciar()
  barrio.mirarVitrina(null)
  etiqueta=cobro=null
 }
 function precio(p){
  const o=objects.get(p.lugar)
  if(!o?.pot||!apta(p)){
   avisar('Enmaceta y deja arraigar la planta antes de atar la etiqueta. Revisa agua y sanidad.')
   return
  }
  if(mercado().acuerdo?.lote.some(x=>x.id===p.id)){
   avisar('Ya acordaste el precio con tu cliente.')
   return
  }
  etiqueta={id:p.id,lugar:p.lugar,valor:p.precio||referencia(p),ref:referencia(p),
   angulo:ctrl.moving?0:angulo(o,camera),progreso:0}
  sonido('hoja')
 }
 function ajustar(paso){
  etiqueta.valor=Math.max(100,Math.min(999900,etiqueta.valor+paso))
 }
 function rueda(dy){
  if(!etiqueta)return false
  ajustar(-Math.sign(dy)*100)
  return true
 }
 function atar(g){
  if(!etiqueta)return
  etiqueta.progreso=Math.min(1,etiqueta.progreso+Math.hypot(g.dx,g.dy)/88)
  if(etiqueta.progreso<1)return
  const etiquetaAtada=etiqueta.lugar
  const r=orden('etiquetar',{id:etiqueta.id,lugar:etiqueta.lugar,precio:etiqueta.valor,angulo:etiqueta.angulo})
  etiqueta=null
  if(r.ok){
   tags.actualizar(leer().vivero,enRebaja(leer()))
   sonido('hoja')
   avisar(r.mensaje+(objects.get(etiquetaAtada)?.jardin?' · Precio por el conjunto completo.':objects.get(etiquetaAtada)?.aerea?' · Cuélgala en el salón para exhibirla.':' · Lleva la maceta a una vitrina, repisa o isla de la tienda.'))
  }
 }
 function buscar(q,senalar=true){
  const elegida=senalar&&enManosDelCliente()
  if(elegida&&apta(elegida))return [elegida]
  const p=senalar&&senalada()
  // El jugador puede señalar una maceta distinta o mostrar la que lleva.
  // Un pedido de varias unidades siempre conserva una única especie.
  const vista=expuestas()
  const escogida=p&&p.precio&&apta(p)&&(ctrl.moving||vista.some(x=>x.id===p.id))?p:null
  const candidatas=vista.filter(x=>compatible(fichaMercado(x.clave),q))
  candidatas.sort((a,b)=>Number(enMostrador(b))-Number(enMostrador(a))||a.precio-b.precio)
  const primera=escogida||candidatas.find(p=>candidatas.filter(v=>v.clave===p.clave).length>=q.n)||candidatas[0]
  if(!primera)return []
  return [primera,...vista.filter(x=>x.clave===primera.clave&&x.id!==primera.id)].slice(0,q.n)
 }
 function decir(texto,tu='',tiempo=8){
  comentario={texto,tu};demora=tiempo
  sonido('hoja')
 }
 function detalle(q){
  if(q.rasgos.length)return detalles[q.rasgos[preguntas%q.rasgos.length]]
  const f=fichaMercado(q.id)
  return [
   ['¿Cuál es tu presupuesto?',q.n>1?'Necesito que sean todas de la misma especie.':'Ando con lo justo para la vuelta.','Vengo de la feria. Me quedó algo para darme un gusto.'],
   detalles[f.luz],detalles[f.riego]
  ][preguntas%3]
 }
 function acuerdo(lote,total){
  const r=orden('acordar',{lote:lote.map(p=>p.id),total})
  trato=null
  if(r.ok)decir(enManosDelCliente()?'¡Me la llevo! ¿Me das la boleta?':'¡Trato hecho! Te espero junto a la caja.', 'Tú · Te dejo '+cantidad(lote.length,'maceta')+' en '+clp(total)+'.',5)
 }
 function ofrecer(q,lote){
  if(!lote.length){terminar('encargar');return}
  const p=lote[0],f=fichaMercado(p.clave)
  const contexto={planta:q.id?fichaMercado(q.id).nombre:'',ofrecida:nombreMaceta(p),cantidad:q.n,
   presupuesto:clp(q.tope),rasgos:requisitos(q)}
  if(!compatible(f,q)){
   decir(frase(q.id?'equivocada':'rasgos',contexto,q.npc+preguntas++),'Tú · ¿Te sirve '+nombreMaceta(p)+'?')
   return
  }
  if(lote.length<q.n){
   decir(frase('cantidad',contexto,q.npc),'Tú · Me quedan '+cantidad(lote.length,'maceta')+'.')
   return
  }
  const d=evaluarLote(q,lote)
  trato={lote,total:d.acepta?d.total:d.limite,acepta:d.acepta,rebaja:q.rebaja}
  decir(d.texto+(d.acepta?' ¿Cerramos en '+clp(d.total)+'?':' ¿Me lo dejas en '+clp(d.limite)+'?'),
    'Tú · '+nombreMaceta(p)+' por '+clp(d.total)+(q.rebaja?' con 20 % de descuento.':'.'),60)
 }
 function terminar(tipo){
  const nombre=leer().cliente.nombre
  const r=orden(tipo,{expuestas:ids()})
  if(r.ok){
   avisar(nombre+' · '+r.mensaje)
   sonido('hoja')
   trato=comentario=null
   voz.ocultar()
   boleta.mostrar(null)
  }
 }
 function charlaPosible(){
  const e=leer()
  // Desde que cruza el salón puede responder, sin esperar a la caja.
  return (!barrio.enConsulta||barrio.listo)&&e.abierta&&e.cliente&&barrio.clienteId===e.cliente.id&&barrio.posicion?.x>.55&&
   ctrl.player.x>0&&ctrl.player.x<8.5&&Math.hypot(ctrl.player.x-barrio.posicion.x,ctrl.player.z-barrio.posicion.z)<4.5
 }
 function responder(n){
  const {actual:q,acuerdo:r}=mercado()
  if(n===3){terminar('pasar');return}
  if(r){
   if(n===1)decir(fichaMercado(r.lote[0].clave).consejo,'Tú · Te explico cómo cuidarla.')
   else if(orden('revisar').ok){barrio.soltarMaceta();decir('Bueno, veamos otra opción.')}
   return
  }
  if(trato){
   if(n===1)acuerdo(trato.lote,trato.total)
   else{trato=null;barrio.soltarMaceta();decir('¿Me muestras otra entonces?')}
   return
  }
  if(n===1){
   const p=enManosDelCliente()
   if(p){
    decir('Gracias. ¿En cuánto me la dejas?', 'Tú · '+fichaMercado(p.clave).consejo)
    return
   }
   const [pregunta,a,b]=detalle(q)
   const respuesta=(q.npc+preguntas++)%2?(b||a):a
   decir(respuesta+' Traje '+clp(q.tope)+'.','Tú · '+pregunta)
   return
  }
  const lote=buscar(q)
  if(!lote.length||lote.length<q.n&&compatible(fichaMercado(lote[0].clave),q))terminar('encargar')
  else ofrecer(q,lote)
 }
 function feria(e){
  if(ctx.util!==cestaId||e.mercado?.acuerdo||!e.ventas||!e.restaurada||caja.parent?.id!=='mostrador')return null
  const lote=e.vivero.cosecha[0]
  return lote&&lote.origen!=null&&(!lote.alimento||lote.apta&&lote.cerrado)?lote:null
 }
 function enLinea(e){
  const l=feria(e)
  return l&&(ctx.hit()?.o===caja||ctrl.hover==='caja')?l:null
 }
 function hablarFeria(l){
  const f=l.feria,nombre='Rosa · Feria La Placita',oferta=clp(f?.oferta??l.monto)
  const titulo=l.nombre+' · '+l.gramos+' g'
  if(f?.acordado){
   voz.mostrar(nombre,'¡Trato hecho! Déjame la boleta de '+oferta+' para el retiro.',[],titulo)
   return
  }
  const texto=f?.negociado?f.oferta>l.monto?'Está impecable. Puedo subir a '+oferta+'. ¿Cerramos?':
   'No alcanzo a pagar más. ¿Lo dejamos en '+oferta+'?':
   '¿Me reservas el lote para la feria? Te ofrezco '+oferta+'.'
  const opciones=[['1','De acuerdo'],...(!f?.negociado?[['2','¿Puedes subir un poco?']]:[]),['3','No me conviene']]
  voz.mostrar(nombre,texto,opciones,titulo)
 }
 function tecla(k,e={}){
  if(ctrl.turning||ctx.enModal)return false
  if(etiqueta){
   if(e.repeat&&k==='KeyT')return true
   if(k==='KeyT'||k==='Escape'){etiqueta=null;voz.ocultar();return true}
   if(['Minus','NumpadSubtract','ArrowDown'].includes(k)){ajustar(-100);return true}
   if(['Equal','NumpadAdd','ArrowUp'].includes(k)){ajustar(100);return true}
   if(k==='KeyE'||letra(k))return true
  }
  if(k==='KeyT'&&!ctx.util){
   const p=senalada()
   if(!e.repeat&&p)precio(p)
   else if(!p)avisar('Mira una planta arraigada en maceta para atar su precio.')
   return true
  }
  const n=letra(k)
  if(!n)return false
  if(leer().cliente?.feria){
   if(n===3&&!e.repeat)ctx.feria.despedir()
   return true
  }
  const lote=enLinea(leer())
  if(lote){
   if(e.repeat||lote.feria?.acordado||n===2&&lote.feria?.negociado)return true
   const respuesta=['','aceptar','negociar','rechazar'][n]
   const r=orden('feria',{id:lote.id,respuesta})
   if(r.ok){
    sonido('hoja')
    if(n===3){ctx.equipar(null);avisar(r.mensaje);voz.ocultar()}
   }
   return true
  }
  if(leer().cliente?.rescate||!charlaPosible())return false
  if(!e.repeat)responder(n)
  return true
 }
 function hablar(e){
  const s=e.mercado,q=s.actual,c=e.cliente
  if(etiqueta){
   const p=e.vivero.plantas[etiqueta.lugar]
   if(p?.id!==etiqueta.id){etiqueta=null;voz.ocultar();return}
   voz.mostrar('Marbete · '+nombreMaceta(p),clp(etiqueta.valor),
    [['±','Rueda o + / −'],['T','Cancelar']], 'Referencia del barrio · '+clp(etiqueta.ref))
   return
  }
  if(c?.feria){
   if(!ctx.feria?.enPuesto()&&charlaPosible())voz.mostrar(c.nombre,c.texto,[['3','Hoy no queda']],ctx.feria.resumen())
   else voz.ocultar()
   return
  }
  const lote=enLinea(e)
  if(lote){hablarFeria(lote);return}
  if(!c||c.id!==barrio.clienteId){voz.ocultar();return}
  const punto=barrio.posicion?.clone().setY(1.54).project(camera)
  const lado=punto&&punto.x>.05&&Math.abs(punto.z)<1
  if(c.rescate){
   if(!barrio.listo||!charlaPosible()){voz.ocultar();return}
   const v=e.vivero.vecinal,p=v.visita||v.paciente
   const texto=v.visita&&ctx.util!=='cuidados-vecinal'?'¿Puedes revisar mi planta? La traje para el rescate vecinal.':
    p.alta?'¡Qué bien se ve! ¿Me la puedo llevar?':'Te espero aquí mientras la revisas.'
   voz.mostrar(c.nombre,texto,[],'Rescate vecinal · '+nombreMaceta(p),lado)
   return
  }
  if(!charlaPosible()){
   if(barrio.mirando&&punto&&Math.abs(punto.x)<1&&Math.abs(punto.z)<1){
    const p=e.vivero.plantas[barrio.mirando.lugar]
    const texto=p?.precio?evaluarLote(q,[p]).texto:frase('gancho',{},q.npc)
    voz.mostrar(c.nombre,texto,[],'',lado,true)
   }else voz.ocultar()
   return
  }
  let opciones,mensaje=q.inicio,tu=q.recuerdo||''
  if(s.acuerdo){
   opciones=[['1','Cuidados'],['2','Otra oferta'],['3','Cancelar']]
   mensaje=(s.acuerdo.anticipo?'Abono '+clp(s.acuerdo.anticipo)+' · Saldo '+clp(s.acuerdo.total-s.acuerdo.anticipo):'Quedamos en '+clp(s.acuerdo.total))+'. '+(barrio.listo?'¿Me das la boleta?':'Voy a la caja.')
   tu=cantidad(q.n,'maceta')+' · '+nombreMaceta(e.vivero.plantas[s.acuerdo.lote[0].lugar]||s.acuerdo.lote[0])
  }else if(trato){
   opciones=[['1','De acuerdo · '+clp(trato.total)],['2','Otra opción'],['3','No me conviene']]
  }else if(enManosDelCliente()){
   const p=enManosDelCliente()
   mensaje='Traje esta maceta de '+nombreMaceta(p)+'. ¿Qué cuidados necesita?'
   opciones=[['1','Explicar cuidados'],['2','Ofrecer por '+clp(precioVenta(p.precio,q.rebaja))],['3','Hoy no será']]
  }else{
   const lote=buscar(q),p=lote[0]
   const oferta=p&&(lote.length===q.n||!compatible(fichaMercado(p.clave),q))
   opciones=[['1',detalle(q)[0]],['2',oferta?'Ofrecer '+nombreMaceta(p):
    q.retiro?'Reagendar':q.id?'Reservar · 25 %':'¿Para mañana?'],['3',q.anticipo?'Devolver abono':'Hoy no será']]
   if(barrio.mirando&&p&&lote.length===q.n)tu=evaluarLote(q,lote).texto
  }
  voz.mostrar(c.nombre,comentario?.texto||mensaje,opciones,comentario?.tu||tu,lado)
 }
 function paso(dt){
  const e=leer()
  if(!e?.mercado||ctx.enModal){voz.ocultar();return}
  tags.actualizar(e.vivero,enRebaja(e))
  libreta.paso(e);mural.paso(e)
  if(visita!==e.cliente?.id||trato&&trato.rebaja!==e.mercado.actual?.rebaja){
   visita=e.cliente?.id;trato=comentario=cobro=null;preguntas=0
  }
  if(comentario&&!trato&&(demora-=dt)<=0)comentario=null
  if(barrio.maceta&&!apta(enManosDelCliente())){
   barrio.soltarMaceta()
   trato=comentario=null
  }
  const activa=e.vivero.cosecha.length>0&&ctx.util!==cestaId
  const lote=e.vivero.cosecha[0]
  if(lote)mostrarCesta(activa?cesta:enManos,lote,!activa&&lote.limpio&&!lote.cerrado)
  cesta.visible=activa
  if(activa){
   cesta.position.set(mesa.w/2+.32,.01,0)
   mesa.node.localToWorld(cesta.position)
   cesta.rotation.y=mesa.node.rotation.y+Math.PI*.5
   cesta.updateWorldMatrix(true,true)
  }
  telefono.visible=!!feria(e)
  const autorizado=ctx.util===cestaId&&lote&&(lote.origen==null||lote.feria?.acordado)
  if(!autorizado&&!e.mercado.acuerdo)cobro=null
  const acuerdo=e.mercado.acuerdo
  const bolsa=ctx.util===bolsaFeria&&e.vivero.feria?.bolsa
  const monto=bolsa?bolsa.total:autorizado?lote.monto:acuerdo?acuerdo.total-(acuerdo.anticipo||0):0
  boleta.paso(dt,e.nombre,monto||0)
  // En la feria el gesto de la bolsa controla su propio avance.
  if(!bolsa)boleta.mostrar(cobro?.progreso??(acuerdo||autorizado?0:null))
  hablar(e)
 }
 function enCaja(){
  return plantas().filter(p=>enMostrador(p)||ctrl.moving?.id===p.lugar).map(p=>p.id)
 }
 function pagar(g,cosecha){
  const alInicio=leer()
  const id=cosecha?.id||alInicio.cliente?.id
  if(!cobro||cobro.id!==id)cobro={id,progreso:0}
  // La boleta sale con la mano. Mantener pulsado sin moverla no cobra.
  cobro.progreso=Math.min(1,cobro.progreso+Math.max(0,-g.dy)/52)
  if(cobro.progreso<1)return
  const r=cosecha?orden('cosecha',{id}):orden('cobrar',{mostrador:enCaja(),expuestas:ids()})
  cobro=null
  boleta.mostrar(null)
  if(r.ok){
   const acuerdo=alInicio.mercado.acuerdo
   boleta.confirmar(alInicio.nombre,cosecha?cosecha.monto:acuerdo.total-(acuerdo.anticipo||0))
   if(cosecha)ctx.equipar(null)
   else if(ctrl.moving&&alInicio.mercado.acuerdo.lote.some(x=>x.lugar===ctrl.moving.id))ctrl.cancel()
   tags.actualizar(leer().vivero,enRebaja(leer()))
   avisar(r.mensaje)
   sonido('monedas')
   voz.ocultar()
  }
 }
 function foco(){
  const e=leer(),s=e?.mercado
  if(!s||ctrl.turning)return null
  if(etiqueta)return {id:'nudo-'+etiqueta.id,prioridad:130,fijar:true,texto:'Clic y arrastre lateral · Anudar el cordel',
   movimiento:'lateral',progreso:etiqueta.progreso,gesto:atar,usar:()=>avisar('Arrastra con el clic para hacer el nudo.')}
  const hoja=mural.foco()||libreta.foco()
  if(hoja)return hoja
  if(cesta.visible&&!ctx.util&&!ctrl.moving){
   const h=ctx.ray.intersectObject(cesta,true)[0]
   if(h&&h.distance<(ctx.hit()?.hit?.distance??Infinity)+.03){
    const l=e.vivero.cosecha[0]
    return {id:'cesta',prioridad:80,texto:'E · Recoger '+l.nombre+(l.alimento?' · '+frescura(l.unidades)+' · Lleva la cosecha afuera':''),
     usar(){if(e.vivero.cosecha.length)ctx.equipar(cestaId,enManos)}}
   }
  }
  const cosecha=ctx.util===cestaId&&e.vivero.cosecha[0]
  if(cosecha||s.acuerdo&&e.cliente){
   const mira=ctx.hit()?.o
   if(mira===caja||!ctrl.moving&&ctrl.hover==='caja'){
    const faltan=cosecha?0:s.acuerdo.lote.filter(x=>!enCaja().includes(x.id)).length
    const falta=!e.restaurada?'Habilita el local antes de cobrar.':
      caja.parent?.id!=='mostrador'?'Vuelve a colocar la caja sobre el mostrador.':
      cosecha&&cosecha.origen!=null&&!e.ventas?'Q · Devuelve el canasto y vende primero una planta viva.':
      cosecha&&cosecha.origen!=null&&s.acuerdo?'Q · Devuelve el canasto y completa la venta acordada.':
      cosecha?.alimento&&!cosecha.apta?'Lleva el canasto a la compostera.':
      cosecha?.alimento&&!cosecha.cerrado?'Lleva el canasto al módulo de preparación del mostrador.':
      cosecha&&cosecha.origen!=null&&!cosecha.feria?.acordado?'Pedido de la feria · Responde a Rosa antes de cobrar.':
      !cosecha&&!barrio.listo?'Espera a tu cliente junto a la caja.':
      faltan?'Falta llevar '+cantidad(faltan,'maceta')+' al mostrador.':null
    if(falta)return {id:'caja',prioridad:100,texto:falta,usar:()=>avisar(falta)}
    return {id:'cobro-'+(cosecha?.id||e.cliente.id),prioridad:120,fijar:true,
     texto:'Clic y arrastre hacia arriba · Sacar boleta de '+clp(cosecha?cosecha.monto:s.acuerdo.total-(s.acuerdo.anticipo||0)),
     movimiento:'arriba',progreso:cobro?.progreso??0,gesto:g=>pagar(g,cosecha),usar:()=>avisar('Tira de la boleta hacia arriba con el clic.')}
   }
  }
  if(ctx.util)return null
  const p=senalada()
  if(p&&apta(p)){
   const nombre=nombreMaceta(p)
   const rebaja=enRebaja(e)
   const etiqueta=p.precio?(rebaja?'−20 % · ':'')+clp(precioVenta(p.precio,rebaja))+' · T · Cambiar precio':'T · Atar precio'
   const reservada=s.acuerdo?.lote.some(x=>x.id===p.id)
   return {id:'precio-'+p.id,prioridad:51,texto:nombre+' · '+(reservada?'Reservada para '+(e.cliente?.nombre||'retiro'):etiqueta)+
    (p.arreglo?' · Conjunto completo':ctrl.moving?' · E · Dejar':' · E · Tomar')}
  }
  return null
 }
 function objetivo(){
  const e=leer(),s=e?.mercado
  if(!s)return null
  if(ctx.util===cestaId){
   const lote=e.vivero.cosecha[0]
   if(lote?.origen!=null&&!e.ventas)return 'Q · Devuelve el canasto y vende una planta viva para habilitar la preparación.'
   if(lote?.alimento&&!lote.cerrado)return 'Busca la mesa al extremo del mostrador. Prepara, pesa y envuelve el lote.'
  }
  if(telefono.visible&&!e.vivero.cosecha[0]?.feria?.acordado)return 'Mira la caja del salón y responde el pedido de la feria.'
  if(ctx.util===cestaId)return 'Lleva la cosecha a la caja del salón. Tira de la boleta con clic y arrastre hacia arriba.'
  if(etiqueta)return 'Ajusta el precio con la rueda y arrastra con clic para atar la etiqueta.'
  if(e.abierta&&s.acuerdo){
   const f=fichaMercado(s.acuerdo.lote[0].clave)
   const n=s.acuerdo.lote.filter(x=>!enCaja().includes(x.id)).length
   return n?'Lleva al mostrador '+cantidad(n,'maceta')+' de '+f.nombre+'.':
    'Mira la caja y arrastra la boleta hacia arriba para cobrar '+clp(s.acuerdo.total-(s.acuerdo.anticipo||0))+'.'
  }
  const evento=eventoEn(e,e.dia)
  const especial=evento&&evento.tipo!=='vecinal'&&!evento.terminado
  const titulo=especial&&evento.iniciado?nombreEvento[evento.tipo]+' · '+s.numero+'/'+s.cupo+' · ':''
  if(e.cliente?.rescate)return 'Rescate vecinal · '+e.cliente.nombre+' te espera en el mesón.'
  if(e.cliente&&s.actual){
   if(barrio.enConsulta)return barrio.listo?'Atiende a '+e.cliente.nombre+' en el mesón. Pregunta por la planta que lleva.':
    e.cliente.nombre+' está eligiendo una maceta. Te espera en el mesón.'
   if(charlaPosible())return titulo+'Responde con 1, 2 o 3. Puedes señalar una planta distinta para ofrecerla.'
   const pista=!e.cliente.feria&&!s.actual.id?'Notebook → Plantipedia → Ver pedido.':'Busca a tu cliente en el salón.'
   return titulo+e.cliente.nombre+' · '+requisitos(s.actual)+' × '+s.actual.n+' · '+pista
  }
  if(especial&&e.abierta&&s.soloRetiros)return 'Vuelve a abrir con el letrero de lado para recibir a los demás clientes.'
  if(especial&&evento.tipo==='nocturna'&&!evento.iniciado)return 'Venta nocturna · Abre al público desde las 19:00 para recibir tres visitas más.'
  if(especial&&!e.abierta)return nombreEvento[evento.tipo]+' · Gira el letrero de lado para atender.'
  if(e.abierta)return 'Atendiste las visitas de hoy. Cierra la tienda para descansar.'
  const p=plantas().find(apta)
  if(!expuestas().length&&p)return p.precio?'Lleva la maceta etiquetada a una repisa o isla del salón.':
    'Mira la planta en maceta, pulsa T y anuda su precio.'
  if(s.encargos.length){
   const q=s.encargos[0]
   return (q.tipoCita==='pedido'?'Pedido':'Retiro')+(q.diaCita?' · '+rotuloFecha(Math.max(q.diaCita,e.dia),true):'')+' · '+requisitos(q)+' × '+q.n
  }
  return null
 }
 const implementos=()=>leer().vivero.cosecha.length?[[cestaId,'Canasto de cosecha','balde',()=>ctx.equipar(cestaId,enManos)]]:[]
 return {cesta,boleta,implementos,iniciar,salir,pausa:b=>{if(b)voz.ocultar()},paso,foco,tecla,rueda,objetivo,registrar,exhibidas:()=>expuestas().length+Number(!!enManosDelCliente()),
  estadoMostrador:()=>({expuestas:ids(),consulta:barrio.enConsulta,maceta:barrio.maceta?.id,enCaja:mercado()?.acuerdo?enCaja():[],cerca:!!charlaPosible(),etiqueta:!!etiqueta,trato:!!trato})}
}
