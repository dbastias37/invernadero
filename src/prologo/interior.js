import {T,group,box,geom,contact,batch,texture,pi} from '../art.js'
import {texturaImpresa} from '../impresion.js'
import {troquelRepisa} from '../estudio/envoltorio.js'
import {frenteSobre} from '../vivero/escena.js'
import {sobresCata} from '../vivero/catalogo.js'
import {tarjetaCata} from './papeleria.js'

// Sólo se prepara al apoyar el regalo. Compartimos la geometría y los
// materiales de las herramientas con la repisa, sin mover el inventario.
export function prepararInterior(ctx,g){
 const fondo=group(g),bandeja=group(g),tarjeta=group(g)
 bandeja.name='Bandeja de Cata · Pala y seis sobres'
 tarjeta.name='Tarjeta de Cata · Concepción'
 function herramienta(nodo,id,x,y,z){
  const raiz=group(nodo,x,y,z)
  raiz.name=id+' de Cata'
  for(const pieza of ctx.objects.get(id).node.children){
   // El casquillo de la roseta sigue dentro del grupo del caño tras agrupar las mallas.
   if((pieza.isMesh||pieza.isGroup)&&pieza.name!=='contact'&&pieza.visible)raiz.add(pieza.clone())
  }
  return raiz
 }
 // El regador va acostado en el fondo, la roseta al fondo de la caja.
 box(fondo,0xc99765,0,.015,0,.376,.014,.576,.004)
 const relleno=group(fondo)
 // Tiras plegadas de papel de seda, con un relieve estable al recargar.
 for(let i=0;i<40;i++){
  const lateral=i%2?1:-1
  const z=(Math.floor(i/2)-9.5)*.028,x=lateral*.153
  const papel=[0xe7c492,0xf4dca7,0xc49056,0xffe6b6][i%4]
  for(let j=0;j<5;j++){
   const h=.038+.018*j+.018*Math.sin(i*7+j*3)
   const tira=box(relleno,papel,x+.009*Math.cos(i+j),h,z,.059,.003,.032)
   tira.rotation.set(.39*Math.sin(i*11+j),i*.48,Math.cos(j*4+i)*.69)
  }
 }
 batch(relleno)
 const regador=group(fondo,0,.139,0)
 herramienta(regador,'regadera',.172,0,.046).rotation.set(-pi/2,pi/2,0,'YXZ')
 contact(fondo,.066,.023,.046,.342,.47,.94)
 // Bandeja de cartón con divisor y ranuras para que no se deslice la pala.
 const carton=group(bandeja)
 box(carton,0xdcae7b,0,0,0,.37,.008,.572,.003)
 box(carton,0xf2d9a9,0,.005,0,.356,.003,.555,.002)
 for(const s of [-1,1]){
  box(carton,0xc3905d,.183*s,.029,0,.006,.057,.568)
  box(carton,0xcd9b6b,0,.029,.282*s,.368,.057,.006)
 }
 box(carton,0xd29d64,.037,.024,0,.006,.04,.56)
 for(const z of [.062,.146]){
  box(carton,0x925939,.109,.016,z,.086,.019,.018,.004)
  box(carton,0xe5ba7a,.109,.055,z,.066,.003,.019)
  for(const s of [-1,1])box(carton,0xe5ba7a,.109+s*.032,.035,z,.003,.04,.019)
 }
 batch(carton)
 herramienta(bandeja,'pala',.109,.008,.012).rotation.y=pi/2
 contact(bandeja,.108,.007,-.116,.147,.231,.8)
 contact(bandeja,.108,.007,.106,.083,.253,.76)
 const molde=troquelRepisa()
 for(const [i,f] of sobresCata.entries()){
  const x=i%2?-.018:-.123,z=(Math.floor(i/2)-1)*.175
  const mat=new T.MeshStandardMaterial({color:f.color,vertexColors:true})
  const hoja=geom(bandeja,molde,mat,x,.017,z+.068)
  hoja.name='Sobre · '+f.nombre
  hoja.scale.setScalar(1.19)
  hoja.rotation.set(-pi/2,.07*Math.sin(2*i+1),0,'YXZ')
  contact(bandeja,x,.007,z,.147,.206,.7)
  frenteSobre(f,0).then(lamina=>{
   mat.map=texturaImpresa(lamina);mat.color.set(0xffffff);mat.needsUpdate=true
  })
 }
 const papel=new T.MeshBasicMaterial({map:texture(1440,864,tarjetaCata)})
 // Al terminar de alzarla, proyectar la misma impresión a resolución de
 // pantalla. La mano y los bordes permanecen en 3D aun con calidad reducida.
 const lectura=papel.map.image
 lectura.className='cata-lectura';lectura.style.display='none'
 lectura.setAttribute('aria-hidden','true')
 document.body.append(lectura)
 box(tarjeta,0xf1daab,0,0,0,.3,.18,.003,.001)
 geom(tarjeta,new T.PlaneGeometry(.3,.18),papel,0,0,.0016)
 const luz=new T.PointLight(0xfff0d5,.48,1.7,1.5)
 g.add(luz);luz.position.set(-.18,.78,-.03)
 const paso=(i,k,abierta,foco)=>{
  luz.visible=abierta
  if(abierta&&i===4&&!k){
   const cam=ctx.camera,tan=Math.tan(cam.fov*pi/360)
   const factor=50/(Math.max(.175/cam.aspect,.153)-.0016*tan)
   lectura.style.width=.3*factor+'vh'
   lectura.style.top=(50-.125*factor)+'vh'
   lectura.style.display='block'
  }else lectura.style.display='none'
  const retirar=i<5?0:i===5?k:1
  bandeja.visible=i>=1&&retirar<1
  bandeja.position.set(-.63*T.MathUtils.smoothstep(retirar,.32,1),.264+.158*T.MathUtils.smoothstep(retirar,0,.45),0)
  bandeja.rotation.z=.085*retirar
  fondo.visible=i>=5
  regador.position.y=.139+(i===6?k*.32:0)
  tarjeta.visible=i>=1&&i<=4
  if(tarjeta.visible){
   const t=abierta?(i===3?k:i===4?1-k:0):0
   tarjeta.position.set(0,.341,0).lerp(foco,t)
   tarjeta.rotation.set(-pi/2+.335*t,-.112*(1-t),0,'YXZ')
  }
 }
 return {paso,tarjeta,regador}
}
