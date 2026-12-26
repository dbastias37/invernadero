import test from 'node:test'
import assert from 'node:assert/strict'
import {enganche,anclaje,distancia,trama,recorrido} from '../../src/jardineras/trama.js'
import {paneles,macetas,producto,decodificar} from '../../src/jardineras/catalogo.js'
import {enredadera} from '../../src/jardineras/follaje.js'
import {perfiles,rutas,reloj,visible,podar,avanzarGuia} from '../../src/jardineras/guias.js'
import {medir,limpiar} from '../../src/estudio/malla.js'
import {modelo} from '../../src/jardineras/modelos.js'

test('20 macetas, 20 paneles y las 400 parejas se reconstruyen sin confundir el modelo cero con una pieza ausente',()=>{
 const ids=new Set()
 for(const m of [null,...macetas])for(const p of [null,...paneles]){
  if(!m&&!p)continue
  const q=producto(m?.i??null,p?.i??null)
  assert.deepEqual(decodificar(q.id),q)
  ids.add(q.id)
 }
 assert.equal(ids.size,440)
 for(const id of ['jardin.x.x','jardin.20.0','jardin.-1.0','jardin.00.00','jardin.1.3.1'])assert.equal(decodificar(id),undefined)
 for(const m of macetas){
  const {g}=modelo({maceta:m.i,panel:m.i})
  const r=medir(g)
  assert.ok(r.llamadas<=9&&r.medidas.every(Number.isFinite))
  limpiar(g)
 }
})
test('Desde cada anclaje la guía alterna caras y atraviesa exclusivamente vanos libres de listones',()=>{
 let cruces=0
 for(const p of paneles){
  const {lineas,superficie}=trama(p)
  for(let j=0;j<5;j++){
   const a=anclaje({panel:p.i,maceta:1,vasos:[0,1]},j)
   const ramas=recorrido(a,731)
   assert.equal(ramas.length,5)
   for(const r of ramas){
    assert.ok(r.pasos.length>=2)
    if(r.id)assert.ok(r.puntos[0].equals(ramas[0].puntos[ramas[0].dist.indexOf(r.nacimiento)]))
    assert.equal(new Set(r.pasos.map(s=>s.id)).size,r.pasos.length)
    for(const [i,{cara,indice:n}] of r.pasos.entries()){
     if(i)assert.equal(cara,-r.pasos[i-1].cara)
     const [q,c,d]=r.puntos.slice(n-1,n+2).map(q=>q.clone().add(a.origen))
     assert.ok(Math.abs(c.z)<1e-7&&cara*q.z>=superficie+.0059&&cara*d.z<=-superficie-.0059)
     // Toda la sección del tallo cabe en la abertura, incluso en diagonal.
     for(const b of [q,c,d])assert.ok(lineas.every(l=>distancia(b.x,b.y,l)>.006))
     for(let h=(r.id||i)?n-7:n-1;h<=n+1;h++){
      if(h===n)continue
      const z=Math.abs(r.puntos[h].z+a.origen.z)
      assert.ok(z>=superficie+.0059&&z<=.02701)
     }
     cruces++
    }
   }
  }
 }
 assert.ok(cruces>3000)
})
test('Ruta estable, poda con rebrote y malla única por especie',()=>{
 const f={id:1,soporte:2,panel:0,maceta:0},a=anclaje(f,1),s={jardineras:[f]}
 const p={id:77,clave:'O101',edad:7,agua:63,semillaVisual:811,lugar:'jardin-1-1'}
 const r=rutas(p,a)[0]
 assert.deepEqual(r,rutas(JSON.parse(JSON.stringify(p)),a)[0])
 assert.notDeepEqual(r.puntos,rutas({...p,semillaVisual:812},a)[0].puntos)
 assert.ok(podar(s,f,p,{id:p.id,rama:0,nudo:13}))
 assert.equal(visible(r,p,reloj(p)),r.dist[13])
 assert.equal(podar(s,f,p,{id:p.id,rama:0,nudo:13}),undefined)
 avanzarGuia(s,p,0,100)
 assert.equal(visible(r,p,reloj(p)),r.dist[13])
 avanzarGuia(s,p,99,100)
 assert.ok(visible(r,p,reloj(p))>r.dist[13])
 for(const clave of Object.keys(perfiles)){
  const q={...p,clave,edad:1,vigorGuia:0,recortesGuia:null}
  const guia=enredadera(q,a)
  guia.pintar()
  const mesh=guia.g.children[0],geo=mesh.geometry
  let anterior=0
  for(const edad of [1,1.1,2.2,3,4,4.34,5,6,7]){
   guia.actualizar({...q,edad});guia.avanzar(1)
   assert.equal(geo,mesh.geometry)
   const pos=geo.attributes.position
   let largo=0
   for(let i=0;i<pos.count;i+=7)largo+=Math.abs(pos.getX(i))+Math.abs(pos.getY(i))
   assert.ok(Number.isFinite(largo))
   // La aparición de flores no desplaza el primer segmento.
   if(edad>=2.2){if(anterior)assert.equal(pos.getY(7),anterior);anterior=pos.getY(7)}
  }
  assert.equal(medir(guia.g).llamadas,1);limpiar(guia.g)
 }
})
test('Los 20 paneles sueltos admiten dos macetas y las guías parten sobre la boca del recipiente',()=>{
 for(const panel of paneles){
  const f={maceta:null,panel:panel.i,vasos:[0,44]}
  for(const j of [3,4]){
   const {nudo,y}=enganche(f,j),a=anclaje(f,j)
   assert.ok(y>.21&&trama(panel).lineas.some(l=>distancia(nudo.x,nudo.y,l)<0))
   const r=recorrido(a,441)[0]
   assert.ok(r.puntos.slice(1,r.pasos[0].indice+1).every(q=>q.y>0))
  }
 }
})

test('El follaje se mantiene junto al soporte y deja aire en ambas caras y en el marco',()=>{
 for(const p of paneles){
  const a=anclaje({panel:p.i,maceta:0},1)
  const {lineas,marcos,superficie}=trama(p)
  const guia=enredadera({id:1,edad:7,agua:67,clave:['O101','O060','F095','F100'][p.i%4],semillaVisual:72},a)
  guia.pintar()
  const pos=guia.g.children[0].geometry.attributes.position
  let cerca=0,n=0
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i)+a.origen.x,y=pos.getY(i)+a.origen.y,z=pos.getZ(i)+a.origen.z
   if(y>.28){
    if(Math.abs(z)<.065)cerca++
    n++
   }
   if(Math.abs(z)>.022)continue
   for(const l of Math.abs(z)>superficie+.001?marcos:lineas){
    if(Math.abs(z-l.z)<(l.marco?.021:.0045)+.001)assert.ok(distancia(x,y,l)>.001,p.nombre)
   }
  }
  assert.ok(cerca>.85*n,p.nombre)
  limpiar(guia.g)
 }
})
