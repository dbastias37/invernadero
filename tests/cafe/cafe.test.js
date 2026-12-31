import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,Group} from 'three'
import {semillero} from '../campana/avanzada.js'
import {repartir,abrirCaja} from '../proveedor/repartir.js'
import {listado} from '../../src/prologo/ofertas.js'
import fotos from '../../src/cafe/miniaturas.json' with {type:'json'}
import {taza,vidrio,vaso,jarra,lleno,marca,liquido} from '../../src/cafe/liquido.js'
import {avanzar,beber,preparar,servir,mesaValida,nivelJarra,nuevaCafetera} from '../../src/cafe/motor.js'

test('Equipos incluye la cafetera, con foto, 20 tazones distintos y una entrega única por local',()=>{
 const {j}=semillero()
 const oferta=()=>listado(j.leer()).find(p=>p.id==='cafetera')
 assert.equal(oferta().categoria,'Equipos')
 assert.equal(oferta().precio,39990)
 assert.ok(fotos.cafetera)
 const opciones=Array.from({length:20},(_,i)=>fotos['tazon'+i])
 assert.ok(opciones.every(Boolean))
 assert.equal(new Set(opciones).size,20)
 const pedir=()=>j.accion('encargarInsumos',{lineas:[oferta()],revision:j.leer().revision})
 assert.ok(pedir().ok)
 assert.ok(!pedir().ok)
 assert.ok(j.accion('vivero',{orden:{tipo:'tiempo',segundos:180}}).ok)
 repartir(j)
 abrirCaja(j,j.leer().envios.at(-1))
 assert.equal(j.leer().mundo.compras.cafetera,1)
 assert.ok(oferta().bloqueada)
})
test('Piso, traslado y recarga de campaña conservan el avance. El café solo se prepara en mesones',()=>{
 for(const type of ['notebook','mesa','vitrina','exhibidor','caja'])assert.ok(mesaValida({kind:'large',type}))
 for(const o of [null,{kind:'large',type:'repisa'},{kind:'small',type:'notebook'},{kind:'large',type:'cultivo'}])assert.ok(!mesaValida(o))
 let c=nuevaCafetera()
 assert.ok(!preparar(c,false))
 assert.ok(preparar(c,true))
 assert.ok(!avanzar(c,15,true))
 assert.equal(nivelJarra(c),.5)
 c=JSON.parse(JSON.stringify(c))
 assert.ok(!avanzar(c,40,false))
 assert.equal(nivelJarra(c),.5)
 assert.ok(!avanzar(c,14.9,true))
 assert.ok(avanzar(c,.1,true))
 assert.ok(!avanzar(c,1,true))
 assert.equal(nivelJarra(c),1)
 assert.ok(!servir(c,true))
})
test('Tres jarras seguidas sin insumos, cuatro porciones por ciclo y cinco sorbos por porción',()=>{
 const c=nuevaCafetera()
 for(let tanda=0;tanda<3;tanda++){
  assert.ok(preparar(c,true))
  assert.ok(!preparar(c,true))
  assert.ok(avanzar(c,30,true))
  if(!tanda)c.tazon=0
  assert.ok(!preparar(c,true))
  for(let i=3;i>=0;i--){
   assert.ok(!servir(c,false))
   assert.ok(servir(c,true))
   assert.ok(!servir(c,true))
   assert.equal(nivelJarra(c),i/4)
   for(let k=5;k>0;k--){
    assert.equal(c.quedan,k)
    assert.ok(beber(c))
   }
   assert.ok(!beber(c))
  }
  assert.ok(!servir(c,true))
 }
})
test('El café alcanza el borde a ángulos crecientes y conserva un plano horizontal dentro del recipiente',()=>{
 for(const [perfil,medida,fraccion] of [[taza,vaso,lleno],[vidrio,jarra,marca]]){
  const g=new Group(),llenar=liquido(g,perfil,null)
  const [r,y]=perfil.at(-1)
  let anterior=0
  for(let i=20;i>=1;i--){
   const f=fraccion*i/20,a=medida.inclinacion(f)
   assert.ok(a>anterior)
   anterior=a
   for(const t of [0,.5,1]){
    const cos=Math.cos(t*a),sen=Math.sin(t*a),h=medida.altura(f,cos,sen)
    assert.ok(Math.abs(medida.volumen(h,cos,sen)-f)<.0001)
    if(t===1)assert.ok(Math.abs(h-(cos*y-sen*r))<.0001)
    const normal=perfil===taza?new Vector3(0,cos,-sen):new Vector3(sen,cos,0)
    llenar(f,normal)
    const geo=g.children[0].geometry
    assert.ok(geo.drawRange.count>=9)
    for(let k=0;k<geo.drawRange.count;k++){
     const p=new Vector3().fromBufferAttribute(geo.attributes.position,geo.index.getX(k))
     assert.ok(Math.abs(normal.dot(p)-h)<1e-6)
     assert.ok(p.y>=perfil[0][1]-1e-6&&p.y<=y+1e-6)
    }
   }
  }
  llenar(0,new Vector3(0,1,0))
  assert.ok(g.children.every(n=>!n.visible))
 }
})
