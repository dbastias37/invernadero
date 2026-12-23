import {alto,ancho,fondo,maxPila} from './catalogo.js'

export const esCaja=o=>o?.type==='cosechera'
export function basePila(o){
 while(esCaja(o.parent))o=o.parent
 return o
}

// La jerarquía del plano es también la de las manos. Al levantar una
// bandeja, las de encima siguen siendo hijas suyas, sin copiar modelos.
export function tramo(o,cajas){
 const grupo=[]
 for(let b=o;b;b=cajas.find(c=>c.parent===b&&c.node.visible))grupo.push(b)
 return grupo
}

// También atrae el borde si el rayo cae justo al lado sobre el mismo
// apoyo. La prueba es local para respetar el giro de la bandeja y la mesa.
export function cercana(o,h,cajas){
 if(!h.hit||h.door||h.o&&h.o.kind!=='large')return
 let mejor=.07,elegida
 for(const b of cajas){
  if(b===o||!b.node.visible||b.parent!==(h.o??null)||b.parent?.puesto)continue
  const q=b.node.worldToLocal(h.hit.point.clone())
  if(Math.abs(q.y)>.035)continue
  const distancia=Math.hypot(Math.max(0,Math.abs(q.x)-ancho/2),Math.max(0,Math.abs(q.z)-fondo/2))
  if(distancia<mejor){mejor=distancia;elegida=b}
 }
 return elegida
}

export const alturaGrupo=grupo=>(grupo.length-1)*alto+Math.max(alto,grupo.at(-1).alturaCarga||0)

export function comprobarEncaje(base,carga,ficha){
 const total=base.length+carga.length,raiz=base[0],apoyo=raiz.parent
 if(total>maxPila)return 'Máximo '+maxPila+' bandejas por pila. Empieza otra al lado.'
 if(apoyo?.puesto)return 'Retira la bandeja del mesón inclinado antes de apilar.'
 if(apoyo&&base.length*alto+alturaGrupo(carga)>apoyo.shelves[raiz.level].clear+1e-6)return 'Falta altura para la pila en esta repisa.'
 if([...base,...carga].some(b=>ficha(b).macetas))return 'Retira las macetas antes de apilar.'
 if(base.at(-1).alturaCarga>alto)return 'La cosecha sobresale del borde. Déjala arriba.'
 if(ficha(raiz).dentro&&carga.some(b=>ficha(b).unidades.length))return 'Apila las bandejas con cosecha afuera.'
}

// El nivel 0 recibe macetas. En el borde (nivel 1) solo cabe una
// bandeja centrada, sin macetas al mismo tiempo ni puestos inclinados.
export function pilasValidas(plano){
 const esId=id=>/^cosechera-\d+$/.test(id)
 const arriba=new Map(),padres=new Map(),ocupadas=new Set()
 for(const [id,p,n,x,y,z,a] of plano){
  if(esId(id))padres.set(id,p)
  if(!esId(p))continue
  if(!esId(id)){
   if(n!==0)return false
   ocupadas.add(p)
   continue
  }
  if(n!==1||x!==0||y!==alto||z!==0||a!==0||arriba.has(p))return false
  arriba.set(p,id)
 }
 for(const id of arriba.keys()){
  if(ocupadas.has(id))return false
  let n=1,p=id
  while(esId(p=padres.get(p)))if(++n>=maxPila)return false
  if(p==='feria-inclinado'||ocupadas.has(arriba.get(id)))return false
 }
 return true
}
