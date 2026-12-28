import {instalada} from '../obras/compostaje.js'
import {exteriores} from '../jardineras/espacio.js'
import {exigir} from '../logistica/base.js'
import {nuevoMedio} from '../huerto/medio.js'
import {porClave} from '../vivero/catalogo.js'
import {capacidad,etapas,idBandeja,maxCajas,maxPila,tipos,tonos} from './catalogo.js'
import {iniciarVida,gramos,mala,rotulo,etiqueta,importe,comestible} from './producto.js'
import {cajas} from '../proveedor/vereda.js'
import {overlap} from '../physics.js'
import {huella,lugarValido} from './espacio.js'

const validar=(ok,texto)=>exigir(ok,'FERIA',texto)
export const lista=()=>({bandejas:[],puestos:{}})
export const bandeja=(f,id)=>f?.bandejas.find(b=>b.id===id)
export const listaPuesto=(f,tipo,n)=>{
 const p=f?.puestos[tipo]
 if(p?.paso!==etapas.length)return
 if(tipo==='baldes')return p.cubos[n]
 return f.bandejas.find(b=>b.puesto===tipo&&b.nivel===n)?.unidades
}
export function entregarFeria(e,id){
 const s=e.vivero,f=s.feria??=lista(),c=e.campana.mundo.compras
 const [grupo,k]=id.split('.')
 if(grupo==='cosechera'){
  validar(Object.hasOwn(tonos,k)&&f.bandejas.length<maxCajas,'No hay espacio para otra bandeja.')
  f.bandejas.push({id:idBandeja(f.bandejas.length),color:k,unidades:[],dentro:true,macetas:0})
 }else{
  validar(Object.hasOwn(tipos,k)&&!f.puestos[k],'El puesto ya fue entregado.')
  const p={tipo:k,x:-1.25,z:k==='baldes'?8.7:.90,a:k==='baldes'?Math.PI:0,paso:-1}
  if(k==='baldes')p.cubos=[[],[],[],[]]
  const otros=Object.values(f.puestos)
  const libre=()=>lugarValido(p,otros)&&!cajas(e.campana).some(b=>overlap(b,huella(p),.22))
  buscar:for(const z of [p.z,8.55,1.05,2.5,7.1])for(const x of [-1.25,-2.68]){
   Object.assign(p,{x,z,a:z>4.8?Math.PI:0})
   if(libre())break buscar
  }
  validar(libre(),'Despeja la zona de entrega de las maderas.')
  f.puestos[k]=p
  ;(s.medio??=nuevoMedio()).martillo=true
 }
 c[id]=(c[id]||0)+1
}
function comprobarCarga(us,u){
 validar(us&&us.length<capacidad,'No queda espacio. La capacidad es de 12 unidades.')
 validar(u&&comestible(u.clave)&&u.gramos>0&&!mala(u),'Separa los descartes y llévalos a la compostera.')
 validar(!us.length||us[0].clave===u.clave,'Usa un recipiente por producto para mantener el precio por kilo.')
}
export function recogerEnBandeja(s,l,id){
 const b=bandeja(s.feria,id)
 validar(b&&!b.macetas,'Vacía las macetas antes de recoger alimentos.')
 validar(l.unidades.length+b.unidades.length<=capacidad,'El lote no cabe. Usa otra bandeja o termínalo en el canasto.')
 for(const u of l.unidades){
  iniciarVida(u,l)
  comprobarCarga(b.unidades,u)
  b.unidades.push(u)
 }
 return etiqueta(l.clave)+' · '+b.unidades.length+'/12 en la bandeja. Llévala a la vereda.'
}
function delCanasto(s){
 const l=s.cosecha[0]
 validar(l?.alimento&&l.apta&&!l.feria?.acordado&&!l.pesado&&!l.cerrado&&l.unidades?.length,'Elige un lote comestible, sano y sin envasar.')
 const u=iniciarVida(l.unidades.shift(),l)
 if(!l.unidades.length)s.cosecha.shift()
 else{
  l.monto=Math.max(1,Math.round(l.monto*gramos(l.unidades)/l.gramos))
  l.gramos=gramos(l.unidades)
  delete l.feria
 }
 return u
}
export function operarFeria(ctx,d){
 const {e}=ctx,s=e.vivero
 // Incluso sin puesto ni bandeja, el canasto tradicional admite descarte.
 if(!s.feria&&d.accion==='compostar'&&d.id==='canasto')s.feria=lista()
 const f=s.feria
 validar(f,'Pide una bandeja o un puesto en Casa&Jardín.')
 const b=bandeja(f,d.id),p=f.puestos[d.puesto],n=d.nivel,bolsa=f.bolsa
 s.revision++
 if(d.accion==='ubicar'){
  validar(p&&p.paso<=0&&![...cajas(e.campana),...exteriores(s)].some(b=>overlap(b,huella({...p,x:d.x,z:d.z,a:d.a}),.22))&&lugarValido({...p,x:d.x,z:d.z,a:d.a},Object.values(f.puestos)),'Deja la entrada y el frente del puesto libres. Elige un sitio en la vereda.')
  Object.assign(p,{x:d.x,z:d.z,a:d.a,paso:0})
  return 'Maderas listas · Toma el martillo y arma los dos caballetes.'
 }
 if(d.accion==='clavar'){
  validar(p&&p.paso===d.paso&&p.paso>=0&&p.paso<etapas.length,'Revisa el montaje.')
  p.paso++
  return etapas[p.paso]||tipos[p.tipo].nombre+' listo · '+(p.cubos?'Llena los baldes con productos sueltos.':'Encaja una bandeja por nivel.')
 }
 if(d.accion==='apoyar'){
  const ids=d.grupo??[d.id]
  validar(b&&Array.isArray(ids)&&ids[0]===b.id&&ids.length<=maxPila&&new Set(ids).size===ids.length,'Revisa las bandejas que llevas.')
  const grupo=ids.map(id=>bandeja(f,id))
  validar(grupo.every((t,i)=>t&&(!i||!t.puesto)),'No se encontró esa bandeja.')
  if(d.apiladas!=null)validar(Number.isInteger(d.apiladas)&&d.apiladas>grupo.length&&d.apiladas<=maxPila,'La pila no admite más bandejas.')
  if(grupo.length>1||d.apiladas)validar(!d.puesto&&grupo.every(t=>!t.macetas),'Separa las bandejas antes de cargar macetas o usar el puesto.')
  if(d.puesto){
   validar(d.puesto==='inclinado'&&p?.paso===etapas.length&&[0,1].includes(n),'Solo el mesón inclinado acepta bandejas.')
   validar(!b.macetas,'Saca los maceteros antes de inclinar la bandeja.')
   validar(!f.bandejas.some(t=>t!==b&&t.puesto===p.tipo&&t.nivel===n),'Ese nivel ya tiene una bandeja.')
  }
  validar(!d.dentro||grupo.every(t=>!t.unidades.length),'La cosecha se pudre adentro. Déjala afuera o prepara una bolsa.')
  for(const t of grupo){
   t.puesto=d.puesto||null;t.nivel=d.puesto?n:null;t.dentro=!d.puesto&&!!d.dentro
  }
  if(d.apiladas)return 'Bandejas apiladas · '+d.apiladas+'/'+maxPila
  if(grupo.length>1)return 'Pila de '+grupo.length+' bandejas apoyada.'
  return d.puesto?'Bandeja encajada · E para embolsar.':'Bandeja apoyada.'
 }
 if(d.accion==='macetas'){
  validar(b&&Number.isInteger(d.n)&&d.n>=0&&d.n<=capacidad&&!b.unidades.length&&!b.puesto,'No mezcles macetas y alimentos.')
  b.macetas=d.n
  return d.n+' macetas en la bandeja.'
 }
 if(d.accion==='trasvasar'){
  const de=d.desde
  validar(de&&(!b?.dentro||de.id&&bandeja(f,de.id)?.dentro),'La fruta de la vereda se guarda afuera. Lleva una bolsa para pesar.')
  const origen=de.id?bandeja(f,de.id)?.unidades:listaPuesto(f,de.puesto,de.nivel)
  const destino=b?b.unidades:listaPuesto(f,d.puesto,n)
  validar(origen&&destino&&origen!==destino&&!b?.macetas,'Elige otra bandeja libre o un balde.')
  const i=origen.findIndex(u=>u.id===de.unidad)
  validar(i>=0,'La unidad ya no está disponible.')
  comprobarCarga(destino,origen[i])
  destino.push(...origen.splice(i,1))
  return etiqueta(destino[0].clave)+' · '+destino.length+'/12'
 }
 if(d.accion==='cargar'){
  validar(b&&!b.macetas,'Esta bandeja lleva maceteros.')
  const u=delCanasto(s)
  comprobarCarga(b.unidades,u)
  b.unidades.push(u)
  return etiqueta(u.clave)+' · '+b.unidades.length+'/12'
 }
 if(d.accion==='volcar'){
  validar((!d.id||b)&&p?.tipo==='baldes'&&p.paso===etapas.length&&p.cubos[n],'Apunta a un balde montado.')
  const u=b?b.unidades.find(v=>!mala(v)):delCanasto(s)
  comprobarCarga(p.cubos[n],u)
  if(b)b.unidades.splice(b.unidades.indexOf(u),1)
  p.cubos[n].push(u)
  return etiqueta(u.clave)+' · '+p.cubos[n].length+'/12 en el balde.'
 }
 if(d.accion==='compostar'){
  const equipo=instalada(e.campana.mundo.compras)
  validar(equipo,'Pide la compostera en Equipos.')
  const l=d.id==='canasto'?s.cosecha[0]:d.id==='bolsa'?bolsa:b
  const us=l?.unidades,malas=us?.filter(mala)
  validar(malas?.length,'Solo se separan los productos podridos.')
  l.unidades=us.filter(u=>!mala(u))
  if(d.id==='canasto'){
   if(!l.unidades.length)s.cosecha.shift()
   else{
    l.apta=true;l.monto=Math.max(1,Math.round(l.monto*gramos(l.unidades)/l.gramos))
    l.gramos=gramos(l.unidades);delete l.pesado;delete l.cerrado;delete l.feria
   }
  }
  if(d.id==='bolsa'){
   delete l.peso;delete l.total
   if(!l.unidades.length)delete f.bolsa
  }
  s.restosOrganicos=(s.restosOrganicos||0)+1
  return 'Al compost · '+malas.length+' unidades. '+(equipo.automatica?'Carga los restos para iniciar el ciclo.':'Gira la manivela después de cargar la mezcla.')
 }
 if(d.accion==='separar'){
  const us=listaPuesto(f,d.puesto,n)
  validar(!bolsa&&us?.some(mala),'Deja libre la bolsa para separar los descartes.')
  f.bolsa={puesto:d.puesto,nivel:n,unidades:us.filter(mala)}
  for(let i=us.length-1;i>=0;i--)if(mala(us[i]))us.splice(i,1)
  return 'Lleva los descartes a la compostera del fondo.'
 }
 if(d.accion==='embolsar'||d.accion==='devolver'){
  const us=listaPuesto(f,d.puesto,n)
  validar(us,'Apunta al producto en exhibición.')
  validar(!f.bandejas.some(b=>b.unidades===us&&b.macetas),'Retira las macetas antes de llenar la bandeja.')
  const a=bolsa||{puesto:d.puesto,nivel:n,unidades:[]}
  validar(!a.unidades.some(mala),'Lleva primero los descartes a la compostera.')
  if(d.accion==='embolsar'){
   validar(!us.some(mala),'Retira los productos podridos antes de embolsar.')
   const u=us[0]
   comprobarCarga(a.unidades,u)
   a.unidades.push(us.shift())
   a.puesto=d.puesto;a.nivel=n
  }else{
   const u=a.unidades.at(-1)
   comprobarCarga(us,u)
   us.unshift(a.unidades.pop())
  }
  delete a.total;delete a.peso
  if(!a.unidades.length){delete f.bolsa;return 'Devolviste el producto. Bolsa vacía.'}
  f.bolsa=a
  return etiqueta(a.unidades[0].clave)+' · '+a.unidades.length+' en la bolsa · Pesa en el mostrador.'
 }
 if(d.accion==='pesar'){
  validar(s.preparacion?.balanza&&s.preparacion?.lavable,'Monta el módulo lavable y la balanza interior.')
  validar(bolsa?.unidades.length&&!bolsa.unidades.some(mala),'Bolsa no apta. Lleva al compost lo que esté podrido.')
  bolsa.peso=gramos(bolsa.unidades);bolsa.total=importe(bolsa.unidades)
  return 'Peso neto · '+rotulo(bolsa.unidades)
 }
 validar(false,'Elige una tarea de la feria.')
}

export function validarFeria(s){
 const f=s.feria
 if(!f)return
 validar(f.puestos&&Array.isArray(f.bandejas)&&f.bandejas.length<=maxCajas,'Feria incompleta.')
 const ids=new Set(),niveles=new Set()
 function revisar(lista){
  validar(Array.isArray(lista)&&lista.length<=capacidad,'Envase inválido.')
  for(const u of lista){
   validar(u&&typeof u.id==='string'&&!ids.has(u.id)&&porClave.has(u.clave)&&comestible(u.clave)&&u.clave===lista[0].clave&&
    Number.isSafeInteger(u.gramos)&&u.gramos>0&&u.gramos<=50000&&u.vida>=0&&u.vida<=1&&Number.isFinite(u.duracion)&&u.duracion>0,'Producto inválido.')
   ids.add(u.id)
  }
 }
 for(const [k,p] of Object.entries(f.puestos)){
  validar(k===p.tipo&&Object.hasOwn(tipos,k)&&[p.x,p.z,p.a].every(Number.isFinite)&&Number.isInteger(p.paso)&&p.paso>=-1&&p.paso<=etapas.length,'Puesto inválido.')
  if(k==='baldes'){validar(p.cubos?.length===4,'Revisa los baldes.');p.cubos.forEach(revisar)}
 }
 for(const [i,b] of f.bandejas.entries()){
  validar(b.id===idBandeja(i)&&Object.hasOwn(tonos,b.color)&&Number.isInteger(b.macetas)&&b.macetas>=0&&b.macetas<=capacidad&&(!b.macetas||!b.unidades.length&&!b.puesto),'Bandeja inválida.')
  if(b.puesto){
   validar(b.puesto==='inclinado'&&f.puestos.inclinado?.paso===etapas.length&&[0,1].includes(b.nivel)&&!niveles.has(b.nivel)&&!b.dentro,'Nivel inválido.')
   niveles.add(b.nivel)
  }
  revisar(b.unidades)
 }
 if(f.bolsa){
  validar(f.puestos[f.bolsa.puesto]?.paso===etapas.length&&f.bolsa.unidades?.length,'Bolsa inválida.')
  revisar(f.bolsa.unidades)
 }
}
