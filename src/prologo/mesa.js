import {T,group,box,cyl,ring,geom,batch,pi,green,ivory,iron,copper,glass} from '../art.js'

import {mano20} from '../qx/manos.js'
import {dedos} from '../estudio/gestos.js'

// Rebote de pantalla sobre dos superficies del escritorio en una sola
// llamada. El color viene del mip del propio panel, sin leer píxeles a CPU.
function reflejo(g,mapa){
 const geo=new T.BufferGeometry(),vertices=[]
 for(const [x,y,z] of [[.179,.0425,.122],[.53,.002,.37]]){
  vertices.push(-x,y,z,x,y,z,x,y,-z,-x,y,-z)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setIndex([0,1,2,0,2,3,4,5,6,4,6,7])
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{pantalla:{value:mapa},dia:glass.uniforms.day,encendido:{value:1}},
  vertexShader:`
   uniform sampler2D pantalla;
   varying vec2 p;
   varying vec3 tono;
   void main(){
    p=position.xz;
    tono=textureLod(pantalla,vec2(.5),10.).rgb;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   uniform float dia,encendido;
   varying vec2 p;
   varying vec3 tono;
   void main(){
    float r=length((p+vec2(0.,.07))*vec2(1.85,2.42));
    float luz=(1.-smoothstep(.04,1.,r))*smoothstep(-.18,-.065,p.y);
    gl_FragColor=vec4(tono*vec3(.58,.79,1.)+vec3(.013,.029,.055),luz*encendido*(.43-.39*dia));
    #include <colorspace_fragment>
   }`
 })
 const haz=geom(g,geo,material)
 haz.name='Reflejo de la pantalla'
 haz.castShadow=haz.receiveShadow=false;haz.raycast=()=>{}
 return brillo=>{haz.visible=brillo>0;material.uniforms.encendido.value=brillo}
}

export function escritorio(pc){
 const g=group(pc.node),teclas=group(g)
 g.rotation.y=pi/2
 const tapa=group(g,0,.032,-.116)
 tapa.rotation.x=-.34
 box(tapa,iron,0,.115,0,.37,.236,.014,.006)
 box(tapa,0x11201b,0,.116,.006,.364,.229,.004,.003)
 const hoja=document.createElement('canvas')
 hoja.width=2520;hoja.height=1500
 hoja.getContext('2d').scale(2,2)
 const mapa=new T.CanvasTexture(hoja)
 mapa.colorSpace=T.SRGBColorSpace;mapa.anisotropy=4
 const pantalla=geom(tapa,new T.PlaneGeometry(.3528,.21),
  new T.MeshBasicMaterial({map:mapa,toneMapped:false,fog:false}),0,.116,.0084)
 const emitir=reflejo(g,mapa)
 pantalla.name='Escritorio del notebook'
 pantalla.castShadow=false
 cyl(tapa,green,0,.226,.0085,.0019,.002).rotation.x=pi/2
 box(teclas,0x879a94,0,.033,0,.36,.006,.25,.003)
 box(teclas,0x657671,0,.036,.078,.133,.001,.071,.001)
 box(teclas,0x91a59b,0,.037,.078,.128,.001,.067,.001)
 for(let i=0;i<14;i++)for(let j=0;j<6;j++){
  if(j===5&&i>3&&i<10)continue
  box(teclas,i===0&&!j?copper:iron,(i-6.5)*.023,.039,(j-4.4)*.023,.021,.005,.02,.002)
 }
 box(teclas,iron,0,.039,.0138,.135,.005,.02,.002)
 for(const s of [-1,1])cyl(teclas,iron,.118*s,.034,-.113,.009,.067).rotation.z=pi/2
 const cafe=group(teclas,-.299,.002,.015)
 ring(cafe,0x996242,.024,0,.11,.045,.0015)
 ring(cafe,0xa8744a,.024,.0001,.11,.041,.001)
 cyl(cafe,ivory,0,.052,0,.045,.104,.035)
 cyl(cafe,0x58382e,0,.1042,0,.041,.001)
 ring(cafe,ivory,0,.104,0,.043,.0026)
 ring(cafe,ivory,-.047,.055,0,.025,.0054).rotation.x=0
 batch(teclas);g.visible=false
 const fija=pc.fixed,altura=pc.h
 function mostrar(activa){
  g.visible=activa;pc.fixed=activa||fija;if(!activa)pc.h=altura
 }
 function acercar(cam,telefono=false){
  // El tamaño se calcula desde el panel del equipo, incluso si se cambió el escritorio de sitio.
  const distancia=Math.max(telefono?.137:.114,(telefono?.267:.191)/cam.aspect)/Math.tan(.5*cam.fov*pi/180)
  const margen=telefono&&cam.aspect>1.3?.052:0
  cam.position.copy(pantalla.localToWorld(new T.Vector3(margen,0,distancia)))
  pantalla.getWorldQuaternion(cam.quaternion)
  cam.updateMatrixWorld()
 }
 // En primer plano el panel queda paralelo a la cámara. El navegador puede
 // componer la hoja directamente sin enviar otra textura de 15 MB a WebGL.
 // Las dos esquinas proyectadas también definen la punta del cursor.
 const superior=new T.Vector3(),inferior=new T.Vector3()
 let marco
 function proyectar(cam,canvas){
  if(!canvas.isConnected||!canvas.clientWidth||!canvas.clientHeight){retirar();return false}
  const w=canvas.clientWidth,h=canvas.clientHeight
  pantalla.localToWorld(superior.set(-.1764,.105,0)).project(cam)
  pantalla.localToWorld(inferior.set(.1764,-.105,0)).project(cam)
  const x=(superior.x+1)*w/2,y=(1-superior.y)*h/2
  const ancho=(inferior.x-superior.x)*w/2,alto=(superior.y-inferior.y)*h/2
  if(!(ancho>0&&alto>0)){retirar();return false}
  if(marco&&marco.w===canvas.width&&marco.h===canvas.height&&
     Math.abs(marco.x-x)+Math.abs(marco.y-y)+Math.abs(marco.ancho-ancho)+Math.abs(marco.alto-alto)<.01)return true
  marco={x,y,ancho,alto,w:canvas.width,h:canvas.height}
  hoja.style.cssText='position:fixed;pointer-events:none;z-index:1;display:block;left:'+x+'px;top:'+y+'px;width:'+ancho+'px;height:'+alto+'px'
  hoja.setAttribute('aria-hidden','true')
  if(!hoja.isConnected)canvas.after(hoja)
  return false
 }
 function retirar(){
  if(!marco)return
  hoja.remove();marco=null;mapa.needsUpdate=true
 }
 const ray=new T.Raycaster()
 function cursor(e,cam,canvas){
  if(marco){
   const x=(e.clientX-marco.x)/marco.ancho,y=(e.clientY-marco.y)/marco.alto
   return x>=0&&x<1&&y>=0&&y<1?[x*1260,y*750]:null
  }
  const r=canvas.getBoundingClientRect()
  ray.setFromCamera(new T.Vector2((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height),cam)
  const hit=ray.intersectObject(pantalla,false)[0]
  return hit?[hit.uv.x*1260,(1-hit.uv.y)*750]:null
 }
 let mano
 const curva=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)
 function cerrarTapa(t,cam){
  const giro=curva(t,.32,.78)
  tapa.rotation.x=-.34+(pi/2+.34)*giro
  tapa.position.y=.032+.021*giro
  pantalla.material.color.setScalar(1-curva(t,0,.18))
  emitir(pantalla.material.color.r)
  pc.h=t===1?.062:.26
  if(mano)mano.root.visible=false
  if(!cam)return
  // La cámara retrocede antes de que el borde avance hacia el jugador.
  const u=curva(t,0,.34)
  const destino=g.localToWorld(new T.Vector3(.09,.37,.39).multiplyScalar(Math.max(1,.94/cam.aspect)))
  cam.position.lerpVectors(cam.userData.inicioPC,destino,u)
  const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(destino,g.localToWorld(new T.Vector3(0,.105,0)),cam.up))
  cam.quaternion.slerpQuaternions(cam.userData.giroPC,q,u)
  cam.updateMatrixWorld()
  if(t<=.1||t>=1)return
  if(!mano){mano=mano20({largo:.42});g.add(mano.root)}
  const retiro=1-curva(t,.1,.32)+curva(t,.74,1)
  mano.root.visible=true
  tapa.updateMatrix()
  mano.root.position.set(.088,.231,0).applyMatrix4(tapa.matrix)
  mano.root.position.x+=.32*retiro
  mano.root.position.y+=.09*retiro
  mano.root.position.z+=.26*retiro
  mano.root.rotation.set(-.8,1.45,-.32*giro,'YXZ')
  mano.update(dedos({id:'pellizcar'},1,retiro,.76))
 }
 return {cerrarTapa,hoja,pantalla,acercar,cursor,mostrar,proyectar,retirar,actualizar:()=>{if(!marco)mapa.needsUpdate=true}}
}
