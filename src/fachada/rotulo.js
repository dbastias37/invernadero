// La cara del menú y el volumen del canal usan el mismo subconjunto de glifos.
// Los tres TTF se incluyen con su licencia OFL en letras.json.
/*! opentype.js 1.3.4 | (c) Frederik De Bleser and other contributors
 * MIT License | https://opentype.js.org | Includes tiny-inflate by Devon Govett
 * and string.prototype.codepointat by Mathias Bynens.
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 * The above copyright notice and this permission notice shall be included in
 * all copies or substantial portions of the Software.
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 * THE SOFTWARE. */
import {TTFLoader} from 'three/addons/loaders/TTFLoader.js'
import {Font} from 'three/addons/loaders/FontLoader.js'
import {T,group,geom,standard,pi,box,batch,ball} from '../art.js'
import {patronNombre} from '../campana/nombre.js'
import tipos from './letras.json' with {type:'json'}

export const fuentes=[
 {id:'jardin',nombre:'Jardín',css:'JardinHoja'},
 {id:'romance',nombre:'Romance',css:'RomanceHoja'},
 {id:'tinta',nombre:'Tinta',css:'TintaHoja'}
]
export {patronNombre}
const modelos=new Map(),datos=new Map()
for(const {id,css} of fuentes){
 const bytes=Uint8Array.from(atob(tipos[id]),c=>c.charCodeAt(0)).buffer
 datos.set(id,bytes)
 if(typeof FontFace!=='undefined'&&document.fonts){
  if(id==='jardin'&&document.getElementById('tiposInvernadero'))continue
  const cara=new FontFace(css,bytes)
  document.fonts.add(cara)
  cara.load().catch(()=>document.fonts.delete(cara))
 }
}
function fuente(id){
 if(!datos.has(id))id=fuentes[0].id
 if(!modelos.has(id)){
  const data=new TTFLoader().parse(datos.get(id))
  modelos.set(id,new Font(data))
 }
 return modelos.get(id)
}
// Un solo volumen por cartel, centrado sobre los extremos del contorno real
// (incluidas las tildes). El fondo de cada contraforma queda hueco.
function letras(nombre,tipo){
 const font=fuente(tipo),formas=font.generateShapes(nombre,1)
 const geo=new T.ExtrudeGeometry(formas,{depth:.063,curveSegments:3,bevelEnabled:true,bevelSegments:1,bevelThickness:.005,bevelSize:.004})
 geo.computeBoundingBox()
 const {min,max}=geo.boundingBox
 const escala=Math.min(7.15/(max.x-min.x),.482/(max.y-min.y),.82)
 geo.translate(-(min.x+max.x)/2,-(min.y+max.y)/2,0)
 geo.scale(escala,escala,1)
 geo.clearGroups()
 // ExtrudeGeometry crea grupos por contorno. Repartir los índices solo una
 // vez permite dos llamadas de dibujo, aunque el nombre tenga 26 caracteres.
 const caras=[],costados=[],n=geo.getAttribute('normal')
 for(let i=0;i<n.count;i+=3)(Math.abs(n.getZ(i))>.99?caras:costados).push(i,i+1,i+2)
 geo.setIndex(caras.concat(costados))
 geo.addGroup(0,caras.length,0)
 geo.addGroup(caras.length,costados.length,1)
 return geo
}
// Los contornos de los tres alfabetos decorativos sólo cubren caracteres
// latinos. Para los demás caracteres, imprimir la cara y el relieve en alta resolución.
function letrasImpresas(nombre,tipo){
 const lienzo=document.createElement('canvas'),b=lienzo.getContext('2d')
 const familia=fuentes.find(f=>f.id===tipo)?.css||fuentes[0].css
 const estilo='180px '+familia+', FlorSC, sans-serif'
 b.font=estilo
 lienzo.width=Math.min(3072,Math.ceil(b.measureText(nombre).width)+36)
 lienzo.height=224
 b.font=estilo;b.textBaseline='middle';b.textAlign='center';b.fillStyle='white'
 b.fillText(nombre,lienzo.width/2,112,lienzo.width-24)
 const mapa=new T.CanvasTexture(lienzo)
 mapa.anisotropy=4
 const w=Math.min(7.15,lienzo.width/354)
 const geo=new T.PlaneGeometry(w,w*lienzo.height/lienzo.width)
 geo.computeBoundingBox()
 return {mapa,geo}
}
export function crearRotulo(scene){
 const cartel=group(scene,-.24,2.847,4.8)
 cartel.rotation.y=-pi/2
 const cara=standard(0xffedb6,{metalness:.13,roughness:.37,emissive:0xffbb49,emissiveIntensity:.28})
 const canto=standard(0xb06b31,{metalness:.42,roughness:.43})
 const viejo=standard(0xcdad80,{metalness:.28,roughness:.69})
 const sombra=standard(0x153835)
 const separadores=group(cartel)
 const remates=[]
 for(const s of [-1,1]){
  const detalle=group(separadores)
  box(detalle,0xf7d18d,s*.035,0,-.006,.069,.069,.023).rotation.z=pi/4
  for(let j=0;j<3;j++)ball(detalle,0xe9be7a,s*(.15+j*.12),.055,-.009,.055,.022,.017,8).rotation.z=s*.59
  batch(detalle)
  const regla=box(separadores,0xe1b768,0,0,-.006,1,.011,.016)
  remates.push({s,detalle,regla})
 }
 let actual='',malla,relieve
 const placa=scene.getObjectByName('Placa del mostrador')?.material?.map
 return function rotular(nombre,tipo,restaurada,sede){
  cartel.scale.x=sede==='pasaje'?.752:1
  nombre=nombre?.trim().normalize('NFC')
  const antiguo=!restaurada&&!nombre
  if(antiguo)nombre='Florería'
  else if(!nombre||!patronNombre.test(nombre))nombre='Florería'
  tipo=antiguo?'romance':tipo
  const clave=[nombre,tipo,antiguo].join('/')
  if(clave===actual)return
  actual=clave
  if(placa){
   const pintar=()=>{
    if(actual!==clave)return
    const {width:w,height:h}=placa.image,b=placa.image.getContext('2d')
    const familia=fuentes.find(f=>f.id===tipo)?.css||fuentes[0].css
    b.clearRect(0,0,w,h)
    b.font=(h*.83)+'px '+familia+', FlorSC, Georgia, serif'
    b.textBaseline='middle';b.textAlign='center';b.fillStyle='#f8d598'
    b.fillText(nombre,w/2,h*.5,w*.96)
    placa.needsUpdate=true
   }
   pintar()
   if(document.fonts?.status==='loading')document.fonts.ready.then(pintar)
  }
  if(malla){
   if(malla.material.map?.isTexture){
    malla.material.map.dispose()
    malla.material.dispose();relieve.material.dispose()
   }
   malla.geometry.dispose()
   cartel.remove(malla,relieve)
  }
  const impreso=/[\p{Script=Han}çÇâÂäÄàÀèÈëËêÊîÎïÏôÔöÖûÛùÙÿŸœŒæÆ’\u3041-\u3096\u30a1-\u30faー々・]/u.test(nombre)?letrasImpresas(nombre,tipo):null
  const geo=impreso?.geo||letras(nombre,tipo)
  const imprimir=m=>Object.assign(m.clone(),{map:impreso.mapa,alphaTest:.4})
  malla=new T.Mesh(geo,impreso?imprimir(cara):[antiguo?viejo:cara,canto])
  if(impreso)malla.position.z=.045
  malla.name='Letras de canal · '+nombre
  malla.castShadow=malla.receiveShadow=true
  cartel.add(malla)
  relieve=geom(cartel,geo,impreso?imprimir(sombra):sombra,.008,-.016,impreso ? .02 : -.033)
  relieve.castShadow=false
  // La moldura se abre hacia los extremos en los nombres largos.
  const ancho=geo.boundingBox.max.x*2
  const inicio=ancho/2+.22,largo=3.93-inicio
  separadores.visible=largo>.55
  for(const {s,detalle,regla} of remates){
   detalle.position.x=inicio*s
   regla.position.x=(inicio+.13+largo/2)*s
   regla.scale.x=largo
  }
 }
}
