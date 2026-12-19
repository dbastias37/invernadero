// La lógica del vivero no depende de Three, del DOM ni del reloj del navegador.
import {catalogo,porClave,codigo,coste,venta,peso} from './catalogo.js'
import casos from '../../prompts/casos.json' with {type:'json'}
export const nueva=()=>({version:1,revision:0,serie:0,segundos:0,saldo:casos.saldoInicialCLP,sustrato:10000,lotes:{},plantas:{},cosecha:[],ventas:[],regalo:false,muestras:false,vendidas:{},ingresosPlantas:0})
export const celda=s=>s.startsWith('celda-')
export const volumen=(e,lugar)=>e.aerea?0:celda(lugar)?100:1000
export function aptaVenta(p){
 const e=porClave.get(p?.clave)
 return !!e&&!celda(p.lugar)&&p.edad>=5&&!p.plaga&&p.agua>=e.humedad[0]&&p.agua<=e.humedad[1]
}
const precioValido=n=>Number.isInteger(n)&&n>=1&&n<=999999
const muestras=[['negra','O021'],['cacao-1','O002'],['marron-1','O001']]
function crearEjemplar(s,lugar,clave,variante){
 const id=++s.serie
 return s.plantas[lugar]={id,lugar,clave,variante,edad:0,agua:0,plaga:false,revisada:false,semillaVisual:74129+id*131}
}
function retirarEtiqueta(p){delete p.precio;delete p.angulo}
function sumarVenta(s,clave,monto){
 s.vendidas[clave]=(s.vendidas[clave]||0)+1
 s.ingresosPlantas+=monto
}
// Las partidas anteriores solo conservan los últimos 40 recibos. En ellos
// las plantas vivas llevan el nombre de la especie y las cosechas el producto.
export function prepararVentas(s){
 s.muestras??=false
 if(s.vendidas==null||s.ingresosPlantas==null){
  const resumen={vendidas:{},ingresosPlantas:0}
  for(const r of s.ventas){
   if(r.tipo==='planta'||(!r.tipo&&r.nombre===porClave.get(r.clave)?.nombre))sumarVenta(resumen,r.clave,r.monto)
  }
  s.vendidas??=resumen.vendidas
  s.ingresosPlantas??=resumen.ingresosPlantas
 }
 return s
}
export function estado(p){
 const e=porClave.get(p.clave),[min,max]=e.humedad
 if(celda(p.lugar)&&p.edad>=3)return 'Trasplantar'
 if(p.agua<min)return e.aerea?'Pulverizar':'Falta agua'
 if(p.agua>max)return 'Dejar drenar'
 if(p.plaga)return 'Revisar hojas'
 return p.edad>=7?'Lista':'En crecimiento'
}
export function adelantar(s,seg){
 if(!Number.isFinite(seg)||seg<=0||seg>3600)return
 s.segundos+=seg
 for(const p of Object.values(s.plantas)){
  const e=porClave.get(p.clave),[min,max]=e.humedad
  const dur=e.segundos/5
  const secado=(max-min)*.55/(dur*2.9)
  const extra=Math.max(0,p.agua-max),demora=Math.min(seg,extra*.75)
  p.agua=Math.max(0,p.agua-demora/.75)
  const activos=Math.max(0,Math.min(seg-demora,(p.agua-min)/secado))
  p.agua=Math.max(0,p.agua-(seg-demora)*secado)
  const limit=celda(p.lugar)?3:7
  const paso=activos*(p.plaga?.32:1)
  let resta=paso
  while(resta>1e-7&&p.edad<limit){
   const i=Math.floor(p.edad),tiempo=e.fasesSeg?.[i]||dur
   const falta=(i+1-p.edad)*tiempo
   if(resta+1e-7>=falta){p.edad=i+1;resta-=falta}
   else{p.edad+=resta/tiempo;break}
  }
  if(!p.revisada&&!p.plaga&&p.edad>=3.5&&(p.semillaVisual%5===0||p.agua<min*.34))p.plaga=true
  
 }
}
export function operar(original,orden,lugares){
 const s=prepararVentas(structuredClone(original))
 const {tipo,clave,variante=0,lugar,destino,id}=orden
 const e=porClave.get(clave),key=codigo(clave,variante),p=s.plantas[lugar],f=p&&porClave.get(p.clave)
 const rechazar=mensaje=>({ok:false,mensaje,s:original})
 const libre=k=>lugares.includes(k)&&!s.plantas[k]
 const sumar=(k,n)=>s.lotes[k]=(s.lotes[k]||0)+n
 const cobrar=(p,nombre,monto,tipo,cliente)=>{
  s.saldo+=monto
  if(tipo==='planta')sumarVenta(s,p.clave,monto)
  const recibo={id:p.id,clave:p.clave,variante:p.variante,nombre,monto,seg:s.segundos,tipo}
  if(cliente)recibo.cliente=cliente
  s.ventas.unshift(recibo)
  s.ventas.length=Math.min(s.ventas.length,40)
  return nombre+' vendido por '+peso(monto)+'.'
 }
 let mensaje=''
 if(tipo==='comprar'||tipo==='plantar'){
  if(!e||!Number.isInteger(variante)||!e.formas[variante])return rechazar('Elige una variedad.')
 }
 if(['regar','revisar','trasplantar','vender','cosechar','etiquetar','cobrarLocal'].includes(tipo)&&(!p||p.id!==id||p.lugar!==lugar))return rechazar('El ejemplar cambió de lugar.')
 switch(tipo){
 case 'muestras':{
  if(s.muestras)return rechazar('Ya recibiste las plantas de muestra.')
  const nombres=[]
  for(const [sitio,clave] of muestras){
   if(!libre(sitio))continue
   const ficha=porClave.get(clave),m=crearEjemplar(s,sitio,clave,0)
   m.edad=7;m.agua=ficha.humedad[1]-3;m.revisada=true
   nombres.push(ficha.nombre)
  }
  if(!nombres.length)return rechazar('Libera una de las macetas de muestra para recibir las plantas.')
  s.muestras=true;mensaje='Recibiste '+nombres.join(', ')+'. Ya puedes poner precio.';break
 }
 case 'regalo':
  if(s.regalo)return rechazar('Ya recibiste los sobres de Cata.')
  for(const f of catalogo.slice(0,6))sumar(codigo(f.clave,0),f.unidades)
  s.regalo=true;mensaje='Cata te dejó seis sobres. Están en Existencias.';break
 case 'comprar':{
  const precio=coste(e,variante)
  if(s.saldo<precio)return rechazar('Saldo insuficiente.')
  s.saldo-=precio;sumar(key,e.unidades)
  mensaje=e.nombre+' en existencias. Se descontaron '+peso(precio)+'.';break
 }
 case 'sustrato':
  if(s.saldo<3490)return rechazar('Saldo insuficiente.')
  s.saldo-=3490;s.sustrato+=10000;mensaje='Se recibieron 10 L de sustrato.';break
 case 'plantar':{
  if(!(s.lotes[key]>0))return rechazar('Compra material para esta variedad.')
  if(!libre(lugar)||celda(lugar)&&!e.sobre)return rechazar('Elige un lugar disponible.')
  const ml=volumen(e,lugar)
  if(s.sustrato<ml)return rechazar('Hace falta más sustrato.')
  s.sustrato-=ml
  if(!--s.lotes[key])delete s.lotes[key]
  crearEjemplar(s,lugar,clave,variante)
  mensaje=e.nombre+' en su lugar. '+(e.aerea?'Pulveriza':'Riega')+' para iniciar el crecimiento.';break
 }
 case 'regar':{
  const [min,max]=f.humedad
  if(p.agua>=(min+max)/2)return rechazar('Aún tiene humedad suficiente.')
  p.agua=max-3;mensaje=f.aerea?'Hojas pulverizadas.':'Riego completado.';break
 }
 case 'revisar':
  if(!p.plaga)return rechazar('El follaje está sano.')
  p.plaga=false;p.revisada=true;mensaje='Hojas revisadas y limpias. Vuelve a crecer a ritmo normal.';break
 case 'trasplantar':{
  if(!libre(destino)||celda(destino)||p.edad<2)return rechazar('Elige una maceta libre cuando haya brote.')
  const ml=volumen(f,destino)-volumen(f,lugar)
  if(s.sustrato<ml)return rechazar('Falta sustrato para el trasplante.')
  s.sustrato-=ml;delete s.plantas[lugar];p.lugar=destino;s.plantas[destino]=p
  retirarEtiqueta(p)
  mensaje='Trasplante completado. Se mantuvieron el cepellón y la humedad.';break
 }
 case 'etiquetar':{
  const {precio,angulo=p.angulo??0}=orden
  if(precio===null){
   retirarEtiqueta(p);mensaje='Etiqueta retirada. La planta queda fuera de venta.';break
  }
  if(!aptaVenta(p))return rechazar('Usa una maceta con una planta sana, hidratada y lista para vender.')
  if(!precioValido(precio))return rechazar('Escribe un precio entero entre $1 y $999.999.')
  if(!Number.isFinite(angulo))return rechazar('Vuelve a orientar la etiqueta.')
  p.precio=precio;p.angulo=angulo
  mensaje=f.nombre+' en venta a '+peso(precio)+'.';break
 }
 case 'cobrarLocal':{
  if(!precioValido(p.precio)||orden.precio!==p.precio)return rechazar('El precio de la etiqueta cambió.')
  if(!aptaVenta(p))return rechazar('La planta necesita cuidados antes de venderla.')
  delete s.plantas[lugar]
  mensaje=cobrar(p,f.nombre,p.precio,'planta',orden.cliente);break
 }
 case 'vender':case 'cosechar':{
  if(tipo==='vender'&&p.precio!=null)return rechazar('Esta planta tiene precio. Espera a que un cliente la elija o retira la etiqueta.')
  if(p.edad<(tipo==='vender'?5:7)||p.plaga||p.agua<f.humedad[0])return rechazar('Revisa la madurez, el agua y el follaje.')
  delete s.plantas[lugar]
  if(tipo==='vender')mensaje=cobrar(p,f.nombre,venta(f,p.variante),'planta')
  else{
   s.cosecha.push({id:p.id,clave:p.clave,variante:p.variante,semillaVisual:p.semillaVisual,nombre:f.producto,monto:Math.round(venta(f,p.variante)*1.28/10)*10})
   mensaje=f.producto+' en Caja. Se terminó el ciclo y quedó libre la maceta.'
  }
  break
 }
 case 'cobrar':{
  const i=s.cosecha.findIndex(x=>x.id===id)
  if(i<0)return rechazar('Esta cosecha ya salió de caja.')
  const [item]=s.cosecha.splice(i,1)
  mensaje=cobrar(item,item.nombre,item.monto,'cosecha');break
 }
 case 'avanzar':
  adelantar(s,60);mensaje='Pasó un minuto de cultivo en todos los recipientes.';break
 default:return rechazar('Acción no disponible.')
 }
 s.revision++
 return {ok:true,s,mensaje}
}
