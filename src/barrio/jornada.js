import {enBarrio} from '../album/progreso.js'
import {incluyeEspecieBarrio} from '../demo/catalogo.js'
import casos from '../../prompts/casos.json' with {type:'json'}
import {catalogo,porId,rasgos} from './catalogo.js'
import {detalles} from './detalles.js'
import {frase,totales} from './voces.js'

// Cada inventario, visita y decisión forma parte de una sola instantánea.
// Una visita tiene la misma solicitud aunque se salga a recorrer la tienda.
export const etapas=[
  ['Primera vitrina',0,3,1,1],
  ['El pasaje',50,4,2,1],
  ['La feria',150,5,2,2],
  ['Plazas y patios',320,6,3,2],
  ['Jardines de autor',560,7,4,3],
  ['Coleccionistas',880,8,6,3]
].map(([nombre,xp,visitas,cantidad,criterios],i)=>({nombre,xp,visitas,cantidad,criterios,nivel:i+1}))
export const etapa=s=>etapas.filter(e=>s.xp>=e.xp).at(-1)
// Las visitas respetan tanto el nivel comercial como las ramas de la campaña.
export function disponibles(s,pegatinas){
  const nivel=etapa(s).nivel
  return catalogo.filter(p=>p.nivel<=nivel&&(pegatinas?enBarrio(p.id,pegatinas):incluyeEspecieBarrio(p.id)))
}
export const clp=v=>'$'+v.toLocaleString('es-CL')
const unir=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' y '+a.at(-1)
export const requisitos=q=>q.id?porId[q.id].nombre:unir(q.rasgos.map(k=>rasgos[k].nombre))
export const describe=keys=>unir(keys.map(k=>rasgos[k].frase))
export const compatible=(p,q)=>q.id?p.id===q.id:q.rasgos.every(k=>p.rasgos.includes(k))
export const listos=(s,id,salud=0)=>s.stock.reduce((n,l)=>n+(l.id===id&&l.salud>=salud?l.n:0),0)
export const piso=(q,p)=>Math.max(q.salud,[0,60,65,75,85,95][p.dificultad])
export const siguienteDia=s=>s.numero===s.cupo
const ficha=id=>typeof id==='string'&&Object.prototype.hasOwnProperty.call(porId,id)?porId[id]:null
const azar=s=>((s.semilla=(Math.imul(s.semilla,1664525)+1013904223)>>>0)/4294967296)
const uno=(s,a)=>a[Math.floor(azar(s)*a.length)]
function sortear(s,a,peso){
  let x=azar(s)*a.reduce((t,k)=>t+peso(k),0)
  return a.find(k=>(x-=peso(k))<0)||a.at(-1)
}
function decir(s,t,q,extra={}){
  const indice=s.lineas[t]??Math.floor(azar(s)*totales[t])
  s.lineas[t]=(indice+1)%totales[t]
  return frase(t,{planta:q.id?porId[q.id].nombre:'',cantidad:q.n,presupuesto:clp(q.tope),
    rasgos:describe(q.rasgos),minimo:q.salud+'%',...extra},indice)
}
function vecinoLibre(s){
  const vistos=new Set([...s.recientes,...s.encargos.map(q=>q.npc),...s.retiros.map(q=>q.npc)])
  const vecinos=Array.from({length:96},(_,i)=>i)
  let opciones=vecinos.filter(id=>!vistos.has(id))
  if(!opciones.length){
    // Con un calendario lleno se puede visitar la tienda antes de otra cita.
    const hoy=new Set([...s.recientes,...s.retiros.map(q=>q.npc)])
    opciones=vecinos.filter(id=>!hoy.has(id))
  }
  const vuelven=opciones.filter(id=>s.memoria[id])
  const nuevos=opciones.filter(id=>!s.memoria[id])
  // Una fracción del barrio recuerda su última compra. Nunca se repite en
  // las 12 visitas espontáneas siguientes ni se duplica una cita del día.
  return uno(s,vuelven.length&&(!nuevos.length||azar(s)<(s.sede==='placita'?.59:.28))?vuelven:nuevos)
}
const preferencias={
  placita:['huerta','fruta','hierba','hojas','baya'],
  pasaje:['compacta','colgante','suculenta','interior','flores']
}
const afinidad=(s,p)=>{
  const claves=preferencias[s.sede]
  if(!claves)return 1
  if(claves.slice(0,2).some(k=>p.rasgos.includes(k)))return 6
  return claves.some(k=>p.rasgos.includes(k))?3:1
}
export function tendencias(s,pegatinas){
  const lista=disponibles(s,pegatinas)
  const antes=s.foco||[]
  const foco=[]
  for(let i=0;i<5;i++){
    const candidatas=lista.filter(p=>!foco.includes(p.id))
    const nuevas=candidatas.filter(p=>p.nivel===etapa(s).nivel)
    const candidatasHoy=i===0&&nuevas.length?nuevas:candidatas
    const p=sortear(s,candidatasHoy,p=>p.demanda*afinidad(s,p)*(antes.includes(p.id)?.28:1))
    foco.push(p.id)
  }
  return foco
}
function referencia(s,lista){
  // La previsión de la libreta y las peticiones comparten estos pesos.
  const popular=s.foco.map(id=>porId[id]).filter(p=>lista.includes(p))
  const escaparate=lista.filter(p=>listos(s,p.id,75)>0)
  const u=azar(s)
  if(u<.52&&popular.length)return sortear(s,popular,p=>(6-s.foco.indexOf(p.id))*Math.sqrt(p.demanda*afinidad(s,p)))
  return sortear(s,u<.78&&escaparate.length?escaparate:lista,p=>p.demanda*afinidad(s,p))
}
function buscarRasgos(s,p,cantidad,lista){
  let opciones=[...p.rasgos],elegidos=[],validas=lista
  while(opciones.length&&elegidos.length<cantidad){
    // Favorecer consultas con varias soluciones antes de ajustar el tope.
    const compatibles=opciones.filter(r=>validas.filter(x=>x.rasgos.includes(r)).length>=2)
    const posibles=compatibles.length?compatibles:opciones
    const tipicas=posibles.filter(r=>preferencias[s.sede]?.includes(r))
    const r=uno(s,tipicas.length&&!elegidos.length?tipicas:posibles)
    elegidos.push(r)
    validas=validas.filter(x=>x.rasgos.includes(r))
    opciones=opciones.filter(k=>k!==r)
  }
  return elegidos
}
function visita(s,pegatinas){
  const nivel=etapa(s),lista=disponibles(s,pegatinas),npc=vecinoLibre(s)
  const i=s.numero-s.citas
  const expuestas=s.fisica?catalogo.filter(p=>incluyeEspecieBarrio(p.id)&&listos(s,p.id,75)>0):[]
  const feria=s.sede==='placita',pasaje=s.sede==='pasaje'
  const p=i===1&&expuestas.length?uno(s,expuestas):!feria&&!pasaje&&s.dia===1&&i===1?catalogo[1]:referencia(s,lista)
  const exacta=i===1||(i!==2&&azar(s)<.46)
  // La primera visita del nuevo local puede llevarse una sola maceta expuesta.
  const lote=nivel.cantidad>1&&(!(feria||pasaje)||i!==1)&&
    (i===3&&!pasaje||azar(s)<(feria?.71:pasaje?.13:.15+nivel.nivel*.07))
  const n=lote?2+Math.floor(azar(s)*(nivel.cantidad-1)):1
  const claves=exacta?[]:buscarRasgos(s,p,nivel.criterios,lista)
  if(!feria&&!pasaje&&s.dia===1&&i===2&&nivel.nivel===1)claves.splice(0,claves.length,'poco')
  const q={npc,id:exacta?p.id:null,n,rasgos:claves,salud:60+5*(nivel.nivel-1),intentos:0}
  const opciones=lista.filter(x=>compatible(x,q)).sort((a,b)=>a.precio-b.precio)
  // Siempre existe una ruta con una especie desbloqueada a precio de lista.
  const base=exacta?p.precio:Math.max(opciones[Math.min(1,opciones.length-1)].precio,
    opciones.includes(p)?p.precio:0)
  // Solo se presupuesta la composición cuando existe en la vitrina.
  const arreglo=exacta&&n===1&&s.jardineras?.[p.id]
  q.tope=Math.ceil((arreglo||base)*n*(1+azar(s)*.24)/100)*100
  q.inicio=decir(s,exacta?(lote?'lote':'exacta'):(lote?'loteConsulta':'consulta'),q)
  if(arreglo)q.inicio='Me interesa la jardinera con '+p.nombre+'. ¿Cuánto vale el conjunto?'
  else if(feria&&(lote||claves.includes('huerta'))){
    const origen=uno(s,['Vengo de la feria de al lado.','Tenemos un puesto en La Placita.','Estamos armando la huerta comunitaria.'])
    q.inicio=origen+(exacta?' ¿Me preparas '+n+' macetas de '+p.nombre+'?':
      (lote?' Son '+n+' macetas de una misma planta ':' Necesito una planta ')+describe(claves)+'. ¿Qué me recomiendas?')
  }else if(pasaje&&!lote&&(claves.includes('compacta')||claves.includes('colgante'))){
    q.inicio=uno(s,['Me queda un rincón en el balcón. ','Vivo en un departamento chico. ','Es un regalo de casa nueva. '])+
      '¿Tienes alguna planta '+describe(claves)+'?'
  }
  if(!feria&&!pasaje&&s.dia===1&&i===2&&nivel.nivel===1)q.inicio='La última se me murió de cariño. Ahora viajo harto por la pega. ¿Tienes alguna que necesite poco riego?'
  if(s.memoria[npc])q.recuerdo=decir(s,'regreso',q,{anterior:porId[s.memoria[npc]].nombre})
  s.recientes=[...s.recientes,npc].slice(-12)
  s.registro.push({dia:s.dia,id:q.id,rasgos:claves,n})
  return q
}
function recibir(s,pegatinas){
  s.numero++
  s.fin=null
  s.respuesta=null
  const q=s.retiros.shift()
  if(q){
    q.retiro=q.tipoCita!=='pedido'
    q.inicio=q.oficina||!q.retiro?q.resumen:decir(s,'retiro',q)+' '+q.resumen
    s.recientes=[...s.recientes,q.npc].slice(-12)
  }
  s.actual=q||visita(s,pegatinas)
  s.actual.intentos=0
}
export function abrir(s,dia,pegatinas){
  s.dia++
  s.registro=s.registro.filter(a=>a.dia>s.dia-7)
  if(!s.fisica||!s.foco||s.foco.some(id=>!incluyeEspecieBarrio(id)))s.foco=tendencias(s,pegatinas)
  const hoy=q=>dia==null||q.diaCita==null||q.diaCita<=dia
  s.retiros=s.encargos.filter(hoy).sort((u,v)=>Number(u.tipoCita==='pedido')-Number(v.tipoCita==='pedido'))
  s.encargos=s.encargos.filter(q=>!hoy(q))
  s.citas=s.retiros.length
  s.cupo=s.citas+etapa(s).visitas
  if(s.fisica){
    s.cupoCompleto=s.cupo
    s.cupoRetiros=s.retiros.filter(q=>q.tipoCita!=='pedido').length
  }
  s.numero=0
  recibir(s,pegatinas)
}
export function iniciar(semilla=Date.now(),fisica=false){
  const s={version:1,semilla:semilla>>>0,dia:0,xp:0,saldo:casos.saldoInicialCLP,ventas:0,unidades:0,ingresos:0,
    memoria:{},recientes:[],lineas:{},registro:[],encargos:[],cultivos:[],stock:[],precios:{},serial:0}
  // En el local 3D no hay plantas gratis ni una segunda caja. Sólo se
  // proyectan temporalmente las macetas exhibidas al sortear una visita.
  if(fisica){
    s.fisica=true
    s.foco=tendencias(s)
    s.retiros=[]
    delete s.saldo
    return s
  }
  for (const p of catalogo.filter(p=>p.nivel===1))agregar(s,p.id,1,100)
  abrir(s)
  return s
}
export function continuar(s,pegatinas){
  if(!s.fin)return false
  if(siguienteDia(s))abrir(s,undefined,pegatinas)
  else recibir(s,pegatinas)
  return true
}
export const espacioParaCita=(s,dia,excepto)=>s.encargos.filter(q=>q!==excepto&&(dia==null||q.diaCita==null||q.diaCita===dia)).length<3
export function anotar(s,dia){
  if(s.fin||!espacioParaCita(s,dia))return false
  const q=s.actual
  const cita={...q,resumen:q.resumen||q.inicio,recuerdo:null}
  if(dia!=null){
    cita.diaCita=dia
    if(q.tipoCita==='pedido')cita.resumen='Encargué '+q.n+(q.n===1?' maceta de ':' macetas de ')+requisitos(q)+'.'
    cita.tipoCita='retiro'
    cita.idCita??='local-'+s.dia+'-'+s.numero
    delete cita.rebaja
  }
  s.encargos.push(cita)
  if(dia!=null)s.encargos.sort((a,b)=>a.diaCita-b.diaCita)
  s.fin={tipo:'encargo',mensaje:decir(s,q.retiro?'posponer':'encargo',q)}
  return true
}
export function despedir(s){
  if(s.fin)return false
  const q=s.actual
  s.fin={tipo:'salida',mensaje:decir(s,q.retiro?'rechazaEncargo':'despedida',q)}
  return true
}
export function pedirAyuda(s){
  if(s.fin)return
  const q=s.actual
  const enStock=disponibles(s).filter(p=>compatible(p,q)&&listos(s,p.id,piso(q,p))>=q.n)
  const asequible=enStock.some(p=>precio(s,p)*q.n<=q.tope)
  const indice=q.pregunta??0
  const tema=q.rasgos.length?q.rasgos[indice%q.rasgos.length]:null
  const par=detalles[tema]
  const pregunta=par?par[0]:q.n>1?'¿Te sirven variedades distintas?':'¿Tiene que ser esa variedad?'
  const respuesta=par?par[1+(q.npc+s.dia)%2]:q.n>1?'Prefiero que sean todas de la misma variedad.':'Sí, me pidieron justo esa.'
  q.pregunta=indice+1
  s.respuesta={tipo:'detalle',pregunta,mensaje:asequible?
    respuesta+' Tengo '+clp(q.tope)+' para la compra.':respuesta+' '+decir(s,enStock.length?'precio':'agotada',q),
    explicacion:asequible?'Hay una opción en la vitrina. Revisa sus características y el precio.':
      enStock.length?'Prueba bajar el precio por maceta a '+clp(Math.floor(q.tope/q.n))+' o menos.':
      'Puedes cultivar el lote o agendar el retiro para otra apertura.'}
}
export function precio(s,p){return s.precios[p.id]??p.precio}
export function cambiarPrecio(s,id,monto){
  if(!ficha(id)||porId[id].nivel>etapa(s).nivel||!Number.isInteger(monto)||monto<1||monto>999999)return false
  s.precios[id]=monto
  return true
}
export function ofrecer(s,id){
  const p=ficha(id),q=s.actual
  if(!p||s.fin||(!s.fisica&&p.nivel>etapa(s).nivel))return false
  const total=precio(s,p)*q.n, min=piso(q,p)
  function falla(tipo,explicacion){
    q.intentos++
    s.respuesta={tipo,mensaje:decir(s,tipo,q,{ofrecida:p.nombre}),explicacion}
    return false
  }
  if(!compatible(p,q)){
    if(q.id)return falla('equivocada','Busca '+porId[q.id].nombre+' o encarga la reposición.')
    const faltan=q.rasgos.filter(k=>!p.rasgos.includes(k))
    return falla('rasgos',(faltan.length===1?'Falta ':'Faltan ')+unir(faltan.map(k=>rasgos[k].nombre))+'.')
  }
  const stock=listos(s,id)
  if(!stock)return falla('agotada','Puedes reponer desde el proveedor.')
  if(stock<q.n)return falla('cantidad',q.n-stock===1?'Falta una unidad de la misma especie.':'Faltan '+(q.n-stock)+' unidades de la misma especie.')
  if(listos(s,id,min)<q.n)return falla('salud','Se necesita un lote con salud de al menos '+min+' %. Revisa Cultivo.')
  if(total>q.tope)return falla('precio','Máximo por maceta · '+clp(Math.floor(q.tope/q.n)))
  const antes=etapa(s).nivel
  // Descontar solo después de validar TODO el lote. Mejor salud primero.
  let faltan=q.n
  for(const l of s.stock.filter(l=>l.id===id&&l.salud>=min).sort((a,b)=>b.salud-a.salud)){
    const u=Math.min(l.n,faltan)
    l.n-=u
    faltan-=u
  }
  s.stock=s.stock.filter(l=>l.n)
  s.memoria[q.npc]=id
  s.album=[{dia:s.dia,npc:q.npc,id,n:q.n,peticion:q.resumen||q.inicio,recuerdo:q.recuerdo||null},...(s.album||[])].slice(0,8)
  if(!s.fisica)s.saldo+=total
  s.ingresos+=total
  s.ventas++
  s.unidades+=q.n
  s.registro.push({dia:s.dia,venta:id,n:q.n})
  const xp=12+3*q.n+2*p.dificultad+q.rasgos.length*3+(q.retiro?3:0)
  s.xp+=xp
  s.fin={tipo:'venta',id,xp,total,mensaje:decir(s,'acepta',q),nuevo:etapa(s).nivel>antes,
    pideEtiqueta:s.ventas%3===1?decir(s,'consejo',q):null}
  return true
}
export function etiquetar(s){
  if(!s.fin?.pideEtiqueta||s.fin.etiqueta)return false
  s.fin.etiqueta=true
  s.fin.pideEtiqueta=null
  s.fin.mensaje=decir(s,'despedida',s.actual)
  return true
}
export function balance(s){
  const flores={},atributos={},ventas={}
  for(const a of s.registro){
    if(a.venta)ventas[a.venta]=(ventas[a.venta]||0)+a.n
    else if(a.id)flores[a.id]=(flores[a.id]||0)+a.n
    else for(const k of a.rasgos)atributos[k]=(atributos[k]||0)+a.n
  }
  const ordenar=map=>Object.entries(map).sort((a,b)=>b[1]-a[1])
  return {especies:ordenar(flores),rasgos:ordenar(atributos),ventas:ordenar(ventas)}
}

// El vivero del mostrador usa turnos de cuidado. Nunca avanza al cerrar el HTML.
export function agregar(s,id,n,salud){
  const lote=s.stock.find(l=>l.id===id&&l.salud===salud)
  if(lote)lote.n+=n
  else s.stock.push({uid:++s.serial,id,n,salud})
}
export function comprar(s,id,n){
  const p=ficha(id)
  if(!p||!incluyeEspecieBarrio(p.id)||p.nivel>etapa(s).nivel||!Number.isInteger(n)||n<1||n>6||s.saldo<p.costo*n)return false
  s.saldo-=p.costo*n
  const lote={uid:++s.serial,id,n,salud:100,paso:0}
  s.cultivos.push(lote)
  return lote.uid
}
export function tarea(l){
  const p=porId[l.id],d=p.dificultad
  if(!l.paso)return {tipo:'riego',respuesta:p.riego,opciones:['poco','regular','frecuente']}
  if(l.paso===1)return {tipo:'luz',respuesta:p.luz,opciones:['sol','suave','indirecta']}
  const objetivo={poco:30,regular:50,frecuente:70}[p.riego]+[0,5,-5][l.paso-2]
  return {tipo:'humedad',objetivo,margen:[0,0,0,12,7,3][d]}
}
export function cuidar(s,uid,valor){
  const l=s.cultivos.find(x=>x.uid===uid)
  if(!l)return false
  const p=porId[l.id],t=tarea(l)
  if(t.opciones?!t.opciones.includes(valor):(!Number.isInteger(valor)||valor<0||valor>100))return false
  const acierto=t.opciones?t.respuesta===valor:Math.abs(valor-t.objetivo)<=t.margen
  if(!acierto)l.salud=Math.max(10,l.salud-10*p.dificultad)
  const listo=++l.paso===p.dificultad
  if(listo){
    agregar(s,l.id,l.n,l.salud)
    s.cultivos=s.cultivos.filter(x=>x.uid!==uid)
  }
  return {acierto,listo,salud:l.salud,n:l.n,id:p.id}
}
export const costoRecuperar=l=>Math.ceil(porId[l.id].costo*(100-l.salud)/200)*l.n
export function recuperar(s,uid){
  const l=s.stock.find(x=>x.uid===uid)
  if(!l||l.salud===100||costoRecuperar(l)>s.saldo)return false
  s.saldo-=costoRecuperar(l)
  s.stock=s.stock.filter(x=>x!==l)
  agregar(s,l.id,l.n,100)
  return true
}
// Trabajo de trasplante de emergencia con los materiales del vecino.
export function ayuda(s){
  if(s.saldo>=10000)return false
  s.saldo+=10000
  return true
}
