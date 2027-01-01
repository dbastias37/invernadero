import test from 'node:test'
import assert from 'node:assert/strict'
import {Malla,v,limpiar} from '../../src/estudio/malla.js'
import {mapasFlorales,pintarFlores} from '../../src/estudio/petalos.js'
import {petalos} from '../../src/estudio/perfilesPetalos.js'
import {catalogo} from '../../src/vivero/catalogo.js'
import {tejido} from '../../src/vivero/tejido.js'

test('Atlas lineal de pétalos con altura, pendiente y acabado por tejido',()=>{
 const atlas=mapasFlorales()
 assert.equal(atlas,mapasFlorales())
 assert.deepEqual(Object.keys(petalos),catalogo.map(e=>e.clave))
 const {width,height,depth,data}=atlas.image
 assert.deepEqual([width,height,depth,data.length],[64,96,14,344064])
 const paso=width*height*4
 for(let i=0;i<depth;i++){
  const canales=[new Set(),new Set(),new Set(),new Set()]
  for(let j=0;j<paso;j++)canales[j%4].add(data[i*paso+j])
  canales.forEach((s,k)=>{
   if(i===11&&k===2)assert.deepEqual([...s],[0])
   else assert.ok(s.size>2,[i,k,s.size].join(' '))
  })
 }
 const media=i=>data.subarray(paso*2*i,paso*(2*i+1)).reduce((s,x,k)=>s+(k%4===3?x:0),0)/(paso/4)
 assert.ok(media(3)<media(0)&&media(0)<media(2))
})

test('Los pliegues son reproducibles y no desplazan base, punta ni órganos vecinos',()=>{
 function generar(semilla){
  const m=new Malla()
  m.epidermis('O013',semilla,6)
  m.tallo([v(),v(0,1,0)],.03,0x626424)
  const b=m.pos.length
  m.petalo(6,5,(u,a,j)=>m.punto(v(j-2,1,u),0xff4444))
  const uv=new Uint8Array(m.pos.length)
  pintarFlores(m.piel,uv)
  assert.ok(uv.slice(0,b).every(x=>!x))
  assert.deepEqual([...uv.slice(b,b+3)],[0,0,255])
  assert.deepEqual([...uv.slice(-3)],[63,255,255])
  return m.pos.slice(b)
 }
 const a=generar(42),b=generar(43)
 assert.deepEqual(a,generar(42))
 assert.deepEqual(a.slice(0,15),b.slice(0,15))
 assert.deepEqual(a.slice(-15),b.slice(-15))
 assert.notDeepEqual(a,b)
})

test('Los centros simplificados a distancia no reutilizan la UV del tallo anterior',()=>{
 const m=new Malla(2)
 m.epidermis('X064',1,6)
 m.tallo([v(),v(0,1,0)],.03,0x629647)
 m.disco(v(0,1,0),.2,.2,.2,0xea9848)
 m.antera(v(0,1,0),.1,.1,.1,0xff7744)
 assert.equal(m.piel?.flores,undefined)
})

test('Cactus, pasiflora, amapola, azucena y cerezo separan corola, filamentos, centro y anteras',()=>{
 for(const clave of ['X064','X093','O101','O013','O047','F084','O096','O097','O082','F092']){
  const e=catalogo.find(e=>e.clave===clave)
  const g=tejido(e,{pose:5.92,lod:1,semillaVisual:742,variante:0,recorrido:true},true)
  const roles=new Set()
  g.traverse(o=>{
   const a=o.geometry?.attributes.foliar?.array
   if(a)for(let j=2;j<a.length;j+=3)if(a[j]===255)roles.add(a[j-2]>>6)
  })
  limpiar(g)
  assert.deepEqual([...roles].sort(),['O096','O097','O082','F092'].includes(clave)?[]:[0,1,2,3],clave)
 }
})
