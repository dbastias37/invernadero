// El número de maceta y el id del motor son locales. El pasaporte es del
// ejemplar y se conserva al cambiar de lugar, de sucursal o de jardinero.
import {porClave,etapa} from '../vivero/catalogo.js'

export function identificador(){
 const bytes=crypto.getRandomValues(new Uint8Array(16))
 return Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')
}
export const ejemplares=s=>Object.values(s?.plantas||{}).flatMap(p=>p.acompanante?[p,p.acompanante]:[p])
export function recipiente(k){
 if(k.startsWith('celda-'))return 'Almácigo '+(Number(k.slice(6))+1)
 if(k.startsWith('sector-'))return 'Bancal · '+k.slice(7)
 if(k.startsWith('aerea-'))return 'Maceta colgante'
 if(k.startsWith('jardin'))return 'Jardinera'
 const [linea,num]=k.split('-')
 return (linea==='vivero'?'Greda':linea[0].toUpperCase()+linea.slice(1))+' '+(num==='extra'?k.slice(linea.length+7):Number.isFinite(+num)?+num+1:'')
}
export function anotar(p,dia,tipo,texto,valor=0){
 const f=p.pasaporte
 if(!f)return
 const ultimo=f.diario.at(-1)
 // Un vertido emite muchas fracciones. Conservar los ml de la jornada.
 if(tipo==='riego'&&ultimo?.dia===dia&&ultimo.texto===texto){
  ultimo.valor+=valor
  return
 }
 f.diario.push({dia,tipo,texto,valor})
 if(f.diario.length>64){
  const viejo=f.diario.shift()
  f.resumen[viejo.tipo]=(f.resumen[viejo.tipo]||0)+1
 }
}
function registrar(p,e,orden,antes,firma){
 const {campana:a,vivero:s}=e,f=porClave.get(p.clave)
 if(!f||p.pasaporte)return
 const siembra=orden?.tipo==='plantar'&&orden.lugar===p.lugar
 const rescate=orden?.accion==='adoptar'&&orden.lugar===p.lugar
 const previa=!siembra&&!rescate
 const k=p.clave+'-'+(p.variante||0)
 const linaje=siembra&&s.propagacion?.[k]?.[0]
 const medio=antes?.vivero?.medio?.suelos?.[p.lugar]
 const origen=previa?null:{
  dia:a.dia,fecha:Date.now(),nombre:firma?.nombre||a.mundo?.perfil?.nombre||'Jardinero local',
  metodo:rescate?'Adopción':linaje?.tipo||f.inicio,
  lugar:recipiente(p.lugar),medio:f.aerea?'Sin suelo':medio?.disco?'Disco de turba':'Sustrato',
  madre:linaje?.uid||null
 }
 if(linaje){
  if(!--linaje.n)s.propagacion[k].shift()
  if(!s.propagacion[k].length)delete s.propagacion[k]
 }
 // Las partidas originales ya tienen un UUID y una serie común entre sedes.
 // La migración es repetible aun al consultar la partida sin escribirla.
 const uid=previa?'anterior-'+a.id+'-'+p.id:identificador()
 // La forma de una nueva siembra ya no depende solo del orden de plantación.
 // Conservar los residuos usados por los cuidados originales (2, 5 y 7).
 if(siembra)p.semillaVisual=linaje&&linaje.tipo!=='Semilla'?linaje.semilla:
  p.semillaVisual+70*(1+parseInt(uid.slice(0,6),16))
 p.pasaporte={uid,origen,diario:[],resumen:{},duenos:[]}
 if(!previa)anotar(p,a.dia,'origen',rescate?'Adopción tras el alta':'Plantación · '+origen.metodo)
}
export function migrar(e){
 for(const local of [e,...Object.values(e.red?.reposo||{})]){
  for(const p of ejemplares(local.vivero))registrar(p,local)
 }
}
export function propagacion(s,p,tipo){
 if(!p.pasaporte)return
 const nombre={esqueje:'Esqueje',hijuelo:'Hijuelo',semillas:'Semilla'}[tipo]
 const k=p.clave+'-'+p.variante
 s.propagacion??={}
 const cola=s.propagacion[k]??=[]
 cola.push({uid:p.pasaporte.uid,semilla:p.semillaVisual,tipo:nombre,n:tipo==='semillas'?8:1})
}
const tareas={sonda:'Inspección con sonda',horquilla:'Aireación de raíces',nutrir:'Fertilización',tratar:'Tratamiento'}
const insumos={N:'nitrógeno',P:'fósforo',K:'potasio',micro:'micronutrientes',coco:'fibra de coco',urea:'urea',vermiculita:'vermiculita',pulgon:'pulgón',acaros:'ácaros',oidio:'oídio'}
const podas={podar:'Poda de guía',podarHoja:'Poda de hoja',podarRama:'Poda de rama'}
function cambio(p,q,dia,o,ml){
 const nota=(t,s,v)=>anotar(p,dia,t,s,v)
 for(let i=Math.floor(q.edad)+1;i<=p.edad&&i<=7;i++)nota('etapa',etapa(porClave.get(p.clave),{edad:i}))
 if(q.lugar!==p.lugar)nota('trasplante','Trasplante · '+recipiente(p.lugar))
 if(!q.plaga&&p.plaga)nota('salud','Síntomas en el follaje')
 if(!q.cuarentena&&p.cuarentena)nota('salud','En observación')
 if(!q.tratada&&p.tratada)nota('salud','Tratamiento · '+(insumos[o.producto]||'sanitario'))
 if(q.cuarentena&&!p.cuarentena)nota('salud','Alta sanitaria')
 if((p.cortes||0)>(q.cortes||0))nota('cosecha','Cosecha '+p.cortes)
 if(p.avisoLuz!==q.avisoLuz&&(p.avisoLuz||q.avisoLuz))nota('luz',p.avisoLuz||'Iluminación recuperada')
 if(p.cuidados?.goteo!=null&&p.cuidados.goteo!==q.cuidados?.goteo)nota('riego','Goteo automático')
 if(o.lugar!==q.lugar&&(o.id==null||o.id!==q.id))return
 if(o.tipo==='verterAgua'&&ml>0)nota('riego',o.herramienta==='spray'?'Pulverización':'Riego',ml)
 if(o.tipo==='regar')nota('riego','Riego')
 if(o.tipo==='revisar')nota('salud','Limpieza del follaje')
 if(o.tipo==='enmendar')nota('suelo','Sustrato · '+insumos[o.material])
 if(o.tipo==='huerta'&&o.pedido==='aporcar')nota('suelo','Aporca')
 if(o.tipo==='cuidar'&&o.accion==='aro'&&p.cuidados?.barrera)nota('salud','Aislamiento')
 if(o.tipo==='cuidar'&&tareas[o.accion]&&o.accion!=='tratar')
  nota('cuidados',tareas[o.accion]+(insumos[o.producto]?' · '+insumos[o.producto]:''))
 if(podas[o.tipo]&&o.id===p.id)nota('poda',podas[o.tipo])
 if(o.tipo==='unirRosetas'||o.tipo==='separarRosetas')nota('trasplante',o.tipo==='unirRosetas'?'Rosetas reunidas':'Rosetas separadas')
}
// Se ejecuta en el mismo guardado que el cultivo. Ningún temporizador ni
// lectura de geometría en la escena. Los rechazos nunca dejan anotaciones.
export function registrarCultivo(e,antes,tipo,datos,firma){
 if(!antes)return
 if(tipo==='viajar'){
  if(datos.lugar)for(const p of ejemplares(e.vivero))
   if([antes.vivero.plantas[datos.lugar]?.id,antes.vivero.plantas[datos.lugar]?.acompanante?.id].includes(p.id))anotar(p,e.campana.dia,'viaje','Cambio de sucursal')
  return
 }
 if(!['vivero','dormir','reanudar','local'].includes(tipo))return
 const orden=tipo==='vivero'?datos.orden:tipo==='local'?datos:{}
 const registrarLocal=(local,previa,o)=>{
  const s=local.vivero,v=previa?.vivero
  if(!v||s.revision===v.revision)return
  const ml=o.tipo==='verterAgua'?v.medio?.agua[o.herramienta]-s.medio.agua[o.herramienta]:0
  const movidas=['trasplantar','separarRosetas','unirRosetas'].includes(o.tipo)?new Map(ejemplares(v).map(p=>[p.id,p])):null
  for(const raiz of Object.values(s.plantas)){
   function actualizar(p,q){
    if(!p.pasaporte)registrar(p,local,o,previa,firma)
    if(movidas)q=movidas.get(p.id)
    if(q&&p.id===q.id)cambio(p,q,e.campana.dia,o,ml)
   }
   const q=v.plantas[raiz.lugar]
   actualizar(raiz,q)
   if(raiz.acompanante)actualizar(raiz.acompanante,q?.acompanante)
  }
 }
 registrarLocal(e,antes,orden)
 if(orden.tipo==='tiempo'||tipo==='dormir'||tipo==='reanudar')
  for(const [k,local] of Object.entries(e.red?.reposo||{}))registrarLocal(local,antes.red.reposo[k],{})
}
