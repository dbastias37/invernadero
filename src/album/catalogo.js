import {niveles,desbloqueada,abreBonsais,nivelFinal,claveBonsai,fichas} from './progreso.js'
import {porClave,comercial} from '../vivero/catalogo.js'
import {taxonomia} from '../plantipedia/taxonomia.js'
import {incluyeEspecie} from '../demo/catalogo.js'
import {species} from '../bonsai/model.js'
import {filtrar} from '../idioma/busqueda.js'
import {traducir} from '../idioma/texto.js'
import {rasgos} from '../barrio/catalogo.js'

const finales=species.map(([nombre,latin,luz],i)=>({
 nombre,latin,luz,clave:claveBonsai(i),nivel:nivelFinal,numero:fichas.size+i+1,
 grupo:'Bonsáis',bonsai:i,hijas:[],...taxonomia({latin})
}))
const porArbol=new Map(finales.map(n=>[n.clave,n]))
export const nombrePlanta=k=>porClave.get(k)?.nombre||porArbol.get(k)?.nombre
export const pendientes=e=>Object.keys(e?.pegatinas||{}).filter(k=>!e.pegadas?.[k]&&nombrePlanta(k))
export const numero=n=>String(n.numero).padStart(3,'0')

export function parentesco(n,p){
 if(n.genero===p.genero)return n.genero
 if(n.familia===p.familia)return n.familia
 if(n.orden===p.orden)return n.orden
 return ['luz','riego'].filter(k=>n[k]===p[k]).map(k=>traducir(rasgos[n[k]].nombre)).join(' · ')
}

// La instantánea se construye únicamente al abrir el libro. El HUD no recorre
// el catálogo ni crea miniaturas durante el juego.
export function coleccion(e){
 const abiertas=abreBonsais(e.pegatinas)
 const entradas=niveles.map(fila=>fila.map(n=>{
  const f=porClave.get(n.clave),{grupo,luz,riego}=comercial(f)
  return {...n,nombre:f.nombre,latin:f.latin,grupo,luz,riego,...taxonomia(f)}
 })).concat([finales])
 const porCodigo=new Map()
 const columnas=entradas.map(fila=>fila.map(d=>{
  const k=d.clave,dia=e.pegatinas?.[k],pegada=!!(dia&&e.pegadas?.[k])
  const incluida=d.bonsai!=null||incluyeEspecie(k)
  const abierta=d.bonsai!=null?abiertas:desbloqueada(k,e.pegatinas)
  const estado=pegada?'pegada':dia?'pendiente':!incluida?'completa':abierta?'abierta':'cerrada'
  const buscar=filtrar([k,numero(d),d.nombre,traducir(d.nombre),d.latin,d.familia,d.grupo,traducir(d.grupo)].join(' '))
  const n={...d,incluida,abierta,dia,pegada,estado,buscar}
  porCodigo.set(k,n)
  return n
 }))
 const todas=columnas.flat()
 const propias=todas.filter(n=>n.incluida||n.dia)
 return {columnas,porCodigo,todas,propias,pegadas:propias.filter(n=>n.pegada).length,pendientes:pendientes(e)}
}

// Una página enfoca una rama. Se incluyen hermanos y ramas vecinas completas
// hasta llenar cada columna. Elegir una de ellas trae todos sus hijos al frente.
export function desplegar(libro,seleccion,origen){
 const {columnas,porCodigo}=libro
 const ruta=[]
 let nodo=seleccion
 if(nodo.bonsai!=null){
  ruta[nivelFinal-1]=nodo
  const ultimas=columnas.at(-2)
  nodo=origen?.dia?origen:ultimas.find(n=>n.dia)||(origen?.incluida?origen:ultimas.find(n=>n.incluida))
 }
 while(nodo){ruta[nodo.nivel-1]=nodo;nodo=porCodigo.get(nodo.anterior)}
 const visibles=[columnas[0]]
 for(let i=1;i<nivelFinal-1;i++){
  const padres=visibles.at(-1),elegido=ruta[i-1]
  const cercanos=padres.slice().sort((a,b)=>Math.abs(padres.indexOf(a)-padres.indexOf(elegido))-Math.abs(padres.indexOf(b)-padres.indexOf(elegido)))
  const mostrar=new Set()
  let total=0
  for(const p of cercanos){
   if(total+p.hijas.length>6)continue
   mostrar.add(p);total+=p.hijas.length
  }
  const columna=padres.filter(p=>mostrar.has(p)).flatMap(p=>p.hijas.map(k=>porCodigo.get(k)))
  visibles.push(columna)
  if(!ruta[i]){
   const hijas=elegido.hijas.map(k=>porCodigo.get(k))
   ruta[i]=hijas.find(n=>n.dia)||hijas.find(n=>n.incluida)||hijas[0]
  }
 }
 visibles.push(columnas.at(-1))
 return {visibles,ruta}
}
