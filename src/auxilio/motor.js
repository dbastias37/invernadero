import {inicialCajon} from '../bancales/planos.js'
import {exigir} from '../logistica/base.js'
import {productos} from '../prologo/pedido.js'
import {codigo,porClave,coste} from '../vivero/catalogo.js'

const basicos=productos.slice(0,3)
const kit=productos.find(p=>p.id==='kit')
const bolsa=productos.find(p=>p.id==='tierra')
const lechuga=porClave.get('F001')
const llave=codigo(lechuga.clave,0)
const precio=coste(lechuga,0)

// La familia presta las piezas ausentes para volver a producir. Nunca
// se convierte ese préstamo en saldo ni se duplica una herramienta.
export function reposicion(s,compras,dinero){
 const faltan=basicos.filter(p=>!compras[p.id]&&!(p.id==='tierra'&&compras.discos))
 const costo=faltan.reduce((n,p)=>n+p.precio,0)
 const material=s.sustrato+(s.medio?.mezcla||0)-(compras.discos&&!compras.tierra?10000:0)
 const semillas=!!s.regalo&&!Object.values(s.lotes).some(n=>n>0)
 // Alcanza para preparar un alvéolo y la maceta de un litro de destino.
 const tierra=material<1100
 const minimo=costo+(semillas?precio:0)+(tierra&&compras.tierra?bolsa.precio:0)
 const equipo=dinero<costo?faltan:[]
 if(!compras.kit&&dinero<precio&&dinero<kit.precio)equipo.push(kit)
 const paquete={equipo,semillas:semillas&&dinero<minimo,tierra:tierra&&(dinero<minimo||dinero<bolsa.precio)}
 return (equipo.length||paquete.semillas||paquete.tierra)?paquete:null
}
export function ayudar(ctx,orden){
 const {campana:a,vivero:s,logistica:l}=ctx.e
 const dinero=l.disponibleCLP
 const compras=a.mundo?.compras||{}
 const anterior=s.auxilio||{numero:0,pendiente:false}
 const paquete=reposicion(s,compras,dinero)
 exigir(a.fisica&&Number.isSafeInteger(orden.numero)&&orden.numero>=1,'ETAPA','Vuelve a mirar el buzón de tu local.')
 if(orden.accion==='pedir'){
  exigir(!anterior.pendiente&&orden.numero===anterior.numero+1,'ETAPA','Revisa el envío anterior.')
  exigir(paquete,'ETAPA','Todavía puedes seguir con tus insumos o reponerlos en el notebook.')
  s.auxilio={numero:orden.numero,pendiente:true}
  s.revision++
  return 'Cata · Me quedó un poco en casa. Saca el paquete del buzón.'
 }
 exigir(orden.accion==='recoger'&&anterior.pendiente&&anterior.numero===orden.numero,'ETAPA','Esta entrega ya se retiró.')
 // Volver a calcular con el saldo e inventario reales al retirar. Si ya
 // hubo una venta o una compra, no se entrega un segundo juego de piezas.
 s.auxilio={numero:orden.numero,pendiente:false}
 s.revision++
 if(!paquete)return 'Cata · Ya te repusiste. Guardo el paquete por si lo vuelves a necesitar.'
 const recibidos=[]
 if(paquete.equipo.length){
  const mundo=a.mundo??={}
  mundo.compras??={}
  for(const p of paquete.equipo){
   mundo.compras[p.id]=1
   if(p.id==='kit'){
    mundo.planoCajon??=inicialCajon()
    mundo.planoCajon.entregado=true
   }
   recibidos.push(p.nombre)
  }
 }
 if(paquete.semillas){s.lotes[llave]=4;recibidos.push('4 semillas de lechuga')}
 if(paquete.tierra){
  if(a.mundo?.compras?.discos&&!compras.tierra){
   a.mundo.compras.tierra=1
   s.sustrato=Math.max(0,s.sustrato-10000)
  }
  s.sustrato+=3000;recibidos.push('3 L de sustrato')
 }
 return 'Cata · '+recibidos.join(' · ')+' · Sin cobro'
}
