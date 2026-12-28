import {species,mixes} from './model.js'
import {pots} from './pots.js'

const productos=[]
const descripcion={alambre:'8 usos · 1 a 4 mm',kit:'Herramientas reutilizables',mezcla:'Para dos trasplantes',piedra:'Piedra natural',musgo:'Cobertura viva',abono:'8 dosis de liberación lenta'}
function articulo(clase,i,nombre,precio,detalle,info={}){
 const id='bonsai.'+clase+'-'+i
 productos.push({id,nombre,precio,detalle,categoria:'Bonsáis',clase,i,modelo:id,
  breve:descripcion[clase]||((clase==='arbol'||clase==='planton')?species[i][1]:pots[i].shape),
  donde:clase==='arbol'||clase==='planton'?'Rueda · Bonsáis. Coloca el árbol y pulsa E.':'En el bonsái · E para usar',
  extra:true,unico:false,maximo:8,...info})
}
const precios=[7490,8290,6990,4790,4390,5490,6490,8590]
for(const joven of [true,false]){
 species.forEach(([nombre,latin,luz],i)=>articulo(joven?'planton':'arbol',i,
  (joven?'Plantón · ':'Bonsái · ')+nombre,precios[i]+(joven?0:11900),
  latin+'. '+luz+'. '+(joven?'Dos años, con maceta de formación.':'Preformado con maceta, musgo y roca.'),{joven}))
}
export const metales=[
 ['Aluminio','negro','#413c38'],['Aluminio','verde','#44754a'],['Cobre','recocido','#ce8054']
]
metales.forEach(([metal,n,color],i)=>articulo('alambre',i,'Alambre · '+metal+' '+n,i===2?4290:2990,
 'Surtido para 8 ramas. Calibres de 1, 1,5, 2,5 y 4 mm.',{metal,color,unidades:8}))
articulo('kit',0,'Kit de trasplante',6590,'Rastrillo, tijera de raíces, palillo, malla y anclajes. Reutilizable.')
mixes.forEach(([nombre,detalle],i)=>articulo('mezcla',i,'Mezcla · '+nombre,1690+i*300,detalle+' Dos trasplantes.',{unidades:2}))
export const piedras=['Sin piedras','Roca gris','Roca roja','Cantos de río']
piedras.slice(1).forEach((n,i)=>articulo('piedra',i+1,n,990+i*150,'Piedra natural para la superficie del bonsái. Puedes moverla y recuperarla.'))
articulo('musgo',0,'Musgo de cobertura',1290,'Tapiz de musgo para retener la humedad y cubrir las raíces.')
articulo('abono',0,'Abono para bonsái',2190,'Ocho dosis de liberación lenta. Espera a que el árbol se recupere de la poda.',{unidades:8})
pots.forEach(({name,shape,finish,w,d,h},i)=>articulo('maceta',i,'Maceta · '+name,
 2390+(i%5)*400+Math.floor(i/5)*200,shape+' · '+finish+'. '+[w,d,h].map(n=>Math.round(n*10)).join(' × ')+' cm. Para trasplantar necesitas kit y mezcla.'))
export const catalogoBonsai=productos
export const porId=new Map(productos.map(q=>[q.id,q]))
export function existenciasBonsai(s,q){
 const b=s?.bonsai
 return b?.stock[q.id]??b?.arboles.filter(f=>f.sku===q.id).length??0
}
