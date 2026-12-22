import {circuitosTecho} from '../fotones/filas.js'
import {T,pi,geom,group,box,cyl,ring,tube,ball,beam,batch,glass,pane,lime,green,pine,copper,iron,texture,standard} from '../art.js'
import {house,end} from '../level.js'
import {ajustarTestero} from '../physics.js'

const {x:inicio,alero:e,cumbreraY:cima,cumbreraZ:mitad,largoModuloX:paso,modulosIniciales:inicial,panosTestero:n,fondoZ:d}=house
const metal=0x466960,claro=0xacc5af
const angulo=Math.atan2(cima-e,mitad),tramo=Math.hypot(cima-e,mitad)
const vidrio=transmision=>{
 const m=glass.clone()
 m.uniforms.day=glass.uniforms.day
 m.uniforms.lluvia=glass.uniforms.lluvia;m.uniforms.tiempo=glass.uniforms.tiempo
 // El vidrio antiguo dispersa más luz y refleja una película cálida.
 m.fragmentShader=m.fragmentShader.replace('gl_FragColor=vec4(tint,.034+.19*f+edge*(.025+dust*.105)+shine);',
  'gl_FragColor=vec4(mix(tint,vec3(.76,.72,.51),'+((.86-transmision)*1.55).toFixed(3)+'),'+(.024+(.86-transmision)*.32).toFixed(3)+'+.19*f+edge*(.025+dust*.105)+shine);')
 return m
}
const acabados=new Map([.62,.76,.86].map(t=>[t,vidrio(t)]))
const malla=texture(64,64,(b,w,h)=>{
 b.fillStyle='#95ada1'
 for(let x=0;x<w;x+=8)b.fillRect(x,0,2,h)
 for(let y=0;y<h;y+=8)b.fillRect(0,y,w,2)
})
malla.repeat.set(4,16)
const tejido=standard(0x779587,{map:malla,side:T.DoubleSide,alphaTest:.45})
function cortina(g){
 const tela=geom(g,new T.PlaneGeometry(2.27,1),tejido,0,2.902,d-.115)
 tela.rotation.x=pi/2
 const rodillo=cyl(g,metal,0,2.902,d-.115,.028,2.28)
 rodillo.rotation.z=pi/2
 return valor=>{
  const largo=(d-.228)*Math.min(1,Math.max(0,(valor||0)/.4))
  rodillo.visible=tela.visible=largo>.005
  if(tela.visible){
   tela.position.z=d-.115-largo/2
   tela.scale.y=largo
   rodillo.position.z=d-.115-largo
  }
 }
}
function cercha(g,x){
 for(const s of [-1,1]){
  const z=mitad+s*mitad
  box(g,metal,x,e/2,z,.079,e,.079)
  box(g,metal,x,(e+cima)/2,z-s*mitad/2,.085,.105,tramo+.12).rotation.x=s*angulo
  beam(g,metal,[x,e-.51,z],[x,e+.31,z-s*.83],.052,.048)
  box(g,claro,x,e-.5,z-s*.046,.115,.145,.023)
  for(let a of [-1,1])ball(g,iron,x,e-.5+a*.043,z-s*.061,.013)
  beam(g,metal,[x,e,mitad],[x,e+(cima-e)/2,mitad+s*mitad/2],.041,.04)
 }
 box(g,metal,x,e,mitad,.065,.072,d)
 box(g,metal,x,(cima+e)/2,mitad,.043,cima-e,.05)
}
function triangulo(g,extremo){
 const tri=new T.BufferGeometry()
 tri.setAttribute('position',new T.Float32BufferAttribute([0,e,0,0,cima,mitad,0,e,d],3))
 tri.setAttribute('uv',new T.Float32BufferAttribute([0,0,.5,1,1,0],2))
 tri.computeVertexNormals()
 geom(g,tri,glass)
 for(const j of [1,3])box(g,metal,0,e+(cima-e)/4,j*d/n,.08,(cima-e)/2,.06)
 for(const s of [-1,1]){
  const z=mitad+s*mitad,x=extremo?-.16:.13
  tube(g,metal,[[x,e,z+s*.09],[x,e-.26,z+s*.15],[x,.25,z+s*.15],[x,.05,z+s*.33]],.047)
 }
}
function testeroMovil(g){
 const pared=group(g,end)
 pared.name='Testero móvil'
 triangulo(pared,true)
 box(pared,lime(0xb6ab96),0,.16,mitad,.14,.32,d)
 for(let j=0;j<n;j++){
  pane(pared,0,(e+.32)/2,(j+.5)*d/n,d/n,e-.32,pi/2).name='Testero · vidrio '+(j+1)
  if(j)box(pared,metal,0,e/2,j*d/n,.075,e,.083)
 }
 for(const y of [.32,2.34])box(pared,metal,0,y,mitad,.072,.066,d)
 return batch(pared)
}
function crearModulo(i,lamps){
 const g=new T.Group(),techo=[]
 g.name='Tramo de cultivo '+(i+1)
 g.position.x=inicio+(i+.5)*paso
 const piso=[0xdbd6c8,0xd8d4c8,0xe2dcce,0xd5d2c7]
 box(g,0xbdb8a8,0,-.075,mitad,paso,.13,d)
 for(let u=0;u<2;u++)for(let j=0;j<8;j++)
  box(g,lime(piso[(j*(5+u)+i*3+u)%4]),u*1.2-.6,-.022,.6+j*1.2,1.197,.044,1.197,.004)
 // Sumidero enrasado. La canaleta continúa en cada nueva obra.
 box(g,0x9d9d8d,0,.001,d-.256,paso,.002,.082)
 box(g,0x616e60,0,.002,d-.256,.316,.003,.124)
 for(let j=-6;j<=6;j++)box(g,0xb3b9a8,j*.023,.004,d-.256,.012,.003,.108)
 for(const s of [-1,1]){
  const z=mitad+s*mitad
  box(g,lime(0xb6ab96),0,.16,z,paso,.32,.14)
  for(let y of [.32,2.34,e])box(g,metal,0,y,z,paso,.066,.085)
  box(g,claro,0,e-.042,z+s*.087,paso,.114,.092)
  pane(g,0,(e+.32)/2,z,paso,e-.32).name='Lateral '+(s===1?'sur':'norte')
  const paño=pane(g,0,(e+cima)/2,z-s*mitad/2,paso,tramo,0,-pi/2+s*angulo)
  paño.name='Faldón '+(s===1?'sur':'norte')
  techo.push(paño)
  box(g,metal,0,2.67,z,.031,.68,.062)
  for(let j=1;j<4;j++)box(g,metal,0,e+(cima-e)*j/4,z-s*mitad*j/4,paso,.048,.048)
 }
 box(g,metal,0,cima+.04,mitad,paso,.135,.148)
 cercha(g,paso/2)
 // Los puntos de luz se suspenden de la viga, fuera de la carrera del estor.
 const punto=i===0||i===2||i===3||i>=5
 if(punto)for(const z of [2.26,7.34]){
  const x=i>=5?-paso/2:paso/2
  cyl(g,iron,x,e-.19,z,.011,.38)
  cyl(g,green,x,e-.38,z,.055,.108)
  cyl(g,pine,x,e-.49,z,.067,.153,.247,32)
  ring(g,copper,x,e-.567,z,.245,.011)
 }
 batch(g)
 if(punto)for(const z of [2.26,7.34])
  ball(g,circuitosTecho(lamps).invernadero[z<mitad?0:1].difusor,i>=5?-paso/2:paso/2,e-.578,z,.19,.058,.19)
 const tensar=cortina(g)
 return {g,techo,tensar,actualizar(t,sombra){
  for(const paño of techo)paño.material=acabados.get(t)||acabados.get(.62)
  tensar(sombra)
 }}
}
export function invernadero(raiz,lamps){
 const g=group(raiz),frente=group(g,inicio),fondo=testeroMovil(g),modulos=[]
 g.name='Invernadero modular'
 cercha(frente,0);triangulo(frente,false);batch(frente)
 let patio=null
 function aplicar({modulos:cantidad=inicial,vidrios={},sombras={}}={}){
  if(!Number.isInteger(cantidad)||cantidad<inicial||cantidad>inicial+house.ampliacionesMaximas)throw new RangeError('Superficie fuera del plano')
  // Crear la geometría antes de cambiar la frontera. Al cambiar de sucursal
  // se retiran los módulos sobrantes del árbol de render y de los rayos.
  while(modulos.length<cantidad)modulos.push(crearModulo(modulos.length,lamps))
  for(const [i,m] of modulos.entries()){
   if(i>=cantidad){m.g.removeFromParent();continue}
   if(!m.g.parent)g.add(m.g)
   m.actualizar(vidrios[i],sombras[i])
  }
  fondo.position.x=ajustarTestero(cantidad)
  if(!patio)patio=raiz.parent?.getObjectByName('Patio del invernadero')
  if(patio){patio.position.x=fondo.position.x-end;patio.updateWorldMatrix(true,true)}
  g.updateWorldMatrix(true,true)
 }
 aplicar()
 return {g,fondo,modulos,aplicar}
}
