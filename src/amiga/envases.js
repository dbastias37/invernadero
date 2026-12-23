import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const {PI,sin,cos,abs,exp,sqrt}=Math
const suave=(a,b,t)=>T.MathUtils.smoothstep(t,a,b)
const curva=(t,w)=>exp(-(t*t)/(w*w))

// La tinta sigue el molde, incluso en las zonas selladas. El frente está en +Z.
function impresion(id){
 return new T.MeshStandardMaterial({name:'envase.'+id,color:{atun:0x117582,crema:0xed6550,pollo:0xffb939}[id],
  roughness:id==='atun'?.42:.53,metalness:.045})
}
function pieza(g,nombre,forma,material){
 const m=new T.Mesh(forma,material)
 m.castShadow=m.receiveShadow=true
 m.name=nombre;g.add(m)
 return m
}

function conserva(g){
 const aluminio=[],abridor=[]
 // Chapa embutida con labios enrollados, contracanal y anillos concéntricos.
 const perfil=[[0,-1.89],[3.32,-1.89],[3.46,-1.94],[3.62,-2],[3.83,-2.02],
  [3.93,-2.11],[4.03,-2.11],[4.11,-2.06],[4.13,-1.98],[4.09,-1.88],[3.98,-1.84],
  [3.92,-1.77],[3.92,1.77],[3.99,1.84],[4.09,1.87],[4.14,1.94],[4.14,2.04],
  [4.07,2.12],[3.99,2.14],[3.89,2.09],[3.84,1.99],[3.81,1.86],[3.75,1.81],
  [3.68,1.84],[3.65,1.9],[3.60,1.91],[3.57,1.864],[3.53,1.92],[3.38,1.93],
  [3.27,1.97],[3.22,2],[3.13,2],[3.04,1.93],[2.82,1.93],[2.74,1.98],
  [2.62,1.98],[2.55,1.935],[0,1.935]]
 const chapa=new T.LatheGeometry(perfil.map(q=>new T.Vector2(...q)),96)
 // Bandas de luz satinada y oclusión en los surcos de la tapa.
 const colores=[],tono=new T.Color()
 for(let i=0;i<chapa.attributes.position.count;i++){
  const n=i%perfil.length,a=Math.floor(i/perfil.length)*2*PI/96
  const brillo=.76+.13*cos(2*a+.74)+.08*sin(5*a)+.035*sin(10*a+.1)
  const borde=[5,9,13,16,18,29,34].includes(n)
  tono.setHex(borde?0xfff7db:0xe3e1d8)
  tono.multiplyScalar(([11,20,21,25,31].includes(n)?.35:1)*brillo)
  colores.push(tono.r,tono.g,tono.b)
 }
 chapa.setAttribute('color',new T.Float32BufferAttribute(colores,3))
 pieza(g,'Lata de aluminio',chapa,new T.MeshStandardMaterial({vertexColors:true,metalness:.48,roughness:.29}))
 const papel=new T.CylinderGeometry(3.953,3.953,3.61,96,1,true,PI)
 pieza(g,'Etiqueta envolvente',papel,impresion('atun'))
 const anilla=new T.Shape()
 anilla.moveTo(-.63,-.22)
 anilla.bezierCurveTo(-.82,-1.7,-.69,-2.02,0,-2.02)
 anilla.bezierCurveTo(.69,-2.02,.82,-1.7,.63,-.22)
 anilla.quadraticCurveTo(.57,.9,.31,1.07)
 anilla.lineTo(-.31,1.07);anilla.quadraticCurveTo(-.57,.9,-.63,-.22)
 const hueco=new T.Path()
 hueco.absellipse(0,-1.03,.47,.71,0,PI*2,true)
 anilla.holes.push(hueco)
 const hoja=new T.ExtrudeGeometry(anilla,{depth:.065,bevelThickness:.034,bevelSize:.043,bevelSegments:2,curveSegments:14})
 hoja.rotateX(-PI/2+.052).translate(0,2.025,.05)
 abridor.push(hoja)
 const borde=new T.TorusGeometry(1,.049,6,48).scale(.6,.843,1).rotateX(-PI/2+.052).translate(0,2.146,1.082)
 abridor.push(borde.toNonIndexed())
 abridor.push(new T.SphereGeometry(.24,24,10).scale(1,.42,1).translate(0,2.093,-.42).toNonIndexed())
 for(const lado of [-1,1]){
  const m=new T.TorusGeometry(.6,.041,6,22,PI*.85)
  m.scale(1,1.2,1).rotateZ(lado*.39).rotateX(-PI/2).translate(lado*.71,1.951,-.84)
  aluminio.push(m)
 }
 aluminio.push(new T.TorusGeometry(.29,.048,7,22).rotateX(-PI/2).translate(0,2.058,-.42))
 pieza(g,'Refuerzo y remache',mergeGeometries(aluminio),new T.MeshStandardMaterial({color:0xa09983,metalness:.38,roughness:.31}))
 const tirador=pieza(g,'Anilla perforada',mergeGeometries(abridor),new T.MeshStandardMaterial({color:0xf2dab1,metalness:.38,roughness:.23}))
 tirador.rotation.y=.42
 // Todo el mecanismo gira en torno al eje de la tapa.
 g.getObjectByName('Refuerzo y remache').rotation.y=.42
}

// Dos caras unidas en el perímetro. El fuelle y la cremallera del saco
// ocupan distintos planos; en las monodosis la película se pinza en ambos extremos.
function panel(tubo,dorso){
 const ancho=tubo?1.68:7.35,h=tubo?7.8:9.6
 const nx=tubo?32:52,ny=tubo?56:66
 const plano=new T.PlaneGeometry(2,2,nx,ny)
 const p=plano.attributes.position,uv=plano.attributes.uv
 const arrugas=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),u=abs(x),t=1-uv.getY(i)
  const s=tubo?Math.min(t,1-t):t
  const sello=1-suave(.05,.065,s)
  const borde=suave(.59,1,u)
  let w,volumen,pliegue
  if(tubo){
   const lleno=suave(.062,.155,s)**.62
   w=1-.094*lleno+.012*sin(t*16+x*2)*lleno
   volumen=.84*sqrt(Math.max(0,1-x*x))*lleno
   pliegue=.065*sin(27*x+14*t)*curva(s-.12,.074)+.024*sin(19*x+20*t)*borde
  }else{
   const lleno=suave(.08,.38,t)**.68
   w=1-.102*lleno+.021*sin(7*t+x)+.026*curva(t-.83,.16)
   const costado=(1-.33*u**5)*Math.max(0,1-u**14)**.38
   volumen=3.28*costado*(.89+.11*sin(PI*t))*lleno
   volumen+=.19*curva(t-.08,.012)-.07*curva(t-.102,.014)
   volumen*=1-.86*suave(.93,1,t)
   pliegue=.13*sin(21*x+24*t)*curva(t-.21,.105)
    +.25*borde*sin(36*u+3*sin(8*t))+.085*sin(15*x+6*t)*sin(5*t)
    -.44*curva(t-.94+.45*(u-.62),.025)*suave(.39,.82,u)
    +.23*curva(t-.91+.45*(u-.62),.045)*suave(.4,.8,u)
  }
  const aleta=suave(.954,1,u),fin=suave(.966,1,t)
  const pinza=.047+.018*cos(x*PI*(nx/2))
  const z=(1-aleta)*(1-fin)*(volumen+pliegue*suave(.06,.15,s))+
   pinza*(sello+aleta+fin)
  const y=h*(1-2*t)+.042*sin(x*5+2*t)+.036*sin(x*9)+
   (tubo?.044*cos(x*PI*nx/2)*sello:.14*(1-u*u)*suave(.91,1,t))
  const pliegueCentral=.11*x*x*sin(t*8)+.13*sin(3*t)*x
  p.setXYZ(i,x*ancho*w,y,pliegueCentral+(dorso?-1:1)*(u===1||t===0||t===1?0:Math.max(.015,z)))
  const ao=(1-.16*borde-.12*aleta)*(1-sello*(.13+.09*cos(x*PI*(nx/2))))
  arrugas.push(ao,ao,ao)
  uv.setX(i,dorso?1-uv.getX(i):uv.getX(i))
 }
 plano.setAttribute('color',new T.Float32BufferAttribute(arrugas,3))
 if(dorso){
  const ind=plano.index.array
  for(let i=0;i<ind.length;i+=3)[ind[i],ind[i+1]]=[ind[i+1],ind[i]]
 }
 plano.computeVertexNormals()
 return plano
}

function bolsa(g,tubo){
 const material=impresion(tubo?'crema':'pollo')
 material.vertexColors=true
 const frente=panel(tubo,false),dorso=panel(tubo,true)
 const forma=mergeGeometries([frente,dorso])
 if(!tubo)pieza(g,'Saco con fuelle y cierre',forma,material)
 else for(const s of [-1,1]){
  const tubo=pieza(g,'Salmón · 14 g',forma,material)
  tubo.rotation.set(.02,s*.078,-s*.14)
  tubo.position.set(s*2.83,s*.18,-s*.23)
 }
}
export function envase(id){
 const g=new T.Group()
 if(id==='atun')conserva(g)
 else bolsa(g,id==='crema')
 return g
}
