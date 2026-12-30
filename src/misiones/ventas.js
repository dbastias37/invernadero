import {nombreEvento,rotuloFecha,eventoEn} from '../agenda/fechas.js'
import {estadoLlamado,tieneCarro,faltaCarro} from '../agenda/vecinos.js'
import {compatible,disponibles,requisitos,clp} from '../barrio/jornada.js'
import {vecino} from '../barrio/retratos.js'
import {apta} from '../campana/caja.js'
import {fichaMercado,tendencias} from '../ventas/fichas.js'
import {precioValido} from '../precios/mercado.js'
import {porClave} from '../vivero/catalogo.js'
import {sector,alveolo} from '../huerto/medio.js'
import {etiqueta,mala} from '../feria/producto.js'
import {hacia,grupo,paso} from './lista.js'

const tipo=q=>q.tipoCita==='pedido'?'Pedido':q.retiro||q.tipoCita?'Retiro':'Venta'
const nombre=q=>vecino(q.npc).nombre
const atendidos=s=>Math.max(0,(s.numero||0)-(s.fin?0:1))

// Apartar en orden de atención, sin reservar nada en el juego. Cada lote
// debe ser de una sola especie, incluso si la consulta pide solo rasgos.
function inventario(e,c){
 const vista=new Set(c.expuestas),tomadas=new Set(),porEspecie=new Map()
 if(c.maceta!=null)vista.add(c.maceta)
 const nivel=p=>!apta(p)?0:!precioValido(p.precio)?1:vista.has(p.id)?3:2
 for(const p of Object.values(e.vivero.plantas)){
  if(p.muerta)continue
  const f=fichaMercado(p.clave)
  if(!f)continue
  if(!porEspecie.has(f))porEspecie.set(f,[])
  porEspecie.get(f).push({p,nivel:nivel(p)})
 }
 for(const lista of porEspecie.values())lista.sort((x,y)=>y.nivel-x.nivel)
 return (q,apartar=false,acuerdo=null)=>{
  let elegida,mejor=-1,lote=[]
  if(acuerdo){
   for(const x of acuerdo.lote)tomadas.add(x.id)
   return {especie:fichaMercado(acuerdo.lote[0].clave).nombre,listas:q.n,ayuda:''}
  }
  for(const [f,lista] of porEspecie){
   if(!compatible(f,q))continue
   const candidatas=lista.filter(x=>!tomadas.has(x.p.id)).slice(0,q.n)
   // Hasta seis unidades. Priorizar un lote completo, luego su avance.
   const puntos=(candidatas.length===q.n?10000:0)+candidatas.reduce((n,x)=>n+10**x.nivel,0)
   if(puntos>mejor){mejor=puntos;elegida=f;lote=candidatas}
  }
  if(apartar)for(const x of lote)tomadas.add(x.p.id)
  const especie=(elegida||fichaMercado(q.id)||disponibles(e.mercado,e.pegatinas).find(f=>compatible(f,q)))?.nombre
  const listas=lote.filter(x=>x.nivel===3).length
  const siguiente=lote[listas],p=siguiente?.p
  let ayuda=''
  if(lote.length<q.n){
   const n=q.n-lote.length
   ayuda=(n===1?'Falta 1 planta':'Faltan '+n+' plantas')+(!q.id&&especie?' de '+especie:'')+'.'
  }
  else if(siguiente?.nivel===2)ayuda='Lleva la maceta con precio al salón.'
  else if(siguiente?.nivel===1)ayuda='Pulsa T y anuda la etiqueta de precio.'
  else if(p){
   const [min,max]=porClave.get(p.clave).humedad
   if(p.plaga||p.cuarentena||p.tratada)ayuda='Revisa su salud en el carro de cuidados.'
   else if(p.agua<min)ayuda='Necesita riego.'
   else if(p.agua>max)ayuda='Espera a que escurra el agua.'
   else if(sector(p.lugar)||alveolo(p.lugar))ayuda='Trasplanta a una maceta cuando crezca el brote.'
   else ayuda='Deja que arraigue en la maceta.'
  }
  return {especie,listas,ayuda,faltan:q.n-lote.length}
 }
}

function cita(q,f,fecha='',abierta=false){
 const titulo=(q.tipoCita==='pedido'?'Pedido':'Retiro')+' de '+nombre(q)+fecha
 let estado=f.listas+'/'+q.n+' en vitrina'
 if(f.listas===q.n){
  estado='En vitrina'
  if(!fecha&&!abierta)estado+=q.tipoCita==='pedido'?'. Abre al público.':'. Sube el letrero para abrir solo para retiros.'
 }
 return paso(titulo+' · '+q.n+' × '+requisitos(q),false,estado+(f.ayuda?' · '+f.ayuda:'')+(q.anticipo?' · Abono '+clp(q.anticipo):''))
}
function atender(e,c,f){
 const s=e.mercado,q=s.actual,a=s.acuerdo
 const producto=q.n+' × '+(q.id?requisitos(q):f.especie||requisitos(q))
 const lista=f.listas===q.n
 const llevar=a?.lote.filter(x=>c.enCaja.includes(x.id)).length||0
 const siguiente=a?.lote.find(x=>!c.enCaja.includes(x.id))
 const cobrar=a?clp(Math.max(0,a.total-(a.anticipo||0))):''
 const ayuda=!q.id?'Busca '+requisitos(q).toLowerCase()+'. ':''
 const guia=c.trato?'Pulsa 1 para aceptar el trato o 2 para cambiar la oferta.':c.consulta?'Atiende su consulta en el mesón.':c.cerca?
  'Pulsa 2 para ofrecer el lote.':'Acércate al cliente en el salón.'
 const pasos=[
  paso(producto,lista||c.trato,ayuda+f.ayuda+(!lista&&!c.trato?' Puedes agendar con 2.':'')),
  hacia(c.consulta?'mostrador':!c.cerca&&c.cliente&&{x:c.cliente.x,z:c.cliente.z,y:1.38,nombre:e.cliente.nombre},paso('Acuerda la venta',a,guia)),
  hacia(siguiente&&c.util===siguiente.lugar?'mostrador':siguiente?.lugar,paso('Lleva al mostrador'+(a?' · '+llevar+'/'+q.n:''),a&&llevar===q.n,'Lleva las macetas acordadas a la caja.')),
  hacia('caja',paso('Cobra'+(a?' '+cobrar:''),false,'En la caja, arrastra la boleta hacia arriba.'))
 ]
 return grupo('cliente',tipo(q)+' de '+e.cliente.nombre,pasos)
}
function feria(e,c){
 const q=e.cliente,b=e.vivero.feria?.bolsa
 const listas=b?.unidades?.length===q.n&&b.unidades.every(x=>x.clave===q.clave&&!mala(x))
 return grupo('cliente','Feria · '+q.nombre,[
  paso('Embolsa '+q.n+' × '+etiqueta(q.clave),listas,c.feria||'Usa el puesto de la vereda.'),
  hacia('mostrador',paso('Pesa la bolsa',listas&&b.peso,'Usa la balanza del mostrador.')),
  hacia('caja',paso('Cobra en caja',false,'Retira la bolsa y tira de la boleta hacia arriba.'))
 ])
}

function evento(e,c){
 const ev=eventoEn(e,e.dia),s=e.mercado
 if(!ev||ev.tipo==='vecinal')return
 const nocturna=ev.tipo==='nocturna',extra=nocturna?3:2
 const n=ev.terminado?extra:ev.iniciado?Math.max(0,atendidos(s)-(s.cupoCompleto-extra)):0
 const abrir=s.soloRetiros&&e.abierta?'Cierra y abre de lado para atender al público.':
  nocturna&&c.hora<19?'Abre al público desde las 19:00 o deja la tienda abierta.':'Gira el letrero de lado para abrir al público.'
 const g=grupo('evento',nombreEvento[ev.tipo],[
  paso(nocturna?'Abre al público desde las 19:00':'Abre con un 20 % de descuento',ev.iniciado,abrir),
  paso('Atiende las visitas extra · '+n+'/'+extra,ev.terminado,
   !e.abierta||s.soloRetiros?abrir:'Las visitas llegan después del turno habitual.')
 ])
 g.aviso=g.titulo+' · '+(ev.iniciado?n+'/'+extra:nocturna?'19:00':'−20 %')
 return g
}
export function rescate(e,accion,c={}){
 const v=e.vivero,hoy=eventoEn(e,e.dia)
 const casos=estadoLlamado(v)||(hoy?.tipo==='vecinal'&&estadoLlamado(v,e.dia))
 if(!casos)return
 const p=v.vecinal.paciente||v.vecinal.visita
 if(!casos.terminado&&!tieneCarro(e))return grupo('vecinal','Rescate vecinal',[hacia('pc',paso('Consigue el carro de cuidados',false,faltaCarro))])
 const lleva=c.util==='cuidados-vecinal'
 const carro=c.carro||'invernadero'
 const filas=Array.from({length:casos.total},(_,i)=>{
  if(i<casos.completados)return paso('Planta '+(i+1)+' devuelta',true)
  if(i===casos.completados&&p){
   const texto=porClave.get(p.clave).nombre+' de '+casos.nombre
   if(v.vecinal.visita||p.alta){
    if(!e.abierta||e.mercado?.soloRetiros)return hacia('letrero',paso('Abre al público',false,'Gira el letrero de lado para recibir a '+p.nombre+'.'))
    if(!e.cliente?.rescate)return paso('Atiende a tu cliente',false,'Después llegará '+p.nombre+'.')
    if(v.vecinal.visita)return lleva?hacia(carro,paso('Rescate · Deja la maceta en el carro',false,accion+' sobre una bandeja libre de Rescate u Observación.')):
     hacia('mostrador',paso('Recibe la planta de '+p.nombre,false,'Espera en el mesón y pulsa '+accion+' mirando la maceta.'))
    if(lleva)return hacia('mostrador',paso('Devuelve la planta a '+p.nombre,false,accion+' mirando a '+p.nombre+' en el mesón.'))
   }
   const guia=casos.guia.replace(/^E /,accion+' ')
   return hacia(carro,paso(texto,false,(p.revisada?'':'Carro de cuidados · ')+guia))
  }
  return paso('Recupera la planta '+(i+1))
 })
 return grupo('vecinal','Rescate vecinal'+(casos.dia===e.dia?'':' · '+rotuloFecha(casos.dia,true)),filas)
}

export function comercio(e,c){
 const s=e.mercado
 if(!s)return []
 const grupos=[],buscar=inventario(e,c)
 const actual=s.actual&&!s.fin?s.actual:null
 const cola=[...s.retiros,...s.encargos].sort((a,b)=>(a.diaCita??e.dia)-(b.diaCita??e.dia)||Number(a.tipoCita==='pedido')-Number(b.tipoCita==='pedido'))
 if(e.cliente?.feria)grupos.push(feria(e,c))
 else if(e.cliente&&!e.cliente.rescate&&actual)grupos.push(atender(e,c,buscar(actual,true,s.acuerdo)))
 else if(actual&&(actual.retiro||actual.tipoCita))cola.unshift(actual)
 const hoy=[],despues=[]
 for(const q of cola){
  const f=buscar(q,true)
  if(q.diaCita>e.dia)despues.push(cita(q,f,' · '+rotuloFecha(q.diaCita,true)))
  else hoy.push(cita(q,f,'',e.abierta))
 }
 for(const q of e.pedidos||[]){
  const f=fichaMercado(q.especie)
  hoy.push(paso((q.cliente||'Vitrina')+' · '+(f?.nombre||q.especie),false,q.fase))
 }
 if(hoy.length)grupos.push(grupo('citas','Pedidos y retiros de hoy',hoy))
 const especial=evento(e,c)
 if(especial)grupos.push(especial)
 const enCurso=s.jornada===e.dia
 const masPublico=enCurso&&s.soloRetiros&&s.fin&&s.numero<s.cupoCompleto
 const fin=!e.cliente?.rescate&&enCurso&&s.fin&&!masPublico&&(!especial||especial.actual<0)
 if(fin){
  grupos.push(grupo('cierre','Fin de la jornada',[
   paso('Visitas atendidas · '+s.cupo+'/'+s.cupo,true),
   hacia('letrero',paso('Cierra la tienda',!e.abierta,'Desliza el letrero de lado.')),
   hacia('pc',paso('Termina el día',false,'Notebook → Inicio → Cerrar sesión → Apagar y terminar el día.'))
  ]))
 }else if(masPublico||e.abierta&&s.soloRetiros&&s.fin){
  grupos.push(grupo('publico','Abre al público',[
   paso('Termina los retiros',true),paso('Cierra el turno de retiros',!e.abierta,'Gira el letrero de lado.'),
   paso('Abre para las demás visitas',false,'Vuelve a girar el letrero de lado.')
  ]))
 }
 if(despues.length)grupos.push(grupo('proximas','Próximos encargos',despues))
 if(e.restaurada||e.ventas){
  const filas=tendencias(e).map(f=>{
   const {listas,ayuda,faltan}=buscar({id:f.id,n:1})
   return paso(f.nombre+(listas?' · En vitrina':''),listas,faltan?'Cultiva un ejemplar para la vitrina.':ayuda)
  })
  if(filas.length)grupos.push(grupo('demanda','Lo más buscado',filas))
 }
 if(enCurso&&s.cobrosHoy?.length)grupos.push(grupo('cobros','Ventas de hoy',s.cobrosHoy.map(q=>
  paso(q.nombre+' · '+q.n+' × '+fichaMercado(q.clave).nombre,true))))
 return grupos
}
