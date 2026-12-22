import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {huerto} from '../../src/vivero/escena.js'
import {proyectarCopa,reservaCopa} from '../../src/fotones/proyeccion.js'
import {sombrasCultivo} from '../../src/fotones/sombraCopa.js'

function hoja(x,y){
 const objeto=new T.Mesh(new T.PlaneGeometry(.21,.21).rotateX(-Math.PI/2))
 return {objeto,local:new T.Matrix4().makeTranslation(x,y,0),raiz:objeto}
}
function muestra(datos,u,v,c){
 const n=Math.sqrt(datos.length/4)
 return datos[4*(Math.floor(n*u)+n*Math.floor(n*v))+c]
}
test('Una hoja baja y una corola alta cubren sus propios perfiles, con aire entre ambas',()=>{
 const a=hoja(-.25,.1),b=hoja(.25,.9),datos=reservaCopa()
 const paso=proyectarCopa([a,b],1,1,0,datos)
 assert.equal(paso(1),false)
 assert.equal(paso(3),true)
 assert.equal(muestra(datos,.25,.5,0),255)
 assert.equal(muestra(datos,.25,.5,3),0)
 assert.equal(muestra(datos,.75,.5,3),255)
 assert.equal(muestra(datos,.75,.5,0),0)
 for(let c=0;c<4;c++)assert.equal(muestra(datos,.5,.5,c),0)
 b.objeto.visible=false
 proyectarCopa([a,b],1,1,0,datos)(10)
 assert.equal(muestra(datos,.75,.5,3),0)
})
test('El trabajo por tandas congela la pose de crecimiento y no altera la malla del juego',()=>{
 const a=hoja(0,.1),g=a.objeto.geometry,desde=g.attributes.position.clone(),datos=reservaCopa()
 for(let i=0;i<desde.count;i++)desde.setY(i,.8)
 g.morphAttributes.position=[desde]
 a.objeto.updateMorphTargets()
 a.objeto.morphTargetInfluences[0]=.5
 const paso=proyectarCopa([a],1,1,0,datos)
 paso(1)
 a.objeto.morphTargetInfluences[0]=0
 paso(1)
 for(const u of [.45,.55]){
  assert.equal(muestra(datos,u,.5,2),255)
  assert.equal(muestra(datos,u,.5,0),0)
 }
 assert.ok(Math.abs(g.attributes.position.getY(0))<1e-6)
})
function preparar(doble=false){
 const node=new T.Group()
 node.position.set(12,.3,4)
 const espacios=new Map([['sector-0',{o:{node},r:.18,x:0,z:0,y:.2}]])
 const h=huerto({espacios}),p={id:9,clave:'O001',edad:6,agua:61,semillaVisual:100,variante:0,manual:true}
 if(doble)p.acompanante={...p,id:10,clave:'F001'}
 const plantas={'sector-0':p}
 h.sincronizar({plantas})
 const fila=[{nivel:1},{nivel:1}],fuentes=[]
 const actualizar=sombrasCultivo(h.vistos,fuentes,{tienda:fila,invernadero:fila})
 const cam=new T.PerspectiveCamera()
 cam.position.set(12,1,3)
 function paso(hora=23,n=1){
  while(n-->0)actualizar(cam,hora,.05,{sol:1})
 }
 const planta=()=>h.vistos.get('sector-0')
 paso(23,50)
 return {h,cam,planta,p,plantas,fuentes,paso,fila}
}
function uniforms(m){
 const shader={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader}
 m.material.onBeforeCompile(shader)
 assert.match(shader.vertexShader,/aMaceta\*vec4\(transformed/)
 assert.ok(shader.fragmentShader.indexOf('outgoingLight*=mix')>0)
 return shader.uniforms
}
test('La tierra, las hojas y las flores comparten sombra y no duplican draws ni registros al cambiar de distancia',()=>{
 const {h,cam,planta,paso}=preparar(),v=planta()
 const u=uniforms(v.tierra),textura=u.mapaCopa.value
 assert.ok(textura.image.data.some(x=>x>0))
 assert.equal(uniforms(v.g.children[0]).mapaCopa.value,textura)
 const planta3d=v.ejemplares.get(9).children[0]
 assert.equal(uniforms(planta3d).mapaCopa.value,textura)
 const color=planta3d.geometry.attributes.color.array.slice(),version=textura.version
 cam.position.set(90,1,4);h.detalle(cam);paso(11,20)
 cam.position.set(12,1,3);h.detalle(cam);paso(23,20)
 assert.equal(textura.version,version)
 assert.deepEqual(planta3d.geometry.attributes.color.array,color)
 assert.equal(u.presenciaCopa.value,1)
})
test('La luz solar, la altura del foco, su espectro y el techo cambian la proyección sin volver a rasterizar',()=>{
 const {planta,fuentes,paso,fila}=preparar(),u=uniforms(planta().tierra)
 const haz=u.hazCopa.value,version=u.mapaCopa.value.version
 paso(9,25)
 assert.ok(haz.x>0)
 paso(17,25)
 assert.ok(haz.x<0)
 const l={altura:.56,equipo:'regleta',celdas:['sector-0']}
 const f={l,fuerza:.65,p:new T.Vector3(12,.5+l.altura,4.12),tono:0xffab4c}
 fuentes.push(f);paso(23,30)
 const bajo=haz.clone(),tinte=u.colorCopa.value
 assert.ok(tinte.r>tinte.b)
 l.altura=1.45;f.p.y=.5+l.altura;f.tono=0xb5daff
 paso(23,30)
 assert.ok(haz.z<bajo.z&&haz.w>bajo.w&&tinte.b>tinte.r)
 fuentes.length=0;fila[0].nivel=0;paso(23,30)
 assert.ok(haz.y>0)
 fila[1].nivel=0;paso(23,30)
 assert.ok(Math.abs(haz.y)<.00001&&tinte.r>0)
 assert.equal(u.mapaCopa.value.version,version)
})
test('Dos cultivos en el mismo contenedor, separación, crecimiento y venta sin sombras residuales',()=>{
 const {h,planta,paso,p,plantas}=preparar(true),v=planta()
 const u=uniforms(v.tierra),t=u.mapaCopa.value
 const ref=t.image.data.slice()
 v.ejemplares.get(10).visible=false
 paso()
 assert.equal(u.presenciaCopa.value,0)
 paso(23,60)
 assert.notDeepEqual(t.image.data,ref)
 v.ejemplares.get(9).visible=false;paso()
 assert.equal(u.presenciaCopa.value,0)
 for(const m of v.ejemplares.values())m.visible=true
 paso(23,60)
 assert.deepEqual(t.image.data,ref)
 p.edad+=.05;h.sincronizar({plantas});paso(23,20)
 assert.equal(uniforms(planta().tierra).mapaCopa.value,t)
 const previa=t.version
 h.paso(9);paso(23,40)
 assert.ok(t.version>previa)
 let bajas=0
 t.addEventListener('dispose',()=>bajas++)
 h.sincronizar({plantas:{}});paso(23,3)
 assert.equal(bajas,1)
})
