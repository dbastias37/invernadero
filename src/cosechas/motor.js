import {propagacion} from '../amigos/pasaporte.js'
import {tierraRestante} from '../jardineras/sustrato.js'
import {esperaFruto} from '../jardineras/guias.js'
import {desmarcar,reservada} from '../jardineras/motor.js'
import {unidad as unidadJardin} from '../jardineras/catalogo.js'
import {recogerEnBandeja} from '../feria/motor.js'
import {iniciarVida,comestible,pesoUnitario} from '../feria/producto.js'
// Una planta de producción conserva sus órganos hasta el último gesto.
// El lote terminado y la planta viva tienen identificadores distintos.
import {capacidad} from '../huerto/medio.js'
import {medioDe} from '../cuidados/motor.js'
import {especies,azar} from '../cultivo/especies.js'
import {porClave,venta,peso} from '../vivero/catalogo.js'
import {exigir} from '../logistica/base.js'
import {libres} from './tienda.js'

const inicial={F001:1490,F019:4490,F030:2490}
const sector=k=>k?.startsWith('sector-')
const profundo=k=>sector(k)||k?.startsWith('patio')
export const restringida=p=>!!(p.cuarentena||p.tratada||p.plaga||p.muerta)
export {precios} from './tienda.js'
export function limiteCosecha(p){
 if(p.clave==='F019'&&!p.aporcada&&!p.lugar.startsWith('patio'))return 5
 if(p.clave==='F030'&&!profundo(p.lugar))return 5
 return 7
}
export function faseCosecha(p,i){
 if(i<5)return 0
 const receta=especies[porClave.get(p.clave)?.id]
 const duracion=receta?receta.esperas.cosechar-receta.esperas.vender:0
 if(p.cortes)return (receta?.ciclo||360)/2
 if(p.clave==='F019')return i===5?420:300
 if(p.clave==='F030')return i===5?300:240
 if(p.clave==='O001')return 180
 if(p.clave==='O021')return i===5?180:300
 if(p.clave==='X001')return i===5?300:420
 return duracion/2
}
export function tipoDe(p){
 const f=porClave.get(p.clave)
 if(p.clave==='F019')return 'papas'
 if(p.clave==='F030')return 'tomate'
 if(p.clave==='O021')return 'espigas'
 if(p.clave==='O002')return 'semillas'
 if(/esqueje|ápice|punta de rama|tallo terminal|segmento de guía/i.test(f.producto))return 'esqueje'
 if(/^X/.test(p.clave)&&/flor/i.test(f.producto))return 'flor'
 if(/^X/.test(p.clave)&&/copao|fruto|baya|tuna|pitahaya/i.test(f.producto))return 'frutos'
 if(/^X/.test(p.clave)||/esqueje|hijuelo|roseta|estolón|plántula/i.test(f.producto))return 'hijuelo'
 if(/^O/.test(p.clave))return /hoja|fronda|rama|tallo/i.test(f.producto)?'esqueje':'flor'
 if(/raíz|bulbo|tubérculo|cormelo|rizoma|cabeza|cogollo|fuste/i.test(f.producto))return 'raiz'
 if(/hoja|ramita|brote|penca|macollo|turión/i.test(f.producto))return 'hojas'
 return 'frutos'
}

const protocolo={
 semillas:[['abajo','Inclina la cabezuela'],['lateral','Frota y recoge las semillas']],
 papas:[['lateral','Con la pala, afloja un costado'],['abajo','Con la pala, aparta la tierra'],['arriba','Levanta cada papa con los dedos']],
 raiz:[['lateral','Con la pala, suelta la tierra'],['arriba','Con la mano, tira de la base']],
 tomate:[['lateral','Gira un tomate maduro'],['abajo','Despréndelo del racimo']],
 hojas:[['lateral','Corta las hojas exteriores'],['arriba','Levanta el manojo y conserva el centro']],
 frutos:[['lateral','Gira el fruto por el pedúnculo'],['abajo','Despréndelo sin romper la rama']],
 flor:[['abajo','Sujeta el tallo bajo la flor'],['lateral','Corta y junta las flores']],
 espigas:[['arriba','Reúne las espigas'],['lateral','Corta por encima de las hojas']],
 hijuelo:[['lateral','Separa el hijuelo de la base'],['arriba','Levanta la roseta con sus raíces']],
 esqueje:[['lateral','Corta bajo el nudo'],['arriba','Extrae el esqueje para enraizar']]
}
export function instruccion(p){
 const tipo=tipoDe(p),trabajo=p.recogida,i=trabajo?.paso||0
 const [eje,texto]=protocolo[tipo][i]
 const pala=tipo==='papas'&&i<2||tipo==='raiz'&&!i
 return {tipo,eje,texto,pala,paso:i,tomados:trabajo?.unidades.filter(u=>u.extraida).length||0}
}
export function piezas(p){
 const tipo=tipoDe(p),n=tipo==='papas'||tipo==='tomate'?3:1
 const base=pesoUnitario(p.clave)
 const lote='corte-'+p.id+'-'+((p.cortes||0)+1)
 return Array.from({length:n},(_,i)=>{
  const id=lote+'-'+i,a=Math.PI*2*i/n+.37
  return {id,organo:tipo==='tomate'?'fruto'+i:null,x:Math.cos(a)*.097,z:Math.sin(a)*.097,gramos:Math.round(base*(.76+.49*azar(id+p.semillaVisual))),extraida:false}
 })
}
export function aptitud(p){
 if(restringida(p))return 'Aísla, trata y espera el alta antes de cosechar.'
 if(p.agua<porClave.get(p.clave).humedad[0])return 'Rehidrata el cultivo antes de cosechar.'
 if(p.agua>porClave.get(p.clave).humedad[1])return 'Deja drenar la mezcla.'
 return ''
}
function recoger(s,p,bandeja){
 desmarcar(s,unidadJardin(s,p.lugar))
 const f=porClave.get(p.clave),tipo=tipoDe(p)
 const recolectado=p.recogida.unidades
 const id='corte-'+p.id+'-'+((p.cortes||0)+1)
 const propaga=['hijuelo','esqueje','semillas'].includes(tipo)
 const nombre=tipo==='papas'?'Papas':tipo==='tomate'?'Tomates cherry':f.producto+' · '+f.nombre
 const monto=inicial[p.clave]||Math.max(390,Math.round(venta(f,p.variante)*.54/10)*10)
 const lote={id,origen:p.id,lugar:p.lugar,clave:p.clave,variante:p.variante,nombre,semillaVisual:p.semillaVisual,
  tipo,unidades:recolectado,gramos:recolectado.reduce((a,u)=>a+u.gramos,0),seg:s.segundos,
  alimento:comestible(p.clave),monto,apta:true,calidad:Math.round(p.calidad??100)}
 p.cortes=(p.cortes||0)+1
 s.cosechado=true
 // Los restos de tallos y raíces van al compost, nunca las piezas vendibles.
 s.restosOrganicos=(s.restosOrganicos||0)+1
 s.historialCosecha??=[]
 s.historialCosecha.unshift({id,origen:p.id,clave:p.clave,tipo,seg:s.segundos,gramos:lote.gramos,apta:lote.apta})
 s.historialCosecha.length=Math.min(s.historialCosecha.length,48)
 const final=['papas','raiz','semillas'].includes(tipo)
 if(final){
  if(s.medio){
   const ml=capacidad(p.lugar)
   const suelo=s.medio.suelos[p.lugar]=tierraRestante(p.lugar,p.agua,ml-Math.min(350,Math.round(ml*.15)))
   if(p.cuidados)suelo.fertilidad=medioDe(p.cuidados)
  }
  delete s.plantas[p.lugar]
 }else{
  p.edad=5
  if(p.cuidados)p.cuidados.edad=5
  delete p.precio;delete p.angulo;delete p.recogida
 }
 if(propaga){
  propagacion(s,p,tipo)
  // Material real de propagación. Va a la bandeja de papel de la repisa.
  const codigo=p.clave+'-'+p.variante
  s.lotes[codigo]=(s.lotes[codigo]||0)+(tipo==='semillas'?8:1)
  if(tipo==='semillas')return 'Guardaste ocho semillas en la repisa de sobres. Fin del ciclo.'
  return f.nombre+' · '+(tipo==='hijuelo'?'Hijuelo':'Esqueje')+' en la repisa de sobres. La madre sigue en su sitio.'
 }
 if(lote.alimento){
  for(const u of recolectado)iniciarVida(u,lote)
  if(bandeja)return recogerEnBandeja(s,lote,bandeja)
 }
 s.cosecha.push(lote)
 return nombre+' · '+lote.gramos+' g en el canasto junto al mesón. '+(final?'Fin del ciclo.':'La planta volverá a producir.')
}
export function trabajarCosecha(ctx,d){
 const {e}=ctx,a=e.campana,s=e.vivero
 const t=s.preparacion??={}
 const p=s.plantas[d.lugar]
 const validar=(ok,msg)=>exigir(ok,'VIVERO',msg)
 s.revision++
 if(d.pedido==='lavable'||d.pedido==='balanza'){
  const k=d.pedido
  validar(a.ventas>0,'Haz tu primera venta de planta viva para habilitar el módulo.')
  validar(!t[k]&&(k==='lavable'||t.lavable),'Revisa las conexiones del módulo.')
  validar(a.mundo?.compras?.[k]>0,'Recibe el envío de Casa&Jardín antes de montar el equipo.')
  t[k]=true
  return k==='lavable'?'Módulo lavable conectado. Monta ahora la balanza.':'Balanza calibrada. Trae el canasto de cosecha.'
 }
 if(d.pedido==='limpiar'||d.pedido==='pesar'||d.pedido==='cerrar'){
  const lote=s.cosecha[0]
  validar(lote&&lote.id===d.id&&lote.apta===true&&lote.alimento&&lote.gramos>0,'Revisa el lote y su aptitud.')
  validar(a.ventas>0&&t.lavable&&t.balanza,'Monta el módulo y la balanza junto a la caja.')
  if(d.pedido==='limpiar'){
   validar(!lote.limpio,'El lote ya está preparado.')
   lote.limpio=true
   return 'Lote preparado. Acércalo al plato de la balanza.'
  }
  if(d.pedido==='pesar'){
   validar(lote.limpio&&!lote.pesado,'Prepara el lote antes de pesarlo.')
   lote.pesado=lote.gramos
   return 'Peso neto · '+lote.pesado+' g. Cierra la cinta del paquete.'
  }
  validar(lote.pesado&&!lote.cerrado,'Debes pesar el lote primero.')
  lote.cerrado=true
  return 'Listo para caja · '+lote.nombre+' · '+peso(lote.monto)
 }
 validar(p&&p.id===d.id&&!reservada(unidadJardin(s,p.lugar),a.mercado?.acuerdo?.lote)&&!a.mercado?.acuerdo?.lote.some(x=>x.id===p.id),'La planta cambió o está reservada.')
 validar(!p.acompanante,'Separa las rosetas con la pala antes de cosechar.')
 validar(!restringida(p),'Cultivo en observación.')
 if(d.pedido==='collar'){
  validar(p.clave==='F019'&&sector(p.lugar)&&!p.collar&&p.edad>=4,'El collar necesita una papa establecida en un sector.')
  validar(libres(e)>0,'Compra el collar adicional en Casa&Jardín o libera uno instalado.')
  p.collar=true
  return 'Collar de aporca instalado. Añade 24 L con el saco.'
 }
 if(d.pedido==='desmontar'){
  validar(p.clave==='F019'&&p.collar&&!p.recogida,'Revisa el collar del cajón.')
  validar(!p.aporcada||p.edad<=5,'Ya se formaron los tubérculos. Usa la pala cuando maduren.')
  if(p.aporcada){
   const a=p.baseAporca??24000
   s.medio.mezcla+=a
   s.sustrato+=24000-a
  }
  delete p.aporcada;delete p.collar;delete p.baseAporca
  return 'Collar guardado. Usa la pala para llevar el plantín a una maceta.'
 }
 if(d.pedido==='aporcar'){
  validar(p.clave==='F019'&&sector(p.lugar)&&p.collar&&!p.aporcada,'Falta el collar de aporca.')
  validar(s.medio?.apertura,'Abre primero la costura del saco.')
  const disponible=s.medio?.mezcla||0
  const c=a.mundo?.compras||{}
  const reservado=c.discos&&!c.tierra?10000:0
  validar(c.tierra||disponible+Math.max(0,s.sustrato-reservado)>=24000,'La aporca requiere 24 L. Repón mezcla en el notebook.')
  const usado=Math.min(24000,disponible)
  if(usado)s.medio.mezcla-=usado
  if(!c.tierra)s.sustrato-=24000-usado
  p.baseAporca=usado
  p.aporcada=true
  return 'Aporca lista · 24 L. Protegiste los tubérculos de la luz.'
 }
 validar(d.pedido==='recoger'&&p.edad>=7&&limiteCosecha(p)===7,'El cultivo aún no está listo para cosecha.')
 validar(!esperaFruto(s,p),'Espera a que la guía produzca nuevos frutos.')
 const impedimento=aptitud(p)
 validar(!impedimento,impedimento)
 const {paso,tipo,pala,tomados}=instruccion(p)
 validar(d.paso===paso&&d.pala===pala&&d.tomados===tomados,'El órgano o la herramienta ya cambió.')
 const r=p.recogida??={paso:0,unidades:piezas(p)}
 if(paso<protocolo[tipo].length-1){
  if(tipo==='tomate'){
   const u=r.unidades.find(x=>!x.extraida&&(!d.unidad||d.unidad===x.id))
   validar(!!u,'Ese tomate ya se retiró.')
   r.enCurso=u.id
  }
  r.paso++
  return tipo==='papas'&&r.paso===2?'Q devuelve la pala. Apunta a cada papa y tira hacia arriba.':instruccion(p).texto
 }
 if(r.enCurso&&d.unidad)validar(d.unidad===r.enCurso,'Termina de soltar el mismo tomate.')
 const elegida=r.enCurso||d.unidad
 const unidad=r.unidades.find(u=>!u.extraida&&(!elegida||u.id===elegida))
 validar(!!unidad,'Esa pieza ya se retiró.')
 unidad.extraida=true
 if(r.unidades.some(u=>!u.extraida)){
  if(tipo==='tomate'){r.paso=0;delete r.enCurso}
  return unidad.gramos+' g · '+(tomados+1)+' de '+r.unidades.length+' piezas'
 }
 return recoger(s,p,d.bandeja)
}
