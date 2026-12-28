import {T,pi,geom,group,box,cyl,batch,contact,standard,texture} from '../art.js'
import {SuperficieReflectante,reflejos} from '../materiales/mapas.js'
import {servicios} from '../barrios/plantas.js'

const verde=new SuperficieReflectante({color:0x177747,roughness:.29,envMap:reflejos(),envMapIntensity:.32,vertexColors:true})
const relieve=verde.clone(),sombra=verde.clone()
relieve.vertexColors=sombra.vertexColors=false
sombra.color.setHex(0x105338)
const caucho=standard(0x212524,{roughness:.67}),grafito=standard(0x363d3b,{roughness:.67})
const lados=[-1,1],ejeY=.92,ejeZ=-.271

// Secciones de una pieza moldeada: altura, semiancho, semifondo, radio y luz.
// El perfil vuelve por dentro para formar el borde, las paredes y el fondo real.
function molde(g,perfil,z=0){
 const p=[],uv=[],tinta=[],caras=[],n=6,paso=4*(n+1)
 for(const [y,a,b,r,luz=1] of perfil){
  const base=p.length/3
  for(let k=0;k<4;k++)for(let i=0;i<=n;i++){
   const t=(k+i/n)*pi/2
   const x=(k===0||k===3?a-r:r-a)+r*Math.cos(t)
   const f=(k<2?b-r:r-b)+r*Math.sin(t)
   p.push(x,y,f);uv.push(x,f);tinta.push(luz,luz,luz)
   const j=p.length/3-1,s=base+(j-base+1)%paso
   if(base)caras.push(j-paso,j,s-paso,s-paso,j,s)
  }
 }
 // Las tapas planas comparten el último anillo con el bisel.
 const fin=p.length/3-paso
 for(let i=1;i<paso-1;i++)caras.push(0,i,i+1,fin,fin+i+1,fin+i)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('color',new T.Float32BufferAttribute(tinta,3))
 geo.setIndex(caras);geo.computeVertexNormals()
 geom(g,geo,verde,0,0,z)
}

// Una cinta plegada, repetida a 120°. La pintura sigue la inclinación del frente.
function reciclaje(g){
 const map=texture(512,512,b=>{
  b.translate(256,256);b.scale(2.7,2.7)
  b.fillStyle=b.strokeStyle='#ffffff';b.lineWidth=5
  b.beginPath();b.arc(0,0,86,0,2*pi);b.stroke()
  const cinta=new Path2D('M-9 36L14 11V25H43Q57 25 63 21L50 43Q47 47 42 47H14V61Z M33 6L53 -5L64 14Q68 21 43 21Z')
  for(let i=0;i<3;i++){b.fill(cinta);b.rotate(2*pi/3)}
 })
 const pintura=standard(0xffffff,{map,transparent:true,depthWrite:false,roughness:.48})
 const y=.565,pendiente=(.247-.204)/(.85-.03)
 const sello=geom(g,new T.PlaneGeometry(.231,.231),pintura,0,y,.205+(y-.03)*pendiente)
 sello.rotation.x=Math.atan(pendiente)
 sello.name='Reciclaje';sello.castShadow=false
}

function rueda(g,s){
 const buje=group(g,s*.238,.098,-.19)
 buje.rotation.z=-s*pi/2
 // Los dos semiejes terminan en sus soportes exteriores, fuera de la cuba.
 box(g,relieve,s*.181,.098,-.191,.039,.099,.063,.014)
 cyl(buje,caucho,0,-.032,0,.016,.033,.016,14)
 const perfil=[[.065,-.024],[.089,-.024],[.095,-.021],[.098,-.016],[.098,-.009],
  [.095,-.008],[.095,-.006],[.098,-.005],[.098,.005],[.095,.006],[.095,.008],
  [.098,.009],[.098,.016],[.095,.021],[.089,.024],[.081,.024],[.078,.02],[.078,.011],[.065,.01],[.065,-.024]]
 geom(buje,new T.LatheGeometry(perfil.map(p=>new T.Vector2(...p)),28),caucho)
 cyl(buje,grafito,0,0,0,.077,.023,.077,28)
 cyl(buje,caucho,0,.012,0,.069,.004,.069,28)
 for(let j=0;j<5;j++){
  const t=2*pi*j/5
  box(buje,grafito,.044*Math.sin(t),.015,.044*Math.cos(t),.01,.008,.052).rotation.y=t
 }
 cyl(buje,grafito,0,.019,0,.024,.017,.029)
 cyl(buje,caucho,0,.029,0,.018,.005)
}

function refuerzo(g,x,y,z,angulo,alto){
 const p=new T.Shape()
 p.moveTo(-.004,0);p.lineTo(.03,0);p.lineTo(0,-alto);p.lineTo(-.004,-alto)
 const geo=new T.ExtrudeGeometry(p,{depth:.006,bevelThickness:.001,bevelSize:.001,bevelSegments:1})
 geo.translate(0,0,-.003).rotateY(angulo)
 geom(g,geo,relieve,x,y,z)
}

function deposito(g){
 molde(g,[
  [0,.163,.18,.023,.53],[0,.177,.194,.031,.62],[.004,.183,.20,.033,.77],
  [.012,.186,.203,.034,.87],[.03,.187,.204,.034,.93],
  [.78,.224,.2433,.039],[.85,.228,.247,.039,.76],
  [.86,.229,.248,.039,.48],[.862,.232,.251,.041,.54],
  [.862,.263,.282,.043,.64],[.865,.267,.286,.044,.82],
  [.869,.268,.287,.044],[.883,.267,.286,.044],
  [.885,.265,.284,.043,.74],[.888,.265,.284,.043,.92],[.908,.264,.283,.043],
  [.912,.262,.281,.043,1.14],[.913,.258,.277,.042,1.07],
  [.913,.23,.249,.036],[.911,.224,.243,.035,.86],[.906,.221,.24,.034,.7],
  [.85,.218,.237,.033,.54],[.53,.202,.22,.032,.19],
  [.05,.177,.194,.026,.08],[.023,.17,.187,.026,.07],[.019,.16,.177,.024,.06]
 ])
 reciclaje(g)
 cyl(g,relieve,0,ejeY,ejeZ,.019,.479).rotation.z=pi/2
 for(const s of lados){
  rueda(g,s)
  for(const x of [.093,.207])refuerzo(g,x*s,.864,.245,-pi/2,.05)
  for(const z of [-.119,.101])refuerzo(g,.225*s,.864,z,s===1?0:pi,.088)
  box(g,relieve,s*.219,.881,-.261,.038,.084,.059,.009)
  cyl(g,sombra,s*.222,ejeY,ejeZ,.024,.043).rotation.z=pi/2
  cyl(g,caucho,s*.245,ejeY,ejeZ,.014,.006).rotation.z=pi/2
 }
 contact(g,0,0,0,.78,.79)
 batch(g)
}

function cubierta(g){
 // La pestaña interior entra en la boca. El panel central deja dos canales
 // laterales y un rebaje arriba, sin añadir rótulos a la tapa.
 molde(g,[
  [-.022,.177,.195,.028,.59],[-.022,.194,.212,.028,.67],
  [-.019,.199,.217,.03,.77],[-.008,.203,.221,.03,.68],
  [-.007,.206,.224,.031,.52],[-.007,.242,.257,.035,.48],
  [-.006,.247,.262,.036,.45],[-.003,.25,.265,.038,.7],
  [.002,.251,.266,.038,.88],[.026,.249,.264,.038],
  [.034,.245,.26,.037,1.12],[.037,.238,.253,.035,1.05],
  [.037,.173,.177,.031,.87],[.039,.168,.172,.03,.96],
  [.056,.151,.155,.027],[.059,.145,.149,.026,1.08],
  [.059,.088,.033,.012],[.058,.084,.029,.01,.79],
  [.054,.081,.026,.009,.76],[.054,.076,.021,.008,.93]
 ],-ejeZ)
 for(const s of lados){
  cyl(g,relieve,s*.17,0,0,.026,.056).rotation.z=pi/2
  box(g,relieve,s*.17,.009,.036,.056,.034,.086,.011)
  // Nervio longitudinal con un tirador hueco al frente.
  box(g,relieve,s*.208,.038,.229,.042,.024,.351,.011)
  const asa=new T.Shape()
  asa.moveTo(.37,.036);asa.lineTo(.393,.061);asa.lineTo(.46,.061);asa.lineTo(.495,.036)
  asa.lineTo(.472,.036);asa.lineTo(.456,.05);asa.lineTo(.404,.05);asa.lineTo(.392,.036)
  const geo=new T.ExtrudeGeometry(asa,{depth:.032,bevelThickness:.003,bevelSize:.002,bevelSegments:2})
  geo.translate(0,0,-.016).rotateY(-pi/2)
  geom(g,geo,relieve,s*.208)
  for(const z of [.142,.4])box(g,relieve,s*.18,-.017,z,.057,.013,.011,.003)
 }
 batch(g)
}

export function contenedor(padre){
 const [x,z]=servicios.contenedor
 const cubo=group(padre,x,0,z)
 cubo.name='Basurero';cubo.rotation.y=-pi/2
 deposito(cubo)
 const tapa=group(cubo,0,ejeY,ejeZ)
 tapa.name='Tapa del basurero'
 cubierta(tapa)
 let apertura=0
 function moverTapa(dt,abrir,quieto){
  const meta=abrir?1:0
  if(meta===apertura)return
  apertura=quieto?meta:abrir?Math.min(1,apertura+dt/.44):Math.max(0,apertura-dt/.56)
  tapa.rotation.x=-1.81*T.MathUtils.smoothstep(apertura,0,1)
  tapa.updateWorldMatrix(true,true)
 }
 return {cubo,moverTapa}
}
