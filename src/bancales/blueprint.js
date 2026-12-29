import {rotular} from '../idioma/impresion.js'
import {T,pi,group,geom,box,cyl,ring,batch,texture,standard,ivory,copper,iron} from '../art.js'
import {mano20} from '../qx/manos.js'
import {papel20} from '../qx/poses20.js'
import {CAJON} from './planos.js'

function trazo(c,p,color,ancho=2){
 c.beginPath()
 for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
 c.lineWidth=ancho;c.strokeStyle=color;c.stroke()
}
function reticula(c,w,h,paso){
 for(let i=0;i<w;i+=paso)trazo(c,[i,0,i,h],i%(5*paso)?'#c3f5ff22':'#c3f5ff40',1)
 for(let j=0;j<h;j+=paso)trazo(c,[0,j,w,j],j%(5*paso)?'#c3f5ff22':'#c3f5ff40',1)
}
const blanco='#f2fcff',oro='#ffdc91'
function cota(c,x,y,l,texto){
 c.save();c.translate(x,y)
 trazo(c,[0,0,l,0],blanco)
 for(const i of [0,l])trazo(c,[i-6,7,i+6,-7],blanco,3)
 c.fillStyle='#164577';c.fillRect(l/2-48,-15,96,30)
 c.textAlign='center';c.fillStyle=blanco;c.font='bold 22px monospace'
 c.fillText(rotular(texto),l/2,8);c.restore()
}
const metros=n=>(n*.4).toFixed(2).replace('.',',')+' m'
function lamina(c,w,h,b,cajon){
 c.fillStyle='#164577';c.fillRect(0,0,w,h)
 reticula(c,w,h,12)
 c.strokeStyle=blanco;c.lineWidth=3;c.strokeRect(17,17,w-34,h-34)
 c.fillStyle=blanco;c.font='bold 35px JardinHoja,Georgia,serif'
 c.fillText(rotular(cajon?'Cajón de cultivo':'Bancal de cultivo'),40,67)
 c.font='bold 22px monospace';c.fillStyle=oro;c.fillText(rotular('Nº 01'),w-133,63)
 trazo(c,[18,87,w-18,87],blanco)
 const n=b?.w||4,m=b?.d||3,escala=Math.min(264/n,204/m),a=n*escala,d=m*escala
 const x=205-a/2,y=255-d/2
 cota(c,x,y-30,a,metros(n))
 c.save();c.translate(x-29,y+d);c.rotate(-pi/2);cota(c,0,0,d,metros(m));c.restore()
 c.strokeStyle=blanco;c.lineWidth=4;c.strokeRect(x,y,a,d)
 for(let i=1;i<n;i++)trazo(c,[x+i*escala,y,x+i*escala,y+d],blanco,2)
 for(let i=1;i<m;i++)trazo(c,[x,y+i*escala,x+a,y+i*escala],blanco,2)
 for(const i of [0,a])for(const j of [0,d])c.fillRect(x+i-5,y+j-5,10,10)
 // Perspectiva isométrica de la madera, con dos hileras y separadores.
 c.save();c.translate(462,245)
 const punto=(u,v,h=0)=>[u*152-v*87,(u*152+v*87)*.46-h]
 const arista=(u,v,s,t,h)=>trazo(c,[...punto(u,v,h),...punto(s,t,h)],blanco,3)
 for(const h of [0,31,62]){
  arista(0,1,1,1,h);arista(1,0,1,1,h)
 }
 for(const i of [0,1]){
  arista(0,i,1,i,62);arista(i,0,i,1,62)
  for(const j of [0,1])if(i+j)trazo(c,[...punto(i,j),...punto(i,j,62)],blanco,3)
 }
 for(let i=1;i<n;i++)arista(i/n,0,i/n,1,62)
 for(let i=1;i<m;i++)arista(0,i/m,1,i/m,62)
 c.restore()
 trazo(c,[18,395,w-18,395],blanco)
 c.fillStyle=oro;c.font='bold 24px monospace';c.fillText('INVERNADERO',38,438)
 c.fillStyle=blanco;c.fillText(rotular(n+' × '+m+'   /   '+n*m+' CELDAS'),283,438)
}
function abierto(g){
 const map=texture(672,480,()=>{})
 const geo=new T.PlaneGeometry(.245,.175,32,2),pos=geo.attributes.position
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i)
  pos.setZ(i,.013*Math.pow(Math.max(0,-x/.1225),6)+.003*Math.sin(26*Math.min(0,x)))
 }
 geo.computeVertexNormals()
 const hoja=geom(g,geo,standard(0xffffff,{map,side:T.DoubleSide,emissive:0x09213e}))
 hoja.name='Plano azul · Dibujo acotado'
 // Pinza de latón y lápiz de carpintero en el canto izquierdo.
 const lapiz=group(g,-.117,-.001,.017)
 cyl(lapiz,0xf7b14c,0,0,0,.0043,.133,.0043,6)
 cyl(lapiz,0xe8c592,0,.073,0,.0012,.014,.004,6)
 cyl(lapiz,iron,0,.081,0,.0002,.004,.0012)
 cyl(lapiz,copper,0,-.063,0,.0046,.009)
 for(const y of [.032,-.032])box(lapiz,copper,0,y,0,.012,.007,.012,.001)
 batch(lapiz)
 let ultima
 return (b,k)=>{
  const clave=k+':'+b?.w+':'+b?.d
  if(ultima===clave)return
  ultima=clave
  lamina(map.image.getContext('2d'),672,480,b,k===CAJON);map.needsUpdate=true
 }
}
function enrollados(g){
 const papel=group(g)
 for(const s of [-1,1]){
  const rollo=group(papel,.0166*s,-.014*s,0),r=.0162,h=.265
  const fondo=s===1?0x155598:0x267bb6
  cyl(rollo,fondo,0,0,0,r,h,r,28)
  for(const lado of [-1,1]){
   const y=lado*h/2
   cyl(rollo,ivory,0,y,0,r,.001,r,28)
   cyl(rollo,0x102c49,0,y+lado*.0006,0,.008,.001,.008)
   for(const a of [.011,.014,.016])ring(rollo,fondo,0,y+lado*.001,0,a,.00047,24)
   for(const sep of [.01,.014,.034])cyl(rollo,ivory,0,y-lado*sep,0,r+.0002,.0015,r+.0002,26)
  }
  for(let i=0;i<7;i++)box(rollo,ivory,-.003,.057+i*.0038,r,.005+(i%3)*.003,.00085,.0006)
  box(rollo,0x98c8d9,-.010,.052,r-.0029,.001,.111,.001)
 }
 for(const y of [-.083,.026]){
  const brida=cyl(papel,0xab582e,0,y,0,.0169,.014,.0169,36)
  brida.scale.x=2.055
  box(papel,0xe4ac5d,.003,y,.017,.012,.011,.003,.001)
  box(papel,iron,.003,y,.019,.008,.005,.0015)
 }
 batch(papel)
 return ()=>{}
}
export function herramientaPlano(doble){
 const g=new T.Group()
 g.name=doble?'Dos planos enrollados':'Plano azul'
 const mano=mano20({largo:.34}),pose=doble?papel20(0,3.22,1.67,-4.2):papel20(0,12.18,.15,-1.08)
 const dibujar=doble?enrollados(g):abierto(g)
 g.add(mano.root)
 g.rotation.set(doble?.27:-.21,-.31,doble?.38:-.145,'YXZ')
 return {g,dibujar,preparar(){
  mano.update(pose)
 },encuadrar(aspecto){
  const factor=Math.min(1,aspecto/.92)
  g.scale.setScalar(factor)
  g.position.set(Math.min(doble?.264:.222,.177*aspecto),-.15-(1-factor)*.066,-.49)
 }}
}

// Un plano por estructura. El lienzo cambia solo si cambian las medidas o
// el estado, mientras el movimiento y la rotación reutilizan la misma malla.
export function proyeccion(scene,k){
 const g=group(scene),map=texture(640,640,()=>{}),c=map.image.getContext('2d')
 g.name=k===CAJON?'Plano de cajón':'Plano de bancal'
 g.visible=false
 const base=geom(g,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),0,.012,0)
 base.rotation.x=-pi/2
 const aristas=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1,1,1)),
  new T.LineBasicMaterial({transparent:true,opacity:.85,depthWrite:false}))
 aristas.position.y=.161;g.add(aristas)
 const pernos=[]
 const tinta=new T.MeshBasicMaterial({color:0xffda82})
 for(let i=0;i<4;i++){
  const p=group(g)
  for(const y of [.021,.305])box(p,tinta,0,y,0,.04,.023,.04)
  pernos.push(p)
 }
 let firma=''
 function grabar(w,d,estado){
  // Conservar el tamaño de la textura ya asignada en la GPU. El cambio
  // de orientación solo modifica el sistema de coordenadas del dibujo.
  const l=128,a=l*w,h=l*d
  c.setTransform(640/a,0,0,640/h,0,0);c.clearRect(0,0,a,h)
  const mal=estado==='error',activo=estado==='editar'||mal
  c.fillStyle=mal?'#c33628aa':activo?'#1067b6b5':'#085ba192';c.fillRect(0,0,a,h)
  reticula(c,a,h,32)
  c.lineWidth=4;c.strokeStyle=mal?'#ffe0c6':blanco;c.strokeRect(3,3,a-6,h-6)
  c.setLineDash([10,6]);c.lineWidth=2;c.strokeRect(11,11,a-22,h-22);c.setLineDash([])
  for(let i=1;i<w;i++)trazo(c,[i*l,5,i*l,h-5],blanco,2.5)
  for(let i=1;i<d;i++)trazo(c,[5,i*l,a-5,i*l],blanco,2.5)
  for(let i=0;i<w;i++)for(let j=0;j<d;j++){
   const x=(i+.5)*l,y=(j+.5)*l
   trazo(c,[x-7,y,x+7,y],blanco);trazo(c,[x,y-7,x,y+7],blanco)
   c.beginPath();c.arc(x,y,14,0,2*pi);c.strokeStyle='#e9fbff99';c.stroke()
  }
  aristas.material.color.set(mal?0xed4233:activo?0x097dba:0x167cb4)
  tinta.color.set(mal?0xef513c:estado==='entregado'?0x1bbe89:0xf7af32)
  c.fillStyle=mal?'#962f22':'#0e4168'
  c.fillRect(a/2-111,h/2-20,222,40)
  c.textAlign='center';c.fillStyle=blanco;c.font='bold 21px monospace'
  const marca=mal?'REUBICAR':estado==='entregado'?'KIT LISTO':estado==='viaje'?'EN CAMINO':k===CAJON?'CAJÓN':'BANCAL'
  c.fillText(rotular(marca+'  /  '+w+' × '+d),a/2,h/2+7,207)
  map.needsUpdate=true
 }
 return {g,mostrar(b,estado){
  if(!b){g.visible=false;return}
  const {x,z,w,d}=b,id=w+'-'+d+'-'+estado
  g.visible=true;g.position.set(x,0,z)
  if(firma===id)return
  firma=id;grabar(w,d,estado)
  base.scale.set(w*.4,d*.4,1);aristas.scale.set(w*.4,.285,d*.4)
  pernos.forEach((p,i)=>p.position.set(i%2?.2*w:-.2*w,0,i<2?-.2*d:.2*d))
 }}
}
