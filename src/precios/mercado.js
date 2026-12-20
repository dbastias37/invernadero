import {catalogo,venta} from '../vivero/catalogo.js'

const formato=new Intl.NumberFormat('es-CL',{maximumFractionDigits:0})
export const pesos=n=>'$'+formato.format(n)
export const precioValido=n=>Number.isSafeInteger(n)&&n>0&&n<=999999
export function leerPrecio(s){
 const valor=String(s).trim().replace(/^\$\s*/,'')
 if(!/^(?:\d{1,6}|\d{1,3}\.\d{3})$/.test(valor))return null
 const n=Number(valor.replace('.',''))
 return precioValido(n)?n:null
}
// Los mismos precios y variedades que se muestran en el cuaderno de cultivo.
export const especies=catalogo.map((f,i)=>({
 id:f.id,i,clave:f.clave,nombre:['Lechuga','Tagete','Papa TPS','Tomate cherry','Echeveria','Lavanda','Girasol'][i]??f.nombre,
 mercado:venta(f,0),demanda:[80,70,60,50,40,35,45][i]??(15+7*i%20)
}))
export const porCodigo=new Map(especies.map(e=>[e.clave,e]))
export function clasificacion(estado){
 return especies.map(e=>({...e,vendidas:estado.unidades[e.i]}))
  .sort((a,b)=>b.vendidas-a.vendidas||b.demanda-a.demanda||a.i-b.i)
}

const nombres=['Fran','Emilia','Nico','Alex','Luz','Luis','Paz','Inés','Diego','Dani','Eva','Simón']
export function perfil(indice){
 // Las preferencias y el aspecto rotan con períodos distintos.
 const k=indice%8
 return {
  nombre:nombres[indice%nombres.length],indice,
  presupuesto:[9500,5500,7500,17800,4200,8200,6300,24500][k],
  tolerancia:[.09,.02,.16,.23,.04,.12,.07,.18][k],
  favorita:(37*indice+5)%especies.length
 }
}
export function evaluar(persona,i,precio,referencia,unidades=1){
 if(!Number.isInteger(unidades)||unidades<1||unidades>6||!precioValido(Math.ceil(precio/unidades))||
  !Number.isSafeInteger(precio)||!especies[i])return null
 const mercado=referencia??especies[i].mercado,razon=precio/mercado
 const favorita=persona.favorita===i
 const presupuesto=persona.presupuesto
 const limite=Math.min(presupuesto,Math.round(mercado*(1+persona.tolerancia+(favorita?.055:0))))
 const compra=precio<=limite
 const estado=precio>presupuesto?'presupuesto':!compra?'caro':razon>1.025?'duda':razon<.94?'oferta':'justo'
 return {compra,estado,limite,precio,i,mercado}
}
export function pensamiento(persona,decision){
 const {i,precio,estado}=decision
 const p=pesos(precio),ref=pesos(decision.mercado)
 const frases={
  presupuesto:[`Pucha, ¿${p}? Traía ${pesos(persona.presupuesto)}.`,`Me gusta, pero no me alcanza para ${p}.`,`¿${p}? Se me pasa del presupuesto y todavía tengo que ir a la feria.`],
  caro:[`¿${p}? En la feria la vi a ${ref}…`,`Uy, qué cara. Mejor sigo mirando.`,`Está preciosa, pero ${p} es mucho para mí.`],
  duda:[`¿${p}? Un poquito cara… pero qué linda está.`,`Está más cara de lo que pensé. ¿Me doy el gusto?`,`Pucha, yo calculaba ${ref}. Igual me tienta…`],
  oferta:[`¿Solo ${p}? ¡Qué buen precio!`,`Está más barata que en la feria. ¡Qué suerte!`,`A ${p} me queda hasta para el pasaje.`],
  justo:[`${p}… justo lo que tenía en mente.`,`Está a buen precio y se ve bien cuidada.`,`Por ${p}, esta me viene de maravilla.`]
 }
 return frases[estado][(persona.indice+i)%3]
}

export function estadoInicial(){
 return {version:1,puestos:{},unidades:especies.map(()=>0),ingresos:0,visitas:0,notas:[]}
}
export function anotar(estado,persona,i,precio,texto,tipo){
 estado.notas.unshift({nombre:persona.nombre,i,precio,texto,tipo})
 estado.notas.length=Math.min(24,estado.notas.length)
}
