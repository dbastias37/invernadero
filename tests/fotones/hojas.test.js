import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {mostrarSintomas} from '../../src/fotones/hojas.js'
test('El cambio de pigmentación respeta el fruto, conserva la escala y es reversible',()=>{
 const raiz=new T.Group(),geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute([0,.07,0, .03,.1,.01],3))
 geom.setAttribute('color',new T.Float32BufferAttribute([.04,.45,.08, .9,.2,.1],3))
 const color=geom.attributes.color
 const inicial=color.array.slice()
 raiz.add(new T.Mesh(geom));raiz.scale.setScalar(.57)
 mostrarSintomas(raiz,-.8)
 assert.ok(raiz.scale.y>.57)
 assert.ok(color.getY(0)<inicial[1])
 mostrarSintomas(raiz,.45)
 assert.ok(color.getX(0)>inicial[0])
 assert.equal(color.getX(1),inicial[3])
 mostrarSintomas(raiz,0)
 assert.deepEqual(raiz.scale.toArray(),[.57,.57,.57])
 assert.deepEqual(color.array,inicial)
})
