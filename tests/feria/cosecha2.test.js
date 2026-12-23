import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {catalogo} from '../../src/vivero/catalogo.js'
import {comestible,fase,envejecer,iniciarVida} from '../../src/feria/producto.js'
import {esculpir,fruta,presentarLote} from '../../src/feria/cosecha2.js'

const productos=catalogo.filter(p=>comestible(p.clave))
test('Cada variedad mantiene la topología, se apoya en el piso y cabe en una celda al envejecer',()=>{
 assert.ok(productos.length>=105)
 for(const {clave,formas} of productos){
  let anterior
  for(let variante=0;variante<formas.length;variante++){
   let base
   for(const vida of [1,.55,.22,0]){
    const g=esculpir({clave,vida,variante,gramos:148}).geometry
    const {position,color,normal,piel}=g.attributes
    const id=clave+' / '+variante+' / '+vida
    for(const a of [position,color,normal,piel]){
     assert.equal(a.count,position.count,id)
     assert.ok(a.array.every(Number.isFinite),id)
    }
    assert.equal(g.boundingBox.min.y,0,id)
    assert.ok(g.boundingBox.max.y>0,id)
    for(let i=0;i<position.count;i++)if(Math.hypot(position.getX(i),position.getZ(i))*1.08>.09095)assert.fail(id+' fuera del apoyo')
    if(vida===1){
     base=g
     if(anterior)assert.ok(['color','position'].some(k=>!anterior.attributes[k].array.every((x,i)=>x===g.attributes[k].array[i])),id+' sin variación')
     anterior=g
    }else{
     assert.equal(g.index.count,base.index.count,id)
     assert.equal(position.count,base.attributes.position.count,id)
     assert.notDeepEqual(base.attributes.color.array,color.array,id)
    }
    if(vida===0)assert.ok(piel.array.some((v,i)=>i%3===0&&v>.4),id+' sin deterioro visible')
    g.dispose()
   }
  }
 }
})
test('Una pieza en dos recipientes comparte geometría y conserva una transformación independiente',()=>{
 const u={clave:'F019',vida:1,gramos:149},a=fruta(u),b=fruta(u)
 assert.notEqual(a,b)
 assert.equal(a.children.length,1)
 assert.equal(a.children[0].geometry,b.children[0].geometry)
 assert.notEqual(a.children[0].geometry,fruta({...u,vida:0}).children[0].geometry)
 assert.notEqual(a.children[0].geometry,fruta({...u,gramos:150}).children[0].geometry)
})
test('El canasto respeta la vida individual, los descartes y el cierre del lote',()=>{
 const lote={clave:'F019',alimento:true,origen:'prueba',tipo:'papas',unidades:[{id:'a',gramos:145},{id:'b',gramos:160}]}
 for(const u of lote.unidades)iniciarVida(u,lote)
 const g=new T.Group()
 assert.ok(presentarLote(g,lote))
 assert.equal(g.children[0].children.length,2)
 const primera=g.children[0].children[0]
 presentarLote(g,lote)
 assert.equal(g.children[0].children[0],primera)
 lote.unidades[0].vida=.0001
 envejecer({cosecha:[lote]},10)
 assert.deepEqual(lote.unidades.map(fase),[3,0])
 presentarLote(g,lote)
 assert.notEqual(g.children[0].children[0],primera)
 lote.unidades.shift()
 presentarLote(g,lote)
 assert.equal(g.children[0].children.length,1)
 lote.cerrado=true
 assert.equal(presentarLote(g,lote),false)
 assert.equal(g.children[0].visible,false)
})
