import {cultivos} from '../estudio/cultivos.js'
import {fichas} from '../estudio/fichas.js'
import {porId} from '../barrio/catalogo.js'
export const comercial=e=>porId[e.inicial?e.id:e.clave]
const claves=['F001','O001','F019','F030','X001','O021','O002']
const formas=[['De hoja'],['Oro y caoba','Caoba','Amarillo limón'],['Botánica'],['Cherry compacto'],['Elegans'],['Violeta','Blanco','Rosa'],['Enano dorado','Alto dorado','Cobrizo']]
const piezas=['Hojas','Capítulo','Tubérculos','Racimo','Hijuelo','Espigas','Aquenios']
const primera=fichas.map((e,i)=>({...e,inicial:true,clave:claves[i],grupo:'Siete iniciales',formas:formas[i],producto:piezas[i],suelo:e.siembra,riesgo:['Pulgón y babosas','Arañita roja','Pulgón','Mosca blanca','Cochinilla','Pudrición de raíz','Pulgón'][i]}))
export const catalogo=[...primera,...cultivos].map(e=>{
 const clave=e.clave,numero=+clave.slice(1),aerea=clave==='X096',carnivora=clave[0]==='X'&&numero>=97
 const ficha=comercial(e)
 const seco=!carnivora&&!aerea&&(e.roca||clave==='X001'||clave==='O021'),frutal=clave[0]==='F'&&numero>=71&&numero<=100
 const hoja=clave[0]==='F'&&numero<19
 const sobre=e.sembrar!==false
 // El sobre del vivero sirve para varias siembras. Un esqueje es una sola unidad.
 const precio=e.temporadaCLP??(sobre?Math.max(1590,Math.round(ficha.costo*1.35/100)*100-10):ficha.costo)
 const formas=e.formas||[e.normal,e.variante]
 const segundos=e.fasesSeg?.reduce((a,b)=>a+b,0)??(frutal?1080:seco?780:hoja?300:540)+(numero%5)*30
 const [min,max]=aerea?[16,66]:carnivora?[54,98]:ficha.riego==='poco'?[12,56]:ficha.riego==='frecuente'?[38,96]:[29,87]
 const margen=[0,0,2,4,7,9][ficha.dificultad]
 const humedad=[min+margen,max-margen]
 return {...e,clave,inicio:e.inicio||'Semilla',formas,sobre,aerea,frutal,segundos,humedad,
  zona:e.ubicacion||e.suelo,riesgo:e.riesgo||'Revisar follaje',producto:e.producto||'Raíz',
  unidades:sobre?(e.semillasPorSobre||20):1,
  precio,venta:ficha.precio}
})
export const sobresCata=catalogo.slice(0,6)
export const porClave=new Map(catalogo.map(x=>[x.clave,x]))
export const codigo=(clave,variante)=>clave+'-'+variante
export const peso=n=>'$'+n.toLocaleString('es-CL')
export const coste=(e,v)=>v?(e.seleccionCLP??e.precio+500):e.precio
// El comprador mayorista se hace cargo del riesgo de buscar al cliente.
// La venta por recomendación conserva el precio completo de la vitrina.
export const venta=(e,v)=>Math.round((e.venta+(v?700:0))*[0,1,1,.82,.69,.56][comercial(e).dificultad]/10)*10
export function etapa(e,p){
 if(p.edad>=7)return 'Madurez'
 if(p.edad>=5)return p.edad<6?'Lista para vender':'Producción'
 return [e.inicio,'Enraizamiento','Brote','Juvenil','Desarrollo'][Math.floor(p.edad)]
}
