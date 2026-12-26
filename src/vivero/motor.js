import {tierraRestante} from '../jardineras/sustrato.js'
import {factorRaiz,unidad,jardin,raizComun} from '../jardineras/catalogo.js'
import {desmarcar,composicion,validar as validarJardin,retirar} from '../jardineras/motor.js'
import {avanzarGuia,guiar} from '../jardineras/guias.js'
import {avanzarPoda} from '../poda/formacion.js'
import {incluyeEspecie} from '../demo/catalogo.js'
import {avanzarGuias,ritmoCultivo} from '../aereas/ramas.js'
import {validar,retirarVenta} from '../aereas/motor.js'
import {componer,humedad,nombrePareja} from '../bancales/rosetas.js'
// La lógica del vivero no depende de Three, del DOM ni del reloj del navegador.
import {faseCosecha,limiteCosecha} from '../cosechas/motor.js'
import {enmendar,cambioSuelo} from '../cuidados/motor.js'
import {trabajar,sector} from '../huerto/medio.js'
import {catalogo,porClave,codigo,coste,venta,peso,comercial} from './catalogo.js'
import casos from '../../prompts/casos.json' with {type:'json'}
export const nueva=()=>({version:1,revision:0,serie:0,segundos:0,saldo:casos.saldoInicialCLP,sustrato:10000,lotes:{},plantas:{},cosecha:[],ventas:[],regalo:false})
export const celda=s=>s.startsWith('celda-')
export const volumen=(e,lugar)=>e.aerea?0:celda(lugar)?100:1000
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
  // El suelo de una mata levantada ya no absorbe agua de los tubérculos.
  if(p.clave==='F019'&&p.recogida?.paso===2)continue
  const e=porClave.get(p.clave),[min,max]=humedad(p)
  const dur=e.segundos/5
  const dificultad=p.manual?1+.2*(comercial(e).dificultad-1):1
  const secado=(p.cuidados?.vermiculita?.8:1)*(max-min)*.55*dificultad/(p.manual?Math.max(celda(p.lugar)?900:3000,dur*3):dur*2.9)
  const extra=Math.max(0,p.agua-max),demora=Math.min(seg,extra*.75)
  p.agua=Math.max(0,p.agua-demora/.75)
  const activos=Math.max(0,Math.min(seg-demora,(p.agua-min)/secado))
  p.agua=Math.max(0,p.agua-(seg-demora)*secado)
  const paso=activos*factorRaiz(s,p.lugar)*(p.plaga?.32:1)*(p.manual?Math.min(p.factorLuz??1,p.factorCuidados??1):1)
  for(const planta of p.acompanante?[p,p.acompanante]:[p]){
   // Una raíz por ejemplar. El agua, luz y limitaciones del cuenco son comunes.
   const especie=porClave.get(planta.clave),duracion=especie.segundos/5
   const limit=celda(planta.lugar)?3:planta.manual?limiteCosecha(planta):7
   planta.agua=p.agua
   const vigor=avanzarPoda(planta,paso)
   avanzarGuias(planta,vigor,duracion)
   avanzarGuia(s,planta,vigor,duracion)
   let resta=vigor*ritmoCultivo(planta)
   while(resta>1e-7&&planta.edad<limit){
    const i=Math.floor(planta.edad),tiempo=planta.manual&&i>=5?faseCosecha(planta,i)||duracion:especie.fasesSeg?.[i]||duracion
    const falta=(i+1-planta.edad)*tiempo
    if(resta+1e-7>=falta){planta.edad=i+1;resta-=falta}
    else{planta.edad+=resta/tiempo;break}
   }
  }
  // La primera semilla visual siempre era múltiplo de cinco. En campaña las
  // plagas responden al estrés o al contagio, nunca a la forma de las hojas.
  if(!p.revisada&&!p.plaga&&p.edad>=(p.manual?4:3.5)&&(!p.manual&&p.semillaVisual%5===0||p.agua<min*.34))p.plaga=true
  
 }
}
export function operar(original,orden,lugares){
 const s=structuredClone(original)
 const {tipo,clave,variante=0,lugar,destino,id}=orden
 const e=porClave.get(clave),key=codigo(clave,variante),p=s.plantas[lugar],f=p&&porClave.get(p.clave)
 const rechazar=mensaje=>({ok:false,mensaje,s:original})
 const libre=k=>lugares.includes(k)&&!s.plantas[k]
 const sumar=(k,n)=>s.lotes[k]=(s.lotes[k]||0)+n
 const cobrar=(p,nombre,monto)=>{
  s.saldo+=monto
  s.ventas.unshift({id:p.id,clave:p.clave,variante:p.variante,nombre,monto,seg:s.segundos})
  s.ventas.length=Math.min(s.ventas.length,40)
  return nombre+' vendido por '+peso(monto)+'.'
 }
 let mensaje=''
 if(tipo==='comprar'||tipo==='plantar'){
  if(!e||!Number.isInteger(variante)||!e.formas[variante])return rechazar('Elige una variedad.')
 }
 if(tipo==='unirRosetas'||tipo==='separarRosetas'){
  const r=componer(s,orden,lugares)
  if(r.error)return rechazar(r.error)
  s.revision++
  return {ok:true,s,mensaje:r.mensaje}
 }
 if(p?.acompanante&&['trasplantar','cosechar'].includes(tipo))return rechazar('Separa las dos rosetas con la pala.')
 if(p?.cuarentena&&['vender','cosechar','revisar','trasplantar'].includes(tipo))return rechazar('Completa el aislamiento y los dos controles en Cuidados.')
 const errorAereo=validarJardin(s,destino||lugar)||validar(s,destino||lugar,tipo==='plantar'?clave:tipo==='trasplantar'?p?.clave:null)
 if(errorAereo)return rechazar(errorAereo)
 let gesto
 const manual=orden.manual||tipo==='plantar'&&raizComun(lugar)||
  tipo==='trasplantar'&&(raizComun(lugar)||raizComun(destino))
 if(manual){
  if(tipo==='enmendar'&&!lugares.includes(lugar))return rechazar('Revisa el destino.')
  gesto=tipo==='enmendar'?enmendar(s,orden):trabajar(s,orden,lugares,tipo==='plantar'?e:p?.acompanante&&tipo==='verterAgua'?{...f,humedad:humedad(p)}:f)
  if(gesto.error)return rechazar(gesto.error)
  if(gesto.mensaje){
   if(p?.acompanante)p.acompanante.agua=p.agua
   if(tipo==='verterTierra')cambioSuelo(s,orden,original)
   s.revision++
   return {ok:true,s,mensaje:gesto.mensaje}
  }
 }
 if(['regar','revisar','trasplantar','vender','cosechar'].includes(tipo)&&(!p||p.id!==id))return rechazar('El ejemplar cambió de lugar.')
 switch(tipo){
 case 'regalo':
  if(s.regalo)return rechazar('Ya recibiste los sobres de Cata.')
  for(const f of catalogo.slice(0,6))sumar(codigo(f.clave,0),f.unidades)
  s.regalo=true;mensaje='Cata te dejó seis sobres. Están en Existencias.';break
 case 'comprar':{
  if(!incluyeEspecie(clave))return rechazar('Esta especie está disponible en el juego completo.')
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
  const ml=gesto?0:volumen(e,lugar)
  if(s.sustrato<ml)return rechazar('Hace falta más sustrato.')
  s.sustrato-=ml
  if(!--s.lotes[key])delete s.lotes[key]
  const id=++s.serie
  s.plantas[lugar]={id,lugar,clave,variante,edad:0,agua:0,plaga:false,revisada:false,semillaVisual:74129+id*131}
  if(gesto){
   s.plantas[lugar].agua=gesto.agua
   s.plantas[lugar].manual=true
   delete s.medio.suelos[lugar]
  }
  mensaje=e.nombre+' en su lugar. '+(e.aerea?'Pulveriza':'Riega')+' para iniciar el crecimiento.';break
 }
 case 'regar':{
  const [min,max]=humedad(p)
  if(p.agua>=(min+max)/2)return rechazar('Aún tiene humedad suficiente.')
  p.agua=max-3;if(p.acompanante)p.acompanante.agua=p.agua
  mensaje=f.aerea?'Hojas pulverizadas.':'Riego completado.';break
 }
 case 'revisar':
  if(!p.plaga)return rechazar('El follaje está sano.')
  p.plaga=false;p.revisada=true;mensaje='Hojas revisadas y limpias. Vuelve a crecer a ritmo normal.';break
 case 'trasplantar':{
  if(!libre(destino)||celda(destino)||p.edad<2)return rechazar('Elige una maceta libre cuando haya brote.')
  const ml=gesto?0:volumen(f,destino)-volumen(f,lugar)
  if(s.sustrato<ml)return rechazar('Falta sustrato para el trasplante.')
  s.sustrato-=ml;delete s.plantas[lugar];p.lugar=destino;s.plantas[destino]=p
  if(gesto){
   p.agua=gesto.agua
   p.manual=true
   delete s.medio.suelos[destino]
  }
  mensaje='Trasplante completado. Se mantuvieron el cepellón y la humedad.';break
 }
 case 'vender':case 'cosechar':{
  if(p.acompanante){
   const q=p.acompanante,[min,max]=humedad(p)
   if(q.edad<(q.cortes?6:5)||q.plaga||q.cuarentena||q.tratada||q.muerta||p.agua<min||p.agua>max)return rechazar('Revisa las dos plantas del arreglo.')
  }
  if(tipo==='vender'&&sector(p.lugar))return rechazar('Enmaceta la planta antes de venderla.')
  if(p.edad<(tipo==='vender'?5:7)||p.plaga||p.agua<f.humedad[0])return rechazar('Revisa la madurez, el agua y el follaje.')
  if(tipo==='vender'&&jardin(lugar)){
   const {arreglo}=composicion(s,p)
   const grupo=[p,...arreglo.otras]
   if(grupo.some(q=>q.edad<(q.cortes?6:5)||q.plaga||q.tratada||q.cuarentena||q.muerta||q.recogida||
    q.agua<porClave.get(q.clave).humedad[0]||q.agua>porClave.get(q.clave).humedad[1]))return rechazar('Revisa todas las plantas del conjunto antes de vender.')
   mensaje=cobrar(p,arreglo.nombre,arreglo.extra+grupo.reduce((a,q)=>a+venta(porClave.get(q.clave),q.variante),0))
   s.ventas[0].ejemplares=grupo.map(q=>q.id)
   retirar(s,p)
   break
  }
  delete s.plantas[lugar]
  if(tipo==='vender'){
   retirarVenta(s,p)
   const q=p.acompanante
   mensaje=cobrar(p,nombrePareja(p),venta(f,p.variante)+(q?venta(porClave.get(q.clave),q.variante):0))
   if(q)s.ventas[0].ejemplares=[p.id,q.id]
  }
  else{
   if(p.manual&&!f.aerea)s.medio.suelos[lugar]=tierraRestante(lugar,p.agua,sector(lugar)?39650:850)
   s.cosecha.push({id:p.id,clave:p.clave,variante:p.variante,semillaVisual:p.semillaVisual,nombre:f.producto,monto:Math.round(venta(f,p.variante)*1.28/10)*10})
   mensaje=f.producto+' en Caja. Se terminó el ciclo y quedó libre la maceta.'
  }
  break
 }
 case 'cobrar':{
  const i=s.cosecha.findIndex(x=>x.id===id)
  if(i<0)return rechazar('Esta cosecha ya salió de caja.')
  const [item]=s.cosecha.splice(i,1)
  mensaje=cobrar(item,item.nombre,item.monto);break
 }
 case 'avanzar':
  adelantar(s,60);mensaje='Pasó un minuto de cultivo en todos los recipientes.';break
 default:return rechazar('Acción no disponible.')
 }
 if(['plantar','trasplantar','cosechar'].includes(tipo)){
  for(const k of [lugar,destino])desmarcar(s,unidad(s,k))
  if(tipo==='trasplantar')guiar(p,unidad(s,destino))
  if(tipo==='trasplantar'&&jardin(lugar)){delete p.precio;delete p.angulo}
 }
 if(manual&&['plantar','trasplantar','cosechar'].includes(tipo))cambioSuelo(s,orden,original)
 s.revision++
 return {ok:true,s,mensaje}
}
