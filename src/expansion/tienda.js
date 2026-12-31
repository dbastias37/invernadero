// Las fichas comerciales son datos. El proveedor liquida el pedido una vez.
// Esta entrega solo acredita existencias en la sede, nunca vuelve a cobrar.
import {exigir} from '../logistica/base.js'
import {ficha} from '../logistica/catalogo.js'
import {hitos} from '../campana/red.js'
import {kits,kitDe} from '../riego/motor.js'
import {costoRecarga,equiparCuidados} from '../cuidados/motor.js'
import {recuperar,cotizar,acabados,sombra,medida} from './presupuesto.js'
import {clp} from '../fotones/motor.js'

const repuestos=[
 ['N','Nitrógeno','Follaje nuevo','abono.crecimiento.1000g'],
 ['P','Fósforo','Raíces y botones','abono.floracion.1000g'],
 ['K','Potasio','Flor y fruto','abono.potasio.1000g'],
 ['micro','Micronutrientes','Trazas y vigor','abono.equilibrado.1000g'],
 ['oidio','Oídio','Polvillo blanco','sanidad.fungicida.500ml'],
 ['acaros','Ácaros','Punteado y hebras','sanidad.acaricida.500ml'],
 ['pulgon','Pulgón','Insectos en brotes','sanidad.insecticida.500ml']
]
export function equipos(e={}){
 const m=e.mundo||{},c=m.compras||{},s=e.vivero||{},d=recuperar(m.expansion)
 const fichaObra=cotizar(d,e.hitos||{})
 const lista=[]
 function alta(categoria,id,nombre,precio,detalle,donde,modelo,unico=true,razon=''){
  const motivo=unico&&c[id]?'Ya instalado en esta sucursal':razon
  lista.push({id,nombre,precio,detalle,donde,modelo,categoria,unico,razon:motivo,motivo,bloqueada:!!motivo})
 }
 alta('Equipos','cafetera','Cafetera de filtro',39990,'Café ilimitado · Cuatro tazones por jarra · Incluye un tazón a elección','Rueda · Equipos · Coloca la cafetera sobre un mesón','cafetera')
 alta('Cuidados','salud.carro','Carro de cuidados',64990,'Sonda, horquilla, aro, pileta y siete frascos de 12 usos. Incluye mesa de aislamiento y habilita los rescates vecinales en la agenda.','Mesa de observación, al fondo','mueble.aislamiento')
 const nivel=s.riego?kitDe(s).nivel:0
 for(const kit of kits){
  const {sku,nombre,detalle,precio}=kit
  const motivo=nivel>=kit.nivel?'Ya instalado en esta sucursal':nivel+1<kit.nivel?'Recibe primero el nivel '+(kit.nivel-1):''
  alta('Cuidados',sku,kit.nivel+' · '+nombre,precio,detalle,'Junto a la pileta','mejora.riego',true,motivo)
 }
 for(const [k,nombre,uso,modelo] of repuestos){
  const tiene=c['salud.carro']
  const carga=s.cuidados?.stock?.[k]??12
  alta('Cuidados','salud.recarga.'+k,nombre+' · 12 usos',modelo.startsWith('sanidad.')?6990:costoRecarga,
   uso+(tiene?' · Quedan '+carga+' dosis':' · Requiere carro de cuidados'),'Carro de cuidados',modelo,false,
   !tiene?'Recibe primero el carro de cuidados':carga>0?'Aún quedan '+carga+' dosis':'')
 }
 const maletin='Estuche de luz en el banco de trabajo'
 alta('Iluminación','foco.fotometro','Fotómetro',16990,'Mide dosis diaria, intensidad, oscuridad y consumo de cada lugar.',maletin,'herramienta.lupa')
 for(const [tipo,nombre,detalle] of [
  ['hps','1 · Reflector MH/HPS','100 W · Incluye haluro y sodio intercambiables y reloj de 24 horas'],
  ['regleta','2 · Panel digital','145 W · Selector de etapa y espectro, alarma y visor LED'],
  ['panel','3 · LED adaptativo','180 W · Colores por etapa y ciclos desde Lúmina en el PC'],
  ['pinza','Luz de pinza','24 W · Tres brazos para una maceta en la tienda o invernadero']
 ]){
  const sku='foco.'+tipo
  const costo=clp({equipo:tipo,nivel:'normal',inicio:8,fin:16})
  alta('Iluminación',sku,nombre,ficha(sku).precioCLP,detalle+' · $'+costo+' por día de 8 a 16 h en normal',maletin,'luz.'+tipo,false)
 }
 const p=fichaObra
 if(!p.fin)alta('Obras',p.sku,'Ampliación '+p.numero+' de 4',p.precio,'+'+medida(p.extra)+' m² · '+medida(p.area)+' m² de invernadero y '+medida(p.total)+' m² en total.','Fondo del invernadero','obra.'+p.sku,true,p.faltas.join(' · '))
 for(let i=0;i<d.modulos;i++){
  const n=i+1
  for(const material of acabados.slice(1)){
   const t=d.vidrios[i]
   alta('Obras',material.sku+'.'+n,(material.t===.86?'Vidrio claro':'Restaurar vidrio')+' · '+n,material.precio,
    'Tramo '+n+' · Luz natural del '+Math.round(t*100)+' % al '+Math.round(material.t*100)+' %',
    'Techo del tramo '+n,material.sku,true,t>=material.t?'El tramo ya tiene ese vidrio o uno mejor':'')
  }
  alta('Obras',sombra.sku+'.'+n,'Sombra retráctil · '+n,sombra.precio,
   'Tramo '+n+' · Regula hasta un 40 % de sombra con el tirador de techo.','Tramo '+n+', sobre el pasillo','techo.sombra',true,d.sombras[i]!=null?'La sombra ya está instalada':'')
 }
 return lista
}
export function recibirEquipo(e,sku){
 const mundo=e.campana.mundo
 exigir(mundo?.compras&&e.vivero,'ETAPA','No hay una sede abierta para recibir este pedido.')
 const ficha=equipos({mundo,vivero:e.vivero,hitos:hitos(e)}).find(p=>p.id===sku)
 exigir(ficha&&!ficha.bloqueada,'ETAPA',ficha?.motivo||'La mejora ya no está disponible.')
 const d=recuperar(mundo.expansion)
 const indice=Number(sku.split('.').at(-1))-1
 if(sku.startsWith('ampliacion.'))mundo.expansion=recuperar({...d,modulos:d.modulos+1})
 else if(sku.startsWith('techo.')){
  d.vidrios[indice]=acabados.find(a=>a.sku===sku.slice(0,sku.lastIndexOf('.'))).t
  mundo.expansion=d
 }else if(sku.startsWith('mejora.sombra.')){
  d.sombras[indice]=sombra.maxima;mundo.expansion=d
 }else if(sku.startsWith('salud.'))equiparCuidados(e.vivero,sku)
 mundo.compras[sku]=(mundo.compras[sku]||0)+1
 return ficha.nombre+' · '+ficha.donde
}
