import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const radio=.05, gravedad=9.81, friccion=.121, arrastre=1.4, pie=.22+radio
const tau=Math.PI*2

// Los surcos y lazadas quedan en una sola malla con colores de vértice.
// Las vueltas inclinadas permiten reconocer la rotación incluso a ras del suelo.
function ovillo(){
 const piezas=[]
 function hebra(g,color){
  const c=new T.Color(color),datos=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<datos.length;i+=3)c.toArray(datos,i)
  g.setAttribute('color',new T.BufferAttribute(datos,3))
  g.deleteAttribute('uv')
  piezas.push(g)
 }
 hebra(new T.SphereGeometry(.0467,20,14),0xb64138)
 const paletas=[
  [0xcc4737,0xe26146,0xed7050,0xec7049],
  [0xf48063,0xed7058,0xe05746,0xd74f36],
  [0xf5b15f,0xffdfac,0xfef0cb,0xf9c478]
 ]
 for(let i=0;i<3;i++)for(let j=0;j<4;j++){
  const z=(j-1.5)*.0059
  const curva=Math.sqrt((.0462+.0003*i)**2-z*z)
  const vuelta=new T.TorusGeometry(curva,.0032,5,24)
  vuelta.translate(0,0,z)
  vuelta.rotateX(.24+i*.87+j*.012)
  vuelta.rotateY(i*1.75+.52)
  vuelta.rotateZ(.6*i)
  hebra(vuelta,paletas[i][j])
 }
 const lana=new T.Mesh(mergeGeometries(piezas),new T.MeshStandardMaterial({vertexColors:true,roughness:.98}))
 lana.name='Lana coral'
 lana.castShadow=lana.receiveShadow=true
 return lana
}

export function pelota(){
 const grupo=new T.Group(),pos=grupo.position,original=ovillo()
 let lana=original
 grupo.name='Ovillo de Amiga'
 grupo.add(lana)
 const eje=new T.Vector3(),giro=new T.Quaternion(),sonda={x:0,z:0}
 let vx=0,vy=0,vz=0
 function reiniciar(p){
  pos.set(p.x,radio,p.z)
  lana.quaternion.identity()
  vx=vy=vz=0
 }
 function impulsar(rumbo,fuerza){
  const v=T.MathUtils.clamp(fuerza,0,2)
  vx=Math.sin(rumbo)*v;vz=Math.cos(rumbo)*v
  vy=v>0?.54+.21*v:0
 }
 function rodar(dx,dz){
  const tramo=Math.hypot(dx,dz)
  if(tramo<1e-9)return
  eje.set(dz/tramo,0,-dx/tramo)
  lana.quaternion.premultiply(giro.setFromAxisAngle(eje,tramo/radio)).normalize()
  pos.x+=dx;pos.z+=dz
 }
 function libre(x,z,mapa,personas,plato){
  // Huella redondeada del plato doble y distancia de seguridad a los pies.
  if(plato){
   const dx=Math.max(0,Math.abs(x-plato.x)-.194)
   const dz=Math.max(0,Math.abs(z-plato.z)-.103)
   if(dx*dx+dz*dz<radio*radio)return false
  }
  for(const q of personas)if((x-q.x)**2+(z-q.z)**2<pie*pie)return false
  sonda.x=x;sonda.z=z
  return mapa.libre(sonda,radio)
 }
 function avanzar(dt,mapa,personas,plato){
  const v=Math.hypot(vx,vz)
  if(!v)return
  // En rodadura, dv/dt = -arrastre*v - fricción. La integral evita una
  // cola interminable de velocidades diminutas y conserva la distancia.
  const ux=vx/v,uz=vz/v
  let avance=v*dt
  if(pos.y<=radio&&vy===0){
   const tf=Math.log1p(arrastre*v/friccion)/arrastre
   const h=Math.min(dt,tf)
   const fin=dt>=tf?0:(v+friccion/arrastre)*Math.exp(-arrastre*h)-friccion/arrastre
   avance=(v-fin-friccion*h)/arrastre
   vx*=fin/v;vz*=fin/v
  }
  const dx=avance*ux,dz=avance*uz
  const cabe=(x,z)=>libre(x,z,mapa,personas,plato)
  if(cabe(pos.x+dx,pos.z+dz)){rodar(dx,dz);return}
  // Acercarse al primer contacto y estimar la normal consultando el propio
  // mapa. También funciona con islas giradas, esquinas y obstáculos móviles.
  let a=0,b=1
  for(let i=0;i<6;i++){
   const t=(a+b)/2
   if(cabe(pos.x+dx*t,pos.z+dz*t))a=t
   else b=t
  }
  rodar(dx*a,dz*a)
  let nx=0,nz=0
  for(let i=0;i<16;i++){
   const x=Math.sin(i*tau/16),z=Math.cos(i*tau/16)
   if(cabe(pos.x+x*.006,pos.z+z*.006)){nx+=x;nz+=z}
  }
  const l=Math.hypot(nx,nz)
  if(l<.01||nx*vx+nz*vz>=0){vx*=-.5;vz*=-.5}
  else{
   nx/=l;nz/=l
   const normal=vx*nx+vz*nz
   vx=.88*vx-1.42*normal*nx
   vz=.88*vz-1.42*normal*nz
  }
  const resto=(1-a)*dt
  if(cabe(pos.x+vx*resto,pos.z+vz*resto))rodar(vx*resto,vz*resto)
 }
 function paso(dt,mapa,personas=[],plato){
  if(!(dt>0&&Number.isFinite(dt)))return
  // Si alguien pisa el ovillo, deslizarlo al lado libre más próximo. Nunca
  // empujarlo a través de una mesa o dentro del bebedero.
  for(const q of personas){
   const x=pos.x-q.x,z=pos.z-q.z,d=Math.hypot(x,z)
   if(d>=pie-1e-6)continue
   const rumbo=d>1e-6?Math.atan2(x,z):Math.atan2(vx,vz)
   for(let i=0;i<16;i++){
    const a=rumbo+Math.ceil(i/2)*(i%2?1:-1)*tau/16
    const dx=Math.sin(a),dz=Math.cos(a)
    const px=q.x+dx*(pie+.002),pz=q.z+dz*(pie+.002)
    if(!libre(px,pz,mapa,personas,plato))continue
    rodar(px-pos.x,pz-pos.z)
    const salida=Math.max(.24,.53*Math.hypot(vx,vz))
    vx=dx*salida;vz=dz*salida
    break
   }
  }
  if(!vx&&!vz&&!vy&&pos.y===radio)return
  let queda=dt
  while(queda>1e-8){
   // Separar vuelo y rodadura justo en el instante de contacto. El rebote
   // no depende de si el fotograma coincide con el impacto.
   const enAire=vy!==0||pos.y>radio
   const suelo=enAire?(vy+Math.sqrt(vy*vy+2*gravedad*Math.max(0,pos.y-radio)))/gravedad:Infinity
   const h=Math.min(1/60,queda,suelo)
   queda-=h
   avanzar(h,mapa,personas,plato)
   if(!enAire)continue
   if(h<suelo){
    pos.y+=vy*h-.5*gravedad*h*h;vy-=gravedad*h
   }else{
    const rebote=(gravedad*suelo-vy)*.31
    pos.y=radio;vy=rebote>.14?rebote:0
    vx*=.965;vz*=.965
   }
  }
 }
 reiniciar({x:0,z:0})
 function cambiar(modelo){
  grupo.remove(lana)
  lana=modelo||original
  grupo.add(lana)
 }
 return {grupo,pos,radio,cambiar,reiniciar,impulsar,paso,get rapidez(){return Math.hypot(vx,vz)}}
}
