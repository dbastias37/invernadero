import * as T from 'three'
import {vaso,lleno,taza} from './liquido.js'

const suave=T.MathUtils.smoothstep
const gravedad=9.81,vertical=.105,horizontal=.242
const caida=s=>s*(vertical+.5*gravedad*s)
export const tiempoCaida=h=>(Math.sqrt(vertical*vertical+2*gravedad*h)-vertical)/gravedad
const inicio=.59,fin=1.81
export const alturaPico=.214,desfase=.036

// El volumen sale del pico antes de llegar a la taza. La caída se acorta
// al ir subiendo el nivel, incluso si se avanza la animación de un salto.
export function vertido(seg){
 const sale=suave(seg,inicio,fin)
 let entra=sale,alto,viaje
 for(let i=0;i<3;i++){
  alto=entra?vaso.altura(lleno*entra,1,0):taza[0][1]
  viaje=tiempoCaida(alturaPico-alto)
  entra=suave(seg-viaje,inicio,fin)
 }
 const llegada=seg-viaje
 const fuerza=suave(llegada,inicio,inicio+.19)*(1-suave(llegada,fin-.12,fin+.23))
 return {sale,entra,alto,viaje,fuerza,x:horizontal*viaje-desfase}
}

function acabado(){
 const m=new T.MeshStandardMaterial({color:0x582109,roughness:.22,side:T.DoubleSide})
 m.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 Vc=normalize(vViewPosition),Rc=reflect(-Vc,normal);
   float canto=pow(1.-clamp(dot(normal,Vc),0.,1.),2.);
   float luz=exp(-92.*pow(abs(Rc.x+.54),2.))+.63*exp(-64.*pow(abs(Rc.x-.79),2.));
   outgoingLight+=vec3(.32,.102,.018)*canto+vec3(.24,.21,.18)*luz*(.51+.49*Rc.y);
   #include <opaque_fragment>
  `)
 }
 return m
}

// Secciones perpendiculares a la velocidad local. El radio disminuye a
// medida que aumenta la velocidad. La perturbación sigue a cada porción.
export function cascada(g,desdeFiltro=false){
 const lados=12,pasos=desdeFiltro?18:36
 const geo=new T.BufferGeometry(),material=acabado()
 const pos=new T.BufferAttribute(new Float32Array((pasos+1)*lados*3),3).setUsage(T.DynamicDrawUsage)
 const indices=[],circulo=[]
 for(let j=0;j<lados;j++){
  const a=2*Math.PI*j/lados
  circulo.push([Math.cos(a),Math.sin(a)])
  for(let i=0;i<pasos;i++){
   const a=i*lados+j,b=i*lados+(j+1)%lados
   indices.push(a,b,a+lados,b,b+lados,a+lados)
  }
 }
 geo.setAttribute('position',pos);geo.setIndex(indices)
 const cuerpo=new T.Mesh(geo,material)
 cuerpo.name=desdeFiltro?'Goteo del filtro':'Café en caída'
 cuerpo.visible=false;cuerpo.frustumCulled=false
 g.add(cuerpo)
 const gotas=[]
 if(!desdeFiltro){
  const esfera=new T.SphereGeometry(1,12,8)
  for(let i=0;i<2;i++){
   const gota=new T.Mesh(esfera,material)
   gota.visible=false;g.add(gota);gotas.push(gota)
  }
 }
 function ocultar(){
  cuerpo.visible=false
  for(const gota of gotas)gota.visible=false
 }
 function actualizar(pico,tiempo,viaje,angulo=0){
  const vx=desdeFiltro?0:horizontal
  const desde=desdeFiltro?0:Math.max(0,tiempo-fin)
  // Penetrar unos milímetros en la depresión que abre el chorro.
  const contacto=viaje+.005/(vertical+gravedad*viaje)
  const hasta=desdeFiltro?contacto:Math.min(contacto,tiempo-inicio)
  for(let i=0;i<gotas.length;i++){
   const s=tiempo-fin-.015-i*.06,bola=gotas[i]
   bola.visible=s>0&&s<viaje
   if(!bola.visible)continue
   const radio=(.00285-i*.00092)*suave(s,0,.013)
   bola.position.set(pico.x+vx*s*(.78-.18*i),pico.y-caida(s),pico.z)
   bola.scale.set(radio,radio*(1.22+2*s),radio)
  }
  cuerpo.visible=hasta>desde
  if(!cuerpo.visible)return
  cuerpo.position.copy(pico)
  const canal=!desdeFiltro&&desde===0?5:0
  for(let i=0;i<=pasos;i++){
   const q=Math.max(0,(i-canal)/(pasos-canal))
   const s=desde+(hasta-desde)*q,emitido=tiempo-s
   const fase=emitido*51,vy=vertical+gravedad*s,rapidez=Math.hypot(vx,vy)
   const tramo=desdeFiltro?1:suave(emitido,inicio,inicio+.16)*(1-suave(emitido,fin-.19,fin))
   const ancho=desdeFiltro?.00232:.0083*Math.sqrt(tramo)
   const r=ancho*Math.sqrt(.265/Math.max(.265,rapidez))*(1+.084*Math.sin(fase)+.05*Math.sin(2.38*fase))
   const temblor=(desdeFiltro?.00032:.00118)*q
   let x=vx*s+temblor*Math.sin(.49*fase),y=-caida(s),z=temblor*Math.cos(.75*fase)
   let nx=vy/rapidez,ny=vx/rapidez
   if(i<canal){
    // El café moja el canal de vidrio desde el borde de la jarra hasta el pico.
    const k=1-i/canal,cos=Math.cos(angulo),sen=Math.sin(angulo)
    x=-k*(.029*cos+.006*sen)
    y=k*(.029*sen-.006*cos)
    nx=T.MathUtils.lerp(nx,sen,k);ny=T.MathUtils.lerp(ny,cos,k)
   }
   const plano=desdeFiltro?0:1-suave(s,0,.046)
   for(let j=0;j<lados;j++){
    const [a,b]=circulo[j]
    const dx=r*a*(1-.46*plano+.075*Math.sin(fase+3*b))
    const dz=r*b*(1+.31*plano+.086*Math.cos(fase*1.5+2*a))
    pos.setXYZ(i*lados+j,x+dx*nx,y+dx*ny,z+dz)
   }
  }
  pos.needsUpdate=true
  geo.computeVertexNormals()
 }
 return {actualizar,ocultar}
}
