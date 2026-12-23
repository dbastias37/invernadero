import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {alto,ancho,piso,idBandeja,maxPila} from '../../src/feria/catalogo.js'
import {tramo,basePila,cercana,comprobarEncaje,pilasValidas} from '../../src/feria/pilas.js'
import {entregarFeria,operarFeria,validarFeria} from '../../src/feria/motor.js'
import {envejecer} from '../../src/feria/producto.js'
import {diaDeFeria} from '../../src/feria/practica.js'

function caja(parent=null){
 const node=new Group()
 if(parent){parent.node.add(node);node.position.y=alto}
 return {type:'cosechera',parent,node,level:0,dentro:true,unidades:[],macetas:0}
}
const ficha=b=>b

test('El imán usa el canto local aun girado y no cruza puertas ni otros apoyos',()=>{
 const a=caja(),b=caja(),lista=[a,b]
 a.node.position.set(2,0,7)
 a.node.rotation.y=Math.PI/3
 const apuntar=(dx,dy=0)=>({hit:{point:a.node.localToWorld(new Vector3(ancho/2+dx,dy,0))}})
 const h=apuntar(.06)
 assert.equal(cercana(b,h,lista),a)
 for(const v of [apuntar(.08),apuntar(.01,.2),{...h,door:'calle'},{...h,o:{kind:'large'}}])assert.equal(cercana(b,v,lista),undefined)
 a.node.visible=false
 assert.equal(cercana(b,h,lista),undefined)
})

test('Se unen dos grupos sin cambiar el orden y se respeta el hueco libre del estante',()=>{
 const a=caja(),b=caja(a),c=caja(),d=caja(c),e=caja(d),f=caja()
 const lista=[b,a,e,d,c,f]
 assert.equal(basePila(e),c)
 assert.deepEqual(tramo(d,lista),[d,e])
 const base=tramo(a,lista),carga=tramo(c,lista)
 assert.equal(comprobarEncaje(base,carga,ficha),undefined)
 assert.match(comprobarEncaje(base,[...carga,f],ficha),/Máximo 5/)
 a.parent={shelves:[{clear:alto*5}]}
 assert.equal(comprobarEncaje(base,carga,ficha),undefined)
 a.parent.shelves[0].clear-=.01
 assert.match(comprobarEncaje(base,carga,ficha),/altura/)
 a.parent={puesto:'inclinado'}
 assert.match(comprobarEncaje(base,carga,ficha),/inclinado/)
})
test('Se protegen las macetas, lo que sobresale y las cosechas de la vereda',()=>{
 const a=caja(),b=caja()
 const motivo=()=>comprobarEncaje([a],[b],ficha)
 b.macetas=1
 assert.match(motivo(),/macetas/)
 b.macetas=0;a.macetas=1
 assert.match(motivo(),/macetas/)
 a.macetas=0;b.unidades=[{}]
 assert.match(motivo(),/afuera/)
 a.dentro=false;b.alturaCarga=.19
 assert.equal(motivo(),undefined)
 a.alturaCarga=.19
 assert.match(motivo(),/sobresale/)
})
test('Los planos antiguos y las pilas centradas son válidos. No se bifurcan ni admiten una sexta',()=>{
 const plano=[[idBandeja(0),null,0,5,0,7,1.2]]
 const fila=i=>[idBandeja(i),idBandeja(i-1),1,0,alto,0,0]
 const maceta=['vivero-0',idBandeja(0),0,.08,piso,.12,0]
 assert.ok(pilasValidas([...plano,maceta]))
 for(let i=1;i<maxPila;i++)plano.push(fila(i))
 assert.ok(pilasValidas([...plano].reverse()))
 for(const mal of [fila(5),maceta,[idBandeja(7),idBandeja(0),1,0,alto,0,0]])assert.ok(!pilasValidas([...plano,mal]))
 for(const [campo,valor] of [[1,idBandeja(4)],[2,0],[3,.01],[4,.4],[5,.1],[6,.4]]){
  const p=structuredClone(plano)
  p[2][campo]=valor
  assert.ok(!pilasValidas(p))
 }
})
test('El traslado actualiza el ambiente del grupo completo y conserva cada producto y su frescura',()=>{
 const e=diaDeFeria(),s=e.vivero,f=s.feria
 for(const color of ['azul','miel','uva'])entregarFeria(e,'cosechera.'+color)
 const grupo=f.bandejas.slice(2).map(b=>b.id),id=grupo[0]
 const mover=d=>operarFeria({e},{accion:'apoyar',id,grupo,...d})
 for(const datos of [{grupo:[id,id]},{grupo:[id,'ausente']},{grupo:[id,...grupo.slice(1),idBandeja(0),idBandeja(1)]},{puesto:'inclinado',nivel:0},{apiladas:6}])assert.throws(()=>mover(datos))
 mover({dentro:false})
 assert.ok(f.bandejas.slice(2).every(t=>!t.dentro))
 const fruta=f.puestos.baldes.cubos[2].pop()
 f.bandejas[4].unidades.push(fruta)
 assert.throws(()=>mover({dentro:true}))
 assert.ok(f.bandejas.slice(2).every(t=>!t.dentro))
 envejecer(s,10,{id,grupo,dentro:true})
 assert.equal(fruta.vida,1-60/fruta.duracion)
 assert.equal(f.puestos.baldes.cubos[2][0].vida,1-10/f.puestos.baldes.cubos[2][0].duracion)
 f.puestos.baldes.cubos[2].push(f.bandejas[4].unidades.pop())
 mover({dentro:true})
 assert.ok(f.bandejas.slice(2).every(t=>t.dentro))
 validarFeria(s)
})
