import {cultivos} from '../estudio/cultivos.js'
import {fichas} from '../estudio/fichas.js'
const claves=['F001','O001','F019','F030','X001','O021','O002']
const formas=[['De hoja'],['Oro y caoba','Caoba','Amarillo limón'],['Botánica'],['Cherry compacto'],['Elegans'],['Violeta','Blanco','Rosa'],['Enano dorado','Alto dorado','Cobrizo']]
const piezas=['Hojas','Capítulo','Tubérculos','Racimo','Hijuelo','Espigas','Aquenios']
const primera=fichas.map((e,i)=>({...e,inicial:true,clave:claves[i],grupo:'Siete iniciales',formas:formas[i],producto:piezas[i],suelo:e.siembra,riesgo:['Pulgón y babosas','Arañita roja','Pulgón','Mosca blanca','Cochinilla','Pudrición de raíz','Pulgón'][i]}))
export const catalogo=[...primera,...cultivos].map(e=>{
 const clave=e.clave,numero=+clave.slice(1),aerea=clave==='X096',carnivora=clave[0]==='X'&&numero>=97
 const seco=!carnivora&&!aerea&&(e.roca||clave==='X001'||clave==='O021'),frutal=clave[0]==='F'&&numero>=71&&numero<=100
 const hoja=clave[0]==='F'&&numero<19
 const sobre=e.sembrar!==false,precio=e.temporadaCLP??(sobre?1290+(numero%4)*300:frutal?5490+(numero%5)*1000:2690+(numero%6)*500)
 const formas=e.formas||[e.normal,e.variante]
 const segundos=e.fasesSeg?.reduce((a,b)=>a+b,0)??(frutal?1080:seco?780:hoja?300:540)+(numero%5)*30
 const humedad=aerea?[16,66]:carnivora?[56,98]:seco?[12,53]:[29,87]
 return {...e,clave,inicio:e.inicio||'Semilla',formas,sobre,aerea,frutal,segundos,humedad,
  zona:e.ubicacion||e.suelo,riesgo:e.riesgo||'Revisar follaje',producto:e.producto||'Raíz',
  unidades:sobre?(e.semillasPorSobre||20):1,
  precio,venta:e.precioVivoCLP??Math.round((precio*(sobre?1.62:1.72)+850)/100)*100-10}
})
export const porClave=new Map(catalogo.map(x=>[x.clave,x]))
export const codigo=(clave,variante)=>clave+'-'+variante
export const peso=n=>'$'+n.toLocaleString('es-CL')
export const coste=(e,v)=>v?(e.seleccionCLP??e.precio+500):e.precio
export const venta=(e,v)=>e.venta+(v?700:0)
export function etapa(e,p){
 if(p.edad>=7)return 'Madurez'
 if(p.edad>=5)return p.edad<6?'Lista para vender':'Producción'
 return [e.inicio,'Enraizamiento','Brote','Juvenil','Desarrollo'][Math.floor(p.edad)]
}
