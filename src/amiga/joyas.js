import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const {sin,cos,PI,abs}=Math,tau=PI*2
const oro=0xf3ac47,luz=0xffdc83,bronce=0x9e532c

// El catálogo y la gata comparten moldes en cm. El dije queda aparte para
// poder colgar vertical aunque la cinta acompañe el giro del cuello.
export function joya(id){
 const g=new T.Group(),tejido=[],herraje=[]
 g.name=id
 function pieza(m,c,metal=false){
  const color=new T.Color(c),p=m.attributes.position,colores=new Float32Array(p.count*3)
  for(let i=0;i<p.count;i++)color.toArray(colores,3*i)
  m.deleteAttribute('uv')
  m.setAttribute('color',new T.BufferAttribute(colores,3))
  ;(metal?herraje:tejido).push(m)
  return m
 }
 function oval(c,x,y,z,a,h,d,metal=true,rot=0,n=10){
  pieza(new T.SphereGeometry(1,n,n/2).scale(a,h,d).rotateZ(rot).translate(x,y,z),c,metal)
 }
 function aro(x,y,z,r,grosor,c,n=40){
  pieza(new T.TorusGeometry(r,grosor,6,n).translate(x,y,z),c,true)
 }
 // Rejilla con la primera y última sección unidas en las piezas cerradas.
 function banda(n,m,c,perfil,cerrada=false){
  const pos=[],caras=[],color=[]
  const pasos=cerrada?n:n+1
  for(let i=0;i<pasos;i++)for(let j=0;j<=m;j++){
   const [x,y,z,l]=perfil(i/n,j/m)
   pos.push(x,y,z)
   color.push(l)
   if(i<n&&j<m){
    const a=i*(m+1)+j,b=(i+1)%pasos*(m+1)+j
    caras.push(a,b,a+1,b,b+1,a+1)
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setIndex(caras);geo.computeVertexNormals()
  const rgb=pieza(geo,c).attributes.color
  color.forEach((v,i)=>rgb.setXYZ(i,rgb.getX(i)*v,rgb.getY(i)*v,rgb.getZ(i)*v))
 }
 function cordon(c,r,puntos,n,cerrar=false,metal=false){
  const curva=new T.CatmullRomCurve3(puntos.map(p=>new T.Vector3(...p)),cerrar)
  pieza(new T.TubeGeometry(curva,n,r,5,cerrar),c,metal)
 }
 function lazo(){
  for(const lado of [-1,1]){
   // La cinta se pinza en el centro, vuelve por detrás y se recoge en el nudo.
   const lazada=(u,v)=>{
    const a=tau*u,t=.5-.5*cos(a)
    const x=.24+t*(3.42-.29*v*v+.11*v)
    const y=.59*t+v*(.47+1.09*t)+.31*sin(a)+.1*lado*t
    const doblez=.25*cos(v*6.6+.68*t)*(1-.76*t)
    const z=sin(a)*(.86-.13*v*v)+doblez+.19*v*t
    const l=(.55+.45*t+.12*cos(6*v+a)+.12*sin(4*a))*(u>.5?.57:1)
    return [lado*x,y,z,l]
   }
   const cola=(u,v)=>{
    const t=u*(1+.27*abs(v)*u**4)
    const x=1.62*t+.16*sin(PI*u)+v*(.48+.22*u)
    const y=-(1.88+.09*lado)*t+.44*v-.12
    const z=-.48+.4*sin(5*u)+.22*v-.13*cos(4*v+3*u)
    return [lado*x,y,z,.45+.44*u+.13*cos(6*u+v)]
   }
   for(const [fn,c,n,cerrada] of [[lazada,0xfd6594,32,true],[cola,0xe73f74,12,false]]){
    banda(n,14,c,(u,v)=>fn(u,2*v-1),cerrada)
    for(const v of [-1,1]){
     const linea=Array.from({length:cerrada?n:n+1},(_,i)=>fn(i/n,v))
     cordon(0xffa8ae,.041,linea,n,cerrada)
    }
   }
  }
  banda(20,10,0xd9386c,(u,v)=>{
   const a=u*tau,h=2*v-1,r=.6+.11*h*h
   return [r*sin(a),.84*h,(r+.03)*cos(a),.88+.12*cos(h*6)]
  },true)
  for(const s of [-1,1]){
   cordon(0xff91a6,.052,Array.from({length:22},(_,i)=>[.7*sin(i*tau/22),s*.84,.72*cos(i*tau/22)]),22,true)
  }
  for(const s of [-1,1])pieza(new T.CircleGeometry(.71,20).rotateX(-s*PI/2).translate(0,s*.84,0),0xc7335d)
  aro(0,0,.66,.51,.096,oro,28)
  oval(0xfff6e5,0,0,.72,.455,.455,.41,true,0,20)
 }
 function correa(){
  // Sección de cuero redondeado con un canto encerado y forro interior.
  const perfil=[[.29,0,1],[.29,.81,.9],[.27,.94,.58],[.15,1.03,.68],
   [-.13,1.03,.58],[-.24,.92,.48],[-.24,-.92,.38],[-.13,-1.03,.46],
   [.15,-1.03,.53],[.27,-.94,.52],[.29,-.81,.9],[.29,0,1]]
  function sitio(a,y,r){
   return [(6.9+r)*sin(a),y,(7.6+r)*cos(a)]
  }
  banda(64,perfil.length-1,0x197163,(u,v)=>{
   const [r,y,l]=perfil[Math.round(v*(perfil.length-1))]
   return [...sitio(tau*u,y,r),l]
  },true)
  for(let i=0;i<54;i++){
   const a=i*tau/54
   for(const s of [-1,1]){
    pieza(new T.PlaneGeometry(.47,.081).rotateY(a).translate(...sitio(a,s*.666,.307)),0xf5cd94)
   }
  }
  // Hebilla de latón, lengüeta y pasador, tangentes a la correa.
  const hebilla=.88
  const esquinas=[[-.86,-1.14],[.86,-1.14],[1.05,-.96],[1.05,.96],
   [.86,1.14],[-.86,1.14],[-1.05,.96],[-1.05,-.96]]
  cordon(oro,.145,esquinas.map(([x,y])=>sitio(hebilla+x/7.7,y,.47)),32,true,true)
  cordon(luz,.106,[[-1.1,0],[-.84,.2],[0,.05],[.24,0]].map(([x,y])=>sitio(hebilla+x/7.7,0,.44+y)),10,false,true)
  for(const a of [hebilla+.24,0]){
   const ancho=a ? .52 : .66
   pieza(new T.BoxGeometry(ancho,2.16,.67).rotateY(a).translate(...sitio(a,0,.055)),a?0x115143:0x19483b)
   for(const s of [-1,1])pieza(new T.BoxGeometry(.074,2.1,.12).rotateY(a).translate(...sitio(a+s*ancho/16,0,.39)),oro,true)
  }
  for(const a of [-.4,-.65,-.9]){
   pieza(new T.TorusGeometry(.143,.055,5,12).rotateY(a).translate(...sitio(a,0,.308)),oro,true)
   pieza(new T.CircleGeometry(.146,12).rotateY(a).translate(...sitio(a,0,.302)),0x0a231d)
  }
  oval(luz,0,.51,8.03,.185,.185,.1)
 }
 function dije(){
  const y=-3.17,z=8.1
  aro(0,-.77,7.96,.655,.137,oro,24)
  // Canto biselado, filete de latón y huella oscura sobre la cara estampada.
  pieza(new T.CylinderGeometry(1.94,1.94,.38,48).rotateX(PI/2).translate(0,y,z),oro,true)
  aro(0,y,z,1.865,.197,oro,40)
  aro(0,y,z+.177,1.69,.081,bronce,40)
  aro(0,y,z+.19,1.58,.054,luz,40)
  oval(0xffce6d,0,y,z+.17,1.58,1.58,.10,true,0,20)
  const huella=0x482c22
  for(const s of [-1,1]){
   oval(huella,.345*s,y+.815,z+.264,.25,.406,.068,false,-.18*s)
   oval(huella,.94*s,y+.32,z+.264,.252,.37,.075,false,-.48*s)
  }
  const almohadilla=new T.Shape()
  almohadilla.moveTo(0,.205)
  almohadilla.bezierCurveTo(-.39,.21,-.51,-.24,-.81,-.48)
  almohadilla.bezierCurveTo(-1.07,-.74,-.75,-1.2,-.4,-1.03)
  almohadilla.quadraticCurveTo(0,-.85,.4,-1.03)
  almohadilla.bezierCurveTo(.75,-1.2,1.07,-.74,.81,-.48)
  almohadilla.bezierCurveTo(.51,-.24,.39,.21,0,.205)
  const sello=new T.ExtrudeGeometry(almohadilla,{depth:.116,curveSegments:6,bevelSegments:1,bevelSize:.019,bevelThickness:.018})
  sello.setIndex(Array.from({length:sello.attributes.position.count},(_,i)=>i))
  pieza(sello.translate(0,y,z+.18),huella)
 }
 if(id==='lazo')lazo()
 if(id==='correa'||id==='medalla')correa()
 if(id==='dije'||id==='medalla')dije()
 for(const partes of [tejido,herraje]){
  if(!partes.length)continue
  const metal=partes===herraje
  const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,
   metalness:metal ? .34 : 0,roughness:metal ? .30 : id==='lazo' ? .41 : .68})
  const m=new T.Mesh(mergeGeometries(partes),material)
  m.castShadow=m.receiveShadow=true
  g.add(m)
 }
 return g
}
