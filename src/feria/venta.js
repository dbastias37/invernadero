import {exigir,asiento,idNuevo,local} from '../logistica/base.js'
import {porClave,peso} from '../vivero/catalogo.js'
import {vecino} from '../barrio/retratos.js'
import {gramos,mala,importe,tarifa,etiqueta,kilos} from './producto.js'
import {listaPuesto} from './motor.js'

// El puesto intercala una visita entre las de la florería. Las reservas
// con abono, las conversaciones y la lista de plantas quedan intactas.
export function atraer(e){
 const {campana:a,vivero:v}=e,s=a.mercado,f=v.feria
 if(!f||!a.abierta||s.soloRetiros||s.acuerdo||s.actual?.retiro||s.actual?.tipoCita||s.fin||!v.preparacion?.balanza)return
 if(f.visita&&f.visita.dia!==a.dia)delete f.visita
 if(f.visita)return f.visita
 const turno=s.dia+'-'+s.numero
 if(f.consulta===turno)return
 const ofertas=[]
 for(const p of Object.values(f.puestos)){
  for(let i=0;i<(p.cubos?4:2);i++){
   const us=listaPuesto(f,p.tipo,i)?.filter(u=>!mala(u))||[]
   if(us.length)ofertas.push({puesto:p.tipo,nivel:i,us,peso:p.cubos?2:1})
  }
 }
 if(f.bolsa?.unidades.length&&!f.bolsa.unidades.some(mala)){
  const {puesto,nivel,unidades}=f.bolsa
  ofertas.unshift({puesto,nivel,us:unidades,peso:1,preparada:true})
 }
 if(!ofertas.length)return
 // Si alguien ya entró por una maceta, déjalo terminar su visita.
 if(a.cliente&&a.cliente.id==='barrio-'+turno+'-'+s.actual.npc)return
 const primero=!f.consulta
 f.consulta=turno
 let r=(s.semilla+Math.imul(s.dia*37+s.numero,2654435761))>>>0
 const azar=()=>((r=(Math.imul(r,1664525)+1013904223)>>>0)/4294967296)
 if(!primero&&azar()>=(ofertas.some(o=>o.puesto==='baldes')?.82:.44))return
 let tiro=azar()*ofertas.reduce((n,o)=>n+o.peso,0)
 const o=ofertas[0].preparada?ofertas[0]:ofertas.find(t=>(tiro-=t.peso)<0)||ofertas[0]
 const clave=o.us[0].clave
 const objetivo=[250,500,1000][Math.floor(azar()*3)]
 let n=o.preparada?o.us.length:1
 while(n<o.us.length&&gramos(o.us.slice(0,n))<objetivo)n++
 const npc=(s.actual.npc+1+Math.floor(azar()*94))%96
 const medida=n+(n===1?' unidad':' unidades')+' de '+etiqueta(clave).toLowerCase()
 const texto=['¿Me pesa '+medida+' en una bolsa de papel?','Me gustaría llevar '+medida+' para la once.','¿Me prepara '+medida+' del puesto de afuera?'][Math.floor(azar()*3)]
 return f.visita={id:'feria-'+turno+'-'+npc,dia:a.dia,feria:true,npc,nombre:vecino(npc).nombre,clave,n,puesto:o.puesto,nivel:o.nivel,
  texto}
}
export function resolverFeria(ctx,d){
 const {e}=ctx,{campana:a,vivero:v,logistica:l}=e,f=v.feria,s=a.mercado,c=f?.visita
 exigir(c&&a.abierta&&a.cliente?.id===c.id&&d.cliente===c.id,'CLIENTE','Espera al cliente de la feria.')
 if(d.accion==='pasar'){delete f.visita;return c.nombre+' · Está bien, paso otro día.'}
 const b=f.bolsa,us=b?.unidades
 exigir(d.accion==='cobrar'&&a.restaurada&&v.preparacion?.balanza&&us?.length&&b.peso===gramos(us)&&b.total===importe(us),'CAJA','Pesa la bolsa en la balanza interior.')
 exigir(!us.some(mala)&&us.length===c.n&&us.every(u=>u.clave===c.clave),'CAJA','Revisa cantidad, producto y frescura.')
 const id=idNuevo(l,'venta'),total=b.total,tienda=local(e),dia=a.dia-1
 const producto={id:'bolsa-'+id,sku:'cosecha.'+porClave.get(c.clave).id,lote:us[0].lote,origen:us[0].origen,apta:true,
  piezas:us.map(u=>u.id),cantidad:b.peso,unidad:'g',porKilo:tarifa(c.clave),variante:us[0].variante,
  precioCLP:total,costoCLP:0,margenCLP:total,exposicionSeg:0}
 l.ventas[id]={id,sede:e.sede,cliente:c.id,reserva:null,origen:'feria',productos:[producto],totalCLP:total,
  abonoCLP:total,costoCLP:0,margenCLP:total,seg:e.reloj.cultivoSeg}
 asiento(ctx,'venta',total,id)
 tienda.margenes[dia]=(tienda.margenes[dia]||0)+total
 tienda.hitos.primera_venta=true
 a.ventas++;s.ingresos+=total;s.xp+=6;s.ventas++;s.unidades+=c.n
 s.entrega={cliente:c.id,feria:true,clave:c.clave,gramos:b.peso,cantidad:c.n,total}
 v.ventas.unshift({id,clave:c.clave,nombre:etiqueta(c.clave),monto:total,gramos:b.peso,seg:v.segundos,variante:us[0].variante})
 delete f.bolsa;delete f.visita;v.revision++
 return c.nombre+' · '+kilos(b.peso)+' de '+etiqueta(c.clave)+' · +'+peso(total)+' · +6 XP'
}
