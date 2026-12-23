import {porClave,peso} from '../vivero/catalogo.js'
import {nombre} from './catalogo.js'

export const comestible=k=>k?.startsWith('F')||['X081','X087','X093'].includes(k)
export const etiqueta=k=>nombre(k)||porClave.get(k)?.nombre||'Cosecha'
export const kilos=g=>(g/1000).toLocaleString('es-CL',{minimumFractionDigits:3,maximumFractionDigits:3})+' kg'
// Peso base de una unidad comercial del juego, antes de aplicar la variación del cultivo.
export const pesoUnitario=k=>({F001:230,F003:210,F013:96,F015:155,F017:130,F019:148,F030:33,F031:142,F032:156,F033:20,
 F061:26,F062:19,F063:35,F064:220,F065:78,F066:48,F067:52,F068:55,F069:52,F070:46,F071:55,F072:56,
 F073:112,F074:67,F075:153,F076:94,F077:276,F078:20,F079:166,F080:180,F081:252,F082:154,F083:58,
 F084:12,F085:10,F086:75,F087:18,F088:23,F089:19,F090:23,F091:158,F092:48,F093:252,F094:27,F095:230,
 F096:192,F097:390,F098:45,F099:310,F100:91,X081:98,X087:107,X093:330})[k]||190
export const gramos=lista=>lista.reduce((n,u)=>n+u.gramos,0)
export const tarifa=k=>({F001:2890,F019:1490,F030:5490,F061:3990,F079:2190,F073:1890,F075:1690,F096:5990})[k]||
 Math.max(1790,Math.min(9990,Math.round((porClave.get(k)?.venta||3200)*.004)*100-10))
export const importe=lista=>lista.length?Math.round(gramos(lista)*tarifa(lista[0].clave)/1000):0
export const rotulo=lista=>kilos(gramos(lista))+' × '+peso(tarifa(lista[0].clave))+'/kg = '+peso(importe(lista))
export const mala=u=>u.vida<=0
export const fase=u=>mala(u)?3:u.vida<=.22?2:u.vida<=.55?1:0
export function frescura(us=[]){
 const malas=us.filter(mala).length
 if(malas)return malas+(malas===1?' podrida':' podridas')+' · Compostera'
 if(!us.length)return 'Vacía'
 const v=Math.min(...us.map(u=>u.vida??1))
 return ['Fresca','Madura','Urge vender'][fase({vida:v})]+' · '+Math.ceil(v*100)+' %'
}
// Un día del vivero equivale a 2.880 segundos de simulación. Cada pieza
// conserva su edad y su vida útil al cambiar de envase, local o turno.
export function iniciarVida(u,l){
 if(u.vida!=null)return u
 const k=l.clave,n=Number(k.slice(1))
 const dias=l.tipo==='hojas'||n>=61&&n<=72?1.25:l.tipo==='papas'||l.tipo==='raiz'?4:n>=73&&n<=81?3:2
 const factor=.91+(u.gramos%23)*.008
 return Object.assign(u,{clave:k,variante:l.variante||0,origen:l.origen,lote:l.id,tipo:l.tipo,
  vida:1,duracion:Math.round(2880*dias*factor*(.8+.002*(l.calidad??100)))})
}
export function hayPerecederos(s){
 const f=s.feria
 return s.cosecha.some(l=>l.alimento&&l.unidades?.length)||f&&(f.bolsa||f.bandejas.some(b=>b.unidades.length)||
   f.puestos.baldes?.cubos.some(a=>a.length))
}
export function envejecer(s,dt,transporte){
 if(!(dt>0))return
 const pasar=(lista,dentro)=>{
  for(const u of lista)u.vida=Math.max(0,u.vida-dt*(dentro?6:1)/u.duracion)
 }
 for(const l of s.cosecha){
  if(!l.alimento||!l.unidades?.length)continue
  for(const u of l.unidades)iniciarVida(u,l)
  pasar(l.unidades,true)
  if(l.unidades.some(mala)){l.apta=false;delete l.feria}
 }
 const f=s.feria
 if(!f)return
 for(const b of f.bandejas)pasar(b.unidades,transporte?.id===b.id||transporte?.grupo?.includes(b.id)?transporte.dentro:b.dentro)
 for(const c of f.puestos.baldes?.cubos||[])pasar(c,false)
 if(f.bolsa){
  pasar(f.bolsa.unidades,f.bolsa.peso!=null||transporte?.id==='bolsa'&&transporte.dentro)
  if(f.bolsa.unidades.some(mala))delete f.bolsa.total
 }
}
