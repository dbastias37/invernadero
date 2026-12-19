import raw from '../Invernadero_Nivel.json' with {type:'json'}
const metric=(obj,counts=[])=>Object.fromEntries(Object.entries(obj).map(([k,a])=>[k,typeof a==='number'&&!counts.includes(k)?a/100:a]))
export const shop=metric(raw.tienda)
export const house=metric(raw.invernadero,['panosTestero','modulosIniciales','ampliacionesMaximas'])
export const panes=raw.ventanas.map(o=>metric(o))
export const doors=raw.puertas.map(o=>({...metric(o,['hojas']),bisagrasZ:o.bisagrasZ.map(z=>z/100)}))
export const testFurniture=raw.mobiliario.filter(o=>o.estado!=='opcional').map(o=>metric(o)).flatMap(o=>
 o.id==='repisa-frontal'?Array.from({length:4},(_,i)=>({...o,x:o.x+i*o.anchoX/4,anchoX:o.anchoX/4-.012,id:o.id+'-'+i})):[o])
export const end=house.x+house.largoModuloX*house.modulosIniciales
