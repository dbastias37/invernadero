import {instalada} from '../obras/compostaje.js'
import {peso} from '../vivero/catalogo.js'
import {esCaja,esPuesto,nivel,soportes} from './soportes.js'
import {obra} from './obra.js'
import {manosFeria,bolsa,pieza} from './manos.js'
import {etapas,tonos,tipos,maxPila} from './catalogo.js'
import {basePila} from './pilas.js'
import {etiqueta,frescura,mala,rotulo,tarifa} from './producto.js'
import {bandeja,listaPuesto} from './motor.js'

const cesta='canasto-cosecha'
const incluye=(obj,nodo)=>{
 for(let a=obj;a;a=a.parent)if(a===nodo)return true
 return false
}
export function crearFeria(ctx){
 const {ctrl,juego,avisar,sonido,objects,ray}=ctx
 const leer=()=>juego.leer(),feria=()=>leer()?.vivero.feria
 const fisica=soportes(ctx,accion),montaje=obra(ctx,accion),mano=manosFeria(ctx)
 let avisoPuerta=0
 fisica.permitirEntrada=()=>{
  const fruta=esCaja(ctrl.moving)&&fisica.grupo(ctrl.moving).some(o=>{
   const us=bandeja(feria(),o.id).unidades
   return us.length&&!us.some(mala)
  })
  if(ctx.util!==pieza&&!fruta)return true
  const ahora=performance.now()
  if(ahora>=avisoPuerta){
   avisoPuerta=ahora+3000
   avisar('Deja la fruta afuera. Entra con una bolsa de papel para pesarla.')
  }
  return false
 }
 const registradora=objects.get('caja')
 let activo=false,revision,progreso=0,fin=false
 function actualizar(){
  const e=leer()
  if(e.revision!==revision){revision=e.revision;fisica.sincronizar()}
  montaje.actualizar();mano.actualizar()
 }
 function accion(accion,d={}){
  const r=juego.accion('puesto',{accion,cliente:leer().cliente?.id,...d})
  if(r.ok){
   if(ctx.util===cesta&&!leer().vivero.cosecha.length||ctx.util===pieza&&accion==='trasvasar')ctx.equipar(null)
   if(accion==='cobrar'||accion==='pesar'||ctx.util===bolsa&&!feria().bolsa)ctx.equipar(null)
   if(accion!=='cobrar')sonido(accion==='clavar'||d.apiladas?'elegir':'hoja')
   actualizar()
  }else sonido('error')
  avisar(r.mensaje)
  return r
 }
 function info(texto,usar,extra={}){
  return {id:'feria',prioridad:117,texto,usar:usar||(()=>avisar(texto)),...extra}
 }
 function recipiente(h){
  const o=h?.o,caja=esCaja(o)?o:esCaja(o?.parent)?o.parent:null
  const m=esPuesto(o)?o:esPuesto(caja?.parent)?caja.parent:null
  const p=m&&feria()?.puestos[m.puesto]
  const i=m&&nivel(h,m)
  const b=caja?bandeja(feria(),caja.id):p?.tipo==='inclinado'&&feria().bandejas.find(b=>b.puesto===p.tipo&&b.nivel===i)
  const us=b?.unidades||(p&&listaPuesto(feria(),p.tipo,i))
  return {o,caja,m,p,i,b,us,datos:{id:b?.id,puesto:p?.tipo,nivel:i}}
 }
 const enPuesto=()=>ctrl.player.x<0
 function resumen(){
  const e=leer(),u=e.cliente,a=feria()?.bolsa
  if(!u?.feria)return ''
  const dentro=a?.unidades[0]?.clave===u.clave?a.unidades.length:0
  return etiqueta(u.clave)+' · '+dentro+'/'+u.n+' · '+peso(tarifa(u.clave))+'/kg'
 }
 function cobrar(a,e){
  const c=e.cliente
  if(registradora.parent?.id!=='mostrador')return info('Devuelve la caja al mostrador.')
  if(!c?.feria)return info('Espera a un cliente de la feria. Puedes dejar la bolsa en la balanza con Q.')
  if(a.unidades.some(mala))return info('Se echó a perder parte de la bolsa. Lleva los descartes a la compostera.')
  if(!a.total)return info('Pesa la bolsa en la balanza del mostrador.')
  if(c.clave!==a.unidades[0].clave||a.unidades.length!==c.n)return info('Ajusta la bolsa en el puesto · '+resumen()+' · E Añadir · R Devolver')
  if(ctx.barrio.clienteId!==c.id||!ctx.barrio.listo)return info('Espera a '+c.nombre+' junto a la caja.')
  return info('Clic y arrastre arriba · Entregar y cobrar '+peso(a.total),null,{
   id:'boleta-feria',prioridad:128,fijar:true,movimiento:'arriba',progreso,
   gesto({dy=0}){
    if(fin)return
    progreso=Math.min(1,progreso+Math.max(0,-dy)/52)
    ctx.ventas.boleta.mostrar(progreso)
    if(progreso===1){
     fin=true
     if(accion('cobrar').ok)ctx.ventas.boleta.confirmar(e.nombre,a.total)
    }
   },soltar(){fin=false;progreso=0;ctx.ventas.boleta.mostrar(null)}})
 }
 function empaquetar(datos,modo){
  const r=accion(modo,datos)
  if(r.ok&&feria().bolsa)mano.llevar()
 }
 function foco(){
  if(!activo||ctx.enModal||!feria()&&ctx.util!==cesta||ctrl.turning)return
  if(montaje.editando)return montaje.foco()
  const e=leer(),f=feria(),h=ctx.hit(),a=f?.bolsa,util=ctx.util
  const lleva=ctrl.moving,contenedor=esCaja(lleva)?bandeja(f,lleva.id):null
  const bolsaEnMano=util===bolsa,canasto=util===cesta,producto=util===pieza
  const l=e.vivero.cosecha[0]
  const carga=bolsaEnMano?a:canasto?l:contenedor
  const pila=contenedor&&lleva.alturaPila>lleva.h
  if(contenedor){
   const a=fisica.encaje(lleva,h)
   if(a)return a.motivo?info(a.motivo):info('E · Apilar · '+a.apiladas+'/'+maxPila+' bandejas',()=>ctrl.commit())
   if(pila){
    if(h.door)return
    if(esPuesto(h.o))return info('Separa una bandeja para usar el puesto.')
    if(ctrl.destination(lleva))return info('E · Apoyar pila · R Girar · Q Devolver',()=>ctrl.commit())
    return info(fisica.conFruta(lleva)?'Deja la pila con cosecha en la vereda.':'Busca un apoyo plano con espacio para la pila.')
   }
  }
  if(carga?.unidades?.some(mala)&&ctrl.player.x>16.8&&ctx.compostera?.visible&&
    ray.intersectObject(ctx.compostera,true).some(r=>r.distance<2.8)){
   return info('E · Echar al compost solo las unidades podridas',()=>accion('compostar',{id:bolsaEnMano?'bolsa':canasto?'canasto':contenedor.id}))
  }
  if(!f)return
  if(bolsaEnMano&&a&&(h.o===registradora||ctrl.hover==='caja'))return cobrar(a,e)
  if(a&&incluye(h.hit?.object,ctx.cosechas.mesa.g)){
   if(bolsaEnMano){
    if(!e.vivero.preparacion?.balanza)return info('Instala la balanza. Q devuelve la bolsa al puesto.')
    return info('E · Pesar la bolsa de papel sin incluir la tara',()=>accion('pesar'))
   }
   if(!util&&!lleva&&a.peso)return info('E · Recoger bolsa · '+(a.total?rotulo(a.unidades):'Hay descartes para el compost'),mano.llevar)
  }
  if(contenedor&&l?.alimento&&ctx.ventas.cesta.visible&&ray.intersectObject(ctx.ventas.cesta,true).some(q=>q.distance<(h.hit?.distance??Infinity)+.05)){
   return info('E · Pasar una unidad del canasto · '+contenedor.unidades.length+'/12',()=>accion('cargar',{id:contenedor.id}))
  }
  const {o,caja,p,b,i,us,datos}=recipiente(h)
  if(p&&p.paso<etapas.length)return montaje.foco(p,h)
  if(!p&&!caja){
   if(contenedor){
    if(h.door||h.o&&ctx.huerto.zona(h)&&e.vivero.plantas[ctx.huerto.zona(h)])return
    if(ctrl.destination(lleva))return info('E · Apoyar bandeja · R Girar',()=>ctrl.commit(),{prioridad:64})
    if(contenedor.unidades.length&&ctrl.player.x>0)return info('La cosecha se pudre adentro · Sal a la vereda con la bandeja.',null,{prioridad:61})
   }
   return
  }
  if(caja&&fisica.apilada(caja)){
   if(util||lleva)return (lleva?.pot||canasto||producto)?info('Separa una bandeja para cargarla.'):undefined
   const total=fisica.grupo(basePila(caja)).length,n=fisica.grupo(caja).length
   const tomar=n===1?'Tomar la de arriba':'Tomar '+n+' bandejas'
   return info('E · '+tomar+' · R Pila completa ('+total+')',()=>ctrl.begin(caja))
  }
  if(lleva?.pot&&caja){
   if(b?.unidades.length||p)return info('Usa una bandeja sin frutos y apoyada en plano.')
   if(!ctrl.destination(lleva))return info('No cabe aquí. Busca espacio libre en la bandeja.')
   return info('E · Dejar la maceta en la bandeja · '+b.macetas+'/12',()=>ctrl.commit())
  }
  if(producto){
   if(!us)return info('Falta una bandeja. Q devuelve la pieza.')
   return info('E · Dejar una unidad · '+us.length+'/12',()=>accion('trasvasar',{...datos,desde:mano.seleccion}))
  }
  if(canasto&&b)return info('E · Pasar una unidad del canasto · '+b.unidades.length+'/12',()=>accion('cargar',{id:b.id}))
  if(p?.cubos&&(contenedor||canasto)){
   if(!carga?.unidades?.length)return info('Este puesto no admite bandejas. Vierte el producto suelto en un balde.')
   return info('E · Pasar una unidad al balde '+(i+1)+' · '+us.length+'/12 · La bandeja queda en tus manos',()=>accion('volcar',{id:contenedor?.id,puesto:p.tipo,nivel:i}))
  }
  if(lleva){
   if(contenedor&&p){
    if(contenedor.macetas)return info('Descarga las macetas antes de inclinar la caja.')
    if(!ctrl.destination(lleva))return info('Apunta a un nivel libre del mesón inclinado.')
    return info('E · Encajar la bandeja completa · Nivel '+(i+1),()=>ctrl.commit())
   }
   return
  }
  if(util&&!bolsaEnMano)return
  if(!p&&caja){
   if(o!==caja&&!util)return info('E · Sacar maceta · R Tomar bandeja con '+b.macetas+' macetas',()=>ctrl.begin(o))
   if(!util)return info('E · Tomar bandeja '+tonos[b.color][0]+' · '+(us.length?etiqueta(us[0].clave)+' '+us.length+'/12 · '+frescura(us)+' · T Tomar una':b.macetas+'/12 macetas'),()=>ctrl.begin(caja))
   return
  }
  if(!p)return
  if(!util&&a&&!a.peso&&a.puesto===p.tipo)return info('E · Retomar la bolsa de '+etiqueta(a.unidades[0].clave)+' · '+a.unidades.length+' un.',mano.llevar)
  if(!us)return info('Nivel '+(i+1)+' · Trae una bandeja y encájala con E.')
  const sacar=b?' · R Retirar bandeja':''
  if(us.some(mala))return info(frescura(us)+' · E Separar descartes'+sacar,()=>empaquetar(datos,'separar'))
  if(!us.length)return info((p.cubos?'Balde vacío · Trae la cosecha y pulsa E':'Bandeja vacía')+(bolsaEnMano?' · R Devolver una unidad':sacar))
  const texto=etiqueta(us[0].clave)+' '+us.length+'/12 · '+frescura(us)+' · '+peso(tarifa(us[0].clave))+'/kg'
  if(!bolsaEnMano&&a)return info('Ya hay una bolsa '+(a.peso?'en la balanza.':'en el otro puesto.'))
  return info(texto+' · E Embolsar'+(bolsaEnMano?' · R Quitar una':' · T Tomar una'+sacar),()=>empaquetar(datos,'embolsar'))
 }
 function tecla(k){
  if(!activo||!feria()||ctrl.turning)return false
  if(montaje.editando)return montaje.tecla(k)
  if(ctrl.moving||!['KeyT','KeyR'].includes(k)||ctx.util&&ctx.util!==bolsa)return false
  ctrl.look();ray.setFromCamera({x:0,y:0},ctx.camera)
  const {p,caja,b,datos,us}=recipiente(ctrl.pick())
  if(k==='KeyT'&&caja&&fisica.apilada(caja))return true
  if(k==='KeyT'&&!ctx.util&&us?.length){
   const u=us.find(t=>!mala(t))
   if(u)mano.tomar(u,datos)
   else avisar('Lleva las unidades podridas a la compostera.')
   return true
  }
  if(k!=='KeyR')return false
  if(ctx.util===bolsa&&p&&us){
   empaquetar(datos,'devolver')
   return true
  }
  if(!ctx.util&&b){ctrl.begin(basePila(caja||objects.get(b.id)));return true}
  return false
 }
 function objetivo(){
  const f=feria()
  if(!activo||!f&&ctx.util!==cesta)return
  const e=leer(),c=e.cliente,us=f?.bolsa?.unidades
  const b=bandeja(f,ctrl.moving?.id)
  if(montaje.editando)return 'Ubica el puesto en la vereda. La flecha marca el frente.'
  const descartar=ctx.util===bolsa?us:ctx.util===cesta?e.vivero.cosecha[0]?.unidades:b?.unidades
  if(descartar?.some(mala))return instalada(e.mundo.compras)?'Lleva los descartes a la compostera del fondo. Se conservará lo sano.':'Pide la compostera en Casa&Jardín, sección Equipos.'
  if(!f)return
  if(ctx.util===pieza)return 'E · Depositar en bandeja o balde · Q Devolver'
  if(ctx.util===bolsa){
   const a=f.bolsa
   const pedido=c?.feria?resumen()+' · ':''
   if(a.total)return etiqueta(us[0].clave)+' · '+rotulo(us)+' · Lleva la bolsa a la caja.'
   if(!e.vivero.preparacion?.balanza)return 'Q · Deja la bolsa y monta la balanza en el mostrador.'
   return pedido+(c?.feria&&us.length!==c.n?'E Añadir · R Retirar · Apunta al puesto.':'Pesa la bolsa en el extremo del mostrador, adentro.')
  }
  if(b&&ctrl.moving.alturaPila>ctrl.moving.h)return fisica.grupo(ctrl.moving).length+' bandejas en las manos · E Apoyar o apilar · Q Devolver'
  if(b)return b.unidades.length?etiqueta(b.unidades[0].clave)+' · '+b.unidades.length+'/12 · '+frescura(b.unidades)+(ctrl.player.x>0?' · Sal afuera':' · E Colocar en el puesto'):
   b.macetas?b.macetas+'/12 macetas · E Apoyar · Q Devolver':'Apunta a otra bandeja para apilar hasta '+maxPila+'. También puedes cosechar o cargar macetas.'
  if(c?.feria){
   if(f.bolsa?.peso)return 'E · Recoge la bolsa de la balanza · '+resumen()
   return c.nombre+' · '+resumen()+' · '+tipos[c.puesto].nombre+' · E Embolsar · 3 Pasar'
  }
  if(ctx.util||ctrl.moving)return
  const obra=Object.values(f.puestos).find(p=>p.paso<etapas.length)
  if(obra)return obra.paso<0?'Maderas junto a los arbustos de la vereda · E para elegir sitio.':'Arma el puesto con el martillo · '+etapas[obra.paso]
  if(f.bolsa)return f.bolsa.peso?'Bolsa en la balanza · E para retirarla.':'Retoma la bolsa con E en el puesto de afuera.'
  if(f.bandejas.some(b=>b.unidades.length&&b.dentro))return 'Hay cosecha adentro. Llévala a la vereda antes de que se pudra.'
  if(Object.keys(f.puestos).length&&!e.vivero.preparacion?.balanza)return e.ventas?'Para vender por kilo, pide y monta el módulo lavable y la balanza.':'Vende una planta para desbloquear el módulo lavable y la balanza.'
 }
 return {iniciar(){activo=true;ctrl.ajustes.feria=fisica;revision=null;actualizar()},
  paso(){if(activo&&(feria()||montaje.editando))actualizar()},foco,tecla,objetivo,enPuesto,resumen,
  despedir(){accion('pasar')},get editando(){return montaje.editando},
  salir(){activo=false;delete ctrl.ajustes.feria;montaje.limpiar();fisica.salir();mano.salir()}}
}
