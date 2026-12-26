import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {nueva,operar} from '../../src/vivero/motor.js'
import {crearCampana} from '../../src/campana/index.js'
import {semillero} from '../campana/avanzada.js'
import {nuevoMedio,listo,lleno} from '../../src/huerto/medio.js'
import {macetas,recibir,producto,plazas} from '../../src/jardineras/catalogo.js'
import {contenido,volumenJardin} from '../../src/jardineras/sustrato.js'
import {crearLecho} from '../../src/jardineras/lecho.js'
import {limpiar} from '../../src/estudio/malla.js'
import {sitio} from '../../src/jardineras/trama.js'

function preparar(){
 const s=nueva(),f=recibir(s,producto(19,1))
 f.pos={x:3.9,z:5.2,a:0};f.vasos[0]=0
 s.medio=nuevoMedio();s.medio.apertura=true;s.lotes['O001-0']=4
 const ks=plazas(f)
 const hacer=(s,tipo,i,datos={})=>operar(s,{tipo,manual:true,lugar:ks[i],...datos},[...ks,'vivero-0'])
 return {s,f,ks,hacer}
}
for(let i=0;i<3;i++)test('Un llenado de 9 L desde '+['izquierda','centro','derecha'][i]+', una pasada y una planta',()=>{
 let {s,ks,hacer}=preparar()
 const otro=(i+1)%3
 const r=hacer(s,'verterTierra',i,{ml:8999})
 assert.ok(r.ok);s=JSON.parse(JSON.stringify(r.s))
 assert.equal(s.sustrato,1001)
 assert.equal(s.jardineras[0].origenTierra,i)
 assert.equal(contenido(s,s.jardineras[0]).ml,8999)
 for(let j=0;j<3;j++){
  assert.ok(!lleno(s.medio,ks[j]))
  assert.ok(!hacer(s,'alisar',j).ok)
 }
 s=hacer(s,'verterTierra',otro,{ml:4000}).s
 assert.equal(s.sustrato,1000)
 assert.ok(!hacer(s,'verterTierra',i,{ml:15}).ok)
 assert.ok(!hacer(s,'plantar',otro,{clave:'O001'}).ok)
 s=hacer(s,'alisar',otro).s
 assert.ok(ks.slice(0,3).every(k=>listo(s.medio,k)))
 assert.equal(s.medio.suelos[ks[3]],undefined)
 assert.ok(!hacer(s,'alisar',i).ok)
 s=hacer(s,'plantar',i,{clave:'O001'}).s
 assert.equal(s.plantas[ks[i]].clave,'O001')
 assert.equal(contenido(s,s.jardineras[0]).ml,9000)
 assert.equal(Object.keys(s.medio.suelos).length,2)
 assert.ok(listo(s.medio,ks[otro]))
 s=hacer(s,'verterAgua',i,{id:1,herramienta:'spray',ml:310}).s
 assert.ok(s.plantas[ks[i]].agua>40)
 assert.equal(s.medio.suelos[ks[otro]].agua,0)
 s.plantas[ks[i]].edad=4
 s.medio.suelos['vivero-0']={ml:1000,llano:true,agua:50}
 const paso=hacer(s,'trasplantar',i,{id:1,destino:'vivero-0'})
 assert.ok(paso.ok,paso.mensaje)
 assert.equal(paso.s.sustrato,1000)
 assert.ok(ks.slice(0,3).every(k=>listo(paso.s.medio,k)))
})
test('Se interrumpe al agotar el saco, se retoma en otra plaza y no se usan los colgantes',()=>{
 let {s,hacer,ks}=preparar()
 s.sustrato=50;s.medio.mezcla=350
 s=hacer(s,'verterTierra',2,{ml:10000}).s
 assert.equal(s.sustrato+s.medio.mezcla,0)
 assert.equal(contenido(s,s.jardineras[0]).ml,400)
 assert.ok(!hacer(s,'verterTierra',0,{ml:10000}).ok)
 s=hacer(s,'verterTierra',0,{ml:10000,ilimitado:true}).s
 assert.equal(s.sustrato,0)
 assert.equal(contenido(s,s.jardineras[0]).ml,9000)
 s=hacer(s,'verterTierra',3,{ml:10000,ilimitado:true}).s
 assert.equal(s.medio.suelos[ks[3]].ml,1000)
 assert.equal(hacer(s,'alisar',1).s.medio.suelos[ks[3]].llano,false)
})
test('Una partida antigua conserva la planta o el vertido parcial y la humedad local',()=>{
 const {almacen}=semillero()
 const datos=JSON.parse(almacen.dato),s=datos.vivero
 s.medio=nuevoMedio();s.medio.apertura=true
 const a=recibir(s,producto(19,1)),b=recibir(s,producto(0,null)),c=recibir(s,producto(3,null))
 const [x,y,z]=plazas(a),[,medio]=plazas(b),[otro]=plazas(c)
 s.plantas[y]={...s.plantas['vivero-0'],lugar:y,id:++s.serie}
 s.medio.suelos[x]={ml:3000,agua:47,llano:true}
 s.medio.suelos[medio]={ml:1453,agua:0,llano:false}
 s.medio.suelos[otro]={ml:3000,agua:0,llano:false}
 almacen.dato=JSON.stringify(datos)
 const v=crearCampana({almacen}).leer().vivero
 assert.equal(v.plantas[y].id,s.serie)
 assert.equal(v.medio.suelos[x].agua,47)
 assert.ok(listo(v.medio,z)&&listo(v.medio,x))
 assert.equal(v.sustrato,s.sustrato)
 assert.deepEqual(v.jardineras.map(f=>contenido(v,f).ml),[9000,1453,9000])
 assert.ok(!listo(v.medio,otro))
})
test('Los 20 perfiles comparten una sola superficie, con taludes distintos e idéntico nivel final',()=>{
 for(const m of macetas){
  const g=new Group(),f={maceta:m.i,id:12},lecho=crearLecho(g,f)
  const {h,base}=sitio(f,1),geo=lecho.suelo.geometry,pos=geo.attributes.position
  let final
  for(let origen=0;origen<3;origen++){
   lecho.pintar(0,origen)
   assert.equal(lecho.suelo.visible,false)
   lecho.pintar(1550,origen)
   assert.ok(lecho.altura(origen)>lecho.altura((origen+1)%3)+.04)
   const y=Array.from({length:pos.count},(_,i)=>pos.getY(i))
   lecho.pintar(5600,origen)
   assert.ok(y.every((a,i)=>pos.getY(i)>=a-.00001&&pos.getY(i)<m.h))
   lecho.pintar(volumenJardin,origen,1)
   assert.equal(g.children.length,1)
   for(let i=0;i<pos.count;i++)assert.ok(Math.abs(pos.getY(i)-h)<.0043&&pos.getY(i)>base)
   if(final)assert.deepEqual(pos.array,final)
   final=pos.array.slice()
   const version=pos.version
   lecho.pintar(volumenJardin,origen,1,[41,3,50])
   assert.equal(pos.version,version)
  }
  limpiar(g)
 }
})
