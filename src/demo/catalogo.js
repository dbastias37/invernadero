import {catalogo,comercial} from '../vivero/catalogo.js'
import {esDemo} from './edicion.js'

// Además de los sobres de Cata, hay material para cada gesto de cosecha,
// cultivo aéreo, esquejes, composición de rosetas y producción de frutales.
const seleccion=new Set([
 'F001','O001','F019','F030','X001','O021','O002',
 'F014','F038','F061','F073','O003','O044','O060','O076','O082',
 'X002','X020','X096','X097'
])
const barrio=new Set(catalogo.filter(f=>seleccion.has(f.clave)).map(f=>comercial(f).id))
export const incluyeEspecie=clave=>!esDemo()||seleccion.has(clave)
export const incluyeEspecieBarrio=id=>!esDemo()||barrio.has(id)

// Los tamaños de greda acompañan el trasplante. Pliegue admite dos rosetas,
// Trenza es una funda y Patio tiene profundidad para papas y tomates.
export const incluyeMaceta=p=>!esDemo()||p.tipo==='greda'||p.tipo==='cacao'||
 (p.tipo==='pliegue'&&p.ml===1500)||(p.tipo==='trenza'&&p.v===0)||(p.tipo==='patio'&&p.ml===20000)

// Un soporte individual y uno triple en cada superficie. Sus recambios,
// cordones y anillas usan la misma receta y los mismos identificadores.
const aereas=new Set([0,21,32,42])
export const incluyeAerea=i=>!esDemo()||aereas.has(i)
