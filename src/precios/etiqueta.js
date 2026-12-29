import {rotular} from '../idioma/impresion.js'
import {lienzoImpreso,texturaImpresa} from '../impresion.js'
import {fuenteRotulo} from '../rotulos.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const clp=new Intl.NumberFormat('es-CL',{maximumFractionDigits:0})
const alto=.625, tope=.085

// Tinta en una sola cara. El reverso, los cantos y la perforación son de cartón.
function imprimir(precio){
 const papel=lienzoImpreso(512,320,768)
 const c=papel.getContext('2d')
 c.fillStyle='#ffedc8'
 c.fillRect(0,0,512,320)
 let semilla=35
 const azar=()=>((semilla=Math.imul(semilla,16807)>>>0)/4294967296)
 for(let i=0;i<4400;i++){
  c.fillStyle=i%3?'#ac734317':'#fffdf892'
  c.fillRect(azar()*512,azar()*320,1+azar()*3,1)
 }
 c.lineWidth=3
 c.strokeStyle='#b57d4c'
 c.lineJoin='round'
 c.beginPath()
 for(const [x,y] of [[14,68],[68,14],[444,14],[498,68],[498,306],[14,306]])c.lineTo(x,y)
 c.closePath()
 c.stroke()

 // Dos ramitas de la florería, a ambos lados del ojal de latón.
 c.fillStyle='#30614b'
 for(const lado of [-1,1]){
  c.save()
  c.translate(256,46)
  c.scale(lado,1)
  c.strokeStyle='#416745'
  c.beginPath()
  c.moveTo(45,0)
  c.quadraticCurveTo(106,14,176,-2)
  c.stroke()
  for(const [x,y,giro] of [[67,5,-.48],[78,6,.57],[109,6,-.55],[127,4,.42],[147,1,-.54]]){
   c.save()
   c.translate(x,y)
   c.rotate(giro)
   c.beginPath()
   c.moveTo(0,0)
   c.bezierCurveTo(10,-9,26,-8,37,0)
   c.bezierCurveTo(22,11,13,9,0,0)
   c.fill()
   c.restore()
  }
  c.restore()
 }
 c.fillStyle='#102f28'
 c.font=fuenteRotulo(146)
 c.textAlign='center'
 const texto='$'+clp.format(precio)
 const metrica=c.measureText(rotular(texto))
 c.fillText(rotular(texto),256,173+(metrica.actualBoundingBoxAscent-metrica.actualBoundingBoxDescent)/2,451)
 c.fillStyle='#bd5c34'
 c.fillRect(110,269,122,3)
 c.fillRect(280,269,122,3)
 c.translate(256,270)
 c.rotate(Math.PI/4)
 c.fillRect(-8,-8,16,16)
 return texturaImpresa(papel)
}

function carton(){
 const y=tope-alto
 const s=new T.Shape()
 s.moveTo(-.5,y+.034)
 s.lineTo(-.5,tope-.12)
 s.lineTo(-.38,tope)
 s.lineTo(.38,tope)
 s.lineTo(.5,tope-.12)
 s.lineTo(.5,y+.034)
 s.quadraticCurveTo(.5,y,.466,y)
 s.lineTo(-.466,y)
 s.quadraticCurveTo(-.5,y,-.5,y+.034)
 const ojal=new T.Path()
 ojal.absarc(0,0,.033,0,2*Math.PI,false)
 s.holes.push(ojal)
 return s
}

// Radio local a la altura de la cuerda. El pliegue tiene nueve caras planas.
function borde(tipo,r,a,y){
 if(tipo==='pliegue'){
  const paso=Math.PI*2/9
  const fase=a-Math.floor(a/paso)*paso
  return r*(1-.15*(y-.51)/.49)*Math.cos(paso/2)/Math.cos(fase-paso/2)
 }
 if(tipo==='trenza')return r+.01
 if(tipo==='surco')return r*.99+.004
 return r
}

function cordel(tipo,radio,altura,angulo,ancho,separacion){
 const partes=[]
 const tubo=(p,n,r)=>partes.push(new T.TubeGeometry(
  new T.CatmullRomCurve3(p.map(a=>new T.Vector3(...a))),n,r,6,false))
 // Cada vuelta toma una altura distinta y vuelve al nudo.
 for(const lado of [-1,1]){
  const vuelta=[]
  for(let i=0;i<=72;i++){
   const a=i*Math.PI/36
   const y=lado*.013*(1-Math.cos(a))+.014*Math.sin(a)
   const r=(borde(tipo,radio,angulo+a,.923+y*ancho/altura)+.0014)/ancho
   vuelta.push([r*Math.sin(a),y,r*Math.cos(a)])
  }
  tubo(vuelta,72,.011)
 }
 const z=(borde(tipo,radio,angulo,.923)+.0014)/ancho
 const f=separacion/ancho-z
 function hilo(p,n=16,r=.011){tubo(p.map(([x,y,d])=>[x,y,d+z]),n,r)}
 // La hebra baja por detrás, atraviesa la tarjeta y sube por delante.
 hilo([[0,0,.006],[-.024,-.073,f-.046],[-.006,-.186,f-.031],
  [0,-.19,f],[.004,-.18,f+.033],[.026,-.088,f+.022],[.006,0,.01]],24)
 for(const lado of [-1,1]){
  const a=lado
  hilo([[0,-.009,.02],[a*.067,.023,.022],[a*.164,.025,.016],
   [a*.17,-.008,.023],[a*.085,-.028,.03],[0,.009,.014]])
  hilo([[0,.012,.019],[a*.063,-.046,.034],[a*.119,-.054,.042],
   [a*.18,-.096+.016*a,.044]],10)
 }
 hilo([[-.022,.012,.002],[-.022,-.014,.032],[.009,-.017,.047],[.021,.012,.028],
  [.003,.022,.012],[-.012,-.014,.009],[.009,-.02,.035]],20,.015)
 const unido=mergeGeometries(partes)
 for(const p of partes)p.dispose()
 return unido
}

export function crearEtiqueta({radio,altura,precio,angulo=0,tipo}){
 const raiz=new T.Group()
 raiz.name='Etiqueta de precio'
 raiz.rotation.y=angulo
 const ancho=Math.min(1.44*radio,.98*altura,.185)
 const separacion=radio+(tipo==='trenza'?.02:.009)
 const nudo=new T.Group(),tarjeta=new T.Group()
 raiz.add(nudo)
 nudo.position.y=altura*.923
 nudo.scale.setScalar(ancho)
 nudo.add(tarjeta)
 tarjeta.position.set(0,-.19,separacion/ancho)
 tarjeta.rotation.set(-.22,0,-.046)
 function pieza(padre,geo,opciones){
  const m=new T.Mesh(geo,new T.MeshStandardMaterial(opciones))
  m.castShadow=true
  m.receiveShadow=true
  padre.add(m)
  return m
 }
 pieza(nudo,cordel(tipo,radio,altura,angulo,ancho,separacion),{color:0xd8a35f,roughness:1})
 const forma=carton()
 pieza(tarjeta,new T.ExtrudeGeometry(forma,{depth:.009,bevelEnabled:false,curveSegments:8}),
  {color:0xd2a468,roughness:1}).position.z=-.01
 const impresion=new T.ShapeGeometry(forma,8)
 const {position,uv}=impresion.attributes
 for(let i=0;i<uv.count;i++)uv.setXY(i,.5+position.getX(i),1+(position.getY(i)-tope)/alto)
 const map=imprimir(precio)
 pieza(tarjeta,impresion,{map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.25,roughness:1}).castShadow=false
 pieza(tarjeta,new T.TorusGeometry(.036,.009,8,24),{color:0xb7793c,roughness:.38,metalness:.38}).position.z=-.002
 function destruir(){
  raiz.removeFromParent()
  raiz.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})
  map.dispose()
  raiz.clear()
 }
 return {raiz,destruir}
}
