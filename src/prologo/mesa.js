import {T,group,box,cyl,ring,geom,batch,pi,green,ivory,iron,copper} from '../art.js'

export function escritorio(pc){
 const g=group(pc.node),teclas=group(g)
 g.rotation.y=pi/2
 const tapa=group(g,0,.032,-.116)
 tapa.rotation.x=-.34
 box(tapa,iron,0,.115,0,.37,.236,.014,.006)
 box(tapa,0x11201b,0,.116,.006,.364,.229,.004,.003)
 const hoja=document.createElement('canvas')
 hoja.width=1260;hoja.height=750
 const mapa=new T.CanvasTexture(hoja)
 mapa.colorSpace=T.SRGBColorSpace;mapa.anisotropy=4
 const pantalla=geom(tapa,new T.PlaneGeometry(.3528,.21),
  new T.MeshBasicMaterial({map:mapa,toneMapped:false,fog:false}),0,.116,.0084)
 pantalla.name='Rama y Clavo'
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
  g.visible=activa;pc.fixed=activa||fija;pc.h=activa?.26:altura
 }
 function acercar(cam,telefono=false){
  // El tamaño se calcula desde el panel del equipo, incluso si se cambió el escritorio de sitio.
  const distancia=Math.max(.137,(telefono?.267:.203)/cam.aspect)/Math.tan(.5*cam.fov*pi/180)
  const margen=telefono&&cam.aspect>1.3?.052:0
  cam.position.copy(pantalla.localToWorld(new T.Vector3(margen,0,distancia)))
  pantalla.getWorldQuaternion(cam.quaternion)
  cam.updateMatrixWorld()
 }
 const ray=new T.Raycaster()
 function cursor(e,cam,canvas){
  const r=canvas.getBoundingClientRect()
  ray.setFromCamera(new T.Vector2((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height),cam)
  const hit=ray.intersectObject(pantalla,false)[0]
  return hit?[hit.uv.x*hoja.width,(1-hit.uv.y)*hoja.height]:null
 }
 function reflejar(){
  const b=hoja.getContext('2d')
  const grad=b.createLinearGradient(0,0,420,750)
  grad.addColorStop(0,'#6b9388');grad.addColorStop(1,'#21443c')
  b.fillStyle=grad;b.fillRect(0,0,1260,750)
  b.strokeStyle='#c9dba135';b.lineWidth=16;b.beginPath()
  for(let i=-1;i<8;i++){b.moveTo(540+300*i,0);b.lineTo(70+200*i,750)}
  b.moveTo(0,315);b.lineTo(1260,248);b.stroke()
  b.fillStyle='#fbebcc';b.textAlign='center';b.font='bold 90px Georgia'
  b.fillText('Rama y Clavo',630,364)
  b.font='42px Arial';b.fillText('Insumos · Semillas · Decoración',630,449)
  mapa.needsUpdate=true
 }
 return {hoja,pantalla,acercar,cursor,mostrar,reflejar,actualizar:()=>{mapa.needsUpdate=true}}
}
