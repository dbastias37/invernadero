import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Raycaster,Scene,Vector3} from 'three'
import {crearEstudio,manifiesto} from '../../src/estudio/index.js'

// Lanzar rayos desde un punto situado dentro del recipiente y desde debajo,
// sin mesón, sin contenido y sin la sombra de contacto. Un rebaje ciego
// debe tener dos caras diferentes y dejar grosor de material entre ellas.
function comprobar(raiz,id,radio,centros=[[0,0]]){
 raiz.updateMatrixWorld(true)
 const piezas=[]
 raiz.traverseVisible(m=>{if(m.isMesh&&!m.material.transparent)piezas.push(m)})
 const min=new Box3().setFromObject(raiz,true).min.y
 assert.ok(Math.abs(min)<.000001,id+' · apoyo fuera del plano '+min)
 const arriba=new Vector3(0,1,0),abajo=new Vector3(0,-1,0)
 for(const [cx,cz] of centros)for(const f of [0,.12,.47,.62,.82]){
  for(let j=0;j<(f?12:1);j++){
   // Evitar coincidencias numéricas exactas con las aristas de los triángulos.
   const angulo=(j+.19)*Math.PI/6
   const x=cx+radio*f*Math.cos(angulo),z=cz+radio*f*Math.sin(angulo)
   const a=new Raycaster(new Vector3(x,-.02,z),arriba,0,.04).intersectObjects(piezas,false)[0]
   const b=new Raycaster(new Vector3(x,.02,z),abajo,0,.02).intersectObjects(piezas,false)[0]
   assert.ok(a&&b&&b.point.y-a.point.y>.00075,id+' · base abierta o sin espesor en '+[x,z])
  }
 }
}
const celdas=Array.from({length:12},(_,i)=>[(i%4-1.5)*.089,(Math.floor(i/4)-1)*.089])
const juntas=[[-.089,0],[0,0],[.089,0],[0,.0445],[0,-.0445]]

test('Macetas, platos y alvéolos del estudio conservan el fondo en vacío',async()=>{
 const arte=crearEstudio()
 for(const o of manifiesto.filter(o=>o.familia==='Maceteros'||o.sku.startsWith('bandeja.')||
   ['cubeta.mezcla','regadera.fina.1000ml'].includes(o.sku))){
  const m=await arte.instanciar({sku:o.sku,plato:false,lleno:false})
  try{
   if(o.sku==='bandeja.12')comprobar(m.raiz,o.sku,.022,[...celdas,...juntas])
   else if(o.tipo==='juego')comprobar(m.raiz,o.sku,.034,Array.from({length:9},(_,j)=>[(j%3-1)*.165,(Math.floor(j/3)-1)*.165]))
   else comprobar(m.raiz,o.sku,Math.min(.044,o.medidas[0]*.28,o.medidas[2]*.28))
  }finally{m.destruir()}
 }
})

test('Macetas, balde, regadera y las 12 celdas del recorrido no dejan ver el mesón',async()=>{
 // Las texturas de madera y las etiquetas se omiten en Node.
 const vacio=()=>{}
 const ctx={save:vacio,restore:vacio,scale:vacio,translate:vacio,moveTo:vacio,quadraticCurveTo:vacio,ellipse:vacio,fill:vacio,
  fillRect:vacio,beginPath:vacio,lineTo:vacio,stroke:vacio,fillText:vacio,createRadialGradient:()=>({addColorStop:vacio})}
 globalThis.document={createElement:()=>({getContext:()=>ctx})}
 try{
  const {objects}=await import('../../src/objects.js')
  const elementos=objects(new Scene())
  for(const o of elementos.values())if(o.materializar){o.materializar();o.node.visible=true}
  for(const {node} of elementos.values())node.removeFromParent()
  for(const {node,id,type,pot,w} of elementos.values()){
   node.position.set(0,0,0);node.rotation.set(0,0,0)
   if(type==='bandeja')comprobar(node,id,.022,[...celdas,...juntas])
   else if(pot||type==='regadera')comprobar(node,id,Math.min(.073,w*.34))
  }
 }finally{delete globalThis.document}
})
