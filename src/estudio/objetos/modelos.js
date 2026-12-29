import {rotular} from '../../idioma/impresion.js'
import {metal,esmaltado} from '../../materiales/herrajes.js'
import {proyectarCaja} from '../../materiales/carpinteria.js'
import {lienzoImpreso,texturaImpresa} from '../../impresion.js'
import {fuenteRotulo} from '../../rotulos.js'
// Invernadero · piezas métricas, en el eje y origen de su objeto jugable.
// El modelado se expresa en milímetros. Las mallas terminadas quedan en metros.
import * as T from 'three'
import {cristal} from '../../agua/volumen.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const PI=Math.PI,H=PI/2,TAU=2*PI
const verde=0x245349,menta=0x599582,tinta=0x142d2c,marfil=0xffebc6,negro=0x202926,rojo=0xcf5737
const acabado=(color,metalness,roughness)=>new T.MeshStandardMaterial({color,metalness,roughness})
const oro=metal(0xdaa058,.46,.32),cromo=metal(0xb5c1bc,.5,.29),acero=metal(0x82948e,.48,.4),goma=acabado(0x222c2a,0,.86)
const esmalte=esmaltado(verde),crema=esmaltado(marfil)
const colorBase=new Map()
function material(c){
 if(c.isMaterial)return c
 if(!colorBase.has(c))colorBase.set(c,acabado(c,.04,.54))
 return colorBase.get(c)
}
function grupo(g,x=0,y=0,z=0,nombre=''){
 const a=new T.Group();a.name=nombre;a.position.set(x,y,z);g.add(a);return a
}
function malla(g,c,geo,x=0,y=0,z=0){
 const a=new T.Mesh(geo,material(c));a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;g.add(a);return a
}
function caja(g,c,x,y,z,w,h,d,r=0,n=1){
 const geo=r?new RoundedBoxGeometry(w,h,d,n,r):new T.BoxGeometry(w,h,d)
 if(c.userData?.trama)proyectarCaja(geo,c.userData.trama,x,y,z,w,h,d,.001)
 return malla(g,c,geo,x,y,z)
}
function cil(g,c,x,y,z,r,h,b=r,n=24){
 return malla(g,c,new T.CylinderGeometry(r,b,h,n),x,y,z)
}
function disco(g,c,x,y,z,r,h,n=24){
 const a=cil(g,c,x,y,z,r,h,r,n);a.rotation.x=H;return a
}
function anillo(g,c,x,y,z,r,t,n=32){
 const a=malla(g,c,new T.TorusGeometry(r,t,6,n),x,y,z);a.rotation.x=H;return a
}
function torno(g,c,perfil,n=36){
 return malla(g,c,new T.LatheGeometry(perfil.map(p=>new T.Vector2(...p)),n))
}
function tubo(g,c,p,r,n=24,k=8){
 const curva=new T.CatmullRomCurve3(p.map(v=>new T.Vector3(...v)))
 return malla(g,c,new T.TubeGeometry(curva,n,r,k))
}
function perfil(g,c,p,d,r=1,x=0,y=0,z=0){
 const forma=new T.Shape(p.map(v=>new T.Vector2(...v)))
 const geo=new T.ExtrudeGeometry(forma,{depth:d-2*r,bevelEnabled:r>0,bevelThickness:r,bevelSize:r,bevelSegments:3,curveSegments:12})
 return malla(g,c,geo.translate(0,0,-d*.5+r),x,y,z)
}
function mapa(w,h,paint,ancho=w){
 const canvas=lienzoImpreso(w,h,ancho)
 paint(canvas.getContext('2d'),w,h)
 return texturaImpresa(canvas)
}
function rotulo(g,x,y,z,w,h,fondo,letra,s,fuente='bold',tam=.72){
 const tex=mapa(1152,Math.max(96,Math.round(1152*h/w)),(b,W,A)=>{
  b.fillStyle=fondo;b.fillRect(0,0,W,A)
  b.textAlign='center';b.textBaseline='middle';b.fillStyle=letra
  b.font=fuenteRotulo(A*tam,fuente)
  b.fillText(rotular(s),W/2,A*.535,W*.94)
 })
 return malla(g,new T.MeshStandardMaterial({map:tex,roughness:.48}),new T.PlaneGeometry(w,h),x,y,z)
}
function tornillo(g,x,y,z,r=3,c=oro){
 disco(g,c,x,y,z,r,1.7,14)
 caja(g,tinta,x,y,z+.89,r*1.36,r*.22,.2).rotation.z=x*.12+.6
}
function emblema(g,x,y,z,s=1,c=oro){
 const a=grupo(g,x,y,z);a.scale.setScalar(s)
 tubo(a,c,[[0,-10,0],[-.6,0,0],[4,8,0]],.95,9)
 for(const [px,py,t] of [[-4,1,.89],[4,-3,-.95],[4,7,-.63]]){
  const v=malla(a,c,new T.SphereGeometry(1,12,8),px,py,0)
  v.scale.set(2.75,6.2,1.2);v.rotation.z=t
 }
}
function azar(seed){
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}
let haya,tejido
function madera(){
 if(haya)return haya
 const rand=azar(87)
 const map=mapa(512,512,(b,w,h)=>{
  b.fillStyle='#db9c5b';b.fillRect(0,0,w,h)
  for(let i=0;i<480;i++){
   let x=rand()*w,a=rand()*9;b.beginPath()
   for(let y=0;y<=512;y+=4)b.lineTo(x+6*Math.sin(y*.01+a)+3*Math.sin(y*.024+a),y)
   b.lineWidth=.5+rand()*2.4;b.strokeStyle=i%2?'#7533212b':'#ffecb751';b.stroke()
  }
 })
 map.userData.compartido=true
 return haya=new T.MeshStandardMaterial({map,roughness:.54})
}
// Agrupar por acabado dentro de cada pieza móvil, sin soldar mecanismos.
function unir(g){
 g.updateWorldMatrix(true,true)
 const inv=g.matrixWorld.clone().invert(),lotes=new Map()
 function recoger(o){
  if(o!==g&&o.userData.articulacion)return
  if(o.isMesh&&!o.material.transparent){
   const m=o.material,k=[m.map?.uuid,m.roughness,m.metalness,m.side,m.emissive.getHex(),m.emissiveIntensity].join('/')
   if(!lotes.has(k))lotes.set(k,[])
   lotes.get(k).push(o)
  }
  for(const hijo of o.children)recoger(hijo)
 }
 recoger(g)
 for(const arr of lotes.values()){
  if(arr.length===1)continue
  const geos=arr.map(o=>{
   const a=o.geometry.index?o.geometry.toNonIndexed():o.geometry
   a.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
   const col=new Float32Array(a.attributes.position.count*3)
   for(let i=0;i<col.length;i+=3)o.material.color.toArray(col,i)
   a.setAttribute('color',new T.BufferAttribute(col,3));o.removeFromParent();return a
  })
  const m=arr[0].material.clone();m.vertexColors=true;m.color.set(0xffffff)
  malla(g,m,mergeGeometries(geos))
 }
 for(const a of [...g.children])if(a.isGroup&&!a.userData.articulacion&&!a.children.length)g.remove(a)
}
function articulacion(g,x,y,z,nombre){
 const a=grupo(g,x,y,z,nombre);a.userData.articulacion=true;return a
}
function registro(g){
 g.rotation.y=H
 // La cara de operación apunta a +X. La boleta de campaña nace en X = -87 mm.
 for(const s of [-1,1]){
  for(const t of [-1,1])cil(g,goma,163*s,6,151*t,21,12,18)
  caja(g,esmalte,188*s,66,0,32,104,380,11,2)
  caja(g,esmalte,0,66,-176,373,104,26,10)
 }
 caja(g,negro,0,21,0,405,24,381,10)
 caja(g,tinta,0,66,-153,385,79,17,6)
 caja(g,esmalte,0,111,0,410,27,390,13,3)
 caja(g,oro,0,103,0,407,4,374,1.9)
 const d=articulacion(g,0,0,0,'Cajón')
 caja(d,negro,0,40,20,339,13,310,5)
 for(const s of [-1,1])caja(d,goma,166*s,59,20,7,47,300,2)
 for(const z of [-126,51,164])caja(d,goma,0,60,z,335,45,6,2)
 for(let k=-2;k<=2;k++){
  caja(d,goma,66*k,61,108,4,41,105,1)
  if(k===2)continue
  const x=k*66+33
  for(let i=0;i<4;i++)cil(d,i%2?oro:cromo,x+9*Math.sin(i*3.5+k),48+i*3,113+i*4,16,3)
  caja(d,goma,x-32,60,-37,4,45,171,1)
  caja(d,[0x82a891,0xe19d7a,0x93a9be,0xd8ad76][k+2],x,53,-34,57,16,145,3)
  tubo(d,cromo,[[x,79,-111],[x,83,-81],[x,64,-8]],2,10)
 }
 caja(d,esmalte,0,65,180,343,63,25,10,2)
 caja(d,tinta,0,65,192,151,31,5,2)
 for(const s of [-1,1])caja(d,oro,s*58,65,194,14,18,9,3)
 caja(d,oro,0,66,198,125,13,8,4,2)
 disco(d,oro,133,65,194,12,5);disco(d,cromo,133,65,197,8,3);caja(d,tinta,133,65,199,2.5,10,1)
 emblema(d,-134,66,194,1.25)
 // Perfil lateral de la carcasa y bandeja inclinada.
 const carcasa=perfil(g,crema,[[-166,128],[155,128],[155,150],[-39,224],[-166,236]],365,9)
 carcasa.rotation.y=-H
 caja(g,crema,0,132,-5,392,29,359,14,3)
 caja(g,esmalte,0,239,-103,380,179,156,28,4)
 caja(g,oro,0,273,-101,380,4,114,1.9)
 caja(g,esmalte,0,287,-100,384,111,161,31,4)
 caja(g,crema,0,280,-31,349,88,36,16,3)
 caja(g,oro,31,282,-14,237,64,10,5)
 caja(g,negro,31,282,-10,230,57,12,6,2)
 const visor=rotulo(g,31,282,-3,214,44,'#122d29','#b9ffc4','$0','bold',.87)
 visor.material.emissiveMap=visor.material.map;visor.material.emissive.setHex(0xffffff);visor.material.emissiveIntensity=.44
 disco(g,oro,-125,282,-12,29,7,48);disco(g,esmalte,-125,282,-8,25,5,48)
 emblema(g,-125,282,-4,1.56)
 for(const s of [-1,1]){
  tornillo(g,s*159,280,-12,3.8)
  let lateral=grupo(g,s*190.5,0,-101);lateral.rotation.y=s*H
  for(let i=-3;i<=3;i++)caja(lateral,tinta,11*i,215,0,5,39,2,1)
  disco(lateral,oro,0,290,0,22,6,32);disco(lateral,verde,0,290,4,18,6)
  for(let i=-2;i<=2;i++)caja(lateral,menta,i*5,290,7,2,19-Math.abs(i)*3,2,1)
  for(let j=0;j<4;j++)tornillo(lateral,j%2?51:-51,j>1?243:178,0,3)
 }
 const panel=grupo(g,0,193,66);panel.rotation.x=.365
 caja(panel,esmalte,0,0,0,334,17,184,8,2)
 caja(panel,tinta,0,8,0,320,5,170,2)
 const filas=[['C','7','8','9','÷','%'],['−','4','5','6','×','M'],['+','1','2','3','−','↵'],['AC','0','00',',','+','=']]
 const atlas=mapa(1536,768,b=>{
  b.textAlign='center';b.textBaseline='middle';b.font=fuenteRotulo(138)
  filas.forEach((fila,j)=>fila.forEach((v,i)=>{
   b.fillStyle=i===0?'#d36541':i===5?'#447768':'#fff0cc';b.fillRect(i*256,j*192,256,192)
   b.fillStyle=(i===0||i===5)?'#fff5dd':'#09241d';b.fillText(rotular(v),i*256+128,j*192+103)
  }))
 })
 const tapas=new T.MeshStandardMaterial({map:atlas})
 filas.forEach((fila,j)=>fila.forEach((v,i)=>{
  const x=(i-2.5)*50,z=(j-1.5)*41
  caja(panel,negro,x,13,z,44,8,36,3)
  caja(panel,i===0?rojo:i===5?0x447768:marfil,x,20,z,42,14,34,5)
  const geo=new T.PlaneGeometry(32,24),uv=geo.attributes.uv
  for(let k=0;k<4;k++)uv.setXY(k,(i+uv.getX(k))/6,(3-j+uv.getY(k))/4)
  malla(panel,tapas,geo,x,27.2,z).rotation.x=-H
 }))
 caja(g,oro,0,342,-87,209,7,32,3)
 caja(g,negro,0,345,-87,190,6,18,3)
 const papel=articulacion(g,0,347,-87,'Salida de la boleta')
 papel.visible=false
 const tex=texturaImpresa(lienzoImpreso(512,440,1024))
 const geo=new T.PlaneGeometry(146,124,1,24),p=geo.attributes.position
 for(let i=0;i<p.count;i++){
  const t=p.getY(i)/124+.5
  p.setXYZ(i,p.getX(i),t*120,17*t-47*t*t)
 }
 geo.computeVertexNormals()
 malla(papel,new T.MeshStandardMaterial({map:tex,side:T.DoubleSide}),geo)
 // Reutilizar ambos lienzos durante toda la partida.
 function imprimir(nombre,precio){
  const pantalla=visor.material.map,{width:w,height:h}=pantalla.image
  const v=pantalla.image.getContext('2d')
  v.fillStyle='#122d29';v.fillRect(0,0,w,h);v.fillStyle='#b9ffc4'
  v.textAlign='center';v.textBaseline='middle';v.font=fuenteRotulo(h*.81)
  v.fillText(precio,w/2,h*.535,w*.94)
  pantalla.needsUpdate=true
  const b=tex.image.getContext('2d')
  b.fillStyle='#f8ebd0';b.fillRect(0,0,512,440);b.fillStyle='#183b32';b.textAlign='center'
  b.font=fuenteRotulo(48);b.fillText(nombre,256,75,444)
  b.font=fuenteRotulo(23,'normal');b.fillText(rotular('F L O R E R Í A'),256,117)
  b.fillRect(44,141,424,3);b.font=fuenteRotulo(29);b.fillText('TOTAL',256,194)
  b.font=fuenteRotulo(54);b.fillText(precio,256,255,420)
  b.fillRect(44,275,424,3);b.font=fuenteRotulo(26,'normal');b.fillText(rotular('¡Gracias por tu visita!'),256,326,426)
  for(let i=0;i<80;i++)b.fillRect(96+4*i,353,1+(i*i%3),44)
  tex.needsUpdate=true
 }
 return {partes:[d,papel],papel,imprimir,accion(t){d.position.z=t*.173}}
}
function llave(g){
 // Cabeza forjada abierta, mordaza de corredera y husillo sin fin.
 const p=[[-14,-93],[14,-93],[14,87],[17,137],[26,159],[48,177],[54,190],[53,202],
 [47,205],[-18,205],[-18,245],[-31,278],[-37,282],[-45,274],[-54,245],[-58,218],
 [-55,192],[-47,176],[-24,155],[-16,130],[-14,88]]
 perfil(g,cromo,p,23,2.6)
 perfil(g,acero,[[-11,75],[11,75],[10,130],[17,151],[0,142],[-16,152],[-10,130]],24,1)
 for(const s of [-1,1]){
  const cara=grupo(g);cara.rotation.y=s<0?PI:0
  caja(cara,0x576b68,0,110,12,14,58,2,1)
  rotulo(cara,0,110,13.2,51,12,'#516360','#f6efda','400 mm').rotation.z=H
  caja(cara,tinta,-s*1,177,12,46,26,3,1.5)
  caja(cara,acero,1*s,198,12,70,10,2,1)
  for(let i=0;i<=12;i++)caja(cara,tinta,(i*4-16)*s,199,13.2,.9,i%5?4:8,.5)
  tornillo(cara,-34*s,178,12,4,cromo)
  tornillo(cara,37*s,186,12,3,acero)
 }
 const movil=articulacion(g,0,0,0,'Mordaza móvil')
 perfil(movil,cromo,[[18,207],[18,247],[25,263],[33,262],[46,241],[53,219],[49,208]],25,1.5)
 caja(movil,acero,23,207,0,60,7,25,1.8)
 for(let i=0;i<10;i++)caja(movil,acero,i*5-4,202,0,3,6,19)
 for(let i=0;i<9;i++)for(const [a,x] of [[g,-15.5],[movil,16.5]])caja(a,acero,x,211+4*i,0,1.1,1.3,20)
 const rueda=articulacion(g,0,177,0,'Tornillo de ajuste')
 cil(rueda,acero,0,0,0,14,40).rotation.z=H
 const helix=[]
 for(let i=0;i<=126;i++){
  let a=i/126*TAU*6;helix.push([-18+i/126*36,14*Math.cos(a),14*Math.sin(a)])
 }
 tubo(rueda,oro,helix,2.35,132,6)
 // Empuñadura bimaterial con estrías y ojal pasante.
 caja(g,goma,0,-5,0,42,175,36,13,2)
 caja(g,rojo,0,-7,0,44,158,33,14,2)
 for(const s of [-1,1]){
  const a=grupo(g);a.rotation.y=s<0?PI:0
  caja(a,goma,0,-6,17,23,130,3,1)
  for(let j=0;j<11;j++)caja(a,0x48554b,0,-57+j*10,19,21,3,2,1).rotation.z=-.26
  for(let j=0;j<2;j++)caja(a,oro,0,64+j*6,17,19,2,2)
 }
 caja(g,rojo,0,75,0,48,13,40,6)
 anillo(g,acero,0,-97,0,13,6).rotation.x=0
 anillo(g,oro,0,-97,0,8.5,2).rotation.x=0
 return {partes:[movil,rueda],accion(t){movil.position.x=-.025*t;rueda.rotation.x=-TAU*4*t}}
}
function escoba(g,{separar=false}){
 const palo=madera()
 cil(g,palo,0,-431,0,15.6,1025,16.4,32)
 torno(g,esmalte,[[0,94],[13,94],[17,90],[18,79],[18,58],[16,53],[16,52]],32)
 for(const y of [55,75,-70,-77,-857,-865])anillo(g,oro,0,y,0,16,1.85)
 for(let j=0;j<21;j++)anillo(g,0x99623d,0,-64+5.45*j,0,15.65,.84,14)
 const b=separar?articulacion(g,0,-970,0,'Cabezal'):grupo(g,0,-970)
 caja(b,palo,0,-1,0,456,49,78,18,3)
 caja(b,esmalte,0,12,0,461,37,81,14,3)
 caja(b,oro,0,-6,0,460,5,80,2)
 caja(b,0x854628,0,-24,0,438,10,70,5)
 torno(b,esmalte,[[46,27],[43,34],[31,41],[24,57],[22,85],[20,91],[0,91]])
 for(const [y,r] of [[34,42],[85,22],[93,18]])anillo(b,oro,0,y,0,r,2.2)
 for(const s of [-1,1]){
  const lado=grupo(b);lado.rotation.y=s<0?PI:0
  for(let x of [-193,-71,71,193])tornillo(lado,x,12,41,4)
  caja(lado,oro,0,12,41,94,22,3,1.4)
  rotulo(lado,0,12,42.8,86,18,'#d7a156','#353126','INVERNADERO','bold',.65)
  for(const x of [-140,140])for(let i=-3;i<=3;i++)caja(lado,menta,x+i*9,12,41,3,14,1).rotation.z=-.35
 }
 const fibras=articulacion(b,0,-25,0,'Cerdas'),rand=azar(514)
 const tonos=[0xb66a31,0xd09045,0xf2b558,0xf4c880,0xecad52,0xc47a36,0xe5a456]
 // Haces densos interiores y hebras desiguales en las dos caras visibles.
 for(let i=-15;i<=15;i++)for(let j=-2;j<=2;j++){
  const x=i*13.65,z=j*13
  const a=cil(fibras,tonos[Math.floor(rand()*7)],x*1.065,-51,z*1.23,6.1,105+rand()*7,9,7)
  a.rotation.set(-j*.058,0,i*.0165)
  if(Math.abs(j)!==2&&Math.abs(i)!==15)continue
  for(let k=0;k<6;k++){
   const h=97+rand()*17,v=rand()-.5
   const hebra=cil(fibras,tonos[Math.floor(rand()*7)],x*1.067+(k-2.5)*2.45,-h/2,z*1.42+v*4,1.8,h,.87+rand(),4)
   hebra.rotation.set(-j*.086+v*.05,0,i*.016+rand()*.047-.023)
  }
 }
 return {cabeza:b,partes:separar?[fibras,b]:[fibras],accion(t){fibras.rotation.x=.39*t;fibras.scale.y=1-.05*t}}
}
function mango(g,tono){
 torno(g,goma,[[0,-111],[16,-111],[21,-106],[22,-96],[20,-69],[18,-28],[18,33],[22,67],[22,84],[17,93],[0,93]])
 for(let i=-6;i<=6;i++)anillo(g,tono,0,i*10-8,0,18.8+.00065*i*i*100,1.6,18)
 for(const y of [-96,76])anillo(g,oro,0,y,0,21,2)
 for(const s of [-1,1]){
  const a=grupo(g);a.rotation.y=s<0?PI:0
  caja(a,tono,0,-7,18,18,154,6,3)
  emblema(a,0,36,21.6,.82)
  for(let j=0;j<5;j++)caja(a,negro,0,j*9-54,21,14,3,1).rotation.z=.28
 }
}
function plumilla(g){
 mango(g,0x479b94)
 torno(g,esmalte,[[0,76],[20,76],[23,82],[24,114],[28,130],[32,151],[0,158]])
 anillo(g,oro,0,119,0,24,2.4)
 caja(g,cromo,0,201,0,391,43,26,7,2)
 caja(g,acero,0,210,14,386,12,5,2)
 caja(g,negro,0,221,0,405,11,18,3)
 const filo=articulacion(g,0,224,0,'Labio flexible')
 cil(filo,goma,0,10,0,3.8,408,3.8,12).rotation.z=H
 caja(filo,goma,0,10,0,408,21,6,2)
 caja(filo,0x46746d,0,20,0,410,2,6)
 caja(g,crema,0,178,-16,375,41,51,18,3)
 for(let i=-18;i<=18;i++)caja(g,0xe5ca99,i*10,174,-39,3,25,4,1.5)
 perfil(g,esmalte,[[-23,116],[23,116],[32,159],[57,187],[54,202],[-54,202],[-57,187],[-32,159]],39,4)
 for(const s of [-1,1]){
  for(const x of [67,123,179])tornillo(g,x*s,198,14,4,cromo)
  tornillo(g,37*s,188,20,5)
  caja(g,verde,s*191,200,0,14,43,32,6)
 }
 emblema(g,0,169,21,1.4)
 return {partes:[filo],accion(t){filo.rotation.x=-.74*t}}
}
function rodillo(g,{color='#a8c8a3'}){
 mango(g,verde)
 torno(g,esmalte,[[0,83],[24,83],[23,98],[13,117],[0,117]])
 anillo(g,oro,0,111,0,15,2)
 tubo(g,cromo,[[0,102,0],[0,179,0],[9,198,0],[168,239,0],[190,260,0],[190,329,0],[177,350,0],[135,350,0]],7.8,48,12)
 const rodar=articulacion(g,0,350,0,'Funda giratoria')
 const rand=azar(972)
 const felpa=tejido??=mapa(1024,512,(b,w,h)=>{
  b.fillStyle='#fafafa';b.fillRect(0,0,w,h)
  for(let j=0;j<105000;j++){
   b.fillStyle=j%3?'#584f3955':'#ffffffd0'
   b.fillRect(rand()*w,rand()*h,rand()*2+1,rand()*4+1)
  }
 })
 felpa.userData.compartido=true
 const mat=new T.MeshStandardMaterial({color,map:felpa,bumpMap:felpa,bumpScale:.0006,roughness:1})
 cil(rodar,mat,0,0,0,58,334,58,48).rotation.z=H
 for(const x of [-165,165])anillo(rodar,mat,x,0,0,55,3.8,36).rotation.set(0,H,0)
 for(const s of [-1,1]){
  const a=grupo(rodar,0,0,0);a.rotation.y=s*H
  disco(a,marfil,0,0,167,54,7,40)
  disco(a,esmalte,0,0,171,41,6,40)
  anillo(a,oro,0,0,174,37,2).rotation.x=0
  for(let j=0;j<8;j++){
   let e=grupo(a);e.rotation.z=j*PI/4
   caja(e,menta,0,24,175,5,24,4,2)
  }
  disco(a,oro,0,0,176,15,7);tornillo(a,0,0,180,9,cromo)
 }
 return {partes:[rodar],accion(t){rodar.rotation.x=PI*1.6*t}}
}
function aspersor(g){
 const botella=torno(g,cristal(),[[0,0],[44,0],[51,2],[54,9],[55,22],[55,79],[54,90],[49,99],[38,107],[24,114],[18,123],[18,196],[19,198],[19,201],[15.5,201],[15.5,191]],56)
 botella.name='PET transparente';botella.castShadow=false;botella.renderOrder=5
 const estrias=cristal(0xbce7e7)
 for(const y of [11,15,86,90]){
  const aro=anillo(g,estrias,0,y,0,y<18?54:54.5,1.1)
  aro.castShadow=false;aro.renderOrder=6
 }
 for(let i=0;i<6;i++)anillo(g,0xdab685,0,128+11*i,0,18,1.2)
 for(const [y,r] of [[5,52],[23,55],[80,55],[194,19]])anillo(g,oro,0,y,0,r,1.4)
 const etiqueta=mapa(1024,380,(b,w,h)=>{
  b.fillStyle='#24594d';b.fillRect(0,0,w,h)
  b.fillStyle='#f0bd71';b.fillRect(0,15,w,6);b.fillRect(0,h-21,w,6)
  b.textAlign='center';b.font=fuenteRotulo(40);b.fillText('INVERNADERO',512,91)
  b.fillStyle='#fff2cf';b.font=fuenteRotulo(146,'italic');b.fillText(rotular('Agua'),512,232)
  b.font=fuenteRotulo(34,'normal');b.fillText(rotular('ROCÍO  ·  1 L'),512,320)
  for(const s of [-1,1]){
   b.save();b.translate(512+s*334,194);b.scale(s,1)
   b.strokeStyle='#f6cd8c';b.lineWidth=4;b.beginPath();b.moveTo(-58,119);b.quadraticCurveTo(37,0,24,-93);b.stroke()
   for(let i=0;i<8;i++){
    b.fillStyle=i%2?'#92bb87':'#ccdc92';b.beginPath()
    b.ellipse((i%2?33:-33)-.96*(i-6)**2+20,74-i*23,17,41,i%2?1:-.74,0,TAU);b.fill()
   }b.restore()
  }
 },1536)
 malla(g,new T.MeshStandardMaterial({map:etiqueta}),new T.CylinderGeometry(55.4,55.4,36,44,1,true,-.88,1.76),0,49)
 for(let i=0;i<9;i++)caja(g,verde,0,24+i*7,-55,i%2?6:13,1,1)
 const cabeza=articulacion(g,0,0,0,'Cabezal extraíble')
 g=cabeza
 tubo(g,0xd6f2e7,[[0,200,0],[0,127,0],[4,67,0],[23,9,0]],2.15,16)
 cil(g,verde,23,9,0,3.2,6)
 cil(g,verde,0,210,0,25,22);anillo(g,oro,0,199,0,24,2)
 for(let i=0;i<32;i++)cil(g,menta,25*Math.sin(i*PI/16),210,25*Math.cos(i*PI/16),1.4,16,1.4,6)
 perfil(g,esmalte,[[-57,225],[-49,238],[-25,253],[8,255],[59,250],[60,225],[24,220],[-22,220],[-38,215]],43,4)
 for(let s of [-1,1]){
  const a=grupo(g);a.rotation.y=s<0?PI:0
  emblema(a,0,238,22,1.14)
  tornillo(a,s*39,226,22,3.5)
  for(let i=0;i<4;i++)caja(a,menta,s*(25+i*7),241,22,3,11,1).rotation.z=-s*.32
 }
 const n=grupo(g,58,237,0);n.rotation.y=H
 disco(n,oro,0,0,6,18,14);disco(n,rojo,0,0,17,16,17,12)
 disco(n,negro,0,0,26,11,4);disco(n,oro,0,0,29,8,3);disco(n,tinta,0,0,31,3,2)
 const gatillo=articulacion(g,44,220,0,'Gatillo')
 perfil(gatillo,rojo,[[-7,4],[6,4],[6,-16],[3,-32],[7,-52],[9,-59],[0,-60],[-8,-49],[-10,-34],[-7,-13]],19,2)
 for(let i=0;i<4;i++)caja(gatillo,0xf59656,4,-19-i*6,0,3,2,17,.9)
 disco(g,oro,44,220,0,5,41);gatillo.rotation.z=.31
 return {partes:[gatillo,cabeza],gatillo,cabeza,accion(t){gatillo.rotation.z=.31-.49*t}}
}
const crear={registro,llave,escoba,plumilla,rodillo,aspersor}
export function modelo(id,opciones={}){
 const raiz=new T.Group(),g=grupo(raiz)
 raiz.name=id
 const r=crear[id](g,opciones)
 for(const p of r.partes)unir(p)
 unir(g)
 // Aplicar las unidades a cada nodo para mantener el origen de agarre en metros.
 raiz.traverse(a=>{
  a.position.multiplyScalar(.001)
  if(a.isMesh)a.geometry.scale(.001,.001,.001)
 })
 return {raiz,...r}
}
